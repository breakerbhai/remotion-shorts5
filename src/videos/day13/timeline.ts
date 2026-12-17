// Timeline, scene cuts, character anchor positions, and 360° camera rig for Day13KarkhanaShort (2340 frames @ 30fps)
export const DAY13_FPS = 30;
export const DAY13_FRAMES = 2340;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const D_SCALE = 0.56;

export const CUTS = {
  S1_START: 0,
  S1_END: 120,
  S2_START: 120,
  S2_PHONE: 215,
  S2_END: 330,
  S3_START: 330,
  S3_END: 510,
  S4_START: 510,
  S4_HERO_CUT: 675,
  S4_END: 780,
  S5_START: 780,
  S5_END: 990,
  S6_START: 990,
  S6_FREEZE: 1080,
  S6_END: 1260,
  S7_START: 1260,
  S7_END: 1530,
  S8_START: 1530,
  S8_ZOOM_OUT: 1650,
  S8_END: 1830,
  S9_START: 1830,
  S9_END: 2040,
  S10_START: 2040,
  S10_END: 2340,
} as const;

export const AT = {
  HERO_WORKSHOP: [0.2, 0.02, 0.4] as const,
  HERO_FRONT: [0.2, 0.02, 1.35] as const,
  HERO_CABIN: [1.85, 0.02, -1.95] as const,
  MANAGER_DOOR: [2.75, 0.02, -2.55] as const,
  HERO_YARD: [-0.45, 0.0, 8.35] as const,
  FRIEND_YARD: [-6.8, 0.0, 11.4] as const,
  FRIEND_SITE: [16.5, 0.0, 0.5] as const,
} as const;

export interface CamPose {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  roll: number;
}

export type CameraRigResult =
  | { split: false; main: CamPose }
  | { split: true; left: CamPose; right: CamPose };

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

export function isSplitFrame(frame: number): boolean {
  return (
    (frame >= CUTS.S3_START && frame < CUTS.S3_END) ||
    (frame >= CUTS.S7_START && frame < CUTS.S7_END)
  );
}

export function day13Cameras(frame: number): CameraRigResult {
  // Scene 1 (0-120): Workshop floor fast zoom-in + subtle shock shake
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / 120);
    const sx = Math.sin(frame * 0.85) * 0.035 * (1 - u * 0.5);
    const sy = Math.cos(frame * 1.15) * 0.025 * (1 - u * 0.5);
    return {
      split: false,
      main: {
        pos: [0.2 + sx, lerp(1.36, 1.28, u) + sy, lerp(3.45, 2.25, u)],
        target: [0.2, 1.18, 0.4],
        fov: 48,
        roll: Math.sin(frame * 0.7) * 0.7,
      },
    };
  }

  // Scene 2 (120-330): Flashback outside teal/pink Office Cabin
  if (frame < CUTS.S3_START) {
    const u = smooth((frame - CUTS.S2_START) / 210);
    return {
      split: false,
      main: {
        pos: lerp3([0.55, 1.28, -0.05], [0.85, 1.25, -0.35], u),
        target: lerp3([2.25, 1.15, -2.35], [1.95, 1.2, -2.05], u),
        fov: 48,
        roll: 0,
      },
    };
  }

  // Scene 3 (330-510): Vertical Split-Screen Phone Call
  if (frame < CUTS.S4_START) {
    const u = smooth((frame - CUTS.S3_START) / 180);
    return {
      split: true,
      left: {
        pos: lerp3([0.2, 1.28, 2.35], [0.2, 1.26, 2.1], u),
        target: [0.2, 1.2, 0.4],
        fov: 44,
        roll: 0,
      },
      right: {
        pos: lerp3([-6.8, 1.26, 13.35], [-6.8, 1.24, 13.1], u),
        target: [-6.8, 1.18, 11.4],
        fov: 44,
        roll: 0,
      },
    };
  }

  // Scene 4 (510-780): Friend close-up (510-675) -> Hero relieved smile (675-780)
  if (frame < CUTS.S5_START) {
    if (frame < CUTS.S4_HERO_CUT) {
      const u = smooth((frame - CUTS.S4_START) / 165);
      return {
        split: false,
        main: {
          pos: lerp3([-6.5, 1.28, 13.1], [-6.65, 1.26, 12.75], u),
          target: [-6.8, 1.2, 11.4],
          fov: 42,
          roll: 0,
        },
      };
    }
    const u = smooth((frame - CUTS.S4_HERO_CUT) / 105);
    return {
      split: false,
      main: {
        pos: lerp3([0.35, 1.28, 2.25], [0.25, 1.25, 1.95], u),
        target: [0.2, 1.2, 0.4],
        fov: 42,
        roll: 0,
      },
    };
  }

  // Scene 5 (780-990): Exterior Night Yard with BIG BULL e-rickshaw + slow night pan
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - CUTS.S5_START) / 210);
    return {
      split: false,
      main: {
        pos: lerp3([0.1, 1.85, 15.2], [-1.35, 1.95, 14.4], u),
        target: lerp3([-1.35, 1.12, 8.6], [-1.55, 1.15, 8.6], u),
        fov: 54,
        roll: 0,
      },
    };
  }

  // Scene 6 (990-1260): Outside Office Cabin door -> freeze & worried zoom-in
  if (frame < CUTS.S7_START) {
    const u = smooth((frame - CUTS.S6_START) / 270);
    return {
      split: false,
      main: {
        pos: lerp3([0.95, 1.32, 0.2], [1.28, 1.26, -0.58], u),
        target: lerp3([2.05, 1.18, -2.15], [1.9, 1.22, -1.98], u),
        fov: lerp(48, 40, u),
        roll: 0,
      },
    };
  }

  // Scene 7 (1260-1530): Whip-pan Reveal Split-Screen (Left: Shocked Hero, Right: Friend at Other Workshop)
  if (frame < CUTS.S8_START) {
    const dt = frame - CUTS.S7_START;
    const whip = dt < 8 ? (1 - smooth(dt / 8)) * 7.5 : 0;
    const u = smooth(dt / 270);
    return {
      split: true,
      left: {
        pos: lerp3([1.45, 1.28, -0.35], [1.52, 1.26, -0.52], u),
        target: [1.85, 1.2, -1.95],
        fov: 44,
        roll: whip,
      },
      right: {
        pos: lerp3([16.5, 1.3, 2.55], [16.5, 1.26, 2.25], u),
        target: [16.5, 1.18, 0.5],
        fov: 45,
        roll: -whip,
      },
    };
  }

  // Scene 8 (1530-1830): Angry Hero + quick impact shake -> zoom out revealing glowing Office Cabin
  if (frame < CUTS.S9_START) {
    const dt = frame - CUTS.S8_START;
    const shakeEnv = dt < 24 ? Math.pow(1 - dt / 24, 1.4) : 0;
    const sx = Math.sin(dt * 2.8) * 0.16 * shakeEnv;
    const sy = Math.cos(dt * 3.4) * 0.14 * shakeEnv;
    const sRoll = Math.sin(dt * 3.9) * 3.2 * shakeEnv;
    if (frame < CUTS.S8_ZOOM_OUT) {
      return {
        split: false,
        main: {
          pos: [0.2 + sx, 1.28 + sy, 2.15],
          target: [0.2 + sx * 0.4, 1.22 + sy * 0.4, 0.4],
          fov: 44,
          roll: sRoll,
        },
      };
    }
    const zu = smooth((frame - CUTS.S8_ZOOM_OUT) / 180);
    return {
      split: false,
      main: {
        pos: lerp3([0.2, 1.28, 2.15], [-1.15, 1.78, 3.95], zu),
        target: lerp3([0.2, 1.22, 0.4], [1.45, 1.28, -2.1], zu),
        fov: lerp(44, 52, zu),
        roll: 0,
      },
    };
  }

  // Scene 9 (1830-2040): Hero steps forward, faces viewer firmly with advice
  if (frame < CUTS.S10_START) {
    const u = smooth((frame - CUTS.S9_START) / 210);
    return {
      split: false,
      main: {
        pos: lerp3([0.2, 1.32, 3.75], [0.2, 1.26, 3.2], u),
        target: [0.2, 1.16, 1.35],
        fov: 45,
        roll: 0,
      },
    };
  }

  // Scene 10 (2040-2340): 360° wide hero hold inside glowing Sofa Karkhana
  const u = smooth((frame - CUTS.S10_START) / 300);
  const ang = lerp(-0.38, 0.42, u);
  const rad = lerp(2.95, 3.55, u);
  return {
    split: false,
    main: {
      pos: [0.2 + Math.sin(ang) * rad, lerp(1.38, 1.62, u), 1.35 + Math.cos(ang) * rad],
      target: [lerp(-0.3, 0.0, u), 1.18, lerp(-1.2, -1.8, u)],
      fov: 54,
      roll: 0,
    },
  };
}
