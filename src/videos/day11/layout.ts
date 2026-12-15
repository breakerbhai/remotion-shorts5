// Day11Short · LAYOUT: 72-second (2160 frames @ 30fps, 1080x1920) Sofa Manufacturing Factory.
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

// ---------- Camera Cut Frames (8 smooth cuts, 9 dynamic tracking shots across 72s) ----------
export const CUT_RAJU_STATION = 196;     // Shot 1: Raju at Foreground Station A
export const CUT_CORNER_GLANCE = 450;    // Shot 2: Over-shoulder from factory corner -> Seth Ji cabin
export const CUT_LIFT_TEAM = 630;        // Shot 3: 2-man frame-carrying karigars & 0-orders dispatch bay
export const CUT_WORK_TO_CABIN = 860;    // Shot 4: Upholstery/foam bays -> Seth Ji Sigh #2
export const CUT_BILLS_EMI = 1050;       // Shot 5: Desk close-up on Electricity Bill & EMI message
export const CUT_SETH_WALK = 1290;       // Shot 6: Permanent factory & Seth Ji walking to open shutter
export const CUT_CLIMAX_SHUTTER = 1590;  // Shot 7: Seth Ji at shutter looking over 20 working karigars
export const CUT_FINAL_CTA = 1860;       // Shot 8: Raju + full living factory + CTA

export const DECLARED_CUTS = [
  CUT_RAJU_STATION,
  CUT_CORNER_GLANCE,
  CUT_LIFT_TEAM,
  CUT_WORK_TO_CABIN,
  CUT_BILLS_EMI,
  CUT_SETH_WALK,
  CUT_CLIMAX_SHUTTER,
  CUT_FINAL_CTA,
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

/** Raised/partitioned Account Cabin (back-right) */
export const CABIN = {
  x0: 3.1,
  x1: 7.4,
  z0: -6.1,
  z1: -2.25,
  doorX0: 3.35,
  doorX1: 5.85,
};

export const SETH_DESK = {
  at: [6.18, -4.55] as [number, number],
  w: 1.24,
  d: 0.72,
  h: 0.78,
};

export const RAJU_BENCH = {
  at: [-2.35, 1.52] as [number, number],
  w: 1.38,
  d: 0.68,
  h: 0.76,
};

export const RAJU_AT: [number, number] = [-2.35, 2.24];
export const SETH_DESK_AT: [number, number] = [5.10, -4.95];
export const SETH_SHUTTER_AT: [number, number] = [5.85, 0.25];

export type KarigarZone = "carpenter" | "foam" | "upholstery" | "packing" | "helper";
export type KarigarTask =
  | "saw"
  | "hammer"
  | "measure"
  | "sand"
  | "glue"
  | "webbing"
  | "press"
  | "trim"
  | "stitch"
  | "staple"
  | "pull"
  | "wrap"
  | "rope"
  | "stack"
  | "inspect"
  | "carryA"
  | "carryB"
  | "diary";

export interface KarigarStation {
  id: string;
  zone: KarigarZone;
  task: KarigarTask;
  at: [number, number];
  turn: number; // rad, 0 = +z
  propAt: [number, number];
  propSize: [number, number, number]; // w, h, d in metres
  color: string;
  shirtA: string;
  shirtB: string;
  phase: number;
}

/** 20 Active Karigars / Mistris across 5 non-overlapping 1.4m+ spatial zones */
export const KARIGARS: KarigarStation[] = [
  // Zone 1: 4 Frame Carpenters (left-front)
  { id: "k1", zone: "carpenter", task: "saw", at: [-5.8, 2.85], turn: Math.PI, propAt: [-5.8, 2.05], propSize: [1.1, 0.74, 0.62], color: "#C46D3B", shirtA: "#D97706", shirtB: "#FEF3C7", phase: 0.2 },
  { id: "k2", zone: "carpenter", task: "hammer", at: [-4.1, 2.85], turn: Math.PI, propAt: [-4.1, 2.05], propSize: [1.1, 0.74, 0.62], color: "#9A5833", shirtA: "#B45309", shirtB: "#FDE68A", phase: 1.1 },
  { id: "k3", zone: "carpenter", task: "measure", at: [-5.8, 0.85], turn: Math.PI, propAt: [-5.8, 0.05], propSize: [1.1, 0.74, 0.62], color: "#7C4A2D", shirtA: "#0F766E", shirtB: "#CCFBF1", phase: 2.0 },
  { id: "k4", zone: "carpenter", task: "sand", at: [-4.1, 0.85], turn: Math.PI, propAt: [-4.1, 0.05], propSize: [1.1, 0.74, 0.62], color: "#8B5A2B", shirtA: "#1D4ED8", shirtB: "#DBEAFE", phase: 2.9 },

  // Zone 2: 4 Foam & Spring Fitters (left-back)
  { id: "k5", zone: "foam", task: "glue", at: [-5.8, -1.55], turn: Math.PI, propAt: [-5.8, -2.35], propSize: [1.2, 0.76, 0.68], color: "#EAB308", shirtA: "#9333EA", shirtB: "#F3E8FF", phase: 0.6 },
  { id: "k6", zone: "foam", task: "webbing", at: [-4.1, -1.55], turn: Math.PI, propAt: [-4.1, -2.35], propSize: [1.2, 0.76, 0.68], color: "#CA8A04", shirtA: "#0369A1", shirtB: "#E0F2FE", phase: 1.7 },
  { id: "k7", zone: "foam", task: "press", at: [-5.8, -3.75], turn: Math.PI, propAt: [-5.8, -4.55], propSize: [1.2, 0.76, 0.68], color: "#D97706", shirtA: "#BE123C", shirtB: "#FFE4E6", phase: 2.4 },
  { id: "k8", zone: "foam", task: "trim", at: [-4.1, -3.75], turn: Math.PI, propAt: [-4.1, -4.55], propSize: [1.2, 0.76, 0.68], color: "#B45309", shirtA: "#047857", shirtB: "#D1FAE5", phase: 3.3 },

  // Zone 3: 5 Upholstery & Stitching Mistris (center-back)
  { id: "k9", zone: "upholstery", task: "stitch", at: [-1.75, -3.75], turn: Math.PI, propAt: [-1.75, -4.55], propSize: [1.18, 0.78, 0.66], color: "#1E3A5F", shirtA: "#1E40AF", shirtB: "#E0E7FF", phase: 0.4 },
  { id: "k10", zone: "upholstery", task: "staple", at: [-0.05, -3.75], turn: Math.PI, propAt: [-0.05, -4.55], propSize: [1.18, 0.78, 0.66], color: "#9E472A", shirtA: "#9A3412", shirtB: "#FFEDD5", phase: 1.5 },
  { id: "k11", zone: "upholstery", task: "pull", at: [1.65, -3.75], turn: Math.PI, propAt: [1.65, -4.55], propSize: [1.18, 0.78, 0.66], color: "#B8862D", shirtA: "#374151", shirtB: "#F3F4F6", phase: 2.6 },
  { id: "k12", zone: "upholstery", task: "stitch", at: [-1.75, -1.55], turn: Math.PI, propAt: [-1.75, -2.35], propSize: [1.18, 0.78, 0.66], color: "#1E3A5F", shirtA: "#0D9488", shirtB: "#CCFBF1", phase: 3.8 },
  { id: "k13", zone: "upholstery", task: "staple", at: [0.15, -1.55], turn: Math.PI, propAt: [0.15, -2.35], propSize: [1.18, 0.78, 0.66], color: "#9E472A", shirtA: "#B91C1C", shirtB: "#FEE2E2", phase: 4.5 },

  // Zone 4: 4 Finishing & Packing Karigars (center-right & dispatch bay)
  { id: "k14", zone: "packing", task: "wrap", at: [0.25, 2.55], turn: Math.PI, propAt: [0.25, 1.68], propSize: [1.35, 0.78, 0.78], color: "#1E3A5F", shirtA: "#4338CA", shirtB: "#E0E7FF", phase: 0.9 },
  { id: "k15", zone: "packing", task: "rope", at: [1.95, 2.55], turn: Math.PI, propAt: [1.95, 1.68], propSize: [1.35, 0.78, 0.78], color: "#9E472A", shirtA: "#C2410C", shirtB: "#FFEDD5", phase: 2.1 },
  { id: "k16", zone: "packing", task: "stack", at: [3.65, 2.55], turn: Math.PI, propAt: [3.65, 1.68], propSize: [1.35, 0.78, 0.78], color: "#B8862D", shirtA: "#15803D", shirtB: "#DCFCE7", phase: 3.1 },
  { id: "k17", zone: "packing", task: "inspect", at: [2.15, 4.35], turn: Math.PI, propAt: [2.15, 3.55], propSize: [1.35, 0.78, 0.78], color: "#1E3A5F", shirtA: "#6D28D9", shirtB: "#EDE9FE", phase: 4.1 },

  // Zone 5: 3 Senior Mistris / Helpers (2-man lift pair on aisle z = 0.05 + 1 senior mistri at cabin door)
  { id: "k18", zone: "helper", task: "carryA", at: [-1.55, 0.05], turn: Math.PI / 2, propAt: [-0.75, 0.05], propSize: [0.2, 0.2, 0.2], color: "#7A4928", shirtA: "#2563EB", shirtB: "#EFF6FF", phase: 0.0 },
  { id: "k19", zone: "helper", task: "carryB", at: [0.05, 0.05], turn: Math.PI / 2, propAt: [-0.75, 0.05], propSize: [0.2, 0.2, 0.2], color: "#7A4928", shirtA: "#D97706", shirtB: "#FFFBEB", phase: 0.0 },
  { id: "k20", zone: "helper", task: "diary", at: [2.65, -2.05], turn: 0.65, propAt: [2.65, -2.05], propSize: [0.2, 0.2, 0.2], color: "#5C3D28", shirtA: "#475569", shirtB: "#F1F5F9", phase: 1.4 },
];

/** Exact 2-man lift walk timing in Shot 3 (also used by world.ts to carry the shared wooden sofa frame!) */
export const LIFT_WALK = {
  f0: 638,
  steps: 6,
  fromX: -1.55,
  toX: 0.15,
  z: 0.05,
  spacing: 1.48,
};

/** Exact Seth Ji 12-step planted-foot walk timing in Shot 6 */
export const SETH_WALK_TIMING = {
  start: 1360,
  steps: 12,
};

// ---------- Helpers & Exported Beat Constants ----------
export const BEATS = {
  sigh1: SIGH1_FRAME,       // 154
  sigh2: SIGH2_FRAME,       // 995
  emiChime: EMI_CHIME_FRAME,// 1173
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

/** Dual-frequency organic handheld breathing offset so the camera NEVER freezes on any frame */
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

/** Helper matching Seth Ji's XZ during Shot 6 walk for smooth camera tracking */
export function sethTrackXZ(F: number): [number, number] {
  if (F < SETH_WALK_TIMING.start) return SETH_DESK_AT;
  const end = SETH_WALK_TIMING.start + SETH_WALK_TIMING.steps * 10.6;
  const t = smooth((F - SETH_WALK_TIMING.start) / (end - SETH_WALK_TIMING.start));
  return [mix(SETH_DESK_AT[0], SETH_SHUTTER_AT[0], t), mix(SETH_DESK_AT[1], SETH_SHUTTER_AT[1], t)];
}

/** Helper matching 2-man lift lead X during Shot 3 */
export function liftTrackX(F: number): number {
  const endF = LIFT_WALK.f0 + LIFT_WALK.steps * 10.6;
  const t = smooth((F - LIFT_WALK.f0) / (endF - LIFT_WALK.f0));
  return mix(LIFT_WALK.fromX, LIFT_WALK.toX, t) + 0.74;
}

export type CamShot = { pos: [number, number, number]; target: [number, number, number]; fov: number; roll: number };

/** Pure continuous character-tracking camera function across all 2160 frames */
export function day11Cam(F: number): CamShot {
  const hh = handheld(F, 0.032);

  // Shot 0 (f0..195): Opening Hook — Seth Ji inside warm amber cabin + Sigh #1 forehead rub (f154)
  if (F < CUT_RAJU_STATION) {
    const t = F / (CUT_RAJU_STATION - 1);
    const e = t * (1.1 - 0.1 * t);
    const sighDip = Math.exp(-Math.pow((F - SIGH1_FRAME) / 20, 2)) * 0.06;
    const pos = addH(lerp3([4.15, 1.38, -1.05], [4.55, 1.28 - sighDip, -2.55], e), hh);
    const target = lerp3([5.25, 1.02, -4.85], [5.15, 1.04 - sighDip * 0.5, -4.92], e);
    return { pos, target, fov: 84 - 7 * e, roll: 0.9 * Math.sin(t * Math.PI) };
  }

  // Shot 1 (f196..449): Raju narrating & assembling sofa frame at Station A (tracks glance toward cabin)
  if (F < CUT_CORNER_GLANCE) {
    const t = (F - CUT_RAJU_STATION) / (CUT_CORNER_GLANCE - CUT_RAJU_STATION - 1);
    const glance = smooth(clamp01((F - 375) / 55));
    const pos = addH(lerp3([-1.25, 1.26, 4.35], [-2.35, 1.28, 4.15], t), hh);
    const target = lerp3([-2.35, 0.98, 2.32], [-2.25, 1.02, 1.95], glance);
    return { pos, target, fov: 84 - 5 * t, roll: -1.1 * Math.sin(t * Math.PI) };
  }

  // Shot 2 (f450..629): Factory Corner over-shoulder -> karigars + Seth Ji visible inside glass cabin (> 40° cut)
  if (F < CUT_LIFT_TEAM) {
    const t = (F - CUT_CORNER_GLANCE) / (CUT_LIFT_TEAM - CUT_CORNER_GLANCE - 1);
    const pos = addH(lerp3([-6.05, 1.64, 4.45], [-4.85, 1.56, 4.15], t), hh);
    const target = lerp3([1.45, 1.02, -2.65], [2.85, 1.04, -3.35], t);
    return { pos, target, fov: 88 - 6 * t, roll: 0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 3 (f630..859): Tracking 2-man sofa-frame lift team & continuously sweeping to 0-orders Dispatch Bay
  if (F < CUT_WORK_TO_CABIN) {
    const t = (F - CUT_LIFT_TEAM) / (CUT_WORK_TO_CABIN - CUT_LIFT_TEAM - 1);
    const lx = liftTrackX(F);
    const sweepRight = smooth(clamp01((F - 650) / 195));
    const pos = addH(lerp3([lx - 0.15, 1.76, 3.45], [5.15, 1.72, 3.45], sweepRight), hh);
    const target = lerp3([lx, 0.96, 0.05], [2.45, 1.02, 2.55], sweepRight);
    return { pos, target, fov: 88 - 6 * t, roll: -1.0 * Math.sin(t * Math.PI) };
  }

  // Shot 4 (f860..1049): Upholstery & Foam bays gliding smoothly toward Seth Ji's Sigh #2 (f995)
  if (F < CUT_BILLS_EMI) {
    const t = (F - CUT_WORK_TO_CABIN) / (CUT_BILLS_EMI - CUT_WORK_TO_CABIN - 1);
    const e = t * (1.1 - 0.1 * t);
    const pos = addH(lerp3([-2.85, 1.72, -0.68], [1.75, 1.68, -0.82], e), hh);
    const target = lerp3([-1.25, 0.98, -3.55], [4.95, 1.04, -4.85], e);
    return { pos, target, fov: 86 - 6 * e, roll: 1.2 * Math.sin(t * Math.PI) };
  }

  // Shot 5 (f1050..1289): Close-track from Cabin Doorway on Seth Ji, Electricity Bill & EMI Chime (> 25° cut)
  if (F < CUT_SETH_WALK) {
    const t = (F - CUT_BILLS_EMI) / (CUT_SETH_WALK - CUT_BILLS_EMI - 1);
    const phoneFocus = smooth(clamp01((F - 1140) / 55));
    const chimeBump = Math.exp(-Math.pow((F - EMI_CHIME_FRAME) / 12, 2)) * 0.06;
    const pos = addH(lerp3([4.45, 1.42, -2.75], [4.42 - chimeBump, 1.34, -3.38], t), hh);
    const target = lerp3([5.25, 0.98, -4.92], [5.14, 1.04, -4.92], phoneFocus);
    return { pos, target, fov: 84 - 7 * t - 3 * phoneFocus, roll: -0.9 * Math.sin(t * Math.PI) };
  }

  // Shot 6 (f1290..1589): Tracking Seth Ji walking from Desk out through Cabin Door to Shutter
  if (F < CUT_CLIMAX_SHUTTER) {
    const t = (F - CUT_SETH_WALK) / (CUT_CLIMAX_SHUTTER - CUT_SETH_WALK - 1);
    const [sx, sz] = sethTrackXZ(F);
    const pos = addH(lerp3([2.85, 1.68, -0.65], [4.05, 1.62, 0.75], t), hh);
    const target: [number, number, number] = [sx, 0.98, sz];
    return { pos, target, fov: 88 - 5 * t, roll: 0.7 * Math.sin(t * Math.PI) };
  }

  // Shot 7 (f1590..1859): Seth Ji at Open Shutter from front-right quarter (> 45° cut)
  if (F < CUT_FINAL_CTA) {
    const t = (F - CUT_CLIMAX_SHUTTER) / (CUT_FINAL_CTA - CUT_CLIMAX_SHUTTER - 1);
    const e = t * (1.1 - 0.1 * t);
    const pos = addH(lerp3([4.15, 1.26, -1.25], [4.55, 1.22, -0.85], e), hh);
    const target = lerp3([5.85, 1.02, 0.25], [5.75, 1.06, 0.24], e);
    return { pos, target, fov: 83 - 7 * e, roll: -0.8 * Math.sin(t * Math.PI) };
  }

  // Shot 8 (f1860..2159): Raju + Full Living Factory Floor + Final CTA pull-back crane glide
  const t = (F - CUT_FINAL_CTA) / (FRAMES - CUT_FINAL_CTA);
  const e = t * (1.1 - 0.1 * t);
  const pos = addH(lerp3([-1.55, 1.24, 4.25], [-0.45, 1.72, 5.25], e), hh);
  const target = lerp3([-2.25, 1.02, 2.25], [0.25, 1.06, -0.75], e);
  return { pos, target, fov: mix(84, 92, e), roll: 0.8 * Math.sin(t * Math.PI) };
}
