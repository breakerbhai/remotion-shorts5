// Day11Short · LAYOUT: 72s (2160 frames @ 30fps, 1080x1920) Focused 4-Character Sofa Factory Story.
// Single source of truth for world.ts, acting.ts, Day11Short.tsx, and checks.ts.
import { DAY11_ALL_WORDS, EMI_CHIME_FRAME, SIGH1_FRAME, SIGH2_FRAME } from "./words";

export { EMI_CHIME_FRAME, SIGH1_FRAME, SIGH2_FRAME };

export const FPS = 30;
export const FRAMES = 2160; // 72.0s
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export const d2M = (d: number) => d * D_SCALE;

// ---------- 7 Story Beats / Shots (6 clean cuts across 72s) ----------
export const CUT_SHOT2 = 240;  // 0:08 - Raju in FG corner looking through glass at seated Seth Ji
export const CUT_SHOT3 = 480;  // 0:16 - Pan from Raju & sofa frame -> 2 wrapped sofas & 0 PENDING board
export const CUT_SHOT4 = 720;  // 0:24 - Senior Mistri with hisaab diary near cabin glass
export const CUT_SHOT5 = 990;  // 0:33 - Over-desk medium close-up of seated Seth Ji, Bill & EMI message
export const CUT_SHOT6 = 1320; // 0:44 - Seth Ji walks to open shutter, faces inward 3/4 toward factory
export const CUT_SHOT7 = 1770; // 0:59 - Centered Hero Raju nodding + resumes work + CTA

export const DECLARED_CUTS = [
  CUT_SHOT2,
  CUT_SHOT3,
  CUT_SHOT4,
  CUT_SHOT5,
  CUT_SHOT6,
  CUT_SHOT7,
];

// ---------- Factory Bounds & Architectural Marks (metres) ----------
export const FACTORY = {
  minX: -7.5,
  maxX: 7.5,
  minZ: -6.2,
  maxZ: 6.2,
  wallH: 5.2,
  shutterX: 7.45,
  shutterZ0: -2.2,
  shutterZ1: 2.6,
};

/** Glass-partitioned Account Cabin (back-right) */
export const CABIN = {
  x0: 3.1,
  x1: 7.4,
  z0: -6.1,
  z1: -2.25,
  doorX0: 3.25,
  doorX1: 5.25,
};

export const SETH_DESK = {
  at: [5.95, -4.15] as [number, number],
  w: 1.42,
  d: 0.72,
  h: 0.78,
};

export const SETH_CHAIR = {
  at: [5.95, -4.85] as [number, number],
  seatH: 0.46,
};

export const RAJU_BENCH = {
  at: [-2.35, 1.45] as [number, number],
  w: 1.38,
  d: 0.68,
  h: 0.76,
};

/** 4 Focused Characters (Hero Raju, Seated Seth Ji, Senior Mistri, 1 Background Karigar) */
export const RAJU_AT: [number, number] = [-2.35, 2.16];
export const SETH_CHAIR_AT: [number, number] = [5.95, -4.82];
export const SETH_SHUTTER_AT: [number, number] = [5.95, 0.25];
export const MISTRI_AT: [number, number] = [2.45, -1.95];
export const BG_KARIGAR_AT: [number, number] = [-1.45, -2.55];
export const BG_KARIGAR_BENCH = {
  at: [-1.45, -3.35] as [number, number],
  w: 1.25,
  d: 0.68,
  h: 0.76,
};

/** Finished wrapped 3-seater sofas beside DISPATCH & ORDERS: 0 PENDING board */
export const DISPATCH_SOFAS: [number, number, string][] = [
  [0.15, 1.45, "#1E3A5F"],
  [1.85, 1.45, "#9E472A"],
];

/** Seth Ji smooth curved walk timing (Shot 6: stands up -> walks smoothly around desk left edge -> shutter) */
export const SETH_WALK_TIMING = {
  standStart: 1332,
  walkStart: 1360,
  steps: 13,
};

export const BEATS = {
  sigh1: SIGH1_FRAME,
  sigh2: SIGH2_FRAME,
  emiChime: EMI_CHIME_FRAME,
};

export const RAJU_WORDS = DAY11_ALL_WORDS;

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

/** Smooth cubic Bezier walk path for Seth Ji: clears desk completely behind (-5.35) before curving out doorway to shutter */
export function sethCurveXZ(u: number): [number, number] {
  const t = clamp01(u);
  const v = 1 - t;
  const p0 = SETH_CHAIR_AT;
  const p1: [number, number] = [3.65, -6.25];
  const p2: [number, number] = [3.65, -1.75];
  const p3 = SETH_SHUTTER_AT;
  return [
    v * v * v * p0[0] + 3 * v * v * t * p1[0] + 3 * v * t * t * p2[0] + t * t * t * p3[0],
    v * v * v * p0[1] + 3 * v * v * t * p1[1] + 3 * v * t * t * p2[1] + t * t * t * p3[1],
  ];
}

export function sethTrackXZ(F: number): [number, number] {
  if (F < SETH_WALK_TIMING.walkStart) return SETH_CHAIR_AT;
  const end = SETH_WALK_TIMING.walkStart + SETH_WALK_TIMING.steps * 10.6;
  return sethCurveXZ(smooth((F - SETH_WALK_TIMING.walkStart) / (end - SETH_WALK_TIMING.walkStart)));
}

function handheld(F: number, amp = 0.032): [number, number, number] {
  return [
    amp * (Math.sin(F * 0.045) + 0.55 * Math.cos(F * 0.028 + 0.8)),
    amp * 0.65 * (Math.cos(F * 0.039 + 0.4) + 0.45 * Math.sin(F * 0.023)),
    amp * 0.85 * Math.sin(F * 0.032 + 1.5),
  ];
}

function addH(p: [number, number, number], h: [number, number, number]): [number, number, number] {
  return [p[0] + h[0], p[1] + h[1], p[2] + h[2]];
}

export type CamShot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };

/** Pure continuous character-tracking camera across all 2160 frames (7 focused shots) */
export function day11Cam(F: number): CamShot {
  const hh = handheld(F, 0.044);

  // Shot 1 (0:00-0:08 | f0..239): Seth Ji seated IN his chair behind desk rubbing forehead on Sigh #1
  if (F < CUT_SHOT2) {
    const t = F / (CUT_SHOT2 - 1);
    const e = t * (1.1 - 0.1 * t);
    const sighDip = Math.exp(-Math.pow((F - SIGH1_FRAME) / 22, 2)) * 0.05;
    const pos = addH(lerp3([4.15, 1.38, -2.55], [4.35, 1.30 - sighDip, -3.05], e), hh);
    const target = lerp3([5.95, 0.92, -4.75], [5.95, 0.94 - sighDip * 0.5, -4.82], e);
    return { pos, target, fov: 84 - 8 * e, roll: 0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 2 (0:08-0:16 | f240..479): Hero Raju in FG-left factory corner looking through glass at seated Seth Ji in BG-right
  if (F < CUT_SHOT3) {
    const t = (F - CUT_SHOT2) / (CUT_SHOT3 - CUT_SHOT2 - 1);
    const e = t * (1.1 - 0.1 * t);
    const pos = addH(lerp3([-3.75, 1.44, 4.15], [-2.55, 1.34, 3.25], e), hh);
    const target = lerp3([-1.05, 1.0, -0.35], [-0.25, 0.98, -1.35], e);
    return { pos, target, fov: 88 - 6 * e, roll: -0.9 * Math.sin(t * Math.PI) };
  }

  // Shot 3 (0:16-0:24 | f480..719): Pan from Raju & sofa frame -> 2 wrapped 3-seater sofas & DISPATCH 0 PENDING (keeping Raju in frame)
  if (F < CUT_SHOT4) {
    const t = (F - CUT_SHOT3) / (CUT_SHOT4 - CUT_SHOT3 - 1);
    const e = t * (1.1 - 0.1 * t);
    const pos = addH(lerp3([-4.45, 1.48, 2.85], [-0.35, 1.56, 4.75], e), hh);
    const target = lerp3([-1.55, 0.96, 1.65], [-0.35, 0.94, 1.65], e);
    return { pos, target, fov: 86 + 4 * e, roll: 0.7 * Math.sin(t * Math.PI) };
  }

  // Shot 4 (0:24-0:33 | f720..989): Senior Mistri holding hisaab diary near cabin glass looking at seated Seth Ji inside
  if (F < CUT_SHOT5) {
    const t = (F - CUT_SHOT4) / (CUT_SHOT5 - CUT_SHOT4 - 1);
    const e = t * (1.1 - 0.1 * t);
    const pos = addH(lerp3([0.85, 1.38, -0.15], [1.45, 1.32, -0.82], e), hh);
    const target = lerp3([2.85, 1.02, -2.45], [3.55, 0.98, -3.05], e);
    return { pos, target, fov: 85 - 7 * e, roll: -0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 5 (0:33-0:44 | f990..1319): Over-the-desk medium close-up of seated Seth Ji, red Electricity Bill & EMI message
  if (F < CUT_SHOT6) {
    const t = (F - CUT_SHOT5) / (CUT_SHOT6 - CUT_SHOT5 - 1);
    const phoneFocus = smooth(clamp01((F - 1140) / 55));
    const chimeBump = Math.exp(-Math.pow((F - EMI_CHIME_FRAME) / 12, 2)) * 0.05;
    const pos = addH(lerp3([4.15, 1.38, -2.65], [4.35 - chimeBump, 1.28, -3.15], t), hh);
    const target = lerp3([5.95, 0.88, -4.35], [5.95, 0.95, -4.78], phoneFocus);
    return { pos, target, fov: 82 - 8 * t - 3 * phoneFocus, roll: 0.7 * Math.sin(t * Math.PI) };
  }

  // Shot 6 (0:44-0:59 | f1320..1769): Seth Ji stands & walks smoothly to open shutter, facing inward 3/4 toward factory floor
  if (F < CUT_SHOT7) {
    const t = (F - CUT_SHOT6) / (CUT_SHOT7 - CUT_SHOT6 - 1);
    const [sx, sz] = sethTrackXZ(F);
    const settle = smooth(clamp01((F - 1510) / 180));
    const pos = addH(lerp3([2.95, 1.62, -0.35], [3.85, 1.48, 1.35], t), hh);
    const target = lerp3([sx, 0.98, sz], [5.75, 1.04, 0.25], settle);
    return { pos, target, fov: 86 - 6 * settle, roll: -0.7 * Math.sin(t * Math.PI) };
  }

  // Shot 7 (0:59-1:12 | f1770..2159): Centered Hero Raju nodding & resuming work, Seth Ji visible in BG + CTA pill
  const t = (F - CUT_SHOT7) / (FRAMES - CUT_SHOT7);
  const e = t * (1.1 - 0.1 * t);
  const pos = addH(lerp3([-2.75, 1.26, 4.15], [-3.25, 1.38, 4.75], e), hh);
  const target = lerp3([-2.15, 1.02, 2.05], [-1.95, 1.04, 1.85], e);
  return { pos, target, fov: 84 + 5 * e, roll: 0.6 * Math.sin(t * Math.PI) };
}
