// DAY 10 ("BORDER FACE-OFF: 20K INDIA VS PAK/CHINA/USA, S-400 INTERCEPT, RAFALE & BRAHMOS")
// Exact 46.833s (1405 frames @ 30fps, 1080x1920) synced to public/day10-audio.mp3:
//   Scene 1 (0..304):    Border Face-Off drone sweep + incoming Pak/China jets + 4 Radar OP dog-tags
//   Scene 2 (304..660):  S-400 mid-air jet interceptions -> Twin Rafale chase -> BrahMos strikes enemy tower
//   Scene 3 (660..969):  Smoky border pullback -> Reinforced Agni-5 Silo (0,+21.5) -> Bass-drop @ f=936
//   Scene 4 (969..1405): Heroic pullback over 20,300+ Indian Army behind waving Tirangas & 7+1 dog-tags

import { Easing, interpolate } from "remotion";
import { DAY10_EXACT_FRAMES } from "./voRms";
import {
  AGNI5_POS,
  BRAHMOS_POS,
  ENEMY_IMPACT_POINT,
  ENEMY_JET_RAID,
  S400_POS,
} from "./crowdLayout";

export const DAY10_INDIA_WIDTH = 1080;
export const DAY10_INDIA_HEIGHT = 1920;
export const DAY10_INDIA_FPS = 30;
export const DAY10_INDIA_FRAMES = DAY10_EXACT_FRAMES; // 1405 frames (46.833s)

export const SCENE1_END = 304;
export const INTERCEPT_END = 378;
export const RAFALE_START = 378;
export const RAFALE_END = 438;
export const BRAHMOS_LAUNCH_FRAME = 456;
export const BRAHMOS_IMPACT_FRAME = 550; // Tighter, punchier missile impact (~20% faster flight!)
export const SCENE2_END = 660;
export const SILO_ENTRY_FRAME = 732;
export const AGNI5_BASSDROP_FRAME = 936;
export const SCENE3_END = 969;
export const JAI_HIND_FRAME = 1380;

export type Day10SceneId =
  | "scene1_faceoff_sweep"
  | "scene1_ops_focus"
  | "scene2_s400_intercept"
  | "scene2_rafale_chase"
  | "scene2_brahmos_crew"
  | "scene2_brahmos_track"
  | "scene2_enemy_impact"
  | "scene3_smoke_pullback"
  | "scene3_silo_orbit"
  | "scene3_agni5_reveal"
  | "scene4_parade_formation"
  | "scene4_jai_hind";

export interface Day10CameraState {
  scene: Day10SceneId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
  shakeActive: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
// Sharper, punchier whip-drone ease curves (~22% faster energetic pacing!)
const smoothEase = Easing.out(Easing.poly(4));
const whipEase = Easing.bezier(0.16, 0.92, 0.24, 1.0);
const fastOutEase = Easing.out(Easing.exp);

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Twin IAF Rafale jets streaking overhead across the LOC gap
export function getRafalePairPose(frame: number): {
  visible: boolean;
  jet1Pos: [number, number, number];
  jet1Look: [number, number, number];
  jet2Pos: [number, number, number];
  jet2Look: [number, number, number];
  bank: number;
  progress: number;
} {
  const visible = frame >= RAFALE_START && frame < RAFALE_END + 6;
  const u = clamp((frame - RAFALE_START) / (RAFALE_END - RAFALE_START), 0, 1);
  const e = whipEase(u);

  const zLead = lerp(7.0, -46.0, e); // ~26% faster supersonic flyby across LOC!
  const climb = Math.sin(u * Math.PI) * 1.2;
  const j1x = -2.2 + Math.sin(u * Math.PI * 1.4) * 0.4;
  const j1y = 24.8 + climb + u * 1.2;
  const j1z = zLead;

  const j2x = 2.2 - Math.sin(u * Math.PI * 1.4) * 0.35;
  const j2y = 21.8 + climb + u * 1.0;
  const j2z = zLead + 2.2;

  return {
    visible,
    jet1Pos: [j1x, j1y, j1z],
    jet1Look: [j1x * 0.85, j1y + 0.5, j1z - 16],
    jet2Pos: [j2x, j2y, j2z],
    jet2Look: [j2x * 0.85, j2y + 0.5, j2z - 16],
    bank: Math.sin(u * Math.PI * 2) * 0.22,
    progress: u,
  };
}

// Blazing BrahMos strike trajectory across LOC gap straight into enemy radar tower & pad
export function getBrahMosMissilePose(frame: number): {
  visible: boolean;
  inFlight: boolean;
  pos: [number, number, number];
  ahead: [number, number, number];
  progress: number;
} {
  if (frame < BRAHMOS_LAUNCH_FRAME) {
    return {
      visible: false,
      inFlight: false,
      pos: [BRAHMOS_POS.x, 3.0, BRAHMOS_POS.z],
      ahead: [BRAHMOS_POS.x, 6.0, BRAHMOS_POS.z - 2.0],
      progress: 0,
    };
  }
  if (frame >= BRAHMOS_IMPACT_FRAME) {
    return {
      visible: false,
      inFlight: false,
      pos: [...ENEMY_IMPACT_POINT] as [number, number, number],
      ahead: [...ENEMY_IMPACT_POINT] as [number, number, number],
      progress: 1,
    };
  }

  const u = clamp(
    (frame - BRAHMOS_LAUNCH_FRAME) / (BRAHMOS_IMPACT_FRAME - BRAHMOS_LAUNCH_FRAME),
    0,
    1
  );
  const evalPt = (t: number): [number, number, number] => {
    const p0x = BRAHMOS_POS.x;
    const p0y = 2.6;
    const p0z = BRAHMOS_POS.z;

    const p1x = -18.5;
    const p1y = 20.5;
    const p1z = -24.5;

    const p2x = ENEMY_IMPACT_POINT[0];
    const p2y = ENEMY_IMPACT_POINT[1];
    const p2z = ENEMY_IMPACT_POINT[2];

    const inv = 1 - t;
    return [
      inv * inv * p0x + 2 * inv * t * p1x + t * t * p2x,
      inv * inv * p0y + 2 * inv * t * p1y + t * t * p2y,
      inv * inv * p0z + 2 * inv * t * p1z + t * t * p2z,
    ];
  };

  return {
    visible: true,
    inFlight: true,
    pos: evalPt(u),
    ahead: evalPt(Math.min(1, u + 0.025)),
    progress: u,
  };
}

function getCameraShake(frame: number): { x: number; y: number; active: boolean } {
  let sx = 0;
  let sy = 0;
  let active = false;

  // Red alert pulse micro-shake (f=145..295)
  if (frame >= 145 && frame < 295) {
    const pulse = Math.pow(Math.max(0, Math.sin((frame - 145) * 0.22)), 6);
    if (pulse > 0.15) {
      sx += Math.sin(frame * 2.8) * 0.08 * pulse;
      sy += Math.cos(frame * 3.2) * 0.08 * pulse;
      active = true;
    }
  }

  // Sharp micro camera-shake burst on each S-400 mid-air enemy jet shoot-down!
  for (let i = 0; i < ENEMY_JET_RAID.length; i++) {
    const age = frame - ENEMY_JET_RAID[i].interceptFrame;
    if (age >= 0 && age <= 14) {
      const dec = Math.pow(1 - age / 14, 1.4);
      sx += Math.sin(frame * 3.8 + i * 1.4) * 0.24 * dec;
      sy += Math.cos(frame * 4.3 + i * 2.1) * 0.2 * dec;
      active = true;
    }
  }

  // Rafale sonic boom punch
  if (frame >= RAFALE_START + 16 && frame < RAFALE_START + 34) {
    const dec = 1 - (frame - (RAFALE_START + 16)) / 18;
    sx += Math.sin(frame * 3.6) * 0.16 * dec;
    sy += Math.cos(frame * 4.1) * 0.13 * dec;
    active = true;
  }

  // BrahMos ignition roar punch
  if (frame >= BRAHMOS_LAUNCH_FRAME && frame < BRAHMOS_LAUNCH_FRAME + 24) {
    const dec = 1 - (frame - BRAHMOS_LAUNCH_FRAME) / 24;
    sx += Math.sin(frame * 4.1) * 0.2 * dec;
    sy += Math.cos(frame * 4.6) * 0.19 * dec;
    active = true;
  }

  // Heavy micro-shake burst on Enemy Radar Tower & Pad explosion!
  if (frame >= BRAHMOS_IMPACT_FRAME && frame < BRAHMOS_IMPACT_FRAME + 44) {
    const dec = Math.pow(1 - (frame - BRAHMOS_IMPACT_FRAME) / 44, 1.35);
    sx += Math.sin(frame * 3.9) * 0.44 * dec;
    sy += Math.cos(frame * 4.5) * 0.36 * dec;
    active = true;
  }

  // Crisp bass-drop punch right on "AGNI-5!" (f=936)
  if (frame >= AGNI5_BASSDROP_FRAME && frame < AGNI5_BASSDROP_FRAME + 20) {
    const dec = Math.pow(1 - (frame - AGNI5_BASSDROP_FRAME) / 20, 1.5);
    sx += Math.sin(frame * 4.8) * 0.26 * dec;
    sy += Math.cos(frame * 4.1) * 0.28 * dec;
    active = true;
  }

  return { x: clamp(sx, -0.45, 0.45), y: clamp(sy, -0.4, 0.4), active };
}

export function day10Camera(frame: number): Day10CameraState {
  const f = clamp(frame, 0, DAY10_INDIA_FRAMES - 1);
  const shake = getCameraShake(f);

  // SCENE 1a (0..160): Fast energetic drone sweep showing BOTH sides of the border face-off
  if (f < 160) {
    const t = whipEase(f / 159);
    const px = lerp(-18.5, 14.5, t);
    const py = lerp(25.5, 17.2, t);
    const pz = lerp(17.5, 14.5, t);
    return {
      scene: "scene1_faceoff_sweep",
      position: [px + shake.x, py + shake.y, pz],
      lookAt: [0.0, lerp(7.0, 6.2, t), lerp(-34.0, -28.0, t)],
      fov: lerp(73, 68, t),
      roll: lerp(-0.025, 0.018, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 1b (160..304): Snappy whip-glide onto India's front command line framing 4 lifted RADAR OP dog-tags
  if (f < SCENE1_END) {
    const t = whipEase((f - 160) / (SCENE1_END - 161));
    const px = lerp(14.5, 0.0, Math.min(1, t * 1.5));
    const py = lerp(17.2, 5.1, t);
    const pz = lerp(14.5, 22.8, t);
    return {
      scene: "scene1_ops_focus",
      position: [px + shake.x, py + shake.y, pz],
      lookAt: [0.0, lerp(6.2, 3.6, t), lerp(-28.0, -2.0, t)],
      fov: lerp(68, 68, t),
      roll: lerp(0.018, 0.0, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2a (304..378): Fast tracking drone shot upward from S-400 battery as interceptors shoot down enemy jets mid-air!
  if (f < INTERCEPT_END) {
    const t = smoothEase((f - SCENE1_END) / (INTERCEPT_END - SCENE1_END - 1));
    return {
      scene: "scene2_s400_intercept",
      position: [
        lerp(24.0, 4.5, t) + shake.x,
        lerp(6.8, 15.5, t) + shake.y,
        lerp(8.5, 11.0, t),
      ],
      lookAt: [
        lerp(S400_POS.x * 0.45, 0.0, t),
        lerp(13.5, 21.2, t),
        lerp(-18.0, -35.5, t),
      ],
      fov: lerp(66, 70, t),
      roll: lerp(-0.025, 0.016, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2b (378..438): Smooth whip-pan chase behind 2 real IAF Rafale jets streaking overhead + Pilot dog-tags!
  if (f < RAFALE_END) {
    const rp = getRafalePairPose(f);
    const midX = (rp.jet1Pos[0] + rp.jet2Pos[0]) * 0.5;
    const midY = (rp.jet1Pos[1] + rp.jet2Pos[1]) * 0.5;
    const midZ = (rp.jet1Pos[2] + rp.jet2Pos[2]) * 0.5;
    const sway = Math.sin(rp.progress * Math.PI * 1.2) * 0.9;
    return {
      scene: "scene2_rafale_chase",
      position: [midX + sway + shake.x, midY + 1.2 + shake.y, midZ + 17.5],
      lookAt: [midX, midY + 0.55, midZ - 2.0],
      fov: lerp(66, 68, rp.progress),
      roll: -rp.bank * 0.14,
      shakeActive: shake.active,
    };
  }

  // SCENE 2c (438..502): BrahMos battery & 3 large crew dog-tags + missile ignition eruption @ f=456!
  if (f < 502) {
    const t = smoothEase((f - RAFALE_END) / 63);
    return {
      scene: "scene2_brahmos_crew",
      position: [
        lerp(BRAHMOS_POS.x - 1.0, BRAHMOS_POS.x + 1.0, t) + shake.x,
        lerp(5.4, 7.6, t) + shake.y,
        lerp(20.6, 19.8, t),
      ],
      lookAt: [
        BRAHMOS_POS.x,
        lerp(2.6, 5.2, clamp((f - 456) / 46, 0, 1)),
        BRAHMOS_POS.z + 1.2,
      ],
      fov: lerp(68, 66, t),
      roll: lerp(-0.012, 0.01, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2d (502..565): Tracking drone chases blazing BrahMos across the LOC gap into enemy forward tower!
  if (f < BRAHMOS_IMPACT_FRAME) {
    const mp = getBrahMosMissilePose(f);
    const t = smoothEase((f - 502) / (BRAHMOS_IMPACT_FRAME - 503));
    return {
      scene: "scene2_brahmos_track",
      position: [
        lerp(BRAHMOS_POS.x + 1.0, -7.5, t) + shake.x,
        lerp(7.6, 12.8, t) + shake.y,
        lerp(19.8, -30.5, t),
      ],
      lookAt: [
        lerp(mp.pos[0], ENEMY_IMPACT_POINT[0], t * 0.45),
        lerp(mp.pos[1], ENEMY_IMPACT_POINT[1] + 1.4, t * 0.45),
        lerp(mp.pos[2], ENEMY_IMPACT_POINT[2], t * 0.45),
      ],
      fov: lerp(66, 63, t),
      roll: lerp(0.01, -0.022, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2e (565..660): Massive Enemy Forward Radar Tower & Launch Pad multi-layered explosion orbit!
  if (f < SCENE2_END) {
    const t = smoothEase((f - BRAHMOS_IMPACT_FRAME) / (SCENE2_END - BRAHMOS_IMPACT_FRAME - 1));
    return {
      scene: "scene2_enemy_impact",
      position: [
        lerp(-7.5, -26.5, t) + shake.x,
        lerp(12.8, 11.8, t) + shake.y,
        lerp(-30.5, -29.5, t),
      ],
      lookAt: [ENEMY_IMPACT_POINT[0], lerp(6.6, 5.4, t), ENEMY_IMPACT_POINT[2]],
      fov: lerp(63, 66, t),
      roll: lerp(-0.022, 0.016, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 3a (660..732): Smoky border aerial pull-back from destroyed enemy ridge back over India
  if (f < SILO_ENTRY_FRAME) {
    const t = smoothEase((f - SCENE2_END) / (SILO_ENTRY_FRAME - SCENE2_END - 1));
    return {
      scene: "scene3_smoke_pullback",
      position: [
        lerp(-26.5, -10.0, t) + shake.x,
        lerp(11.8, 22.0, t) + shake.y,
        lerp(-29.5, -2.0, t),
      ],
      lookAt: [lerp(ENEMY_IMPACT_POINT[0], AGNI5_POS.x, t), lerp(5.4, 5.8, t), lerp(ENEMY_IMPACT_POINT[2], AGNI5_POS.z, t)],
      fov: lerp(66, 68, t),
      roll: lerp(0.016, 0.0, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 3b (732..926): Dramatic low-angle orbit inside reinforced Agni-5 launch silo at (0, +21.5)
  if (f < 926) {
    const t = smoothEase((f - SILO_ENTRY_FRAME) / (926 - SILO_ENTRY_FRAME - 1));
    const angle = lerp(-0.7, 0.55, t);
    const radius = lerp(16.5, 14.5, t);
    const py = lerp(11.5, 6.4, t);
    return {
      scene: "scene3_silo_orbit",
      position: [
        AGNI5_POS.x + Math.sin(angle) * radius + shake.x,
        py + shake.y,
        AGNI5_POS.z + Math.cos(angle) * radius,
      ],
      lookAt: [AGNI5_POS.x, lerp(5.0, 5.8, t), AGNI5_POS.z],
      fov: lerp(64, 60, t),
      roll: lerp(-0.014, 0.014, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 3c (926..969): BASS-DROP ZOOM STRAIGHT ONTO AGNI-5 + LOCKED — 25K BADGE!
  if (f < SCENE3_END) {
    const u = clamp((f - 926) / 11, 0, 1);
    const ease = fastOutEase(u);
    const drift = clamp((f - 937) / 31, 0, 1);
    const radius = lerp(14.5, 16.0, ease) - drift * 0.6;
    const angle = lerp(0.55, 0.0, ease) + drift * 0.07;
    const py = lerp(6.4, 5.5, ease) + drift * 0.4;
    const fov = interpolate(f, [926, 936, 968], [60, 49, 57], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: fastOutEase,
    });
    return {
      scene: "scene3_agni5_reveal",
      position: [
        AGNI5_POS.x + Math.sin(angle) * radius + shake.x,
        py + shake.y,
        AGNI5_POS.z + Math.cos(angle) * radius,
      ],
      lookAt: [AGNI5_POS.x, lerp(5.8, 5.9, ease), AGNI5_POS.z],
      fov,
      roll: 0,
      shakeActive: shake.active,
    };
  }

  // SCENE 4a (969..1260): Heroic wide pullback over India's 20,300+ army formation, waving Tirangas & 7+1 dog-tags!
  if (f < 1260) {
    const t = smoothEase((f - SCENE3_END) / (1260 - SCENE3_END - 1));
    const px = lerp(-1.8, 1.4, Math.sin(t * Math.PI * 0.85));
    const py = lerp(4.8, 6.8, t);
    const pz = lerp(18.5, 24.5, t);
    return {
      scene: "scene4_parade_formation",
      position: [px, py, pz],
      lookAt: [0.0, lerp(3.4, 4.9, t), -3.5],
      fov: lerp(65, 70, t),
      roll: 0,
      shakeActive: false,
    };
  }

  // SCENE 4b (1260..1405): Majestic slow ascending hold onto bold JAI HIND!
  const t = smoothEase((f - 1260) / (DAY10_INDIA_FRAMES - 1261));
  return {
    scene: "scene4_jai_hind",
    position: [lerp(0.6, 0.0, t), lerp(6.8, 6.0, t), lerp(24.5, 22.0, t)],
    lookAt: [0.0, lerp(4.9, 4.5, t), -4.0],
    fov: lerp(70, 66, t),
    roll: 0,
    shakeActive: false,
  };
}

export interface Day10SubtitleItem {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "normal" | "alert" | "gold" | "hero";
}

export const DAY10_SUBTITLES: readonly Day10SubtitleItem[] = [
  { startFrame: 0, endFrame: 138, text: "BORDER RADAR PAR 20+ PAK & CHINA JETS DIKHAI DIYE! ⚠️", emphasis: "alert" },
  { startFrame: 145, endFrame: 205, text: "POORE BASE MEIN LAAL ALERT BAJ UTHA! 🚨", emphasis: "alert" },
  { startFrame: 205, endFrame: 304, text: "DUSHMAN COMMAND POST KI TARAF BADH RAHA THA!", emphasis: "alert" },
  { startFrame: 304, endFrame: 378, text: "S-400 ACTIVE — DUSHMAN JETS HAWA MEIN TABAH! 🛡️", emphasis: "hero" },
  { startFrame: 378, endFrame: 438, text: "AASMAAN MEIN GARJA HUMARA RAFALE! ✈️", emphasis: "hero" },
  { startFrame: 438, endFrame: 516, text: "ZAMEEN SE AAG UGALTA HUA CHHUTA BRAHMOS! 🚀", emphasis: "gold" },
  { startFrame: 516, endFrame: 656, text: "ENEMY RADAR TOWER & LAUNCH PAD TABAH! 💥", emphasis: "gold" },
  { startFrame: 656, endFrame: 766, text: "DUSHMAN KE HOSH UD CHUKE HAIN — ASLI JUNG BAKI HAI!", emphasis: "alert" },
  { startFrame: 766, endFrame: 838, text: "1 TARIKH KO HOGA AAKHRI LIVE FAISLA! 🔴", emphasis: "gold" },
  { startFrame: 838, endFrame: 932, text: "HUMARE PAAS SIRF EK AAKHRI HATHIYAR BAKI HAI...", emphasis: "hero" },
  { startFrame: 932, endFrame: 969, text: "AGNI-5! 🔒 (25K UNLOCK)", emphasis: "gold" },
  { startFrame: 969, endFrame: 1054, text: "20,000+ JAWAN JUD CHUKE HAIN! 🇮🇳", emphasis: "hero" },
  { startFrame: 1054, endFrame: 1156, text: "BAS 5,000 AUR — AGNI-5 UNLOCK HO JAYEGA!", emphasis: "gold" },
  { startFrame: 1156, endFrame: 1254, text: "APNA FARZ NIBHAO — FOLLOW KARKE FAUJ JODO!", emphasis: "hero" },
  { startFrame: 1254, endFrame: 1376, text: "1 TARIKH LIVE JUNG — BIO LINK SE YOUTUBE SUBSCRIBE! ▶️", emphasis: "alert" },
  { startFrame: 1376, endFrame: DAY10_INDIA_FRAMES, text: "JAI HIND! 🇮🇳", emphasis: "gold" },
];

export function getActiveDay10Subtitle(frame: number): Day10SubtitleItem | null {
  for (const s of DAY10_SUBTITLES) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return null;
}

export function getAgni5UnlockProgress(frame: number): { count: number; pct: number } {
  const u = smoothEase(clamp((frame - 969) / 186, 0, 1));
  const count = Math.round(20000 + u * 5000);
  return { count, pct: u * 100 };
}
