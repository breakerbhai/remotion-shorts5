// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// Complete visual-clarity & continuous-motion camera patch (exact 2025 frames @ 30fps = 67.500s):
//   - Beat 2: Pulled-back elevated 3/4 view of Asif Rider's command post (ZERO clipping into sandbag/wall!)
//   - Beat 4: Clear sky angle framing all 8 S-400 mid-air missile kills
//   - Beat 5: Tight close-up of captured Indian Spy behind thin dark barbed-wire mesh
//   - Beat 7: Clear unobstructed hero arc showcasing Russian flag + launchers rolling in with headlights
//   - Beat 8 & 9: Continuous smooth drone orbit + slow heroic pullback (ZERO 22-second static freeze!)

import { Easing, interpolate } from "remotion";
import { DAY11_EXACT_FRAMES } from "./voRms";
import {
  ASIF_POST_POS,
  RUSSIA_FLANK_POS,
  S400_POS,
  SPY_BUNKER_POS,
  US_MISSILES_10,
} from "./crowdLayout";

export const DAY11_INDIA_WIDTH = 1080;
export const DAY11_INDIA_HEIGHT = 1920;
export const DAY11_INDIA_FPS = 30;
export const DAY11_INDIA_FRAMES = DAY11_EXACT_FRAMES; // 2025 frames (67.500s)

export const BEAT1_END = 145;
export const ASIF_STRIKE_1 = 156;
export const ASIF_STRIKE_2 = 164;
export const ASIF_TAG_FALL_START = 230;
export const BEAT2_END = 320;
export const BEAT3_END = 548;
export const S400_FLASHBACK_START = 690;
export const BEAT4_END = 775;
export const BEAT5_END = 960;
export const BEAT6_END = 1100;
export const RUSSIA_MSG_FRAME = 1101;
export const RUSSIA_ROLL_START = 1170;
export const BEAT7_END = 1342;
export const BEAT8_END = 1646;
export const CTA_SHARE_FRAME = 1765;
export const CTA_YT_FRAME = 1848;
export const JAI_HIND_FRAME = 1995;

export type Day11BeatId =
  | "b1_usa_launch"
  | "b1_missile_chase"
  | "b2_post_explosion"
  | "b2_asif_tag_fall"
  | "b3_faceoff_sweep"
  | "b3_commanders_hold"
  | "b4_s400_intercept"
  | "b4_post_flashback"
  | "b5_spy_captured"
  | "b6_america_warning"
  | "b7_russia_msg"
  | "b7_russia_flank"
  | "b8_follow_rally"
  | "b9_final_cta";

export interface Day11CameraState {
  beat: Day11BeatId;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  roll: number;
  shakeActive: boolean;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const whipEase = Easing.bezier(0.18, 0.9, 0.28, 1.0);
const gentleEase = Easing.inOut(Easing.sin);
const fastOutEase = Easing.out(Easing.exp);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function getCameraShake(frame: number): { x: number; y: number; active: boolean } {
  let sx = 0;
  let sy = 0;
  let active = false;

  for (let i = 0; i < US_MISSILES_10.length; i++) {
    const m = US_MISSILES_10[i];
    const age = frame - m.launchFrame;
    if (age >= 0 && age <= 9) {
      const dec = 1 - age / 9;
      sx += Math.sin(frame * 3.8 + i) * 0.14 * dec;
      sy += Math.cos(frame * 4.2 + i) * 0.12 * dec;
      active = true;
    }
    if (m.interceptedByS400 && m.s400KillFrame !== undefined) {
      const kAge = frame - m.s400KillFrame;
      if (kAge >= 0 && kAge <= 12) {
        const dec = Math.pow(1 - kAge / 12, 1.4);
        sx += Math.sin(frame * 4.1 + i * 1.5) * 0.2 * dec;
        sy += Math.cos(frame * 4.5 + i * 2.1) * 0.18 * dec;
        active = true;
      }
    }
  }

  for (const hitF of [ASIF_STRIKE_1, ASIF_STRIKE_2]) {
    const age = frame - hitF;
    if (age >= 0 && age <= 40) {
      const dec = Math.pow(1 - age / 40, 1.35);
      sx += Math.sin(frame * 3.7) * 0.36 * dec;
      sy += Math.cos(frame * 4.3) * 0.3 * dec;
      active = true;
    }
  }

  if (frame >= RUSSIA_MSG_FRAME && frame < RUSSIA_MSG_FRAME + 20) {
    const dec = Math.pow(1 - (frame - RUSSIA_MSG_FRAME) / 20, 1.5);
    sx += Math.sin(frame * 4.7) * 0.24 * dec;
    sy += Math.cos(frame * 4.2) * 0.24 * dec;
    active = true;
  }

  return { x: clamp(sx, -0.4, 0.4), y: clamp(sy, -0.35, 0.35), active };
}

export function getS400KillCount(frame: number): number {
  let kills = 0;
  for (const m of US_MISSILES_10) {
    if (m.interceptedByS400 && m.s400KillFrame !== undefined && frame >= m.s400KillFrame) {
      kills++;
    }
  }
  return kills;
}

export function day11Camera(frame: number): Day11CameraState {
  const f = clamp(frame, 0, DAY11_INDIA_FRAMES - 1);
  const shake = getCameraShake(f);

  // BEAT 1a (0..82): Frame 0 opening facing elevated USA ridge launching 10 nosecone-forward ballistic missiles
  if (f < 82) {
    const t = whipEase(f / 81);
    return {
      beat: "b1_usa_launch",
      position: [lerp(12.0, 21.5, t) + shake.x, lerp(16.0, 19.5, t) + shake.y, lerp(-16.0, -24.5, t)],
      lookAt: [lerp(18.5, 14.0, t), lerp(8.5, 16.5, t), lerp(-54.8, -42.0, t)],
      fov: lerp(70, 68, t),
      roll: lerp(-0.02, 0.015, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 1b (82..145): Rapid whip-pan chase cam locking onto incoming salvo toward Asif Post
  if (f < BEAT1_END) {
    const t = whipEase((f - 82) / 62);
    return {
      beat: "b1_missile_chase",
      position: [lerp(21.5, -7.2, t) + shake.x, lerp(19.5, 9.2, t) + shake.y, lerp(-24.5, 1.5, t)],
      lookAt: [lerp(14.0, 0.0, t), lerp(16.5, 3.0, t), lerp(-42.0, -12.0, t)],
      fov: lerp(68, 62, t),
      roll: lerp(0.015, 0.0, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 2a (145..230): Clear elevated 3/4 view of Asif Rider's sandbag command post during double strike!
  if (f < ASIF_TAG_FALL_START) {
    const t = gentleEase((f - BEAT1_END) / (ASIF_TAG_FALL_START - BEAT1_END - 1));
    return {
      beat: "b2_post_explosion",
      position: [lerp(-7.2, -5.8, t) + shake.x, lerp(9.2, 6.8, t) + shake.y, lerp(1.5, -1.2, t)],
      lookAt: [ASIF_POST_POS.x, lerp(3.0, 2.8, t), ASIF_POST_POS.z],
      fov: lerp(62, 56, t),
      roll: 0,
      shakeActive: shake.active,
    };
  }

  // BEAT 2b (230..320): Solemn clear 3/4 slow push-in on Asif Rider's cracked falling dog-tag (NO wall clipping!)
  if (f < BEAT2_END) {
    const t = gentleEase((f - ASIF_TAG_FALL_START) / (BEAT2_END - ASIF_TAG_FALL_START - 1));
    return {
      beat: "b2_asif_tag_fall",
      position: [lerp(-5.8, -3.4, t), lerp(6.8, 5.2, t), lerp(-1.2, -3.0, t)],
      lookAt: [ASIF_POST_POS.x, lerp(2.8, 2.7, t), ASIF_POST_POS.z],
      fov: lerp(56, 50, t),
      roll: lerp(0.0, -0.012, t),
      shakeActive: false,
    };
  }

  // BEAT 3a (320..445): Wide sweeping high-altitude drone shot revealing ENTIRE Border Face-Off
  if (f < 445) {
    const t = gentleEase((f - BEAT2_END) / 124);
    return {
      beat: "b3_faceoff_sweep",
      position: [lerp(-18.0, 14.0, t), lerp(24.5, 19.0, t), lerp(18.0, 15.0, t)],
      lookAt: [0.0, lerp(6.8, 6.0, t), lerp(-34.0, -28.0, t)],
      fov: lerp(73, 69, t),
      roll: lerp(-0.02, 0.014, t),
      shakeActive: false,
    };
  }

  // BEAT 3b (445..548): Smooth front command hold showing 4 large lifted commander dog-tags
  if (f < BEAT3_END) {
    const t = gentleEase((f - 445) / (BEAT3_END - 446));
    return {
      beat: "b3_commanders_hold",
      position: [lerp(14.0, 0.0, Math.min(1, t * 1.4)), lerp(19.0, 5.1, t), lerp(15.0, 22.8, t)],
      lookAt: [0.0, lerp(6.0, 3.6, t), lerp(-28.0, -2.0, t)],
      fov: 68,
      roll: 0,
      shakeActive: false,
    };
  }

  // BEAT 4a (548..690): Crystal-clear upward sky view watching all 8 S-400 interceptors kill 8 US missiles mid-air!
  if (f < S400_FLASHBACK_START) {
    const t = gentleEase((f - BEAT3_END) / (S400_FLASHBACK_START - BEAT3_END - 1));
    return {
      beat: "b4_s400_intercept",
      position: [lerp(24.0, 3.0, t) + shake.x, lerp(6.5, 13.5, t) + shake.y, lerp(8.5, 15.0, t)],
      lookAt: [lerp(S400_POS.x * 0.45, 0.5, t), lerp(14.0, 21.5, t), lerp(-18.0, -26.5, t)],
      fov: lerp(68, 72, t),
      roll: lerp(-0.016, 0.012, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 4b (690..775): Clear elevated flashback to the smoldering Asif Rider post (NO wall clip!)
  if (f < BEAT4_END) {
    const t = gentleEase((f - S400_FLASHBACK_START) / (BEAT4_END - S400_FLASHBACK_START - 1));
    return {
      beat: "b4_post_flashback",
      position: [lerp(-5.2, 4.4, t), lerp(6.6, 5.8, t), lerp(-2.2, -2.5, t)],
      lookAt: [ASIF_POST_POS.x, 2.2, ASIF_POST_POS.z],
      fov: lerp(56, 52, t),
      roll: -0.012,
      shakeActive: false,
    };
  }

  // BEAT 5 (775..960): Tight dramatic close-up of Captured Indian Spy silhouette behind thin dark barbed wire
  if (f < BEAT5_END) {
    const t = gentleEase((f - BEAT4_END) / (BEAT5_END - BEAT4_END - 1));
    const sway = Math.sin(f * 0.07) * 0.1;
    return {
      beat: "b5_spy_captured",
      position: [SPY_BUNKER_POS.x + sway, lerp(2.05, 1.85, t), SPY_BUNKER_POS.z + lerp(6.8, 5.1, t)],
      lookAt: [SPY_BUNKER_POS.x, lerp(1.75, 1.68, t), SPY_BUNKER_POS.z],
      fov: lerp(50, 44, t),
      roll: sway * 0.04,
      shakeActive: false,
    };
  }

  // BEAT 6 (960..1100): Imposing low-angle dolly-up on USA elevated ridge & waving American flag
  if (f < BEAT6_END) {
    const t = gentleEase((f - BEAT5_END) / (BEAT6_END - BEAT5_END - 1));
    return {
      beat: "b6_america_warning",
      position: [lerp(16.0, 22.0, t), lerp(4.6, 6.2, t), lerp(-40.5, -43.0, t)],
      lookAt: [18.0, lerp(7.8, 9.2, t), -58.5],
      fov: lerp(62, 56, t),
      roll: 0,
      shakeActive: false,
    };
  }

  // BEAT 7a (1100..1170): Russia Emergency Message bass-drop radar flash transition
  if (f < RUSSIA_ROLL_START) {
    const t = fastOutEase((f - BEAT6_END) / (RUSSIA_ROLL_START - BEAT6_END - 1));
    return {
      beat: "b7_russia_msg",
      position: [lerp(22.0, 28.5, t) + shake.x, lerp(6.2, 11.2, t) + shake.y, lerp(-43.0, 15.0, t)],
      lookAt: [lerp(18.0, RUSSIA_FLANK_POS.x, t), lerp(9.2, 3.6, t), lerp(-58.5, RUSSIA_FLANK_POS.z - 4.0, t)],
      fov: interpolate(f, [1100, 1108, 1169], [56, 70, 62], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      roll: lerp(0.0, -0.018, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 7b (1170..1342): Clear hero sweeping arc around Russian flag & missile flank (ZERO dust occlusion!)
  if (f < BEAT7_END) {
    const t = gentleEase((f - RUSSIA_ROLL_START) / (BEAT7_END - RUSSIA_ROLL_START - 1));
    const ang = lerp(0.95, -0.25, t);
    const rad = lerp(18.5, 16.5, t);
    return {
      beat: "b7_russia_flank",
      position: [
        RUSSIA_FLANK_POS.x + Math.sin(ang) * rad,
        lerp(5.8, 7.6, t),
        RUSSIA_FLANK_POS.z + Math.cos(ang) * rad,
      ],
      lookAt: [RUSSIA_FLANK_POS.x - 1.5, 3.2, RUSSIA_FLANK_POS.z - 6.5],
      fov: lerp(62, 66, t),
      roll: lerp(-0.018, 0.0, t),
      shakeActive: false,
    };
  }

  // BEAT 8 (1342..1646): CONTINUOUS smooth drone orbit & heroic pullback (NO static freeze!)
  if (f < BEAT8_END) {
    const u = (f - BEAT7_END) / (BEAT8_END - BEAT7_END - 1);
    const ang = lerp(-0.34, 0.28, gentleEase(u));
    const rad = lerp(22.5, 27.5, u);
    return {
      beat: "b8_follow_rally",
      position: [Math.sin(ang) * rad, lerp(5.4, 7.6, u), -2.0 + Math.cos(ang) * rad],
      lookAt: [lerp(-0.5, 0.6, u), lerp(4.2, 4.9, u), -4.5],
      fov: lerp(67, 70, u),
      roll: Math.sin(u * Math.PI) * 0.014,
      shakeActive: false,
    };
  }

  // BEAT 9 (1646..2025): Continuing smooth sweeping drone orbit + slow heroic pullback right through "Jai Hind!"
  const u = (f - BEAT8_END) / (DAY11_INDIA_FRAMES - BEAT8_END - 1);
  const ang = lerp(0.28, -0.22, gentleEase(u));
  const rad = lerp(27.5, 35.5, u);
  return {
    beat: "b9_final_cta",
    position: [Math.sin(ang) * rad, lerp(7.6, 12.2, u), -2.0 + Math.cos(ang) * rad],
    lookAt: [lerp(0.6, 0.0, u), lerp(4.9, 5.4, u), lerp(-4.5, -14.0, u)],
    fov: lerp(70, 66, u),
    roll: -Math.sin(u * Math.PI) * 0.012,
    shakeActive: false,
  };
}

export interface Day11SubtitleItem {
  startFrame: number;
  endFrame: number;
  text: string;
  emphasis?: "normal" | "alert" | "gold" | "hero";
}

export const DAY11_SUBTITLES: readonly Day11SubtitleItem[] = [
  { startFrame: 0, endFrame: 120, text: "ACHANAK AMERICA NE 10 MISSILE CHHOD DI! 🚨", emphasis: "alert" },
  { startFrame: 120, endFrame: 235, text: "AUR US HAMLE MEIN COMMANDER ASIF RIDER...", emphasis: "alert" },
  { startFrame: 235, endFrame: 300, text: "SHAHEED HO GAYA! 💔🇮🇳", emphasis: "alert" },
  { startFrame: 300, endFrame: 418, text: "1 TARIKH SE PEHLE KOI JUNG NAHI HONI THI!", emphasis: "gold" },
  { startFrame: 418, endFrame: 548, text: "AMERICA NE PEETH PEECHE DHOKHA DIYA! ⚠️", emphasis: "alert" },
  { startFrame: 548, endFrame: 662, text: "S-400 NE 8 MISSILE HAWA MEIN RAAKH KAR DI! 🛡️", emphasis: "hero" },
  { startFrame: 662, endFrame: 775, text: "PAR 2 MISSILE ASIF RIDER KE POST PAR JA GIRI!", emphasis: "alert" },
  { startFrame: 775, endFrame: 960, text: "HUMARA SABSE BHAROSEMAND JASOOS PAKDA GAYA! 🚨", emphasis: "alert" },
  { startFrame: 960, endFrame: 1100, text: "AMERICA: 'AB BHARAT KO KOI NAHI BACHA SAKTA!'", emphasis: "alert" },
  { startFrame: 1100, endFrame: 1208, text: "BORDER PAR AAYA RUSSIA KA EMERGENCY MESSAGE! 🇷🇺", emphasis: "gold" },
  { startFrame: 1208, endFrame: 1342, text: "RUSSIA APNI KHATARNAK MISSILE LEKAR UTAR CHUKA HAI!", emphasis: "hero" },
  { startFrame: 1342, endFrame: 1470, text: "ASIF RIDER KA BADLA — NAYE COMMANDERS CHAHIYE!", emphasis: "gold" },
  { startFrame: 1470, endFrame: 1646, text: "JAWANON! ABHI FOLLOW KARO! 🇮🇳", emphasis: "hero" },
  { startFrame: 1646, endFrame: 1765, text: "COMMENT: NAAM + JAI HIND LIKH KAR DUTY REPORT KARO!", emphasis: "gold" },
  { startFrame: 1765, endFrame: 1848, text: "ISSE APNE HAR DOST TAK SHARE KARO! 🔥", emphasis: "hero" },
  { startFrame: 1848, endFrame: 1995, text: "1 TARIKH LIVE JUNG — BIO LINK SE YT SUBSCRIBE! ▶️", emphasis: "alert" },
  { startFrame: 1995, endFrame: DAY11_INDIA_FRAMES, text: "JAI HIND! 🇮🇳", emphasis: "gold" },
];

export function getActiveDay11Subtitle(frame: number): Day11SubtitleItem | null {
  for (const s of DAY11_SUBTITLES) {
    if (frame >= s.startFrame && frame < s.endFrame) return s;
  }
  return null;
}
