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
  const t = frame / DAY14_FPS;
  // Continuous subtle handheld breathing drift (never frozen)
  const swayX = Math.sin(t * 1.42) * 0.042 + Math.sin(t * 0.67) * 0.022;
  const swayY = Math.cos(t * 1.85) * 0.03 + Math.sin(t * 0.83) * 0.016;
  const swayRoll = Math.sin(t * 1.18) * 0.55;

  const withHandheld = (pose: CamPose, amp = 1.0): CamPose => ({
    pos: [pose.pos[0] + swayX * amp, pose.pos[1] + swayY * amp, pose.pos[2]],
    target: [pose.target[0] + swayX * 0.35 * amp, pose.target[1] + swayY * 0.35 * amp, pose.target[2]],
    fov: pose.fov,
    roll: pose.roll + swayRoll * amp,
  });

  // =========================================================
  // SCENE 1 [0-240f / 8.0s]: Hook (Set A: Studio Stage)
  // =========================================================
  // Shot 1A (0-90f / 3.0s): Fast whip-pan + dolly-in to glowing phone screen (0-26f),
  // then rapid pull-back reveal to shocked/excited character face & upper body (26-90f)
  if (frame < 90) {
    if (frame < 26) {
      const u = smooth(frame / 26);
      const easeOut = 1 - Math.pow(1 - clamp(frame / 26, 0, 1), 3);
      return withHandheld(
        {
          pos: [lerp(-1.95, 0.24, easeOut), lerp(1.55, 1.24, u), lerp(2.55, 1.38, easeOut)],
          target: [lerp(-0.4, 0.22, easeOut), lerp(1.25, 1.18, u), lerp(0.0, 0.35, u)],
          fov: lerp(54, 42, easeOut),
          roll: lerp(-7.5, 0.8, easeOut),
        },
        0.55
      );
    }
    const pullU = smooth((frame - 26) / 56);
    return withHandheld({
      pos: [lerp(0.24, -0.18, pullU), lerp(1.24, 1.48, pullU), lerp(1.38, 3.65, pullU)],
      target: [lerp(0.22, 0.0, pullU), lerp(1.18, 1.32, pullU), lerp(0.35, 0.0, pullU)],
      fov: lerp(42, 48, pullU),
      roll: lerp(0.8, 0.0, pullU),
    });
  }

  // Shot 1B (90-165f / 2.5s): Low-Angle Hero Shot looking slightly upward as hero gestures
  if (frame < 165) {
    const u = smooth((frame - 90) / 75);
    return withHandheld({
      pos: [lerp(-0.92, -0.52, u), lerp(0.78, 0.86, u), lerp(3.75, 3.45, u)],
      target: [lerp(-0.08, 0.04, u), lerp(1.28, 1.36, u), 0.04],
      fov: 49,
      roll: lerp(-1.4, 0.6, u),
    });
  }

  // Shot 1C (165-240f / 2.5s): Medium Close-Up with punchy dolly-in on S1_ZOOM
  if (frame < CUTS.S2_START) {
    const u = smooth((frame - 165) / 75);
    return withHandheld({
      pos: [lerp(0.42, 0.12, u), lerp(1.48, 1.54, u), lerp(3.55, 2.75, u)],
      target: [0.0, lerp(1.32, 1.38, u), 0.05],
      fov: lerp(48, 45, u),
      roll: 0.4,
    });
  }

  // =========================================================
  // SCENE 2 [240-480f / 8.0s]: Milestone Flex (Set A: Studio Stage)
  // =========================================================
  // Shot 2A (240-320f / 2.67s): Over-the-Shoulder (looking past hero shoulder at glowing phone)
  if (frame < 320) {
    const u = smooth((frame - 240) / 80);
    return withHandheld({
      pos: [lerp(-0.92, -0.78, u), lerp(1.56, 1.48, u), lerp(-0.95, -0.82, u)],
      target: [lerp(0.24, 0.28, u), lerp(1.22, 1.26, u), lerp(0.45, 0.55, u)],
      fov: 48,
      roll: -1.1,
    });
  }

  // Shot 2B (320-395f / 2.5s): Low-Angle Hero Shot (anticipation crouch -> celebratory jump!)
  if (frame < 395) {
    const u = smooth((frame - 320) / 75);
    const jumpLift = smooth((frame - CUTS.S2_JUMP) / 30) * 0.24;
    return withHandheld({
      pos: [lerp(0.68, 0.42, u), lerp(0.76, 0.88, u), lerp(3.85, 4.18, u)],
      target: [0.06, 1.32 + jumpLift, 0.04],
      fov: 50,
      roll: lerp(1.2, -0.6, u),
    });
  }

  // Shot 2C (395-480f / 2.83s): Side Tracking Shot orbiting right-to-front as hero celebrates
  if (frame < CUTS.S3_START) {
    const u = smooth((frame - 395) / 85);
    return withHandheld({
      pos: [lerp(2.15, 1.05, u), lerp(1.42, 1.5, u), lerp(3.05, 3.65, u)],
      target: [lerp(0.15, 0.05, u), 1.34, 0.08],
      fov: 50,
      roll: 0.5,
    });
  }

  // =========================================================
  // SCENE 3 [480-780f / 10.0s]: Raat 1 Baje & Subah 7 Baje (Set B: Bedroom)
  // =========================================================
  const bx = SET_ORIGIN.BEDROOM[0];

  // Shot 3A (480-565f / 2.83s): Medium Close-Up (1:00 AM wake-up & eyes snap open)
  if (frame < 565) {
    const u = smooth((frame - 480) / 85);
    return withHandheld({
      pos: [bx + lerp(1.32, 0.96, u), lerp(1.52, 1.46, u), lerp(2.1, 1.75, u)],
      target: [bx - 0.06, 1.34, -0.25],
      fov: 48,
      roll: -0.8,
    });
  }

  // Shot 3B (565-650f / 2.83s): Over-the-Shoulder (looking past hero shoulder at cyan-glowing phone)
  if (frame < 650) {
    const u = smooth((frame - 565) / 85);
    return withHandheld({
      pos: [bx + lerp(-0.78, -0.62, u), lerp(1.54, 1.48, u), lerp(-1.12, -0.96, u)],
      target: [bx + 0.16, 1.24, 0.35],
      fov: 49,
      roll: 0.9,
    });
  }

  // Shot 3C (650-715f / 2.17s): Low-Angle Hero Shot across bed (captures 7:00 AM morning light wipe!)
  if (frame < 715) {
    const u = smooth((frame - 650) / 65);
    return withHandheld({
      pos: [bx + lerp(1.75, 1.95, u), lerp(0.96, 1.04, u), lerp(2.15, 1.95, u)],
      target: [bx - 0.05, 1.32, -0.32],
      fov: 50,
      roll: -1.0,
    });
  }

  // Shot 3D (715-780f / 2.17s): Side Tracking Shot (7:00 AM urgent wake-up refresh)
  if (frame < CUTS.S4_START) {
    const u = smooth((frame - 715) / 65);
    return withHandheld({
      pos: [bx + lerp(2.25, 1.45, u), lerp(1.52, 1.44, u), lerp(1.55, 2.25, u)],
      target: [bx - 0.05, 1.32, -0.3],
      fov: 50,
      roll: 0.6,
    });
  }

  // =========================================================
  // SCENE 4 [780-990f / 7.0s]: Karkhana 10:00 AM (Set C: Sofa Factory)
  // =========================================================
  const kx = SET_ORIGIN.KARKHANA[0];

  // Shot 4A (780-855f / 2.5s): Side Tracking Shot (hammering sofa frame + weight shifts)
  if (frame < 855) {
    const u = smooth((frame - 780) / 75);
    return withHandheld({
      pos: [kx + lerp(-2.75, -2.05, u), lerp(1.62, 1.52, u), lerp(3.65, 3.15, u)],
      target: [kx + 0.14, 1.24, 0.18],
      fov: 50,
      roll: 0.5,
    });
  }

  // Shot 4B (855-925f / 2.33s): Over-the-Shoulder (sneaking phone up behind sofa work)
  if (frame < 925) {
    const u = smooth((frame - 855) / 70);
    return withHandheld({
      pos: [kx + lerp(0.95, 0.78, u), lerp(1.64, 1.58, u), lerp(-0.88, -0.74, u)],
      target: [kx - 0.14, 1.22, 0.52],
      fov: 48,
      roll: -0.9,
    });
  }

  // Shot 4C (925-990f / 2.17s): Low-Angle Hero Shot (mallet action + nervous sideways glance)
  if (frame < CUTS.S5_START) {
    const u = smooth((frame - 925) / 65);
    return withHandheld({
      pos: [kx + lerp(-1.85, -1.48, u), lerp(0.8, 0.92, u), lerp(3.55, 3.35, u)],
      target: [kx + 0.16, 1.32, 0.14],
      fov: 50,
      roll: 1.1,
    });
  }

  // =========================================================
  // SCENE 5 [990-1170f / 6.0s]: Punchline 3:00 PM -> 7:00 PM (Set C: Sofa Factory)
  // =========================================================
  // Shot 5A (990-1075f / 2.83s): Medium Close-Up (carrying & pressing final cushion onto sofa)
  if (frame < 1075) {
    const u = smooth((frame - 990) / 85);
    return withHandheld({
      pos: [kx + lerp(-1.55, -1.32, u), lerp(1.52, 1.42, u), lerp(3.15, 2.82, u)],
      target: [kx + 0.2, 1.18, 0.35],
      fov: 49,
      roll: -0.5,
    });
  }

  // Shot 5B (1075-1170f / 3.17s): Wide Side Tracking Pull-Back (7:00 PM tired sweat wipe)
  if (frame < CUTS.S6_START) {
    const u = smooth((frame - 1075) / 95);
    return withHandheld({
      pos: lerp3([kx - 1.85, 1.56, 3.4], [kx - 2.35, 1.78, 5.1], u),
      target: [kx + 0.1, 1.22, 0.12],
      fov: 50,
      roll: 0.3,
    });
  }

  // =========================================================
  // SCENE 6 [1170-1440f / 9.0s]: CTA Ending (Set A: Studio Stage)
  // =========================================================
  // Shot 6A (1170-1255f / 2.83s): Side Tracking Shot -> Front (hero strides forward)
  if (frame < 1255) {
    const u = smooth((frame - 1170) / 85);
    return withHandheld({
      pos: [lerp(2.1, 0.38, u), lerp(1.42, 1.48, u), lerp(3.45, 4.05, u)],
      target: [lerp(0.1, 0.0, u), 1.16, 0.25],
      fov: 50,
      roll: lerp(-1.2, 0.0, u),
    });
  }

  // Shot 6B (1255-1345f / 3.0s): Low-Angle Hero Shot (FOLLOW CTA emphatic point, clear of bottom buttons)
  if (frame < 1345) {
    const u = smooth((frame - 1255) / 90);
    return withHandheld({
      pos: [lerp(-0.52, -0.22, u), lerp(0.88, 0.98, u), lerp(4.15, 3.98, u)],
      target: [0.0, 1.1, 0.32],
      fov: 50,
      roll: 0.8,
    });
  }

  // Shot 6C (1345-1440f / 3.17s): Medium Close-Up (SHARE CTA wide gesture, feet clear of bottom buttons)
  const u = smooth((frame - 1345) / 95);
  return withHandheld({
    pos: [lerp(0.24, 0.0, u), lerp(1.5, 1.46, u), lerp(4.1, 3.92, u)],
    target: [0.0, 1.1, 0.35],
    fov: 50,
    roll: -0.4,
  });
}
