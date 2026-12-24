// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") AUDIO-LOCKED TIMELINE & CAMERA CHOREOGRAPHY
// Exact 64.00s (1920 frames @ 30fps) synced to public/audio/day7_digital_army.mp3.
// - Every shot <= 90 frames (3.0s) with continuous interpolate() + Easing.inOut(Easing.cubic) motion.
// - Exact audio-visual weapon sync:
//   * 510..600 ("BrahMos"): exclusive 3/4 orbit on BrahMos Pad (-26, -4) (S-400 out of frame).
//   * 600..690 ("S-400"): exclusive 3/4 orbit on S-400 Pad (+26, -4) (BrahMos out of frame).
//   * 840..1110 ("Agni-5"): dramatic rising drone orbit around Agni-5 Silo Pad (0, -18).
// - Two full 360-degree rising drone orbits at 00:05-00:12 (150..360) and 00:40-00:47 (1200..1410).
// - Emergency shake & red flash strictly clamped to frames 0..90.

import { Easing, interpolate } from "remotion";
import { DAY7_VO_RMS } from "./voRms";
import { ENEMY_RIDGE_Z, MAX_FLAGPOLE_TOP_Y, MIN_INDIA_FLAG_Z } from "./crowdLayout";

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
  { id: "emergency_callout", label: "Scene 1: EMERGENCY! & 1st 360 Drone Orbit", startFrame: 0, endFrame: 450 },
  { id: "brahmos_s400_unlocked", label: "Scene 2: Exclusive BrahMos, S-400 & Mission Brief", startFrame: 450, endFrame: 750 },
  { id: "target_25k_agni5_reveal", label: "Scene 3: 25,000 Digital Jawan & Agni-5 Orbit", startFrame: 750, endFrame: 1110 },
  { id: "challenge_join_call", label: "Scene 4: Challenge, 2nd 360 Drone Orbit & Join Call", startFrame: 1110, endFrame: 1500 },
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

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothEase = Easing.inOut(Easing.cubic);

function orbit1Point(frame: number): { pos: [number, number, number]; look: [number, number, number]; fov: number } {
  const t = clamp((frame - 150) / 210, 0, 1);
  const theta = -0.35 + t * Math.PI * 2;
  const r = lerp(19.5, 34.0, t);
  const y = lerp(6.2, 17.5, t);
  const cx = 0.0;
  const cz = -5.0;
  return {
    pos: [cx + Math.sin(theta) * r, y, cz + Math.cos(theta) * r],
    look: [0.0, 1.8, -5.0],
    fov: lerp(56, 62, t),
  };
}

function orbit2Point(frame: number): { pos: [number, number, number]; look: [number, number, number]; fov: number } {
  const t = clamp((frame - 1200) / 210, 0, 1);
  const theta = 0.25 + t * Math.PI * 2;
  const r = lerp(21.0, 36.0, t);
  const y = lerp(7.0, 18.5, t);
  const cx = 0.0;
  const cz = -7.0;
  return {
    pos: [cx + Math.sin(theta) * r, y, cz + Math.cos(theta) * r],
    look: [0.0, 1.8, -7.0],
    fov: lerp(58, 64, t),
  };
}

// 24 Dynamic Shots across 5 scenes (every single shot <= 90 frames / 3.0s)
export const DAY7_SHOTS: readonly Day7CameraShot[] = [
  // Scene 1 (0..450 | 00:00..00:15)
  {
    id: "s1a_hero_emergency_hook",
    scene: "emergency_callout",
    startFrame: 0,
    endFrame: 90,
    posStart: [1.3, 1.38, 12.8],
    posEnd: [-0.25, 1.48, 11.4],
    lookStart: [-0.6, 1.68, 4.0],
    lookEnd: [-0.35, 1.72, 4.0],
    fovStart: 56,
    fovEnd: 53,
  },
  {
    id: "s1b_camp_sandbags_guards",
    scene: "emergency_callout",
    startFrame: 90,
    endFrame: 150,
    posStart: [-11.0, 2.8, 8.8],
    posEnd: [6.0, 3.3, 8.8],
    lookStart: [-7.5, 1.3, -1.0],
    lookEnd: [2.5, 1.35, -1.0],
    fovStart: 55,
    fovEnd: 54,
  },
  {
    id: "s1c_orbit_360_a",
    scene: "emergency_callout",
    startFrame: 150,
    endFrame: 220,
    posStart: orbit1Point(150).pos,
    posEnd: orbit1Point(220).pos,
    lookStart: orbit1Point(150).look,
    lookEnd: orbit1Point(220).look,
    fovStart: orbit1Point(150).fov,
    fovEnd: orbit1Point(220).fov,
  },
  {
    id: "s1d_orbit_360_b",
    scene: "emergency_callout",
    startFrame: 220,
    endFrame: 290,
    posStart: orbit1Point(220).pos,
    posEnd: orbit1Point(290).pos,
    lookStart: orbit1Point(220).look,
    lookEnd: orbit1Point(290).look,
    fovStart: orbit1Point(220).fov,
    fovEnd: orbit1Point(290).fov,
  },
  {
    id: "s1e_orbit_360_c",
    scene: "emergency_callout",
    startFrame: 290,
    endFrame: 360,
    posStart: orbit1Point(290).pos,
    posEnd: orbit1Point(360).pos,
    lookStart: orbit1Point(290).look,
    lookEnd: orbit1Point(360).look,
    fovStart: orbit1Point(290).fov,
    fovEnd: orbit1Point(360).fov,
  },
  {
    id: "s1f_frontline_hero_push",
    scene: "emergency_callout",
    startFrame: 360,
    endFrame: 450,
    posStart: [0.6, 1.45, 11.8],
    posEnd: [-0.35, 1.5, 10.9],
    lookStart: [0.0, 1.32, 6.4],
    lookEnd: [0.0, 1.35, 6.4],
    fovStart: 50,
    fovEnd: 47,
  },

  // Scene 2 (450..750 | 00:15..00:25)
  {
    id: "s2a_mission_callout",
    scene: "brahmos_s400_unlocked",
    startFrame: 450,
    endFrame: 510,
    posStart: [-2.4, 2.2, 11.4],
    posEnd: [-5.6, 2.8, 9.6],
    lookStart: [0.0, 1.4, 4.0],
    lookEnd: [-4.5, 1.5, 0.5],
    fovStart: 54,
    fovEnd: 52,
  },
  {
    id: "s2b_brahmos_exclusive",
    scene: "brahmos_s400_unlocked",
    startFrame: 510,
    endFrame: 600,
    posStart: [-20.5, 2.3, 4.2],
    posEnd: [-25.5, 4.5, 5.4],
    lookStart: [-26.0, 2.3, -4.0],
    lookEnd: [-26.0, 2.6, -4.0],
    fovStart: 54,
    fovEnd: 50,
    roll: -0.018,
  },
  {
    id: "s2c_s400_exclusive",
    scene: "brahmos_s400_unlocked",
    startFrame: 600,
    endFrame: 690,
    posStart: [20.5, 2.4, 4.5],
    posEnd: [26.2, 4.8, 5.6],
    lookStart: [26.0, 2.7, -4.0],
    lookEnd: [26.0, 3.0, -4.0],
    fovStart: 56,
    fovEnd: 52,
    roll: 0.018,
  },
  {
    id: "s2d_dual_brief_slam",
    scene: "brahmos_s400_unlocked",
    startFrame: 690,
    endFrame: 750,
    posStart: [0.75, 1.62, 15.0],
    posEnd: [1.05, 1.72, 14.0],
    lookStart: [0.95, 1.38, 5.2],
    lookEnd: [1.02, 1.42, 5.1],
    fovStart: 56,
    fovEnd: 54,
  },

  // Scene 3 (750..1110 | 00:25..00:37)
  {
    id: "s3a_milestone_board_slide",
    scene: "target_25k_agni5_reveal",
    startFrame: 750,
    endFrame: 840,
    posStart: [2.8, 2.15, 9.8],
    posEnd: [6.4, 2.6, 9.0],
    lookStart: [6.4, 2.35, 2.2],
    lookEnd: [6.4, 2.55, 2.2],
    fovStart: 56,
    fovEnd: 54,
  },
  {
    id: "s3b_agni5_rise_a",
    scene: "target_25k_agni5_reveal",
    startFrame: 840,
    endFrame: 930,
    posStart: [-7.5, 2.2, -4.2],
    posEnd: [5.5, 5.2, -4.8],
    lookStart: [0.0, 4.8, -18.0],
    lookEnd: [0.0, 5.2, -18.0],
    fovStart: 58,
    fovEnd: 55,
    roll: -0.016,
  },
  {
    id: "s3c_agni5_orbit_b",
    scene: "target_25k_agni5_reveal",
    startFrame: 930,
    endFrame: 1020,
    posStart: [5.5, 5.2, -4.8],
    posEnd: [13.0, 7.6, -13.5],
    lookStart: [0.0, 5.2, -18.0],
    lookEnd: [0.0, 5.4, -18.0],
    fovStart: 55,
    fovEnd: 54,
    roll: 0.016,
  },
  {
    id: "s3d_agni5_jets_c",
    scene: "target_25k_agni5_reveal",
    startFrame: 1020,
    endFrame: 1110,
    posStart: [13.0, 7.6, -13.5],
    posEnd: [0.0, 5.8, 1.5],
    lookStart: [0.0, 8.2, -20.0],
    lookEnd: [0.0, 4.8, -18.0],
    fovStart: 62,
    fovEnd: 56,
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
    id: "s4b_orbit_360_a",
    scene: "challenge_join_call",
    startFrame: 1200,
    endFrame: 1270,
    posStart: orbit2Point(1200).pos,
    posEnd: orbit2Point(1270).pos,
    lookStart: orbit2Point(1200).look,
    lookEnd: orbit2Point(1270).look,
    fovStart: orbit2Point(1200).fov,
    fovEnd: orbit2Point(1270).fov,
  },
  {
    id: "s4c_orbit_360_b",
    scene: "challenge_join_call",
    startFrame: 1270,
    endFrame: 1340,
    posStart: orbit2Point(1270).pos,
    posEnd: orbit2Point(1340).pos,
    lookStart: orbit2Point(1270).look,
    lookEnd: orbit2Point(1340).look,
    fovStart: orbit2Point(1270).fov,
    fovEnd: orbit2Point(1340).fov,
  },
  {
    id: "s4d_orbit_360_c",
    scene: "challenge_join_call",
    startFrame: 1340,
    endFrame: 1410,
    posStart: orbit2Point(1340).pos,
    posEnd: orbit2Point(1410).pos,
    lookStart: orbit2Point(1340).look,
    lookEnd: orbit2Point(1410).look,
    fovStart: orbit2Point(1340).fov,
    fovEnd: orbit2Point(1410).fov,
  },
  {
    id: "s4e_dual_join_push",
    scene: "challenge_join_call",
    startFrame: 1410,
    endFrame: 1500,
    posStart: [0.75, 1.62, 15.0],
    posEnd: [1.05, 1.72, 14.0],
    lookStart: [0.95, 1.38, 5.2],
    lookEnd: [1.02, 1.42, 5.1],
    fovStart: 56,
    fovEnd: 54,
  },

  // Scene 5 (1500..1920 | 00:50..01:04)
  {
    id: "s5a_cta_side_to_front",
    scene: "cta_finale_disclaimer",
    startFrame: 1500,
    endFrame: 1590,
    posStart: [-5.8, 2.05, 11.4],
    posEnd: [0.45, 1.75, 12.6],
    lookStart: [0.0, 1.4, 5.4],
    lookEnd: [0.0, 1.4, 5.4],
    fovStart: 54,
    fovEnd: 50,
  },
  {
    id: "s5b_weapons_epic_lineup",
    scene: "cta_finale_disclaimer",
    startFrame: 1590,
    endFrame: 1680,
    posStart: [-0.3, 15.0, 78.0],
    posEnd: [0.3, 18.5, 82.0],
    lookStart: [0.0, 3.0, -9.0],
    lookEnd: [0.0, 3.5, -10.0],
    fovStart: 74,
    fovEnd: 72,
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
    posStart: [-0.5, 6.0, 18.0],
    posEnd: [0.2, 16.0, 56.0],
    lookStart: [0.0, 2.0, -4.0],
    lookEnd: [0.0, 2.5, -12.0],
    fovStart: 58,
    fovEnd: 64,
  },
  {
    id: "s5e_held_pullback_disclaimer",
    scene: "cta_finale_disclaimer",
    startFrame: 1845,
    endFrame: DAY7_INDIA_FRAMES,
    posStart: [0.2, 16.0, 56.0],
    posEnd: [1.0, 18.0, 62.0],
    lookStart: [0.0, 2.5, -12.0],
    lookEnd: [0.0, 2.5, -14.0],
    fovStart: 64,
    fovEnd: 65,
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

/**
 * Damped high-frequency emergency shake strictly clamped to frames 0..90 (0 after frame 90).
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

  let pos: [number, number, number];
  let look: [number, number, number];
  let fov: number;

  if (f >= 150 && f < 360) {
    const o = orbit1Point(f);
    pos = o.pos;
    look = o.look;
    fov = o.fov;
  } else if (f >= 1200 && f < 1410) {
    const o = orbit2Point(f);
    pos = o.pos;
    look = o.look;
    fov = o.fov;
  } else {
    const spanEnd = Math.max(sh.startFrame + 1, sh.endFrame - 1);
    const interp = (a: number, b: number) =>
      interpolate(f, [sh.startFrame, spanEnd], [a, b], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: smoothEase,
      });
    pos = [
      interp(sh.posStart[0], sh.posEnd[0]),
      interp(sh.posStart[1], sh.posEnd[1]),
      interp(sh.posStart[2], sh.posEnd[2]),
    ];
    look = [
      interp(sh.lookStart[0], sh.lookEnd[0]),
      interp(sh.lookStart[1], sh.lookEnd[1]),
      interp(sh.lookStart[2], sh.lookEnd[2]),
    ];
    fov = interp(sh.fovStart, sh.fovEnd);
  }

  let shakeX = 0;
  let shakeY = 0;
  const emergencyShake = getEmergencyShakeOffset(f);
  if (emergencyShake.active) {
    shakeX += emergencyShake.x;
    shakeY += emergencyShake.y;
  }

  const rawProgress = (f - sh.startFrame) / Math.max(1, sh.endFrame - sh.startFrame);

  return {
    shotId: sh.id,
    scene: sh.scene,
    position: [pos[0] + shakeX, pos[1] + shakeY, pos[2]],
    lookAt: [look[0] + shakeX * 0.45, look[1] + shakeY * 0.45, look[2]],
    fov,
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
  const isEmergency = f < 450;
  const isWarmSunset = f >= 510 && f < 690;
  const isAgniBlueGold = f >= 840 && f < 1110;

  if (isAgniBlueGold) {
    return {
      skyTop: "#0F1D3A",
      skyHorizon: "#294D7A",
      sunColor: "#FFD76A",
      sunIntensity: 2.95,
      sunPosition: [-18, 22, 20],
      indiaAmberColor: "#F59E0B",
      indiaAmberIntensity: 2.8,
      rimSteelColor: "#60A5FA",
      rimSteelIntensity: 2.45,
      ambientIntensity: 0.8,
      fogColor: "#1D3557",
      fogNear: 135,
      fogFar: 340,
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
    fogNear: 135,
    fogFar: 340,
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
  { startFrame: 376, endFrame: 472, text: "Ya sirf doosron ko mission poora karte dekhne ka shauk hai?", emphasis: "navy" },

  { startFrame: 482, endFrame: 558, text: "Yaad rakhna, ye koi aam mission nahi hai!", emphasis: "gold" },
  { startFrame: 562, endFrame: 696, text: "Hamare jawanon ki taqat se BrahMos aur S-400 pehle hi unlock ho chuke hain!", emphasis: "navy" },
  { startFrame: 704, endFrame: 794, text: "Lekin abhi jashn manane ka samay nahi hai!", emphasis: "alert" },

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
 * Twin IAF Rafale fighter jets flying >= 6.5m above every flagpole top
 * and >= 8.0m separated in Z from BOTH India flags (z >= -9.5) & Enemy Ridge flags (z = -38).
 */
export function getRafalePose(
  frame: number,
  idx: number
): { visible: boolean; pos: [number, number, number]; lookAt: [number, number, number] } {
  const inScene3D = frame >= 1015 && frame < 1118;
  const inScene5C = frame >= 1675 && frame < 1775;
  if (!inScene3D && !inScene5C) {
    return { visible: false, pos: [0, 22, -25], lookAt: [5, 22, -25] };
  }

  const u = inScene3D
    ? clamp((frame - 1015 - idx * 10) / 92, 0, 1)
    : clamp((frame - 1675 - idx * 10) / 88, 0, 1);
  const uNext = clamp(u + 0.04, 0, 1);

  const baseY = MAX_FLAGPOLE_TOP_Y + 7.2 + idx * 1.4;
  // Mid-corridor Z (-24..-26) strictly >= 14.5m behind India flags (-9.5) & >= 12m in front of Enemy ridge (-38)
  const baseZ = Math.min(MIN_INDIA_FLAG_Z - 14.0, ENEMY_RIDGE_Z + 13.0) - idx * 1.6;

  const calc = (t: number): [number, number, number] => [
    lerp(-7.5, 8.5, t) - idx * 2.4,
    baseY + Math.sin(t * Math.PI) * 1.4,
    baseZ - (1 - t) * 1.5,
  ];
  const p = calc(u);
  const np = calc(uNext);
  return {
    visible: true,
    pos: p,
    lookAt: [2 * p[0] - np[0], 2 * p[1] - np[1], 2 * p[2] - np[2]],
  };
}
