// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") TIMELINE & CAMERA CHOREOGRAPHY
// Exact 51.00s (1530 frames @ 30fps) synced to public/audio/day8_digital_army.mp3.
// 5 Beats:
//   BEAT 1 (  0..270  | 0:00..0:09): Hero cover + 16k+ army -> Frame 90 "5,000 LIKES DONE!" -> Frame 150 Russia Entry
//   BEAT 2 (270..510  | 0:09..0:17): Fast whip-pan to Heavy 3-Nation Enemy Ridge (Pakistan, China, USA)
//   BEAT 3 (510..810  | 0:17..0:27): Tank rolls forward, turret locks, hatch opens -> @asifrider.12 salute
//   BEAT 4 (810..1140 | 0:27..0:38): BrahMos pad -> S-400 shield -> 16,000+ Digital Army high pullback/orbit
//   BEAT 5 (1140..1530| 0:38..0:51): Agni-5 Locked Pad + 25K progress bar -> Dual Hero Ending Pose (1350..1530)

import { Easing, interpolate } from "remotion";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import { DAY8_EXACT_FRAMES } from "./voRms";
import { HERO_POS, HERO_TANK_ENTRY_END, HERO_TANK_ENTRY_START, HERO_TANK_REST_POS } from "./crowdLayout";

export const DAY8_INDIA_WIDTH = 1080;
export const DAY8_INDIA_HEIGHT = 1920;
export const DAY8_INDIA_FPS = 30;
export const DAY8_INDIA_FRAMES = DAY8_EXACT_FRAMES; // 1530 frames (51.00s)

export type Day8BeatId =
  | "beat1_hook_cover"
  | "beat1_likes_pop"
  | "beat1_russia_entry"
  | "beat2_whip_pakistan"
  | "beat2_china"
  | "beat2_usa_wide"
  | "beat3_tank_roll"
  | "beat3_commander_reveal"
  | "beat3_commander_lock"
  | "beat4_brahmos"
  | "beat4_s400"
  | "beat4_army_pullback"
  | "beat5_agni5_locked"
  | "beat5_dual_ending";

export interface Day8Shot {
  id: string;
  beat: Day8BeatId;
  startFrame: number;
  endFrame: number;
  posStart: [number, number, number];
  posEnd: [number, number, number];
  lookStart: [number, number, number];
  lookEnd: [number, number, number];
  fovStart: number;
  fovEnd: number;
  rollStart?: number;
  rollEnd?: number;
  whipEase?: boolean;
  orbitSpec?: {
    center: [number, number, number];
    thetaStart: number;
    thetaEnd: number;
    radiusStart: number;
    radiusEnd: number;
    yStart: number;
    yEnd: number;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothEase = Easing.inOut(Easing.cubic);
const fastOutEase = Easing.out(Easing.cubic);

export const DAY8_SHOTS: readonly Day8Shot[] = [
  // BEAT 1 (0..270)
  {
    id: "s01_hook_cover",
    beat: "beat1_hook_cover",
    startFrame: 0,
    endFrame: 90,
    posStart: [0.0, 1.85, 11.4],
    posEnd: [0.45, 2.02, 12.1],
    lookStart: [HERO_POS.x, 1.48, 4.2],
    lookEnd: [HERO_POS.x, 1.56, 3.6],
    fovStart: 56,
    fovEnd: 58,
  },
  {
    id: "s02_likes_5000_pop",
    beat: "beat1_likes_pop",
    startFrame: 90,
    endFrame: 150,
    posStart: [0.45, 2.02, 12.1],
    posEnd: [1.35, 2.65, 14.8],
    lookStart: [HERO_POS.x, 1.56, 3.6],
    lookEnd: [0.7, 2.15, -0.5],
    fovStart: 58,
    fovEnd: 60,
  },
  {
    id: "s03_russia_ally_entry",
    beat: "beat1_russia_entry",
    startFrame: 150,
    endFrame: 270,
    posStart: [1.2, 2.8, 16.5],
    posEnd: [1.5, 3.8, 20.5],
    lookStart: [0.6, 2.2, -1.5],
    lookEnd: [0.9, 2.5, -3.5],
    fovStart: 62,
    fovEnd: 64,
  },

  // BEAT 2 (270..510): Fast whip-pan to Enemy Ridge (z = -36..-48)
  {
    id: "s04_whip_to_pakistan",
    beat: "beat2_whip_pakistan",
    startFrame: 270,
    endFrame: 350,
    posStart: [-24.0, 7.2, -13.5],
    posEnd: [-16.5, 6.0, -15.5],
    lookStart: [-20.5, 3.2, -41.0],
    lookEnd: [-18.5, 3.2, -41.0],
    fovStart: 60,
    fovEnd: 58,
    rollStart: -0.025,
    rollEnd: -0.008,
    whipEase: true,
  },
  {
    id: "s05_china_center_ridge",
    beat: "beat2_china",
    startFrame: 350,
    endFrame: 420,
    posStart: [-4.2, 6.0, -15.5],
    posEnd: [4.2, 6.2, -15.5],
    lookStart: [-0.5, 3.2, -41.0],
    lookEnd: [0.5, 3.2, -41.0],
    fovStart: 58,
    fovEnd: 58,
  },
  {
    id: "s06_usa_and_3nation_wide",
    beat: "beat2_usa_wide",
    startFrame: 420,
    endFrame: 510,
    posStart: [16.5, 6.2, -15.0],
    posEnd: [0.0, 24.0, 34.0],
    lookStart: [19.0, 3.2, -41.0],
    lookEnd: [0.0, 3.4, -40.5],
    fovStart: 58,
    fovEnd: 70,
  },

  // BEAT 3 (510..810): Tank Rolls Forward + Hatch Opens + @asifrider.12 Salute
  {
    id: "s07_tank_roll_forward",
    beat: "beat3_tank_roll",
    startFrame: 510,
    endFrame: 565,
    posStart: [3.2, 1.55, 10.8],
    posEnd: [1.8, 1.85, 9.8],
    lookStart: [-0.9, 1.9, 2.2],
    lookEnd: [-0.2, 2.45, -0.4],
    fovStart: 60,
    fovEnd: 60,
  },
  {
    id: "s08_commander_hatch_salute",
    beat: "beat3_commander_reveal",
    startFrame: 565,
    endFrame: 690,
    posStart: [1.8, 1.85, 9.8],
    posEnd: [-1.6, 2.25, 10.0],
    lookStart: [-0.2, 2.45, -0.4],
    lookEnd: [-0.2, 2.55, -0.8],
    fovStart: 60,
    fovEnd: 61,
  },
  {
    id: "s09_commander_turret_lock",
    beat: "beat3_commander_lock",
    startFrame: 690,
    endFrame: 810,
    posStart: [-1.6, 2.25, 10.0],
    posEnd: [2.0, 2.8, 10.4],
    lookStart: [-0.2, 2.55, -0.8],
    lookEnd: [-0.15, 2.5, -1.4],
    fovStart: 61,
    fovEnd: 61,
  },

  // BEAT 4 (810..1140): BrahMos Isolation -> S-400 Isolation -> 16,000+ Army Pullback / Orbit
  {
    id: "s10_brahmos_isolated",
    beat: "beat4_brahmos",
    startFrame: 810,
    endFrame: 880,
    posStart: [-23.5, 2.7, 13.5],
    posEnd: [-31.0, 5.4, 14.0],
    lookStart: [-28.0, 2.45, -4.0],
    lookEnd: [-28.0, 2.55, -4.0],
    fovStart: 58,
    fovEnd: 55,
    rollStart: -0.015,
    rollEnd: -0.008,
  },
  {
    id: "s11_s400_isolated",
    beat: "beat4_s400",
    startFrame: 880,
    endFrame: 945,
    posStart: [23.5, 2.8, 14.0],
    posEnd: [31.0, 5.6, 14.5],
    lookStart: [28.0, 2.8, -4.0],
    lookEnd: [28.0, 2.9, -4.0],
    fovStart: 58,
    fovEnd: 55,
    rollStart: 0.015,
    rollEnd: 0.008,
  },
  {
    id: "s12_army_orbit_sweep",
    beat: "beat4_army_pullback",
    startFrame: 945,
    endFrame: 1050,
    posStart: [24.0, 14.0, 38.0],
    posEnd: [-26.0, 22.0, 44.0],
    lookStart: [0.0, 2.6, -5.0],
    lookEnd: [0.0, 2.8, -6.0],
    fovStart: 64,
    fovEnd: 68,
    orbitSpec: {
      center: [0.0, 2.6, -4.0],
      thetaStart: 0.56,
      thetaEnd: -0.62,
      radiusStart: 48.0,
      radiusEnd: 56.0,
      yStart: 14.0,
      yEnd: 22.0,
    },
  },
  {
    id: "s13_army_high_pullback",
    beat: "beat4_army_pullback",
    startFrame: 1050,
    endFrame: 1140,
    posStart: [-26.0, 22.0, 44.0],
    posEnd: [0.0, 33.0, 76.0],
    lookStart: [0.0, 2.8, -6.0],
    lookEnd: [0.0, 2.6, -12.0],
    fovStart: 68,
    fovEnd: 72,
  },

  // BEAT 5 (1140..1530): Agni-5 Locked Pad -> Dual Ending Pose (@indiakifauj + @asifrider.12)
  {
    id: "s14_agni5_locked_zoom",
    beat: "beat5_agni5_locked",
    startFrame: 1140,
    endFrame: 1245,
    posStart: [-5.2, 3.3, -1.8],
    posEnd: [0.0, 5.2, -3.2],
    lookStart: [0.0, 4.3, -18.5],
    lookEnd: [0.0, 4.6, -18.5],
    fovStart: 64,
    fovEnd: 58,
  },
  {
    id: "s15_agni5_locked_crane",
    beat: "beat5_agni5_locked",
    startFrame: 1245,
    endFrame: 1350,
    posStart: [0.0, 5.2, -3.2],
    posEnd: [4.2, 7.6, -1.4],
    lookStart: [0.0, 4.6, -18.5],
    lookEnd: [0.0, 4.8, -18.5],
    fovStart: 58,
    fovEnd: 60,
  },
  {
    id: "s16_dual_ending_cta",
    beat: "beat5_dual_ending",
    startFrame: 1350,
    endFrame: 1440,
    posStart: [-1.1, 1.85, 13.8],
    posEnd: [0.0, 1.92, 13.4],
    lookStart: [0.0, 1.45, 5.0],
    lookEnd: [0.0, 1.48, 4.5],
    fovStart: 55,
    fovEnd: 54,
  },
  {
    id: "s17_dual_ending_jai_hind",
    beat: "beat5_dual_ending",
    startFrame: 1440,
    endFrame: DAY8_INDIA_FRAMES,
    posStart: [0.0, 1.92, 13.4],
    posEnd: [0.75, 2.25, 14.3],
    lookStart: [0.0, 1.48, 4.5],
    lookEnd: [0.0, 1.56, 3.8],
    fovStart: 54,
    fovEnd: 56,
  },
];

export interface Day8CameraState {
  shotId: string;
  beat: Day8BeatId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
}

// Strict clamped shake: zero during Beat 2 threat reveal & character framing so [0.08..0.92] bounds stay clean
export function getCameraShakeOffset(frame: number): { x: number; y: number; active: boolean } {
  // Subtle micro-impact only right at Russia arrival boom (150..185) and Agni-5 lock slam (1140..1165)
  if (frame >= 150 && frame <= 185) {
    const decay = 1 - (frame - 150) / 36;
    const amp = 0.045 * decay;
    return { x: Math.sin(frame * 2.8) * amp, y: Math.cos(frame * 3.4) * amp, active: true };
  }
  if (frame >= 1140 && frame <= 1165) {
    const decay = 1 - (frame - 1140) / 26;
    const amp = 0.04 * decay;
    return { x: Math.sin(frame * 3.1) * amp, y: Math.cos(frame * 3.7) * amp, active: true };
  }
  return { x: 0, y: 0, active: false };
}

export function getDay8Shot(frame: number): Day8Shot {
  const f = clamp(frame, 0, DAY8_INDIA_FRAMES - 1);
  for (const s of DAY8_SHOTS) {
    if (f >= s.startFrame && f < s.endFrame) return s;
  }
  return DAY8_SHOTS[DAY8_SHOTS.length - 1];
}

export function day8Camera(frame: number): Day8CameraState {
  const f = clamp(frame, 0, DAY8_INDIA_FRAMES - 1);
  const sh = getDay8Shot(f);
  const spanEnd = Math.max(sh.startFrame + 1, sh.endFrame - 1);
  const ease = sh.whipEase ? fastOutEase : smoothEase;

  const interp = (a: number, b: number) =>
    interpolate(f, [sh.startFrame, spanEnd], [a, b], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });

  let pos: [number, number, number];
  let look: [number, number, number];

  if (sh.orbitSpec) {
    const theta = interp(sh.orbitSpec.thetaStart, sh.orbitSpec.thetaEnd);
    const r = interp(sh.orbitSpec.radiusStart, sh.orbitSpec.radiusEnd);
    const y = interp(sh.orbitSpec.yStart, sh.orbitSpec.yEnd);
    pos = [
      sh.orbitSpec.center[0] + Math.sin(theta) * r,
      y,
      sh.orbitSpec.center[2] + Math.cos(theta) * r,
    ];
    look = [
      interp(sh.lookStart[0], sh.lookEnd[0]),
      interp(sh.lookStart[1], sh.lookEnd[1]),
      interp(sh.lookStart[2], sh.lookEnd[2]),
    ];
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
  const roll = interp(sh.rollStart ?? 0, sh.rollEnd ?? 0);
  const shake = getCameraShakeOffset(f);

  return {
    shotId: sh.id,
    beat: sh.beat,
    position: [pos[0] + shake.x, pos[1] + shake.y, pos[2]],
    lookAt: look,
    fov,
    roll,
  };
}

// ============================================================================
// BEAT TIMERS & ANIMATION CURVES
// ============================================================================

export function getRussiaEntryProgress(frame: number): {
  visible: boolean;
  flagRise: number; // 0..1 with spring overshoot
  convoySlide: number; // 0..1
  dustPlumeIntensity: number; // 0..1
} {
  if (frame < 150) {
    return { visible: false, flagRise: 0, convoySlide: 0, dustPlumeIntensity: 0 };
  }
  const flagU = clamp((frame - 150) / 36, 0, 1);
  const convoyU = clamp((frame - 150) / 68, 0, 1);
  const dustEnv =
    frame < 150 ? 0 : frame < 210 ? clamp((frame - 150) / 18, 0, 1) : clamp(1 - (frame - 210) / 60, 0, 1);
  return {
    visible: true,
    flagRise: spring2ndOrder(flagU),
    convoySlide: fastOutEase(convoyU),
    dustPlumeIntensity: dustEnv,
  };
}

export function getTankCommanderState(frame: number): {
  posX: number;
  posZ: number;
  rotY: number;
  trackPhase: number;
  turretYaw: number;
  hatchOpen: number; // 0..1 with spring overshoot
  commanderPop: number; // 0..1 with spring overshoot
  dustTrail: number; // 0..1
} {
  if (frame < 510 || frame >= 1350) {
    return {
      posX: HERO_TANK_REST_POS.x,
      posZ: HERO_TANK_REST_POS.z,
      rotY: HERO_TANK_REST_POS.rotationY,
      trackPhase: 0,
      turretYaw: HERO_TANK_REST_POS.turretYaw,
      hatchOpen: 0,
      commanderPop: 0,
      dustTrail: 0,
    };
  }

  // Beat 3 (510..810): Tank rolls forward (510..615), turret locks toward enemy ridge (-Z),
  // hatch opens (555..575), @asifrider.12 pops up & salutes (562..810).
  const rollU = clamp((frame - 510) / 105, 0, 1);
  const rollEased = fastOutEase(rollU);
  const posX = HERO_TANK_ENTRY_START.x + (HERO_TANK_ENTRY_END.x - HERO_TANK_ENTRY_START.x) * rollEased;
  const posZ = HERO_TANK_ENTRY_START.z + (HERO_TANK_ENTRY_END.z - HERO_TANK_ENTRY_START.z) * rollEased;
  const trackPhase = rollEased * 4.5;

  // Hull rotY is -0.44 rad; turretYaw rotates smoothly from +0.28 toward +0.44 (aiming straight at enemy ridge -Z!)
  const turretU = clamp((frame - 525) / 90, 0, 1);
  const turretYaw = 0.16 + smoothEase(turretU) * 0.28;

  const hatchU = clamp((frame - 555) / 20, 0, 1);
  const popU = clamp((frame - 562) / 24, 0, 1);
  const dustTrail =
    frame < 625 ? Math.sin(clamp((frame - 510) / 115, 0, 1) * Math.PI) : 0;

  return {
    posX,
    posZ,
    rotY: HERO_TANK_ENTRY_START.rotationY,
    trackPhase,
    turretYaw,
    hatchOpen: frame >= 555 ? spring2ndOrder(hatchU) : 0,
    commanderPop: frame >= 562 ? spring2ndOrder(popU) : 0,
    dustTrail,
  };
}

export interface Day8LightingState {
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  sunIntensity: number;
  sunColor: string;
  sunPosition: [number, number, number];
  rimSteelColor: string;
  rimSteelIntensity: number;
  exposure: number;
}

export function getDay8Lighting(frame: number): Day8LightingState {
  // Beat 2 (270..510): Menacing overcast steel-red storm sky over 3-Nation Ridge
  if (frame >= 270 && frame < 510) {
    return {
      skyTop: "#1F2633",
      skyHorizon: "#8D524A",
      fogColor: "#4B3A3C",
      fogNear: 75,
      fogFar: 260,
      ambientIntensity: 0.72,
      sunIntensity: 2.35,
      sunColor: "#FFD7BA",
      sunPosition: [-22, 34, -14],
      rimSteelColor: "#EF4444",
      rimSteelIntensity: 2.1,
      exposure: 1.05,
    };
  }
  // Beat 5a (1140..1350): Dramatic high-contrast tactical dusk on Agni-5 Locked Pad
  if (frame >= 1140 && frame < 1350) {
    return {
      skyTop: "#182840",
      skyHorizon: "#7A6A58",
      fogColor: "#4D463E",
      fogNear: 72,
      fogFar: 250,
      ambientIntensity: 0.68,
      sunIntensity: 2.55,
      sunColor: "#FFE6B3",
      sunPosition: [26, 36, 20],
      rimSteelColor: "#F59E0B",
      rimSteelIntensity: 1.85,
      exposure: 1.07,
    };
  }
  // Beats 1, 3, 4, 5b: Crisp Day-2 bright sky & warm desert key light
  return {
    skyTop: "#3B6FA8",
    skyHorizon: "#C4D6E4",
    fogColor: "#B8AD99",
    fogNear: 75,
    fogFar: 290,
    ambientIntensity: 0.78,
    sunIntensity: 2.75,
    sunColor: "#FFF2D6",
    sunPosition: [30, 42, 26],
    rimSteelColor: "#E0F2FE",
    rimSteelIntensity: 1.45,
    exposure: 1.07,
  };
}

export interface Day8SubtitleItem {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "normal" | "alert" | "gold" | "hero";
}

export const DAY8_SUBTITLES: readonly Day8SubtitleItem[] = [
  { startFrame: 0, endFrame: 88, text: "DUSHMANO! AB BHAGNE KA RASTA NAHI BACHA!", emphasis: "alert" },
  { startFrame: 90, endFrame: 150, text: "5,000 LIKES POORE! DEKHO KAUN AAYA HAI!", emphasis: "gold" },
  { startFrame: 150, endFrame: 270, text: "RUSSIA HAMARE SAATH AA CHUKA HAI! 🇮🇳🇷🇺", emphasis: "hero" },
  { startFrame: 270, endFrame: 390, text: "UDHAR PAKISTAN, CHINA AUR USA BHARI FAUJ LEKAR KHADE HAIN!", emphasis: "alert" },
  { startFrame: 390, endFrame: 510, text: "PAR UNKO PATA NAHI — INDIA KABHI AKELA NAHI LADTA!", emphasis: "gold" },
  { startFrame: 510, endFrame: 660, text: "MILO HAMARE NAYE TANK COMMANDER @asifrider.12 SE!", emphasis: "hero" },
  { startFrame: 660, endFrame: 810, text: "SEEDHA DUSHMAN KE CAMP MEIN GHUSKAR JAWAB MILEGA!", emphasis: "alert" },
  { startFrame: 810, endFrame: 945, text: "RUSSIA KA SAATH, BRAHMOS KI SPEED, S-400 KA SHIELD!", emphasis: "gold" },
  { startFrame: 945, endFrame: 1140, text: "16,000+ DIGITAL JAWANON KI FAUJ — HAWA TIGHT HO CHUKI HAI!", emphasis: "hero" },
  { startFrame: 1140, endFrame: 1245, text: "PAR ASLI TABAHI AGNI-5 ABHI LOCK HAI! 🔒", emphasis: "alert" },
  { startFrame: 1245, endFrame: 1350, text: "25,000 JAWAN PE UNLOCK! SIRF ~9,000 AUR CHAHIYE!", emphasis: "gold" },
  { startFrame: 1350, endFrame: 1470, text: "FOLLOW KARO + NAAM COMMENT KARO — AGLA COMMANDER TUM BANO!", emphasis: "hero" },
  { startFrame: 1470, endFrame: DAY8_INDIA_FRAMES, text: "JAI HIND! 🇮🇳", emphasis: "gold" },
];

export function getActiveDay8Subtitle(frame: number): Day8SubtitleItem | null {
  for (const s of DAY8_SUBTITLES) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return null;
}

export function getRafalePose(
  frame: number,
  idx: number
): { visible: boolean; pos: [number, number, number]; lookAt: [number, number, number] } {
  // Dramatic twin Rafale flyby in Beat 4 army pullback (980..1130)
  if (frame < 980 || frame >= 1135) {
    return { visible: false, pos: [0, 30, 0], lookAt: [0, 30, -20] };
  }
  const u = clamp((frame - 980) / 155, 0, 1);
  const offset = idx === 0 ? -5.5 : 5.5;
  const pz = 42 - u * 96;
  const py = 20 + Math.sin(u * Math.PI) * 3.5;
  return {
    visible: true,
    pos: [offset, py, pz],
    lookAt: [offset * 0.7, py + 0.5, pz - 16],
  };
}
