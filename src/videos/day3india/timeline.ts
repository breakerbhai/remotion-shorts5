// Timeline, 7-scene cuts & exact Day 2 camera framing adapted to Day 3's 53.0s (1590 frames @ 30fps) voiceover.
export const DAY3_INDIA_FPS = 30;
export const DAY3_INDIA_FRAMES = 1590;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  S1_START: 0,      // 00:00.0 - HOOK: "Emergency! Emergency! Sabhi jawan turant savdhan ho jayen! Border par khatre ka alert..."
  S1_END: 180,      // 00:06.0
  S2_START: 180,    // 00:06.0 - 10,000+ JAWANS DEPLOYED: Indian base parade formation & Tiranga
  S2_END: 360,      // 00:12.0
  S3_START: 360,    // 00:12.0 - UNLOCKED WEAPONS: S-400 Sudarshan Chakra, BrahMos & Rafale Command Launchpad
  S3_END: 540,      // 00:18.0
  S4_START: 540,    // 00:18.0 - ENEMY THREAT: B-2 stealth bomber & enemy tanks/jets at zero-line
  S4_END: 760,      // 00:25.3
  S5_START: 760,    // 00:25.3 - NEXT TARGET 25,000 -> AGNI-5: Defence wall warning beacons & progress bar
  S5_END: 960,      // 00:32.0
  S6_START: 960,    // 00:32.0 - GOLDEN JASOOS CTA: Hero @indiakifauj + featured followers ("Max share + comment ❤️")
  S6_END: 1320,     // 00:44.0
  S7_START: 1320,   // 00:44.0 - CLIMAX SALUTE & LOOP: "Jawanon, mission abhi baaki hai! Bharat Mata Ki Jai!"
  S7_END: 1590,     // 00:53.0
} as const;

export const HERO_POS: readonly [number, number] = [-1.45, 0.75];
export const LAUNCHPAD_POS: readonly [number, number] = [5.4, -2.2];
export const TANK_INDIA_POS: readonly [number, number] = [-5.8, -2.4];
export const ENEMY_PAK_TANK_POS: readonly [number, number] = [-3.4, -22.2];
export const ENEMY_CHINA_TANK_POS: readonly [number, number] = [3.4, -22.8];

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

// Frame 0 wide aerial anchor — Scene 7 smoothly returns near this angle for a clean loop (matches Day 2)
const LOOP_START_POS: readonly [number, number, number] = [-7.5, 13.8, 12.6];
const LOOP_START_TARGET: readonly [number, number, number] = [0.0, 1.8, -14.5];

export function day3Camera(frame: number): CameraState {
  // Scene 1 (0..180): Wide aerial border map shot (India vs China/Pakistan) + subtle Z-shake on "Emergency!"
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / (CUTS.S1_END - CUTS.S1_START));
    const burst1 = frame < 24 ? Math.pow(1 - frame / 24, 1.2) : 0;
    const burst2 = frame >= 28 && frame < 56 ? Math.pow(1 - (frame - 28) / 28, 1.2) : 0;
    const burst3 = frame >= 64 && frame < 96 ? Math.pow(1 - (frame - 64) / 32, 1.3) : 0;
    const shakeAmp = Math.max(burst1, burst2, burst3);
    const zShake = Math.sin(frame * 2.4) * 0.42 * shakeAmp;
    const rollShake = Math.sin(frame * 2.9) * 1.9 * shakeAmp;

    const basePos = lerp3(LOOP_START_POS, [6.4, 11.2, 8.8], u);
    const baseTarget = lerp3(LOOP_START_TARGET, [0.4, 1.6, -18.5], u);
    return {
      pos: [basePos[0], basePos[1], basePos[2] + zShake],
      target: baseTarget,
      fov: lerp(56, 52, u),
      roll: rollShake,
    };
  }

  // Scene 2 (180..360): Pan across Indian base parade formation + readable @username nameplates
  if (frame < CUTS.S3_START) {
    const dt = frame - CUTS.S2_START;
    const total = CUTS.S2_END - CUTS.S2_START;
    if (dt < 26) {
      const w = smooth(dt / 26);
      return {
        pos: lerp3([6.4, 11.2, 8.8], [-9.2, 5.2, 16.5], w),
        target: lerp3([0.4, 1.6, -18.5], [-1.2, 1.8, 9.5], w),
        fov: lerp(52, 54, w),
        roll: 0,
      };
    }
    const u = smooth((dt - 26) / (total - 26));
    return {
      pos: lerp3([-9.2, 5.2, 16.5], [10.8, 8.6, 36.5], u),
      target: lerp3([-1.2, 1.8, 9.5], [0.4, 1.6, 17.5], u),
      fov: lerp(54, 56, u),
      roll: 0,
    };
  }

  // Scene 3 (360..540): Command Centre Launchpad (S-400, BrahMos & Rafale Unlocked)
  if (frame < CUTS.S4_START) {
    const dt = frame - CUTS.S3_START;
    const total = CUTS.S3_END - CUTS.S3_START;
    if (dt < 24) {
      const w = smooth(dt / 24);
      return {
        pos: lerp3([10.8, 8.6, 36.5], [1.8, 3.2, 4.2], w),
        target: lerp3([0.4, 1.6, 17.5], [LAUNCHPAD_POS[0], 2.1, LAUNCHPAD_POS[1]], w),
        fov: lerp(56, 50, w),
        roll: 0,
      };
    }
    const u = smooth((dt - 24) / (total - 24));
    return {
      pos: lerp3([1.8, 3.2, 4.2], [9.8, 4.4, 3.4], u),
      target: lerp3([LAUNCHPAD_POS[0], 2.1, LAUNCHPAD_POS[1]], [LAUNCHPAD_POS[0] - 0.3, 2.3, LAUNCHPAD_POS[1]], u),
      fov: lerp(50, 48, u),
      roll: 0,
    };
  }

  // Scene 4 (540..760): Fast zoom into enemy side showing heavy tanks + enemy jets approaching zero-line
  if (frame < CUTS.S5_START) {
    const dt = frame - CUTS.S4_START;
    const total = CUTS.S4_END - CUTS.S4_START;
    if (dt < 26) {
      const w = smooth(dt / 26);
      return {
        pos: lerp3([9.8, 4.4, 3.4], [-4.2, 5.2, -10.8], w),
        target: lerp3([LAUNCHPAD_POS[0] - 0.3, 2.3, LAUNCHPAD_POS[1]], [-2.8, 2.2, -22.5], w),
        fov: lerp(48, 54, w),
        roll: 0,
      };
    }
    const u = smooth((dt - 26) / (total - 26));
    return {
      pos: lerp3([-4.2, 5.2, -10.8], [4.2, 4.9, -11.2], u),
      target: lerp3([-2.8, 2.2, -22.5], [2.8, 2.3, -22.8], u),
      fov: 54,
      roll: 0,
    };
  }

  // Scene 5 (760..960): Close-ups along the border defence wall + blinking red warning lights
  if (frame < CUTS.S6_START) {
    const dt = frame - CUTS.S5_START;
    const subLen = (CUTS.S5_END - CUTS.S5_START) / 3;
    const shakeStart = 115;
    const shakeEnv = dt >= shakeStart ? Math.sin(((dt - shakeStart) / (200 - shakeStart)) * Math.PI) * 0.6 : 0;
    const sx = Math.sin(dt * 2.7) * 0.14 * shakeEnv;
    const sy = Math.cos(dt * 3.3) * 0.10 * shakeEnv;
    const sRoll = Math.sin(dt * 3.1) * 1.4 * shakeEnv;

    if (dt < subLen) {
      const u = smooth(dt / subLen);
      return {
        pos: [lerp(-7.2, -3.4, u) + sx, 2.1 + sy, lerp(-7.8, -9.2, u)],
        target: [lerp(-5.4, -2.5, u), 1.35, -12.1],
        fov: 46,
        roll: sRoll,
      };
    }
    if (dt < subLen * 2) {
      const u = smooth((dt - subLen) / subLen);
      return {
        pos: [lerp(-1.2, 3.8, u) + sx, 2.3 + sy, lerp(-8.4, -9.6, u)],
        target: [lerp(0.0, 4.4, u), 1.4, -12.8],
        fov: 46,
        roll: sRoll,
      };
    }
    const u = smooth((dt - subLen * 2) / subLen);
    return {
      pos: [lerp(5.2, 8.8, u) + sx, 2.6 + sy, lerp(-8.0, -7.2, u)],
      target: [lerp(6.5, 7.6, u), 1.5, -11.4],
      fov: 48,
      roll: sRoll,
    };
  }

  // Scene 6 (960..1320): Smooth zoom onto Hero (@indiakifauj) + featured jawans jumping/saluting in highlight glow
  if (frame < CUTS.S7_START) {
    const dt = frame - CUTS.S6_START;
    const total = CUTS.S6_END - CUTS.S6_START;
    if (dt < 26) {
      const w = smooth(dt / 26);
      return {
        pos: lerp3([8.8, 2.6, -7.2], [HERO_POS[0] - 0.9, 2.05, 6.8], w),
        target: lerp3([7.6, 1.5, -11.4], [HERO_POS[0] - 0.2, 1.5, HERO_POS[1] + 0.25], w),
        fov: lerp(48, 52, w),
        roll: 0,
      };
    }
    const u = smooth((dt - 26) / (total - 26));
    return {
      pos: lerp3([HERO_POS[0] - 0.9, 2.05, 6.8], [HERO_POS[0] + 1.1, 2.15, 6.8], u),
      target: lerp3([HERO_POS[0] - 0.2, 1.5, HERO_POS[1] + 0.25], [HERO_POS[0] + 0.2, 1.55, HERO_POS[1] + 0.25], u),
      fov: 52,
      roll: 0,
    };
  }

  // Scene 7 (1320..1590): Heroic wide pull-out of entire Indian army saluting under Tiranga -> smooth loop back to frame 0
  const u = smooth((frame - CUTS.S7_START) / (CUTS.S7_END - CUTS.S7_START));
  return {
    pos: lerp3([HERO_POS[0] + 1.1, 2.15, 6.8], LOOP_START_POS, u),
    target: lerp3([HERO_POS[0] + 0.2, 1.55, HERO_POS[1] + 0.25], LOOP_START_TARGET, u),
    fov: lerp(52, 56, u),
    roll: 0,
  };
}
