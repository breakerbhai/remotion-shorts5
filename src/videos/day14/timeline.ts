// Timeline, scene cuts, set offsets, and camera rig for Day14ViewsShort (1080x1920, 30fps, 1440 frames = 48.0s)
export const DAY14_FPS = 30;
export const DAY14_FRAMES = 1440;
export const VIDEO_WIDTH = 1080;
export const VIDEO_HEIGHT = 1920;
export const D_SCALE = 0.56;

export const CUTS = {
  S1_START: 0,
  S1_ZOOM: 135,
  S1_END: 240,

  S2_START: 240,
  S2_JUMP: 365,
  S2_END: 480,

  S3_START: 480,
  S3_MORNING: 690,
  S3_END: 780,

  S4_START: 780,
  S4_END: 990,

  S5_START: 990,
  S5_TIRED: 1065,
  S5_END: 1170,

  S6_START: 1170,
  S6_FOLLOW: 1245,
  S6_SHARE: 1320,
  S6_END: 1440,
} as const;

// Spatial origin for each of the 3 isolated procedural sets
export const SET_ORIGIN = {
  STUDIO: [0, 0, 0] as const,
  BEDROOM: [28, 0, 0] as const,
  KARKHANA: [-28, 0, 0] as const,
} as const;

export const AT = {
  HERO_STUDIO: [0, 0.02, 0] as const,
  HERO_BEDROOM: [28, 0.24, -0.35] as const,
  HERO_KARKHANA: [-28 + 0.15, 0.02, 0.1] as const,
  HERO_CTA: [0, 0.02, 0.35] as const,
} as const;

export interface CamPose {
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

export function day14Cameras(frame: number): CamPose {
  // 1. [0:00 - 0:08] (0-240f) Hook (Set A: Studio Stage)
  // Medium close-up (z = 4.2, y = 1.55), slight fast zoom-in (z = 4.2 -> 3.5) on "achanak views aana shuru ho jaye"
  if (frame < CUTS.S2_START) {
    const zoomU = smooth((frame - CUTS.S1_ZOOM) / 70);
    const z = lerp(4.2, 3.5, zoomU);
    return {
      pos: [0, 1.55, z],
      target: [0, 1.34, 0],
      fov: 48,
      roll: 0,
    };
  }

  // 2. [0:08 - 0:16] (240-480f) Milestone Flex (Set A: Studio Stage)
  // Slight swipe right showing glowing phone screen + milestone card, full headroom during jump (y + 0.35)
  if (frame < CUTS.S3_START) {
    const swipeU = smooth((frame - CUTS.S2_START) / 40);
    const pullU = smooth((frame - CUTS.S2_JUMP) / 50);
    return {
      pos: [lerp(0.0, 0.44, swipeU), lerp(1.55, 1.62, pullU), lerp(3.55, 4.15, pullU)],
      target: [lerp(0.0, 0.14, swipeU), lerp(1.34, 1.46, pullU), 0],
      fov: 50,
      roll: 0,
    };
  }

  // 3. [0:16 - 0:26] (480-780f) Raat 1 Baje & Subah 7 Baje (Set B: Bedroom)
  // Intimate side-angle shot (x = 2.6, y = 1.6, z = 2.4 relative to Bedroom origin)
  if (frame < CUTS.S4_START) {
    const bx = SET_ORIGIN.BEDROOM[0];
    const u = smooth((frame - CUTS.S3_START) / 300);
    return {
      pos: [bx + 2.6, 1.6, lerp(2.4, 2.25, u)],
      target: [bx - 0.1, 1.36, -0.35],
      fov: 50,
      roll: 0,
    };
  }

  // 4. [0:26 - 0:33] (780-990f) Karkhana 10:00 AM (Set C: Sofa Factory)
  // Medium-wide workshop side shot (x = -2.8, y = 1.8, z = 4.2 relative to Karkhana origin)
  if (frame < CUTS.S5_START) {
    const kx = SET_ORIGIN.KARKHANA[0];
    const u = smooth((frame - CUTS.S4_START) / 210);
    return {
      pos: [kx - 2.8, 1.8, lerp(4.2, 4.0, u)],
      target: [kx + 0.1, 1.24, 0.05],
      fov: 50,
      roll: 0,
    };
  }

  // 5. [0:33 - 0:39] (990-1170f) Punchline 3:00 PM -> 7:00 PM (Set C: Sofa Factory)
  // Slow pull-back (z = 4.0 -> 5.4)
  if (frame < CUTS.S6_START) {
    const kx = SET_ORIGIN.KARKHANA[0];
    const u = smooth((frame - CUTS.S5_START) / 180);
    return {
      pos: lerp3([kx - 2.4, 1.78, 4.0], [kx - 2.0, 1.72, 5.4], u),
      target: [kx + 0.1, 1.22, 0.05],
      fov: 50,
      roll: 0,
    };
  }

  // 6. [0:39 - 0:48] (1170-1440f) CTA Ending (Set A: Studio Stage)
  // Centered medium shot (z = 4.0, y = 1.55) clear of bottom FOLLOW & SHARE CTA buttons
  const u = smooth((frame - CUTS.S6_START) / 60);
  return {
    pos: [0, 1.55, lerp(4.25, 4.0, u)],
    target: [0, 1.18, 0.25],
    fov: 50,
    roll: 0,
  };
}
