// Day11Short · LAYOUT: Exact Sofa Karkhana Reference Layout, Bright Daytime Sunlight,
// Alternating Left-to-Right / Right-to-Left Sweeping Camera Orbits (2160 frames @ 30fps, 1080x1920).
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
export const CUT_SHOT2 = 240;  // 0:08 - R->L orbit around Hero Raju (FG) + Seth Ji (BG right)
export const CUT_SHOT3 = 480;  // 0:16 - L->R sweep from Raju across foam stacks & dispatch sofa bales
export const CUT_SHOT4 = 720;  // 0:24 - R->L orbit around front-facing Senior Mistri w/ hisaab diary
export const CUT_SHOT5 = 990;  // 0:33 - L->R sweep across Seth Ji desk (Electricity Bill & EMI chime)
export const CUT_SHOT6 = 1320; // 0:44 - R->L sweep tracking Seth Ji to sunlit left shutter & Neem tree
export const CUT_SHOT7 = 1770; // 0:59 - L->R closing orbit around centered Hero Raju + CTA

export const DECLARED_CUTS = [
  CUT_SHOT2,
  CUT_SHOT3,
  CUT_SHOT4,
  CUT_SHOT5,
  CUT_SHOT6,
  CUT_SHOT7,
];

// ---------- Reference Workshop Hall Bounds (metres) ----------
export const FACTORY = {
  minX: -7.5,
  maxX: 7.5,
  minZ: -6.2,
  maxZ: 6.2,
  wallH: 4.8,
  shutterX: -7.45,     // Heavy roll-up shutter on LEFT wall
  shutterZ0: -3.0,
  shutterZ1: 1.8,
};

/** Right Side: Open-top wooden-framed glass partition office corner (not blocking center sightlines) */
export const CABIN = {
  x0: 3.3,
  x1: 7.4,
  z0: -6.1,
  z1: -2.75,
  doorX0: 3.35,
  doorX1: 4.95,
};

export const SETH_DESK = {
  at: [5.45, -3.95] as [number, number],
  w: 1.44,
  d: 0.72,
  h: 0.78,
};

export const SETH_CHAIR = {
  at: [5.45, -4.72] as [number, number],
  seatH: 0.46,
};

/** Foreground-Left Station A: Detailed open-slat wooden sofa skeleton frame */
export const RAJU_BENCH = {
  at: [-2.35, 1.32] as [number, number],
  w: 1.42,
  d: 0.68,
  h: 0.76,
};

/** Center & Midground Props */
export const FOAM_STACK = {
  at: [0.35, -0.45] as [number, number],
  w: 1.25,
  d: 0.85,
  h: 0.78,
};

export const UPHOLSTERY_TABLE = {
  at: [0.85, -3.55] as [number, number],
  w: 1.45,
  d: 0.72,
  h: 0.76,
};

/** Left Side inside Shutter: Stacked poly-wrapped finished sofa bales beside DISPATCH 0 PENDING board */
export const DISPATCH_SOFAS: [number, number, string][] = [
  [-5.65, 0.25, "#1E3A5F"],
  [-5.65, 1.45, "#9E472A"],
];

/** 4 Focused Characters */
export const RAJU_AT: [number, number] = [-1.85, 1.98];
export const SETH_CHAIR_AT: [number, number] = [5.45, -4.68];
export const SETH_SHUTTER_AT: [number, number] = [-4.35, -0.45];
export const MISTRI_AT: [number, number] = [2.35, -1.05];
export const BG_KARIGAR_AT: [number, number] = [-3.8, -3.6];
export const BG_KARIGAR_BENCH = {
  at: [-3.8, -4.35] as [number, number],
  w: 1.25,
  d: 0.68,
  h: 0.76,
};

export const SETH_WALK_TIMING = {
  standStart: 1332,
  walkStart: 1360,
  steps: 17,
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

/** Smooth gentle-curvature path for Seth Ji out of cabin doorway to sunlit left shutter */
export function sethCurveXZ(u: number): [number, number] {
  const pts: [number, number][] = [
    SETH_CHAIR_AT,
    [4.15, -4.92],
    [4.12, -2.15],
    [0.15, -1.85],
    SETH_SHUTTER_AT,
  ];
  const t = clamp01(u) * (pts.length - 1);
  const i = Math.min(pts.length - 2, Math.floor(t));
  const f = t - i;
  const p0 = pts[Math.max(0, i - 1)];
  const p1 = pts[i];
  const p2 = pts[i + 1];
  const p3 = pts[Math.min(pts.length - 1, i + 2)];
  const f2 = f * f, f3 = f2 * f;
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * f + (2 * a - 5 * b + 4 * c - d) * f2 + (-a + 3 * b - 3 * c + d) * f3);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
}

export function sethTrackXZ(F: number): [number, number] {
  if (F < SETH_WALK_TIMING.walkStart) return SETH_CHAIR_AT;
  const end = SETH_WALK_TIMING.walkStart + SETH_WALK_TIMING.steps * 10.6;
  return sethCurveXZ(smooth((F - SETH_WALK_TIMING.walkStart) / (end - SETH_WALK_TIMING.walkStart)));
}

function handheld(F: number, amp = 0.036): [number, number, number] {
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

/** Alternating L->R and R->L Sweeping Arc Orbits across all 2160 frames (CAMERA_STILL_PERCENT === 0.0%) */
export function day11Cam(F: number): CamShot {
  const hh = handheld(F, 0.036);

  // Shot 1 (0:00-0:08 | f0..239) — L->R sweep in front of Seth Ji's right-side desk (Sigh #1 at f154)
  if (F < CUT_SHOT2) {
    const t = F / (CUT_SHOT2 - 1);
    const e = t * (1.08 - 0.08 * t);
    const arcZ = 0.25 * Math.sin(Math.PI * e);
    const sighDip = Math.exp(-Math.pow((F - SIGH1_FRAME) / 22, 2)) * 0.04;
    const pos = addH([mix(3.45, 6.45, e), mix(1.42, 1.56, e) - sighDip, -1.55 + arcZ], hh);
    const target: [number, number, number] = [5.45, 0.94 - sighDip * 0.5, -4.68];
    return { pos, target, fov: 84 - 4 * Math.sin(Math.PI * e), roll: 0.9 * Math.sin(t * Math.PI) };
  }

  // Shot 2 (0:08-0:16 | f240..479) — R->L orbit around Hero Raju at FG wooden sofa frame (Seth Ji visible BG-right)
  if (F < CUT_SHOT3) {
    const t = (F - CUT_SHOT2) / (CUT_SHOT3 - CUT_SHOT2 - 1);
    const e = t * (1.08 - 0.08 * t);
    const arcZ = 0.45 * Math.sin(Math.PI * e);
    const pos = addH([mix(0.35, -3.55, e), mix(1.52, 1.38, e), 3.65 + arcZ], hh);
    const target = lerp3([-1.35, 1.0, 0.65], [-1.15, 0.98, 0.15], e);
    return { pos, target, fov: 86 - 4 * e, roll: -1.0 * Math.sin(t * Math.PI) };
  }

  // Shot 3 (0:16-0:24 | f480..719) — L->R sweep from Raju across foam stacks & left-side wrapped sofa bales (> 38° cut)
  if (F < CUT_SHOT4) {
    const t = (F - CUT_SHOT3) / (CUT_SHOT4 - CUT_SHOT3 - 1);
    const e = t * (1.08 - 0.08 * t);
    const arcZ = 0.45 * Math.sin(Math.PI * e);
    const pos = addH([mix(-4.35, 0.45, e), mix(1.56, 1.76, e), mix(2.55, 3.85, e) + arcZ], hh);
    const target = lerp3([-1.55, 0.98, 1.45], [-2.35, 0.98, 0.35], e);
    return { pos, target, fov: 88 + 4 * e, roll: 0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 4 (0:24-0:33 | f720..989) — R->L orbit around front-facing Senior Mistri holding hisaab diary
  if (F < CUT_SHOT5) {
    const t = (F - CUT_SHOT4) / (CUT_SHOT5 - CUT_SHOT4 - 1);
    const e = t * (1.08 - 0.08 * t);
    const arcZ = 0.42 * Math.sin(Math.PI * e);
    const pos = addH([mix(4.15, 0.45, e), mix(1.44, 1.56, e), 1.35 + arcZ], hh);
    const target = lerp3([2.35, 1.0, -1.05], [2.45, 0.98, -1.25], e);
    return { pos, target, fov: 82 - 4 * Math.sin(Math.PI * e), roll: -0.9 * Math.sin(t * Math.PI) };
  }

  // Shot 5 (0:33-0:44 | f990..1319) — L->R sweep across Seth Ji desk (Sigh #2, Electricity Bill & EMI message)
  if (F < CUT_SHOT6) {
    const t = (F - CUT_SHOT5) / (CUT_SHOT6 - CUT_SHOT5 - 1);
    const e = t * (1.08 - 0.08 * t);
    const phoneFocus = smooth(clamp01((F - 1140) / 55));
    const chimeBump = Math.exp(-Math.pow((F - EMI_CHIME_FRAME) / 12, 2)) * 0.05;
    const arcZ = 0.28 * Math.sin(Math.PI * e);
    const pos = addH([mix(3.45, 6.45, e) - chimeBump, mix(1.46, 1.38, e), -1.55 + arcZ], hh);
    const target = lerp3([5.45, 0.92, -4.35], [5.45, 0.96, -4.68], phoneFocus);
    return { pos, target, fov: 80 - 4 * e - 2 * phoneFocus, roll: 0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 6 (0:44-0:59 | f1320..1769) — R->L sweep tracking Seth Ji to bright sunlit left shutter & Neem tree
  if (F < CUT_SHOT7) {
    const t = (F - CUT_SHOT6) / (CUT_SHOT7 - CUT_SHOT6 - 1);
    const e = t * (1.08 - 0.08 * t);
    const [sx, sz] = sethTrackXZ(F);
    const settle = smooth(clamp01((F - 1510) / 170));
    const arcZ = 0.45 * Math.sin(Math.PI * e);
    const pos = addH([mix(2.65, -0.75, e), mix(1.68, 1.62, e), 2.35 + arcZ], hh);
    const target = lerp3([sx, 0.98, sz], [-4.45, 1.04, -0.45], settle);
    return { pos, target, fov: 88 - 4 * settle, roll: -0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 7 (0:59-1:12 | f1770..2159) — L->R closing orbit around centered Hero Raju + CTA
  const t = (F - CUT_SHOT7) / (FRAMES - CUT_SHOT7);
  const e = t * (1.08 - 0.08 * t);
  const arcZ = 0.45 * Math.sin(Math.PI * e);
  const pos = addH([mix(-3.65, -0.35, e), mix(1.38, 1.62, e), 3.85 + arcZ], hh);
  const target = lerp3([-2.05, 1.0, 1.88], [-1.95, 1.02, 1.75], e);
  return { pos, target, fov: 82 + 4 * e, roll: 0.7 * Math.sin(t * Math.PI) };
}
