// Day11Short · ACTING: pure function of frame F -> Pose3 (no three.js scene, no DOM).
// Same frame in -> same pose out. Checkers and renderer read this exact file.
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, blinkAt, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { RAJU, RAJU_LAUGH, RAJU_SHOCK, SHARMA, SHARMA_SMILE } from "./cast";
import {
  BEATS,
  BENCH,
  CRATE,
  CUT_EVENING_TAPRI,
  D_SCALE,
  m2D,
  PIN_POS,
  RAJU_TAPRI_AT,
  RAJU_WORDS,
  RAJU_WORK_AT,
  SHARMA_FROM,
  SHARMA_TAPRI_AT,
  SHARMA_TO,
  SHARMA_WORDS,
  TAPRI_X,
  day11Cam,
} from "./layout";

/** Hand ball radius in metres */
export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.45;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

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

/** Resting stance: weight on one leg (planted flat at ankle y = 0.034 D), free foot resting on toe. */
export function stance(o: StanceOpts): Pose3 {
  const g = o.turn;
  const w = o.weight ?? 1;
  const hipY = o.hipY ?? 1.21;
  const c = local([o.at[0], hipY, o.at[1]], g, 0.08 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, g, 0.28 * w, 0, 0), heading: g - 0.55 * w };
  const free = {
    p: local(floor, g, -(0.34 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.2),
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

const speaking = (base: Face, f: number, words: { t: string; f0: number; f1: number }[]): Face => {
  const s = talk(f, words);
  return s.talking ? { ...base, mouth: "talk", talk: s.mouth } : base;
};

// ---------- Place 1: Workshop Coordinates (D) ----------
const RAJU_W = D2(RAJU_WORK_AT);
const CAM_WORK_MID = day11Cam(220).pos.map(m2D) as V3;
const RAJU_W_TURN = towards(RAJU_W, [CAM_WORK_MID[0], CAM_WORK_MID[2]]) + 0.15;

/** Raju's left hand resting squarely on the steel workbench front top (m -> D) */
export const RAJU_HAND_ON_BENCH: V3 = [
  m2D(1.24),
  m2D(BENCH.h + HAND_R + 0.001),
  m2D(-0.38),
];

const SHARMA_F = D2(SHARMA_FROM);
const SHARMA_T = D2(SHARMA_TO);
const SHARMA_HEADING = towards(SHARMA_F, SHARMA_T);
const SHARMA_STRIDE = (Math.hypot(SHARMA_T[0] - SHARMA_F[0], SHARMA_T[1] - SHARMA_F[1]) - 0.07) / (BEATS.walkSteps - 1);

export const SHARMA_WALK: StepPlan = {
  f0: BEATS.walkStart,
  origin: SHARMA_F,
  heading: SHARMA_HEADING,
  L: SHARMA_STRIDE,
  width: 0.17,
  steps: BEATS.walkSteps,
  height: 1.24,
  drop: 0.11,
};
export const WALK_END = BEATS.walkStart + Math.ceil(BEATS.walkSteps * 10.6);

/** Sharma's left hand resting on top of the wooden crate once he reaches the station */
export const SHARMA_HAND_ON_CRATE: V3 = [
  m2D(CRATE.at[0] + 0.04),
  m2D(CRATE.h + HAND_R + 0.001),
  m2D(CRATE.at[1] + 0.30),
];

// ---------- Place 2: Evening Chai Tapri Coordinates (D) ----------
const RAJU_T = D2(RAJU_TAPRI_AT);
const SHARMA_T2 = D2(SHARMA_TAPRI_AT);
const CAM_TAPRI_MID = day11Cam(920).pos.map(m2D) as V3;
const RAJU_T_TURN = towards(RAJU_T, [CAM_TAPRI_MID[0], CAM_TAPRI_MID[2]]) - 0.18;
const SHARMA_T_TURN = towards(SHARMA_T2, [CAM_TAPRI_MID[0], CAM_TAPRI_MID[2]]) + 0.22;

export function rajuPose(f: number): Pose3 {
  // Place 2: Evening Outdoor Chai Tapri (f720..1199)
  if (f >= CUT_EVENING_TAPRI) {
    const laughQ = ramp(f, BEATS.rajuLaughTapri, BEATS.rajuLaughTapri + 10);
    let face = faceChange(RAJU.face, RAJU_LAUGH, laughQ);
    face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [755, 842, 930, 1085])) };
    face = speaking(face, f, RAJU_WORDS);
    const talking = f >= 1014 && f <= 1126;
    const toast = ramp(f, 1010, 1030) * (1 - ramp(f, 1140, 1170));
    const handR: V3 = mix3([0.48, 0.56, 0.28], [0.56, 0.92, 0.42], toast);
    const handL: V3 = [-0.46, 0.28 + 0.06 * Math.sin(f * 0.08), 0.14];
    return stance({
      at: RAJU_T,
      turn: RAJU_T_TURN,
      weight: -1,
      open: 0.08,
      lean: [0.02, -0.02],
      head: {
        turn: mix(-0.18, 0.12, ramp(f, 990, 1020)),
        tilt: 0.04 * Math.sin(f * 0.06),
        dy: talking ? 0.014 * Math.sin(f * 0.85) : 0,
      },
      handR,
      handL,
      elbowR: dl(RAJU_T_TURN, 0.9, -0.25, -0.25),
      elbowL: dl(RAJU_T_TURN, -0.9, -0.25, -0.25),
      face,
    });
  }

  // Place 1: Workshop (f0..719)
  // Hook strike f0..28 + Big slam f220..265
  const hookUp = ramp(f, 0, 6);
  const hookHit = ramp(f, 6, 13);
  const hookRet = ramp(f, 20, 32);
  const hookHand = mix3(mix3([0.52, 0.48, 0.22], [0.46, 1.32, 0.2], hookUp * (1 - hookHit)), [0.58, 0.42, 0.52], hookHit * (1 - hookRet));

  const bragBob = f >= 156 && f < 220 ? 0.08 * Math.sin((f - 156) * 0.35) : 0;
  const slamPrep = ramp(f, BEATS.wrenchBack, BEATS.wrenchSlam - 8);
  const slamStrike = ramp(f, BEATS.wrenchSlam - 8, BEATS.wrenchSlam);
  const slamReturn = ramp(f, BEATS.wrenchSlam + 14, BEATS.wrenchSlam + 34);
  const slamPose = mix3(
    mix3([0.54, 0.54 + bragBob, 0.26], [0.44, 1.48, -0.05], slamPrep * (1 - slamStrike)),
    [0.58, 0.34, 0.56],
    slamStrike * (1 - slamReturn)
  );

  const handR = f < 34 ? hookHand : slamPose;
  const shockQ = ramp(f, BEATS.rajuShock, BEATS.rajuShock + 10);
  let face = faceChange(RAJU.face, RAJU_SHOCK, shockQ);
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [48, 118, 205, 310, 445, 640])) };
  face = speaking(face, f, RAJU_WORDS);

  const talking = f >= 158 && f <= 350;
  const watchSharma = ramp(f, 410, 460);
  return stance({
    at: RAJU_W,
    turn: RAJU_W_TURN,
    weight: 1,
    open: 0.1,
    lean: [-0.02, 0.05 * slamStrike * (1 - slamReturn)],
    bend: [0.02, -0.02],
    head: {
      turn: mix(0.1, -0.35, watchSharma),
      tilt: -0.04 + 0.07 * shockQ,
      dy: talking ? 0.015 * Math.sin(f * 0.9) : 0,
    },
    handR,
    handL: [-0.48, 0.36, 0.1],
    handLAt: RAJU_HAND_ON_BENCH,
    elbowR: dl(RAJU_W_TURN, 0.95, -0.2, -0.3),
    elbowL: dl(RAJU_W_TURN, -0.95, -0.2, -0.3),
    face,
  });
}

export function sharmaPose(f: number): Pose3 {
  // Place 2: Evening Outdoor Chai Tapri (f720..1199)
  if (f >= CUT_EVENING_TAPRI) {
    const smileQ = ramp(f, 750, 764);
    let face = faceChange(SHARMA.face, SHARMA_SMILE, smileQ);
    face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [742, 860, 972, 1110])) };
    face = speaking(face, f, SHARMA_WORDS);
    const talking = f >= 735 && f <= 910;
    const gesture = talking ? 0.12 * Math.sin((f - 735) * 0.28) : 0;
    return stance({
      at: SHARMA_T2,
      turn: SHARMA_T_TURN,
      weight: 1,
      hipY: 1.24,
      open: 0.08,
      lean: [0.02, 0.0],
      head: {
        turn: mix(0.22, -0.15, ramp(f, 820, 860)),
        tilt: 0.02,
        dy: talking ? 0.012 * Math.sin(f * 0.8) : 0,
      },
      handR: [0.54, 0.56 + gesture, 0.34],
      handL: [-0.50, 0.62, 0.32],
      elbowR: dl(SHARMA_T_TURN, 0.9, -0.25, -0.3),
      elbowL: dl(SHARMA_T_TURN, -0.9, -0.25, -0.3),
      face,
    });
  }

  // Place 1: Workshop (f0..719)
  const w = stepWalk(SHARMA_WALK, f);
  const arriveTurn = towards(SHARMA_T, [m2D(PIN_POS[0]), m2D(PIN_POS[2])]);
  const endTurn = mix(arriveTurn, towards(SHARMA_T, [CAM_WORK_MID[0], CAM_WORK_MID[2]]), 0.45);
  const turn = mix(SHARMA_HEADING, endTurn, ramp(f, WALK_END - 4, WALK_END + 12));

  const sw = 0.26 * w.forwardR;
  const walkHandR: V3 = local(w.hips, turn, 0.5, 0.32, 0.12 - sw);
  const walkHandL: V3 = local(w.hips, turn, -0.5, 0.32, 0.12 + sw);

  // After arriving at WALK_END (f465): rest left hand on wooden crate, tap brass pin with right hand at f560
  const settle = ramp(f, WALK_END, WALK_END + 20);
  const handL = mix3(walkHandL, SHARMA_HAND_ON_CRATE, settle);

  const pinReach = ramp(f, BEATS.pinTapStart, BEATS.pinTapHit);
  const pinBack = ramp(f, BEATS.pinTapHit + 16, BEATS.pinTapHit + 36);
  const pinTarget: V3 = [m2D(PIN_POS[0] - 0.14), m2D(PIN_POS[1] + 0.04), m2D(PIN_POS[2] + 0.08)];
  const handR = mix3(walkHandR, pinTarget, pinReach * (1 - pinBack));

  const smileQ = ramp(f, BEATS.machineFixed, BEATS.machineFixed + 12);
  let face = faceChange(SHARMA.face, SHARMA_SMILE, smileQ);
  face = { ...face, blink: Math.max(face.blink ?? 0, blinkAt(f, [64, 192, 340, 488, 635])) };
  face = speaking(face, f, SHARMA_WORDS);
  const talking = f >= 390 && f <= 575;

  return {
    hips: w.hips,
    turn,
    lean: [0, 0.04 * w.env],
    footR: w.footR,
    footL: w.footL,
    handR,
    handL,
    elbowPoleR: dl(turn, 1.0, -0.3, -0.4),
    elbowPoleL: dl(turn, -1.0, -0.3, -0.4),
    kneePoleR: dl(turn, 0.2, 0, 1),
    kneePoleL: dl(turn, -0.2, 0, 1),
    head: {
      turn: mix(0.25, 0.08, settle),
      tilt: 0.03 * Math.sin(ramp(f, BEATS.pinTapHit, BEATS.pinTapHit + 16) * Math.PI),
      dy: talking ? 0.012 * Math.sin(f * 0.85) : 0,
    },
    face,
  };
}

export const POSES = [
  { id: "raju", pose: rajuPose, style: RAJU.style },
  { id: "sharma", pose: sharmaPose, style: SHARMA.style },
];
