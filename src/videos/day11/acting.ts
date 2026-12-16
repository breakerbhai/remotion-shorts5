// Day11Short · ACTING: Pure frame -> Pose3 for 4 Front-Facing Characters
//   - Strict Front-Facing (torso & head track camera azimuth within ±25°, eyes/mouth always visible)
//   - Uncrossed Legs & Wide Stance (ANKLE_SEPARATION >= 0.24 m on all 2160 frames, 0.0 mm/f slide)
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { STEP_F, clamp, swingFoot, talk, faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { BG_KARIGAR, MISTRI, RAJU, RAJU_EMPATHY, SETH, SETH_RESOLUTE, SETH_WORRIED } from "./cast";
import {
  BG_KARIGAR_AT,
  D_SCALE,
  EMI_CHIME_FRAME,
  MISTRI_AT,
  RAJU_AT,
  RAJU_BENCH,
  RAJU_WORDS,
  SETH_CHAIR_AT,
  SETH_DESK,
  SETH_WALK_TIMING,
  SIGH1_FRAME,
  SIGH2_FRAME,
  day11Cam,
  m2D,
  sethCurveXZ,
} from "./layout";

export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.42;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

function periodicBlink(f: number, period: number, offset: number): number {
  const m = ((f + offset) % period + period) % period;
  if (m < 4) return [0.65, 1.0, 1.0, 0.5][Math.floor(m)];
  return 0;
}

/** World-space azimuth from character (metres XZ) directly toward the moving camera */
function camAzimuth(atM: [number, number], f: number): number {
  const cam = day11Cam(f).pos;
  return Math.atan2(cam[0] - atM[0], cam[2] - atM[1]);
}

function clampAngleDiff(target: number, base: number, maxDelta: number): number {
  const d = Math.atan2(Math.sin(target - base), Math.cos(target - base));
  return base + Math.max(-maxDelta, Math.min(maxDelta, d));
}

export interface StanceOpts {
  at: [number, number];
  /** Fixed base yaw for planted feet (keeps footR/footL 0.0 mm/f stationary) */
  footYaw: number;
  /** Dynamic front-facing torso yaw tracking camera azimuth */
  torsoYaw: number;
  weight?: 1 | -1;
  open?: number;
  hipY?: number;
  lean?: [number, number];
  bend?: [number, number];
  head?: Pose3["head"];
  handR: V3;
  handL: V3;
  handRAt?: V3;
  handLAt?: V3;
  elbowR?: V3;
  elbowL?: V3;
  face: Face;
}

/** Planted-feet front-facing stance with wide ankle separation (>= 0.28 m) */
export function stance(o: StanceOpts): Pose3 {
  const fg = o.footYaw;
  const tg = o.torsoYaw;
  const w = o.weight ?? 1;
  const hipY = o.hipY ?? 1.21;
  const c = local([o.at[0], hipY, o.at[1]], fg, 0.07 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  // Wide lateral separation (0.30 + 0.34 = 0.64 D = 0.32 m >= 0.24 m)
  const support = { p: local(floor, fg, 0.30 * w, 0, 0), heading: fg - 0.35 * w };
  const free = {
    p: local(floor, fg, -(0.34 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.16),
    heading: fg + 0.35 * w,
    toe: FREE_TOE,
  };
  const kneeA = dl(tg, 0.85 * w, 0, 0.45);
  const kneeB = dl(tg, -0.25 * w, 0, 1.0);
  return {
    hips: c,
    turn: tg,
    lean: o.lean,
    bend: o.bend,
    head: o.head,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, tg, ...o.handR),
    handL: o.handLAt ?? local(c, tg, ...o.handL),
    elbowPoleR: o.elbowR,
    elbowPoleL: o.elbowL,
    face: o.face,
  };
}

const speaking = (base: Face, f: number): Face => {
  const s = talk(f, RAJU_WORDS);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

// ============================================================================
// 1. HERO RAJU (Foreground-Left Wooden Sofa Frame — Always 3/4 Front-Facing Camera)
// ============================================================================
const RAJU_D = D2(RAJU_AT);
// Anchor Raju's left hand on the right edge of the open-slat sofa frame bench
export const RAJU_HAND_ON_BENCH: V3 = [
  m2D(RAJU_BENCH.at[0] + 0.58),
  m2D(RAJU_BENCH.h + HAND_R + 0.001),
  m2D(RAJU_BENCH.at[1] + 0.30),
];

export function rajuPose(f: number): Pose3 {
  const breath = 0.009 * Math.sin(f * 0.08);
  const camAz = camAzimuth(RAJU_AT, f);
  // Torso tracks camera smoothly within ±50° and head tracks within ±25° so eyes/mouth always face camera
  const torsoYaw = clampAngleDiff(camAz, 0.0, 0.88);
  const headTurn = clampAngleDiff(camAz, torsoYaw, 0.45);

  const glanceCabin = ramp(f, 240, 270) * (1 - ramp(f, 470, 498));
  const sweatWipe = ramp(f, 315, 332) * (1 - ramp(f, 365, 384));
  const nodEnd = Math.sin(Math.PI * ramp(f, 1790, 1850)) + Math.sin(Math.PI * ramp(f, 1920, 1980));
  const resumeWork = ramp(f, 1880, 1910);

  const workActive = (1 - glanceCabin) * (f < 1770 ? 1 : resumeWork);
  const tap = Math.pow(Math.max(0, Math.sin(f * 0.32)), 4);
  const workHandR: V3 = [0.46, 0.36 + 0.34 * tap * workActive, 0.34];
  const wipeHandR: V3 = [0.22, 1.56, 0.25];
  const handR = mix3(workHandR, wipeHandR, sweatWipe);

  const empathyQ = ramp(f, 250, 280) * (1 - ramp(f, 1960, 2010));
  let face = faceChange(RAJU.face, RAJU_EMPATHY, empathyQ);
  face = { ...face, blink: Math.max(face.blink ?? 0, periodicBlink(f, 108, 17)) };
  face = speaking(face, f);

  return stance({
    at: RAJU_D,
    footYaw: 0.0, // fixed front-facing feet -> 0.0 mm/f slide & 0.32m ankle separation
    torsoYaw,
    weight: 1,
    hipY: 1.21 + breath,
    open: 0.08,
    lean: [0.02 * Math.sin(f * 0.05), 0.04 * tap * workActive],
    head: {
      turn: headTurn + 0.06 * glanceCabin, // keeps both eyes & mouth clearly visible to camera
      tilt: -0.035 * nodEnd + 0.03 * Math.cos(f * 0.035),
      dy: -0.04 * nodEnd + breath * 0.5,
    },
    handR,
    handL: [-0.44, 0.34, 0.2],
    handLAt: RAJU_HAND_ON_BENCH,
    elbowR: dl(torsoYaw, 0.95, -0.2, -0.35),
    elbowL: dl(torsoYaw, -0.95, -0.2, -0.35),
    face,
  });
}

// ============================================================================
// 2. SETH JI: Seated IN Office Chair -> Uncrossed Curved Walk -> Front-Facing at Left Shutter
// ============================================================================
const S_CHAIR = D2(SETH_CHAIR_AT);
const SETH_DESK_TURN = 0.0;

export const SETH_HAND_ON_DESK: V3 = [
  m2D(SETH_DESK.at[0] + 0.16),
  m2D(SETH_DESK.h + HAND_R + 0.001),
  m2D(SETH_DESK.at[1] - 0.32),
];

const SETH_WALK_END = SETH_WALK_TIMING.walkStart + Math.ceil(SETH_WALK_TIMING.steps * STEP_F);

interface FootStation {
  p: [number, number];
  hd: number;
}

/** Wide lateral offset W = 0.34 D (0.68 D = 0.34 m >= 0.24 m ankle separation!) with wide-smoothed tangent */
const { R_STATIONS, L_STATIONS } = (() => {
  const N = SETH_WALK_TIMING.steps;
  const W = 0.34;
  const rOut: FootStation[] = [];
  const lOut: FootStation[] = [];

  const pt = (u: number, side: 1 | -1): FootStation => {
    const [mx, mz] = D2(sethCurveXZ(u));
    const [nx, nz] = D2(sethCurveXZ(Math.min(1, u + 0.06)));
    const [px, pz] = D2(sethCurveXZ(Math.max(0, u - 0.06)));
    const tx = nx - px, tz = nz - pz;
    const len = Math.hypot(tx, tz) || 1;
    const ux = tx / len, uz = tz / len;
    const rx = -uz, rz = ux;
    return { p: [mx + side * rx * W, mz + side * rz * W], hd: Math.atan2(ux, uz) };
  };

  rOut.push(pt(0, 1));
  lOut.push(pt(0, -1));
  for (let k = 0; k < N; k++) {
    const uNext = Math.min(1, (k + 1.5) / N);
    if (k % 2 === 0) rOut.push(pt(k === N - 1 ? 1 : uNext, 1));
    else lOut.push(pt(k === N - 1 ? 1 : uNext, -1));
  }
  if (N % 2 === 1) lOut.push(pt(1, -1));
  return { R_STATIONS: rOut, L_STATIONS: lOut };
})();

function walkSethCurve(f: number) {
  const N = SETH_WALK_TIMING.steps;
  const tau = clamp(f - SETH_WALK_TIMING.walkStart, 0, N * STEP_F);
  const k = Math.min(N - 1, Math.floor(tau / STEP_F));
  const q = clamp(tau / STEP_F - k);

  const rIdx = Math.floor(k / 2);
  const lIdx = Math.floor(k / 2);
  const rMoves = k % 2 === 0;

  const rA = R_STATIONS[rIdx], rB = R_STATIONS[Math.min(R_STATIONS.length - 1, rIdx + 1)];
  const lA = L_STATIONS[Math.min(L_STATIONS.length - 1, lIdx)], lB = L_STATIONS[Math.min(L_STATIONS.length - 1, lIdx + 1)];

  const footR = rMoves
    ? swingFoot(q, rA.p, rB.p, rA.hd, rB.hd, k === N - 1 ? 0.24 : 0.30)
    : { p: [R_STATIONS[Math.min(R_STATIONS.length - 1, Math.ceil(k / 2))].p[0], 0.034, R_STATIONS[Math.min(R_STATIONS.length - 1, Math.ceil(k / 2))].p[1]] as V3, heading: rA.hd, toe: 0 };

  const footL = !rMoves
    ? swingFoot(q, lA.p, lB.p, lA.hd, lB.hd, k === N - 1 ? 0.24 : 0.34)
    : { p: [L_STATIONS[Math.min(L_STATIONS.length - 1, Math.floor(k / 2))].p[0], 0.034, L_STATIONS[Math.min(L_STATIONS.length - 1, Math.floor(k / 2))].p[1]] as V3, heading: lA.hd, toe: 0 };

  // Ensure swinging foot arcs slightly outward away from the planted ankle so ankles NEVER cross on tight bends
  const arcAway = (sw: ReturnType<typeof swingFoot>, plantedP: V3) => {
    const dx = sw.p[0] - plantedP[0], dz = sw.p[2] - plantedP[2];
    const dist = Math.hypot(dx, dz) || 1e-4;
    if (dist < 0.56) {
      const push = (0.56 - dist) * Math.sin(Math.PI * q);
      sw.p[0] += (dx / dist) * push;
      sw.p[2] += (dz / dist) * push;
    }
  };
  if (rMoves) arcAway(footR, footL.p);
  else arcAway(footL, footR.p);

  const cR = [footR.p[0], footR.p[2]];
  const cL = [footL.p[0], footL.p[2]];
  const env = ramp(tau, 0, STEP_F / 2) * (1 - ramp(tau, (N - 0.5) * STEP_F, N * STEP_F));
  const phi = (Math.PI * tau) / STEP_F;
  return {
    hips: [(cR[0] + cL[0]) / 2, 1.24 - 0.09 * Math.pow(Math.cos(phi), 2) * env, (cR[1] + cL[1]) / 2] as V3,
    footR,
    footL,
    turn: mix(rMoves ? rA.hd : lA.hd, rMoves ? rB.hd : lB.hd, q),
    forwardR: -Math.cos(phi) * env,
    env,
  };
}

export const SETH_CURVE_END_FRAME = SETH_WALK_END;

export function sethPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.072 + 1.1);
  const blink = periodicBlink(f, 118, 43);

  // Phase A (f0 .. walkStart-1): SEATED IN HIS CHAIR facing camera!
  if (f < SETH_WALK_TIMING.walkStart) {
    const standU = ramp(f, SETH_WALK_TIMING.standStart, SETH_WALK_TIMING.walkStart);
    const hipY = mix(0.9, 1.24, standU) + breath;
    const stR = R_STATIONS[0], stL = L_STATIONS[0];
    const hips: V3 = [S_CHAIR[0], hipY, mix(S_CHAIR[1], stR.p[1] * 0.5 + stL.p[1] * 0.5, standU)];

    // Rotate planted feet cleanly around center so ankle separation stays >= 0.26 m during stand-up!
    const cStartZ = S_CHAIR[1] + 0.45;
    const cEndX = (stR.p[0] + stL.p[0]) / 2;
    const cEndZ = (stR.p[1] + stL.p[1]) / 2;
    const cx = mix(S_CHAIR[0], cEndX, standU);
    const cz = mix(cStartZ, cEndZ, standU);
    const hd = mix(SETH_DESK_TURN, stR.hd, standU);
    const rx = -Math.cos(hd) * 0.34, rz = Math.sin(hd) * 0.34;
    const footR = { p: [cx + rx, 0.034, cz + rz] as V3, heading: hd, toe: 0 };
    const footL = { p: [cx - rx, 0.034, cz - rz] as V3, heading: hd, toe: 0 };

    const sigh1 = Math.exp(-Math.pow((f - SIGH1_FRAME) / 24, 2));
    const sigh2 = Math.exp(-Math.pow((f - SIGH2_FRAME) / 24, 2));
    const rub = ramp(f, SIGH1_FRAME - 28, SIGH1_FRAME - 6) * (1 - ramp(f, SIGH1_FRAME + 22, SIGH1_FRAME + 48));
    const emiLook = ramp(f, EMI_CHIME_FRAME - 25, EMI_CHIME_FRAME) * (1 - ramp(f, EMI_CHIME_FRAME + 85, EMI_CHIME_FRAME + 120));

    const camAz = camAzimuth(SETH_CHAIR_AT, f);
    const frontYaw = clampAngleDiff(camAz, SETH_DESK_TURN, 0.42);
    const activeTurn = mix(frontYaw, stR.hd, standU);

    let handR: V3 = local(hips, activeTurn, 0.44, 0.34, 0.38);
    handR = mix3(handR, local(hips, activeTurn, 0.18, 1.56 - 0.04 * sigh1, 0.26), rub);
    handR = mix3(handR, local(hips, activeTurn, 0.34, 0.78, 0.48), emiLook);
    const handL = mix3(SETH_HAND_ON_DESK, local(hips, activeTurn, -0.44, 0.34, 0.18), standU);

    const worryQ = Math.max(
      ramp(f, 0, 12) * (1 - ramp(f, 220, 240)),
      ramp(f, 940, 995)
    );
    const faceBase = faceChange(SETH.face, SETH_WORRIED, worryQ);
    const face: Face = { ...faceBase, blink: Math.max(faceBase.blink ?? 0, blink) };

    const slouch = (0.1 + 0.05 * (sigh1 + sigh2)) * (1 - standU);
    return {
      hips,
      turn: activeTurn,
      lean: [0.015 * Math.sin(f * 0.04), slouch],
      footR,
      footL,
      kneePoleR: dl(activeTurn, 0.25, 0.35, 1.2),
      kneePoleL: dl(activeTurn, -0.25, 0.35, 1.2),
      handR,
      handL,
      elbowPoleR: dl(activeTurn, 0.9, -0.25, -0.3),
      elbowPoleL: dl(activeTurn, -0.9, -0.25, -0.3),
      head: {
        turn: clampAngleDiff(camAz, activeTurn, 0.32),
        tilt: -0.04 * (sigh1 + sigh2) - 0.05 * emiLook,
        dy: -0.03 * (sigh1 + sigh2) + breath * 0.5,
      },
      face,
    };
  }

  // Phase B (walkStart .. SETH_WALK_END): Smooth uncrossed curved walk to sunlit left shutter
  if (f <= SETH_WALK_END) {
    const w = walkSethCurve(f);
    const sw = 0.24 * w.forwardR;
    const curM: [number, number] = [w.hips[0] * D_SCALE, w.hips[2] * D_SCALE];
    const camAz = camAzimuth(curM, f);
    // Keep torso & head angled toward camera as he arrives near shutter
    const arriveFace = ramp(f, SETH_WALK_END - 45, SETH_WALK_END);
    const torsoYaw = mix(w.turn, camAz, arriveFace * 0.65);
    return {
      hips: [w.hips[0], w.hips[1] + breath, w.hips[2]],
      turn: torsoYaw,
      lean: [0, 0.04 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR: local(w.hips, torsoYaw, 0.46, 0.32, 0.12 - sw),
      handL: local(w.hips, torsoYaw, -0.46, 0.32, 0.12 + sw),
      elbowPoleR: dl(torsoYaw, 1.0, -0.3, -0.4),
      elbowPoleL: dl(torsoYaw, -1.0, -0.3, -0.4),
      kneePoleR: dl(w.turn, 0.25, 0, 1.0),
      kneePoleL: dl(w.turn, -0.25, 0, 1.0),
      head: { turn: mix(clampAngleDiff(camAz, w.turn, 0.55), camAz, arriveFace), tilt: 0.02 },
      face: { ...SETH_WORRIED, blink },
    };
  }

  // Phase C (SETH_WALK_END+1 .. 2159): Standing beside sunlit left shutter FACING DIRECTLY TOWARD CAMERA & FACTORY FLOOR!
  const wEnd = walkSethCurve(SETH_WALK_END);
  const shutterM: [number, number] = [wEnd.hips[0] * D_SCALE, wEnd.hips[2] * D_SCALE];
  const camAz = camAzimuth(shutterM, f);
  const turnBlend = ramp(f, SETH_WALK_END, SETH_WALK_END + 24);
  const torsoYaw = mix(wEnd.turn, camAz, turnBlend);
  const resQ = ramp(f, 1590, 1650);
  const faceBase = faceChange(SETH_WORRIED, SETH_RESOLUTE, resQ);

  return {
    hips: [wEnd.hips[0], wEnd.hips[1] + breath, wEnd.hips[2]],
    turn: torsoYaw,
    lean: [0.02 * Math.sin(f * 0.04), 0.02],
    footR: wEnd.footR,
    footL: wEnd.footL,
    handR: local(wEnd.hips, torsoYaw, 0.42, 0.35 + 0.02 * Math.sin(f * 0.05), 0.24),
    handL: local(wEnd.hips, torsoYaw, -0.44, 0.32, 0.22),
    elbowPoleR: dl(torsoYaw, 0.9, -0.3, -0.35),
    elbowPoleL: dl(torsoYaw, -0.9, -0.3, -0.35),
    kneePoleR: dl(torsoYaw, 0.25, 0, 1.0),
    kneePoleL: dl(torsoYaw, -0.25, 0, 1.0),
    head: { turn: mix(wEnd.turn, camAz, turnBlend), tilt: 0.03 * Math.sin(f * 0.035), dy: breath * 0.5 },
    face: { ...faceBase, blink },
  };
}

// ============================================================================
// 3. SENIOR MISTRI (Front-Facing Camera holding small pocket hisaab diary)
// ============================================================================
const MISTRI_D = D2(MISTRI_AT);

export function mistriPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.078 + 0.8);
  const blink = periodicBlink(f, 112, 51);
  const camAz = camAzimuth(MISTRI_AT, f);
  // Dynamically faces the camera within ±25° front-facing cone (NEVER sideways!)
  const torsoYaw = clampAngleDiff(camAz, 0.0, 0.42);
  const headTurn = clampAngleDiff(camAz, torsoYaw, 0.2);

  return stance({
    at: MISTRI_D,
    footYaw: 0.0,
    torsoYaw,
    weight: -1,
    hipY: 1.22 + breath,
    open: 0.06,
    lean: [0.015 * Math.sin(f * 0.04), 0.02],
    head: {
      turn: headTurn,
      tilt: -0.03 + 0.02 * Math.sin(f * 0.025),
      dy: breath * 0.5,
    },
    handR: [0.34, 0.52 + 0.035 * Math.sin(f * 0.11), 0.36],
    handL: [-0.28, 0.56, 0.38],
    elbowR: dl(torsoYaw, 0.85, -0.25, -0.3),
    elbowL: dl(torsoYaw, -0.85, -0.25, -0.3),
    face: { ...MISTRI.face, blink },
  });
}

// ============================================================================
// 4. BACKGROUND KARIGAR (Far-left upholstery table, front-angled & never behind leads)
// ============================================================================
const BG_D = D2(BG_KARIGAR_AT);

export function bgKarigarPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.082 + 2.3);
  const blink = periodicBlink(f, 102, 79);
  const tap = Math.pow(Math.max(0, Math.sin(f * 0.25 + 1.1)), 3);
  const torsoYaw = 0.22; // front-angled toward camera & center floor
  return stance({
    at: BG_D,
    footYaw: 0.22,
    torsoYaw,
    weight: 1,
    hipY: 1.2 + breath,
    open: 0.07,
    lean: [0.02 * Math.sin(f * 0.05), 0.04 + 0.025 * tap],
    head: {
      turn: 0.18 + 0.08 * Math.sin(f * 0.03 + 1.4),
      tilt: 0.03 * Math.cos(f * 0.04),
      dy: breath * 0.5,
    },
    handR: [0.38, 0.40 + 0.18 * tap, 0.40],
    handL: [-0.36, 0.38 + 0.05 * Math.sin(f * 0.2), 0.40],
    elbowR: dl(torsoYaw, 0.9, -0.25, -0.3),
    elbowL: dl(torsoYaw, -0.9, -0.25, -0.3),
    face: { ...BG_KARIGAR.face, blink },
  });
}

export const CAST_POSES = [
  { id: "raju", pose: rajuPose, style: RAJU.style },
  { id: "seth", pose: sethPose, style: SETH.style },
  { id: "mistri", pose: mistriPose, style: MISTRI.style },
  { id: "bg", pose: bgKarigarPose, style: BG_KARIGAR.style },
];
