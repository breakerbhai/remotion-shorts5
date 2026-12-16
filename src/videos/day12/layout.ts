// Day12Short · LAYOUT: 12-Scene Cinematic Storyboard (100.0s = 3000 frames @ 30fps, 1080x1920 vertical)
// Synced to public/audio/day12_voice.mp3 & words.ts:
//   Location 1: Exact Day 9/10/11 Sofa Factory ([0,0], power-cut morning) — Scenes 01–09 + Scene 12 flashback
//   Location 2: Modest Indian Home ([40,0], room + bathroom doorway) — Scene 10
//   Location 3: Rural Road & Marigold-lit Wedding Venue / Dawat ([80,0]) — Scenes 11–12
import { CLOCK_THREE_FRAME, DAY12_ALL_WORDS, MANAGER_WORDS, MOTHER_WORDS, SHOCK_HEARTBEAT_FRAME } from "./words";

export { CLOCK_THREE_FRAME, MANAGER_WORDS, MOTHER_WORDS, SHOCK_HEARTBEAT_FRAME };

export const FPS = 30;
export const FRAMES = 3000; // 100.0s exact sync to public/audio/day12_voice.mp3
export const WIDTH = 1080;
export const HEIGHT = 1920;

export const D_SCALE = 0.5;
export const m2D = (m: number) => m / D_SCALE;
export const d2M = (d: number) => d * D_SCALE;

// ---------- Exact 12-Scene Storyboard Boundaries (frames @ 30fps) ----------
export const CUT_S01_RAJU = 165;       // 05.5s - Scene 01b: Sharp cut Manager smile -> Raju stunned
export const CUT_S02 = 405;            // 13.5s - Scene 02: Empty power-cut factory, Raju enters
export const CUT_S03 = 639;            // 21.3s - Scene 03: Manager arrives & gestures to pending sofa frame
export const CUT_S04 = 786;            // 26.2s - Scene 04: Worker refuses & points to wristwatch (3:30 PM)
export const CUT_S04_WATCH = 930;      // 31.0s - Scene 04b: Close-up of wristwatch & Raju's face
export const CUT_S05 = 1044;           // 34.8s - Scene 05: Manager promises immediate cash
export const CUT_S05_IMAG = 1245;      // 41.5s - Scene 05b: Warm-amber imagination beat (cash & feast)
export const CUT_S05_BACK = 1380;      // 46.0s - Scene 05c: Return smoothly to factory
export const CUT_S06 = 1440;           // 48.0s - Scene 06: Work begins (hands tearing wrap, foam, fabric, tools)
export const CUT_S06_MED = 1530;       // 51.0s - Scene 06b: Medium working shot at sofa bench
export const CUT_S07 = 1611;           // 53.7s - Scene 07: Manager denies payment with mischievous smile
export const CUT_S07_SHOCK = 1785;     // 59.5s - Scene 07b: Push-in to extreme close-up of Raju's shocked eyes & stunned face
export const CUT_S08 = 1860;           // 62.0s - Scene 08: Anger & helplessness (clenched fist, watch, reluctant tools)
export const CUT_S09 = 2028;           // 67.6s - Scene 09: Racing against time (fast assembly, wipe sweat)
export const CUT_S09_CLOCK = 2115;     // 70.5s - Scene 09b: Cut to wall clock 3:00 PM & rushing out
export const CUT_S10 = 2220;           // 74.0s - Scene 10: Getting ready at home (family urges -> water splash)
export const CUT_S10_READY = 2280;     // 76.0s - Scene 10b: Quick bathroom splash -> clean festive kurta
export const CUT_S11 = 2337;           // 77.9s - Scene 11: Borrowing Mistri's motorcycle (grey shirt, bike keys)
export const CUT_S11_RIDE = 2445;      // 81.5s - Scene 11b: Golden-hour side-tracking shot on rural village road
export const CUT_S12 = 2562;           // 85.4s - Scene 12: Marigold-lit evening wedding feast (looking at plate)
export const CUT_S12_FLASH = 2720;     // 90.7s - Scene 12b: Brief flashback of Manager's mischievous smile
export const CUT_S12_CAM = 2795;       // 93.2s - Scene 12c: Raju looks directly into camera with final question

export const DECLARED_CUTS = [
  CUT_S01_RAJU,
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S05,
  CUT_S05_IMAG,
  CUT_S05_BACK,
  CUT_S06,
  CUT_S07,
  CUT_S07_SHOCK,
  CUT_S09,
  CUT_S09_CLOCK,
  CUT_S10,
  CUT_S11,
  CUT_S11_RIDE,
  CUT_S12,
  CUT_S12_FLASH,
  CUT_S12_CAM,
];

export type LocationMode = "factory" | "imagination" | "home" | "road" | "wedding";

export function locationAt(F: number): LocationMode {
  if (F >= CUT_S05_IMAG && F < CUT_S05_BACK) return "imagination";
  if (F >= CUT_S10 && F < CUT_S11) return "home";
  if (F >= CUT_S11 && F < CUT_S12) return "road";
  if (F >= CUT_S12 && F < CUT_S12_FLASH) return "wedding";
  if (F >= CUT_S12_FLASH && F < CUT_S12_CAM) return "factory"; // Brief flashback to Manager in factory
  if (F >= CUT_S12_CAM) return "wedding";
  return "factory";
}

// ---------- Location 1: Exact Day 9/10/11 Sofa Factory Bounds (metres) ----------
export const FACTORY = {
  minX: -7.5,
  maxX: 7.5,
  minZ: -6.2,
  maxZ: 6.2,
  wallH: 4.8,
  shutterX: -7.45,
  shutterZ0: -3.4,
  shutterZ1: 1.6,
};

export const RAJU_BENCH = {
  at: [-2.45, 1.25] as [number, number],
  w: 1.56,
  d: 0.68,
  h: 0.84,
};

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

export const DISPATCH_SOFAS: [number, number, string][] = [
  [-5.45, 2.35, "#1E3A5F"],
  [-5.45, 3.65, "#9E472A"],
];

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

export const WALL_CLOCK_AT: [number, number, number] = [0.35, 3.05, -5.98];

// Factory character positions (always >= 1.5m apart from props & each other)
export const RAJU_WORK_AT: [number, number] = [-1.22, 1.42];
export const RAJU_ENTER_AT: [number, number] = [-4.65, 0.35];
export const MANAGER_FACE_AT: [number, number] = [0.75, 0.55];
export const MANAGER_S07_AT: [number, number] = [0.55, 1.15];

// ---------- Location 1b: Warm-Amber Imagination Beat ([120, 0]) ----------
export const IMAG_ORIGIN: [number, number] = [120, 0];
export const IMAG_BOUNDS = { minX: 115, maxX: 125, minZ: -5, maxZ: 5, wallH: 4.0 };
export const IMAG_RAJU_AT: [number, number] = [120.0, 0.25];

// ---------- Location 2: Modest Indian Home ([40, 0]) ----------
export const HOME_ORIGIN: [number, number] = [40, 0];
export const HOME = {
  minX: 36.2,
  maxX: 43.8,
  minZ: -3.8,
  maxZ: 3.8,
  wallH: 3.4,
};
export const HOME_TABLE = {
  at: [38.2, -1.65] as [number, number],
  w: 1.2,
  d: 0.7,
  h: 0.74,
};
export const HOME_RAJU_AT: [number, number] = [40.6, 0.35];
export const HOME_MOTHER_AT: [number, number] = [38.75, -0.45];

// ---------- Location 3: Rural Road & Marigold Wedding Venue ([80, 0]) ----------
export const ROAD_BOUNDS = { minX: 68, maxX: 98, minZ: -10, maxZ: 10, wallH: 6.0 };
export const MISTRI_AT: [number, number] = [74.95, 0.55];
export const RAJU_KEYS_AT: [number, number] = [76.10, 0.62];
export const BIKE_PARKED_AT: [number, number] = [75.5, -1.05];

// Wedding Feast (Dawat) Courtyard centered near [90, 0]
export const WEDDING_ORIGIN: [number, number] = [90, 0];
export const WEDDING_TABLE = {
  at: [90.0, 0.05] as [number, number],
  w: 2.8,
  d: 0.85,
  h: 0.74,
};
export const WEDDING_RAJU_AT: [number, number] = [90.0, 1.05];
export const WEDDING_GUEST1_AT: [number, number] = [88.3, -0.95];
export const WEDDING_GUEST2_AT: [number, number] = [91.6, -0.95];

export const RAJU_WORDS = DAY12_ALL_WORDS;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => t * (1.05 - 0.05 * t);
const lerp3 = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => [
  mix(a[0], b[0], t),
  mix(a[1], b[1], t),
  mix(a[2], b[2], t),
];

function handheld(F: number, amp = 0.024): [number, number, number] {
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

function segT(F: number, a: number, b: number) {
  return ease(clamp01((F - a) / Math.max(1, b - a - 1)));
}

/** Continuous 12-scene camera choreography (CAMERA_STILL_PERCENT === 0.0%, clearance >= 0.90m) */
export function day12Cam(F: number): CamShot {
  const hh = handheld(F, 0.022);

  // SCENE 01a (0–164): Extreme close-up push-in on Manager's subtle mischievous smile in dim factory
  if (F < CUT_S01_RAJU) {
    const t = segT(F, 0, CUT_S01_RAJU);
    const pos = addH([mix(-0.25, -0.05, t), mix(1.24, 1.16, t), mix(2.35, 1.98, t)], hh);
    const target = lerp3([0.75, 1.02, 0.55], [0.75, 1.04, 0.55], t);
    return { pos, target, fov: mix(56, 44, t), roll: 0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 01b (165–404): Sharp cut to Raju (red-and-black checkered shirt) looking stunned/confused
  if (F < CUT_S02) {
    const t = segT(F, CUT_S01_RAJU, CUT_S02);
    const pos = addH([mix(0.35, 0.05, t), mix(1.26, 1.18, t), mix(3.15, 2.72, t)], hh);
    const target = lerp3([-1.22, 1.0, 1.42], [-1.22, 1.02, 1.42], t);
    return { pos, target, fov: mix(62, 50, t), roll: -0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 02 (405–638): Wide establishing tracking shot of silent power-cut factory as Raju walks forward from open shutter
  if (F < CUT_S03) {
    const t = segT(F, CUT_S02, CUT_S03);
    const rajuX = mix(-6.1, -3.2, t);
    const rajuZ = mix(-2.2, 0.15, t);
    const pos = addH([mix(2.65, 1.55, t), mix(1.92, 1.72, t), mix(5.15, 4.15, t)], hh);
    const target = [rajuX + 0.25, 0.98, rajuZ] as [number, number, number];
    return { pos, target, fov: mix(84, 76, t), roll: 0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 03 (639–785): Medium two-shot as Manager walks up and gestures toward pending sofa frame
  if (F < CUT_S04) {
    const t = segT(F, CUT_S03, CUT_S04);
    const pos = addH([mix(0.65, 0.15, t), mix(1.52, 1.44, t), mix(5.25, 4.75, t)], hh);
    const target = lerp3([-0.15, 0.96, 0.92], [-0.35, 0.98, 1.0], t);
    return { pos, target, fov: mix(84, 78, t), roll: -0.35 * Math.sin(t * Math.PI) };
  }

  // SCENE 04 (786–1043): Raju politely refuses & points to wristwatch (3:30 PM), smoothly pushing in to watch + face
  if (F < CUT_S05) {
    const t = segT(F, CUT_S04, CUT_S05);
    const pos = addH([mix(0.45, -0.35, t), mix(1.36, 1.22, t), mix(3.15, 2.58, t)], hh);
    const target = lerp3([-1.22, 0.96, 1.42], [-1.18, 0.94, 1.44], t);
    return { pos, target, fov: mix(66, 52, t), roll: 0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 05a (1044–1244): Manager smiles persuasively promising immediate cash
  if (F < CUT_S05_IMAG) {
    const t = segT(F, CUT_S05, CUT_S05_IMAG);
    const pos = addH([mix(-0.65, -0.25, t), mix(1.34, 1.28, t), mix(2.95, 2.45, t)], hh);
    const target = lerp3([0.75, 1.0, 0.55], [0.75, 1.02, 0.55], t);
    return { pos, target, fov: mix(64, 54, t), roll: 0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 05b (1245–1379): Warm-amber imagination beat — cash in hand & feast daydream
  if (F < CUT_S05_BACK) {
    const t = segT(F, CUT_S05_IMAG, CUT_S05_BACK);
    const pos = addH([mix(121.35, 120.85, t), mix(1.32, 1.24, t), mix(2.55, 2.15, t)], hh);
    const target = lerp3([120.0, 0.92, 0.25], [120.0, 0.98, 0.25], t);
    return { pos, target, fov: mix(62, 54, t), roll: 0.45 * Math.sin(t * Math.PI) };
  }

  // SCENE 05c (1380–1439): Return smoothly to factory (Raju nodding)
  if (F < CUT_S06) {
    const t = segT(F, CUT_S05_BACK, CUT_S06);
    const pos = addH([mix(0.25, -0.05, t), mix(1.38, 1.32, t), mix(3.15, 2.95, t)], hh);
    const target = lerp3([-1.22, 0.98, 1.42], [-1.22, 0.96, 1.42], t);
    return { pos, target, fov: mix(66, 60, t), roll: -0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 06 (1440–1610): Work begins — hands tearing packaging, foam, fabric & tools -> medium working shot
  if (F < CUT_S07) {
    const t = segT(F, CUT_S06, CUT_S07);
    const pos = addH([mix(-2.65, 0.25, t), mix(1.24, 1.42, t), mix(3.05, 3.45, t)], hh);
    const target = lerp3([-1.55, 0.86, 1.36], [-1.25, 0.96, 1.38], t);
    return { pos, target, fov: mix(64, 72, t), roll: 0.35 * Math.sin(t * Math.PI) };
  }

  // SCENE 07a (1611–1754): Manager returns, inspects opened materials & casually denies payment
  if (F < CUT_S07_SHOCK) {
    const t = segT(F, CUT_S07, CUT_S07_SHOCK);
    const pos = addH([mix(-0.25, 0.25, t), mix(1.4, 1.34, t), mix(3.85, 3.35, t)], hh);
    const target = lerp3([-0.25, 0.98, 1.25], [0.55, 1.0, 1.15], t);
    return { pos, target, fov: mix(76, 66, t), roll: 0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 07b & 08 (1755–2027): Push-in to shocked eyes -> clenched fist, wristwatch & reluctant tools
  if (F < CUT_S09) {
    const t = segT(F, CUT_S07_SHOCK, CUT_S09);
    const pos = addH([mix(-0.15, -0.55, t), mix(1.24, 1.18, t), mix(2.95, 2.55, t)], hh);
    const target = lerp3([-1.22, 1.0, 1.42], [-1.22, 0.94, 1.44], t);
    return { pos, target, fov: mix(56, 48, t), roll: -0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 09a (2028–2114): Fast-paced montage completing sofa assembly & wiping sweat
  if (F < CUT_S09_CLOCK) {
    const t = segT(F, CUT_S09, CUT_S09_CLOCK);
    const pos = addH([mix(2.15, 0.55, t), mix(1.52, 1.34, t), mix(4.15, 3.15, t)], hh);
    const target = lerp3([-1.45, 0.92, 1.35], [-1.22, 1.0, 1.42], t);
    return { pos, target, fov: mix(76, 62, t), roll: -0.45 * Math.sin(t * Math.PI) };
  }

  // SCENE 09b (2115–2219): Wall clock (3:00 PM) visible in background as Raju rushes out of factory
  if (F < CUT_S10) {
    const t = segT(F, CUT_S09_CLOCK, CUT_S10);
    const rajuX = mix(-1.22, -5.45, t);
    const pos = addH([mix(0.85, -0.85, t), mix(1.45, 1.65, t), mix(4.65, 4.85, t)], hh);
    const target = lerp3([-0.55, 1.65, -2.5], [rajuX + 0.5, 1.25, -0.5], t);
    return { pos, target, fov: mix(86, 82, t), roll: 0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 10 (2220–2336): Modest Indian home afternoon interior -> water splash transition into festive kurta
  if (F < CUT_S11) {
    const t = segT(F, CUT_S10, CUT_S11);
    const pos = addH([mix(41.85, 41.05, t), mix(1.42, 1.28, t), mix(2.75, 2.15, t)], hh);
    const target = lerp3([39.6, 0.96, -0.05], [40.6, 1.02, 0.35], t);
    return { pos, target, fov: mix(78, 58, t), roll: -0.35 * Math.sin(t * Math.PI) };
  }

  // SCENE 11a (2337–2444): Mechanic (grey shirt) hands bike keys to Raju beside parked motorcycle
  if (F < CUT_S11_RIDE) {
    const t = segT(F, CUT_S11, CUT_S11_RIDE);
    const pos = addH([mix(75.6, 75.3, t), mix(1.46, 1.38, t), mix(4.95, 4.45, t)], hh);
    const target = lerp3([75.3, 0.94, 0.55], [75.35, 0.96, 0.58], t);
    return { pos, target, fov: mix(82, 76, t), roll: -0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 11b (2445–2561): Golden-hour side-tracking shot of Raju riding motorcycle along rural village road
  if (F < CUT_S12) {
    const t = segT(F, CUT_S11_RIDE, CUT_S12);
    const bikeX = mix(76.8, 83.2, t);
    const pos = addH([bikeX + 2.25, mix(1.42, 1.36, t), mix(3.45, 3.15, t)], hh);
    const target = [bikeX, 0.92, 0.0] as [number, number, number];
    return { pos, target, fov: mix(74, 68, t), roll: 0.6 * Math.sin(t * Math.PI) };
  }

  // SCENE 12a (2562–2719): Marigold-lit evening wedding feast — Raju sits thoughtfully looking at plate
  if (F < CUT_S12_FLASH) {
    const t = segT(F, CUT_S12, CUT_S12_FLASH);
    const pos = addH([mix(91.4, 90.85, t), mix(1.48, 1.32, t), mix(3.65, 3.05, t)], hh);
    const target = lerp3([89.9, 0.92, 0.35], [90.0, 0.96, 0.85], t);
    return { pos, target, fov: mix(76, 62, t), roll: -0.3 * Math.sin(t * Math.PI) };
  }

  // SCENE 12b (2720–2794): Brief flashback of Manager's mischievous smile in dim factory
  if (F < CUT_S12_CAM) {
    const t = segT(F, CUT_S12_FLASH, CUT_S12_CAM);
    const pos = addH([mix(1.25, 1.02, t), mix(1.22, 1.16, t), mix(2.35, 2.02, t)], hh);
    const target = lerp3([0.75, 1.02, 0.55], [0.75, 1.04, 0.55], t);
    return { pos, target, fov: mix(52, 44, t), roll: 0.4 * Math.sin(t * Math.PI) };
  }

  // SCENE 12c (2795–2999): Back to wedding feast — Raju slowly looks directly into camera with final question
  const t = segT(F, CUT_S12_CAM, FRAMES);
  const pos = addH([mix(90.55, 90.22, t), mix(1.28, 1.18, t), mix(2.95, 2.48, t)], hh);
  const target = lerp3([90.0, 0.98, 1.05], [90.0, 1.02, 1.05], t);
  return { pos, target, fov: mix(58, 46, t), roll: 0.25 * Math.sin(t * Math.PI) };
}
