// DAY 5 ("INDIA KI FAUJ - DAY 5") AUDIO-LOCKED TIMELINE & CAMERA CHOREOGRAPHY
// Dynamically synced to exact audio duration (DAY5_EXACT_FRAMES = 1096 @ 30fps = 36.52s)
// Zero-blur crisp tactical lighting, 5 exact scenes aligned with speech breaks, and
// 100% fence-clearing dynamic camera tracking shots.

import { DAY5_VO_RMS } from "./voRms";

export const DAY5_INDIA_WIDTH = 1080;
export const DAY5_INDIA_HEIGHT = 1920;
export const DAY5_INDIA_FPS = 30;
export const DAY5_INDIA_FRAMES = DAY5_VO_RMS.length; // 1096 frames synced to exact audio duration

export type Day5SceneId =
  | "hook_russia_jets"
  | "creator_update"
  | "qr_support_18plus"
  | "top_donor_board"
  | "emergency_5k_finale";

export interface Day5SceneRange {
  id: Day5SceneId;
  label: string;
  startFrame: number;
  endFrame: number;
}

// Scene cut points aligned strictly to silence pauses in public/audio/day5_india_ki_fauj.mp3
// Nominal targets: 0-240, 240-480, 480-720, 720-900, 900-1080+
export const DAY5_SCENES: readonly Day5SceneRange[] = [
  { id: "hook_russia_jets", label: "Scene 1: Hook & Russia Fighter Jets", startFrame: 0, endFrame: 264 },
  { id: "creator_update", label: "Scene 2: Honest Creator Update", startFrame: 264, endFrame: 492 },
  { id: "qr_support_18plus", label: "Scene 3: QR Support & 18+ Rule", startFrame: 492, endFrame: 764 },
  { id: "top_donor_board", label: "Scene 4: Tallest Border Top Donor Board", startFrame: 764, endFrame: 944 },
  { id: "emergency_5k_finale", label: "Scene 5: Emergency 5,000 Likes Finale", startFrame: 944, endFrame: DAY5_INDIA_FRAMES },
];

export interface Day5CameraShot {
  id: string;
  scene: Day5SceneId;
  startFrame: number;
  endFrame: number;
  posStart: [number, number, number];
  posEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  fovStart: number;
  fovEnd: number;
  roll?: number;
}

export const DAY5_SHOTS: readonly Day5CameraShot[] = [
  // Scene 1 (0..264): Tight dynamic push on @indiakifauj + Golden Jasoos, then upward sweep to Su-57 Russia jets
  {
    id: "s1_hero_jasoos_push",
    scene: "hook_russia_jets",
    startFrame: 0,
    endFrame: 112,
    posStart: [0.85, 1.56, 12.1],
    posEnd: [0.95, 1.52, 11.1],
    lookStart: [0.65, 1.38, 4.5],
    lookEnd: [0.7, 1.4, 4.5],
    fovStart: 46,
    fovEnd: 44,
  },
  {
    id: "s1_russia_jets_roar",
    scene: "hook_russia_jets",
    startFrame: 112,
    endFrame: 264,
    posStart: [-0.55, 1.52, 11.8],
    posEnd: [0.85, 1.78, 12.5],
    lookStart: [0.65, 2.25, 2.5],
    lookEnd: [0.45, 3.1, -1.6],
    fovStart: 49,
    fovEnd: 52,
    roll: -0.022,
  },

  // Scene 2 (264..492): Mid-wide tactical camp sweep (characters kept above bottom-upper warning card)
  {
    id: "s2_camp_tactical_left",
    scene: "creator_update",
    startFrame: 264,
    endFrame: 378,
    posStart: [-4.8, 4.35, 14.2],
    posEnd: [0.2, 4.55, 14.8],
    lookStart: [-0.8, 0.52, -0.5],
    lookEnd: [0.0, 0.55, -0.5],
    fovStart: 49,
    fovEnd: 48,
  },
  {
    id: "s2_camp_tactical_right",
    scene: "creator_update",
    startFrame: 378,
    endFrame: 492,
    posStart: [0.2, 4.55, 14.8],
    posEnd: [4.8, 4.15, 13.8],
    lookStart: [0.0, 0.55, -0.5],
    lookEnd: [0.5, 0.52, 0.2],
    fovStart: 48,
    fovEnd: 47,
  },

  // Scene 3 (492..764): Clean steady framing on India camp behind centered QR Support Card
  {
    id: "s3_steady_qr_backdrop",
    scene: "qr_support_18plus",
    startFrame: 492,
    endFrame: 764,
    posStart: [-0.6, 2.25, 12.8],
    posEnd: [0.6, 2.35, 13.2],
    lookStart: [0.0, 1.65, 2.4],
    lookEnd: [0.0, 1.72, 2.4],
    fovStart: 46,
    fovEnd: 45,
  },

  // Scene 4 (764..944): Dramatic low-angle crane shot up to Tallest Border Top Donor Board at [13.2, y, -9.8]
  {
    id: "s4_donor_crane_up",
    scene: "top_donor_board",
    startFrame: 764,
    endFrame: 856,
    posStart: [1.6, 1.58, 11.4],
    posEnd: [6.8, 5.8, 7.2],
    lookStart: [5.5, 3.6, -1.5],
    lookEnd: [13.2, 8.7, -9.8],
    fovStart: 48,
    fovEnd: 48,
  },
  {
    id: "s4_donor_board_showcase",
    scene: "top_donor_board",
    startFrame: 856,
    endFrame: 944,
    posStart: [6.8, 5.8, 7.2],
    posEnd: [8.4, 8.4, 4.2],
    lookStart: [13.2, 8.7, -9.8],
    lookEnd: [13.2, 9.0, -9.8],
    fovStart: 48,
    fovEnd: 47,
  },

  // Scene 5 (944..1096): Sweeping pullback + Russian jets circling + Hero salute + JAI HIND slam
  {
    id: "s5_army_jets_pullback",
    scene: "emergency_5k_finale",
    startFrame: 944,
    endFrame: 1024,
    posStart: [2.4, 2.8, 11.6],
    posEnd: [-1.5, 3.4, 14.5],
    lookStart: [0.2, 2.15, 2.2],
    lookEnd: [0.0, 2.55, 1.2],
    fovStart: 48,
    fovEnd: 52,
  },
  {
    id: "s5_jai_hind_finale",
    scene: "emergency_5k_finale",
    startFrame: 1024,
    endFrame: DAY5_INDIA_FRAMES,
    posStart: [-1.5, 3.4, 14.5],
    posEnd: [0.0, 2.85, 15.6],
    lookStart: [0.0, 2.55, 1.2],
    lookEnd: [0.0, 2.4, 2.0],
    fovStart: 52,
    fovEnd: 50,
  },
];

export interface Day5CameraState {
  shotId: string;
  scene: Day5SceneId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function getDay5Scene(frame: number): Day5SceneRange {
  const f = clamp(frame, 0, DAY5_INDIA_FRAMES - 1);
  for (const s of DAY5_SCENES) {
    if (f >= s.startFrame && f < s.endFrame) return s;
  }
  return DAY5_SCENES[DAY5_SCENES.length - 1];
}

export function getDay5Shot(frame: number): Day5CameraShot {
  const f = clamp(frame, 0, DAY5_INDIA_FRAMES - 1);
  for (const sh of DAY5_SHOTS) {
    if (f >= sh.startFrame && f < sh.endFrame) return sh;
  }
  return DAY5_SHOTS[DAY5_SHOTS.length - 1];
}

export function day5Camera(frame: number): Day5CameraState {
  const f = clamp(frame, 0, DAY5_INDIA_FRAMES - 1);
  const sh = getDay5Shot(f);
  const rawT = (f - sh.startFrame) / Math.max(1, sh.endFrame - sh.startFrame);
  const t = easeInOutCubic(clamp(rawT, 0, 1));

  // Crisp subtle impact tremor when "JAI HIND!" lands (frames 1066..1084)
  let shakeX = 0;
  let shakeY = 0;
  if (f >= 1066 && f <= 1084) {
    const dt = (f - 1066) / 18;
    const amp = Math.exp(-dt * 4.5) * 0.14;
    shakeX = Math.sin(f * 3.1) * amp;
    shakeY = Math.cos(f * 3.9) * amp * 0.8;
  }

  return {
    shotId: sh.id,
    scene: sh.scene,
    position: [
      lerp(sh.posStart[0], sh.posEnd[0], t) + shakeX,
      lerp(sh.posStart[1], sh.posEnd[1], t) + shakeY,
      lerp(sh.posStart[2], sh.posEnd[2], t),
    ],
    lookAt: [
      lerp(sh.lookStart[0], sh.lookEnd[0], t) + shakeX * 0.3,
      lerp(sh.lookStart[1], sh.lookEnd[1], t) + shakeY * 0.3,
      lerp(sh.lookStart[2], sh.lookEnd[2], t),
    ],
    fov: lerp(sh.fovStart, sh.fovEnd, t),
    roll: (sh.roll ?? 0) * Math.sin(rawT * Math.PI),
  };
}

export interface Day5LightingState {
  skyTop: string;
  skyHorizon: string;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  indiaAmberColor: string;
  indiaAmberIntensity: number;
  rimSteelColor: string;
  rimSteelIntensity: number;
  ambientIntensity: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
}

export function getDay5Lighting(frame: number): Day5LightingState {
  const f = clamp(frame, 0, DAY5_INDIA_FRAMES - 1);
  // Dark dramatic border sky in Scene 1 & Scene 5 so Russian Su-57 jets & contrails pop,
  // crisp golden-navy contrast in Scene 2-4.
  const jetDrama =
    f < 264 ? 0.85 : f < 764 ? 0.45 : f < 944 ? 0.55 : 0.82;

  return {
    skyTop: jetDrama > 0.7 ? "#162238" : "#22344F",
    skyHorizon: jetDrama > 0.7 ? "#7C3B2B" : "#C48448",
    sunColor: "#FFE2AA",
    sunIntensity: lerp(3.3, 2.85, jetDrama),
    sunPosition: [-24, 24, 24],
    indiaAmberColor: "#FFA53B",
    indiaAmberIntensity: 2.4,
    rimSteelColor: "#60A5FA",
    rimSteelIntensity: lerp(1.1, 2.1, jetDrama),
    ambientIntensity: 0.78,
    fogColor: jetDrama > 0.7 ? "#452728" : "#8F6644",
    fogNear: 64,
    fogFar: 195,
  };
}

export interface Day5SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "gold" | "alert" | "navy" | "hero";
}

// Subtitle cues tightly synced to exact speech windows measured in public/audio/day5_india_ki_fauj.mp3
export const DAY5_SUBTITLES: readonly Day5SubtitleCue[] = [
  { startFrame: 0, endFrame: 36, text: "Suno jawanon!", emphasis: "hero" },
  { startFrame: 40, endFrame: 140, text: "Gumnaam ki file se RUSSIA ke Fighter Jets border par aa gaye hain,", emphasis: "gold" },
  { startFrame: 146, endFrame: 260, text: "par saath tabhi aayenge jab is video par 5,000 LIKE honge!", emphasis: "alert" },

  { startFrame: 270, endFrame: 312, text: "Doosri update —", emphasis: "navy" },
  { startFrame: 326, endFrame: 396, text: "GitHub suspend hone se website band hai,", emphasis: "alert" },
  { startFrame: 402, endFrame: 488, text: "aur mobile se editing/rendering nahi ho rahi — laptop chahiye.", emphasis: "navy" },

  { startFrame: 496, endFrame: 575, text: "Yeh raha QR — sirf 100 LOG, ₹100 karke support kar do.", emphasis: "gold" },
  { startFrame: 576, endFrame: 650, text: "Sirf 100 log × ₹100 support!", emphasis: "gold" },
  { startFrame: 656, endFrame: 760, text: "Dhyaan rahe: 18 SAAL SE KAM umra wale bilkul donate na karein!", emphasis: "alert" },

  { startFrame: 768, endFrame: 856, text: "TOP DONOR ki Instagram DP aur naam CROWN ke saath...", emphasis: "gold" },
  { startFrame: 858, endFrame: 940, text: "...border ke sabse unche board par ROZ UPDATE hoga!", emphasis: "gold" },

  { startFrame: 948, endFrame: 1062, text: "Chalo! Russia ko jung mein laane ke liye abhi 5,000 LIKE tod do!", emphasis: "alert" },
  { startFrame: 1066, endFrame: DAY5_INDIA_FRAMES - 1, text: "JAI HIND!", emphasis: "hero" },
];

export function getActiveDay5Subtitle(frame: number): Day5SubtitleCue | null {
  for (const cue of DAY5_SUBTITLES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) return cue;
  }
  return null;
}
