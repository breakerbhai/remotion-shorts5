// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K") CINEMATIC DRONE TIMELINE
// Exact 46.833s (1405 frames @ 30fps, 1080x1920) synced to public/day10-audio.mp3:
//   Scene 1 (0..304):    Red Alert & Radar Lock (Frame 0 flash, 24 enemy blips, 4 Radar OP dog-tags)
//   Scene 2 (304..660):  Twin Rafale Chase (2 Pilots) -> BrahMos Launch (3 Crew) -> Tower Explosion
//   Scene 3 (660..969):  Smoky Pullback -> Underground Agni-5 Silo -> Bass-drop reveal @ f=936
//   Scene 4 (969..1405): Hero Parade Deck, 3D Waving Tiranga, 7 Reserve dog-tags, 20K->25K bar & Jai Hind

import { Easing, interpolate } from "remotion";
import { DAY10_EXACT_FRAMES } from "./voRms";
import {
  BRAHMOS_POS,
  ENEMY_IMPACT_POINT,
  PARADE_CENTER,
  RADAR_DOME_POS,
  SILO_CENTER,
} from "./crowdLayout";

export const DAY10_INDIA_WIDTH = 1080;
export const DAY10_INDIA_HEIGHT = 1920;
export const DAY10_INDIA_FPS = 30;
export const DAY10_INDIA_FRAMES = DAY10_EXACT_FRAMES; // 1405 frames (46.833s)

export const SCENE1_END = 304;
export const RAFALE_START = 304;
export const RAFALE_END = 430;
export const BRAHMOS_LAUNCH_FRAME = 448;
export const BRAHMOS_IMPACT_FRAME = 565;
export const SCENE2_END = 660;
export const SILO_ENTRY_FRAME = 732;
export const AGNI5_BASSDROP_FRAME = 936;
export const SCENE3_END = 969;
export const JAI_HIND_FRAME = 1380;

export type Day10SceneId =
  | "scene1_radar_hook"
  | "scene1_ops_focus"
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
const smoothEase = Easing.inOut(Easing.cubic);
const fastOutEase = Easing.out(Easing.cubic);

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Smooth twin Rafale flight path (both jets staggered vertically by 3.0m for crystal-clear dog-tags!)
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
  const e = smoothEase(u);

  const zLead = lerp(2.0, -34.0, e);
  const climb = Math.sin(u * Math.PI) * 1.4;
  const j1x = -2.2 + Math.sin(u * Math.PI * 1.5) * 0.45;
  const j1y = 29.2 + climb + u * 1.2;
  const j1z = zLead;

  const j2x = 2.2 - Math.sin(u * Math.PI * 1.5) * 0.35;
  const j2y = 26.2 + climb + u * 1.1;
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

// Smooth quadratic Bezier trajectory for BrahMos counter-attack missile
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
      pos: [BRAHMOS_POS.x, 3.2, BRAHMOS_POS.z],
      ahead: [BRAHMOS_POS.x, 6.2, BRAHMOS_POS.z - 2.0],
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
    // Vertical punch up then blazing dive into enemy forward radar tower
    const p0x = BRAHMOS_POS.x;
    const p0y = 2.6;
    const p0z = BRAHMOS_POS.z;

    const p1x = BRAHMOS_POS.x + 1.4;
    const p1y = 22.5;
    const p1z = -20.5;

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

  // Subtle alarm pulse shake in Scene 1 red alert (f=145..295)
  if (frame >= 145 && frame < 295) {
    const pulse = Math.pow(Math.max(0, Math.sin((frame - 145) * 0.22)), 6);
    if (pulse > 0.15) {
      sx += Math.sin(frame * 2.8) * 0.09 * pulse;
      sy += Math.cos(frame * 3.2) * 0.09 * pulse;
      active = true;
    }
  }

  // Sonic boom rumble on Rafale pass (f=378..402)
  if (frame >= 378 && frame < 402) {
    const decay = 1 - (frame - 378) / 24;
    sx += Math.sin(frame * 3.1) * 0.14 * decay;
    sy += Math.cos(frame * 3.7) * 0.11 * decay;
    active = true;
  }

  // Ignition vibration during BrahMos launch (f=448..480)
  if (frame >= BRAHMOS_LAUNCH_FRAME && frame < BRAHMOS_LAUNCH_FRAME + 32) {
    const decay = 1 - (frame - BRAHMOS_LAUNCH_FRAME) / 32;
    sx += Math.sin(frame * 3.9) * 0.16 * decay;
    sy += Math.cos(frame * 4.2) * 0.16 * decay;
    active = true;
  }

  // Heavy cinematic shake on enemy radar tower explosion (f=565..612)
  if (frame >= BRAHMOS_IMPACT_FRAME && frame < BRAHMOS_IMPACT_FRAME + 48) {
    const decay = 1 - (frame - BRAHMOS_IMPACT_FRAME) / 48;
    sx += Math.sin(frame * 3.4) * 0.34 * decay;
    sy += Math.cos(frame * 4.1) * 0.28 * decay;
    active = true;
  }

  // Bass drop punch right on "AGNI-5!" (f=936..956)
  if (frame >= AGNI5_BASSDROP_FRAME && frame < AGNI5_BASSDROP_FRAME + 20) {
    const decay = 1 - (frame - AGNI5_BASSDROP_FRAME) / 20;
    sx += Math.sin(frame * 4.3) * 0.15 * decay;
    sy += Math.cos(frame * 3.7) * 0.18 * decay;
    active = true;
  }

  return { x: clamp(sx, -0.4, 0.4), y: clamp(sy, -0.35, 0.35), active };
}

export function day10Camera(frame: number): Day10CameraState {
  const f = clamp(frame, 0, DAY10_INDIA_FRAMES - 1);
  const shake = getCameraShake(f);

  // SCENE 1 (0..304): Sweeping aerial drone orbit over holographic radar -> Smooth hold on 4 Radar OP dog-tags
  if (f < 145) {
    const t = smoothEase(f / 144);
    const angle = lerp(-0.55, 0.38, t);
    const radius = lerp(19.0, 21.5, t);
    const px = RADAR_DOME_POS.x + Math.sin(angle) * radius;
    const pz = RADAR_DOME_POS.z + Math.cos(angle) * radius;
    const py = lerp(10.8, 8.6, t);
    return {
      scene: "scene1_radar_hook",
      position: [px + shake.x, py + shake.y, pz],
      lookAt: [RADAR_DOME_POS.x, lerp(4.0, 3.6, t), RADAR_DOME_POS.z + 1.2],
      fov: lerp(66, 65, t),
      roll: lerp(-0.02, 0.015, t),
      shakeActive: shake.active,
    };
  }

  if (f < SCENE1_END) {
    const t = smoothEase((f - 145) / (SCENE1_END - 146));
    // Smoothly glides right onto dead-center radar operator focus hold so all 4 large dog-tags are unmistakable!
    const px = lerp(RADAR_DOME_POS.x + Math.sin(0.38) * 21.5, 0.0, Math.min(1, t * 1.45));
    const pz = lerp(RADAR_DOME_POS.z + Math.cos(0.38) * 21.5, 22.8, t);
    const py = lerp(8.6, 5.1, t);
    return {
      scene: "scene1_ops_focus",
      position: [px + shake.x, py + shake.y, pz],
      lookAt: [0.0, lerp(3.6, 3.1, t), lerp(-2.3, 2.5, t)],
      fov: lerp(65, 68, t),
      roll: lerp(0.015, 0.0, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2a (304..430): Fast low-angle chase drone behind twin Rafale jets + Pilot dog-tags
  if (f < RAFALE_END) {
    const rp = getRafalePairPose(f);
    const midX = (rp.jet1Pos[0] + rp.jet2Pos[0]) * 0.5;
    const midY = (rp.jet1Pos[1] + rp.jet2Pos[1]) * 0.5;
    const midZ = (rp.jet1Pos[2] + rp.jet2Pos[2]) * 0.5;
    const sway = Math.sin(rp.progress * Math.PI * 1.3) * 1.1;
    return {
      scene: "scene2_rafale_chase",
      position: [midX + sway + shake.x, midY + 1.4 + shake.y, midZ + 17.5],
      lookAt: [midX, midY + 0.65, midZ - 2.0],
      fov: lerp(66, 68, rp.progress),
      roll: -rp.bank * 0.14,
      shakeActive: shake.active,
    };
  }

  // SCENE 2b (430..492): Clean hold on BrahMos battery & 3 Crew dog-tags + ignition eruption at f=448!
  if (f < 492) {
    const t = smoothEase((f - RAFALE_END) / 61);
    const px = lerp(BRAHMOS_POS.x - 1.2, BRAHMOS_POS.x + 1.0, t);
    const py = lerp(5.4, 7.6, t);
    const pz = lerp(22.2, 21.0, t);
    const lookY = lerp(2.6, 5.2, clamp((f - 450) / 42, 0, 1));
    return {
      scene: "scene2_brahmos_crew",
      position: [px + shake.x, py + shake.y, pz],
      lookAt: [BRAHMOS_POS.x, lookY, BRAHMOS_POS.z + 1.0],
      fov: lerp(68, 66, t),
      roll: lerp(-0.012, 0.01, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2c (492..565): Dynamic vertical tracking drone following the blazing BrahMos arc into enemy pad!
  if (f < BRAHMOS_IMPACT_FRAME) {
    const mp = getBrahMosMissilePose(f);
    const t = smoothEase((f - 492) / (BRAHMOS_IMPACT_FRAME - 493));
    const camX = lerp(BRAHMOS_POS.x + 1.0, -16.5, t);
    const camY = lerp(7.6, 13.0, t);
    const camZ = lerp(21.0, -31.5, t);
    return {
      scene: "scene2_brahmos_track",
      position: [camX + shake.x, camY + shake.y, camZ],
      lookAt: [
        lerp(mp.pos[0], ENEMY_IMPACT_POINT[0], t * 0.45),
        lerp(mp.pos[1], ENEMY_IMPACT_POINT[1] + 1.5, t * 0.45),
        lerp(mp.pos[2], ENEMY_IMPACT_POINT[2], t * 0.45),
      ],
      fov: lerp(66, 62, t),
      roll: lerp(0.01, -0.025, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 2d (565..660): Massive Enemy Forward Radar Tower & Launch Pad fireball explosion orbit!
  if (f < SCENE2_END) {
    const t = smoothEase((f - BRAHMOS_IMPACT_FRAME) / (SCENE2_END - BRAHMOS_IMPACT_FRAME - 1));
    return {
      scene: "scene2_enemy_impact",
      position: [
        lerp(-16.5, -35.0, t) + shake.x,
        lerp(13.0, 12.2, t) + shake.y,
        lerp(-31.5, -30.5, t),
      ],
      lookAt: [ENEMY_IMPACT_POINT[0], lerp(6.7, 5.4, t), ENEMY_IMPACT_POINT[2]],
      fov: lerp(62, 65, t),
      roll: lerp(-0.025, 0.018, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 3a (660..732): Smooth high-altitude aerial pullback over smoky battlefield before silo cut
  if (f < SILO_ENTRY_FRAME) {
    const t = smoothEase((f - SCENE2_END) / (SILO_ENTRY_FRAME - SCENE2_END - 1));
    return {
      scene: "scene3_smoke_pullback",
      position: [
        lerp(-35.0, -20.0, t) + shake.x,
        lerp(12.2, 23.0, t) + shake.y,
        lerp(-30.5, -18.0, t),
      ],
      lookAt: [ENEMY_IMPACT_POINT[0], lerp(5.4, 4.5, t), ENEMY_IMPACT_POINT[2]],
      fov: lerp(65, 68, t),
      roll: lerp(0.018, 0.0, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 3b (732..926): Dark-lit high-security underground Agni-5 Silo circular orbit drone shot
  if (f < 926) {
    const t = smoothEase((f - SILO_ENTRY_FRAME) / (926 - SILO_ENTRY_FRAME - 1));
    const angle = lerp(-0.75, 0.65, t);
    const radius = lerp(13.2, 12.0, t);
    const py = lerp(14.5, 9.2, t);
    return {
      scene: "scene3_silo_orbit",
      position: [
        SILO_CENTER.x + Math.sin(angle) * radius + shake.x,
        py + shake.y,
        SILO_CENTER.z + Math.cos(angle) * radius,
      ],
      lookAt: [SILO_CENTER.x, lerp(6.8, 7.6, t), SILO_CENTER.z],
      fov: lerp(66, 62, t),
      roll: lerp(-0.015, 0.015, t),
      shakeActive: shake.active,
    };
  }

  // SCENE 3c (926..969): BASS-DROP DRAMATIC ZOOM-IN -> REVEAL AGNI-5 AT f=936!
  if (f < SCENE3_END) {
    const u = clamp((f - 926) / 14, 0, 1);
    const revealEase = fastOutEase(u);
    const drift = clamp((f - 940) / 28, 0, 1);
    const radius = lerp(12.0, 14.6, revealEase) - drift * 0.6;
    const angle = lerp(0.65, 0.0, revealEase) + drift * 0.08;
    const py = lerp(9.2, 6.4, revealEase) + drift * 0.8;
    const fov = interpolate(f, [926, 936, 968], [62, 54, 60], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: fastOutEase,
    });
    return {
      scene: "scene3_agni5_reveal",
      position: [
        SILO_CENTER.x + Math.sin(angle) * radius + shake.x,
        py + shake.y,
        SILO_CENTER.z + Math.cos(angle) * radius,
      ],
      lookAt: [SILO_CENTER.x, lerp(7.6, 7.8, revealEase), SILO_CENTER.z],
      fov,
      roll: 0,
      shakeActive: shake.active,
    };
  }

  // SCENE 4a (969..1260): Heroic wide drone pullback showcasing Army Squad, 3D waving Tiranga & all 7+1 readable dog-tags!
  if (f < 1260) {
    const t = smoothEase((f - SCENE3_END) / (1260 - SCENE3_END - 1));
    const px = lerp(-1.8, 1.4, Math.sin(t * Math.PI * 0.85));
    const py = lerp(4.8, 6.6, t);
    const pz = lerp(83.5, 89.0, t);
    return {
      scene: "scene4_parade_formation",
      position: [px, py, pz],
      lookAt: [PARADE_CENTER.x, lerp(3.4, 4.9, t), PARADE_CENTER.z - 2.0],
      fov: lerp(65, 69, t),
      roll: 0,
      shakeActive: false,
    };
  }

  // SCENE 4b (1260..1405): Majestic slow ascending hold onto bold JAI HIND!
  const t = smoothEase((f - 1260) / (DAY10_INDIA_FRAMES - 1261));
  return {
    scene: "scene4_jai_hind",
    position: [lerp(0.6, 0.0, t), lerp(6.6, 5.9, t), lerp(89.0, 86.2, t)],
    lookAt: [PARADE_CENTER.x, lerp(4.9, 4.6, t), PARADE_CENTER.z - 2.2],
    fov: lerp(69, 66, t),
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

// Exact frame-synced Hindi/Hinglish subtitles matching the actual ElevenLabs speech timestamps!
export const DAY10_SUBTITLES: readonly Day10SubtitleItem[] = [
  { startFrame: 0, endFrame: 138, text: "BORDER RADAR PAR 20+ PAK & CHINA JETS DIKHAI DIYE! ⚠️", emphasis: "alert" },
  { startFrame: 145, endFrame: 205, text: "POORE BASE MEIN LAAL ALERT BAJ UTHA! 🚨", emphasis: "alert" },
  { startFrame: 205, endFrame: 304, text: "DUSHMAN COMMAND POST KI TARAF BADH RAHA THA!", emphasis: "alert" },
  { startFrame: 304, endFrame: 368, text: "LEKIN JAISE HI WOH RANGE MEIN AAYE...", emphasis: "gold" },
  { startFrame: 368, endFrame: 430, text: "AASMAAN MEIN GARJA HUMARA RAFALE! ✈️", emphasis: "hero" },
  { startFrame: 430, endFrame: 516, text: "ZAMEEN SE AAG UGALTA HUA CHHUTA BRAHMOS! 🚀", emphasis: "gold" },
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
  // Dynamically fills 20,000 -> 25,000 during Scene 4 (f=969..1155), then holds pulse at 20,000 -> 25,000 target!
  const u = smoothEase(clamp((frame - 969) / 186, 0, 1));
  const count = Math.round(20000 + u * 5000);
  return { count, pct: u * 100 };
}
