// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") ZERO-LAG VOICEOVER TIMELINE
// Exact 51.00s (1530 frames @ 30fps) locked 6-12 frames AHEAD of every spoken phrase in day8_digital_army.mp3:
//   0..96     : Cover Hook ("Dushmano! Ab bhagne ka rasta nahi bacha!")
//   96..198   : 5,000 Likes Done pop ("Tumne 5,000 likes poore kiye aur dekho...")
//   198..294  : Russia Ally Entry -> flag & convoy in place BEFORE "Russia" (f=235)
//   294..498  : Fast whip-pan to 3-Nation Enemy Ridge BEFORE "Pakistan" (f=303) -> China -> USA -> Wide
//   498..812  : Arjun Tank roll -> Hatch open & @asifrider.12 raised salute BEFORE "Tank Commander" (f=567)
//   812..842  : Russia Ally convoy ("Russia ka saath")
//   842..878  : Isolated BrahMos pad BEFORE "BrahMos" (f=849)
//   878..920  : Isolated S-400 shield BEFORE "S-400" (f=886)
//   920..1105 : 16,000+ Army Pullback & 16,000+ JOINED BEFORE "16,000" (f=926)
//   1105..1376: Locked Agni-5 inside India (z=+19.5) BEFORE "Agni-5" (f=1113)
//   1376..1530: Dual Hero Ending CTA BEFORE "Abhi follow karo" (f=1384) -> "Jai Hind!" (f=1490)

import { Easing, interpolate } from "remotion";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import { DAY8_EXACT_FRAMES } from "./voRms";
import {
  AGNI5_POS,
  HERO_POS,
  HERO_TANK_ENTRY_END,
  HERO_TANK_ENTRY_START,
  HERO_TANK_REST_POS,
} from "./crowdLayout";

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
  | "beat2_usa"
  | "beat2_wide_3nation"
  | "beat3_tank_roll"
  | "beat3_commander_reveal"
  | "beat3_commander_lock"
  | "beat4_russia_ally"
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
  // BEAT 1 (0..294)
  {
    id: "s01_hook_cover",
    beat: "beat1_hook_cover",
    startFrame: 0,
    endFrame: 96,
    posStart: [0.0, 1.85, 11.4],
    posEnd: [0.45, 2.0, 12.1],
    lookStart: [HERO_POS.x, 1.48, 4.2],
    lookEnd: [HERO_POS.x, 1.56, 3.6],
    fovStart: 56,
    fovEnd: 58,
  },
  {
    id: "s02_likes_5000_pop",
    beat: "beat1_likes_pop",
    startFrame: 96,
    endFrame: 198,
    posStart: [0.45, 2.0, 12.1],
    posEnd: [1.5, 3.3, 15.2],
    lookStart: [HERO_POS.x, 1.56, 3.6],
    lookEnd: [0.8, 2.3, -6.0],
    fovStart: 58,
    fovEnd: 68,
  },
  {
    id: "s03_russia_ally_entry",
    beat: "beat1_russia_entry",
    startFrame: 198,
    endFrame: 294,
    posStart: [1.5, 3.3, 15.2],
    posEnd: [0.6, 3.9, 16.4],
    lookStart: [0.8, 2.3, -6.0],
    lookEnd: [0.4, 2.6, -12.0],
    fovStart: 68,
    fovEnd: 70,
  },

  // BEAT 2 (294..498): Crisp whip-pan BEFORE "Pakistan" (f=303) across flat elevated ridge z = -48..-60
  {
    id: "s04_whip_to_pakistan",
    beat: "beat2_whip_pakistan",
    startFrame: 294,
    endFrame: 332,
    posStart: [-23.0, 8.6, -24.0],
    posEnd: [-17.5, 8.0, -27.5],
    lookStart: [-19.0, 4.4, -53.5],
    lookEnd: [-19.0, 4.4, -53.5],
    fovStart: 60,
    fovEnd: 58,
    rollStart: -0.02,
    rollEnd: -0.006,
    whipEase: true,
  },
  {
    id: "s05_china_center_ridge",
    beat: "beat2_china",
    startFrame: 332,
    endFrame: 354,
    posStart: [-4.5, 8.0, -27.5],
    posEnd: [3.5, 8.0, -27.5],
    lookStart: [0.0, 4.4, -53.5],
    lookEnd: [0.0, 4.4, -53.5],
    fovStart: 58,
    fovEnd: 58,
    whipEase: true,
  },
  {
    id: "s06_usa_right_ridge",
    beat: "beat2_usa",
    startFrame: 354,
    endFrame: 382,
    posStart: [16.5, 8.0, -27.5],
    posEnd: [20.5, 8.4, -27.0],
    lookStart: [19.0, 4.4, -53.5],
    lookEnd: [19.0, 4.4, -53.5],
    fovStart: 58,
    fovEnd: 58,
    whipEase: true,
  },
  {
    id: "s07_3nation_wide",
    beat: "beat2_wide_3nation",
    startFrame: 382,
    endFrame: 498,
    posStart: [18.0, 11.5, -18.0],
    posEnd: [0.0, 26.0, 26.0],
    lookStart: [6.0, 4.4, -52.5],
    lookEnd: [0.0, 4.4, -52.5],
    fovStart: 62,
    fovEnd: 70,
    whipEase: true,
  },

  // BEAT 3 (498..812): Raised camera pitch showing ground, horizon, mountains & 16k+ army behind tank & @asifrider.12
  {
    id: "s08_tank_roll_forward",
    beat: "beat3_tank_roll",
    startFrame: 498,
    endFrame: 552,
    posStart: [2.0, 3.65, 12.6],
    posEnd: [1.0, 3.65, 12.2],
    lookStart: [-0.8, 2.15, -2.5],
    lookEnd: [0.0, 2.25, -5.5],
    fovStart: 66,
    fovEnd: 68,
  },
  {
    id: "s09_commander_hatch_salute",
    beat: "beat3_commander_reveal",
    startFrame: 552,
    endFrame: 675,
    posStart: [1.0, 3.65, 12.2],
    posEnd: [-0.6, 3.75, 12.4],
    lookStart: [0.0, 2.25, -5.5],
    lookEnd: [0.0, 2.35, -5.5],
    fovStart: 68,
    fovEnd: 68,
  },
  {
    id: "s10_commander_turret_lock",
    beat: "beat3_commander_lock",
    startFrame: 675,
    endFrame: 812,
    posStart: [-0.6, 3.75, 12.4],
    posEnd: [1.0, 3.85, 12.6],
    lookStart: [0.0, 2.35, -5.5],
    lookEnd: [0.0, 2.35, -6.5],
    fovStart: 68,
    fovEnd: 68,
  },

  // BEAT 4 (812..1105): Russia Ally -> BrahMos -> S-400 -> 16,000+ Army Pullback
  {
    id: "s11_russia_ally_flank",
    beat: "beat4_russia_ally",
    startFrame: 812,
    endFrame: 842,
    posStart: [10.0, 4.2, 8.8],
    posEnd: [12.4, 4.8, 7.6],
    lookStart: [12.0, 2.6, -4.5],
    lookEnd: [12.0, 2.6, -4.5],
    fovStart: 60,
    fovEnd: 58,
    whipEase: true,
  },
  {
    id: "s12_brahmos_isolated",
    beat: "beat4_brahmos",
    startFrame: 842,
    endFrame: 878,
    posStart: [-24.0, 3.0, 13.0],
    posEnd: [-30.5, 5.2, 13.5],
    lookStart: [-28.0, 2.5, -4.0],
    lookEnd: [-28.0, 2.55, -4.0],
    fovStart: 58,
    fovEnd: 55,
    whipEase: true,
  },
  {
    id: "s13_s400_isolated",
    beat: "beat4_s400",
    startFrame: 878,
    endFrame: 920,
    posStart: [24.0, 3.0, 13.5],
    posEnd: [30.5, 5.4, 14.0],
    lookStart: [28.0, 2.8, -4.0],
    lookEnd: [28.0, 2.9, -4.0],
    fovStart: 58,
    fovEnd: 55,
    whipEase: true,
  },
  {
    id: "s14_army_orbit_sweep",
    beat: "beat4_army_pullback",
    startFrame: 920,
    endFrame: 1015,
    posStart: [24.0, 15.0, 38.0],
    posEnd: [-24.0, 22.0, 46.0],
    lookStart: [0.0, 2.6, -6.0],
    lookEnd: [0.0, 2.8, -8.0],
    fovStart: 65,
    fovEnd: 69,
    orbitSpec: {
      center: [0.0, 2.6, -6.0],
      thetaStart: 0.56,
      thetaEnd: -0.62,
      radiusStart: 48.0,
      radiusEnd: 56.0,
      yStart: 15.0,
      yEnd: 22.0,
    },
  },
  {
    id: "s15_army_high_pullback",
    beat: "beat4_army_pullback",
    startFrame: 1015,
    endFrame: 1105,
    posStart: [-24.0, 22.0, 46.0],
    posEnd: [0.0, 34.0, 78.0],
    lookStart: [0.0, 2.8, -8.0],
    lookEnd: [0.0, 2.6, -14.0],
    fovStart: 69,
    fovEnd: 72,
  },

  // BEAT 5 (1105..1530): Agni-5 Locked Pad INSIDE India (0, +19.5) -> Dual Hero Ending Pose
  {
    id: "s16_agni5_locked_zoom",
    beat: "beat5_agni5_locked",
    startFrame: 1105,
    endFrame: 1240,
    posStart: [-4.5, 3.6, AGNI5_POS.z + 16.5],
    posEnd: [0.0, 5.4, AGNI5_POS.z + 15.3],
    lookStart: [0.0, 4.5, AGNI5_POS.z],
    lookEnd: [0.0, 4.6, AGNI5_POS.z],
    fovStart: 62,
    fovEnd: 58,
    whipEase: true,
  },
  {
    id: "s17_agni5_locked_crane",
    beat: "beat5_agni5_locked",
    startFrame: 1240,
    endFrame: 1376,
    posStart: [0.0, 5.4, AGNI5_POS.z + 15.3],
    posEnd: [4.2, 7.6, AGNI5_POS.z + 16.8],
    lookStart: [0.0, 4.6, AGNI5_POS.z],
    lookEnd: [0.0, 4.7, AGNI5_POS.z],
    fovStart: 58,
    fovEnd: 60,
  },
  {
    id: "s18_dual_ending_cta",
    beat: "beat5_dual_ending",
    startFrame: 1376,
    endFrame: 1460,
    posStart: [-1.0, 1.85, 13.8],
    posEnd: [0.0, 1.92, 13.4],
    lookStart: [0.0, 1.48, 4.5],
    lookEnd: [0.0, 1.5, 4.0],
    fovStart: 55,
    fovEnd: 54,
    whipEase: true,
  },
  {
    id: "s19_dual_ending_jai_hind",
    beat: "beat5_dual_ending",
    startFrame: 1460,
    endFrame: DAY8_INDIA_FRAMES,
    posStart: [0.0, 1.92, 13.4],
    posEnd: [0.75, 2.25, 14.3],
    lookStart: [0.0, 1.5, 4.0],
    lookEnd: [0.0, 1.56, 3.6],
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

export function getCameraShakeOffset(frame: number): { x: number; y: number; active: boolean } {
  if (frame >= 198 && frame <= 230) {
    const decay = 1 - (frame - 198) / 33;
    const amp = 0.04 * decay;
    return { x: Math.sin(frame * 2.8) * amp, y: Math.cos(frame * 3.4) * amp, active: true };
  }
  if (frame >= 1105 && frame <= 1130) {
    const decay = 1 - (frame - 1105) / 26;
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
// ZERO-LAG ANIMATION CURVES (ARRIVE BEFORE SPOKEN WORD)
// ============================================================================

export function getRussiaEntryProgress(frame: number): {
  visible: boolean;
  flagRise: number; // settles completely by f=226 (before "Russia" at f=235)
  convoySlide: number;
  dustPlumeIntensity: number;
} {
  if (frame < 198) {
    return { visible: false, flagRise: 0, convoySlide: 0, dustPlumeIntensity: 0 };
  }
  const flagU = clamp((frame - 198) / 28, 0, 1);
  const convoyU = clamp((frame - 198) / 42, 0, 1);
  const dustEnv =
    frame < 222 ? clamp((frame - 198) / 14, 0, 1) : clamp(1 - (frame - 222) / 68, 0, 1);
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
  hatchOpen: number;
  commanderPop: number;
  dustTrail: number;
} {
  if (frame < 498 || frame >= 1376) {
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

  // Tank rolls forward (498..568), hatch pops open (546..560),
  // @asifrider.12 stands tall in full salute by f=566 (right BEFORE "Tank Commander" at f=567!)
  const rollU = clamp((frame - 498) / 70, 0, 1);
  const rollEased = fastOutEase(rollU);
  const posX = HERO_TANK_ENTRY_START.x + (HERO_TANK_ENTRY_END.x - HERO_TANK_ENTRY_START.x) * rollEased;
  const posZ = HERO_TANK_ENTRY_START.z + (HERO_TANK_ENTRY_END.z - HERO_TANK_ENTRY_START.z) * rollEased;
  const trackPhase = rollEased * 4.5;

  const turretU = clamp((frame - 505) / 65, 0, 1);
  const turretYaw = 0.16 + smoothEase(turretU) * 0.28;

  const hatchU = clamp((frame - 546) / 14, 0, 1);
  const popU = clamp((frame - 552) / 14, 0, 1);
  const dustTrail =
    frame < 582 ? Math.sin(clamp((frame - 498) / 84, 0, 1) * Math.PI) : 0;

  return {
    posX,
    posZ,
    rotY: HERO_TANK_ENTRY_START.rotationY,
    trackPhase,
    turretYaw,
    hatchOpen: frame >= 546 ? spring2ndOrder(hatchU) : 0,
    commanderPop: frame >= 552 ? spring2ndOrder(popU) : 0,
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
  // Beat 2 (294..498): Menacing overcast steel-red storm sky over 3-Nation Ridge
  if (frame >= 294 && frame < 498) {
    return {
      skyTop: "#1F2633",
      skyHorizon: "#8D524A",
      fogColor: "#4B3A3C",
      fogNear: 85,
      fogFar: 280,
      ambientIntensity: 0.72,
      sunIntensity: 2.35,
      sunColor: "#FFD7BA",
      sunPosition: [-22, 34, -22],
      rimSteelColor: "#EF4444",
      rimSteelIntensity: 2.1,
      exposure: 1.05,
    };
  }
  // Beat 5a (1105..1376): Dramatic high-contrast tactical dusk on Agni-5 Locked Pad
  if (frame >= 1105 && frame < 1376) {
    return {
      skyTop: "#182840",
      skyHorizon: "#7A6A58",
      fogColor: "#4D463E",
      fogNear: 75,
      fogFar: 260,
      ambientIntensity: 0.68,
      sunIntensity: 2.55,
      sunColor: "#FFE6B3",
      sunPosition: [26, 36, 38],
      rimSteelColor: "#F59E0B",
      rimSteelIntensity: 1.85,
      exposure: 1.07,
    };
  }
  return {
    skyTop: "#3B6FA8",
    skyHorizon: "#C4D6E4",
    fogColor: "#B8AD99",
    fogNear: 80,
    fogFar: 310,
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
  { startFrame: 0, endFrame: 96, text: "DUSHMANO! AB BHAGNE KA RASTA NAHI BACHA!", emphasis: "alert" },
  { startFrame: 96, endFrame: 198, text: "5,000 LIKES POORE! DEKHO KAUN UTAR AAYA HAI!", emphasis: "gold" },
  { startFrame: 198, endFrame: 294, text: "RUSSIA HAMARE SAATH AA CHUKA HAI! 🇮🇳🇷🇺", emphasis: "hero" },
  { startFrame: 294, endFrame: 382, text: "UDHAR PAKISTAN, CHINA AUR USA KHADE HAIN!", emphasis: "alert" },
  { startFrame: 382, endFrame: 498, text: "BHARI FAUJ AUR MISSILES — PAR INDIA AKELA NAHI LADTA!", emphasis: "gold" },
  { startFrame: 498, endFrame: 675, text: "MILO HAMARE NAYE TANK COMMANDER @asifrider.12 SE!", emphasis: "hero" },
  { startFrame: 675, endFrame: 812, text: "SEEDHA DUSHMAN KE CAMP MEIN GHUSKAR JAWAB MILEGA!", emphasis: "alert" },
  { startFrame: 812, endFrame: 920, text: "RUSSIA KA SAATH, BRAHMOS KI SPEED, S-400 KA SHIELD!", emphasis: "gold" },
  { startFrame: 920, endFrame: 1105, text: "16,000+ DIGITAL JAWANON KI FAUJ — HAWA TIGHT HO CHUKI HAI!", emphasis: "hero" },
  { startFrame: 1105, endFrame: 1210, text: "PAR ASLI TABAHI AGNI-5 ABHI LOCK HAI! 🔒", emphasis: "alert" },
  { startFrame: 1210, endFrame: 1376, text: "25,000 JAWAN PE UNLOCK! SIRF ~9,000 AUR CHAHIYE!", emphasis: "gold" },
  { startFrame: 1376, endFrame: 1485, text: "FOLLOW KARO + NAAM COMMENT KARO — AGLA COMMANDER TUM BANO!", emphasis: "hero" },
  { startFrame: 1485, endFrame: DAY8_INDIA_FRAMES, text: "JAI HIND! 🇮🇳", emphasis: "gold" },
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
  if (frame < 940 || frame >= 1100) {
    return { visible: false, pos: [0, 30, 0], lookAt: [0, 30, -20] };
  }
  const u = clamp((frame - 940) / 160, 0, 1);
  const offset = idx === 0 ? -5.5 : 5.5;
  const pz = 42 - u * 108;
  const py = 20 + Math.sin(u * Math.PI) * 3.5;
  return {
    visible: true,
    pos: [offset, py, pz],
    lookAt: [offset * 0.7, py + 0.5, pz - 16],
  };
}
