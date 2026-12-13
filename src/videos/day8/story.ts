// Frame-Locked 6-Scene Storyboard for Day 8 (24 fps, 1839 frames = 76.625s)
// Uses Easing.inOut(Easing.cubic) smooth camera cuts every 2.5-3s, working wall clock, and full-body safe framing.
import { Easing } from "remotion";
import type { LightMode } from "./lights";

export const FPS = 24;
export const TOTAL = 1839; // 76.625s @ 24 fps
export const fsec = (sec: number) => Math.round(sec * FPS);
export type V3 = [number, number, number];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeCam = Easing.inOut(Easing.cubic);

export type Env = "hookSplit" | "workshop" | "kiteGround" | "schoolGate";
export type ShotDef = { id: number; a: number; b: number; light: LightMode; env: Env; sunAz?: number; sunEl?: number };

// Exact 6-Scene Storyboard (0 - 1839 frames)
export const SHOTS: ShotDef[] = [
  // Scene 1: Mystery Hook (00:00.00 - 00:07.65 | 0..184)
  { id: 1,  a: 0,    b: 101,   light: "day",     env: "hookSplit",  sunAz: 68, sunEl: 46 }, // 0.00 - 4.21s split hook (stapler + school bag + AGE: 19)
  { id: 2,  a: 101,  b: 185,   light: "day",     env: "hookSplit",  sunAz: 68, sunEl: 46 }, // 4.21 - 7.65s zoom-in on determined eyes
  // Scene 2: Day 8 Intro, 9:00 AM WhatsApp Defect & 9:45 AM Empty Workshop (00:07.65 - 00:31.10 | 185..746)
  { id: 3,  a: 185,  b: 410,   light: "morning", env: "workshop",   sunAz: 58, sunEl: 38 }, // 7.65 - 17.07s DAY 8 title + 9:00 AM WhatsApp defect video
  { id: 4,  a: 410,  b: 747,   light: "morning", env: "workshop",   sunAz: 62, sunEl: 40 }, // 17.07 - 31.10s 9:45 AM empty workshop + cabin door opens
  // Scene 3: Toto Frame Run, Seth's Order & Screw Jugaad (00:31.10 - 00:47.30 | 747..1135)
  { id: 5,  a: 747,  b: 839,   light: "day",     env: "workshop",   sunAz: 72, sunEl: 46 }, // 31.10 - 34.97s Seth inside cabin + Toto bare wood frame
  { id: 6,  a: 839,  b: 941,   light: "day",     env: "workshop",   sunAz: 74, sunEl: 48 }, // 34.97 - 39.20s Seth order & 3-seater packing
  { id: 7,  a: 941,  b: 1013,  light: "night",   env: "workshop",   sunAz: 20, sunEl: 24 }, // 39.20 - 42.20s Night screw flashback smirk
  { id: 8,  a: 1013, b: 1136,  light: "day",     env: "workshop",   sunAz: 74, sunEl: 48 }, // 42.20 - 47.30s 1:30 PM 2-seater assembly + clear plastic wrap
  // Scene 4: Rs 270 Cash Win (00:47.30 - 00:55.30 | 1136..1327)
  { id: 9,  a: 1136, b: 1328,  light: "day",     env: "workshop",   sunAz: 70, sunEl: 46 }, // 47.30 - 55.30s Friend hands Rs 270 cash + KHATA -> JEB badge
  // Scene 5: Evening Kite Ground & 26 Dec School Decision (00:55.30 - 01:09.30 | 1328..1663)
  { id: 10, a: 1328, b: 1664,  light: "sunset",  env: "kiteGround", sunAz: 14, sunEl: 13 }, // 55.30 - 69.30s 5:00 PM maidan kites + friend + 26 DEC calendar
  // Scene 6: Debate Comment CTA & Day 9 Cliffhanger (01:09.30 - 01:16.625 | 1664..1839)
  { id: 11, a: 1664, b: TOTAL, light: "sunset",  env: "schoolGate", sunAz: 18, sunEl: 16 }, // 69.30 - 76.625s Debate CTA + Brother walk toward school gate DAY 9
];

export const HOOK_FLASH_AT = 12;
export const DEFECT_MONO_AT = 332;   // 13.83s red defect alert pulse
export const DEFECT_MONO_END = 374;  // 15.58s

export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];

// Working wall clock hours synced to story timestamps
export const clockHoursAt = (f: number): number => {
  const t = f / FPS;
  if (t < 17.07) return 9.0;   // 9:00 AM
  if (t < 31.10) return 9.75;  // 9:45 AM
  if (t < 39.20) return 11.25; // 11:15 AM
  if (t < 42.20) return 22.5;  // 10:30 PM night flashback
  if (t < 47.30) return 13.5;  // 1:30 PM
  if (t < 55.30) return 14.0;  // 2:00 PM
  return 17.0;                 // 5:00 PM
};

export const monoAt = (f: number): number => {
  if (f >= DEFECT_MONO_AT && f < DEFECT_MONO_END) {
    if (f < DEFECT_MONO_AT + 3) return (f - DEFECT_MONO_AT + 1) / 3;
    return 0.72;
  }
  return 0;
};

export const sweepAt = (f: number): number => {
  if (f >= DEFECT_MONO_END - 10 && f < DEFECT_MONO_END) return clamp01((f - (DEFECT_MONO_END - 10)) / 10) * 1.15;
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
  if (f >= HOOK_FLASH_AT && f < HOOK_FLASH_AT + 3) return [0.75, 0.42, 0.14][f - HOOK_FLASH_AT];
  if (f === 185 || f === 747 || f === 1328 || f === 1664) return 0.35;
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

const pushK = (f: number, f0: number, rate: number) => Math.exp(-rate * Math.max(0, f - f0));
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot => ({
  pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k],
  look,
  ...rest,
});

// Multi-angle cuts every 2.5-3s with smooth Easing.inOut(Easing.cubic) transitions
const CAMS: Record<number, Key[]> = {
  // Shot 1 (0..101): Split hook wide hero -> slight heroic angle
  1: [
    { f: 0, s: (f) => dolly([0.0, 1.62, 5.55], [0.0, 1.15, -0.2], pushK(f, 0, 0.0022), { fov: 50, roll: -0.014 }) },
    { f: 52, dur: 26, s: (f) => dolly([1.05, 1.56, 5.45], [0.0, 1.15, -0.2], pushK(f, 52, 0.0024), { fov: 50, roll: 0.014 }) },
  ],
  // Shot 2 (101..185): Fast zoom-in on determined eyes
  2: [
    { f: 101, s: (f) => dolly([0.2, 1.52, 4.1], [0.0, 1.38, 0.0], pushK(f, 101, 0.0042), { fov: 49, fullBody: false }) },
    { f: 132, dur: 24, s: (f) => dolly([-0.15, 1.48, 2.75], [0.0, 1.48, 0.0], pushK(f, 132, 0.0038), { fov: 48, fullBody: false }) },
  ],
  // Shot 3 (185..410): Workshop 9:00 AM phone check -> close reaction on defect
  3: [
    { f: 185, s: (f) => dolly([-0.95, 1.82, 5.65], [-0.05, 1.15, 0.25], pushK(f, 185, 0.0022), { fov: 50 }) },
    { f: 260, dur: 28, s: (f) => dolly([0.75, 1.72, 5.35], [-0.05, 1.15, 0.30], pushK(f, 260, 0.0025), { fov: 50, roll: -0.010 }) },
    { f: 340, dur: 24, s: (f) => dolly([-0.25, 1.65, 4.85], [-0.05, 1.22, 0.35], pushK(f, 340, 0.0026), { fov: 50, roll: 0.014 }) },
  ],
  // Shot 4 (410..747): 9:45 AM sneaking into empty corrugated workshop + cabin door opening
  4: [
    { f: 410, s: (f) => dolly([2.35, 2.05, 6.2], [-0.45, 1.15, -1.2], pushK(f, 410, 0.0020), { fov: 50 }) },
    { f: 525, dur: 28, s: (f) => dolly([0.45, 1.78, 5.2], [-0.35, 1.10, -0.4], pushK(f, 525, 0.0022), { fov: 50, roll: 0.012 }) },
    { f: 642, dur: 26, s: (f) => dolly([-1.55, 1.72, 4.85], [-0.75, 1.10, -0.8], pushK(f, 642, 0.0024), { fov: 50, roll: -0.012 }) },
  ],
  // Shot 5 (747..839): Seth inside cabin window -> Toto e-rickshaw frame run
  5: [
    { f: 747, s: (f) => dolly([-1.4, 1.72, 2.25], [-2.15, 1.45, -1.7], pushK(f, 747, 0.0024), { fov: 49, fullBody: false }) },
    { f: 782, dur: 24, s: (f) => dolly([1.8, 1.95, 2.3], [2.45, 1.05, -4.6], pushK(f, 782, 0.0022), { fov: 50 }) },
  ],
  // Shot 6 (839..941): Seth order & packing 3-seater signature sofa
  6: [
    { f: 839, s: (f) => dolly([-1.2, 1.92, 6.05], [0.05, 1.08, -0.25], pushK(f, 839, 0.0020), { fov: 50 }) },
    { f: 892, dur: 26, s: (f) => dolly([1.25, 1.82, 5.65], [0.05, 1.08, -0.2], pushK(f, 892, 0.0022), { fov: 50, roll: 0.012 }) },
  ],
  // Shot 7 (941..1013): Night flashback screw smirk
  7: [
    { f: 941, s: (f) => dolly([0.95, 1.55, 3.85], [0.15, 0.92, -0.35], pushK(f, 941, 0.0028), { fov: 49, roll: -0.018 }) },
  ],
  // Shot 8 (1013..1136): 1:30 PM 2-seater assembly + clear plastic wrap
  8: [
    { f: 1013, s: (f) => dolly([-1.1, 1.78, 5.15], [0.2, 1.05, -0.25], pushK(f, 1013, 0.0024), { fov: 50 }) },
    { f: 1072, dur: 24, s: (f) => dolly([1.25, 1.72, 4.85], [0.2, 1.02, -0.30], pushK(f, 1072, 0.0025), { fov: 50, roll: 0.014 }) },
  ],
  // Shot 9 (1136..1328): Rs 270 cash handover + happy celebration
  9: [
    { f: 1136, s: (f) => dolly([0.0, 1.78, 5.75], [0.0, 1.15, 0.25], pushK(f, 1136, 0.0020), { fov: 50 }) },
    { f: 1218, dur: 26, s: (f) => dolly([-0.75, 1.75, 5.55], [0.0, 1.18, 0.25], pushK(f, 1218, 0.0022), { fov: 50, roll: -0.010 }) },
  ],
  // Shot 10 (1328..1664): 5:00 PM golden sunset kite ground + 26 Dec push-in
  10: [
    { f: 1328, s: (f) => dolly([1.1, 1.92, 6.45], [0.0, 1.25, -0.2], pushK(f, 1328, 0.0020), { fov: 50 }) },
    { f: 1412, dur: 28, s: (f) => dolly([-1.1, 1.82, 5.85], [0.0, 1.18, 0.15], pushK(f, 1412, 0.0020), { fov: 50, roll: 0.01 }) },
    { f: 1510, dur: 30, s: (f) => dolly([0.25, 1.66, 4.65], [0.0, 1.22, 0.25], pushK(f, 1510, 0.0028), { fov: 50 }) },
  ],
  // Shot 11 (1664..1839): Debate CTA center-bottom safe framing -> walking with brother toward school gate
  11: [
    { f: 1664, s: (f) => dolly([0.0, 1.72, 5.4], [0.0, 1.32, 0.3], pushK(f, 1664, 0.0018), { fov: 50 }) },
    { f: 1766, dur: 28, s: (f) => dolly([0.85, 1.82, 5.95], [0.0, 1.25, -1.8], pushK(f, 1766, 0.0024), { fov: 50, roll: -0.01 }) },
  ],
};

export const camAt = (id: number, f: number): Cam => run(CAMS[id] ?? CAMS[1], f);

// Smooth DOF: sharp on establishing wides, subtle bokeh on close-ups
export const dofAt = (f: number): { cInf: number } => {
  if (f >= 101 && f < 185) return { cInf: 14 };
  if (f >= 340 && f < 410) return { cInf: 10 };
  if (f >= 747 && f < 785) return { cInf: 11 };
  if (f >= 941 && f < 1013) return { cInf: 11 };
  if (f >= 1510 && f < 1664) return { cInf: 12 };
  return { cInf: 4 };
};
