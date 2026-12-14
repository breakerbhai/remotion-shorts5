import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 720; // 24.0s at 30fps

// Shot boundaries
export const SHOT1_END = 155;
export const TRANS1_START = 156;
export const TRANS1_END = 163;
export const SHOT2_START = 164;
export const SHOT2_END = 290;
export const TRANS2_START = 291;
export const TRANS2_END = 298;
export const SHOT3_START = 299;
export const SHOT3_END = 520;
export const SHOT4_START = 521;

export type BridgeStage =
  | "shot1_day30"
  | "trans1"
  | "shot2_day1"
  | "trans2"
  | "shot3_skill"
  | "shot4_climax";

export function stageAt(frame: number): BridgeStage {
  if (frame <= SHOT1_END) return "shot1_day30";
  if (frame <= TRANS1_END) return "trans1";
  if (frame <= SHOT2_END) return "shot2_day1";
  if (frame <= TRANS2_END) return "trans2";
  if (frame <= SHOT3_END) return "shot3_skill";
  return "shot4_climax";
}

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.max(lo, Math.min(hi, v));

export const lerp = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

export const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const smootherstep = (edge0: number, edge1: number, x: number): number => {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Directional whip-pan motion-blur intensity (0..1) during Transitions 1 & 2.
 */
export function getWhipBlurAmount(frame: number): number {
  if (frame >= TRANS1_START && frame <= TRANS1_END) {
    const u = (frame - TRANS1_START) / (TRANS1_END - TRANS1_START);
    return Math.sin(u * Math.PI);
  }
  if (frame >= TRANS2_START && frame <= TRANS2_END) {
    const u = (frame - TRANS2_START) / (TRANS2_END - TRANS2_START);
    return Math.sin(u * Math.PI);
  }
  return 0;
}

/**
 * Shot 1 Hero Vehicle Trajectory (Frames 18..152):
 * Speeds from x = -14 to x = +14 along z = -7.5.
 * Launches off broken gap at Frame 95 with 0.45x slow-motion for 35 frames (95..130),
 * tilting +18 deg nose-up mid-air and slamming onto right cliff at Frame 135.
 */
export function getShot1VehiclePose(frame: number): {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  pitchZ: number; // + = nose up
  isSlowMo: boolean;
  impactProgress: number; // >= 0 after Frame 135
} {
  if (frame > 162) {
    return {
      visible: false,
      x: 14,
      y: 0,
      z: -7.5,
      pitchZ: 0,
      isSlowMo: false,
      impactProgress: 0,
    };
  }

  // Piecewise time-warped X progression:
  // 0..95: accelerates from x = -14 -> -2.2 (bridge gap launch edge)
  // 95..130: 0.45x slow-motion crossing the 4.5m gap (x = -2.2 -> +1.8)
  // 130..135: terminal plunge to landing edge (x = +1.8 -> +2.4)
  // 135..155: rolls onto right cliff (x = +2.4 -> +14.0)
  let x = -14;
  let y = 0.05;
  let pitchZ = 0;

  if (frame < 95) {
    const u = smoothstep(10, 95, frame);
    x = lerp(-14, -2.2, Math.pow(u, 1.15));
    // Slight sagging bridge dip between x = -5 and -2.2
    const bridgeDip = smoothstep(-5.2, -2.2, x) * -0.18;
    y = 0.05 + bridgeDip;
    pitchZ = x > -5 ? 0.06 : 0;
  } else if (frame <= 135) {
    // 0.45x slow-mo across 95..130, then quick drop 130..135
    const rawU =
      frame <= 130
        ? ((frame - 95) / 35) * 0.86
        : 0.86 + ((frame - 130) / 5) * 0.14;
    const u = clamp(rawU, 0, 1);
    x = lerp(-2.2, 2.45, u);
    // Parabolic jump arc peaking +1.35m above cliff height
    const arc = Math.sin(u * Math.PI) * 1.42;
    y = 0.05 + arc - 0.12 * (1 - u);
    // Tilts 18 deg (0.314 rad) nose-up mid-air, pitching down before impact
    pitchZ = lerp(0.314, -0.12, smoothstep(0.45, 1.0, u));
  } else {
    const u = smoothstep(135, 158, frame);
    x = lerp(2.45, 14.5, u);
    // Suspension slam & bounce at frame 135..144
    const dt = frame - 135;
    const slam = Math.exp(-0.28 * dt) * Math.sin(dt * 0.9) * -0.14;
    y = 0.05 + slam;
    pitchZ = Math.exp(-0.26 * dt) * Math.cos(dt * 0.7) * -0.11;
  }

  return {
    visible: true,
    x,
    y,
    z: -7.5,
    pitchZ,
    isSlowMo: frame >= 95 && frame <= 130,
    impactProgress: frame >= 135 ? (frame - 135) / FPS : 0,
  };
}

/**
 * Shot 4 Climax Vehicle Trajectory (Frames 535..685):
 * Second vehicle cleanly clears the repaired/stunt ramp across the golden sunset canyon.
 */
export function getShot4VehiclePose(frame: number): {
  visible: boolean;
  x: number;
  y: number;
  z: number;
  pitchZ: number;
} {
  if (frame < 530 || frame > 700) {
    return { visible: false, x: -15, y: 0, z: -7.5, pitchZ: 0 };
  }
  const u = smoothstep(535, 685, frame);
  const x = lerp(-15, 15, u);
  const gapU = clamp((x - -2.2) / 4.6, 0, 1);
  const inGap = x > -2.2 && x < 2.4;
  const arc = inGap ? Math.sin(gapU * Math.PI) * 1.25 : 0;
  const pitchZ = inGap ? Math.cos(gapU * Math.PI) * 0.24 : 0;
  return { visible: true, x, y: 0.05 + arc, z: -7.5, pitchZ };
}

export type HostExpr = "normal" | "shocked" | "happy";
export type HostPose = "pointBack" | "shocked" | "shrug" | "holdCard" | "cheer";

export interface HostAnimState {
  expr: HostExpr;
  pose: HostPose;
  mouthOpen: number; // 0..1
  mouthWide: number; // 0.7..1.25
  blink: boolean;
  scarfWave: number;
  scarfSpeedMult: number;
  bodyBob: number;
  headTilt: number;
}

export interface CaptionChunk {
  startFrame: number;
  endFrame: number;
  words: string[];
  highlightWord?: string;
}

export const CAPTION_CHUNKS: CaptionChunk[] = [
  { startFrame: 8, endFrame: 68, words: ["I", "built", "this", "canyon", "bridge"], highlightWord: "bridge" },
  { startFrame: 69, endFrame: 152, words: ["watch", "the", "jump", "on", "DAY", "30"], highlightWord: "30" },
  { startFrame: 168, endFrame: 235, words: ["Here", "was", "my", "DAY", "1", "scene"], highlightWord: "1" },
  { startFrame: 236, endFrame: 290, words: ["flat", "hills", "and", "stuck", "cars"], highlightWord: "stuck" },
  { startFrame: 304, endFrame: 410, words: ["Then", "I", "loaded", "1", "SKILL"], highlightWord: "SKILL" },
  { startFrame: 411, endFrame: 518, words: ["automated", "curves", "10X", "FASTER"], highlightWord: "10X" },
  { startFrame: 528, endFrame: 620, words: ["Now", "every", "stunt", "hits", "hard"], highlightWord: "hits" },
  { startFrame: 621, endFrame: 715, words: ["Comment", "ZERO", "for", "the", "pack"], highlightWord: "ZERO" },
];

export function getHostAnimState(frame: number): HostAnimState {
  // Expression by narrative beat
  let expr: HostExpr = "normal";
  if (frame >= 92 && frame <= 155) {
    expr = "shocked"; // O O eyes during bridge jump!
  } else if (frame >= 521) {
    expr = "happy"; // ^ ^ happy eyes at climax!
  }

  // Pose by shot
  let pose: HostPose = "pointBack";
  if (frame >= 92 && frame <= 155) {
    pose = "shocked";
  } else if (frame >= SHOT2_START && frame <= SHOT2_END) {
    pose = "shrug";
  } else if (frame >= SHOT3_START && frame <= SHOT3_END) {
    pose = "holdCard";
  } else if (frame >= SHOT4_START) {
    pose = "cheer";
  }

  // Natural blinks outside shocked/happy moments
  const blinkFrames = [38, 80, 210, 355, 470];
  const blink =
    expr === "normal" &&
    blinkFrames.some((bf) => Math.abs(frame - bf) <= 2);

  // Deterministic syllable-style mouth articulation while captions are active
  const activeCap = CAPTION_CHUNKS.find(
    (c) => frame >= c.startFrame && frame <= c.endFrame
  );
  let mouthOpen = 0;
  let mouthWide = 1.0;
  if (activeCap) {
    const s = Math.sin(frame * 0.62) * 0.5 + 0.5;
    const s2 = Math.cos(frame * 0.95) * 0.5 + 0.5;
    mouthOpen = clamp(0.18 + s * 0.65 * s2, 0, 1);
    mouthWide = 0.84 + Math.sin(frame * 0.42) * 0.22;
  }

  // Scarf whips violently during jump (frames 95..145)
  const jumpBoost =
    frame >= 95 && frame <= 148
      ? Math.sin(smoothstep(95, 110, frame) * Math.PI * 0.5) *
        (1 - smoothstep(135, 152, frame))
      : 0;
  const scarfSpeedMult = 1.0 + jumpBoost * 1.9;
  const scarfWave = frame * 0.24 * (1 + jumpBoost * 0.35);

  const bodyBob =
    pose === "cheer"
      ? Math.abs(Math.sin(frame * 0.22)) * 0.055
      : Math.sin(frame * 0.1) * 0.014;
  const headTilt =
    pose === "shrug"
      ? 0.08
      : pose === "shocked"
        ? -0.06
        : Math.sin(frame * 0.09) * 0.035;

  return {
    expr,
    pose,
    mouthOpen,
    mouthWide,
    blink,
    scarfWave,
    scarfSpeedMult,
    bodyBob,
    headTilt,
  };
}

export interface CameraPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

/**
 * 9:16 Camera Choreography (FOV = 52 deg):
 * - Shot 1 (0..155): [0.35, 1.15, 4.6] -> lookAt [0, 0.85, -4.0] (+ trauma shake on landing at Frame 135)
 * - Shot 3 (299..520): Dollies closer [0.15, 1.12, 3.85] -> lookAt [0, 0.92, -3.5]
 * - Shot 4 (521..720): Pulls back [0.25, 1.2, 4.5] -> lookAt [0, 0.9, -4.2] with celebratory bounce
 */
export function getCameraState(frame: number): CameraPose {
  if (frame <= TRANS1_END) {
    const pos = new THREE.Vector3(0.35, 1.15, 4.6);
    const lookAt = new THREE.Vector3(0, 0.85, -4.0);
    // Subtle push-in during slow-mo jump
    const slowPush =
      smoothstep(85, 125, frame) * (1 - smoothstep(132, 155, frame)) * 0.32;
    pos.z -= slowPush;

    // Impact shake when vehicle slams onto right cliff at Frame 135
    if (frame >= 135) {
      const dt = (frame - 135) / FPS;
      const trauma = Math.exp(-5.5 * dt);
      pos.x += Math.sin(frame * 3.1) * 0.07 * trauma;
      pos.y += Math.cos(frame * 3.8) * 0.065 * trauma;
    }

    // Whip-pan horizontal sweep in Transition 1 (156..163)
    if (frame >= TRANS1_START) {
      const u = smoothstep(TRANS1_START, TRANS1_END, frame);
      lookAt.x += u * 5.2;
    }
    return { position: pos, lookAt, fov: 52 };
  }

  if (frame <= TRANS2_END) {
    // Shot 2 camera (for whip-pan exit on 291..298)
    const pos = new THREE.Vector3(0, 1.12, 4.35);
    const lookAt = new THREE.Vector3(0, 0.95, 0);
    if (frame >= TRANS2_START) {
      const u = smoothstep(TRANS2_START, TRANS2_END, frame);
      lookAt.x -= (1 - u) * 5.2;
    }
    return { position: pos, lookAt, fov: 52 };
  }

  if (frame <= SHOT3_END) {
    const t3 = smootherstep(SHOT3_START, SHOT3_START + 26, frame);
    const pos = new THREE.Vector3(
      lerp(0.28, 0.15, t3),
      lerp(1.16, 1.12, t3),
      lerp(4.45, 3.85, t3)
    );
    const lookAt = new THREE.Vector3(0, 0.96, -3.4);
    return { position: pos, lookAt, fov: 52 };
  }

  // Shot 4 Climax
  const t4 = smootherstep(SHOT4_START, SHOT4_START + 24, frame);
  const bounce = Math.sin(frame * 0.18) * 0.025;
  const pos = new THREE.Vector3(
    lerp(0.15, 0.25, t4),
    lerp(1.12, 1.2, t4) + bounce,
    lerp(3.85, 4.5, t4)
  );
  const lookAt = new THREE.Vector3(0, 0.92, -4.2);
  return { position: pos, lookAt, fov: 52 };
}
