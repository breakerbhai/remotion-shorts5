// Timeline, scene boundaries, and deterministic camera rig for Day1IndiaKiFauj (1590 frames @ 30fps)
export const DAY1_INDIA_FPS = 30;
export const DAY1_INDIA_FRAMES = 1590;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;

export const CUTS = {
  S1_START: 0,
  S1_END: 180,
  S2_START: 180,
  S2_END: 330,
  S3_START: 330,
  S3_END: 540,
  S4_START: 540,
  S4_IMPACT: 630,
  S4_END: 750,
  S5_START: 750,
  S5_END: 960,
  S6_START: 960,
  S6_END: 1170,
  S7_START: 1170,
  S7_END: 1410,
  S8_START: 1410,
  S8_END: 1590,
} as const;

export const HERO_POS: readonly [number, number] = [-2.2, 0.8];
export const IMPACT_POS: readonly [number, number] = [1.6, 0.2];

export interface SpawnSlot {
  username: string;
  x: number;
  z: number;
  spawnFrame: number;
  loadout: "rifle" | "flag" | "shield_grenade";
  brow: "proud" | "angry";
}

export const SQUAD_SPAWNS: readonly SpawnSlot[] = [
  { username: "@rahul_07", x: -4.1, z: 1.5, spawnFrame: 1188, loadout: "rifle", brow: "proud" },
  { username: "@jai_hind", x: -0.4, z: 1.7, spawnFrame: 1215, loadout: "flag", brow: "proud" },
  { username: "@aapka_naam", x: -3.2, z: -0.5, spawnFrame: 1242, loadout: "shield_grenade", brow: "angry" },
  { username: "@vikram_army", x: -4.1, z: -0.6, spawnFrame: 1269, loadout: "flag", brow: "proud" },
  { username: "@arjun_99", x: -1.1, z: -0.7, spawnFrame: 1296, loadout: "rifle", brow: "angry" },
  { username: "@bharat_veer", x: 0.8, z: 2.3, spawnFrame: 1323, loadout: "shield_grenade", brow: "proud" },
];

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

export function sceneIndexAt(frame: number): number {
  if (frame < CUTS.S2_START) return 1;
  if (frame < CUTS.S3_START) return 2;
  if (frame < CUTS.S4_START) return 3;
  if (frame < CUTS.S5_START) return 4;
  if (frame < CUTS.S6_START) return 5;
  if (frame < CUTS.S7_START) return 6;
  if (frame < CUTS.S8_START) return 7;
  return 8;
}

export function day1Camera(frame: number): CameraState {
  // Scene 1 (0-180): Wide high-angle drone sweep across border toward 1,00,000 enemy line
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / 180);
    return {
      pos: lerp3([-4.2, 12.6, 11.2], [3.8, 10.4, 7.6], u),
      target: lerp3([0.0, 1.4, -22.0], [0.4, 1.2, -24.5], u),
      fov: 54,
      roll: lerp(-1.2, 1.0, u),
    };
  }

  // Scene 2 (180-330): Whip-pan arrival into dramatic low-angle hero shot with Tiranga mast behind
  if (frame < CUTS.S3_START) {
    const dt = frame - CUTS.S2_START;
    if (dt < 12) {
      const w = smooth(dt / 12);
      return {
        pos: lerp3([3.8, 8.2, 7.2], [0.25, 1.02, 5.0], w),
        target: lerp3([0.4, 1.4, -18.0], [-2.55, 1.55, -0.5], w),
        fov: lerp(62, 48, w),
        roll: Math.sin(w * Math.PI) * -9.0,
      };
    }
    const u = smooth((dt - 12) / 138);
    return {
      pos: lerp3([0.25, 1.02, 5.0], [-0.15, 1.08, 4.3], u),
      target: lerp3([-2.55, 1.55, -0.5], [-2.45, 1.58, -0.4], u),
      fov: 48,
      roll: 0,
    };
  }

  // Scene 3 (330-540): Medium close-up on Pakistan laughing & pointing soldiers + handheld shake
  if (frame < CUTS.S4_START) {
    const dt = frame - CUTS.S3_START;
    const u = smooth(dt / 210);
    const sx = Math.sin(dt * 0.65) * 0.055 + Math.cos(dt * 1.45) * 0.025;
    const sy = Math.cos(dt * 0.85) * 0.045 + Math.sin(dt * 1.9) * 0.02;
    const sRoll = Math.sin(dt * 0.72) * 0.85;
    return {
      pos: [lerp(0.2, -0.1, u) + sx, 1.65 + sy, lerp(-10.0, -10.6, u)],
      target: [0.02 + sx * 0.4, 1.48 + sy * 0.4, -15.7],
      fov: 48,
      roll: sRoll,
    };
  }

  // Scene 4 (540-750): Sky jets + diving AGM missile (540-630) -> ground explosion & 0.7s shake (630-750)
  if (frame < CUTS.S5_START) {
    if (frame < CUTS.S4_IMPACT) {
      const u = smooth((frame - CUTS.S4_START) / 90);
      // Track upward at jets early, then follow diving missile down to impact next to hero
      const trackDown = smooth((frame - 575) / 55);
      return {
        pos: lerp3([0.4, 1.35, 7.6], [-0.3, 1.65, 9.8], u),
        target: lerp3([0.3, 13.5, -14.0], [-0.3, 1.5, 0.5], trackDown),
        fov: 58,
        roll: lerp(-1.5, 0, trackDown),
      };
    }
    const dt = frame - CUTS.S4_IMPACT; // 0..120
    const shakeEnv = dt < 21 ? Math.pow(1 - dt / 21, 1.35) : 0; // 0.7s = 21 frames strong shake
    const sx = (Math.sin(dt * 2.9) * 0.36 + Math.cos(dt * 5.3) * 0.16) * shakeEnv;
    const sy = (Math.cos(dt * 3.4) * 0.32 + Math.sin(dt * 6.1) * 0.14) * shakeEnv;
    const sRoll = (Math.sin(dt * 3.8) * 4.4 + Math.cos(dt * 6.7) * 1.8) * shakeEnv;
    const settle = smooth(dt / 120);
    return {
      pos: [-0.3 + sx, 1.65 + sy, lerp(9.8, 9.2, settle)],
      target: [-0.3 + sx * 0.5, 1.55 + sy * 0.5, 0.5],
      fov: 58,
      roll: sRoll,
    };
  }

  // Scene 5 (750-960): Extreme hero push-in with burning crater behind his shoulder
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - CUTS.S5_START) / 210);
    return {
      pos: lerp3([-4.7, 1.45, 2.55], [-4.15, 1.55, 2.15], u),
      target: lerp3([-1.25, 1.54, 0.62], [-1.55, 1.58, 0.68], u),
      fov: lerp(48, 44, u),
      roll: 0,
    };
  }

  // Scene 6 (960-1170): Soldier faces viewer & gestures forward; clear bottom third for CTA
  if (frame < CUTS.S7_START) {
    const u = smooth((frame - CUTS.S6_START) / 210);
    return {
      pos: lerp3([-2.2, 1.54, 3.95], [-2.2, 1.48, 3.65], u),
      target: [-2.2, 1.32, 0.8],
      fov: 46,
      roll: 0,
    };
  }

  // Scene 7 (1170-1410): Fast squad spawn + Battle Tank rolling in from flank
  if (frame < CUTS.S8_START) {
    const u = smooth((frame - CUTS.S7_START) / 240);
    return {
      pos: lerp3([-0.5, 2.2, 9.6], [0.2, 3.1, 14.2], u),
      target: lerp3([-1.4, 1.35, 0.4], [-0.4, 1.35, 0.2], u),
      fov: lerp(52, 58, u),
      roll: 0,
    };
  }

  // Scene 8 (1410-1590): Final epic wide shot holding Indian squad + tank facing 1,00,000 enemy line
  const u = smooth((frame - CUTS.S8_START) / 180);
  return {
    pos: lerp3([-2.2, 4.4, 10.6], [1.2, 5.9, 12.6], u),
    target: lerp3([0.2, 1.3, -11.5], [0.4, 1.4, -14.0], u),
    fov: 54,
    roll: 0,
  };
}
