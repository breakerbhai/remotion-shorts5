// DAY 5 ("INDIA KI FAUJ - DAY 5") AUDIO-LOCKED TIMELINE & FAST-CUT CAMERA CHOREOGRAPHY
// Dynamically synced to exact audio duration (DAY5_EXACT_FRAMES = 1096 @ 30fps = 36.52s).
// HARD RULE: 14 dynamic shots across 5 scenes, EVERY shot <= 90 frames (3.0s) with
// continuous smooth motion via Remotion interpolate() + Easing (zero static angles).

import { Easing, interpolate } from "remotion";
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

export const DAY5_SCENES: readonly Day5SceneRange[] = [
  { id: "hook_russia_jets", label: "Scene 1: Hook & Russia Fighter Jets", startFrame: 0, endFrame: 240 },
  { id: "creator_update", label: "Scene 2: Honest Creator Update", startFrame: 240, endFrame: 480 },
  { id: "qr_support_18plus", label: "Scene 3: QR Support & 18+ Rule", startFrame: 480, endFrame: 720 },
  { id: "top_donor_board", label: "Scene 4: Tallest Border Top Donor Board", startFrame: 720, endFrame: 900 },
  { id: "emergency_5k_finale", label: "Scene 5: Emergency 5,000 Likes Finale", startFrame: 900, endFrame: DAY5_INDIA_FRAMES },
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

// 14 Dynamic Shots (every single shot <= 90 frames / 3.0s)
export const DAY5_SHOTS: readonly Day5CameraShot[] = [
  // Scene 1 (0..240 | 3 shots)
  {
    id: "s1a_hero_push",
    scene: "hook_russia_jets",
    startFrame: 0,
    endFrame: 75,
    posStart: [-0.45, 1.18, 10.9],
    posEnd: [0.22, 1.32, 9.9],
    lookStart: [0.0, 1.24, 5.5],
    lookEnd: [0.0, 1.28, 5.5],
    fovStart: 46,
    fovEnd: 43,
  },
  {
    id: "s1b_jasoos_whip",
    scene: "hook_russia_jets",
    startFrame: 75,
    endFrame: 155,
    posStart: [0.85, 1.34, 9.4],
    posEnd: [2.2, 1.46, 7.8],
    lookStart: [1.35, 1.25, 3.4],
    lookEnd: [1.95, 1.32, 3.1],
    fovStart: 46,
    fovEnd: 43,
  },
  {
    id: "s1c_jets_tilt_track",
    scene: "hook_russia_jets",
    startFrame: 155,
    endFrame: 240,
    posStart: [-0.85, 1.48, 11.4],
    posEnd: [1.25, 1.92, 12.6],
    lookStart: [-0.9, 2.55, -2.0],
    lookEnd: [1.8, 4.9, -10.5],
    fovStart: 50,
    fovEnd: 54,
    roll: -0.025,
  },

  // Scene 2 (240..480 | 3 shots)
  {
    id: "s2a_drone_truck_right",
    scene: "creator_update",
    startFrame: 240,
    endFrame: 320,
    posStart: [-6.4, 4.9, 13.8],
    posEnd: [1.4, 3.9, 13.6],
    lookStart: [-2.0, 0.7, -1.5],
    lookEnd: [0.5, 0.75, -1.0],
    fovStart: 50,
    fovEnd: 48,
  },
  {
    id: "s2b_hero_camp_push",
    scene: "creator_update",
    startFrame: 320,
    endFrame: 400,
    posStart: [-0.75, 2.95, 13.8],
    posEnd: [0.35, 2.45, 11.9],
    lookStart: [0.0, 0.5, 2.5],
    lookEnd: [0.0, 0.55, 3.0],
    fovStart: 47,
    fovEnd: 44,
  },
  {
    id: "s2c_jasoos_flag_slide",
    scene: "creator_update",
    startFrame: 400,
    endFrame: 480,
    posStart: [-1.2, 2.4, 12.2],
    posEnd: [3.6, 2.15, 11.2],
    lookStart: [-0.8, 1.0, -1.5],
    lookEnd: [2.7, 1.1, 1.0],
    fovStart: 48,
    fovEnd: 46,
  },

  // Scene 3 (480..720 | 3 shots behind stationary centered QR card)
  {
    id: "s3a_qr_dolly_in",
    scene: "qr_support_18plus",
    startFrame: 480,
    endFrame: 560,
    posStart: [-0.8, 2.3, 14.0],
    posEnd: [-0.2, 2.1, 11.8],
    lookStart: [0.0, 1.65, 2.5],
    lookEnd: [0.0, 1.6, 2.5],
    fovStart: 48,
    fovEnd: 45,
  },
  {
    id: "s3b_qr_truck_left",
    scene: "qr_support_18plus",
    startFrame: 560,
    endFrame: 640,
    posStart: [2.8, 2.2, 12.6],
    posEnd: [-3.2, 2.35, 12.6],
    lookStart: [0.8, 1.55, 1.8],
    lookEnd: [-1.2, 1.6, 1.8],
    fovStart: 46,
    fovEnd: 46,
  },
  {
    id: "s3c_qr_high_pullback",
    scene: "qr_support_18plus",
    startFrame: 640,
    endFrame: 720,
    posStart: [-1.4, 2.7, 11.6],
    posEnd: [1.4, 4.4, 15.2],
    lookStart: [0.0, 1.5, 1.0],
    lookEnd: [0.0, 1.4, -2.5],
    fovStart: 46,
    fovEnd: 50,
  },

  // Scene 4 (720..900 | 2 shots @ 3.0s max)
  {
    id: "s4a_donor_crane_crown",
    scene: "top_donor_board",
    startFrame: 720,
    endFrame: 810,
    posStart: [5.4, 2.1, 4.8],
    posEnd: [8.6, 9.6, 1.2],
    lookStart: [13.2, 5.2, -9.8],
    lookEnd: [13.2, 10.6, -9.8],
    fovStart: 48,
    fovEnd: 40,
  },
  {
    id: "s4b_donor_slots_push",
    scene: "top_donor_board",
    startFrame: 810,
    endFrame: 900,
    posStart: [7.1, 8.1, 7.6],
    posEnd: [7.9, 8.8, 5.2],
    lookStart: [13.2, 8.8, -9.8],
    lookEnd: [13.2, 9.2, -9.8],
    fovStart: 50,
    fovEnd: 49,
  },

  // Scene 5 (900..1096 | 3 shots)
  {
    id: "s5a_jets_hero_track",
    scene: "emergency_5k_finale",
    startFrame: 900,
    endFrame: 965,
    posStart: [-2.4, 1.65, 11.8],
    posEnd: [1.6, 2.2, 12.6],
    lookStart: [-0.4, 2.1, 3.0],
    lookEnd: [0.3, 2.9, 0.5],
    fovStart: 48,
    fovEnd: 52,
  },
  {
    id: "s5b_hero_jasoos_dual",
    scene: "emergency_5k_finale",
    startFrame: 965,
    endFrame: 1030,
    posStart: [0.9, 1.7, 12.4],
    posEnd: [0.95, 1.56, 10.9],
    lookStart: [0.7, 1.45, 4.4],
    lookEnd: [0.75, 1.4, 4.4],
    fovStart: 47,
    fovEnd: 44,
  },
  {
    id: "s5c_jai_hind_pullback",
    scene: "emergency_5k_finale",
    startFrame: 1030,
    endFrame: DAY5_INDIA_FRAMES,
    posStart: [0.5, 2.1, 11.6],
    posEnd: [-0.8, 3.6, 16.4],
    lookStart: [0.2, 1.7, 3.5],
    lookEnd: [0.0, 2.2, 1.0],
    fovStart: 46,
    fovEnd: 52,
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
const smoothEase = Easing.inOut(Easing.cubic);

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
  const spanEnd = Math.max(sh.startFrame + 1, sh.endFrame - 1);

  const interp = (a: number, b: number) =>
    interpolate(f, [sh.startFrame, spanEnd], [a, b], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: smoothEase,
    });

  // Crisp subtle impact tremor when "JAI HIND!" lands (frames 1066..1084)
  let shakeX = 0;
  let shakeY = 0;
  if (f >= 1066 && f <= 1084) {
    const dt = (f - 1066) / 18;
    const amp = Math.exp(-dt * 4.5) * 0.14;
    shakeX = Math.sin(f * 3.1) * amp;
    shakeY = Math.cos(f * 3.9) * amp * 0.8;
  }

  const rawProgress = (f - sh.startFrame) / Math.max(1, sh.endFrame - sh.startFrame);

  return {
    shotId: sh.id,
    scene: sh.scene,
    position: [
      interp(sh.posStart[0], sh.posEnd[0]) + shakeX,
      interp(sh.posStart[1], sh.posEnd[1]) + shakeY,
      interp(sh.posStart[2], sh.posEnd[2]),
    ],
    lookAt: [
      interp(sh.lookStart[0], sh.lookEnd[0]) + shakeX * 0.3,
      interp(sh.lookStart[1], sh.lookEnd[1]) + shakeY * 0.3,
      interp(sh.lookStart[2], sh.lookEnd[2]),
    ],
    fov: interp(sh.fovStart, sh.fovEnd),
    roll: (sh.roll ?? 0) * Math.sin(rawProgress * Math.PI),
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
  const jetDrama =
    f < 240 ? 0.85 : f < 720 ? 0.45 : f < 900 ? 0.55 : 0.82;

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

export const DAY5_SUBTITLES: readonly Day5SubtitleCue[] = [
  { startFrame: 0, endFrame: 36, text: "Suno jawanon!", emphasis: "hero" },
  { startFrame: 40, endFrame: 140, text: "Gumnaam ki file se RUSSIA ke Fighter Jets border par aa gaye hain,", emphasis: "gold" },
  { startFrame: 146, endFrame: 256, text: "par saath tabhi aayenge jab is video par 5,000 LIKE honge!", emphasis: "alert" },

  { startFrame: 266, endFrame: 312, text: "Doosri update —", emphasis: "navy" },
  { startFrame: 326, endFrame: 396, text: "GitHub suspend hone se website band hai,", emphasis: "alert" },
  { startFrame: 402, endFrame: 486, text: "aur mobile se editing/rendering nahi ho rahi — laptop chahiye.", emphasis: "navy" },

  { startFrame: 494, endFrame: 574, text: "Yeh raha QR — sirf 100 LOG, ₹100 karke support kar do.", emphasis: "gold" },
  { startFrame: 576, endFrame: 650, text: "Sirf 100 log × ₹100 support!", emphasis: "gold" },
  { startFrame: 656, endFrame: 756, text: "Dhyaan rahe: 18 SAAL SE KAM umra wale bilkul donate na karein!", emphasis: "alert" },

  { startFrame: 766, endFrame: 856, text: "TOP DONOR ki Instagram DP aur naam CROWN ke saath...", emphasis: "gold" },
  { startFrame: 858, endFrame: 938, text: "...border ke sabse unche board par ROZ UPDATE hoga!", emphasis: "gold" },

  { startFrame: 946, endFrame: 1062, text: "Chalo! Russia ko jung mein laane ke liye abhi 5,000 LIKE tod do!", emphasis: "alert" },
  { startFrame: 1066, endFrame: DAY5_INDIA_FRAMES - 1, text: "JAI HIND!", emphasis: "hero" },
];

export function getActiveDay5Subtitle(frame: number): Day5SubtitleCue | null {
  for (const cue of DAY5_SUBTITLES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) return cue;
  }
  return null;
}
