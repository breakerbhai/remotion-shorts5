// Day11Short · ACTING: Pure frame -> Pose3 for the 4 Focused Characters
// (Hero Raju, Seated->Walking->3/4-Inward Seth Ji, Senior Mistri, 1 Background Karigar).
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { STEP_F, clamp, swingFoot, talk, faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import { BG_KARIGAR, MISTRI, RAJU, RAJU_EMPATHY, SETH, SETH_RESOLUTE, SETH_WORRIED } from "./cast";
import {
  BG_KARIGAR_AT,
  BG_KARIGAR_BENCH,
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
  m2D,
  sethCurveXZ,
} from "./layout";

export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.42;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

function periodicBlink(f: number, period: number, offset: number): number {
  const m = ((f + offset) % period + period) % period;
  if (m < 4) return [0.65, 1.0, 1.0, 0.5][Math.floor(m)];
  return 0;
}

export interface StanceOpts {
  at: [number, number];
  turn: number;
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

export function stance(o: StanceOpts): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const hipY = o.hipY ?? 1.21;
  const c = local([o.at[0], hipY, o.at[1]], g, 0.08 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.28 * w, 0, 0), heading: g - 0.55 * w };
  const free = {
    p: local(floor, g, -(0.32 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.18),
    heading: g + 0.5 * w,
    toe: FREE_TOE,
  };
  const kneeA = dl(g, 0.85 * w, 0, 0.45);
  const kneeB = dl(g, -0.25 * w, 0, 1.0);
  return {
    hips: c,
    turn: g,
    lean: o.lean,
    bend: o.bend,
    head: o.head,
    footR: w > 0 ? support : free,
    footL: w > 0 ? free : support,
    kneePoleR: w > 0 ? kneeA : kneeB,
    kneePoleL: w > 0 ? kneeB : kneeA,
    handR: o.handRAt ?? local(c, g, ...o.handR),
    handL: o.handLAt ?? local(c, g, ...o.handL),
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
// 1. HERO RAJU (Foreground Station A, lip-synced, looking through glass at Seth)
// ============================================================================
const RAJU_D = D2(RAJU_AT);
const RAJU_TURN = towards(RAJU_D, D2(RAJU_BENCH.at)); // faces -z toward workbench
export const RAJU_HAND_ON_BENCH: V3 = [
  m2D(RAJU_BENCH.at[0] + 0.14),
  m2D(RAJU_BENCH.h + HAND_R + 0.001),
  m2D(RAJU_BENCH.at[1] + 0.30),
];

export function rajuPose(f: number): Pose3 {
  const breath = 0.009 * Math.sin(f * 0.08);
  // Shot 2 (f240..479): pauses hammer, turns head right toward glass office cabin to see Seth Ji
  const glanceCabin = ramp(f, 240, 268) * (1 - ramp(f, 470, 498));
  const sweatWipe = ramp(f, 315, 332) * (1 - ramp(f, 365, 384));
  // Shot 7 (f1770..2159): nods respectfully, faces slightly toward camera/work, resumes hammering
  const nodEnd = Math.sin(Math.PI * ramp(f, 1790, 1850)) + Math.sin(Math.PI * ramp(f, 1920, 1980));
  const resumeWork = ramp(f, 1880, 1910);

  const workActive = (1 - glanceCabin) * (f < 1770 ? 1 : resumeWork);
  const tap = Math.pow(Math.max(0, Math.sin(f * 0.32)), 4);
  const workHandR: V3 = [0.46, 0.34 + 0.36 * tap * workActive, 0.34];
  const wipeHandR: V3 = [0.22, 1.56, 0.25];
  const handR = mix3(workHandR, wipeHandR, sweatWipe);

  const empathyQ = ramp(f, 250, 280) * (1 - ramp(f, 1960, 2010));
  let face = faceChange(RAJU.face, RAJU_EMPATHY, empathyQ);
  face = { ...face, blink: Math.max(face.blink ?? 0, periodicBlink(f, 108, 17)) };
  face = speaking(face, f);

  const ctaLook = ramp(f, 1770, 1815) * (1 - ramp(f, 1970, 2020));
  return stance({
    at: RAJU_D,
    turn: RAJU_TURN, // keeps feet 100% planted (0.0 mm/f slide) and handL anchored
    weight: 1,
    hipY: 1.21 + breath,
    open: 0.08,
    lean: [0.02 * Math.sin(f * 0.05), 0.04 * tap * workActive],
    head: {
      turn: mix(mix(0.08, 0.78, glanceCabin), -0.42, ctaLook) + 0.04 * Math.sin(f * 0.045),
      tilt: -0.035 * nodEnd + 0.03 * Math.cos(f * 0.035),
      dy: -0.04 * nodEnd + breath * 0.5,
    },
    handR,
    handL: [-0.46, 0.32, 0.16],
    handLAt: RAJU_HAND_ON_BENCH,
    elbowR: dl(RAJU_TURN, 0.95, -0.2, -0.35),
    elbowL: dl(RAJU_TURN, -0.95, -0.2, -0.35),
    face,
  });
}

// ============================================================================
// 2. SETH JI: Seated IN Office Chair -> Stands Up -> Curved Walk -> 3/4 Inward at Shutter
// ============================================================================
const S_CHAIR = D2(SETH_CHAIR_AT);
const SETH_DESK_TURN = 0.06; // faces +z toward desk & camera

export const SETH_HAND_ON_DESK: V3 = [
  m2D(SETH_DESK.at[0] - 0.34),
  m2D(SETH_DESK.h + HAND_R + 0.001),
  m2D(SETH_DESK.at[1] - 0.28),
];

/** Exact planted-foot stations along sethCurveXZ: foot stays locked at its station while the other foot swings (0.0 mm/f slide!) */
const SETH_WALK_END = SETH_WALK_TIMING.walkStart + Math.ceil(SETH_WALK_TIMING.steps * STEP_F);

interface FootStation {
  p: [number, number];
  hd: number;
}

const { R_STATIONS, L_STATIONS } = (() => {
  const N = SETH_WALK_TIMING.steps;
  const W = 0.17;
  const rOut: FootStation[] = [];
  const lOut: FootStation[] = [];

  const pt = (u: number, side: 1 | -1): FootStation => {
    const [mx, mz] = D2(sethCurveXZ(u));
    const [nx, nz] = D2(sethCurveXZ(Math.min(1, u + 0.01)));
    const [px, pz] = D2(sethCurveXZ(Math.max(0, u - 0.01)));
    const tx = nx - px, tz = nz - pz;
    const len = Math.hypot(tx, tz) || 1;
    const ux = tx / len, uz = tz / len;
    const rx = -uz, rz = ux;
    return { p: [mx + side * rx * W, mz + side * rz * W], hd: Math.atan2(ux, uz) };
  };

  // Right foot takes even steps (0->1, 2->3, ..., N-1->N); Left foot takes odd steps (1->2, 3->4, ...)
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
    ? swingFoot(q, rA.p, rB.p, rA.hd, rB.hd, k === N - 1 ? 0.24 : 0.32)
    : { p: [R_STATIONS[Math.min(R_STATIONS.length - 1, Math.ceil(k / 2))].p[0], 0.034, R_STATIONS[Math.min(R_STATIONS.length - 1, Math.ceil(k / 2))].p[1]] as V3, heading: rA.hd, toe: 0 };

  const footL = !rMoves
    ? swingFoot(q, lA.p, lB.p, lA.hd, lB.hd, k === N - 1 ? 0.24 : 0.36)
    : { p: [L_STATIONS[Math.min(L_STATIONS.length - 1, Math.floor(k / 2))].p[0], 0.034, L_STATIONS[Math.min(L_STATIONS.length - 1, Math.floor(k / 2))].p[1]] as V3, heading: lA.hd, toe: 0 };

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

  // Phase A (f0 .. standStart-1): SEATED IN HIS OFFICE CHAIR behind desk!
  // Hips sit at 0.90 D (0.45 m, right on 0.46 m chair cushion), feet planted forward on floor under desk!
  if (f < SETH_WALK_TIMING.walkStart) {
    const standU = ramp(f, SETH_WALK_TIMING.standStart, SETH_WALK_TIMING.walkStart);
    const hipY = mix(0.90, 1.24, standU) + breath;
    const stR = R_STATIONS[0], stL = L_STATIONS[0];
    const hips: V3 = [S_CHAIR[0], hipY, mix(S_CHAIR[1], stR.p[1] * 0.5 + stL.p[1] * 0.5, standU)];

    // Feet sit cleanly on floor in front of chair (transitioning seamlessly to station 0 before walking)
    const footRZ = mix(S_CHAIR[1] + 0.52, stR.p[1], standU);
    const footLZ = mix(S_CHAIR[1] + 0.52, stL.p[1], standU);
    const footR = { p: [mix(S_CHAIR[0] - 0.18, stR.p[0], standU), 0.034, footRZ] as V3, heading: mix(SETH_DESK_TURN, stR.hd, standU), toe: 0 };
    const footL = { p: [mix(S_CHAIR[0] + 0.18, stL.p[0], standU), 0.034, footLZ] as V3, heading: mix(SETH_DESK_TURN, stL.hd, standU), toe: 0 };

    const sigh1 = Math.exp(-Math.pow((f - SIGH1_FRAME) / 24, 2));
    const sigh2 = Math.exp(-Math.pow((f - SIGH2_FRAME) / 24, 2));
    const rub = ramp(f, SIGH1_FRAME - 28, SIGH1_FRAME - 6) * (1 - ramp(f, SIGH1_FRAME + 22, SIGH1_FRAME + 48));
    const emiLook = ramp(f, EMI_CHIME_FRAME - 25, EMI_CHIME_FRAME) * (1 - ramp(f, EMI_CHIME_FRAME + 85, EMI_CHIME_FRAME + 120));

    let handR: V3 = local(hips, SETH_DESK_TURN, 0.44, 0.34, 0.38);
    handR = mix3(handR, local(hips, SETH_DESK_TURN, 0.18, 1.56 - 0.04 * sigh1, 0.26), rub);
    handR = mix3(handR, local(hips, SETH_DESK_TURN, 0.34, 0.78, 0.48), emiLook);
    const handL = mix3(SETH_HAND_ON_DESK, local(hips, stR.hd, -0.44, 0.34, 0.18), standU);

    // Worried open eyes & tilted-up inner brows during Shot 1 Sigh, Shot 4, and Shot 5 Bills/EMI!
    const worryQ = Math.max(
      ramp(f, 0, 12) * (1 - ramp(f, 220, 240)),
      ramp(f, 940, 995)
    );
    const faceBase = faceChange(SETH.face, SETH_WORRIED, worryQ);
    const face: Face = { ...faceBase, blink: Math.max(faceBase.blink ?? 0, blink) };

    const slouch = (0.12 + 0.06 * (sigh1 + sigh2)) * (1 - standU);
    return {
      hips,
      turn: mix(SETH_DESK_TURN, stR.hd, standU),
      lean: [0.015 * Math.sin(f * 0.04), slouch],
      footR,
      footL,
      kneePoleR: dl(SETH_DESK_TURN, 0.25, 0.35, 1.2), // knees bent cleanly forward under desk while seated
      kneePoleL: dl(SETH_DESK_TURN, -0.25, 0.35, 1.2),
      handR,
      handL,
      elbowPoleR: dl(SETH_DESK_TURN, 0.9, -0.25, -0.3),
      elbowPoleL: dl(SETH_DESK_TURN, -0.9, -0.25, -0.3),
      head: {
        turn: 0.06 * Math.sin(f * 0.03) - 0.12 * emiLook,
        tilt: -0.05 * (sigh1 + sigh2) - 0.08 * emiLook,
        dy: -0.035 * (sigh1 + sigh2) + breath * 0.5,
      },
      face,
    };
  }

  // Phase B (walkStart .. SETH_WALK_END): Smooth curved-path walk around desk to open shutter (0.0 mm/f slide!)
  if (f <= SETH_WALK_END) {
    const w = walkSethCurve(f);
    const sw = 0.25 * w.forwardR;
    return {
      hips: [w.hips[0], w.hips[1] + breath, w.hips[2]],
      turn: w.turn,
      lean: [0, 0.04 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR: local(w.hips, w.turn, 0.46, 0.32, 0.12 - sw),
      handL: local(w.hips, w.turn, -0.46, 0.32, 0.12 + sw),
      elbowPoleR: dl(w.turn, 1.0, -0.3, -0.4),
      elbowPoleL: dl(w.turn, -1.0, -0.3, -0.4),
      kneePoleR: dl(w.turn, 0.22, 0, 1.0),
      kneePoleL: dl(w.turn, -0.22, 0, 1.0),
      head: { turn: 0.04 * Math.sin(f * 0.06), tilt: 0.02 },
      face: { ...SETH_WORRIED, blink },
    };
  }

  // Phase C (SETH_WALK_END+1 .. 2159): Standing at shutter in 3/4 FRONT-SIDE ANGLE facing INWARD toward Raju & factory!
  // NEVER turn his back to the camera!
  const wEnd = walkSethCurve(SETH_WALK_END);
  const inwardTurn = -Math.PI * 0.38; // 3/4 front-left inward toward Raju [-2.35, 2.16] & camera [3.65, 1.95]
  const turn = mix(wEnd.turn, inwardTurn, ramp(f, SETH_WALK_END, SETH_WALK_END + 26));
  const lookSweep = Math.sin((f - SETH_WALK_END) * 0.022) * 0.24;
  const resQ = ramp(f, 1590, 1650);
  const faceBase = faceChange(SETH_WORRIED, SETH_RESOLUTE, resQ);

  return {
    hips: [wEnd.hips[0], wEnd.hips[1] + breath, wEnd.hips[2]],
    turn,
    lean: [0.02 * Math.sin(f * 0.04), 0.02],
    footR: wEnd.footR,
    footL: wEnd.footL,
    handR: local(wEnd.hips, turn, 0.42, 0.35 + 0.02 * Math.sin(f * 0.05), 0.24),
    handL: local(wEnd.hips, turn, -0.44, 0.32, 0.22),
    elbowPoleR: dl(turn, 0.9, -0.3, -0.35),
    elbowPoleL: dl(turn, -0.9, -0.3, -0.35),
    kneePoleR: dl(turn, 0.22, 0, 1.0),
    kneePoleL: dl(turn, -0.22, 0, 1.0),
    head: { turn: lookSweep, tilt: 0.03 * Math.sin(f * 0.035), dy: breath * 0.5 },
    face: { ...faceBase, blink },
  };
}

// ============================================================================
// 3. SENIOR MISTRI (Holding pocket hisaab diary near cabin glass)
// ============================================================================
const MISTRI_D = D2(MISTRI_AT);
const MISTRI_TURN = 0.55; // 3/4 toward cabin glass & Seth Ji

export function mistriPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.078 + 0.8);
  const blink = periodicBlink(f, 112, 51);
  return stance({
    at: MISTRI_D,
    turn: MISTRI_TURN,
    weight: -1,
    hipY: 1.22 + breath,
    open: 0.06,
    lean: [0.015 * Math.sin(f * 0.04), 0.03],
    head: {
      turn: 0.16 + 0.08 * Math.sin(f * 0.026),
      tilt: -0.04,
      dy: breath * 0.5,
    },
    handR: [0.34, 0.52 + 0.035 * Math.sin(f * 0.11), 0.36],
    handL: [-0.30, 0.55, 0.38],
    elbowR: dl(MISTRI_TURN, 0.85, -0.25, -0.3),
    elbowL: dl(MISTRI_TURN, -0.85, -0.25, -0.3),
    face: { ...MISTRI.face, blink },
  });
}

// ============================================================================
// 4. BACKGROUND KARIGAR (Quiet upholstery work in far background)
// ============================================================================
const BG_D = D2(BG_KARIGAR_AT);
const BG_TURN = towards(BG_D, D2(BG_KARIGAR_BENCH.at));

export function bgKarigarPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.082 + 2.3);
  const blink = periodicBlink(f, 102, 79);
  const tap = Math.pow(Math.max(0, Math.sin(f * 0.25 + 1.1)), 3);
  return stance({
    at: BG_D,
    turn: BG_TURN,
    weight: 1,
    hipY: 1.2 + breath,
    open: 0.07,
    lean: [0.02 * Math.sin(f * 0.05), 0.04 + 0.025 * tap],
    head: {
      turn: 0.12 * Math.sin(f * 0.03 + 1.4),
      tilt: 0.03 * Math.cos(f * 0.04),
      dy: breath * 0.5,
    },
    handR: [0.38, 0.40 + 0.18 * tap, 0.40],
    handL: [-0.36, 0.38 + 0.05 * Math.sin(f * 0.2), 0.40],
    elbowR: dl(BG_TURN, 0.9, -0.25, -0.3),
    elbowL: dl(BG_TURN, -0.9, -0.25, -0.3),
    face: { ...BG_KARIGAR.face, blink },
  });
}

export const CAST_POSES = [
  { id: "raju", pose: rajuPose, style: RAJU.style },
  { id: "seth", pose: sethPose, style: SETH.style },
  { id: "mistri", pose: mistriPose, style: MISTRI.style },
  { id: "bg", pose: bgKarigarPose, style: BG_KARIGAR.style },
];
