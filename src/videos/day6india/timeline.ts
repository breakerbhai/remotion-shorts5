// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") AUDIO-LOCKED TIMELINE & CAMERA CHOREOGRAPHY
// Exact 37.00s (1110 frames @ 30fps) synced to public/audio/day6_india_ki_fauj.mp3.
// HARD RULE: Every shot <= 90 frames (3.0s) with continuous smooth interpolate() + Easing motion.

import { Easing, interpolate } from "remotion";
import { DAY6_VO_RMS } from "./voRms";

export const DAY6_INDIA_WIDTH = 1080;
export const DAY6_INDIA_HEIGHT = 1920;
export const DAY6_INDIA_FPS = 30;
export const DAY6_INDIA_FRAMES = DAY6_VO_RMS.length; // 1110 frames (37.00s)

export type Day6SceneId =
  | "emergency_deadline"
  | "pak_china_usa_reveal"
  | "one_lakh_mission"
  | "tank_commander_reveal"
  | "urgent_finale";

export interface Day6SceneRange {
  id: Day6SceneId;
  label: string;
  startFrame: number;
  endFrame: number;
}

export const DAY6_SCENES: readonly Day6SceneRange[] = [
  { id: "emergency_deadline", label: "Scene 1: EMERGENCY! & 1 Jan 2027 Deadline", startFrame: 0, endFrame: 270 },
  { id: "pak_china_usa_reveal", label: "Scene 2: Pakistan Taunt + China & America Reveal", startFrame: 270, endFrame: 540 },
  { id: "one_lakh_mission", label: "Scene 3: 1 Lakh Fauji Mission", startFrame: 540, endFrame: 720 },
  { id: "tank_commander_reveal", label: "Scene 4: Tank Commander Role Reveal", startFrame: 720, endFrame: 960 },
  { id: "urgent_finale", label: "Scene 5: Urgent Finale", startFrame: 960, endFrame: DAY6_INDIA_FRAMES },
];

export interface Day6CameraShot {
  id: string;
  scene: Day6SceneId;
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

// 14 Dynamic Shots across 5 scenes (every single shot <= 90 frames / 3.0s)
export const DAY6_SHOTS: readonly Day6CameraShot[] = [
  // Scene 1 (0..270 | 9.00s)
  {
    id: "s1a_hero_emergency",
    scene: "emergency_deadline",
    startFrame: 0,
    endFrame: 85,
    posStart: [-0.55, 1.24, 10.9],
    posEnd: [0.24, 1.34, 9.85],
    lookStart: [0.0, 1.24, 5.5],
    lookEnd: [0.0, 1.28, 5.5],
    fovStart: 46,
    fovEnd: 43,
  },
  {
    id: "s1b_jasoos_whip",
    scene: "emergency_deadline",
    startFrame: 85,
    endFrame: 175,
    posStart: [0.9, 1.36, 9.3],
    posEnd: [2.45, 1.44, 7.55],
    lookStart: [1.65, 1.26, 3.6],
    lookEnd: [2.45, 1.32, 2.9],
    fovStart: 46,
    fovEnd: 43,
    roll: -0.022,
  },
  {
    id: "s1c_border_sweep_left",
    scene: "emergency_deadline",
    startFrame: 175,
    endFrame: 225,
    posStart: [-6.4, 2.75, 0.8],
    posEnd: [-0.8, 3.05, 0.4],
    lookStart: [-2.2, 2.1, -8.5],
    lookEnd: [0.0, 2.45, -8.5],
    fovStart: 54,
    fovEnd: 50,
  },
  {
    id: "s1d_countdown_push",
    scene: "emergency_deadline",
    startFrame: 225,
    endFrame: 270,
    posStart: [-0.8, 3.05, 0.4],
    posEnd: [4.8, 3.25, 0.8],
    lookStart: [0.0, 2.45, -8.5],
    lookEnd: [0.4, 2.4, -8.8],
    fovStart: 50,
    fovEnd: 48,
  },

  // Scene 2 (270..540 | 9.00s) — Camera strictly clear north of border fence (z < fenceZ - 2.2)
  {
    id: "s2a_pak_taunt",
    scene: "pak_china_usa_reveal",
    startFrame: 270,
    endFrame: 360,
    posStart: [2.25, 1.48, -15.2],
    posEnd: [1.05, 1.44, -15.55],
    lookStart: [0.5, 1.36, -19.5],
    lookEnd: [0.5, 1.38, -19.5],
    fovStart: 46,
    fovEnd: 44,
    roll: 0.02,
  },
  {
    id: "s2b_china_reveal",
    scene: "pak_china_usa_reveal",
    startFrame: 360,
    endFrame: 450,
    posStart: [1.4, 1.32, -16.2],
    posEnd: [-2.8, 2.35, -15.2],
    lookStart: [-2.5, 1.65, -21.5],
    lookEnd: [-9.2, 3.2, -27.5],
    fovStart: 44,
    fovEnd: 54,
    roll: -0.025,
  },
  {
    id: "s2c_america_reveal",
    scene: "pak_china_usa_reveal",
    startFrame: 450,
    endFrame: 540,
    posStart: [0.4, 2.15, -15.4],
    posEnd: [5.4, 2.75, -15.8],
    lookStart: [6.2, 2.4, -23.5],
    lookEnd: [12.8, 4.3, -28.0],
    fovStart: 50,
    fovEnd: 54,
    roll: 0.025,
  },

  // Scene 3 (540..720 | 6.00s)
  {
    id: "s3a_hero_alone_fence",
    scene: "one_lakh_mission",
    startFrame: 540,
    endFrame: 630,
    posStart: [-1.25, 1.05, 10.6],
    posEnd: [0.38, 1.18, 9.75],
    lookStart: [0.0, 1.28, 5.5],
    lookEnd: [0.0, 1.34, 4.6],
    fovStart: 46,
    fovEnd: 44,
  },
  {
    id: "s3b_empty_flanks_targets",
    scene: "one_lakh_mission",
    startFrame: 630,
    endFrame: 720,
    posStart: [-5.4, 4.2, 11.4],
    posEnd: [5.4, 4.8, 12.2],
    lookStart: [-1.2, 1.1, 1.0],
    lookEnd: [1.4, 1.1, 0.5],
    fovStart: 54,
    fovEnd: 56,
  },

  // Scene 4 (720..960 | 8.00s) — Indian Battle Tank [-8.5, y, -1.5]
  {
    id: "s4a_tank_crane",
    scene: "tank_commander_reveal",
    startFrame: 720,
    endFrame: 800,
    posStart: [-16.6, 1.85, 6.2],
    posEnd: [-0.8, 3.65, 6.4],
    lookStart: [-8.5, 1.4, -1.5],
    lookEnd: [-8.4, 1.8, -1.5],
    fovStart: 54,
    fovEnd: 50,
  },
  {
    id: "s4b_turret_hatch",
    scene: "tank_commander_reveal",
    startFrame: 800,
    endFrame: 880,
    posStart: [-4.2, 3.85, 2.7],
    posEnd: [-5.8, 3.35, 1.55],
    lookStart: [-8.14, 2.28, -1.04],
    lookEnd: [-8.14, 2.42, -1.04],
    fovStart: 42,
    fovEnd: 38,
  },
  {
    id: "s4c_side_track_badge",
    scene: "tank_commander_reveal",
    startFrame: 880,
    endFrame: 960,
    posStart: [-16.2, 2.35, 4.4],
    posEnd: [-1.8, 2.85, 6.8],
    lookStart: [-8.5, 1.55, -1.5],
    lookEnd: [-7.8, 1.75, -1.2],
    fovStart: 52,
    fovEnd: 50,
  },

  // Scene 5 (960..1110 | 5.00s)
  {
    id: "s5a_dual_tiranga_push",
    scene: "urgent_finale",
    startFrame: 960,
    endFrame: 1035,
    posStart: [0.45, 1.68, 13.0],
    posEnd: [0.85, 1.54, 11.45],
    lookStart: [0.95, 1.38, 4.4],
    lookEnd: [1.05, 1.4, 4.35],
    fovStart: 50,
    fovEnd: 46,
  },
  {
    id: "s5b_finale_pullback",
    scene: "urgent_finale",
    startFrame: 1035,
    endFrame: DAY6_INDIA_FRAMES,
    posStart: [-2.6, 3.4, 11.6],
    posEnd: [-3.8, 6.5, 18.8],
    lookStart: [-2.4, 1.6, 0.2],
    lookEnd: [-3.0, 1.55, -7.2],
    fovStart: 52,
    fovEnd: 60,
  },
];

export interface Day6CameraState {
  shotId: string;
  scene: Day6SceneId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothEase = Easing.inOut(Easing.cubic);

export function getDay6Scene(frame: number): Day6SceneRange {
  const f = clamp(frame, 0, DAY6_INDIA_FRAMES - 1);
  for (const s of DAY6_SCENES) {
    if (f >= s.startFrame && f < s.endFrame) return s;
  }
  return DAY6_SCENES[DAY6_SCENES.length - 1];
}

export function getDay6Shot(frame: number): Day6CameraShot {
  const f = clamp(frame, 0, DAY6_INDIA_FRAMES - 1);
  for (const sh of DAY6_SHOTS) {
    if (f >= sh.startFrame && f < sh.endFrame) return sh;
  }
  return DAY6_SHOTS[DAY6_SHOTS.length - 1];
}

export function day6Camera(frame: number): Day6CameraState {
  const f = clamp(frame, 0, DAY6_INDIA_FRAMES - 1);
  const sh = getDay6Shot(f);
  const spanEnd = Math.max(sh.startFrame + 1, sh.endFrame - 1);

  const interp = (a: number, b: number) =>
    interpolate(f, [sh.startFrame, spanEnd], [a, b], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: smoothEase,
    });

  // Impact tremor on dossier slam (85..100) and JAI HIND! slam (1070..1088)
  let shakeX = 0;
  let shakeY = 0;
  if (f >= 85 && f <= 100) {
    const dt = (f - 85) / 15;
    const amp = Math.exp(-dt * 4.5) * 0.09;
    shakeX = Math.sin(f * 3.3) * amp;
    shakeY = Math.cos(f * 4.1) * amp * 0.8;
  } else if (f >= 1070 && f <= 1088) {
    const dt = (f - 1070) / 18;
    const amp = Math.exp(-dt * 4.2) * 0.15;
    shakeX = Math.sin(f * 3.1) * amp;
    shakeY = Math.cos(f * 3.9) * amp * 0.85;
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

export interface Day6LightingState {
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

export function getDay6Lighting(frame: number): Day6LightingState {
  const f = clamp(frame, 0, DAY6_INDIA_FRAMES - 1);
  const redAlert =
    f < 270 ? 0.78 : f < 540 ? 0.65 : f < 720 ? 0.85 : f < 960 ? 0.45 : 0.72;

  return {
    skyTop: redAlert > 0.7 ? "#1A182B" : "#22344F",
    skyHorizon: redAlert > 0.7 ? "#8F3626" : "#C48448",
    sunColor: "#FFE2AA",
    sunIntensity: lerp(3.35, 2.8, redAlert),
    sunPosition: [-24, 24, 24],
    indiaAmberColor: "#FFA53B",
    indiaAmberIntensity: 2.45,
    rimSteelColor: "#60A5FA",
    rimSteelIntensity: lerp(1.15, 2.05, redAlert),
    ambientIntensity: 0.8,
    fogColor: redAlert > 0.7 ? "#4C2526" : "#8F6644",
    fogNear: 66,
    fogFar: 205,
  };
}

export interface Day6SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "alert" | "gold" | "navy" | "hero";
}

export const DAY6_SUBTITLES: readonly Day6SubtitleCue[] = [
  { startFrame: 0, endFrame: 66, text: "EMERGENCY! EMERGENCY!", emphasis: "alert" },
  { startFrame: 72, endFrame: 208, text: "Hamare Jasoos ki khabar: 1 JAN 2027 ko hamla hone wala hai!", emphasis: "gold" },
  { startFrame: 212, endFrame: 268, text: "Yani hamare paas sirf 9 DIN bache hain!", emphasis: "alert" },

  { startFrame: 274, endFrame: 356, text: "Pakistan wale toh hans kar bol rahe hain —", emphasis: "navy" },
  { startFrame: 360, endFrame: 465, text: "'Hamare peeche CHINA aur AMERICA khade hain...'", emphasis: "alert" },
  { startFrame: 468, endFrame: 538, text: "'...woh tumhe naani yaad dila denge!'", emphasis: "alert" },

  { startFrame: 544, endFrame: 642, text: "In 9 dino mein humein 1 LAKH FAUJI chahiye,", emphasis: "gold" },
  { startFrame: 646, endFrame: 718, text: "warna India wale haar jayenge!", emphasis: "alert" },

  { startFrame: 724, endFrame: 794, text: "Ab sab aapke haath mein hai —", emphasis: "navy" },
  { startFrame: 798, endFrame: 896, text: "Sabse zyada SHARE + BHARAT KA JHANDA comment karne wala...", emphasis: "gold" },
  { startFrame: 900, endFrame: 958, text: "...kal seedha TANK COMMANDER banaya jayega!", emphasis: "gold" },

  { startFrame: 964, endFrame: 1020, text: "Time khatam ho raha hai...", emphasis: "alert" },
  { startFrame: 1022, endFrame: 1068, text: "Abhi FOLLOW karo, SHARE karo!", emphasis: "gold" },
  { startFrame: 1070, endFrame: DAY6_INDIA_FRAMES - 1, text: "AUR LIKHO JAI HIND!", emphasis: "hero" },
];

export function getActiveDay6Subtitle(frame: number): Day6SubtitleCue | null {
  for (const cue of DAY6_SUBTITLES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) return cue;
  }
  return null;
}
