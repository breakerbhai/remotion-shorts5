// Frame-Locked 12-Cut Viral Storyboard for Day 9 (24 fps, 934 frames = 38.917s)
// Uses Easing.inOut(Easing.cubic) camera glides, wall clock sync, B&W->color flash, whip-pans, and full-body safe framing.
import { Easing } from "remotion";
import type { LightMode } from "./lights";

export const FPS = 24;
export const TOTAL = 934; // Math.round(38.922449 * 24) @ 24 fps
export const fsec = (sec: number) => Math.round(sec * FPS);
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeCam = Easing.inOut(Easing.cubic);

export type ShotDef = { id: number; cut: number; a: number; b: number; light: LightMode; sunAz?: number; sunEl?: number };

export const SHOTS: ShotDef[] = [
  // Cut 1 (00:00.0 - 00:01.7 | 0..41): Extreme CU - stapler + vibrating phone + hunger waves
  { id: 1,  cut: 1,  a: 0,   b: 41,  light: "morning", sunAz: 58, sunEl: 40 },
  // Cut 2 (00:01.7 - 00:03.3 | 41..79): Whip-pan to gate - pickup truck headlights + exhaust + HONK!
  { id: 2,  cut: 2,  a: 41,  b: 79,  light: "morning", sunAz: 62, sunEl: 42 },
  // Cut 3 (00:03.3 - 00:05.3 | 79..127): Medium reaction - unfinished bare wood sofa + shock face + B&W flash
  { id: 3,  cut: 3,  a: 79,  b: 127, light: "morning", sunAz: 60, sunEl: 42 },
  // Cut 4 (00:05.3 - 00:06.8 | 127..163): Wide establishing shot of workshop + DAY 9 / 30 3D title
  { id: 4,  cut: 4,  a: 127, b: 163, light: "morning", sunAz: 64, sunEl: 44 },
  // Cut 5a (00:06.8 - 00:09.8 | 163..236): Seth showing 9:00 watch inside workshop
  { id: 5,  cut: 5,  a: 163, b: 236, light: "morning", sunAz: 62, sunEl: 42 },
  // Cut 5b (00:09.8 - 00:12.2 | 236..293): Whip-pan to gate/window showing 7:00 AM monsoon rain & puddle splashes
  { id: 6,  cut: 5,  a: 236, b: 293, light: "rain",    sunAz: 50, sunEl: 44 },
  // Cut 6 (00:12.2 - 00:15.5 | 293..372): 10:00 AM clock; Protagonist enters blue-tirpal gate, confronts angry Seth
  { id: 7,  cut: 6,  a: 293, b: 372, light: "rain",    sunAz: 54, sunEl: 45 },
  // Cut 7 (00:15.5 - 00:18.4 | 372..442): Toto bringing bare wood frame -> fast pneumatic stapler assembly
  { id: 8,  cut: 7,  a: 372, b: 442, light: "day",     sunAz: 72, sunEl: 48 },
  // Cut 8 (00:18.4 - 00:22.1 | 442..530): 1:30 PM medium CU - protagonist clutching stomach (tez bhookh)
  { id: 9,  cut: 8,  a: 442, b: 530, light: "day",     sunAz: 74, sunEl: 48 },
  // Cut 9 (00:22.1 - 00:26.4 | 530..634): Protagonist holding phone to ear ("5 MIN MEIN AATA HOON")
  { id: 10, cut: 9,  a: 530, b: 634, light: "day",     sunAz: 72, sunEl: 48 },
  // Cut 10 (00:26.4 - 00:30.3 | 634..727): Pickup truck reverses to gate; Seth yells "JALDI BANA!" + impact shake
  { id: 11, cut: 10, a: 634, b: 727, light: "day",     sunAz: 70, sunEl: 46 },
  // Cut 11 (00:30.3 - 00:33.8 | 727..811): Fast hustle with speed lines + sweat -> sofa finished & loaded with Dost
  { id: 12, cut: 11, a: 727, b: 811, light: "day",     sunAz: 74, sunEl: 48 },
  // Cut 12 (00:33.8 - 00:38.92 | 811..934): Truck departs; protagonist center-bottom safe zone -> DAY 10 & FOLLOW
  { id: 13, cut: 12, a: 811, b: TOTAL, light: "day",   sunAz: 68, sunEl: 46 },
];

export const SHOCK_MONO_AT = 79;
export const SHOCK_MONO_END = 104;
export const YELL_SHAKE_AT = 684; // ~28.5s "Jaldi bana!" impact shake

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// Working wall clock synced to Day 9 timestamps
export const clockHoursAt = (f: number): number => {
  if (f < 236) return 9.0;   // 9:00 AM Seth deadline
  if (f < 293) return 7.0;   // 7:00 AM rain started
  if (f < 442) return 10.0;  // 10:00 AM reached karkhaana
  if (f < 634) return 13.5;  // 1:30 PM tez bhookh
  return 14.0;               // 2:00 PM rush load
};

export const monoAt = (f: number): number => {
  if (f >= SHOCK_MONO_AT && f < SHOCK_MONO_END) {
    if (f < SHOCK_MONO_AT + 3) return (f - SHOCK_MONO_AT + 1) / 3;
    return 0.88;
  }
  return 0;
};

export const sweepAt = (f: number): number => {
  if (f >= SHOCK_MONO_END - 8 && f < SHOCK_MONO_END) return clamp01((f - (SHOCK_MONO_END - 8)) / 8) * 1.15;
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
  if (f >= SHOCK_MONO_AT && f < SHOCK_MONO_AT + 3) return [0.75, 0.42, 0.14][f - SHOCK_MONO_AT];
  if (f === 41 || f === 236 || f === 634) return 0.25;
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
  // Shot 1 (Cut 1: 0..41): Close-up — stapler hand + vibrating phone + hunger waves (inside 15% safe margins)
  1: [
    { f: 0, s: (f) => dolly([0.08, 1.46, 3.95], [0.02, 1.24, 0.35], pushK(f, 0, 0.0035), { fov: 49, roll: -0.012, fullBody: false }) },
  ],
  // Shot 2 (Cut 2: 41..79): Whip-pan to gate opening — pickup truck headlights + exhaust + HONK!
  2: [
    { f: 41, s: (f) => dolly([2.55, 1.82, 1.25], [2.75, 1.15, -5.75], pushK(f, 41, 0.0035), { fov: 50, roll: 0.012, fullBody: false }) },
  ],
  // Shot 3 (Cut 3: 79..127): Medium reaction — shocked protagonist beside unfinished bare wooden sofa
  3: [
    { f: 79, s: (f) => dolly([-0.30, 1.56, 3.95], [0.10, 1.24, -0.25], pushK(f, 79, 0.0035), { fov: 49, roll: -0.014, fullBody: false }) },
  ],
  // Shot 4 (Cut 4: 127..163): Wide establishing shot of real workshop + DAY 9 / 30 3D title
  4: [
    { f: 127, s: (f) => dolly([0.55, 1.98, 5.65], [-0.15, 1.28, -1.40], pushK(f, 127, 0.0025), { fov: 50, roll: 0.008 }) },
  ],
  // Shot 5 (Cut 5a: 163..236): Seth showing 9:00 watch
  5: [
    { f: 163, s: (f) => dolly([-0.65, 1.72, 4.95], [-0.40, 1.15, 0.20], pushK(f, 163, 0.0025), { fov: 50 }) },
  ],
  // Shot 6 (Cut 5b: 236..293): Whip-pan to gate/wall clock at 7:00 AM showing heavy monsoon rain outside
  6: [
    { f: 236, s: (f) => dolly([1.35, 2.05, 0.25], [1.85, 1.75, -5.0], pushK(f, 236, 0.0026), { fov: 50, roll: 0.012, fullBody: false }) },
  ],
  // Shot 7 (Cut 6: 293..372): 10:00 AM; Protagonist enters blue-tirpal gate -> confronts angry Seth pointing at watch
  7: [
    { f: 293, s: (f) => dolly([0.85, 1.82, 5.35], [0.10, 1.15, -0.35], pushK(f, 293, 0.0024), { fov: 50 }) },
    { f: 330, dur: 24, s: (f) => dolly([0.02, 1.72, 5.25], [0.02, 1.18, 0.30], pushK(f, 330, 0.0026), { fov: 50, roll: -0.012 }) },
  ],
  // Shot 8 (Cut 7: 372..442): Toto bringing bare sofa frame -> fast pneumatic stapler assembly
  8: [
    { f: 372, s: (f) => dolly([1.60, 1.95, 1.65], [2.45, 1.05, -5.15], pushK(f, 372, 0.0026), { fov: 50, fullBody: false }) },
    { f: 407, cut: true, s: (f) => dolly([-0.85, 1.62, 4.10], [0.25, 1.08, -0.55], pushK(f, 407, 0.0030), { fov: 50 }) },
  ],
  // Shot 9 (Cut 8: 442..530): 1:30 PM medium CU — clutching stomach (tez bhookh) + hunger waves
  9: [
    { f: 442, s: (f) => dolly([0.20, 1.48, 3.65], [0.0, 1.12, 0.45], pushK(f, 442, 0.0032), { fov: 49, roll: 0.012, fullBody: false }) },
  ],
  // Shot 10 (Cut 9: 530..634): Phone to ear ("5 MIN MEIN AATA HOON")
  10: [
    { f: 530, s: (f) => dolly([-0.35, 1.56, 3.85], [0.0, 1.24, 0.45], pushK(f, 530, 0.0026), { fov: 49, roll: -0.010, fullBody: false }) },
  ],
  // Shot 11 (Cut 10: 634..727): Pickup reverses into gate view -> Seth yells "JALDI BANA!" + impact shake
  11: [
    { f: 634, s: (f) => dolly([2.55, 1.84, 1.25], [2.75, 1.15, -5.75], pushK(f, 634, 0.0024), { fov: 50, fullBody: false }) },
    { f: 682, cut: true, s: (f) => {
      const sh = f >= YELL_SHAKE_AT && f < YELL_SHAKE_AT + 12 ? Math.sin(f * 2.4) * 0.08 : 0;
      return dolly([-0.35 + sh, 1.68 + sh * 0.5, 4.75], [-0.35, 1.20, 0.15], pushK(f, 682, 0.0032), { fov: 49, roll: sh * 0.45 });
    }},
  ],
  // Shot 12 (Cut 11: 727..811): Fast hustle speed lines -> sofa finished & loaded with Dost onto pickup truck
  12: [
    { f: 727, s: (f) => dolly([-0.65, 1.72, 4.65], [0.25, 1.12, -0.35], pushK(f, 727, 0.0030), { fov: 50 }) },
    { f: 766, cut: true, s: (f) => dolly([0.85, 1.88, 2.25], [1.95, 1.12, -4.45], pushK(f, 766, 0.0024), { fov: 50, fullBody: false }) },
  ],
  // Shot 13 (Cut 12: 811..934): Truck departs; protagonist center-bottom safe zone -> DAY 10 & FOLLOW
  13: [
    { f: 811, s: (f) => dolly([0.0, 1.68, 5.45], [0.0, 1.24, 0.40], pushK(f, 811, 0.0022), { fov: 50 }) },
  ],
};

export const camAt = (id: number, f: number): Cam => run(CAMS[id] ?? CAMS[1], f);

export const dofAt = (f: number): { cInf: number } => {
  if (f < 41) return { cInf: 14 };
  if (f >= 79 && f < 127) return { cInf: 12 };
  if (f >= 442 && f < 634) return { cInf: 12 };
  if (f >= 682 && f < 727) return { cInf: 10 };
  return { cInf: 4 };
};
