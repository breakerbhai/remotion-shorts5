// DAY 11 ("AMERICA'S 10-MISSILE BETRAYAL, ASIF RIDER MARTYRDOM, SPY CAPTURED & RUSSIA ENTRY")
// Exact 67.500s (2025 frames @ 30fps, 1080x1920) synced to public/day11-audio.mp3 (67.474s):
//   Beat 1 (0..145):     America's 10-Missile Surprise Strike from USA ridge
//   Beat 2 (145..320):   Double strike on Asif Rider Post (f=156/164) -> Cracked dog-tag falls (f=230..320)
//   Beat 3 (320..548):   Betrayal & Full Border Face-Off (20,521+ India vs Pak/China/USA + 4 commander tags)
//   Beat 4 (548..775):   S-400 fires 8 rapid interceptors (8/10) -> Flashback to smoldering post (f=690..775)
//   Beat 5 (775..960):   Indian Spy Captured behind barbed wire under sweeping red volumetric cone
//   Beat 6 (960..1100):  America's Warning (low-angle dolly-up on USA ridge & flag)
//   Beat 7 (1100..1342): Russia Emergency Message bass drop (f=1101) -> Allied Russian flank rolls in!
//   Beat 8 (1342..1646): Commander-to-Soldier Follow Order over 20K India + Russia flank + 7+1 dog-tags
//   Beat 9 (1646..2025): Duty Report, Share, 1 Tarikh Live YouTube Subscribe & JAI HIND! finale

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

// Exact speech-synced beat frame boundaries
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
const whipEase = Easing.bezier(0.16, 0.92, 0.24, 1.0);
const fastOutEase = Easing.out(Easing.exp);
const smoothEase = Easing.out(Easing.poly(4));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function getCameraShake(frame: number): { x: number; y: number; active: boolean } {
  let sx = 0;
  let sy = 0;
  let active = false;

  // Launch micro-shakes on US 10-missile salvo
  for (let i = 0; i < US_MISSILES_10.length; i++) {
    const m = US_MISSILES_10[i];
    const age = frame - m.launchFrame;
    if (age >= 0 && age <= 9) {
      const dec = 1 - age / 9;
      sx += Math.sin(frame * 3.8 + i) * 0.14 * dec;
      sy += Math.cos(frame * 4.2 + i) * 0.12 * dec;
      active = true;
    }
    // Sharp micro-shake burst on each of the 8 S-400 mid-air kills
    if (m.interceptedByS400 && m.s400KillFrame !== undefined) {
      const kAge = frame - m.s400KillFrame;
      if (kAge >= 0 && kAge <= 12) {
        const dec = Math.pow(1 - kAge / 12, 1.4);
        sx += Math.sin(frame * 4.1 + i * 1.5) * 0.22 * dec;
        sy += Math.cos(frame * 4.5 + i * 2.1) * 0.18 * dec;
        active = true;
      }
    }
  }

  // Heavy double-impact shake when 2 missiles slam Asif Rider's Command Post!
  for (const hitF of [ASIF_STRIKE_1, ASIF_STRIKE_2]) {
    const age = frame - hitF;
    if (age >= 0 && age <= 42) {
      const dec = Math.pow(1 - age / 42, 1.35);
      sx += Math.sin(frame * 3.7) * 0.42 * dec;
      sy += Math.cos(frame * 4.3) * 0.36 * dec;
      active = true;
    }
  }

  // Russia emergency message bass-drop punch (f=1101)
  if (frame >= RUSSIA_MSG_FRAME && frame < RUSSIA_MSG_FRAME + 20) {
    const dec = Math.pow(1 - (frame - RUSSIA_MSG_FRAME) / 20, 1.5);
    sx += Math.sin(frame * 4.7) * 0.25 * dec;
    sy += Math.cos(frame * 4.2) * 0.26 * dec;
    active = true;
  }

  return { x: clamp(sx, -0.45, 0.45), y: clamp(sy, -0.4, 0.4), active };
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

  // BEAT 1a (0..82): Frame 0 instant opening facing elevated USA ridge launching 10 ballistic missiles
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

  // BEAT 1b (82..145): Rapid whip-pan chase cam locking onto incoming salvo tilting down toward Indian Command Post
  if (f < BEAT1_END) {
    const t = whipEase((f - 82) / 62);
    return {
      beat: "b1_missile_chase",
      position: [lerp(21.5, 4.5, t) + shake.x, lerp(19.5, 10.5, t) + shake.y, lerp(-24.5, 4.5, t)],
      lookAt: [lerp(14.0, 0.0, t), lerp(16.5, 4.2, t), lerp(-42.0, -12.0, t)],
      fov: lerp(68, 64, t),
      roll: lerp(0.015, 0.0, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 2a (145..230): Heavy strike on Asif Rider's Indian Forward Command Post (0, -12.0)
  if (f < ASIF_TAG_FALL_START) {
    const t = smoothEase((f - BEAT1_END) / (ASIF_TAG_FALL_START - BEAT1_END - 1));
    return {
      beat: "b2_post_explosion",
      position: [lerp(4.5, -2.5, t) + shake.x, lerp(10.5, 5.2, t) + shake.y, lerp(4.5, 0.8, t)],
      lookAt: [ASIF_POST_POS.x, lerp(4.2, 3.0, t), ASIF_POST_POS.z],
      fov: lerp(64, 58, t),
      roll: 0,
      shakeActive: shake.active,
    };
  }

  // BEAT 2b (230..320): Solemn slow push-in on Asif Rider's cracked falling dog-tag through swirling smoke & embers
  if (f < BEAT2_END) {
    const t = Easing.inOut(Easing.cubic)((f - ASIF_TAG_FALL_START) / (BEAT2_END - ASIF_TAG_FALL_START - 1));
    return {
      beat: "b2_asif_tag_fall",
      position: [lerp(-2.5, 0.0, t), lerp(5.2, 3.1, t), lerp(0.8, -3.6, t)],
      lookAt: [ASIF_POST_POS.x, lerp(3.0, 2.3, t), ASIF_POST_POS.z],
      fov: lerp(58, 48, t),
      roll: lerp(0.0, -0.012, t),
      shakeActive: false,
    };
  }

  // BEAT 3a (320..445): Wide sweeping high-altitude drone shot revealing ENTIRE Border Face-Off in one frame!
  if (f < 445) {
    const t = whipEase((f - BEAT2_END) / 124);
    return {
      beat: "b3_faceoff_sweep",
      position: [lerp(-18.0, 14.0, t), lerp(24.5, 19.0, t), lerp(18.0, 15.0, t)],
      lookAt: [0.0, lerp(6.8, 6.0, t), lerp(-34.0, -28.0, t)],
      fov: lerp(73, 69, t),
      roll: lerp(-0.02, 0.014, t),
      shakeActive: false,
    };
  }

  // BEAT 3b (445..548): Front command line hold showing 4 large lifted followers_day10.json commander dog-tags
  if (f < BEAT3_END) {
    const t = whipEase((f - 445) / (BEAT3_END - 446));
    return {
      beat: "b3_commanders_hold",
      position: [lerp(14.0, 0.0, Math.min(1, t * 1.5)), lerp(19.0, 5.1, t), lerp(15.0, 22.8, t)],
      lookAt: [0.0, lerp(6.0, 3.6, t), lerp(-28.0, -2.0, t)],
      fov: 68,
      roll: 0,
      shakeActive: false,
    };
  }

  // BEAT 4a (548..690): Upward S-400 tracking shot as 8 interceptors destroy 8 incoming US missiles mid-air!
  if (f < S400_FLASHBACK_START) {
    const t = smoothEase((f - BEAT3_END) / (S400_FLASHBACK_START - BEAT3_END - 1));
    return {
      beat: "b4_s400_intercept",
      position: [lerp(24.5, 3.5, t) + shake.x, lerp(6.2, 14.5, t) + shake.y, lerp(8.0, 12.5, t)],
      lookAt: [lerp(S400_POS.x * 0.55, 0.5, t), lerp(13.0, 21.0, t), lerp(-16.0, -28.0, t)],
      fov: lerp(66, 70, t),
      roll: lerp(-0.02, 0.015, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 4b (690..775): Quick flashback cut to the damaged smoldering Asif Rider command post
  if (f < BEAT4_END) {
    const t = fastOutEase((f - S400_FLASHBACK_START) / (BEAT4_END - S400_FLASHBACK_START - 1));
    return {
      beat: "b4_post_flashback",
      position: [lerp(4.2, -1.8, t), lerp(4.8, 3.4, t), lerp(-1.5, -4.2, t)],
      lookAt: [ASIF_POST_POS.x, 1.85, ASIF_POST_POS.z],
      fov: lerp(56, 50, t),
      roll: -0.015,
      shakeActive: false,
    };
  }

  // BEAT 5 (775..960): Tense low-angle push-in toward Captured Indian Spy silhouette behind barbed wire
  if (f < BEAT5_END) {
    const t = Easing.inOut(Easing.cubic)((f - BEAT4_END) / (BEAT5_END - BEAT4_END - 1));
    const sway = Math.sin(f * 0.08) * 0.14;
    return {
      beat: "b5_spy_captured",
      position: [SPY_BUNKER_POS.x + sway, lerp(2.2, 1.9, t), SPY_BUNKER_POS.z + lerp(11.5, 7.6, t)],
      lookAt: [SPY_BUNKER_POS.x, lerp(1.5, 1.4, t), SPY_BUNKER_POS.z],
      fov: lerp(54, 48, t),
      roll: sway * 0.05,
      shakeActive: false,
    };
  }

  // BEAT 6 (960..1100): Slow imposing low-angle dolly-up on USA elevated ridge & waving American flag
  if (f < BEAT6_END) {
    const t = smoothEase((f - BEAT5_END) / (BEAT6_END - BEAT5_END - 1));
    return {
      beat: "b6_america_warning",
      position: [lerp(18.0, 21.5, t), lerp(4.4, 5.8, t), lerp(-41.0, -43.5, t)],
      lookAt: [18.0, lerp(7.8, 9.2, t), -58.5],
      fov: lerp(62, 56, t),
      roll: 0,
      shakeActive: false,
    };
  }

  // BEAT 7a (1100..1170): Russia Emergency Message bass-drop radar flash transition!
  if (f < RUSSIA_ROLL_START) {
    const t = fastOutEase((f - BEAT6_END) / (RUSSIA_ROLL_START - BEAT6_END - 1));
    return {
      beat: "b7_russia_msg",
      position: [lerp(21.5, 29.5, t) + shake.x, lerp(5.8, 12.0, t) + shake.y, lerp(-43.5, 16.0, t)],
      lookAt: [lerp(18.0, RUSSIA_FLANK_POS.x, t), lerp(9.2, 3.2, t), lerp(-58.5, RUSSIA_FLANK_POS.z, t)],
      fov: interpolate(f, [1100, 1108, 1169], [56, 70, 62], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
      roll: lerp(0.0, -0.02, t),
      shakeActive: shake.active,
    };
  }

  // BEAT 7b (1170..1342): Hero sweeping arc around Russian allied missile flank rolling in with bright headlights!
  if (f < BEAT7_END) {
    const t = smoothEase((f - RUSSIA_ROLL_START) / (BEAT7_END - RUSSIA_ROLL_START - 1));
    const ang = lerp(0.95, -0.35, t);
    const rad = lerp(17.5, 15.8, t);
    return {
      beat: "b7_russia_flank",
      position: [
        RUSSIA_FLANK_POS.x + Math.sin(ang) * rad,
        lerp(5.8, 6.8, t),
        RUSSIA_FLANK_POS.z + Math.cos(ang) * rad,
      ],
      lookAt: [RUSSIA_FLANK_POS.x - 1.5, 2.8, RUSSIA_FLANK_POS.z - 6.0],
      fov: lerp(62, 66, t),
      roll: lerp(-0.02, 0.0, t),
      shakeActive: false,
    };
  }

  // BEAT 8 (1342..1646): Heroic wide pullback over 20K+ India army, Tirangas, Russian flank & 7+1 dog-tags
  if (f < BEAT8_END) {
    const t = whipEase((f - BEAT7_END) / (BEAT8_END - BEAT7_END - 1));
    return {
      beat: "b8_follow_rally",
      position: [lerp(-1.8, 1.4, Math.sin(t * Math.PI * 0.8)), lerp(4.8, 6.8, t), lerp(18.5, 24.5, t)],
      lookAt: [0.0, lerp(3.4, 4.9, t), -3.5],
      fov: lerp(65, 70, t),
      roll: 0,
      shakeActive: false,
    };
  }

  // BEAT 9 (1646..2025): Slow proud drone pullback -> JAI HIND! finale hold
  const t = Easing.inOut(Easing.cubic)((f - BEAT8_END) / (DAY11_INDIA_FRAMES - BEAT8_END - 1));
  return {
    beat: "b9_final_cta",
    position: [lerp(0.8, 0.0, t), lerp(6.8, 8.8, t), lerp(24.5, 29.0, t)],
    lookAt: [0.0, lerp(4.9, 5.2, t), -8.5],
    fov: lerp(70, 66, t),
    roll: 0,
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
