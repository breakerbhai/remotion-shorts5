// NEW YEAR 2027 LIVE PROMO — CONSTANTS & EASING HELPERS
// 1080x1920 @ 30fps | Exact 33.0s = 990 frames

import { Easing } from "remotion";

export const NEW_YEAR_PROMO_WIDTH = 1080;
export const NEW_YEAR_PROMO_HEIGHT = 1920;
export const NEW_YEAR_PROMO_FPS = 30;
export const NEW_YEAR_PROMO_FRAMES = 990;

// Exact 5-beat timeline synced to voiceover
export const S1_END = 150;   // 00:00 - 00:05: Happy New Year 2027 -> Mithai nahi, Baarood!
export const S1_SWAP = 84;   // 00:02.8: Transition to "MITHAI NAHI, BAAROOD!"
export const S2_END = 330;   // 00:05 - 00:11: Aaj 1 January 2:00 PM LIVE - Day 13 Mega Battle
export const S3_END = 540;   // 00:11 - 00:18: Instagram 36,000+ & KALI-5000 90% (4,000 to go)
export const S4_END = 750;   // 00:18 - 00:25: Live video ready & YouTube 215+ subscribers
export const S5_END = 990;   // 00:25 - 00:33: Subscribe + Bell + 2:00 PM Live -> Jai Hind!
export const S5_FINALE = 888;// 00:29.6 - 00:33.0: Final clean "COMMENT: JAI HIND" hold

// Bright celebratory color palette (Golden New Year + Neon Cyan + Tricolor)
export const COLORS = {
  gold: "#ffd700",
  amber: "#ff9900",
  cyan: "#00e5ff",
  saffron: "#ff9933",
  white: "#ffffff",
  green: "#138808",
  red: "#ff2a4b",
  navy: "#0c2b6e",
  skyTop: "#133b7a",
  skyMid: "#1e5aa8",
  skyWarm: "#d97706",
  ink: "#0f172a",
} as const;

export const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeOutBack = Easing.out(Easing.back(1.45));
export const easeOutCubic = Easing.out(Easing.cubic);
export const easeInOutCubic = Easing.inOut(Easing.cubic);

export function seeded(i: number, salt: number): number {
  const s = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return s - Math.floor(s);
}

// Smooth pop-in scale + vertical offset helper
export function popIn(frame: number, startFrame: number, duration = 14): {
  opacity: number;
  scale: number;
  y: number;
} {
  const t = clamp((frame - startFrame) / Math.max(1, duration), 0, 1);
  return {
    opacity: clamp(t * 2.2, 0, 1),
    scale: lerp(0.58, 1.0, easeOutBack(t)),
    y: lerp(46, 0, easeOutCubic(t)),
  };
}
