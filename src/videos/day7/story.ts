// Timeline, 4 distinct environments, multi-angle camera choreography (3/4 Wide, Side Action, Waist-Up Medium),
// and exact story clock hours for Day 7 (24 fps, 1664 frames = 69.329s) synced to original attached audio.
import { Easing } from "remotion";
import type { LightMode } from "./lights";

export const FPS = 24;
export const TOTAL = 1664; // 69.329s @ 24 fps
export const fsec = (sec: number) => Math.round(sec * FPS);
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeCam = Easing.inOut(Easing.cubic);

export type Env = "homeRoom" | "brickAlley" | "mosque" | "workshop";
export type ShotDef = { id: number; a: number; b: number; light: LightMode; env: Env; sunAz?: number; sunEl?: number };

export const SHOTS: ShotDef[] = [
  { id: 1,  a: 0,    b: 73,    light: "morning", env: "workshop",   sunAz: 58, sunEl: 38 }, // Scene 1a: Outdoor/gate tempo + L-sofa crack (0.00 -> 3.05s)
  { id: 2,  a: 73,   b: 136,   light: "morning", env: "homeRoom",   sunAz: 62, sunEl: 40 }, // Scene 1b: Home room stuck render (3.05 -> 5.65s)
  { id: 3,  a: 136,  b: 274,   light: "morning", env: "homeRoom",   sunAz: 62, sunEl: 42 }, // Scene 2a: Home room 8 AM Day 6 render (5.65 -> 11.40s)
  { id: 4,  a: 274,  b: 391,   light: "morning", env: "brickAlley", sunAz: 72, sunEl: 46 }, // Scene 2b: Brick alley 10 AM -> 12 PM (11.40 -> 16.30s)
  { id: 5,  a: 391,  b: 458,   light: "morning", env: "mosque",     sunAz: 78, sunEl: 50 }, // Scene 2c: Jumma mosque exterior (16.30 -> 19.10s)
  { id: 6,  a: 458,  b: 743,   light: "day",     env: "workshop",   sunAz: 74, sunEl: 48 }, // Scene 3: 1 PM Seth call & 3 mistri + sofa base (19.10 -> 30.95s)
  { id: 7,  a: 743,  b: 998,   light: "day",     env: "workshop",   sunAz: 68, sunEl: 44 }, // Scene 4: Tempo arrival, Khatak B&W crack, flipped repair & 4 PM load (30.95 -> 41.60s)
  { id: 8,  a: 998,  b: 1134,  light: "day",     env: "workshop",   sunAz: 70, sunEl: 46 }, // Scene 5: Debate CTA (41.60 -> 47.25s)
  { id: 9,  a: 1134, b: 1388,  light: "night",   env: "homeRoom",   sunAz: 18, sunEl: 22 }, // Scene 6: Home room night - Tokens, 8:30 upload, 9:15 rec (47.25 -> 57.85s)
  { id: 10, a: 1388, b: TOTAL, light: "night",   env: "homeRoom",   sunAz: 16, sunEl: 20 }, // Scene 7: Home room night - Heartfelt outro & Day 8 (57.85 -> 69.33s)
];

export const HOOK_CRACK_AT = 4;
export const MONO_FLASH_AT = 846;  // 35.25s KHATAK!
export const MONO_END = 906;       // 37.75s

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// Exact working wall clock hours matching narration timestamps
export const clockHoursAt = (f: number): number => {
  const t = f / FPS;
  if (t < 5.65) return 7.92;                                              // ~7:55 AM
  if (t < 11.40) return 8.0;                                              // 8:00 AM exact
  if (t < 16.30) return 10.0 + 2.0 * smooth((t - 11.40) / 4.8);           // 10:00 AM -> 12:00 PM
  if (t < 19.10) return 12.5;                                             // 12:30 PM Jumma
  if (t < 30.95) return 13.0;                                             // 1:00 PM exact
  if (t < 47.25) return 16.0;                                             // 4:00 PM exact
  if (t < 53.90) return 20.5;                                             // 8:30 PM exact
  return 21.25;                                                           // 9:15 PM exact
};

export const TOKENS_MONO_AT = 1160; // 48.33s "render ke tokens bhi khatam"
export const TOKENS_MONO_END = 1208; // 50.33s

export const monoAt = (f: number): number => {
  if (f >= MONO_FLASH_AT && f < MONO_END) {
    if (f < MONO_FLASH_AT + 3) return (f - MONO_FLASH_AT + 1) / 3;
    return 1;
  }
  if (f >= TOKENS_MONO_AT && f < TOKENS_MONO_END) {
    if (f < TOKENS_MONO_AT + 3) return (f - TOKENS_MONO_AT + 1) / 3;
    return 1;
  }
  return 0;
};

export const sweepAt = (f: number): number => {
  // Desaturated B&W -> color sweep across frame at end of dramatic beats
  if (f >= MONO_END - 12 && f < MONO_END) return clamp01((f - (MONO_END - 12)) / 12) * 1.15;
  if (f >= TOKENS_MONO_END - 12 && f < TOKENS_MONO_END) return clamp01((f - (TOKENS_MONO_END - 12)) / 12) * 1.15;
  return -0.2;
};

export const whipAt = (f: number): number => {
  for (const s of SHOTS) {
    if (s.a === 0) continue;
    const d = Math.abs(f - s.a);
    if (d <= 2) return 1.0 - d * 0.35;
  }
  return 0;
};

export const flashAt = (f: number): number => {
  if (f >= HOOK_CRACK_AT && f < HOOK_CRACK_AT + 3) return [0.85, 0.5, 0.18][f - HOOK_CRACK_AT];
  if (f === 73 || f === 74) return f === 73 ? 0.5 : 0.2;
  if (f >= MONO_FLASH_AT && f < MONO_FLASH_AT + 3) return [0.95, 0.55, 0.2][f - MONO_FLASH_AT];
  return 0;
};

export type Cam = { pos: V3; look: V3; fov: number; roll: number; fullBody?: boolean };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => Shot };

const mix = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3,
  look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
  fullBody: b.fullBody ?? a.fullBody,
});
const full = (c: Shot): Cam => ({ fov: 50, roll: 0, fullBody: true, ...c });
const run = (keys: Key[], f: number): Cam => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), easeCam(clamp01((f - k.f) / (k.dur ?? 26))));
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

// Multi-angle cuts every 2.5-3s: 3/4 Wide Shot <-> Side Action Angle <-> Waist-Up Medium Shot
const CAMS: Record<number, Key[]> = {
  // Shot 1 (0..73): 3/4 Wide tempo loading -> Side Action crack close-up
  1: [
    { f: 0, s: (f) => dolly([-1.4, 2.15, 5.4], [0.2, 1.0, -2.2], pushK(f, 0, 0.0024), { fov: 50, roll: -0.012 }) },
    { f: 34, dur: 24, s: (f) => dolly([1.85, 1.85, 3.9], [-0.15, 0.95, -0.75], pushK(f, 34, 0.0028), { fov: 49, roll: 0.02, fullBody: false }) },
  ],
  // Shot 2 (73..136): Home room desk 3/4 angle -> Waist-up medium shock
  2: [
    { f: 73, s: (f) => dolly([1.65, 1.95, 5.2], [-0.1, 1.15, -0.3], pushK(f, 73, 0.0024), { fov: 50, roll: -0.014 }) },
    { f: 105, dur: 24, s: (f) => dolly([-0.4, 1.78, 4.4], [0.25, 1.25, 0.25], pushK(f, 105, 0.0026), { fov: 49, roll: 0.012, fullBody: false }) },
  ],
  // Shot 3 (136..274): Home room 8:00 AM clock 3/4 wide -> Side desk view
  3: [
    { f: 136, s: (f) => dolly([0.8, 2.1, 6.2], [0.0, 1.35, -0.8], pushK(f, 136, 0.0022), { fov: 50 }) },
    { f: 205, dur: 28, s: (f) => dolly([-1.9, 1.85, 4.9], [-0.15, 1.2, -0.2], pushK(f, 205, 0.0024), { fov: 50, roll: -0.012 }) },
  ],
  // Shot 4 (274..391): Outdoor brick alley 3/4 wide -> Side carrying action (zero clipping!)
  4: [
    { f: 274, s: (f) => dolly([0.0, 2.1, 6.6], [0.0, 1.05, -0.5], pushK(f, 274, 0.0022), { fov: 50, roll: 0.01 }) },
    { f: 332, dur: 26, s: (f) => dolly([2.35, 1.95, 5.4], [0.1, 1.0, -0.55], pushK(f, 332, 0.0024), { fov: 50, roll: -0.014 }) },
  ],
  // Shot 5 (391..458): Jumma mosque exterior 3/4 establishing walk
  5: [
    { f: 391, s: (f) => dolly([-0.9, 2.15, 6.8], [0.0, 1.45, -2.0], pushK(f, 391, 0.0022), { fov: 50 }) },
  ],
  // Shot 6 (458..743): Workshop 1 PM Seth call -> 3 Mistri 3/4 wide -> Side hammering action -> Waist-up medium
  6: [
    { f: 458, s: (f) => dolly([0.2, 1.95, 5.6], [0.0, 1.15, 0.35], pushK(f, 458, 0.0022), { fov: 50, roll: -0.01 }) },
    { f: 525, dur: 28, s: (f) => dolly([0.35, 2.25, 7.2], [0.1, 1.15, -0.85], pushK(f, 525, 0.0020), { fov: 51, roll: 0.012 }) },
    { f: 615, dur: 28, s: (f) => dolly([-2.35, 1.85, 5.3], [-0.15, 1.0, -0.25], pushK(f, 615, 0.0024), { fov: 50, roll: -0.014 }) },
    { f: 682, dur: 26, s: (f) => dolly([1.4, 1.75, 4.7], [-0.35, 1.12, 0.45], pushK(f, 682, 0.0025), { fov: 49, roll: 0.014, fullBody: false }) },
  ],
  // Shot 7 (743..998): Gate pickup arrival -> Seth "Utha de!" -> KHATAK B&W -> Flipped sofa repair -> 4 PM load
  7: [
    { f: 743, s: (f) => dolly([-1.1, 2.2, 7.0], [0.6, 1.25, -2.2], pushK(f, 743, 0.0022), { fov: 51 }) },
    { f: 804, dur: 24, s: (f) => dolly([1.8, 1.95, 5.6], [0.1, 1.1, -0.3], pushK(f, 804, 0.0024), { fov: 50, roll: -0.014 }) },
    { f: 846, cut: true, s: (f) => dolly([-1.4, 1.85, 5.6], [-0.25, 0.95, -0.25], pushK(f, 846, 0.0036, 0.006, 20), { fov: 50, roll: 0.032 }) },
    { f: 906, dur: 26, s: (f) => dolly([-2.1, 1.72, 5.1], [-0.15, 0.85, -0.35], pushK(f, 906, 0.0025), { fov: 50, roll: -0.012 }) },
    { f: 956, dur: 24, s: (f) => dolly([0.8, 2.25, 6.8], [0.8, 1.3, -2.8], pushK(f, 956, 0.0024), { fov: 51 }) },
  ],
  // Shot 8 (998..1134): Debate Comment CTA (center-bottom full body)
  8: [
    { f: 998, s: (f) => dolly([0.0, 2.0, 6.4], [0.0, 1.15, 0.25], pushK(f, 998, 0.002), { fov: 50 }) },
    { f: 1068, dur: 28, s: (f) => dolly([-0.6, 1.92, 6.0], [0.0, 1.15, 0.25], pushK(f, 1068, 0.0022), { fov: 50, roll: -0.01 }) },
  ],
  // Shot 9 (1134..1388): Home room night - Tokens -> 8:30 upload -> 9:15 live mic recording
  9: [
    { f: 1134, s: (f) => dolly([1.45, 2.0, 5.8], [-0.1, 1.18, -0.25], pushK(f, 1134, 0.0022), { fov: 50, roll: -0.012 }) },
    { f: 1212, dur: 26, s: (f) => dolly([-1.65, 1.92, 5.6], [-0.1, 1.16, -0.25], pushK(f, 1212, 0.0022), { fov: 50, roll: 0.012 }) },
    { f: 1294, dur: 28, s: (f) => dolly([1.25, 1.85, 5.2], [0.0, 1.15, -0.15], pushK(f, 1294, 0.0024), { fov: 50, roll: -0.010 }) },
  ],
  // Shot 10 (1388..1664): Home room night - Heartfelt dolly-in -> Wave & Day 8 CTA
  10: [
    { f: 1388, s: (f) => dolly([0.2, 1.92, 6.2], [0.0, 1.05, 0.25], pushK(f, 1388, 0.0022), { fov: 50, roll: 0.01 }) },
    { f: 1475, dur: 34, s: (f) => dolly([-0.45, 1.78, 4.9], [0.0, 1.22, 0.25], pushK(f, 1475, 0.0024), { fov: 49, roll: -0.008, fullBody: false }) },
    { f: 1565, dur: 30, s: (f) => dolly([0.25, 1.92, 6.2], [0.0, 1.05, 0.25], pushK(f, 1565, 0.002), { fov: 50 }) },
  ],
};

const KICKS: { f: number; amp: number }[] = [
  { f: 4, amp: 0.04 },
  { f: 73, amp: 0.025 },
  { f: 846, amp: 0.05 },
  { f: 1134, amp: 0.025 },
];

export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id] ?? CAMS[1], f);
  const sway = 0.09 * Math.sin(f * 0.042);
  const shake = f >= MONO_FLASH_AT && f < MONO_FLASH_AT + 18 ? 0.045 * Math.sin(f * 2.5) : 0;
  let k = 0;
  for (const x of KICKS) {
    const n = f - x.f;
    if (n >= 0 && n < 7) k += (n % 2 ? -1 : 1) * x.amp * (1 - n / 7);
  }
  return { ...c, pos: [c.pos[0] + sway + shake, c.pos[1] + shake * 0.4, c.pos[2]], roll: c.roll + k };
};

export const dofAt = (f: number): { cInf: number } => {
  const t = f / FPS;
  if (t < 3.05) return { cInf: 7 };
  if (t < 5.65) return { cInf: 5 };
  if (t < 11.40) return { cInf: 0 };
  if (t < 16.30) return { cInf: 4 };
  if (t < 19.10) return { cInf: 5 };
  if (t < 30.95) return { cInf: t < 22.5 ? 6 : 4 };
  if (t < 37.75) return { cInf: t >= 35.25 ? 10 : 4 };
  if (t < 41.60) return { cInf: 4 };
  if (t < 47.25) return { cInf: 0 };
  if (t < 57.85) return { cInf: 5 };
  return { cInf: 6 };
};
