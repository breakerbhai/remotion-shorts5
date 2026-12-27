// DAY 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s") CONTINUOUS DRONE TIMELINE
// Exact 61.00s (1830 frames @ 30fps) synced with public/audio/day9_india_ki_fauj.mp3:
//   Beat 1 (0..270):    Pakistan Night Raid Hook (Pakistan-only ridge z=-55, 8 TEL launches f=92..148)
//   Beat 2 (270..540):  S-400 Shield & Mid-Air Missile-vs-Missile Interceptions (f=314..460, shake + starbursts)
//   Beat 3 (540..930):  Dive through smoke -> @asifrider.12 Arjun Tank (+0.85m) -> India+Russia Flags -> 16,000+ Army
//   Beat 4 (930..1260): Whip-ascend Rafale chase (f=1038..1122) -> Bank to BrahMos laser lock (f=1122..1242)
//   Beat 5 (1260..1590):"Par Ruko" 1 Tarikh Live War on YouTube + Agni-5 Locked Pad inside India (0,+19.5)
//   Beat 6 (1590..1830):Heroic @indiakifauj + @asifrider.12 side-by-side Share, Comment & Jai Hind CTA

import { Easing, interpolate } from "remotion";
import { spring2ndOrder } from "../../utils/segmentZeroStyle";
import { DAY9_EXACT_FRAMES } from "./voRms";
import {
  AGNI5_POS,
  BRAHMOS_POS,
  HERO_TANK_ENTRY_END,
  HERO_TANK_ENTRY_START,
  HERO_TANK_REST_POS,
  PAK_LAUNCHERS,
  S400_POS,
} from "./crowdLayout";

export const DAY9_INDIA_WIDTH = 1080;
export const DAY9_INDIA_HEIGHT = 1920;
export const DAY9_INDIA_FPS = 30;
export const DAY9_INDIA_FRAMES = DAY9_EXACT_FRAMES; // 1830 frames (61.00s)

export type Day9BeatId =
  | "beat1_pak_night_raid"
  | "beat1_missile_track"
  | "beat2_s400_shield"
  | "beat2_midair_intercepts"
  | "beat3_smoke_dive"
  | "beat3_tank_commander"
  | "beat3_flags_reveal"
  | "beat3_army_16k"
  | "beat4_climb_recruit"
  | "beat4_rafale_pilot"
  | "beat4_brahmos_chief"
  | "beat5_battlefield_orbit"
  | "beat5_agni5_youtube"
  | "beat6_swoop_cta"
  | "beat6_jai_hind_cta";

export interface Day9Shot {
  id: string;
  beat: Day9BeatId;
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
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smoothEase = Easing.inOut(Easing.cubic);
const fastOutEase = Easing.out(Easing.cubic);

// 100% Continuous Connected Drone Trajectory (posEnd === next.posStart, lookEnd === next.lookStart, fovEnd === next.fovStart)
export const DAY9_SHOTS: readonly Day9Shot[] = [
  // BEAT 1 (0..270): Low-to-high night drone sweep over Pakistan-only ridge + tracking volley
  {
    id: "s01_pak_ridge_sweep",
    beat: "beat1_pak_night_raid",
    startFrame: 0,
    endFrame: 175,
    posStart: [-3.5, 9.2, -12.0],
    posEnd: [4.5, 14.5, -18.0],
    lookStart: [0.0, 5.5, -55.5],
    lookEnd: [0.0, 9.5, -48.0],
    fovStart: 74,
    fovEnd: 70,
    rollStart: -0.025,
    rollEnd: 0.015,
  },
  {
    id: "s02_track_incoming_missiles",
    beat: "beat1_missile_track",
    startFrame: 175,
    endFrame: 270,
    posStart: [4.5, 14.5, -18.0],
    posEnd: [14.0, 21.0, -18.0],
    lookStart: [0.0, 9.5, -48.0],
    lookEnd: [2.0, 16.5, -26.0],
    fovStart: 70,
    fovEnd: 68,
    rollStart: 0.015,
    rollEnd: 0.02,
  },

  // BEAT 2 (270..540): FPV Bank to S-400 Battery -> Mid-Air Missile-vs-Missile Explosions
  {
    id: "s03_fpv_bank_to_s400",
    beat: "beat2_s400_shield",
    startFrame: 270,
    endFrame: 358,
    posStart: [14.0, 21.0, -18.0],
    posEnd: [31.0, 7.2, 12.0],
    lookStart: [2.0, 16.5, -26.0],
    lookEnd: [S400_POS.x, 3.8, S400_POS.z],
    fovStart: 68,
    fovEnd: 58,
    rollStart: 0.02,
    rollEnd: -0.022,
    whipEase: true,
  },
  {
    id: "s04_midair_intercept_bursts",
    beat: "beat2_midair_intercepts",
    startFrame: 358,
    endFrame: 488,
    posStart: [31.0, 7.2, 12.0],
    posEnd: [3.2, 14.8, 5.5],
    lookStart: [S400_POS.x, 3.8, S400_POS.z],
    lookEnd: [2.0, 19.6, -22.5],
    fovStart: 58,
    fovEnd: 70,
    rollStart: -0.022,
    rollEnd: 0.012,
  },

  // BEAT 3 (488..930): Dive through dissipating toon smoke -> @asifrider.12 Tank -> Flags -> 16,000+ Army
  {
    id: "s05_dive_through_smoke",
    beat: "beat3_smoke_dive",
    startFrame: 488,
    endFrame: 588,
    posStart: [3.2, 14.8, 5.5],
    posEnd: [1.8, 3.75, 12.4],
    lookStart: [2.0, 19.6, -22.5],
    lookEnd: [-0.35, 2.25, -5.5],
    fovStart: 70,
    fovEnd: 66,
    rollStart: 0.012,
    rollEnd: 0.0,
  },
  {
    id: "s06_tank_commander_orbit",
    beat: "beat3_tank_commander",
    startFrame: 588,
    endFrame: 735,
    posStart: [1.8, 3.75, 12.4],
    posEnd: [-2.1, 3.95, 12.6],
    lookStart: [-0.35, 2.25, -5.5],
    lookEnd: [0.0, 2.35, -6.5],
    fovStart: 66,
    fovEnd: 68,
  },
  {
    id: "s07_india_russia_flags_reveal",
    beat: "beat3_flags_reveal",
    startFrame: 735,
    endFrame: 825,
    posStart: [-2.1, 3.95, 12.6],
    posEnd: [0.0, 7.2, 18.0],
    lookStart: [0.0, 2.35, -6.5],
    lookEnd: [0.0, 3.2, -16.0],
    fovStart: 68,
    fovEnd: 72,
  },
  {
    id: "s08_massive_16k_army_pullback",
    beat: "beat3_army_16k",
    startFrame: 825,
    endFrame: 948,
    posStart: [0.0, 7.2, 18.0],
    posEnd: [-18.0, 24.0, 48.0],
    lookStart: [0.0, 3.2, -16.0],
    lookEnd: [0.0, 3.0, -10.0],
    fovStart: 72,
    fovEnd: 70,
  },

  // BEAT 4 (948..1260): Whip-ascend Rafale Jet chase -> Bank down to BrahMos Laser Lock
  {
    id: "s09_climb_to_rafale_corridor",
    beat: "beat4_climb_recruit",
    startFrame: 948,
    endFrame: 1038,
    posStart: [-18.0, 24.0, 48.0],
    posEnd: [-9.5, 22.5, 28.0],
    lookStart: [0.0, 3.0, -10.0],
    lookEnd: [2.0, 21.5, 10.0],
    fovStart: 70,
    fovEnd: 64,
    rollStart: 0.0,
    rollEnd: -0.025,
  },
  {
    id: "s10_rafale_jet_chase",
    beat: "beat4_rafale_pilot",
    startFrame: 1038,
    endFrame: 1122,
    posStart: [-9.5, 22.5, 28.0],
    posEnd: [-12.5, 22.0, -10.0],
    lookStart: [2.0, 21.5, 10.0],
    lookEnd: [-2.0, 24.5, -26.0],
    fovStart: 64,
    fovEnd: 66,
    rollStart: -0.025,
    rollEnd: 0.028,
  },
  {
    id: "s11a_bank_to_brahmos",
    beat: "beat4_brahmos_chief",
    startFrame: 1122,
    endFrame: 1166,
    posStart: [-12.5, 22.0, -10.0],
    posEnd: [-22.0, 4.8, 10.5],
    lookStart: [-2.0, 24.5, -26.0],
    lookEnd: [BRAHMOS_POS.x, 2.8, BRAHMOS_POS.z],
    fovStart: 66,
    fovEnd: 56,
    rollStart: 0.028,
    rollEnd: 0.0,
    whipEase: true,
  },
  {
    id: "s11b_brahmos_laser_lock",
    beat: "beat4_brahmos_chief",
    startFrame: 1166,
    endFrame: 1245,
    posStart: [-22.0, 4.8, 10.5],
    posEnd: [-32.5, 6.2, 12.0],
    lookStart: [BRAHMOS_POS.x, 2.8, BRAHMOS_POS.z],
    lookEnd: [BRAHMOS_POS.x, 3.0, -14.0],
    fovStart: 56,
    fovEnd: 58,
  },

  // BEAT 5 (1245..1585): "Par Ruko" 1 Tarikh Live War Battlefield Pull-Up Orbit -> Agni-5 Locked Pad
  {
    id: "s12_battlefield_night_orbit",
    beat: "beat5_battlefield_orbit",
    startFrame: 1245,
    endFrame: 1410,
    posStart: [-32.5, 6.2, 12.0],
    posEnd: [14.0, 24.0, 46.0],
    lookStart: [BRAHMOS_POS.x, 3.0, -14.0],
    lookEnd: [0.0, 3.5, -16.0],
    fovStart: 58,
    fovEnd: 70,
  },
  {
    id: "s13a_swoop_to_agni5",
    beat: "beat5_agni5_youtube",
    startFrame: 1410,
    endFrame: 1468,
    posStart: [14.0, 24.0, 46.0],
    posEnd: [-2.5, 6.8, AGNI5_POS.z + 16.0],
    lookStart: [0.0, 3.5, -16.0],
    lookEnd: [AGNI5_POS.x, 4.6, AGNI5_POS.z],
    fovStart: 70,
    fovEnd: 58,
    whipEase: true,
  },
  {
    id: "s13b_agni5_youtube_orbit",
    beat: "beat5_agni5_youtube",
    startFrame: 1468,
    endFrame: 1585,
    posStart: [-2.5, 6.8, AGNI5_POS.z + 16.0],
    posEnd: [3.5, 7.2, AGNI5_POS.z + 16.3],
    lookStart: [AGNI5_POS.x, 4.6, AGNI5_POS.z],
    lookEnd: [AGNI5_POS.x, 4.65, AGNI5_POS.z],
    fovStart: 58,
    fovEnd: 58,
  },

  // BEAT 6 (1585..1830): Swoop to Dual Heroes @indiakifauj & @asifrider.12 -> Jai Hind!
  {
    id: "s14_swoop_to_dual_heroes",
    beat: "beat6_swoop_cta",
    startFrame: 1585,
    endFrame: 1632,
    posStart: [3.5, 7.2, AGNI5_POS.z + 16.3],
    posEnd: [-0.35, 2.02, 14.8],
    lookStart: [AGNI5_POS.x, 4.65, AGNI5_POS.z],
    lookEnd: [0.0, 1.5, 4.2],
    fovStart: 58,
    fovEnd: 57,
    whipEase: true,
  },
  {
    id: "s15_dual_heroes_jai_hind",
    beat: "beat6_jai_hind_cta",
    startFrame: 1632,
    endFrame: DAY9_INDIA_FRAMES,
    posStart: [-0.35, 2.02, 14.8],
    posEnd: [0.35, 2.18, 15.2],
    lookStart: [0.0, 1.5, 4.2],
    lookEnd: [0.0, 1.56, 3.6],
    fovStart: 57,
    fovEnd: 58,
  },
];

export interface Day9CameraState {
  shotId: string;
  beat: Day9BeatId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
}

export function getCameraShakeOffset(frame: number): { x: number; y: number; active: boolean } {
  let sx = 0;
  let sy = 0;
  let active = false;

  // Clamped screen shake on each mid-air S-400 interception detonation
  for (let k = 0; k < PAK_LAUNCHERS.length; k++) {
    const hitAge = frame - PAK_LAUNCHERS[k].interceptFrame;
    if (hitAge >= 0 && hitAge <= 16) {
      const decay = 1 - hitAge / 16;
      const amp = 0.085 * decay;
      sx += Math.sin(frame * 2.9 + k * 1.7) * amp;
      sy += Math.cos(frame * 3.5 + k * 2.3) * amp;
      active = true;
    }
  }
  return {
    x: clamp(sx, -0.14, 0.14),
    y: clamp(sy, -0.14, 0.14),
    active,
  };
}

export function getDay9Shot(frame: number): Day9Shot {
  const f = clamp(frame, 0, DAY9_INDIA_FRAMES - 1);
  for (const s of DAY9_SHOTS) {
    if (f >= s.startFrame && f < s.endFrame) return s;
  }
  return DAY9_SHOTS[DAY9_SHOTS.length - 1];
}

export function day9Camera(frame: number): Day9CameraState {
  const f = clamp(frame, 0, DAY9_INDIA_FRAMES - 1);
  const sh = getDay9Shot(f);
  const spanEnd = Math.max(sh.startFrame + 1, sh.endFrame - 1);
  const ease = sh.whipEase ? fastOutEase : smoothEase;

  const interp = (a: number, b: number) =>
    interpolate(f, [sh.startFrame, spanEnd], [a, b], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });

  const pos: [number, number, number] = [
    interp(sh.posStart[0], sh.posEnd[0]),
    interp(sh.posStart[1], sh.posEnd[1]),
    interp(sh.posStart[2], sh.posEnd[2]),
  ];
  const look: [number, number, number] = [
    interp(sh.lookStart[0], sh.lookEnd[0]),
    interp(sh.lookStart[1], sh.lookEnd[1]),
    interp(sh.lookStart[2], sh.lookEnd[2]),
  ];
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
// ANIMATION CURVES (ZERO-LAG VOICEOVER SYNC)
// ============================================================================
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
  if (frame < 500 || frame >= 1585) {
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

  // Tank rolls into position (500..570), hatch opens (565..579),
  // @asifrider.12 stands +0.85m in salute by f=589 BEFORE "Tank Commander asifrider.12" (f=591)!
  const rollU = clamp((frame - 500) / 70, 0, 1);
  const rollEased = fastOutEase(rollU);
  const posX =
    HERO_TANK_ENTRY_START.x + (HERO_TANK_ENTRY_END.x - HERO_TANK_ENTRY_START.x) * rollEased;
  const posZ =
    HERO_TANK_ENTRY_START.z + (HERO_TANK_ENTRY_END.z - HERO_TANK_ENTRY_START.z) * rollEased;
  const trackPhase = rollEased * 4.5;

  const turretU = clamp((frame - 510) / 65, 0, 1);
  const turretYaw = 0.16 + smoothEase(turretU) * 0.28;

  const hatchU = clamp((frame - 565) / 14, 0, 1);
  const popU = clamp((frame - 571) / 14, 0, 1);
  const dustTrail =
    frame < 595 ? Math.sin(clamp((frame - 500) / 95, 0, 1) * Math.PI) : 0;

  return {
    posX,
    posZ,
    rotY: HERO_TANK_ENTRY_START.rotationY,
    trackPhase,
    turretYaw,
    hatchOpen: frame >= 565 ? spring2ndOrder(hatchU) : 0,
    commanderPop: frame >= 571 ? spring2ndOrder(popU) : 0,
    dustTrail,
  };
}

export function getRafalePose(frame: number): {
  visible: boolean;
  pos: [number, number, number];
  lookAt: [number, number, number];
  bank: number;
} {
  if (frame < 1015 || frame >= 1135) {
    return { visible: false, pos: [0, 22, 0], lookAt: [0, 24, -20], bank: 0 };
  }
  const uRaw = (frame - 1038) / 83;
  const e = uRaw < 0 ? uRaw : uRaw > 1 ? uRaw : smoothEase(uRaw);
  const px = 2.0 - e * 4.0;
  const py = 21.5 + e * 3.0 + Math.sin(clamp(e, 0, 1) * Math.PI) * 1.4;
  const pz = 10.0 - e * 36.0;
  return {
    visible: true,
    pos: [px, py, pz],
    lookAt: [px - 0.8, py + 0.5, pz - 16],
    bank: -0.34 * Math.sin(clamp(e, 0, 1) * Math.PI),
  };
}

export interface Day9LightingState {
  skyTop: string;
  skyHorizon: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  ambientIntensity: number;
  moonIntensity: number;
  moonColor: string;
  moonPosition: [number, number, number];
  rimColor: string;
  rimIntensity: number;
  exposure: number;
}

export function getDay9Lighting(frame: number): Day9LightingState {
  // Beat 1: Dark night raid with red-orange ridge glow
  if (frame < 270) {
    return {
      skyTop: "#050914",
      skyHorizon: "#1B263B",
      fogColor: "#0E1626",
      fogNear: 95,
      fogFar: 320,
      ambientIntensity: 0.52,
      moonIntensity: 1.55,
      moonColor: "#93C5FD",
      moonPosition: [28, 44, 24],
      rimColor: "#EF4444",
      rimIntensity: 1.35,
      exposure: 1.08,
    };
  }
  // Beat 2: S-400 Night Shield + Mid-air Explosions
  if (frame < 540) {
    return {
      skyTop: "#060C1C",
      skyHorizon: "#1E293B",
      fogColor: "#111A2C",
      fogNear: 95,
      fogFar: 320,
      ambientIntensity: 0.58,
      moonIntensity: 1.75,
      moonColor: "#BAE6FD",
      moonPosition: [28, 44, 24],
      rimColor: "#38BDF8",
      rimIntensity: 1.85,
      exposure: 1.12,
    };
  }
  // Beats 3..6: Searchlight-lit crisp night battlefield
  return {
    skyTop: "#070D1D",
    skyHorizon: "#1E304E",
    fogColor: "#142138",
    fogNear: 90,
    fogFar: 320,
    ambientIntensity: 0.68,
    moonIntensity: 1.95,
    moonColor: "#E0F2FE",
    moonPosition: [26, 42, 30],
    rimColor: "#FDE68A",
    rimIntensity: 1.65,
    exposure: 1.12,
  };
}

export interface Day9SubtitleItem {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "normal" | "alert" | "gold" | "hero";
}

export const DAY9_SUBTITLES: readonly Day9SubtitleItem[] = [
  { startFrame: 0, endFrame: 92, text: "AAJ RAAT PAKISTAN NE SABSE BADI GALTI KAR DI...", emphasis: "alert" },
  { startFrame: 92, endFrame: 210, text: "ANDHERE MEIN HUMPAR EK SAATH MISSILES CHHOD DI HAIN! 🚀", emphasis: "alert" },
  { startFrame: 210, endFrame: 294, text: "PAR WOH BHOOL GAYA KI INDIA KABHI SOTA NAHI!", emphasis: "gold" },
  { startFrame: 294, endFrame: 372, text: "AASMAAN MEIN S-400 JAAG RAHA HAI! 🛡️", emphasis: "hero" },
  { startFrame: 372, endFrame: 516, text: "EK HI JHATKE MEIN SAARI MISSILES HAWA MEIN RAKH HO GAYI! 💥", emphasis: "gold" },
  { startFrame: 516, endFrame: 588, text: "AB DHUAAN CHHATTE HI UNKO ASLI DAR DIKHEGA!", emphasis: "alert" },
  { startFrame: 588, endFrame: 742, text: "TANK COMMANDER @asifrider.12 ARJUN TANK LEKAR KHADA HAI!", emphasis: "hero" },
  { startFrame: 742, endFrame: 814, text: "BAGAL MEIN RUSSIA KA FLAG LEHRA RAHA HAI! 🇮🇳🇷🇺", emphasis: "hero" },
  { startFrame: 814, endFrame: 950, text: "16,000+ DIGITAL JAWANO KI VISHAL FAUJ READY HAI!", emphasis: "gold" },
  { startFrame: 950, endFrame: 1050, text: "AUR JUNG ABHI POORI NAHI HUI — HUMEIN 2 AUR SHER CHAHIYE!", emphasis: "alert" },
  { startFrame: 1050, endFrame: 1118, text: "1) AIR FORCE PILOT JO RAFALE UDAYEGA! ✈️", emphasis: "hero" },
  { startFrame: 1118, endFrame: 1242, text: "2) BRAHMOS CHIEF JO DUSHMAN PE NISHANA LAGAYEGA! 🚀", emphasis: "alert" },
  { startFrame: 1242, endFrame: 1368, text: "PAR RUKO! 1 TARIKH KO YEH POORI JUNG LIVE HOGI! 🔴", emphasis: "gold" },
  { startFrame: 1368, endFrame: 1506, text: "SIRF HAMARE YOUTUBE CHANNEL PAR DIKHAYA JAYEGA! ▶️", emphasis: "alert" },
  { startFrame: 1506, endFrame: 1584, text: "ABHI BIO MEIN LINK HAI — JAKAR SUBSCRIBE KARO! 👆", emphasis: "gold" },
  { startFrame: 1584, endFrame: 1716, text: "COMMANDER BANNA HAI TOH VIDEO SHARE KARO!", emphasis: "hero" },
  { startFrame: 1716, endFrame: 1770, text: "APNA NAAM COMMENT MEIN LIKHO...", emphasis: "gold" },
  { startFrame: 1770, endFrame: DAY9_INDIA_FRAMES, text: "AUR SABHI MILKAR BOLO — JAI HIND! 🇮🇳", emphasis: "gold" },
];

export function getActiveDay9Subtitle(frame: number): Day9SubtitleItem | null {
  for (const s of DAY9_SUBTITLES) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return null;
}
