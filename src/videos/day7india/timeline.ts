// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") AUDIO-LOCKED TIMELINE & CAMERA CHOREOGRAPHY
// Exact 64.00s (1920 frames @ 30fps) synced to public/audio/day7_digital_army.mp3.
// HARD RULE: Every shot <= 90 frames (3.0s) with continuous interpolate() + Easing.inOut(Easing.cubic) motion.

import { Easing, interpolate } from "remotion";
import { DAY7_VO_RMS } from "./voRms";
import { MAX_FLAGPOLE_TOP_Y, MIN_FLAG_Z } from "./crowdLayout";

export const DAY7_INDIA_WIDTH = 1080;
export const DAY7_INDIA_HEIGHT = 1920;
export const DAY7_INDIA_FPS = 30;
export const DAY7_INDIA_FRAMES = DAY7_VO_RMS.length; // 1920 frames (64.00s)

export type Day7SceneId =
  | "emergency_callout"
  | "brahmos_s400_unlocked"
  | "target_25k_agni5_reveal"
  | "challenge_join_call"
  | "cta_finale_disclaimer";

export interface Day7SceneRange {
  id: Day7SceneId;
  label: string;
  startFrame: number;
  endFrame: number;
}

export const DAY7_SCENES: readonly Day7SceneRange[] = [
  { id: "emergency_callout", label: "Scene 1: EMERGENCY! & Digital Army Callout", startFrame: 0, endFrame: 450 },
  { id: "brahmos_s400_unlocked", label: "Scene 2: BrahMos & S-400 Already Unlocked", startFrame: 450, endFrame: 750 },
  { id: "target_25k_agni5_reveal", label: "Scene 3: 25,000 Digital Jawan & Agni-5 Reveal", startFrame: 750, endFrame: 1110 },
  { id: "challenge_join_call", label: "Scene 4: Challenge & Join Call", startFrame: 1110, endFrame: 1500 },
  { id: "cta_finale_disclaimer", label: "Scene 5: Action CTA, Finale & Disclaimer", startFrame: 1500, endFrame: DAY7_INDIA_FRAMES },
];

export interface Day7CameraShot {
  id: string;
  scene: Day7SceneId;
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

// 23 Dynamic Shots across 5 scenes (every single shot <= 90 frames / 3.0s)
export const DAY7_SHOTS: readonly Day7CameraShot[] = [
  // Scene 1 (0..450 | 00:00..00:15)
  {
    id: "s1a_hero_emergency_hook",
    scene: "emergency_callout",
    startFrame: 0,
    endFrame: 90,
    posStart: [0.35, 1.38, 12.6],
    posEnd: [-0.25, 1.48, 11.4],
    lookStart: [-0.15, 1.8, 4.5],
    lookEnd: [-0.1, 1.85, 4.5],
    fovStart: 54,
    fovEnd: 51,
  },
  {
    id: "s1b_camp_drone_truck",
    scene: "emergency_callout",
    startFrame: 90,
    endFrame: 180,
    posStart: [-11.5, 3.2, 8.6],
    posEnd: [9.5, 3.4, 8.6],
    lookStart: [-7.5, 1.3, -1.5],
    lookEnd: [6.5, 1.3, -1.5],
    fovStart: 56,
    fovEnd: 54,
  },
  {
    id: "s1c_hero_point_oye_jawan",
    scene: "emergency_callout",
    startFrame: 180,
    endFrame: 270,
    posStart: [0.65, 1.38, 12.0],
    posEnd: [-0.25, 1.42, 11.2],
    lookStart: [0.0, 1.3, 6.4],
    lookEnd: [0.0, 1.32, 6.4],
    fovStart: 50,
    fovEnd: 47,
  },
  {
    id: "s1d_frontline_wave_stance",
    scene: "emergency_callout",
    startFrame: 270,
    endFrame: 360,
    posStart: [-6.8, 2.25, 6.2],
    posEnd: [6.8, 2.35, 6.2],
    lookStart: [-4.5, 1.25, 1.0],
    lookEnd: [4.5, 1.25, 1.0],
    fovStart: 54,
    fovEnd: 52,
  },
  {
    id: "s1e_base_high_pullback",
    scene: "emergency_callout",
    startFrame: 360,
    endFrame: 450,
    posStart: [0.0, 5.2, 11.5],
    posEnd: [0.0, 8.8, 19.5],
    lookStart: [0.0, 1.6, 0.0],
    lookEnd: [0.0, 1.8, -4.5],
    fovStart: 56,
    fovEnd: 60,
  },

  // Scene 2 (450..750 | 00:15..00:25)
  {
    id: "s2a_brahmos_crane",
    scene: "brahmos_s400_unlocked",
    startFrame: 450,
    endFrame: 540,
    posStart: [-8.2, 1.6, 1.4],
    posEnd: [-1.2, 4.0, 1.6],
    lookStart: [-4.2, 2.0, -5.8],
    lookEnd: [-4.2, 2.7, -5.8],
    fovStart: 56,
    fovEnd: 52,
    roll: -0.018,
  },
  {
    id: "s2b_s400_side_track",
    scene: "brahmos_s400_unlocked",
    startFrame: 540,
    endFrame: 630,
    posStart: [0.4, 2.2, 1.8],
    posEnd: [8.4, 3.4, 1.6],
    lookStart: [4.2, 2.6, -5.8],
    lookEnd: [4.2, 3.0, -5.8],
    fovStart: 58,
    fovEnd: 55,
    roll: 0.018,
  },
  {
    id: "s2c_dual_brief_slam",
    scene: "brahmos_s400_unlocked",
    startFrame: 630,
    endFrame: 690,
    posStart: [0.75, 1.62, 15.0],
    posEnd: [0.95, 1.66, 14.5],
    lookStart: [0.95, 1.38, 5.2],
    lookEnd: [0.98, 1.4, 5.15],
    fovStart: 56,
    fovEnd: 55,
  },
  {
    id: "s2d_dual_brief_tight",
    scene: "brahmos_s400_unlocked",
    startFrame: 690,
    endFrame: 750,
    posStart: [0.95, 1.66, 14.5],
    posEnd: [1.05, 1.72, 14.0],
    lookStart: [0.98, 1.4, 5.15],
    lookEnd: [1.02, 1.42, 5.1],
    fovStart: 55,
    fovEnd: 54,
  },

  // Scene 3 (750..1110 | 00:25..00:37)
  {
    id: "s3a_milestone_board_slide",
    scene: "target_25k_agni5_reveal",
    startFrame: 750,
    endFrame: 840,
    posStart: [2.8, 2.15, 8.8],
    posEnd: [6.4, 2.6, 8.0],
    lookStart: [6.4, 2.35, 1.2],
    lookEnd: [6.4, 2.55, 1.2],
    fovStart: 56,
    fovEnd: 54,
  },
  {
    id: "s3b_agni5_spotlight_reveal",
    scene: "target_25k_agni5_reveal",
    startFrame: 840,
    endFrame: 930,
    posStart: [-2.8, 1.9, 4.2],
    posEnd: [1.4, 4.2, 3.6],
    lookStart: [0.0, 4.5, -8.2],
    lookEnd: [0.0, 5.2, -8.2],
    fovStart: 58,
    fovEnd: 56,
    roll: -0.016,
  },
  {
    id: "s3c_agni5_orbit_gauge",
    scene: "target_25k_agni5_reveal",
    startFrame: 930,
    endFrame: 1020,
    posStart: [4.8, 4.6, 2.8],
    posEnd: [9.8, 5.0, -1.5],
    lookStart: [0.4, 5.2, -8.2],
    lookEnd: [0.4, 5.4, -8.2],
    fovStart: 58,
    fovEnd: 56,
    roll: 0.016,
  },
  {
    id: "s3d_jets_to_camp_tilt",
    scene: "target_25k_agni5_reveal",
    startFrame: 1020,
    endFrame: 1110,
    posStart: [0.0, 4.2, 12.0],
    posEnd: [-0.6, 3.2, 11.4],
    lookStart: [0.0, 14.5, -22.0],
    lookEnd: [0.0, 1.6, 0.5],
    fovStart: 56,
    fovEnd: 52,
  },

  // Scene 4 (1110..1500 | 00:37..00:50)
  {
    id: "s4a_hero_challenge_push",
    scene: "challenge_join_call",
    startFrame: 1110,
    endFrame: 1200,
    posStart: [-0.75, 1.38, 12.4],
    posEnd: [0.2, 1.44, 11.4],
    lookStart: [0.0, 1.32, 6.4],
    lookEnd: [0.0, 1.34, 6.4],
    fovStart: 50,
    fovEnd: 47,
  },
  {
    id: "s4b_follower_army_sweep",
    scene: "challenge_join_call",
    startFrame: 1200,
    endFrame: 1290,
    posStart: [-7.5, 4.8, 12.6],
    posEnd: [7.5, 5.2, 12.6],
    lookStart: [-3.5, 1.3, 0.2],
    lookEnd: [3.5, 1.3, 0.2],
    fovStart: 58,
    fovEnd: 56,
  },
  {
    id: "s4c_arjun_tank_truck",
    scene: "challenge_join_call",
    startFrame: 1290,
    endFrame: 1380,
    posStart: [-13.2, 2.1, 7.2],
    posEnd: [-2.4, 2.7, 7.8],
    lookStart: [-7.2, 1.5, 0.8],
    lookEnd: [-7.4, 1.6, 0.2],
    fovStart: 58,
    fovEnd: 56,
  },
  {
    id: "s4d_dual_join_track",
    scene: "challenge_join_call",
    startFrame: 1380,
    endFrame: 1440,
    posStart: [0.75, 1.62, 15.0],
    posEnd: [0.95, 1.66, 14.5],
    lookStart: [0.95, 1.38, 5.2],
    lookEnd: [0.98, 1.4, 5.15],
    fovStart: 56,
    fovEnd: 55,
  },
  {
    id: "s4e_dual_join_push",
    scene: "challenge_join_call",
    startFrame: 1440,
    endFrame: 1500,
    posStart: [0.95, 1.66, 14.5],
    posEnd: [1.05, 1.72, 14.0],
    lookStart: [0.98, 1.4, 5.15],
    lookEnd: [1.02, 1.42, 5.1],
    fovStart: 55,
    fovEnd: 54,
  },

  // Scene 5 (1500..1920 | 00:50..01:04)
  {
    id: "s5a_cta_side_to_front",
    scene: "cta_finale_disclaimer",
    startFrame: 1500,
    endFrame: 1590,
    posStart: [-5.8, 2.05, 10.6],
    posEnd: [0.45, 1.75, 12.2],
    lookStart: [0.0, 1.45, 5.4],
    lookEnd: [0.0, 1.45, 5.4],
    fovStart: 54,
    fovEnd: 50,
  },
  {
    id: "s5b_weapons_epic_lineup",
    scene: "cta_finale_disclaimer",
    startFrame: 1590,
    endFrame: 1680,
    posStart: [-0.25, 4.4, 15.0],
    posEnd: [0.25, 4.8, 16.0],
    lookStart: [0.0, 4.2, -7.2],
    lookEnd: [0.0, 4.3, -7.2],
    fovStart: 64,
    fovEnd: 62,
  },
  {
    id: "s5c_hero_salute_tiranga_jets",
    scene: "cta_finale_disclaimer",
    startFrame: 1680,
    endFrame: 1770,
    posStart: [0.65, 1.32, 14.0],
    posEnd: [-0.35, 1.38, 13.4],
    lookStart: [0.0, 3.3, 0.0],
    lookEnd: [0.0, 3.4, 0.0],
    fovStart: 60,
    fovEnd: 58,
  },
  {
    id: "s5d_finale_pullback_slam",
    scene: "cta_finale_disclaimer",
    startFrame: 1770,
    endFrame: 1845,
    posStart: [-0.5, 4.6, 14.2],
    posEnd: [0.2, 8.6, 21.5],
    lookStart: [0.0, 1.8, -1.5],
    lookEnd: [0.0, 1.8, -6.0],
    fovStart: 56,
    fovEnd: 60,
  },
  {
    id: "s5e_held_pullback_disclaimer",
    scene: "cta_finale_disclaimer",
    startFrame: 1845,
    endFrame: DAY7_INDIA_FRAMES,
    posStart: [0.2, 8.6, 21.5],
    posEnd: [0.8, 9.4, 23.2],
    lookStart: [0.0, 1.8, -6.0],
    lookEnd: [0.0, 1.7, -6.5],
    fovStart: 60,
    fovEnd: 61,
  },
];

export interface Day7CameraState {
  shotId: string;
  scene: Day7SceneId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothEase = Easing.inOut(Easing.cubic);

/**
 * Damped high-frequency camera shake during "EMERGENCY! EMERGENCY!" (frames 0..90),
 * decaying smoothly after frame 76.
 */
export function getEmergencyShakeOffset(frame: number): {
  x: number;
  y: number;
  active: boolean;
} {
  if (frame < 0 || frame >= 90) return { x: 0, y: 0, active: false };
  const decay = frame <= 76 ? 1.0 : Math.max(0, 1 - (frame - 76) / 14);
  const amp = 0.085 * decay;
  return {
    x: Math.sin(frame * 2.85) * amp,
    y: Math.cos(frame * 3.65) * amp * 0.85,
    active: amp > 0.001,
  };
}

export function getDay7Scene(frame: number): Day7SceneRange {
  const f = clamp(frame, 0, DAY7_INDIA_FRAMES - 1);
  for (const s of DAY7_SCENES) {
    if (f >= s.startFrame && f < s.endFrame) return s;
  }
  return DAY7_SCENES[DAY7_SCENES.length - 1];
}

export function getDay7Shot(frame: number): Day7CameraShot {
  const f = clamp(frame, 0, DAY7_INDIA_FRAMES - 1);
  for (const sh of DAY7_SHOTS) {
    if (f >= sh.startFrame && f < sh.endFrame) return sh;
  }
  return DAY7_SHOTS[DAY7_SHOTS.length - 1];
}

export function day7Camera(frame: number): Day7CameraState {
  const f = clamp(frame, 0, DAY7_INDIA_FRAMES - 1);
  const sh = getDay7Shot(f);
  const spanEnd = Math.max(sh.startFrame + 1, sh.endFrame - 1);

  const interp = (a: number, b: number) =>
    interpolate(f, [sh.startFrame, spanEnd], [a, b], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: smoothEase,
    });

  let shakeX = 0;
  let shakeY = 0;

  const emergencyShake = getEmergencyShakeOffset(f);
  if (emergencyShake.active) {
    shakeX += emergencyShake.x;
    shakeY += emergencyShake.y;
  }

  // Impact tremor on mission brief dossier slam (632..648) and JAI HIND! slam (1775..1795)
  if (f >= 632 && f <= 648) {
    const dt = (f - 632) / 16;
    const amp = Math.exp(-dt * 4.5) * 0.085;
    shakeX += Math.sin(f * 3.3) * amp;
    shakeY += Math.cos(f * 4.1) * amp * 0.8;
  } else if (f >= 1775 && f <= 1795) {
    const dt = (f - 1775) / 20;
    const amp = Math.exp(-dt * 4.0) * 0.14;
    shakeX += Math.sin(f * 3.1) * amp;
    shakeY += Math.cos(f * 3.9) * amp * 0.85;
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
      interp(sh.lookStart[0], sh.lookEnd[0]) + shakeX * 0.45,
      interp(sh.lookStart[1], sh.lookEnd[1]) + shakeY * 0.45,
      interp(sh.lookStart[2], sh.lookEnd[2]),
    ],
    fov: interp(sh.fovStart, sh.fovEnd),
    roll: (sh.roll ?? 0) * Math.sin(rawProgress * Math.PI),
  };
}

export interface Day7LightingState {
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

export function getDay7Lighting(frame: number): Day7LightingState {
  const f = clamp(frame, 0, DAY7_INDIA_FRAMES - 1);
  // Scene 1: warm emergency rim; Scene 2A/B: warm sunset rim lighting;
  // Scene 3B/C (840..1020): deep metallic blue-gold lighting on Agni-5;
  // Scene 4 & 5: crisp golden-hour patriotic sunlight.
  const isEmergency = f < 450;
  const isWarmSunset = f >= 450 && f < 630;
  const isAgniBlueGold = f >= 840 && f < 1020;

  if (isAgniBlueGold) {
    return {
      skyTop: "#0F1D3A",
      skyHorizon: "#294D7A",
      sunColor: "#FFD76A",
      sunIntensity: 2.85,
      sunPosition: [-18, 22, 20],
      indiaAmberColor: "#F59E0B",
      indiaAmberIntensity: 2.8,
      rimSteelColor: "#60A5FA",
      rimSteelIntensity: 2.45,
      ambientIntensity: 0.78,
      fogColor: "#1D3557",
      fogNear: 68,
      fogFar: 210,
    };
  }

  return {
    skyTop: isEmergency ? "#1F2238" : isWarmSunset ? "#2B2440" : "#223958",
    skyHorizon: isEmergency ? "#B0462C" : isWarmSunset ? "#E07A3A" : "#D49B54",
    sunColor: isWarmSunset ? "#FFC478" : "#FFE6B3",
    sunIntensity: isWarmSunset ? 3.55 : 3.25,
    sunPosition: [-24, 24, 24],
    indiaAmberColor: "#FFA53B",
    indiaAmberIntensity: isWarmSunset ? 2.9 : 2.45,
    rimSteelColor: "#60A5FA",
    rimSteelIntensity: isEmergency ? 1.85 : 1.35,
    ambientIntensity: 0.82,
    fogColor: isEmergency ? "#66372C" : isWarmSunset ? "#8B4D35" : "#9A744C",
    fogNear: 68,
    fogFar: 210,
  };
}

export interface Day7SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "alert" | "gold" | "navy" | "hero";
}

export const DAY7_SUBTITLES: readonly Day7SubtitleCue[] = [
  { startFrame: 0, endFrame: 56, text: "EMERGENCY! EMERGENCY!", emphasis: "alert" },
  { startFrame: 62, endFrame: 136, text: "Sabhi jawan apni-apni position sambhal lo!", emphasis: "gold" },
  { startFrame: 140, endFrame: 230, text: "Hamari Digital Army ka agla mission shuru ho chuka hai!", emphasis: "navy" },
  { startFrame: 234, endFrame: 284, text: "Oye jawan!", emphasis: "alert" },
  { startFrame: 288, endFrame: 372, text: "Tum abhi tak Bharat ki is Digital Army mein shamil nahi hue?", emphasis: "gold" },
  { startFrame: 376, endFrame: 454, text: "Ya sirf doosron ko mission poora karte dekhne ka shauk hai?", emphasis: "navy" },

  { startFrame: 482, endFrame: 560, text: "Yaad rakhna, ye koi aam mission nahi hai!", emphasis: "gold" },
  { startFrame: 564, endFrame: 702, text: "Hamare jawanon ki taqat se BrahMos aur S-400 pehle hi unlock ho chuke hain!", emphasis: "navy" },
  { startFrame: 708, endFrame: 794, text: "Lekin abhi jashn manane ka samay nahi hai!", emphasis: "alert" },

  { startFrame: 798, endFrame: 912, text: "Ab hamara agla target hai 25,000 Digital Jawan!", emphasis: "gold" },
  { startFrame: 916, endFrame: 1094, text: "25,000 paar hote hi hamari Digital Army mein Agni-5 unlock ho jayegi!", emphasis: "gold" },

  { startFrame: 1100, endFrame: 1164, text: "Ab faisla tumhare haath mein hai, jawan!", emphasis: "navy" },
  { startFrame: 1168, endFrame: 1320, text: "Sirf comment karna hai ya mission ko aage badhana hai?", emphasis: "gold" },
  { startFrame: 1328, endFrame: 1480, text: "Agar desh ke liye junoon hai, toh abhi Digital Army join karo!", emphasis: "alert" },

  { startFrame: 1484, endFrame: 1614, text: "Follow karo, apna naam comment karo aur doston tak pahunchao!", emphasis: "gold" },
  { startFrame: 1620, endFrame: 1686, text: "25,000 jawanon ka lakshya hai!", emphasis: "gold" },
  { startFrame: 1690, endFrame: 1744, text: "Ab peeche hatna mana hai!", emphasis: "alert" },
  { startFrame: 1748, endFrame: 1802, text: "JAI HIND! JAI BHARAT!", emphasis: "hero" },
];

export function getActiveDay7Subtitle(frame: number): Day7SubtitleCue | null {
  for (const cue of DAY7_SUBTITLES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) return cue;
  }
  return null;
}

/**
 * Deterministic twin IAF Rafale fighter jet flight curves strictly >= 6.5m above
 * every flagpole top (`y >= MAX_FLAGPOLE_TOP_Y + 6.8m`) and separated in Z (`z <= MIN_FLAG_Z - 8.5m`).
 */
export function getRafalePose(
  frame: number,
  idx: number
): { visible: boolean; pos: [number, number, number]; lookAt: [number, number, number] } {
  const inScene3D = frame >= 1015 && frame < 1118;
  const inScene5C = frame >= 1675 && frame < 1775;
  if (!inScene3D && !inScene5C) {
    return { visible: false, pos: [0, 20, -40], lookAt: [5, 20, -40] };
  }

  const u = inScene3D
    ? clamp((frame - 1015 - idx * 10) / 92, 0, 1)
    : clamp((frame - 1675 - idx * 10) / 88, 0, 1);
  const uNext = clamp(u + 0.04, 0, 1);

  const baseY = MAX_FLAGPOLE_TOP_Y + 7.2 + idx * 1.3; // >= 15.0m (flags top <= 8.0m)
  const baseZ = MIN_FLAG_Z - 9.0 - idx * 2.2; // <= -21.8m (flags Z >= -12.8m)

  const calc = (t: number): [number, number, number] => [
    lerp(-7.5, 8.5, t) - idx * 2.4,
    baseY + Math.sin(t * Math.PI) * 1.4,
    baseZ - (1 - t) * 3.0,
  ];
  const p = calc(u);
  const np = calc(uNext);
  return {
    visible: true,
    pos: p,
    lookAt: [2 * p[0] - np[0], 2 * p[1] - np[1], 2 * p[2] - np[2]],
  };
}
