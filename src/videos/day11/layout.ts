// Day11Short · LAYOUT: pure numbers, geometry bounds, beats, and camera path (no three.js, no DOM).
// Both world.ts and checks.ts read the SAME coordinates and dimensions so contacts & framing are exact.
import { DAY11_LINES } from "./words";

export const FPS = 30;
export const FRAMES = 1200; // 40.0 s
export const WIDTH = 1080;
export const HEIGHT = 1920;

/** 1 D (head width) = 0.5 m -> standing character ~1.65 m tall, hips at ~0.605 m */
export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export const d2M = (d: number) => d * D_SCALE;

/** Two sets separated by 200 m on X so cuts between Workshop (f0..719) and Evening Tapri (f720..1199) are clean. */
export const WORKSHOP_X = 0;
export const TAPRI_X = 200;

export const CUT_MACRO_GAUGE = 34;     // Hook cut 1: close macro on vibrating brass gauge
export const CUT_WORKSHOP_WIDE = 68;   // Hook cut 2: pull-back reveal of workshop & Sharma Ji
export const CUT_RAJU_CLOSE = 156;     // Beat 1: Raju boasting / slamming wrench
export const CUT_SHARMA_WALK = 384;    // Beat 2: Sharma Ji walks calmly across floor
export const CUT_PIN_INSERT = 544;     // Beat 2: close-up on brass pin & gauge calming
export const CUT_EVENING_TAPRI = 720;  // Beat 3: hard cut to evening outdoor chai tapri (x = 200 m)
export const CUT_TAPRI_TWO = 960;      // Ending: two-shot under warm lantern

export const DECLARED_CUTS = [
  CUT_MACRO_GAUGE,
  CUT_WORKSHOP_WIDE,
  CUT_RAJU_CLOSE,
  CUT_SHARMA_WALK,
  CUT_PIN_INSERT,
  CUT_EVENING_TAPRI,
  CUT_TAPRI_TWO,
];

// ---------- Place 1: Workshop Marks (metres) ----------
export const BENCH = {
  at: [1.55, -0.75] as [number, number],
  w: 1.7,
  d: 0.85,
  h: 0.86, // top surface height (m)
};
export const GAUGE_POS: [number, number, number] = [BENCH.at[0] - 0.15, BENCH.h + 0.42, BENCH.at[1] - 0.12];
export const PIN_POS: [number, number, number] = [BENCH.at[0] + 0.36, BENCH.h + 0.18, BENCH.at[1] + 0.38];

export const CRATE = {
  at: [0.15, -0.88] as [number, number],
  w: 0.68,
  d: 0.68,
  h: 0.78,
};

/** Character positions in Workshop (metres, XZ) */
export const RAJU_WORK_AT: [number, number] = [1.45, 0.08];
export const SHARMA_FROM: [number, number] = [-1.95, 0.35];
export const SHARMA_TO: [number, number] = [0.22, -0.18];

// ---------- Place 2: Evening Outdoor Chai Tapri Marks (metres, offset by TAPRI_X) ----------
export const TAPRI_COUNTER = {
  at: [TAPRI_X + 0.0, -0.95] as [number, number],
  w: 2.0,
  d: 0.8,
  h: 0.92,
};

export const RAJU_TAPRI_AT: [number, number] = [TAPRI_X - 0.58, 0.12];
export const SHARMA_TAPRI_AT: [number, number] = [TAPRI_X + 0.62, 0.14];

// ---------- Story Beats ----------
export const BEATS = {
  hookStrike: 12,
  wrenchBack: 222,
  wrenchSlam: 240,
  walkStart: 390,
  walkSteps: 7,
  pinTapStart: 548,
  pinTapHit: 560,
  machineFixed: 562,
  rajuShock: 568,
  rajuLaughTapri: 980,
};

export const RAJU_WORDS = [
  ...DAY11_LINES[1].words,
  ...DAY11_LINES[4].words,
];

export const SHARMA_WORDS = [
  ...DAY11_LINES[2].words,
  ...DAY11_LINES[3].words,
];

// ---------- Camera Path (pure function of frame F) ----------
export type CamShot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

export function day11Cam(F: number): CamShot {
  // Shot 0 (f0..33): Hook — Raju mid-strike pushing in fast
  if (F < CUT_MACRO_GAUGE) {
    const t = F / (CUT_MACRO_GAUGE - 1);
    return {
      pos: lerp3([1.85, 1.18, 2.25], [1.62, 1.14, 1.85], t),
      target: lerp3([1.45, 0.96, 0.05], [1.45, 1.02, -0.05], t),
      fov: 82 - 4 * t,
      roll: 1.2 * Math.sin(t * Math.PI),
    };
  }

  // Shot 1 (f34..67): Macro — Side close-up of rattling brass pressure gauge on lathe
  if (F < CUT_WORKSHOP_WIDE) {
    const t = (F - CUT_MACRO_GAUGE) / (CUT_WORKSHOP_WIDE - CUT_MACRO_GAUGE - 1);
    const vib = 0.015 * Math.sin(F * 1.9);
    return {
      pos: lerp3([2.15, 1.32, -0.62], [1.98, 1.29, -0.56], t),
      target: [GAUGE_POS[0] + vib, GAUGE_POS[1], GAUGE_POS[2]],
      fov: 76 - 3 * t,
      roll: -1.4 * Math.sin(t * Math.PI),
    };
  }

  // Shot 2 (f68..155): Pull-back reveal of whole Workshop + Sharma watching from left
  if (F < CUT_RAJU_CLOSE) {
    const t = (F - CUT_WORKSHOP_WIDE) / (CUT_RAJU_CLOSE - CUT_WORKSHOP_WIDE - 1);
    const e = t * (1.15 - 0.15 * t);
    return {
      pos: lerp3([0.55, 1.22, 2.85], [0.15, 1.32, 3.68], e),
      target: lerp3([0.35, 0.96, -0.2], [0.05, 0.95, -0.35], e),
      fov: mix(84, 92, e),
      roll: 0.9 * Math.sin(t * Math.PI),
    };
  }

  // Shot 3 (f156..383): Raju boasting & slamming wrench from 3/4 right angle (zoom-hit + shake at f240)
  if (F < CUT_SHARMA_WALK) {
    const t = (F - CUT_RAJU_CLOSE) / (CUT_SHARMA_WALK - CUT_RAJU_CLOSE - 1);
    const slamEnv = F >= 240 && F <= 254 ? Math.exp(-(F - 240) * 0.25) : 0;
    const shakeY = slamEnv * 0.055 * Math.sin((F - 240) * 2.4);
    const zoomHit = F >= 238 && F <= 260 ? Math.sin(clamp01((F - 238) / 22) * Math.PI) * 0.28 : 0;
    const basePos = lerp3([2.65, 1.18, 1.25], [2.25, 1.14, 0.95], t);
    return {
      pos: [basePos[0] - zoomHit * 0.6, basePos[1] + shakeY, basePos[2] - zoomHit * 0.6],
      target: lerp3([1.45, 1.05, 0.08], [1.48, 0.96, -0.14], t),
      fov: 86 - 5 * t - 4 * zoomHit,
      roll: 1.4 * Math.sin(t * Math.PI),
    };
  }

  // Shot 4 (f384..543): Sharma Ji walks calmly across workshop (continuous tracking dolly)
  if (F < CUT_PIN_INSERT) {
    const t = (F - CUT_SHARMA_WALK) / (CUT_PIN_INSERT - CUT_SHARMA_WALK - 1);
    const e = t * (1.12 - 0.12 * t);
    return {
      pos: lerp3([-2.15, 1.12, 2.75], [0.45, 1.16, 2.28], e),
      target: lerp3([-1.45, 0.95, 0.25], [0.32, 0.96, -0.15], e),
      fov: 87.7 - 3.5 * t,
      roll: -1.0 * Math.sin(t * Math.PI),
    };
  }

  // Shot 5 (f544..719): Insert on brass pin tap -> smooth pan & push onto Raju's shocked face
  if (F < CUT_EVENING_TAPRI) {
    const t = (F - CUT_PIN_INSERT) / (CUT_EVENING_TAPRI - CUT_PIN_INSERT - 1);
    const panUp = smooth(clamp01((F - 566) / 48));
    const pushEnd = clamp01((F - 614) / 105);
    const pos = lerp3([1.35, 1.04, 0.65], [1.62, 1.14, 1.58], panUp);
    pos[0] -= 0.08 * pushEnd;
    pos[2] -= 0.28 * pushEnd;
    const target = lerp3([PIN_POS[0], PIN_POS[1], PIN_POS[2]], [1.45, 1.18, 0.08], panUp);
    return {
      pos,
      target,
      fov: mix(78, 85, panUp) - 4 * pushEnd,
      roll: 0.7 * Math.sin(t * Math.PI),
    };
  }

  // Shot 6 (f720..959): Evening Outdoor Chai Tapri — sweeping arc from warm lantern side
  if (F < CUT_TAPRI_TWO) {
    const t = (F - CUT_EVENING_TAPRI) / (CUT_TAPRI_TWO - CUT_EVENING_TAPRI - 1);
    const pos = lerp3([TAPRI_X + 1.65, 1.16, 2.65], [TAPRI_X + 0.85, 1.18, 2.15], t);
    pos[2] += 0.18 * Math.sin(Math.PI * t);
    return {
      pos,
      target: lerp3([TAPRI_X + 0.15, 0.98, -0.1], [TAPRI_X + 0.15, 1.04, -0.05], t),
      fov: 88 - 4 * t,
      roll: -1.2 * Math.sin(t * Math.PI),
    };
  }

  // Shot 7 (f960..1199): Ending two-shot from opposite quarter pushing in on Raju & Sharma Ji laughing
  const t = (F - CUT_TAPRI_TWO) / (FRAMES - CUT_TAPRI_TWO);
  const e = t * (1.15 - 0.15 * t);
  return {
    pos: lerp3([TAPRI_X - 1.15, 1.12, 1.95], [TAPRI_X - 0.65, 1.16, 1.48], e),
    target: lerp3([TAPRI_X + 0.05, 1.06, 0.12], [TAPRI_X + 0.08, 1.1, 0.12], e),
    fov: 85 - 6 * e,
    roll: 1.0 * Math.sin(t * Math.PI),
  };
}
