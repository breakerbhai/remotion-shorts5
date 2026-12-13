import * as THREE from 'three';

export function computeSafeCameraPose(
  targetObj: THREE.Object3D,
  fovDeg: number = 50,
  marginFactor: number = 1.38,
  azimuthOffsetRad: number = 0.15,
  elevationOffset: number = 0.25
) {
  const box = new THREE.Box3().setFromObject(targetObj);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const safeHeight = Math.max(size.y, 1.6);
  const fovRad = THREE.MathUtils.degToRad(fovDeg);
  const distance = ((safeHeight / 2) / Math.tan(fovRad / 2)) * marginFactor;

  const lookAt = new THREE.Vector3(center.x, box.min.y + safeHeight * 0.54, center.z);
  const cameraPos = new THREE.Vector3(
    lookAt.x + Math.sin(azimuthOffsetRad) * distance,
    lookAt.y + elevationOffset,
    lookAt.z + Math.cos(azimuthOffsetRad) * distance
  );

  return { cameraPos, lookAt, distance, safeHeight };
}

export function smoothTrackCamera(
  camera: THREE.PerspectiveCamera,
  currentLookAt: THREE.Vector3,
  desiredPos: THREE.Vector3,
  desiredLookAt: THREE.Vector3,
  lerpAlpha: number = 0.12
) {
  camera.position.lerp(desiredPos, lerpAlpha);
  currentLookAt.lerp(desiredLookAt, lerpAlpha);
  camera.lookAt(currentLookAt);
}

/**
 * Declarative multi-step camera choreography (adapted from av/remotion-bits `Scene3D` + `Step`).
 * Evaluates smooth cubic-eased transitions between camera steps at any frame.
 */
export interface CameraStep {
  id: string;
  duration: number; // frames
  pos: [number, number, number];
  look: [number, number, number];
  fov?: number;
  roll?: number;
  transitionFrames?: number;
}

const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export function evaluateCameraSteps(steps: CameraStep[], frame: number): {
  stepId: string;
  pos: THREE.Vector3;
  look: THREE.Vector3;
  fov: number;
  roll: number;
} {
  let cursor = 0;
  let activeIdx = steps.length - 1;
  let enterFrame = 0;
  for (let i = 0; i < steps.length; i++) {
    const end = cursor + steps[i].duration;
    if (frame < end || i === steps.length - 1) {
      activeIdx = i;
      enterFrame = cursor;
      break;
    }
    cursor = end;
  }

  const cur = steps[activeIdx];
  const prev = activeIdx > 0 ? steps[activeIdx - 1] : null;
  const transDur = cur.transitionFrames ?? 24;
  const rawP = transDur > 0 ? Math.max(0, Math.min(1, (frame - enterFrame) / transDur)) : 1;
  const k = prev ? easeInOutCubic(rawP) : 1;

  const p0 = prev ? prev.pos : cur.pos;
  const l0 = prev ? prev.look : cur.look;
  return {
    stepId: cur.id,
    pos: new THREE.Vector3(
      p0[0] + (cur.pos[0] - p0[0]) * k,
      p0[1] + (cur.pos[1] - p0[1]) * k,
      p0[2] + (cur.pos[2] - p0[2]) * k,
    ),
    look: new THREE.Vector3(
      l0[0] + (cur.look[0] - l0[0]) * k,
      l0[1] + (cur.look[1] - l0[1]) * k,
      l0[2] + (cur.look[2] - l0[2]) * k,
    ),
    fov: (prev?.fov ?? cur.fov ?? 50) + ((cur.fov ?? 50) - (prev?.fov ?? cur.fov ?? 50)) * k,
    roll: (prev?.roll ?? cur.roll ?? 0) + ((cur.roll ?? 0) - (prev?.roll ?? cur.roll ?? 0)) * k,
  };
}

/**
 * Trapezoidal walk velocity profile (adapted from denerFernandes/animeStudio `walkTo`):
 * smooth ease-in acceleration, constant cruise, smooth ease-out deceleration with zero foot sliding.
 */
export function trapezoidWalkProgress(u: number, rampFrac = 0.2): number {
  const t = Math.max(0, Math.min(1, u));
  const r = Math.max(0.01, Math.min(0.45, rampFrac));
  const v = 1 / (1 - r);
  if (t < r) return 0.5 * (v / r) * t * t;
  if (t > 1 - r) {
    const dt = 1 - t;
    return 1 - 0.5 * (v / r) * dt * dt;
  }
  return 0.5 * v * r + v * (t - r);
}
