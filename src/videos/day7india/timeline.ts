// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") 39.00s TIMELINE & CAMERA CHOREOGRAPHY
// Exact 39.00s (1170 frames @ 30fps) synced to public/audio/day7_digital_army.mp3.
// - Smooth continuous interpolate() + Easing.inOut(Easing.cubic) motion in every shot.
// - NEVER repeats the same static front-center angle back-to-back.
// - Emergency shake strictly clamped to frames 0..85; frames 86..1170 = { x: 0, y: 0, z: 0 }.
// - Hero (@indiakifauj) cleanly centered in every character-focused shot.

import { Easing, interpolate } from "remotion";
import { DAY7_EXACT_FRAMES } from "./voRms";
import { ENEMY_RIDGE_Z, HERO_POS, MAX_FLAGPOLE_TOP_Y, MIN_INDIA_FLAG_Z } from "./crowdLayout";

export const DAY7_INDIA_WIDTH = 1080;
export const DAY7_INDIA_HEIGHT = 1920;
export const DAY7_INDIA_FPS = 30;
export const DAY7_INDIA_FRAMES = DAY7_EXACT_FRAMES; // 1170 frames (39.00s)

export type Day7SceneId =
  | "emergency_hook"
  | "camp_sweep"
  | "enemy_ridge_3v1"
  | "hero_digital_world"
  | "brahmos_pad"
  | "s400_pad"
  | "target_25k_board"
  | "agni5_crane"
  | "cta_dual_tracking"
  | "finale_pullback";

export interface Day7SceneRange {
  id: Day7SceneId;
  label: string;
  startFrame: number;
  endFrame: number;
}

export const DAY7_SCENES: readonly Day7SceneRange[] = [
  { id: "emergency_hook", label: "0-90: EMERGENCY!", startFrame: 0, endFrame: 90 },
  { id: "camp_sweep", label: "90-240: MISSION SHURU!", startFrame: 90, endFrame: 240 },
  { id: "enemy_ridge_3v1", label: "240-390: 1 JAN: 3 VS 1 ATTACK", startFrame: 240, endFrame: 390 },
  { id: "hero_digital_world", label: "390-510: HAR FOLLOWER = EK SOLDIER", startFrame: 390, endFrame: 510 },
  { id: "brahmos_pad", label: "510-600: BRAHMOS: UNLOCKED", startFrame: 510, endFrame: 600 },
  { id: "s400_pad", label: "600-690: S-400: UNLOCKED", startFrame: 600, endFrame: 690 },
  { id: "target_25k_board", label: "690-810: TARGET: 25,000 JAWAN", startFrame: 690, endFrame: 810 },
  { id: "agni5_crane", label: "810-900: 25K = AGNI-5 UNLOCK", startFrame: 810, endFrame: 900 },
  { id: "cta_dual_tracking", label: "900-1050: FOLLOW + COMMENT + TAG", startFrame: 900, endFrame: 1050 },
  { id: "finale_pullback", label: "1050-1170: JAI HIND! JAI BHARAT!", startFrame: 1050, endFrame: DAY7_INDIA_FRAMES },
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
  orbitHero?: {
    thetaStart: number;
    thetaEnd: number;
    radiusStart: number;
    radiusEnd: number;
    yStart: number;
    yEnd: number;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothEase = Easing.inOut(Easing.cubic);

export const DAY7_SHOTS: readonly Day7CameraShot[] = [
  // 0..90: "EMERGENCY! EMERGENCY!" — Hero centered + huge Tiranga (NO enemy flags), shake 0..85 only
  {
    id: "s01_emergency_hero",
    scene: "emergency_hook",
    startFrame: 0,
    endFrame: 90,
    posStart: [0.55, 2.0, 22.8],
    posEnd: [-0.35, 2.25, 21.2],
    lookStart: [0.0, 2.35, 2.0],
    lookEnd: [0.0, 2.4, 2.0],
    fovStart: 60,
    fovEnd: 58,
  },

  // 90..240: "Sabhi jawan apni position sambhal lo! Digital Army ka sabse bada mission shuru ho chuka hai!"
  // Wide left-to-right sweeping drone arc across Indian camp
  {
    id: "s02a_camp_sweep_l2c",
    scene: "camp_sweep",
    startFrame: 90,
    endFrame: 165,
    posStart: [-5.2, 13.8, 34.5],
    posEnd: [0.0, 11.8, 36.2],
    lookStart: [-0.6, 1.8, 0.5],
    lookEnd: [0.0, 1.8, 0.5],
    fovStart: 62,
    fovEnd: 60,
    roll: -0.014,
  },
  {
    id: "s02b_camp_sweep_c2r",
    scene: "camp_sweep",
    startFrame: 165,
    endFrame: 240,
    posStart: [0.0, 11.8, 36.2],
    posEnd: [5.2, 10.6, 34.2],
    lookStart: [0.0, 1.8, 0.5],
    lookEnd: [0.6, 1.8, 0.5],
    fovStart: 60,
    fovEnd: 62,
    roll: 0.014,
  },

  // 240..390: "1 tarikh ko Pakistan, China aur America milkar India pe missile attack karne wale hain..."
  // Dramatic sweeping pan across the 3-nation ridge (z = -36m): Pakistan (-18), China (0), USA (+18)
  {
    id: "s03a_ridge_pakistan",
    scene: "enemy_ridge_3v1",
    startFrame: 240,
    endFrame: 290,
    posStart: [-20.5, 4.6, -10.0],
    posEnd: [-16.0, 5.4, -10.5],
    lookStart: [-17.5, 2.8, -36.0],
    lookEnd: [-17.5, 2.9, -36.0],
    fovStart: 58,
    fovEnd: 56,
    roll: -0.012,
  },
  {
    id: "s03b_ridge_china",
    scene: "enemy_ridge_3v1",
    startFrame: 290,
    endFrame: 340,
    posStart: [-2.4, 5.0, -10.0],
    posEnd: [2.8, 5.4, -10.0],
    lookStart: [0.5, 2.8, -36.0],
    lookEnd: [0.5, 2.9, -36.0],
    fovStart: 56,
    fovEnd: 58,
  },
  {
    id: "s03c_ridge_usa",
    scene: "enemy_ridge_3v1",
    startFrame: 340,
    endFrame: 390,
    posStart: [15.5, 5.2, -10.0],
    posEnd: [20.5, 5.8, -9.5],
    lookStart: [18.5, 2.8, -36.0],
    lookEnd: [18.5, 2.9, -36.0],
    fovStart: 58,
    fovEnd: 56,
    roll: 0.012,
  },

  // 390..510: "Yeh jung mere digital world mein hogi. Yahan har follower ek soldier hai."
  // Smooth 3/4 orbit around Hero @indiakifauj centered with crisp white-black @username flanking squads
  {
    id: "s04a_hero_orbit_left",
    scene: "hero_digital_world",
    startFrame: 390,
    endFrame: 450,
    posStart: [-7.6, 2.6, 21.0],
    posEnd: [0.0, 2.3, 21.6],
    lookStart: [HERO_POS.x, 1.45, HERO_POS.z],
    lookEnd: [HERO_POS.x, 1.45, HERO_POS.z],
    fovStart: 58,
    fovEnd: 56,
    orbitHero: {
      thetaStart: -0.48,
      thetaEnd: 0.0,
      radiusStart: 16.5,
      radiusEnd: 15.2,
      yStart: 2.6,
      yEnd: 2.3,
    },
  },
  {
    id: "s04b_hero_orbit_right",
    scene: "hero_digital_world",
    startFrame: 450,
    endFrame: 510,
    posStart: [0.0, 2.3, 21.6],
    posEnd: [7.5, 2.8, 20.8],
    lookStart: [HERO_POS.x, 1.45, HERO_POS.z],
    lookEnd: [HERO_POS.x, 1.45, HERO_POS.z],
    fovStart: 56,
    fovEnd: 58,
    orbitHero: {
      thetaStart: 0.0,
      thetaEnd: 0.48,
      radiusStart: 15.2,
      radiusEnd: 16.2,
      yStart: 2.3,
      yEnd: 2.8,
    },
  },

  // 510..600: "Aapke follow se BrahMos..." — Isolated left-wing BrahMos Pad (-26, -4) low-angle crane sweep
  {
    id: "s05_brahmos_pad",
    scene: "brahmos_pad",
    startFrame: 510,
    endFrame: 600,
    posStart: [-22.0, 2.5, 14.5],
    posEnd: [-29.0, 5.8, 15.0],
    lookStart: [-26.0, 2.35, -4.0],
    lookEnd: [-26.0, 2.55, -4.0],
    fovStart: 58,
    fovEnd: 55,
    roll: -0.018,
  },

  // 600..690: "...aur S-400 pehle hi unlock ho chuke hain!" — Isolated right-wing S-400 Pad (+26, -4) side-track
  {
    id: "s06_s400_pad",
    scene: "s400_pad",
    startFrame: 600,
    endFrame: 690,
    posStart: [22.0, 2.8, 15.0],
    posEnd: [29.5, 5.8, 15.5],
    lookStart: [26.0, 2.8, -4.0],
    lookEnd: [26.0, 3.0, -4.0],
    fovStart: 58,
    fovEnd: 56,
    roll: 0.018,
  },

  // 690..810: "Ab target hai 25,000 Digital Jawan." — Uncropped pullback framing glowing Milestone Board
  {
    id: "s07a_target_25k_board",
    scene: "target_25k_board",
    startFrame: 690,
    endFrame: 750,
    posStart: [3.6, 2.6, 7.6],
    posEnd: [4.8, 3.1, 10.6],
    lookStart: [4.8, 2.3, -3.8],
    lookEnd: [4.8, 2.3, -3.8],
    fovStart: 58,
    fovEnd: 56,
  },
  {
    id: "s07b_target_25k_pullback",
    scene: "target_25k_board",
    startFrame: 750,
    endFrame: 810,
    posStart: [4.8, 3.1, 10.6],
    posEnd: [6.2, 4.2, 14.5],
    lookStart: [4.8, 2.3, -3.8],
    lookEnd: [4.6, 2.3, -3.8],
    fovStart: 56,
    fovEnd: 58,
  },

  // 810..900: "Jaise hi aankda paar hoga — Agni-5 unlock!" — Dramatic bottom-to-top rising crane reveal of Agni-5
  {
    id: "s08_agni5_crane_reveal",
    scene: "agni5_crane",
    startFrame: 810,
    endFrame: 900,
    posStart: [-3.2, 1.8, 5.2],
    posEnd: [2.4, 9.0, 7.2],
    lookStart: [0.0, 3.8, -18.0],
    lookEnd: [0.0, 5.2, -18.0],
    fovStart: 64,
    fovEnd: 60,
    roll: -0.015,
  },

  // 900..1050: "Toh sirf dekhte mat raho. Abhi Follow karo, apna naam comment karo... Dost ko bhi tag karo!"
  // Dual tracking shot: Hero centered + Golden Jasoos + Arjun Tank + drifting dust
  {
    id: "s09a_cta_dual_left",
    scene: "cta_dual_tracking",
    startFrame: 900,
    endFrame: 975,
    posStart: [-3.4, 2.1, 22.0],
    posEnd: [0.0, 2.35, 21.0],
    lookStart: [HERO_POS.x, 1.65, 4.8],
    lookEnd: [HERO_POS.x, 1.65, 4.8],
    fovStart: 60,
    fovEnd: 58,
  },
  {
    id: "s09b_cta_dual_right",
    scene: "cta_dual_tracking",
    startFrame: 975,
    endFrame: 1050,
    posStart: [0.0, 2.35, 21.0],
    posEnd: [3.2, 2.55, 20.0],
    lookStart: [HERO_POS.x, 1.65, 4.8],
    lookEnd: [HERO_POS.x, 1.65, 4.8],
    fovStart: 58,
    fovEnd: 56,
  },

  // 1050..1170: "Peeche hatna mana hai! Jai Hind! Jai Bharat!"
  // Hero salute + Tiranga + Rafales -> Epic high-angle pullback showing BrahMos, S-400 & Agni-5
  {
    id: "s10a_hero_salute_jets",
    scene: "finale_pullback",
    startFrame: 1050,
    endFrame: 1110,
    posStart: [-1.8, 2.3, 21.8],
    posEnd: [0.0, 4.6, 25.5],
    lookStart: [0.0, 3.8, -1.0],
    lookEnd: [0.0, 3.8, -1.0],
    fovStart: 64,
    fovEnd: 66,
  },
  {
    id: "s10b_finale_pullback",
    scene: "finale_pullback",
    startFrame: 1110,
    endFrame: DAY7_INDIA_FRAMES,
    posStart: [0.0, 28.0, 88.0],
    posEnd: [0.0, 32.0, 96.0],
    lookStart: [0.0, 3.2, -6.0],
    lookEnd: [0.0, 3.2, -6.0],
    fovStart: 74,
    fovEnd: 72,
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
 * Damped emergency shake strictly clamped to frames 0..85.
 * Frames 86..1170 MUST return { x: 0, y: 0, z: 0, active: false }.
 */
export function getEmergencyShakeOffset(frame: number): {
  x: number;
  y: number;
  z: number;
  active: boolean;
} {
  if (frame < 0 || frame > 85) {
    return { x: 0, y: 0, z: 0, active: false };
  }
  const decay = frame <= 70 ? 1.0 : Math.max(0, 1 - (frame - 70) / 16);
  const amp = 0.085 * decay;
  return {
    x: Math.sin(frame * 2.85) * amp,
    y: Math.cos(frame * 3.65) * amp * 0.85,
    z: Math.sin(frame * 2.35) * amp * 0.5,
    active: amp > 0.0005,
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

  let pos: [number, number, number];
  let look: [number, number, number];

  if (sh.orbitHero) {
    const theta = interp(sh.orbitHero.thetaStart, sh.orbitHero.thetaEnd);
    const r = interp(sh.orbitHero.radiusStart, sh.orbitHero.radiusEnd);
    const y = interp(sh.orbitHero.yStart, sh.orbitHero.yEnd);
    pos = [
      HERO_POS.x + Math.sin(theta) * r,
      y,
      HERO_POS.z + Math.cos(theta) * r,
    ];
    look = [HERO_POS.x, 1.45, HERO_POS.z];
  } else {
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
  }

  const fov = interp(sh.fovStart, sh.fovEnd);
  const shake = getEmergencyShakeOffset(f);
  const rawProgress = (f - sh.startFrame) / Math.max(1, sh.endFrame - sh.startFrame);

  return {
    shotId: sh.id,
    scene: sh.scene,
    position: [
      pos[0] + shake.x,
      pos[1] + shake.y,
      pos[2] + shake.z,
    ],
    lookAt: [
      look[0] + shake.x * 0.4,
      look[1] + shake.y * 0.4,
      look[2],
    ],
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
  const isEmergency = f < 90;
  const isEnemyRidge = f >= 240 && f < 390;
  const isAgniBlueGold = f >= 810 && f < 900;

  if (isAgniBlueGold) {
    return {
      skyTop: "#273A54",
      skyHorizon: "#B59A72",
      sunColor: "#FFE49E",
      sunIntensity: 2.35,
      sunPosition: [-18, 28, 24],
      indiaAmberColor: "#F59E0B",
      indiaAmberIntensity: 2.2,
      rimSteelColor: "#60A5FA",
      rimSteelIntensity: 1.75,
      ambientIntensity: 0.92,
      fogColor: "#9A876A",
      fogNear: 95,
      fogFar: 260,
    };
  }

  return {
    skyTop: isEmergency ? "#4A5A6D" : isEnemyRidge ? "#4B4440" : "#556A7D",
    skyHorizon: isEmergency ? "#D89A74" : isEnemyRidge ? "#B88565" : "#DEC092",
    sunColor: isEnemyRidge ? "#FFCF99" : "#FFE7BA",
    sunIntensity: isEnemyRidge ? 2.0 : 2.15,
    sunPosition: [22, 34, 24],
    indiaAmberColor: "#FFB74D",
    indiaAmberIntensity: 1.4,
    rimSteelColor: isEnemyRidge ? "#EF4444" : "#FFB74D",
    rimSteelIntensity: isEnemyRidge ? 1.25 : 0.85,
    ambientIntensity: 0.96,
    fogColor: isEnemyRidge ? "#B48F73" : "#C9B491",
    fogNear: 95,
    fogFar: 270,
  };
}

export interface Day7SubtitleCue {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "alert" | "gold" | "navy" | "hero";
}

export const DAY7_SUBTITLES: readonly Day7SubtitleCue[] = [
  { startFrame: 0, endFrame: 60, text: "EMERGENCY! EMERGENCY!", emphasis: "alert" },
  { startFrame: 66, endFrame: 138, text: "Sabhi jawan apni position sambhal lo!", emphasis: "gold" },
  { startFrame: 142, endFrame: 235, text: "Hamari Digital Army ka sabse bada mission shuru ho chuka hai!", emphasis: "navy" },

  { startFrame: 240, endFrame: 394, text: "1 tarikh ko Pakistan, China aur America India pe attack karne wale hain!", emphasis: "alert" },
  { startFrame: 400, endFrame: 528, text: "Yeh jung mere digital world mein hogi — har follower ek soldier hai!", emphasis: "gold" },

  { startFrame: 534, endFrame: 656, text: "Aapke follow se BrahMos aur S-400 pehle hi unlock ho chuke hain!", emphasis: "navy" },
  { startFrame: 662, endFrame: 750, text: "Ab target hai 25,000 Digital Jawan!", emphasis: "gold" },
  { startFrame: 754, endFrame: 846, text: "Jaise hi aankda paar hoga — Agni-5 unlock!", emphasis: "gold" },

  { startFrame: 852, endFrame: 960, text: "Abhi Follow karo aur apna naam comment karo!", emphasis: "alert" },
  { startFrame: 964, endFrame: 1076, text: "India ki taraf se khade ho jao — dost ko bhi tag karo!", emphasis: "gold" },

  { startFrame: 1082, endFrame: 1126, text: "Peeche hatna mana hai!", emphasis: "alert" },
  { startFrame: 1128, endFrame: 1169, text: "JAI HIND! JAI BHARAT!", emphasis: "hero" },
];

export function getActiveDay7Subtitle(frame: number): Day7SubtitleCue | null {
  for (const cue of DAY7_SUBTITLES) {
    if (frame >= cue.startFrame && frame <= cue.endFrame) return cue;
  }
  return null;
}

/**
 * Twin IAF Rafale fighter jets flying >= 6.5m above every flagpole top
 * and >= 8.0m separated in Z from BOTH India flags & Enemy Ridge flags.
 */
export function getRafalePose(
  frame: number,
  idx: number
): { visible: boolean; pos: [number, number, number]; lookAt: [number, number, number] } {
  if (frame < 1050 || frame >= DAY7_INDIA_FRAMES) {
    return { visible: false, pos: [0, 18, -24], lookAt: [5, 18, -24] };
  }

  const u = clamp((frame - 1050 - idx * 6) / 108, 0, 1);
  const uNext = clamp(u + 0.04, 0, 1);

  const baseY = MAX_FLAGPOLE_TOP_Y + 7.4 + idx * 1.4;
  // Mid-corridor Z strictly >= 14m behind India flags & >= 12m in front of Enemy ridge
  const baseZ = Math.min(MIN_INDIA_FLAG_Z - 14.0, ENEMY_RIDGE_Z + 12.5) - idx * 1.6;

  const calc = (t: number): [number, number, number] => [
    lerp(-8.0, 8.5, t) - idx * 2.4,
    baseY + Math.sin(t * Math.PI) * 1.2,
    baseZ - (1 - t) * 1.4,
  ];
  const p = calc(u);
  const np = calc(uNext);
  return {
    visible: true,
    pos: p,
    lookAt: [2 * p[0] - np[0], 2 * p[1] - np[1], 2 * p[2] - np[2]],
  };
}
