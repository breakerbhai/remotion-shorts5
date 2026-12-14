import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 300; // 10.0s at 30fps

// Key narrative beat frames
export const GATE_DOWN_FRAME = 65;
export const LIP_START = 115;
export const LIP_END = 195;
export const TRAIN_START = 195;
export const TRAIN_END = 275;

// World placement constants (1 unit = 1 meter)
export const VAN_POS = new THREE.Vector3(-0.65, 0, -2.2);
export const VAN_YAW = -0.14;
export const CHAR_POS = new THREE.Vector3(0.85, 0, -1.85);
export const CHAR_YAW = -0.45;
export const GATE_PIVOT = new THREE.Vector3(-2.6, 0, -6.2);
export const STREELAMP_POS = new THREE.Vector3(-2.8, 4.6, -5.2);

// Directional rain & cloth wind vector (4.5 m/s)
export const WIND_VEC = new THREE.Vector3(-0.85, 0.12, 0.45).normalize();
export const WIND_SPEED = 4.5;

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
 * Road crown camber height (+0.04m at x=0 across x: -3.2..+3.2).
 */
export function getRoadHeight(x: number): number {
  if (Math.abs(x) > 3.2) return 0;
  const nx = x / 3.2;
  return 0.04 * (1 - nx * nx);
}

/**
 * Railway barrier boom angle in radians:
 * Lowers from 75 deg (Frame 0) to 0 deg horizontal (Frame 65) with 2 damped micro-bounces.
 */
export function getBarrierAngle(frame: number): number {
  const startAngle = (75 * Math.PI) / 180;
  if (frame <= GATE_DOWN_FRAME) {
    const t = smoothstep(0, GATE_DOWN_FRAME, frame);
    // Ease-in quadratic gravity drop near horizontal
    const drop = Math.pow(t, 1.45);
    return startAngle * (1 - drop);
  }
  // 2 damped micro-bounces above 0 deg over ~28 frames
  const dt = frame - GATE_DOWN_FRAME;
  if (dt > 30) return 0;
  const bounce = Math.abs(Math.sin(dt * 0.24)) * Math.exp(-0.11 * dt) * 0.095;
  return bounce;
}

/**
 * Dual windshield wipers sweeping 0 deg -> 78 deg and back every 42 frames.
 */
export function getWiperAngle(frame: number): number {
  const cycle = (frame % 42) / 42;
  const sweep = Math.sin(cycle * Math.PI);
  return sweep * ((78 * Math.PI) / 180);
}

/**
 * Crossing signal alternating twin red lamp intensities (pulses every 18 frames).
 */
export function getCrossingSignalState(frame: number): {
  leftLamp: number;
  rightLamp: number;
} {
  const phase = Math.floor(frame / 18) % 2;
  const sub = (frame % 18) / 18;
  const pulse = 0.35 + 0.65 * Math.sin(sub * Math.PI);
  return {
    leftLamp: phase === 0 ? pulse : 0.05,
    rightLamp: phase === 1 ? pulse : 0.05,
  };
}

/**
 * Deterministic lip-sync animation synced to 4 spoken syllables:
 * "Gaa-di... aa ra-hi hai..." across Frames 115..195.
 */
export function getCharacterAnimation(frame: number): {
  jawDrop: number;      // 0 .. 0.014m
  lipWidthScale: number; // 0.88 .. 1.12
  headNod: number;      // radians pitch
  headYaw: number;      // radians look toward signal & camera
  blinkClosed: number;  // 0 open .. 1 closed
} {
  // Natural eye blinks centered at Frames 48, 134, and 240
  const blinkAt = [48, 134, 240];
  let blinkClosed = 0;
  for (const bf of blinkAt) {
    const d = Math.abs(frame - bf);
    if (d <= 3) {
      blinkClosed = Math.max(blinkClosed, 1 - d / 3.5);
    }
  }

  // 4 spoken syllable windows inside Frames 115..195
  const syllables: Array<{ start: number; peak: number; end: number; open: number; width: number }> = [
    { start: 116, peak: 122, end: 131, open: 0.013, width: 1.08 }, // "Gaa-"
    { start: 131, peak: 136, end: 143, open: 0.008, width: 0.90 }, // "-di..."
    { start: 151, peak: 158, end: 168, open: 0.014, width: 1.12 }, // "aa"
    { start: 169, peak: 175, end: 183, open: 0.011, width: 0.92 }, // "ra-hi"
    { start: 183, peak: 188, end: 195, open: 0.012, width: 1.06 }, // "hai..."
  ];

  let jawDrop = 0;
  let lipWidthScale = 1.0;
  for (const s of syllables) {
    if (frame >= s.start && frame <= s.end) {
      const env =
        frame < s.peak
          ? smoothstep(s.start, s.peak, frame)
          : 1 - smoothstep(s.peak, s.end, frame);
      jawDrop = Math.max(jawDrop, s.open * env);
      lipWidthScale = lerp(1.0, s.width, env);
    }
  }

  // Subtle conversational head nod + gaze up toward crossing signal & train
  const speakEnv =
    smoothstep(LIP_START - 6, LIP_START + 8, frame) *
    (1 - smoothstep(LIP_END - 8, LIP_END + 10, frame));
  const headNod =
    -0.06 +
    Math.sin(frame * 0.22) * 0.045 * speakEnv +
    smoothstep(185, 225, frame) * 0.08;
  const headYaw =
    lerp(0.18, 0.28, smoothstep(60, 120, frame)) -
    smoothstep(190, 240, frame) * 0.42;

  return { jawDrop, lipWidthScale, headNod, headYaw, blinkClosed };
}

/**
 * Express train X position rushing across z = -8.5 from x = -28 to x = +28 (Frames 195..275).
 */
export function getTrainX(frame: number): number | null {
  if (frame < TRAIN_START - 4 || frame > TRAIN_END + 6) return null;
  const u = (frame - TRAIN_START) / (TRAIN_END - TRAIN_START);
  return lerp(-28, 28, u);
}

export interface CameraPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

/**
 * 3-stage 9:16 cinema camera choreography (FOV = 54 deg):
 * - Stage 1 (0..110): Establishing 3/4 low hero shot showing road, full van, barrier gate & character
 * - Stage 2 (111..210): Smooth cubic-bezier dolly to medium close-up on open van door & lip-sync
 * - Stage 3 (211..300): Pull-back with subtle train-rumble trauma shake (0.018m) during express pass-by
 */
export function getCameraPose(frame: number): CameraPose {
  // Stage 1: Establishing hero framing (pulled cleanly along 3/4 diagonal so full van & barrier stay inside 9:16)
  const s1T = smootherstep(0, 110, frame);
  const p1 = new THREE.Vector3(
    lerp(3.65, 2.55, s1T),
    lerp(1.52, 1.38, s1T),
    lerp(7.2, 3.6, s1T)
  );
  const l1 = new THREE.Vector3(
    lerp(-0.25, 0.08, s1T),
    lerp(1.22, 1.26, s1T),
    lerp(-3.4, -3.5, s1T)
  );

  // Stage 2: Medium close-up on open van door & character lip-sync
  const p2 = new THREE.Vector3(1.75, 1.48, 0.35);
  const l2 = new THREE.Vector3(0.65, 1.45, -1.95);

  // Stage 3: Pull-back as express train speeds across z = -8.5
  const s3T = smootherstep(210, 295, frame);
  const p3 = new THREE.Vector3(
    lerp(2.1, 2.55, s3T),
    lerp(1.42, 1.48, s3T),
    lerp(1.4, 2.85, s3T)
  );
  const l3 = new THREE.Vector3(
    lerp(0.25, -0.15, s3T),
    lerp(1.38, 1.35, s3T),
    lerp(-3.8, -5.8, s3T)
  );

  // Smooth cubic-bezier-like blends between Stage 1 -> 2 (frames 98..120) and Stage 2 -> 3 (frames 200..220)
  const w12 = smootherstep(98, 120, frame);
  const w23 = smootherstep(200, 220, frame);

  const pos = p1.clone().lerp(p2, w12).lerp(p3, w23);
  const lookAt = l1.clone().lerp(l2, w12).lerp(l3, w23);

  // Train-rumble handheld trauma shake (amplitude ~0.018m) as train passes z = -8.5
  if (frame >= TRAIN_START && frame <= TRAIN_END + 10) {
    const trainCenter = 1 - Math.abs((frame - 235) / 45);
    const rumble = clamp(trainCenter, 0, 1);
    const amp = 0.018 * rumble;
    pos.x += Math.sin(frame * 2.9) * amp;
    pos.y += Math.cos(frame * 3.7) * amp * 0.85;
    lookAt.y += Math.sin(frame * 4.1) * amp * 0.6;
  }

  return { position: pos, lookAt, fov: 54 };
}
