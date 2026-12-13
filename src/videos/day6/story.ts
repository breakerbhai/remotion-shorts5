// Timeline, shots, dynamic camera choreography (FOV 48-52 deg, 15% L/R & 16% T/B safe margins),
// and story-beat state for Day 6 Viral Master (24 fps, 1383 frames = 57.626s) synced to original attached VO.
export const FPS = 24;
export const TOTAL = 1383; // 57.626s @ 24 fps
export const fsec = (sec: number) => Math.round(sec * FPS);
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

export type Light = "day" | "golden";
export type Env = "workshop" | "street";
export type ShotDef = { id: number; a: number; b: number; light: Light; env: Env; sunAz?: number; sunEl?: number };

export const SHOTS: ShotDef[] = [
  { id: 1, a: 0,    b: 140,   light: "day",    env: "workshop", sunAz: 65, sunEl: 46 },  // Scene 1: Hook (0.00 -> 5.85s)
  { id: 2, a: 140,  b: 345,   light: "day",    env: "workshop", sunAz: 72, sunEl: 48 },  // Scene 2: Morning Sofa & Seth (5.85 -> 14.35s)
  { id: 3, a: 345,  b: 405,   light: "day",    env: "workshop", sunAz: 72, sunEl: 48 },  // Scene 3a: Seat Not Ready (14.35 -> 16.85s)
  { id: 4, a: 405,  b: 476,   light: "day",    env: "street",   sunAz: 85, sunEl: 50 },  // Scene 3b: Toto E-Rickshaw Street (16.85 -> 19.80s)
  { id: 5, a: 476,  b: 549,   light: "day",    env: "workshop", sunAz: 70, sunEl: 48 },  // Scene 3c: 11 AM Paratha Break (19.80 -> 22.85s)
  { id: 6, a: 549,  b: 824,   light: "day",    env: "workshop", sunAz: 55, sunEl: 40 },  // Scene 4: Jangipur Twist + Mono Flash (22.85 -> 34.30s)
  { id: 7, a: 824,  b: 945,   light: "day",    env: "workshop", sunAz: 68, sunEl: 48 },  // Scene 5: Mid-Video CTA Split Debate (34.30 -> 39.35s)
  { id: 8, a: 945,  b: 1176,  light: "golden", env: "workshop", sunAz: 18, sunEl: 16 },  // Scene 6: 6 PM Designer Sofa & EMI (39.35 -> 49.00s)
  { id: 9, a: 1176, b: TOTAL, light: "golden", env: "workshop", sunAz: 16, sunEl: 14 },  // Scene 7: Outro CTA Follow (49.00 -> 57.626s)
];

// Hard cut into Shot 8 (Scene 5 -> 6) so wall clocks/tables never ghost-overlap
export const XFADE: Record<number, number> = { 4: 4, 5: 4 };
export const FLASH_AT = 140;       // 5.85s white flash after Hook
export const MONO_FLASH_AT = 735;  // 30.62s "दूसरों को तोड़कर ले जा रहा है!"
export const MONO_END = 815;       // 33.96s

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = XFADE[s.id];
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [{ id: s.id - 1, alpha: 1 }, { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) }];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

export const clockHoursAt = (f: number): number => {
  const t = f / FPS;
  if (t < 5.85) return 8.75;
  if (t < 11.2) return 9.0 + 1.5 * smooth((t - 6.0) / 4.2); // 9:00 -> 10:30
  if (t < 19.8) return 10.5 + 0.5 * smooth((t - 16.5) / 2.2);
  if (t < 39.35) return 11.0;
  return 18.0; // 6:00 PM
};

export const monoAt = (f: number): number => {
  if (f < MONO_FLASH_AT || f >= MONO_END) return 0;
  if (f < MONO_FLASH_AT + 3) return (f - MONO_FLASH_AT + 1) / 3;
  if (f > MONO_END - 6) return (MONO_END - f) / 6;
  return 1;
};

export const flashAt = (f: number): number => {
  if (f >= FLASH_AT && f < FLASH_AT + 3) return [1, 0.65, 0.25][f - FLASH_AT];
  if (f >= MONO_FLASH_AT && f < MONO_FLASH_AT + 2) return [0.85, 0.35][f - MONO_FLASH_AT];
  return 0;
};

export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 49, roll: 0, ...c });
const run = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 14)));
  }
  return cur;
};

const pushK = (f: number, f0: number, rate: number, punch = 0, n = 20) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 6, (n - i - 0.5) / 6));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k],
  look,
  ...rest,
});

// ---- Full-body Safe-Zone Key Framings (FOV 48-52 deg, continuous choreography every 2-3s) ----
// Scene 1: Scale + Protagonist + Dost exit
const S1a = (f: number) => dolly([-0.78, 2.0, 10.6], [-0.78, 1.25, 1.3], pushK(f, 0, 0.0024, 0.004, 18), { fov: 50, roll: -0.014 });
const S1b = (f: number) => dolly([1.5, 1.9, 6.4], [1.4, 1.15, 0.4], pushK(f, 48, 0.0022), { fov: 49, roll: 0.018 });
const S1c = (f: number) => dolly([2.3, 1.95, 6.6], [2.7, 1.2, -1.2], pushK(f, 88, 0.0022), { fov: 49, roll: -0.018 });

// Scene 2: Morning Sofa & Seth (frame 140 active work -> Seth entry at ~10.6s = f254)
const S2a = (f: number) => dolly([-0.4, 2.05, 6.6], [-0.4, 1.3, -0.8], pushK(f, 140, 0.0022), { fov: 50 });
const S2b = (f: number) => dolly([-1.3, 1.85, 5.8], [-0.8, 1.18, -0.3], pushK(f, 200, 0.0022, 0.004, 18), { fov: 49, roll: -0.018 });
const S2c = (f: number) => dolly([0.5, 1.88, 6.0], [0.4, 1.15, 0.2], pushK(f, 254, 0.0024, 0.004, 18), { fov: 50, roll: 0.025 });

// Scene 3a: Seat Not Ready
const S3a = (f: number) => dolly([1.2, 1.9, 5.5], [1.0, 1.05, -0.4], pushK(f, 345, 0.0024, 0.004, 16), { fov: 50, roll: -0.02 });

// Scene 3b: Street scene with moving Toto (whole Toto + driver inside frame)
export const totoXAt = (f: number) => -4.8 + ((f - 405) / 71) * 9.6;
const S4a = (f: number) => {
  const tx = totoXAt(f);
  return dolly([tx - 1.8, 2.0, 8.2], [tx + 0.2, 1.2, 1.2], pushK(f, 405, 0.0022), { fov: 49, roll: 0.014 });
};

// Scene 3c: 11:00 Clock + all 3 Friends eating Paratha inside 15% safe margins
const S5a = (f: number) => dolly([0.0, 2.1, 6.9], [0.0, 1.35, -0.3], pushK(f, 476, 0.002), { fov: 50 });
const S5b = (f: number) => dolly([0.0, 1.95, 7.1], [0.0, 1.1, 0.2], pushK(f, 512, 0.0022), { fov: 51, roll: -0.015 });

// Scene 4: Jangipur Twist - Dost (549..650), Protagonist center cut (651..708), Dramatic Mono Twist (709..823)
const S6a = (f: number) => dolly([1.5, 1.95, 6.2], [1.6, 1.2, -0.7], pushK(f, 549, 0.0022), { fov: 50 });
const S6b = (f: number) => dolly([-0.25, 1.85, 5.4], [-0.25, 1.15, 0.2], pushK(f, 651, 0.0026, 0.004, 14), { fov: 49, roll: -0.018 });
const S6c = (f: number) => dolly([1.05, 1.95, 6.1], [1.1, 1.22, -0.8], pushK(f, 709, 0.0025), { fov: 50, roll: 0.02 });
const S6d = (f: number) => dolly([1.15, 1.88, 5.3], [1.15, 1.2, -0.9], pushK(f, 735, 0.0038, 0.006, 22), { fov: 50, roll: 0.04 });

// Scene 5: Mid-Video CTA - Protagonist full-body in center-bottom
const S7a = (f: number) => dolly([0.15, 2.0, 6.3], [0.15, 1.22, 0.0], pushK(f, 824, 0.002), { fov: 50 });
const S7b = (f: number) => dolly([-0.15, 1.92, 5.9], [0.1, 1.2, 0.1], pushK(f, 884, 0.0022), { fov: 50, roll: -0.012 });

// Scene 6: 6 PM Designer Sofa + EMI - Protagonist at x=-1.25 + Sofa full-body inside safe margins
const S8a = (f: number) => dolly([-0.25, 2.05, 6.5], [-0.35, 1.25, -0.4], pushK(f, 945, 0.0022), { fov: 50 });
const S8b = (f: number) => dolly([0.55, 1.88, 6.1], [-0.25, 1.12, -0.1], pushK(f, 1020, 0.0022, 0.004, 18), { fov: 50, roll: -0.015 });
const S8c = (f: number) => dolly([-0.95, 1.85, 5.8], [-0.55, 1.12, 0.1], pushK(f, 1098, 0.0024), { fov: 50, roll: 0.015 });

// Scene 7: Outro CTA Follow - Protagonist + designer sofa full-body
const S9a = (f: number) => dolly([-0.4, 1.95, 6.4], [-0.55, 1.15, 0.0], pushK(f, 1176, 0.002), { fov: 50, roll: 0.012 });
const S9b = (f: number) => dolly([-0.75, 1.9, 5.9], [-0.7, 1.18, 0.15], pushK(f, 1275, 0.0022), { fov: 49, roll: -0.01 });

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: 48, dur: 14, s: S1b }, { f: 88, dur: 14, s: S1c }],
  2: [{ f: 140, s: S2a }, { f: 200, dur: 14, s: S2b }, { f: 254, dur: 14, s: S2c }],
  3: [{ f: 345, s: S3a }],
  4: [{ f: 405, s: S4a }],
  5: [{ f: 476, s: S5a }, { f: 512, dur: 14, s: S5b }],
  6: [{ f: 549, s: S6a }, { f: 651, cut: true, s: S6b }, { f: 709, dur: 12, s: S6c }, { f: 735, cut: true, s: S6d }],
  7: [{ f: 824, s: S7a }, { f: 884, dur: 18, s: S7b }],
  8: [{ f: 945, s: S8a }, { f: 1020, dur: 18, s: S8b }, { f: 1098, dur: 16, s: S8c }],
  9: [{ f: 1176, s: S9a }, { f: 1275, dur: 18, s: S9b }],
};

const KICKS: { f: number; amp: number }[] = [
  { f: 365, amp: 0.03 },   // ~15.2s SEAT NOT READY stamp slam
  { f: 735, amp: 0.045 },  // ~30.62s Monochrome Seth warning shock
  { f: 960, amp: 0.02 },   // ~40.0s 6 PM sofa reveal
];

export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id] ?? CAMS[1], f);
  // Subtle continuous orbital parallax sway + micro camera shake during mono twist
  const sway = 0.14 * Math.sin(f * 0.045);
  const shake = f >= MONO_FLASH_AT && f < MONO_FLASH_AT + 16 ? 0.04 * Math.sin(f * 2.4) : 0;
  let k = 0;
  for (const x of KICKS) {
    const n = f - x.f;
    if (n >= 0 && n < 6) k += (n % 2 ? -1 : 1) * x.amp * (1 - n / 6);
  }
  return { ...c, pos: [c.pos[0] + sway + shake, c.pos[1] + shake * 0.4, c.pos[2]], roll: c.roll + k };
};

export const dofAt = (f: number): { cInf: number; focus?: (f: number) => V3 } => {
  const t = f / FPS;
  if (t < 5.85) return { cInf: t < 2.2 ? 6 : 8 };
  if (t < 14.35) return { cInf: t < 9.5 ? 0 : 7 };
  if (t < 16.85) return { cInf: 8 };
  if (t < 19.80) return { cInf: 5 };
  if (t < 22.85) return { cInf: 6 };
  if (t < 30.62) return { cInf: 7 };
  if (t < 34.30) return { cInf: 11 };
  if (t < 39.35) return { cInf: 0 };
  if (t < 49.00) return { cInf: t < 42.0 ? 0 : 7 };
  return { cInf: 6 };
};
