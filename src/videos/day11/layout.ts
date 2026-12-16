// Day11Short · LAYOUT: 12-Scene Storyboard ("The Burden of a Factory Owner")
// 72.0s = 2160 frames @ 30fps, 1080x1920 vertical.
// Environment A: Bright Daytime Indian Sofa Manufacturing Factory (Open right-side office corner, NO glass partition)
// Environment B: Modest Indian Home Kitchen (Scene 06 only: frames 750–900)
import { DAY11_ALL_WORDS, EMI_CHIME_FRAME, SIGH1_FRAME, SIGH2_FRAME } from "./words";

export { EMI_CHIME_FRAME, SIGH1_FRAME, SIGH2_FRAME };

export const FPS = 30;
export const FRAMES = 2160; // 72.0s
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export const d2M = (d: number) => d * D_SCALE;

// ---------- Exact 12-Scene Storyboard Cuts (11 clean cuts across 2160 frames) ----------
export const CUT_S02 = 150;   // 0:05 - Scene 02: The Carpenter's Perspective
export const CUT_S03 = 300;   // 0:10 - Scene 03: Seeing The Reality (OTS Carpenter -> Owner)
export const CUT_S04 = 450;   // 0:15 - Scene 04: No New Orders (Dispatch sofas + empty register)
export const CUT_S05 = 600;   // 0:20 - Scene 05: Workers' Payments (Salary register & calculator)
export const CUT_S06 = 750;   // 0:25 - Scene 06: Families Depend On The Factory (Indian Home Kitchen)
export const CUT_S07 = 900;   // 0:30 - Scene 07: Electricity Bill (Back in factory office corner)
export const CUT_S08 = 1050;  // 0:35 - Scene 08: Bank EMI Message (Smartphone close-up)
export const CUT_S09 = 1170;  // 0:39 - Scene 09: Expenses Never Stop (Overhead desk crane)
export const CUT_S10 = 1320;  // 0:44 - Scene 10: Cannot Close The Factory (Wide sunlit workshop)
export const CUT_S11 = 1500;  // 0:50 - Scene 11: Responsibility (Emotional medium close-up of Owner)
export const CUT_S12 = 1710;  // 0:57 - Scene 12: Final Emotional Ending & CTA (1710–2159)

export const DECLARED_CUTS = [
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S05,
  CUT_S06,
  CUT_S07,
  CUT_S08,
  CUT_S09,
  CUT_S10,
  CUT_S11,
  CUT_S12,
];

export const isKitchenFrame = (F: number) => F >= CUT_S06 && F < CUT_S07;

// ---------- Environment A: Bright Daytime Sofa Factory Bounds (metres) ----------
export const FACTORY = {
  minX: -7.5,
  maxX: 7.5,
  minZ: -6.2,
  maxZ: 6.2,
  wallH: 4.8,
  shutterX: -7.45, // Open sunlit roll-up shutter on LEFT wall (-2.8 .. 1.6)
  shutterZ0: -2.8,
  shutterZ1: 1.6,
};

/** Open right-side office corner (NO glass partition wall!) */
export const SETH_DESK = {
  at: [5.2, -3.5] as [number, number],
  w: 1.56,
  d: 0.78,
  h: 0.78,
};

export const SETH_CHAIR = {
  at: [5.2, -4.35] as [number, number],
  seatH: 0.46,
};

/** Foreground-Left Carpenter Station: Open-slat wooden sofa skeleton frame */
export const RAJU_BENCH = {
  at: [-2.45, 1.25] as [number, number],
  w: 1.56,
  d: 0.68,
  h: 0.84,
};

/** Center & Midground Props */
export const FOAM_STACK = {
  at: [0.45, -0.35] as [number, number],
  w: 1.25,
  d: 0.85,
  h: 0.78,
};

export const UPHOLSTERY_TABLE = {
  at: [0.55, -3.85] as [number, number],
  w: 1.45,
  d: 0.72,
  h: 0.76,
};

/** Left Side near closed dispatch bay & DISPATCH 0 PENDING board */
export const DISPATCH_SOFAS: [number, number, string][] = [
  [-5.45, 2.35, "#1E3A5F"],
  [-5.45, 3.65, "#9E472A"],
];

/** Background Carpenter Stations (far-left x=-3.8 & far-right x=+3.9, z=-3.6; never behind Raju or Seth Ji) */
export const BG1_BENCH = {
  at: [-3.8, -4.35] as [number, number],
  w: 1.25,
  d: 0.68,
  h: 0.74,
};

export const BG2_BENCH = {
  at: [3.9, -4.35] as [number, number],
  w: 1.1,
  d: 0.68,
  h: 0.74,
};

// ---------- Character World Positions (metres XZ) ----------
export const SETH_CHAIR_AT: [number, number] = [5.2, -4.32];
export const SETH_DISPATCH_AT: [number, number] = [-3.95, 2.55];
export const SETH_ENTRANCE_AT: [number, number] = [-4.55, 0.25];
export const SETH_FINALE_AT: [number, number] = [-0.25, 1.38];

export const RAJU_AT: [number, number] = [-1.26, 1.45];
export const BG1_AT: [number, number] = [-3.8, -3.6];
export const BG2_AT: [number, number] = [3.9, -3.6];

// ---------- Environment B: Modest Indian Home Kitchen (Scene 06: frames 750–900) ----------
export const KITCHEN_ORIGIN: [number, number] = [40, 0];
export const KITCHEN = {
  minX: 36.8,
  maxX: 43.2,
  minZ: -3.2,
  maxZ: 3.2,
  wallH: 3.4,
};
export const KITCHEN_COUNTER = {
  at: [41.55, -1.65] as [number, number],
  w: 1.8,
  d: 0.72,
  h: 0.84,
};
export const KITCHEN_TABLE = {
  at: [39.65, -0.45] as [number, number],
  w: 1.18,
  d: 0.76,
  h: 0.74,
};
export const MOTHER_AT: [number, number] = [41.25, -0.95];
export const CHILD_AT: [number, number] = [39.65, 0.28];

export const BEATS = {
  sigh1: SIGH1_FRAME,
  sigh2: SIGH2_FRAME,
  emiChime: EMI_CHIME_FRAME,
};

export const RAJU_WORDS = DAY11_ALL_WORDS;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * (1.06 - 0.06 * t);
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

function handheld(F: number, amp = 0.028): [number, number, number] {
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

/** Continuous 12-scene camera choreography (CAMERA_STILL_PERCENT === 0.0%, clearance >= 0.90m) */
export function day11Cam(F: number): CamShot {
  const hh = handheld(F, 0.026);

  // SCENE 01 (0–149 | 0:00–0:05): The Owner's Chair — push-in + gentle arc toward Seth Ji, background carpenters visible
  if (F < CUT_S02) {
    const t = ease(F / (CUT_S02 - 1));
    const arcX = mix(6.45, 5.15, t) + 0.28 * Math.sin(Math.PI * t);
    const pos = addH([arcX, mix(1.56, 1.38, t), mix(-0.35, -1.68, t)], hh);
    const target = lerp3([4.45, 0.98, -4.25], [4.95, 0.98, -4.32], t);
    return { pos, target, fov: mix(80, 70, t), roll: 0.6 * Math.sin(t * Math.PI) };
  }

  // SCENE 02 (150–299 | 0:05–0:10): The Carpenter's Perspective — tracks Raju's hardworking hands up to tired, focused face
  if (F < CUT_S03) {
    const t = ease((F - CUT_S02) / (CUT_S03 - CUT_S02 - 1));
    const pos = addH([mix(-0.15, -0.75, t), mix(1.08, 1.44, t), mix(2.75, 2.92, t)], hh);
    const target = lerp3([-1.75, 0.84, 1.32], [-1.28, 1.02, 1.45], t);
    return { pos, target, fov: mix(74, 66, t), roll: -0.5 * Math.sin(t * Math.PI) };
  }

  // SCENE 03 (300–449 | 0:10–0:15): Seeing The Reality — OTS behind Raju gliding laterally & shifting focus to Seth Ji
  if (F < CUT_S04) {
    const t = ease((F - CUT_S03) / (CUT_S04 - CUT_S03 - 1));
    const pos = addH([mix(-2.55, 2.25, t), mix(1.42, 1.46, t), mix(2.95, 1.15, t)], hh);
    const target = lerp3([-0.15, 1.02, 0.35], [5.2, 0.98, -4.32], clamp01(t * 1.15));
    return { pos, target, fov: mix(76, 68, t), roll: 0.5 * Math.sin(t * Math.PI) };
  }

  // SCENE 04 (450–599 | 0:15–0:20): No New Orders — slow pan across unsold sofas ending on Seth Ji checking empty register
  if (F < CUT_S05) {
    const t = ease((F - CUT_S04) / (CUT_S05 - CUT_S04 - 1));
    const pos = addH([mix(-2.25, -1.55, t), mix(1.48, 1.4, t), mix(5.05, 4.45, t)], hh);
    const target = lerp3([-4.45, 0.9, 2.85], [-3.95, 0.98, 2.55], t);
    return { pos, target, fov: mix(82, 72, t), roll: -0.6 * Math.sin(t * Math.PI) };
  }

  // SCENE 05 (600–749 | 0:20–0:25): Workers' Payments — close-medium glide over salary register, calculator & worried face
  if (F < CUT_S06) {
    const t = ease((F - CUT_S05) / (CUT_S06 - CUT_S05 - 1));
    const pos = addH([mix(3.45, 4.95, t), mix(1.38, 1.34, t), mix(-1.85, -1.62, t)], hh);
    const target = lerp3([4.92, 0.84, -3.55], [5.2, 0.96, -4.22], t);
    return { pos, target, fov: mix(66, 60, t), roll: 0.5 * Math.sin(t * Math.PI) };
  }

  // SCENE 06 (750–899 | 0:25–0:30): Families Depend On The Factory — modest Indian home kitchen glide Mother -> Child
  if (F < CUT_S07) {
    const t = ease((F - CUT_S06) / (CUT_S07 - CUT_S06 - 1));
    const pos = addH([mix(41.55, 39.25, t), mix(1.38, 1.28, t), mix(2.05, 2.25, t)], hh);
    const target = lerp3([41.15, 0.92, -0.85], [39.65, 0.78, 0.25], t);
    return { pos, target, fov: mix(78, 72, t), roll: -0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 07 (900–1049 | 0:30–0:35): Electricity Bill — camera tilts smoothly from red-stamped bill up to stressed face
  if (F < CUT_S08) {
    const t = ease((F - CUT_S07) / (CUT_S08 - CUT_S07 - 1));
    const pos = addH([mix(4.15, 4.55, t), mix(1.18, 1.44, t), mix(-1.88, -1.78, t)], hh);
    const target = lerp3([5.2, 0.86, -3.72], [5.2, 1.02, -4.32], t);
    return { pos, target, fov: mix(64, 58, t), roll: 0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 08 (1050–1169 | 0:35–0:39): Bank EMI Message — close-up of smartphone EMI alert + worried face softly behind
  if (F < CUT_S09) {
    const t = ease((F - CUT_S08) / (CUT_S09 - CUT_S08 - 1));
    const pos = addH([mix(6.25, 6.02, t), mix(1.42, 1.32, t), mix(-2.05, -2.2, t)], hh);
    const target = lerp3([5.22, 0.96, -3.88], [5.2, 1.0, -4.18], t);
    return { pos, target, fov: mix(52, 44, t), roll: -0.35 * Math.sin(t * Math.PI) };
  }

  // SCENE 09 (1170–1319 | 0:39–0:44): Expenses Never Stop — high-angle overhead crane keeping Owner's face & spectacles clearly readable
  if (F < CUT_S10) {
    const t = ease((F - CUT_S09) / (CUT_S10 - CUT_S09 - 1));
    const pos = addH([mix(5.35, 4.95, t), mix(2.75, 2.15, t), mix(-1.75, -2.05, t)], hh);
    const target = lerp3([5.2, 0.86, -3.72], [5.2, 0.92, -3.92], t);
    return { pos, target, fov: mix(68, 62, t), roll: 0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 10 (1320–1499 | 0:44–0:50): Cannot Close The Factory — wide shot backwards dolly framing Seth 3/4 front-facing with open shutter & Neem tree behind
  if (F < CUT_S11) {
    const t = ease((F - CUT_S10) / (CUT_S11 - CUT_S10 - 1));
    const pos = addH([mix(-0.35, 1.85, t), mix(1.62, 2.02, t), mix(2.15, 4.15, t)], hh);
    const target = lerp3([-4.45, 1.04, 0.05], [-2.25, 1.0, -0.35], t);
    return { pos, target, fov: mix(76, 84, t), roll: -0.5 * Math.sin(t * Math.PI) };
  }

  // SCENE 11 (1500–1709 | 0:50–0:57): Responsibility — emotional medium close-up of Owner in chair, slow push-in
  if (F < CUT_S12) {
    const t = ease((F - CUT_S11) / (CUT_S12 - CUT_S11 - 1));
    const pos = addH([mix(3.75, 4.35, t), mix(1.42, 1.32, t), mix(-1.55, -2.02, t)], hh);
    const target = lerp3([5.2, 1.0, -4.32], [5.2, 1.02, -4.32], t);
    return { pos, target, fov: mix(64, 52, t), roll: 0.35 * Math.sin(t * Math.PI) };
  }

  // SCENE 12 (1710–2159 | 0:57–01:12): Final Emotional Ending & CTA — Owner stands alongside Carpenter & workers, slow backwards glide
  const t = ease((F - CUT_S12) / (FRAMES - CUT_S12 - 1));
  const pos = addH([mix(-0.65, 0.45, t), mix(1.38, 1.78, t), mix(3.45, 5.15, t)], hh);
  const target = lerp3([-0.95, 1.0, 1.35], [-1.35, 0.98, 0.35], t);
  return { pos, target, fov: mix(70, 82, t), roll: -0.4 * Math.sin(t * Math.PI) };
}
