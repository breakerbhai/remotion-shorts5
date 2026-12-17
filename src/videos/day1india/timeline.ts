// Timeline, scene boundaries, continuous L-to-R pan camera rig & locked hero face targeting for Day1IndiaKiFauj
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
// Impact crater moved BEHIND hero silhouette (-Z) so explosion & fire burn behind him
export const IMPACT_POS: readonly [number, number] = [0.4, -3.4];

export interface SpawnSlot {
  username: string;
  x: number;
  z: number;
  spawnFrame: number;
  loadout: "rifle" | "flag" | "shield_grenade";
  brow: "proud" | "angry";
}

// All spawned squadmates stand cleanly on clear ground IN FRONT of the burning crater (z >= -0.6)
export const SQUAD_SPAWNS: readonly SpawnSlot[] = [
  { username: "@rahul_07", x: -3.85, z: 1.45, spawnFrame: 1188, loadout: "rifle", brow: "proud" },
  { username: "@jai_hind", x: -0.55, z: 1.65, spawnFrame: 1215, loadout: "flag", brow: "proud" },
  { username: "@aapka_naam", x: -3.15, z: -0.45, spawnFrame: 1242, loadout: "shield_grenade", brow: "angry" },
  { username: "@vikram_army", x: -4.55, z: 0.25, spawnFrame: 1269, loadout: "flag", brow: "proud" },
  { username: "@arjun_99", x: -1.15, z: -0.45, spawnFrame: 1296, loadout: "rifle", brow: "angry" },
  { username: "@bharat_veer", x: 0.35, z: 2.35, spawnFrame: 1323, loadout: "shield_grenade", brow: "proud" },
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

export function day1Camera(frame: number): CameraState {
  // Scene 1 (0-180): Wide high-angle drone sweep L-to-R across border toward 1,00,000 China + Pakistan army
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / 180);
    return {
      pos: lerp3([-4.8, 12.6, 11.4], [4.6, 10.6, 8.2], u),
      target: lerp3([-0.4, 1.5, -21.5], [0.6, 1.4, -22.5], u),
      fov: 54,
      roll: 0,
    };
  }

  // Scene 2 (180-330): Whip-pan into low-angle hero shot with continuous gentle L-to-R drift, face centered + Tiranga behind
  if (frame < CUTS.S3_START) {
    const dt = frame - CUTS.S2_START;
    if (dt < 12) {
      const w = smooth(dt / 12);
      return {
        pos: lerp3([4.2, 8.4, 7.6], [-1.35, 1.15, 5.25], w),
        target: lerp3([0.5, 1.5, -18.0], [-2.25, 1.65, 0.2], w),
        fov: lerp(60, 48, w),
        roll: Math.sin(w * Math.PI) * -7.5,
      };
    }
    const u = smooth((dt - 12) / 138);
    return {
      pos: lerp3([-1.35, 1.15, 5.25], [0.55, 1.22, 4.75], u),
      target: lerp3([-2.25, 1.65, 0.2], [-2.2, 1.68, 0.35], u),
      fov: 48,
      roll: 0,
    };
  }

  // Scene 3 (330-540): Unobstructed medium close-up PAST the fence (z = -13.1), ZERO rapid shake, gentle L-to-R drift
  if (frame < CUTS.S4_START) {
    const u = smooth((frame - CUTS.S3_START) / 210);
    return {
      pos: lerp3([-0.85, 1.92, -13.15], [0.75, 1.88, -13.35], u),
      target: lerp3([-0.05, 1.55, -16.25], [0.15, 1.55, -16.35], u),
      fov: 48,
      roll: 0,
    };
  }

  // Scene 4 (540-750): Sky jets + diving AGM missile (540-630) -> impact behind hero & 0.7s shake (630-750) + L-to-R drift
  if (frame < CUTS.S5_START) {
    if (frame < CUTS.S4_IMPACT) {
      const u = smooth((frame - CUTS.S4_START) / 90);
      const trackDown = smooth((frame - 575) / 55);
      return {
        pos: lerp3([-2.6, 1.45, 7.6], [-1.35, 1.75, 9.6], u),
        target: lerp3([-0.4, 13.5, -14.0], [-0.95, 1.55, -1.2], trackDown),
        fov: 58,
        roll: 0,
      };
    }
    const dt = frame - CUTS.S4_IMPACT; // 0..120
    const shakeEnv = dt < 21 ? Math.pow(1 - dt / 21, 1.35) : 0; // 0.7s impact shake ONLY
    const sx = (Math.sin(dt * 2.9) * 0.34 + Math.cos(dt * 5.3) * 0.14) * shakeEnv;
    const sy = (Math.cos(dt * 3.4) * 0.3 + Math.sin(dt * 6.1) * 0.12) * shakeEnv;
    const sRoll = (Math.sin(dt * 3.8) * 3.8 + Math.cos(dt * 6.7) * 1.5) * shakeEnv;
    const u = smooth(dt / 120);
    return {
      pos: [lerp(-1.35, 0.25, u) + sx, 1.75 + sy, lerp(9.6, 9.1, u)],
      target: [lerp(-0.95, -0.85, u) + sx * 0.4, 1.55 + sy * 0.4, -1.2],
      fov: 58,
      roll: sRoll,
    };
  }

  // Scene 5 (750-960): Hero push-in with generous headroom for @indiakifauj, L-to-R drift, fire burning behind him
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - CUTS.S5_START) / 210);
    return {
      pos: lerp3([-3.85, 1.55, 4.55], [-2.15, 1.62, 4.15], u),
      target: lerp3([-1.75, 1.68, 0.55], [-1.85, 1.66, 0.65], u),
      fov: lerp(48, 46, u),
      roll: 0,
    };
  }

  // Scene 6 (960-1170): Hero faces viewer & gestures forward with smooth L-to-R drift & clean bottom CTA margin
  if (frame < CUTS.S7_START) {
    const u = smooth((frame - CUTS.S6_START) / 210);
    return {
      pos: lerp3([-3.05, 1.58, 4.35], [-1.35, 1.54, 4.15], u),
      target: [HERO_POS[0], 1.48, HERO_POS[1]],
      fov: 48,
      roll: 0,
    };
  }

  // Scene 7 (1170-1410): Elevated 3/4 wide L-to-R sweep framing FULL squad + Battle Tank + upper sky Fighter Jet
  if (frame < CUTS.S8_START) {
    const u = smooth((frame - CUTS.S7_START) / 240);
    return {
      pos: lerp3([-3.2, 5.4, 14.8], [2.4, 5.9, 16.2], u),
      target: lerp3([-1.2, 1.45, 0.5], [-0.4, 1.55, 0.2], u),
      fov: 54,
      roll: 0,
    };
  }

  // Scene 8 (1410-1590): Elevated epic wide L-to-R finale capturing squad + full Tank + Fighter Jet + enemy border
  const u = smooth((frame - CUTS.S8_START) / 180);
  return {
    pos: lerp3([-3.4, 6.4, 16.6], [3.2, 6.8, 17.6], u),
    target: lerp3([-0.5, 1.9, -3.5], [0.2, 2.1, -4.5], u),
    fov: 56,
    roll: 0,
  };
}
