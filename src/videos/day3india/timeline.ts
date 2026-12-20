// Timeline, 5-phase choreography & 9:16 safe camera rig for Day3IndiaKiFauj
// Strictly locked to the 53.0s (1590 frames @ 30fps) voiceover audio.
export const DAY3_INDIA_FPS = 30;
export const DAY3_INDIA_FRAMES = 1590;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  S1_START: 0,      // 00:00 - 00:06 | Frontline Close-Up: "Emergency, emergency! Sabhi jawan turant savdhan..."
  S1_END: 180,
  S2_START: 180,    // 00:06 - 00:18 | Army Depth & Rise: "10,000+ jawan! S-400 Sudarshan Chakra, BrahMos, Rafale!"
  S2_END: 540,
  S3_START: 540,    // 00:18 - 00:32 | Full Battlefield & Opponent Reveal: "B-2 stealth bomber... 25,000 target... Agni-5!"
  S3_END: 960,
  S4_START: 960,    // 00:32 - 00:44 | Standoff Pan: "Aur ab humein chahiye ek jasoos... Golden Jasoos title!"
  S4_END: 1320,
  S5_START: 1320,   // 00:44 - 00:53 | Climax Hero Hold: "Jawanon, mission abhi baaki hai... Bharat Mata Ki Jai!"
  S5_END: 1590,
} as const;

export interface CameraState {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function lerp3(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  t: number
): [number, number, number] {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

// Climax Hero Hold anchor — fits full 265m x 552m dual-army battlefield inside 9:16 with zero side clipping
export const HERO_HOLD_POS: readonly [number, number, number] = [0, 418, 595];
export const HERO_HOLD_TARGET: readonly [number, number, number] = [0, 0, 14];
export const HERO_HOLD_FOV = 62;

export function day3Camera(frame: number): CameraState {
  // 00:00 - 00:06 (0..180) | Frontline Close-Up: Low-angle sweep across front rows (row 0 at z=+26)
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / (CUTS.S1_END - CUTS.S1_START));
    // Subtle alert tremor on the opening "Emergency! Emergency!" beat (frames 0..48)
    const alertEnv = frame < 52 ? Math.pow(1 - frame / 52, 1.4) : 0;
    const shakeY = Math.sin(frame * 2.5) * 0.08 * alertEnv;
    const shakeRoll = Math.sin(frame * 2.9) * 1.1 * alertEnv;

    const pos = lerp3([-15.5, 2.05, 31.8], [13.5, 2.45, 32.8], u);
    const target = lerp3([-11.0, 1.45, 24.5], [10.0, 1.55, 25.0], u);
    return {
      pos: [pos[0], pos[1] + shakeY, pos[2]],
      target,
      fov: lerp(48, 50, u),
      roll: shakeRoll,
    };
  }

  // 00:06 - 00:18 (180..540) | Army Depth & Rise: Smooth upward crane climb revealing 10,406 followers + S-400/Rafale
  if (frame < CUTS.S3_START) {
    const u = smooth((frame - CUTS.S2_START) / (CUTS.S2_END - CUTS.S2_START));
    // Two-stage cubic elevation for natural crane acceleration
    const elev = Math.pow(u, 1.35);
    const pos: [number, number, number] = [
      lerp(13.5, 26.0, u),
      lerp(2.45, 96.0, elev),
      lerp(32.8, 212.0, Math.pow(u, 1.15)),
    ];
    const target: [number, number, number] = [
      lerp(10.0, 0.0, smooth(u * 1.4)),
      lerp(1.55, 4.0, u),
      lerp(25.0, 82.0, u),
    ];
    return {
      pos,
      target,
      fov: lerp(50, 56, u),
      roll: 0,
    };
  }

  // 00:18 - 00:32 (540..960) | Full Battlefield & Opponent Reveal: High-altitude drone pull-back
  if (frame < CUTS.S4_START) {
    const u = smooth((frame - CUTS.S3_START) / (CUTS.S3_END - CUTS.S3_START));
    const pos = lerp3([26.0, 96.0, 212.0], [-42.0, 265.0, 380.0], u);
    const target = lerp3([0.0, 4.0, 82.0], [0.0, 2.0, -28.0], u);
    return {
      pos,
      target,
      fov: lerp(56, 60, u),
      roll: 0,
    };
  }

  // 00:32 - 00:44 (960..1320) | Standoff Pan: Slow lateral pan across the No-Man's-Land dividing line
  if (frame < CUTS.S5_START) {
    const dt = frame - CUTS.S4_START;
    const u = smooth(dt / (CUTS.S4_END - CUTS.S4_START));
    // Smooth lateral sweep from left flank to right flank along the smoky trench divider
    const xPos = lerp(-102.0, 102.0, u);
    const yPos = lerp(24.0, 28.0, Math.sin(u * Math.PI));
    return {
      pos: [xPos, yPos, 24.0],
      target: [xPos * 0.72 + 18.0, 1.8, -16.0],
      fov: 54,
      roll: 0,
    };
  }

  // 00:44 - 00:53 (1320..1590) | Climax Hero Hold: Steady epic wide shot locking full battlefield inside 9:16
  const dt = frame - CUTS.S5_START;
  const settleU = smooth(dt / 42);
  const pos = lerp3([102.0, 160.0, 310.0], HERO_HOLD_POS, settleU);
  const target = lerp3([40.0, 1.8, 0.0], HERO_HOLD_TARGET, settleU);
  return {
    pos,
    target,
    fov: lerp(56, HERO_HOLD_FOV, settleU),
    roll: 0,
  };
}
