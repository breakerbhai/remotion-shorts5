import * as THREE from "three";

export const FPS = 30;
export const TOTAL_FRAMES = 300; // 10.0 seconds at 30fps
export const FIRE_FRAME = 86;
export const IMPACT_FRAME = 164;

// World placement constants
export const TANK_POS = new THREE.Vector3(-3.1, 0, 7.2);
export const TANK_YAW = -0.31; // Tank hull angled toward snowman corridor
export const SNOWMAN_POS = new THREE.Vector3(3.3, 0, -14.8);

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

// Deterministic Mulberry32 PRNG
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// 2D deterministic value noise for sculpted snowdrifts
function hash2(ix: number, iz: number): number {
  const h = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return h - Math.floor(h);
}

export function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return lerp(lerp(a, b, ux), lerp(c, d, ux), uz);
}

export function fbm2D(x: number, z: number, octaves = 4): number {
  let val = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    val += amp * (noise2D(x * freq, z * freq) * 2 - 1);
    freq *= 2.04;
    amp *= 0.48;
  }
  return val;
}

/**
 * Deterministic arctic snowfield elevation at (x, z), including rolling drifts,
 * tank track ruts behind the tank, and subtle flattening under tank & snowman.
 */
export function getTerrainHeight(x: number, z: number, frame = 0): number {
  // Multi-octave rolling snowdrifts
  let h = fbm2D(x * 0.065 + 4.2, z * 0.065 - 1.9, 4) * 0.72;
  // Wind-carved sastrugi ridges
  h += Math.sin(x * 0.38 + z * 0.18 + fbm2D(x * 0.14, z * 0.14, 2) * 2.2) * 0.085;

  // Raise outer battlefield perimeter gently into snowbanks
  const distFromCorridor = Math.hypot(x * 0.9, z + 3.5);
  h += smoothstep(18, 52, distFromCorridor) * 3.8;

  // Flatten slightly at tank footprint & carve deep dual tank track ruts behind it
  const dxT = x - TANK_POS.x;
  const dzT = z - TANK_POS.z;
  const cosY = Math.cos(-TANK_YAW);
  const sinY = Math.sin(-TANK_YAW);
  // Local tank coords: +lx = right, +lz = rear (since tank faces -Z in local frame)
  const lx = dxT * cosY - dzT * sinY;
  const lz = dxT * sinY + dzT * cosY;

  const tankPadMask = 1 - smoothstep(2.6, 5.4, Math.hypot(lx, lz));
  h = lerp(h, 0.0, tankPadMask * 0.88);

  // Track ruts trailing behind and under the tank (lz from -2.3 to +22)
  if (lz > -2.5 && lz < 24) {
    const alongFade =
      smoothstep(-2.5, -1.3, lz) * (1 - smoothstep(14, 24, lz));
    const leftRut = Math.exp(-Math.pow((lx + 1.38) / 0.42, 2));
    const rightRut = Math.exp(-Math.pow((lx - 1.38) / 0.42, 2));
    const centerBerms =
      Math.exp(-Math.pow((lx + 1.92) / 0.28, 2)) +
      Math.exp(-Math.pow((lx - 1.92) / 0.28, 2)) +
      Math.exp(-Math.pow((lx + 0.84) / 0.24, 2)) +
      Math.exp(-Math.pow((lx - 0.84) / 0.24, 2));
    h -= (leftRut + rightRut) * 0.18 * alongFade;
    h += centerBerms * 0.075 * alongFade;
  }

  // Snowman pedestal mound + post-impact blast crater
  const distS = Math.hypot(x - SNOWMAN_POS.x, z - SNOWMAN_POS.z);
  const snowmanPad = 1 - smoothstep(1.2, 3.8, distS);
  h = lerp(h, 0.04, snowmanPad * 0.85);
  h += Math.exp(-Math.pow(distS / 1.15, 2)) * 0.14;

  if (frame >= IMPACT_FRAME) {
    const craterGrow = smoothstep(IMPACT_FRAME, IMPACT_FRAME + 4, frame);
    const crater = Math.exp(-Math.pow(distS / 1.25, 2)) * 0.28;
    const rim = Math.exp(-Math.pow((distS - 1.45) / 0.45, 2)) * 0.11;
    h += (rim - crater) * craterGrow;
  }

  return h;
}

/**
 * Computes exact muzzle world tip and firing unit direction at any frame.
 * Tank turret aims cleanly from TANK_POS toward SNOWMAN_POS chest height.
 */
export function getTurretAngles(frame: number): {
  turretYaw: number; // relative to hull yaw
  gunPitch: number;  // radians (+ = elevate upward)
  recoilOffset: number; // meters backward (+Z in barrel local frame, since barrel points -Z)
  hullPitch: number; // radians (+ = nose up rock back)
  hullDrop: number;  // meters suspension compression
} {
  // Base direction from tank to snowman
  const dx = SNOWMAN_POS.x - TANK_POS.x;
  const dz = SNOWMAN_POS.z - TANK_POS.z;
  const targetWorldYaw = Math.atan2(-dx, -dz); // local -Z rotated by Y yaw
  const alignedRelYaw = targetWorldYaw - TANK_YAW;

  // Turret slews smoothly into lock-on from frames 6..68
  const slewT = smootherstep(6, 68, frame);
  const turretYaw = lerp(alignedRelYaw - 0.18, alignedRelYaw, slewT);

  // Barrel elevates smoothly from slight depression into firing elevation
  const elevT = smootherstep(18, 72, frame);
  const gunPitch = lerp(-0.025, 0.032, elevT);

  // 2nd-order spring barrel recoil at FIRE_FRAME
  let recoilOffset = 0;
  let hullPitch = 0;
  let hullDrop = 0;
  if (frame >= FIRE_FRAME) {
    const dt = (frame - FIRE_FRAME) / FPS;
    // Rapid kick backward over ~0.07s, then damped spring return with slight ~7% overshoot
    const kickIn = smoothstep(0, 0.075, dt);
    const springReturn =
      Math.exp(-4.8 * dt) * (Math.cos(9.2 * dt) + 0.52 * Math.sin(9.2 * dt));
    recoilOffset = kickIn * 0.64 * Math.max(-0.07, springReturn);

    // Hull rocks back (+nose up) and bounces on torsion-bar suspension
    const rockIn = smoothstep(0, 0.09, dt);
    const hullSpring =
      Math.exp(-3.9 * dt) * (Math.cos(7.8 * dt) + 0.45 * Math.sin(7.8 * dt));
    hullPitch = rockIn * 0.048 * hullSpring;
    hullDrop = -rockIn * 0.055 * Math.exp(-4.5 * dt) * Math.sin(7.8 * dt + 0.4);
  }

  return { turretYaw, gunPitch, recoilOffset, hullPitch, hullDrop };
}

export function getMuzzleWorldTransform(frame: number): {
  position: THREE.Vector3;
  direction: THREE.Vector3;
} {
  const { turretYaw, gunPitch, recoilOffset, hullPitch, hullDrop } =
    getTurretAngles(frame);
  const baseY = getTerrainHeight(TANK_POS.x, TANK_POS.z, frame);

  // Match exact hierarchy from TankModel:
  // Root at (TANK_POS.x, baseY, TANK_POS.z), rotY = TANK_YAW
  // Hull pivot at (0, 0.65 + hullDrop, 0), rotX = hullPitch
  // Turret pivot at (0, 1.02, -0.18), rotY = turretYaw
  // Gun pivot at (0, 0.24, -1.12), rotX = gunPitch
  // Barrel tip at (0, 0, -3.55 + recoilOffset)
  const rootMat = new THREE.Matrix4().makeTranslation(
    TANK_POS.x,
    baseY,
    TANK_POS.z
  );
  rootMat.multiply(new THREE.Matrix4().makeRotationY(TANK_YAW));

  const hullMat = new THREE.Matrix4().makeTranslation(0, 0.65 + hullDrop, 0);
  hullMat.multiply(new THREE.Matrix4().makeRotationX(hullPitch));

  const turretMat = new THREE.Matrix4().makeTranslation(0, 1.02, -0.18);
  turretMat.multiply(new THREE.Matrix4().makeRotationY(turretYaw));

  const gunMat = new THREE.Matrix4().makeTranslation(0, 0.24, -1.12);
  gunMat.multiply(new THREE.Matrix4().makeRotationX(gunPitch));

  const worldMat = rootMat
    .multiply(hullMat)
    .multiply(turretMat)
    .multiply(gunMat);

  const tipLocal = new THREE.Vector3(0, 0, -3.58 + recoilOffset);
  const position = tipLocal.applyMatrix4(worldMat);

  const dirLocal = new THREE.Vector3(0, 0, -1);
  const direction = dirLocal
    .transformDirection(worldMat)
    .normalize();

  return { position, direction };
}

/**
 * Deterministic shell trajectory from muzzle tip at FIRE_FRAME to snowman chest at IMPACT_FRAME.
 * Includes brief bullet-time slow-motion mid-flight curve for cinematic tracking.
 */
export function getShellState(frame: number): {
  active: boolean;
  progress: number;
  position: THREE.Vector3;
  velocityDir: THREE.Vector3;
  speedFactor: number;
} {
  if (frame < FIRE_FRAME || frame >= IMPACT_FRAME) {
    return {
      active: false,
      progress: frame < FIRE_FRAME ? 0 : 1,
      position: new THREE.Vector3(),
      velocityDir: new THREE.Vector3(0, 0, -1),
      speedFactor: 0,
    };
  }

  const start = getMuzzleWorldTransform(FIRE_FRAME).position;
  const endY = getTerrainHeight(SNOWMAN_POS.x, SNOWMAN_POS.z, 0) + 1.15;
  const end = new THREE.Vector3(SNOWMAN_POS.x, endY, SNOWMAN_POS.z);

  const rawT = (frame - FIRE_FRAME) / (IMPACT_FRAME - FIRE_FRAME);
  // Variable time-warp: fast launch -> slow-mo inspection mid-air -> rapid terminal strike
  // Monotonic Hermite-like warp: fast at start & end, slow around t=0.45..0.7
  const warp =
    rawT +
    0.16 * Math.sin(rawT * Math.PI * 2) * (1 - smoothstep(0.75, 1.0, rawT)) -
    0.05 * Math.sin(rawT * Math.PI);
  const u = clamp(
    0.22 * rawT + 0.78 * clamp(warp, 0, 1),
    0,
    1
  );

  // Subtle ballistic arc (+0.18m apex)
  const arcY = Math.sin(u * Math.PI) * 0.18;
  const pos = new THREE.Vector3().lerpVectors(start, end, u);
  pos.y += arcY;

  // Tangent velocity direction
  const uNext = clamp(u + 0.01, 0, 1);
  const nextPos = new THREE.Vector3().lerpVectors(start, end, uNext);
  nextPos.y += Math.sin(uNext * Math.PI) * 0.18;
  const velocityDir = nextPos.sub(pos).normalize();

  // Derivative approx for visual glow / distortion intensity
  const speedFactor = 1.0 - 0.55 * Math.exp(-Math.pow((rawT - 0.55) / 0.22, 2));

  return {
    active: true,
    progress: u,
    position: pos,
    velocityDir,
    speedFactor,
  };
}

export interface CameraKeyframe {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
  roll: number;
}

/**
 * 3-stage cinematic camera choreography:
 * 1. Low-angle 3/4 hero framing on tank & barrel lock-on + firing shock (0..102)
 * 2. Whip-pan + slow-mo shell flight lateral track (102..154)
 * 3. Dramatic impact close-up on snowman explosion + trauma camera shake + aftermath orbit (154..300)
 */
export function getCameraState(frame: number): CameraKeyframe {
  const tankGround = getTerrainHeight(TANK_POS.x, TANK_POS.z, frame);
  const snowGround = getTerrainHeight(SNOWMAN_POS.x, SNOWMAN_POS.z, frame);
  const muzzleAtFire = getMuzzleWorldTransform(FIRE_FRAME).position;

  // Stage 1: Wide 9:16 3/4 hero framing — entire tank, tracks, turret, full barrel + snowman downrange
  // Hold through firing (f=0..98) so full muzzle flash, sparks & barrel recoil stay inside frame
  const t1 = smootherstep(0, 96, frame);
  const heroPos = new THREE.Vector3(
    lerp(0.85, 1.35, t1),
    tankGround + lerp(3.05, 3.2, t1),
    lerp(21.4, 20.1, t1)
  );
  const heroLook = new THREE.Vector3(
    lerp(-2.05, -1.85, t1),
    tankGround + lerp(1.42, 1.5, t1),
    lerp(5.2, 4.6, t1)
  );
  const heroFov = lerp(58, 57, t1);

  // Stage 2: Smooth shell tracking keeping BOTH glowing shell AND snowman downrange in frame
  const shellNow = getShellState(clamp(frame, FIRE_FRAME + 1, IMPACT_FRAME - 1));
  const snowmanTarget = new THREE.Vector3(
    SNOWMAN_POS.x,
    snowGround + 1.25,
    SNOWMAN_POS.z
  );
  const shellSideDir = new THREE.Vector3()
    .crossVectors(shellNow.velocityDir, new THREE.Vector3(0, 1, 0))
    .normalize();
  const trackPos = shellNow.position
    .clone()
    .addScaledVector(shellSideDir, 3.85)
    .addScaledVector(shellNow.velocityDir, -4.6)
    .add(new THREE.Vector3(0, 1.05, 0));
  // Aim ahead between shell and snowman so both stay comfortably inside 9:16 frame
  const trackLook = shellNow.position.clone().lerp(snowmanTarget, 0.42);
  const trackFov = 58;

  // Stage 3: Full-body snowman shatter framing with generous ground & sky margin for all 72 debris chunks
  const t3 = smootherstep(IMPACT_FRAME - 8, TOTAL_FRAMES, frame);
  const impactPos = new THREE.Vector3(
    SNOWMAN_POS.x - lerp(4.1, 5.3, t3),
    snowGround + lerp(2.1, 2.7, t3),
    SNOWMAN_POS.z + lerp(11.6, 12.9, t3)
  );
  const impactLook = new THREE.Vector3(
    SNOWMAN_POS.x + lerp(0.05, 0.15, t3),
    snowGround + lerp(1.55, 1.35, t3),
    SNOWMAN_POS.z
  );
  const impactFov = lerp(58, 59, t3);

  // Blend Stage 1 -> Stage 2 after firing burst is clearly seen (frames 94..112)
  const w12 = smootherstep(94, 112, frame);
  // Blend Stage 2 -> Stage 3 ahead of impact (frames 146..160)
  const w23 = smootherstep(146, 160, frame);

  const pos = heroPos.clone().lerp(trackPos, w12).lerp(impactPos, w23);
  const lookAt = heroLook.clone().lerp(trackLook, w12).lerp(impactLook, w23);
  let fov = lerp(lerp(heroFov, trackFov, w12), impactFov, w23);
  let roll = 0;

  // Subtle whip-pan tilt during fast camera transitions
  const whip1 = Math.sin(w12 * Math.PI) * 0.04;
  const whip2 = Math.sin(w23 * Math.PI) * -0.035;
  roll += whip1 + whip2;

  // Firing shock micro-shake (frames 86..104)
  if (frame >= FIRE_FRAME && frame < FIRE_FRAME + 22) {
    const dtFire = (frame - FIRE_FRAME) / FPS;
    const traumaFire = Math.exp(-8.5 * dtFire);
    const sx = Math.sin(frame * 2.7 + 1.1) * 0.09 * traumaFire;
    const sy = Math.cos(frame * 3.4 + 0.4) * 0.08 * traumaFire;
    pos.x += sx;
    pos.y += sy;
    lookAt.x += sx * 0.6;
    lookAt.y += sy * 0.6;
    roll += Math.sin(frame * 4.1) * 0.018 * traumaFire;
    fov += traumaFire * 1.4;
  }

  // Impact trauma decay camera shake (frames 164..220)
  if (frame >= IMPACT_FRAME) {
    const dtImp = (frame - IMPACT_FRAME) / FPS;
    const trauma = Math.exp(-3.9 * dtImp);
    const sq = trauma * trauma;
    const jx =
      (Math.sin(frame * 2.91) * 0.6 + Math.cos(frame * 4.73) * 0.4) *
      0.24 *
      sq;
    const jy =
      (Math.cos(frame * 3.37) * 0.65 + Math.sin(frame * 5.19) * 0.35) *
      0.22 *
      sq;
    const jz = Math.sin(frame * 2.13) * 0.14 * sq;
    pos.x += jx;
    pos.y += jy;
    pos.z += jz;
    lookAt.x += jx * 0.7;
    lookAt.y += jy * 0.7;
    roll += Math.sin(frame * 3.9 + 0.7) * 0.036 * sq;
    fov += sq * 2.4;
  }

  // Clamp camera above ground snow surface
  const camGround = getTerrainHeight(pos.x, pos.z, frame);
  if (pos.y < camGround + 0.38) {
    pos.y = camGround + 0.38;
  }

  void muzzleAtFire;

  return { position: pos, lookAt, fov, roll };
}
