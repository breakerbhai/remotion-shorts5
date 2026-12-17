// Timeline, scene cuts, character anchor positions, and pulled-back 360° camera rig for Day13KarkhanaShort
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
  // Separated laterally from Manager (x=2.95) so characters never overlap in Scene 2
  HERO_CABIN: [1.55, 0.02, -1.85] as const,
  MANAGER_DOOR: [2.95, 0.02, -2.55] as const,
  HERO_YARD: [-0.25, 0.0, 8.35] as const,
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
  // Scene 1 (0-120): Workshop floor pulled back with full head/hair/torso headroom + subtle shock shake
  if (frame < CUTS.S2_START) {
    const u = smooth(frame / 120);
    const sx = Math.sin(frame * 0.85) * 0.03 * (1 - u * 0.5);
    const sy = Math.cos(frame * 1.15) * 0.02 * (1 - u * 0.5);
    return {
      split: false,
      main: {
        pos: [0.2 + sx, lerp(1.42, 1.34, u) + sy, lerp(4.45, 3.65, u)],
        target: [0.2, 1.24, 0.4],
        fov: 52,
        roll: Math.sin(frame * 0.7) * 0.5,
      },
    };
  }

  // Scene 2 (120-330): Flashback outside teal/pink Office Cabin — both Hero & Manager framed cleanly
  if (frame < CUTS.S3_START) {
    const u = smooth((frame - CUTS.S2_START) / 210);
    return {
      split: false,
      main: {
        pos: lerp3([0.45, 1.48, 2.55], [0.95, 1.44, 2.15], u),
        target: lerp3([2.2, 1.2, -2.2], [2.1, 1.22, -2.1], u),
        fov: 55,
        roll: 0,
      },
    };
  }

  // Scene 3 (330-510): Pulled-back Vertical Split-Screen Phone Call (no clipped heads/hair!)
  if (frame < CUTS.S4_START) {
    const u = smooth((frame - CUTS.S3_START) / 180);
    return {
      split: true,
      left: {
        pos: lerp3([0.2, 1.34, 5.65], [0.2, 1.32, 5.25], u),
        target: [0.2, 1.18, 0.4],
        fov: 58,
        roll: 0,
      },
      right: {
        pos: lerp3([-6.8, 1.34, 16.65], [-6.8, 1.32, 16.25], u),
        target: [-6.8, 1.18, 11.4],
        fov: 58,
        roll: 0,
      },
    };
  }

  // Scene 4 (510-780): Friend close-up with top headroom for PAKKA WADA (510-675) -> Hero smile (675-780)
  if (frame < CUTS.S5_START) {
    if (frame < CUTS.S4_HERO_CUT) {
      const u = smooth((frame - CUTS.S4_START) / 165);
      return {
        split: false,
        main: {
          pos: lerp3([-6.4, 1.36, 15.1], [-6.6, 1.34, 14.65], u),
          target: [-6.8, 1.32, 11.4],
          fov: 52,
          roll: 0,
        },
      };
    }
    const u = smooth((frame - CUTS.S4_HERO_CUT) / 105);
    return {
      split: false,
      main: {
        pos: lerp3([0.35, 1.36, 4.05], [0.25, 1.34, 3.65], u),
        target: [0.2, 1.32, 0.4],
        fov: 52,
        roll: 0,
      },
    };
  }

  // Scene 5 (780-990): Exterior Night Yard pulled right/back so BIG BULL e-rickshaw is 100% uncropped
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - CUTS.S5_START) / 210);
    return {
      split: false,
      main: {
        pos: lerp3([0.65, 1.88, 16.8], [-0.35, 1.92, 16.1], u),
        target: lerp3([-1.45, 1.15, 8.6], [-1.55, 1.18, 8.6], u),
        fov: 54,
        roll: 0,
      },
    };
  }

  // Scene 6 (990-1260): Outside Office Cabin door — full Hero + handle reach + worried zoom with headroom
  if (frame < CUTS.S7_START) {
    const u = smooth((frame - CUTS.S6_START) / 270);
    return {
      split: false,
      main: {
        pos: lerp3([0.55, 1.42, 1.65], [0.85, 1.36, 0.95], u),
        target: lerp3([1.85, 1.22, -2.0], [1.65, 1.24, -1.9], u),
        fov: lerp(52, 48, u),
        roll: 0,
      },
    };
  }

  // Scene 7 (1260-1530): Pulled-back Split-Screen (Left: Shocked Hero, Right: Friend at Other Workshop)
  if (frame < CUTS.S8_START) {
    const dt = frame - CUTS.S7_START;
    const whip = dt < 8 ? (1 - smooth(dt / 8)) * 5.5 : 0;
    const u = smooth(dt / 270);
    return {
      split: true,
      left: {
        pos: lerp3([1.1, 1.34, 3.25], [1.2, 1.32, 2.95], u),
        target: [1.55, 1.18, -1.85],
        fov: 58,
        roll: whip,
      },
      right: {
        pos: lerp3([16.5, 1.34, 5.75], [16.5, 1.32, 5.35], u),
        target: [16.5, 1.18, 0.5],
        fov: 58,
        roll: -whip,
      },
    };
  }

  // Scene 8 (1530-1830): Angry Hero with full headroom -> zoom out revealing glowing Office Cabin behind
  if (frame < CUTS.S9_START) {
    const dt = frame - CUTS.S8_START;
    const shakeEnv = dt < 24 ? Math.pow(1 - dt / 24, 1.4) : 0;
    const sx = Math.sin(dt * 2.8) * 0.14 * shakeEnv;
    const sy = Math.cos(dt * 3.4) * 0.12 * shakeEnv;
    const sRoll = Math.sin(dt * 3.9) * 2.6 * shakeEnv;
    if (frame < CUTS.S8_ZOOM_OUT) {
      return {
        split: false,
        main: {
          pos: [0.2 + sx, 1.38 + sy, 3.85],
          target: [0.2 + sx * 0.4, 1.24 + sy * 0.4, 0.4],
          fov: 50,
          roll: sRoll,
        },
      };
    }
    const zu = smooth((frame - CUTS.S8_ZOOM_OUT) / 180);
    return {
      split: false,
      main: {
        pos: lerp3([0.2, 1.38, 3.85], [-1.35, 1.84, 4.95], zu),
        target: lerp3([0.2, 1.24, 0.4], [1.35, 1.26, -2.1], zu),
        fov: lerp(50, 54, zu),
        roll: 0,
      },
    };
  }

  // Scene 9 (1830-2040): Hero steps forward, full body/headroom cleanly above DOUBLE VERIFY FIRST! banner
  if (frame < CUTS.S10_START) {
    const u = smooth((frame - CUTS.S9_START) / 210);
    return {
      split: false,
      main: {
        pos: lerp3([0.2, 1.42, 5.2], [0.2, 1.36, 4.75], u),
        target: [0.2, 0.82, 1.35],
        fov: 52,
        roll: 0,
      },
    };
  }

  // Scene 10 (2040-2340): Centered Hero from frame 2040 onward, upper-center framing clear of bottom CTA pills
  const u = smooth((frame - CUTS.S10_START) / 300);
  const ang = lerp(-0.08, 0.36, u);
  const rad = lerp(4.25, 4.55, u);
  return {
    split: false,
    main: {
      pos: [0.2 + Math.sin(ang) * rad, lerp(1.52, 1.72, u), 1.35 + Math.cos(ang) * rad],
      target: [0.2, 0.88, 1.15],
      fov: 54,
      roll: 0,
    },
  };
}
