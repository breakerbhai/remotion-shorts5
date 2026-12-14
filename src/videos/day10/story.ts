// Frame-Locked 8-Beat / 14-Shot Viral Storyboard for Day 10 (24 fps, 1598 frames = 66.583s)
import { Easing } from "remotion";
import type { LightMode } from "./lights";

export const FPS = 24;
export const TOTAL = 1598; // Math.round(66.586063 * 24) @ 24 fps
export const fsec = (sec: number) => Math.round(sec * FPS);
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeCam = Easing.inOut(Easing.cubic);

export type ShotDef = {
  id: number;
  beat: number;
  a: number;
  b: number;
  light: LightMode;
  sunAz?: number;
  sunEl?: number;
};

export const SHOTS: ShotDef[] = [
  // Beat 1 (0.0s–8.5s | 0..204): Night Call Hook (9:30 PM at home, manager calls)
  { id: 1,  beat: 1, a: 0,    b: 108,  light: "night",   sunAz: 52, sunEl: 34 },
  { id: 2,  beat: 1, a: 108,  b: 204,  light: "night",   sunAz: 56, sunEl: 36 },
  // Beat 2 (8.5s–20.5s | 204..492): Cash Hope vs 3 Cushions Twist + Dimag Kharab impact
  { id: 3,  beat: 2, a: 204,  b: 296,  light: "night",   sunAz: 58, sunEl: 38 },
  { id: 4,  beat: 2, a: 296,  b: 446,  light: "night",   sunAz: 60, sunEl: 40 },
  { id: 5,  beat: 2, a: 446,  b: 492,  light: "night",   sunAz: 58, sunEl: 40 },
  // Beat 3 (20.5s–24.5s | 492..588): Late-Night Crafting (ply + foam -> 3 chair cushions)
  { id: 6,  beat: 3, a: 492,  b: 588,  light: "night",   sunAz: 62, sunEl: 42 },
  // Beat 4 (24.5s–32.3s | 588..775): Berhampore Night Scooter Ride & Shahi Hotel Treat
  { id: 7,  beat: 4, a: 588,  b: 668,  light: "night",   sunAz: 54, sunEl: 36 },
  { id: 8,  beat: 4, a: 668,  b: 775,  light: "night",   sunAz: 64, sunEl: 40 },
  // Beat 5 (32.3s–45.6s | 775..1094): Next Morning Toto Tyre Joke ("Khel raha hoon!")
  { id: 9,  beat: 5, a: 775,  b: 948,  light: "morning", sunAz: 60, sunEl: 40 },
  { id: 10, beat: 5, a: 948,  b: 1094, light: "morning", sunAz: 62, sunEl: 42 },
  // Beat 6 (45.6s–51.0s | 1094..1224): 10 More 18x18" Cushions Inside Workshop
  { id: 11, beat: 6, a: 1094, b: 1224, light: "morning", sunAz: 64, sunEl: 44 },
  // Beat 7 (51.0s–60.2s | 1224..1445): 3:30 PM Truck Arrival & 38 Cushions Loading Rush
  { id: 12, beat: 7, a: 1224, b: 1326, light: "day",     sunAz: 72, sunEl: 48 },
  { id: 13, beat: 7, a: 1326, b: 1445, light: "day",     sunAz: 74, sunEl: 48 },
  // Beat 8 (60.2s–66.58s | 1445..1598): Outro CTA ("COMMENT: WORK • DAY 11 KAL!")
  { id: 14, beat: 8, a: 1445, b: TOTAL, light: "day",    sunAz: 68, sunEl: 46 },
];

export const HOOK_MONO_AT = 18;
export const HOOK_MONO_END = 42;
export const TWIST_MONO_AT = 460;
export const TWIST_MONO_END = 484;
export const TWIST_SHAKE_AT = 460;

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// Wall clock hours synced to Day 10 timeline
export const clockHoursAt = (f: number): number => {
  if (f < 492) return 9.5;   // 9:30 PM workshop call
  if (f < 775) return 10.25; // 10:15 PM late-night finish
  if (f < 1094) return 10.0; // 10:00 AM next morning
  if (f < 1224) return 11.0; // 11:00 AM 10 cushions
  return 3.5;                // 3:30 PM truck arrival & loading
};

export const monoAt = (f: number): number => {
  if (f >= HOOK_MONO_AT && f < HOOK_MONO_END) {
    if (f < HOOK_MONO_AT + 3) return (f - HOOK_MONO_AT + 1) / 3;
    return 0.78;
  }
  if (f >= TWIST_MONO_AT && f < TWIST_MONO_END) {
    if (f < TWIST_MONO_AT + 3) return (f - TWIST_MONO_AT + 1) / 3;
    return 0.88;
  }
  return 0;
};

export const sweepAt = (f: number): number => {
  if (f >= HOOK_MONO_END - 8 && f < HOOK_MONO_END) return clamp01((f - (HOOK_MONO_END - 8)) / 8) * 1.15;
  if (f >= TWIST_MONO_END - 8 && f < TWIST_MONO_END) return clamp01((f - (TWIST_MONO_END - 8)) / 8) * 1.15;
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
  if (f >= TWIST_MONO_AT && f < TWIST_MONO_AT + 3) return [0.78, 0.44, 0.16][f - TWIST_MONO_AT];
  if (f === 204 || f === 296 || f === 588 || f === 775 || f === 1290 || f === 1416) return 0.25;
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
    cur = k.cut ? full(k.s(f)) : mix(cur, full(k.s(f)), easeCam(clamp01((f - k.f) / (k.dur ?? 24))));
  }
  return cur;
};

const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k],
  look,
  ...rest,
});

const CAMS: Record<number, Key[]> = {
  // Shot 1 (Beat 1a: 0..108): Night room wide/medium push-in — vibrating phone + starry window
  1: [
    { f: 0, s: (f) => dolly([0.15, 1.54, 4.15], [-0.05, 1.24, 0.25], pushK(f, 0, 0.0032), { fov: 49, roll: -0.010, fullBody: false }) },
  ],
  // Shot 2 (Beat 1b: 108..204): Manager phone call to ear — dramatic push-in
  2: [
    { f: 108, s: (f) => dolly([-0.25, 1.56, 3.75], [0.05, 1.25, 0.45], pushK(f, 108, 0.0035), { fov: 49, roll: 0.012, fullBody: false }) },
  ],
  // Shot 3 (Beat 2a: 204..296): Cash hope — beaming protagonist holding ₹ notes + floating cash FX
  3: [
    { f: 204, s: (f) => dolly([0.20, 1.56, 3.95], [0.0, 1.22, 0.40], pushK(f, 204, 0.0028), { fov: 49, roll: -0.010, fullBody: false }) },
  ],
  // Shot 4 (Beat 2b: 296..446): Workshop arrival -> Seth points at 3 bare chair cushion bases
  4: [
    { f: 296, s: (f) => dolly([0.45, 1.82, 5.20], [0.0, 1.18, -0.20], pushK(f, 296, 0.0022), { fov: 50 }) },
    { f: 368, dur: 24, s: (f) => dolly([-0.35, 1.72, 4.60], [0.15, 1.12, -0.75], pushK(f, 368, 0.0024), { fov: 50, roll: 0.010 }) },
  ],
  // Shot 5 (Beat 2c: 446..492): "Dimag poora kharab ho gaya" — shock reaction + impact shake
  5: [
    { f: 446, s: (f) => {
      const sh = f >= TWIST_SHAKE_AT && f < TWIST_SHAKE_AT + 12 ? Math.sin(f * 2.5) * 0.08 : 0;
      return dolly([sh, 1.52 + sh * 0.5, 3.55], [0, 1.22, 0.45], pushK(f, 446, 0.0038), { fov: 48, roll: sh * 0.45, fullBody: false });
    }},
  ],
  // Shot 6 (Beat 3: 492..588): Late-night crafting of 3 chair cushions (ply -> foam -> finished)
  6: [
    { f: 492, s: (f) => dolly([-0.82, 1.68, 4.10], [0.25, 1.10, -0.95], pushK(f, 492, 0.0028), { fov: 50, roll: -0.012 }) },
  ],
  // Shot 7 (Beat 4a: 588..668): Berhampore night scooter ride tracking dolly
  7: [
    { f: 588, s: (f) => {
      const u = smooth((f - 588) / 76);
      const sx = -4.2 + u * 5.6;
      return { pos: [sx - 0.65, 1.65, 5.35], look: [sx + 0.35, 1.15, 0.55], fov: 50, roll: 0.010, fullBody: false };
    }},
  ],
  // Shot 8 (Beat 4b: 668..775): Shahi Hotel outdoor table — mast khana + steam
  8: [
    { f: 668, s: (f) => dolly([4.45, 1.72, 3.15], [4.45, 1.24, -1.95], pushK(f, 668, 0.0024), { fov: 50, roll: -0.008 }) },
  ],
  // Shot 9 (Beat 5a: 775..948): Next morning — outside gate with Toto flat tyre + Dost changing it
  9: [
    { f: 775, s: (f) => dolly([0.45, 1.82, -0.35], [1.95, 1.05, -5.35], pushK(f, 775, 0.0022), { fov: 50 }) },
  ],
  // Shot 10 (Beat 5b: 948..1094): Dost "Khel raha hoon!" joke -> Protagonist heads inside
  10: [
    { f: 948, s: (f) => dolly([0.95, 1.66, -1.35], [1.75, 1.10, -5.05], pushK(f, 948, 0.0022), { fov: 49, roll: 0.010 }) },
    { f: 1038, dur: 20, s: (f) => dolly([0.65, 1.76, 1.25], [1.15, 1.15, -3.55], pushK(f, 1038, 0.0024), { fov: 50 }) },
  ],
  // Shot 11 (Beat 6: 1094..1224): Inside workshop — stacked pile of 10 x 18x18" cushions
  11: [
    { f: 1094, s: (f) => dolly([-0.35, 1.74, 4.45], [0.15, 1.18, -0.75], pushK(f, 1094, 0.0024), { fov: 50, roll: -0.010 }) },
  ],
  // Shot 12 (Beat 7a: 1224..1326): 3:30 PM finish -> whip-pan to pickup truck arriving at gate
  12: [
    { f: 1224, s: (f) => dolly([-0.25, 1.64, 4.25], [0.10, 1.18, -0.35], pushK(f, 1224, 0.0024), { fov: 50 }) },
    { f: 1290, cut: true, s: (f) => dolly([2.45, 1.82, 1.20], [2.65, 1.15, -5.75], pushK(f, 1290, 0.0032), { fov: 50, roll: 0.012, fullBody: false }) },
  ],
  // Shot 13 (Beat 7b: 1326..1445): High-energy loading montage of 38 cushions onto pickup truck
  13: [
    { f: 1326, s: (f) => dolly([0.85, 1.88, 1.45], [1.95, 1.12, -4.65], pushK(f, 1326, 0.0022), { fov: 50, fullBody: false }) },
  ],
  // Shot 14 (Beat 8: 1445..1598): Truck departs -> protagonist center-bottom safe zone CTA
  14: [
    { f: 1445, s: (f) => dolly([0.0, 1.68, 5.45], [0.0, 1.24, 0.40], pushK(f, 1445, 0.0020), { fov: 50 }) },
  ],
};

export const camAt = (id: number, f: number): Cam => run(CAMS[id] ?? CAMS[1], f);

export const dofAt = (f: number): { cInf: number } => {
  if (f < 296) return { cInf: 13 };
  if (f >= 446 && f < 492) return { cInf: 12 };
  if (f >= 668 && f < 775) return { cInf: 8 };
  return { cInf: 4 };
};
