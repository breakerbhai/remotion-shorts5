// Timeline, 7-scene cuts & cinematic camera rig for "Day 2: Red Alert at the Border"
// Strictly locked to the 56.53s (1696 frames @ 30fps) voiceover audio.
export const DAY2_INDIA_FPS = 30;
export const DAY2_INDIA_FRAMES = 1696;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  S1_START: 0,      // 0:00.0 - HOOK: "Emergency! Emergency! All units red alert! Border ke us paar China aur Pakistan..."
  S1_END: 246,      // 0:08.2
  S2_START: 246,    // 0:08.2 - ENEMY ASSAULT: "Satellite se abhi-abhi khabar aayi hai... heavy tanks aur fighter jets..."
  S2_END: 430,      // 0:14.3
  S3_START: 430,    // 0:14.3 - INDIAN ARMY SCALE: "Abhi hamare base mein 295 Indian jawans morcha sambhale..."
  S3_END: 660,      // 0:22.0
  S4_START: 660,    // 0:22.0 - HIGH STAKES: "Par saaf bata raha hoon... border ka defence wall toot sakta hai!"
  S4_END: 892,      // 0:29.7
  S5_START: 892,    // 0:29.7 - UNLOCK GOAL: "Time bilkul khatam ho raha hai... 500 cross karenge... BrahMos & Rafale!"
  S5_END: 1270,     // 0:42.3
  S6_START: 1270,   // 0:42.3 - CTA & LIVE WEBSITE RECAP: "Abhi screen par rukna mat... FOLLOW... COMMENT... bio ki website..."
  S6_END: 1542,     // 0:51.4
  S7_START: 1542,   // 0:51.4 - SHARE & LOOP ENDING: "Is video ko apne ek fauji dost ko abhi SHARE karo! Bharat Mata Ki Jai!"
  S7_END: 1696,     // 0:56.5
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

// Frame 0 wide aerial anchor — Scene 7 smoothly returns near this angle for a clean loop
const LOOP_START_POS: readonly [number, number, number] = [-7.5, 13.8, 12.6];
const LOOP_START_TARGET: readonly [number, number, number] = [0.0, 1.8, -14.5];

export function day2Camera(frame: number): CameraState {
  // Scene 1 (0..246): Wide aerial border map shot (India vs China/Pakistan) + subtle Z-shake on "EMERGENCY!"
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / (CUTS.S1_END - CUTS.S1_START));
    // Subtle Z-shake pulses strictly on the two "Emergency!" and "All units red alert!" beats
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

  // Scene 2 (246..430): Fast zoom into enemy side showing heavy tanks + fighter jets approaching zero-line
  if (frame < CUTS.S3_START) {
    const dt = frame - CUTS.S2_START;
    const total = CUTS.S2_END - CUTS.S2_START;
    if (dt < 26) {
      const w = smooth(dt / 26);
      return {
        pos: lerp3([6.4, 11.2, 8.8], [-4.2, 5.2, -10.8], w),
        target: lerp3([0.4, 1.6, -18.5], [-2.8, 2.2, -22.5], w),
        fov: lerp(52, 54, w),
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

  // Scene 3 (430..660): Pan back across base revealing expanded 342-NPC zero-overlap formation + readable nameplates
  if (frame < CUTS.S4_START) {
    const dt = frame - CUTS.S3_START;
    const total = CUTS.S3_END - CUTS.S3_START;
    if (dt < 30) {
      const w = smooth(dt / 30);
      return {
        pos: lerp3([4.2, 4.9, -11.2], [-9.2, 5.2, 16.5], w),
        target: lerp3([2.8, 2.3, -22.8], [-1.2, 1.8, 9.5], w),
        fov: 54,
        roll: 0,
      };
    }
    // Smooth cinematic sweep over the expanded parade grid so rows & @usernames stay crystal-clear
    const u = smooth((dt - 30) / (total - 30));
    return {
      pos: lerp3([-9.2, 5.2, 16.5], [10.8, 8.6, 36.5], u),
      target: lerp3([-1.2, 1.8, 9.5], [0.4, 1.6, 17.5], u),
      fov: lerp(54, 56, u),
      roll: 0,
    };
  }

  // Scene 4 (660..892): Rapid close-ups along the border defence wall + blinking red warning lights + subtle shake
  if (frame < CUTS.S5_START) {
    const dt = frame - CUTS.S4_START;
    const subLen = (CUTS.S4_END - CUTS.S4_START) / 3;
    const shakeStart = 135;
    const shakeEnv = dt >= shakeStart ? Math.sin(((dt - shakeStart) / (232 - shakeStart)) * Math.PI) * 0.65 : 0;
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

  // Scene 5 (892..1270): Locked Command Centre Launchpad (BrahMos Launcher & Rafale holographic badge)
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - CUTS.S5_START) / (CUTS.S5_END - CUTS.S5_START));
    return {
      pos: lerp3([1.8, 3.2, 4.2], [9.8, 4.4, 3.4], u),
      target: lerp3([LAUNCHPAD_POS[0], 2.1, LAUNCHPAD_POS[1]], [LAUNCHPAD_POS[0] - 0.3, 2.3, LAUNCHPAD_POS[1]], u),
      fov: lerp(50, 48, u),
      roll: 0,
    };
  }

  // Scene 6 (1270..1542): Smooth zoom onto Hero + featured jawans jumping/saluting in highlight glow (UI search mockup)
  if (frame < CUTS.S7_START) {
    const dt = frame - CUTS.S6_START;
    const total = CUTS.S6_END - CUTS.S6_START;
    if (dt < 26) {
      const w = smooth(dt / 26);
      return {
        pos: lerp3([9.8, 4.4, 3.4], [HERO_POS[0] - 0.9, 2.05, 6.8], w),
        target: lerp3([LAUNCHPAD_POS[0] - 0.3, 2.3, LAUNCHPAD_POS[1]], [HERO_POS[0] - 0.2, 1.5, HERO_POS[1] + 0.25], w),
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

  // Scene 7 (1542..1696): Heroic wide pull-out of entire 342-jawan army saluting under Tiranga -> smooth loop angle back to frame 0
  const u = smooth((frame - CUTS.S7_START) / (CUTS.S7_END - CUTS.S7_START));
  return {
    pos: lerp3([HERO_POS[0] + 1.1, 2.15, 6.8], LOOP_START_POS, u),
    target: lerp3([HERO_POS[0] + 0.2, 1.55, HERO_POS[1] + 0.25], LOOP_START_TARGET, u),
    fov: lerp(52, 56, u),
    roll: 0,
  };
}
