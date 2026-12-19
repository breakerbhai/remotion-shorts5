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
  S6_FOLLOW: 1260,
  S6_SHARE: 1335,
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
  const t = frame / DAY14_FPS;
  // Continuous subtle handheld breathing drift (never frozen)
  const swayX = Math.sin(t * 1.42) * 0.036 + Math.sin(t * 0.67) * 0.018;
  const swayY = Math.cos(t * 1.85) * 0.024 + Math.sin(t * 0.83) * 0.014;
  const swayRoll = Math.sin(t * 1.18) * 0.42;

  const withHandheld = (pose: CamPose, amp = 1.0): CamPose => ({
    pos: [pose.pos[0] + swayX * amp, pose.pos[1] + swayY * amp, pose.pos[2]],
    target: [pose.target[0] + swayX * 0.35 * amp, pose.target[1] + swayY * 0.35 * amp, pose.target[2]],
    fov: pose.fov,
    roll: pose.roll + swayRoll * amp,
  });

  // =========================================================
  // SCENE 1 [0-240f / 8.0s]: Hook (Set A: Studio Stage)
  // =========================================================
  // Shot 1A (0-90f / 3.0s): Centered full framing from frame 0 (x=0, y=1.5, z=4.6),
  // then energetic front dolly-in to engage viewer
  if (frame < 90) {
    const u = smooth(frame / 85);
    return withHandheld({
      pos: [lerp(0.0, -0.32, u), lerp(1.5, 1.46, u), lerp(4.6, 3.85, u)],
      target: [0.0, 1.28, 0.05],
      fov: 48,
      roll: lerp(0.0, -0.6, u),
    });
  }

  // Shot 1B (90-165f / 2.5s): Low-Angle Front Hero Shot looking slightly upward
  if (frame < 165) {
    const u = smooth((frame - 90) / 75);
    return withHandheld({
      pos: [lerp(-0.68, -0.24, u), lerp(0.92, 1.02, u), lerp(4.15, 3.9, u)],
      target: [0.0, 1.26, 0.05],
      fov: 49,
      roll: lerp(-0.8, 0.4, u),
    });
  }

  // Shot 1C (165-240f / 2.5s): Front Medium Shot with punchy push-in on S1_ZOOM
  if (frame < CUTS.S2_START) {
    const u = smooth((frame - 165) / 75);
    return withHandheld({
      pos: [lerp(0.36, 0.0, u), lerp(1.5, 1.54, u), lerp(4.05, 3.55, u)],
      target: [0.0, 1.3, 0.08],
      fov: 48,
      roll: 0.35,
    });
  }

  // =========================================================
  // SCENE 2 [240-480f / 8.0s]: Milestone Flex (Set A: Studio Stage)
  // =========================================================
  // Shot 2A (240-320f / 2.67s): Locked Front Hero + Card framing (z >= 4.4, never behind head!)
  if (frame < 320) {
    const u = smooth((frame - 240) / 80);
    return withHandheld({
      pos: [lerp(-0.38, 0.36, u), lerp(1.52, 1.56, u), lerp(4.55, 4.42, u)],
      target: [lerp(-0.04, 0.08, u), 1.34, 0.04],
      fov: 49,
      roll: lerp(-0.5, 0.5, u),
    });
  }

  // Shot 2B (320-395f / 2.5s): Front Low-Angle Hero Shot (anticipation crouch -> celebratory jump!)
  if (frame < 395) {
    const u = smooth((frame - 320) / 75);
    const jumpLift = smooth((frame - CUTS.S2_JUMP) / 30) * 0.24;
    return withHandheld({
      pos: [lerp(0.48, 0.24, u), lerp(0.94, 1.04, u), lerp(4.4, 4.55, u)],
      target: [0.04, 1.32 + jumpLift, 0.04],
      fov: 50,
      roll: lerp(0.7, -0.4, u),
    });
  }

  // Shot 2C (395-480f / 2.83s): Front-Right Tracking Shot as hero celebrates
  if (frame < CUTS.S3_START) {
    const u = smooth((frame - 395) / 85);
    return withHandheld({
      pos: [lerp(1.45, 0.55, u), lerp(1.48, 1.52, u), lerp(4.15, 4.45, u)],
      target: [lerp(0.1, 0.0, u), 1.32, 0.06],
      fov: 50,
      roll: 0.4,
    });
  }

  // =========================================================
  // SCENE 3 [480-780f / 10.0s]: Raat 1 Baje & Subah 7 Baje (Set B: Bedroom)
  // =========================================================
  const bx = SET_ORIGIN.BEDROOM[0];

  // Shot 3A (480-565f / 2.83s): Front-Side Medium Shot (1:00 AM wake-up & eyes snap open)
  if (frame < 565) {
    const u = smooth((frame - 480) / 85);
    return withHandheld({
      pos: [bx + lerp(1.85, 1.45, u), lerp(1.62, 1.56, u), lerp(3.15, 2.85, u)],
      target: [bx - 0.04, 1.32, -0.25],
      fov: 49,
      roll: -0.6,
    });
  }

  // Shot 3B (565-650f / 2.83s): Clean Front-Side Angle (x=+2.4, y=1.7, z=3.4) showing phone swipe clearly
  if (frame < 650) {
    const u = smooth((frame - 565) / 85);
    return withHandheld({
      pos: [bx + lerp(2.4, 2.15, u), lerp(1.7, 1.66, u), lerp(3.4, 3.25, u)],
      target: [bx - 0.05, 1.32, -0.28],
      fov: 50,
      roll: 0.5,
    });
  }

  // Shot 3C (650-715f / 2.17s): Front-Side Low-Angle Hero Shot (captures 7:00 AM morning light wipe!)
  if (frame < 715) {
    const u = smooth((frame - 650) / 65);
    return withHandheld({
      pos: [bx + lerp(1.55, 1.85, u), lerp(1.12, 1.24, u), lerp(3.1, 2.95, u)],
      target: [bx - 0.05, 1.3, -0.32],
      fov: 50,
      roll: -0.7,
    });
  }

  // Shot 3D (715-780f / 2.17s): Front-Side Tracking Shot (7:00 AM urgent wake-up refresh)
  if (frame < CUTS.S4_START) {
    const u = smooth((frame - 715) / 65);
    return withHandheld({
      pos: [bx + lerp(2.35, 1.65, u), lerp(1.62, 1.56, u), lerp(2.8, 3.25, u)],
      target: [bx - 0.05, 1.3, -0.3],
      fov: 50,
      roll: 0.5,
    });
  }

  // =========================================================
  // SCENE 4 [780-990f / 7.0s]: Karkhana 10:00 AM (Set C: Sofa Factory)
  // =========================================================
  const kx = SET_ORIGIN.KARKHANA[0];

  // Shot 4A (780-855f / 2.5s): Front-Side 3/4 Tracking Shot (hammering sofa frame + weight shifts)
  if (frame < 855) {
    const u = smooth((frame - 780) / 75);
    return withHandheld({
      pos: [kx + lerp(-2.65, -2.15, u), lerp(1.85, 1.78, u), lerp(4.6, 4.35, u)],
      target: [kx + 0.14, 1.22, 0.22],
      fov: 50,
      roll: 0.45,
    });
  }

  // Shot 4B (855-925f / 2.33s): Locked Front-Side 3/4 View (x=-2.2, y=1.9, z=4.8) facing brick wall
  if (frame < 925) {
    const u = smooth((frame - 855) / 70);
    return withHandheld({
      pos: [kx + lerp(-2.2, -1.95, u), lerp(1.9, 1.84, u), lerp(4.8, 4.55, u)],
      target: [kx + 0.14, 1.22, 0.24],
      fov: 50,
      roll: -0.5,
    });
  }

  // Shot 4C (925-990f / 2.17s): Front-Left Low-Angle Hero Shot (mallet action + nervous phone glance)
  if (frame < CUTS.S5_START) {
    const u = smooth((frame - 925) / 65);
    return withHandheld({
      pos: [kx + lerp(-2.35, -1.85, u), lerp(1.12, 1.28, u), lerp(4.45, 4.25, u)],
      target: [kx + 0.16, 1.26, 0.18],
      fov: 50,
      roll: 0.65,
    });
  }

  // =========================================================
  // SCENE 5 [990-1170f / 6.0s]: Punchline 3:00 PM -> 7:00 PM (Set C: Sofa Factory)
  // =========================================================
  // Shot 5A (990-1075f / 2.83s): Front-Side 3/4 Shot (carrying & seating final cushion cleanly onto sofa)
  if (frame < 1075) {
    const u = smooth((frame - 990) / 85);
    return withHandheld({
      pos: [kx + lerp(-2.25, -1.95, u), lerp(1.86, 1.74, u), lerp(4.75, 4.35, u)],
      target: [kx + 0.18, 1.18, 0.3],
      fov: 50,
      roll: -0.4,
    });
  }

  // Shot 5B (1075-1170f / 3.17s): Wide Front-Side Pull-Back (7:00 PM tired sweat wipe, wall clock visible)
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - 1075) / 95);
    return withHandheld({
      pos: lerp3([kx - 2.05, 1.76, 4.45], [kx - 2.35, 1.88, 5.25], u),
      target: [kx + 0.08, 1.22, 0.12],
      fov: 50,
      roll: 0.3,
    });
  }

  // =========================================================
  // SCENE 6 [1170-1440f / 9.0s]: CTA Ending (Set A: Studio Stage)
  // =========================================================
  // Shot 6A (1170-1255f / 2.83s): Front-Right Tracking Shot -> Center (hero strides forward)
  if (frame < 1255) {
    const u = smooth((frame - 1170) / 85);
    return withHandheld({
      pos: [lerp(1.35, 0.28, u), lerp(1.48, 1.5, u), lerp(4.15, 4.25, u)],
      target: [lerp(0.08, 0.0, u), 1.14, 0.25],
      fov: 50,
      roll: lerp(-0.7, 0.0, u),
    });
  }

  // Shot 6B (1255-1345f / 3.0s): Front Low-Angle Hero Shot (FOLLOW CTA emphatic point, clear of bottom buttons)
  if (frame < 1345) {
    const u = smooth((frame - 1255) / 90);
    return withHandheld({
      pos: [lerp(-0.46, -0.18, u), lerp(0.96, 1.06, u), lerp(4.25, 4.1, u)],
      target: [0.0, 1.08, 0.32],
      fov: 50,
      roll: 0.55,
    });
  }

  // Shot 6C (1345-1440f / 3.17s): Front Medium Shot (SHARE CTA wide gesture, feet clear of bottom buttons)
  const u = smooth((frame - 1345) / 95);
  return withHandheld({
    pos: [lerp(0.22, 0.0, u), lerp(1.52, 1.48, u), lerp(4.2, 4.02, u)],
    target: [0.0, 1.08, 0.35],
    fov: 50,
    roll: -0.35,
  });
}
