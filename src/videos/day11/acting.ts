// Day11Short · ACTING: Pure frame -> Pose3 for 2 Leads (Raju & Seth Ji) + 20 Active Karigars.
// Every character exhibits continuous micro-motion (staggered blinking, chest breathing, head micro-sways)
// and exact planted feet (0.0 mm/f foot slide).
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { stepWalk, talk, faceChange, ramp, mix, mix3, type StepPlan } from "../../kit/character/motion";
import { KARIGAR_CAST, RAJU, RAJU_EMPATHY, SETH, SETH_RESOLUTE, SETH_WEARY } from "./cast";
import {
  D_SCALE,
  EMI_CHIME_FRAME,
  KARIGARS,
  LIFT_WALK,
  RAJU_AT,
  RAJU_BENCH,
  RAJU_WORDS,
  SETH_DESK,
  SETH_DESK_AT,
  SETH_SHUTTER_AT,
  SETH_WALK_TIMING,
  SIGH1_FRAME,
  SIGH2_FRAME,
  m2D,
} from "./layout";

export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const towards = (p: [number, number], q: [number, number]) => Math.atan2(q[0] - p[0], q[1] - p[1]);
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.42;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

/** Staggered periodic eye blink (4-frame snap every 95..145 frames) */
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
// LEAD 1: RAJU (Narrator Karigar at Foreground Station A)
// ============================================================================
const RAJU_D = D2(RAJU_AT);
const RAJU_TURN = towards(RAJU_D, D2(RAJU_BENCH.at)); // faces his sofa assembly bench (-z)
export const RAJU_HAND_ON_BENCH: V3 = [
  m2D(RAJU_BENCH.at[0] + 0.12),
  m2D(RAJU_BENCH.h + HAND_R + 0.001),
  m2D(RAJU_BENCH.at[1] + 0.33),
];

export function rajuPose(f: number): Pose3 {
  const breath = 0.009 * Math.sin(f * 0.08);
  const sweatWipe = ramp(f, 305, 322) * (1 - ramp(f, 355, 374));
  const cabinGlance = ramp(f, 445, 475) * (1 - ramp(f, 620, 650));
  const nodEnd = Math.sin(Math.PI * ramp(f, 1680, 1740)) + Math.sin(Math.PI * ramp(f, 1920, 1985));

  // Continuous hammering cycle when not wiping brow or pausing in realization
  const workWeight = 1 - Math.max(sweatWipe, ramp(f, 450, 480) * (1 - ramp(f, 620, 650)));
  const tap = Math.pow(Math.max(0, Math.sin(f * 0.32)), 4);
  const workHandR: V3 = [0.48, 0.34 + 0.38 * tap * workWeight, 0.34];
  const wipePoseR: V3 = [0.22, 1.56, 0.25];
  const handR = mix3(workHandR, wipePoseR, sweatWipe);

  const empathyQ = ramp(f, 455, 485) * (1 - ramp(f, 1840, 1890));
  let face = faceChange(RAJU.face, RAJU_EMPATHY, empathyQ);
  face = { ...face, blink: Math.max(face.blink ?? 0, periodicBlink(f, 108, 17)) };
  face = speaking(face, f);

  const ctaTurn = ramp(f, 1860, 1905);
  return stance({
    at: RAJU_D,
    turn: RAJU_TURN, // keep feet 100% planted (0.0 mm/f slide) and handL anchored to bench
    weight: 1,
    hipY: 1.21 + breath,
    open: 0.08,
    lean: [0.02 * Math.sin(f * 0.05), 0.04 * tap * workWeight],
    head: {
      turn: mix(mix(0.15, 0.72, cabinGlance), -0.45, ctaTurn) + 0.05 * Math.sin(f * 0.045),
      tilt: -0.03 * nodEnd + 0.03 * Math.cos(f * 0.035),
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
// LEAD 2: SETH JI (Factory Owner: Cabin Desk -> 12-Step Planted Walk -> Shutter)
// ============================================================================
const S_DESK = D2(SETH_DESK_AT);
const S_SHUT = D2(SETH_SHUTTER_AT);

function makeWalkPlan(f0: number, from: [number, number], to: [number, number], steps: number): StepPlan {
  const hd = towards(from, to);
  const stride = (Math.hypot(to[0] - from[0], to[1] - from[1]) - 0.07) / (steps - 1);
  return { f0, origin: from, heading: hd, L: stride, width: 0.17, steps, height: 1.24, drop: 0.1 };
}

export const SETH_WALK_PLAN = makeWalkPlan(SETH_WALK_TIMING.start, S_DESK, S_SHUT, SETH_WALK_TIMING.steps);
export const SETH_WALK_END = SETH_WALK_TIMING.start + Math.ceil(SETH_WALK_TIMING.steps * 10.6);

export const SETH_HAND_ON_DESK: V3 = [
  m2D(SETH_DESK.at[0] - 0.60),
  m2D(SETH_DESK.h + HAND_R + 0.001),
  m2D(SETH_DESK.at[1] - 0.24),
];

export function sharmaPose(f: number): Pose3 {
  const breath = 0.009 * Math.sin(f * 0.072 + 1.1);
  const blink = periodicBlink(f, 118, 43);

  // Phase A: At Cabin Desk (f0 .. start - 1)
  if (f < SETH_WALK_TIMING.start) {
    const sigh1 = Math.exp(-Math.pow((f - SIGH1_FRAME) / 24, 2));
    const sigh2 = Math.exp(-Math.pow((f - SIGH2_FRAME) / 24, 2));
    const rub = ramp(f, SIGH1_FRAME - 20, SIGH1_FRAME - 4) * (1 - ramp(f, SIGH1_FRAME + 18, SIGH1_FRAME + 42));
    const emiLook = ramp(f, EMI_CHIME_FRAME - 25, EMI_CHIME_FRAME) * (1 - ramp(f, EMI_CHIME_FRAME + 75, EMI_CHIME_FRAME + 110));
    const pageFlip = Math.sin(Math.PI * ramp(f, 435, 480));

    let handR: V3 = [0.46, 0.42 + 0.06 * pageFlip, 0.36];
    handR = mix3(handR, [0.22, 1.62 - 0.05 * sigh1, 0.24], rub);
    handR = mix3(handR, [0.36, 0.88, 0.44], emiLook);

    const wearyQ = Math.max(sigh1, sigh2, ramp(f, 940, 990) * (1 - ramp(f, 1280, 1340)));
    const faceBase = faceChange(SETH.face, SETH_WEARY, wearyQ);
    const face: Face = { ...faceBase, blink: Math.max(faceBase.blink ?? 0, blink) };

    const slouch = 0.06 * (sigh1 + sigh2) + 0.04 * emiLook;
    return stance({
      at: S_DESK,
      turn: 0.08,
      weight: 1,
      hipY: 1.24 + breath - 0.02 * (sigh1 + sigh2),
      open: 0.06,
      lean: [0.02 * Math.sin(f * 0.04), slouch],
      head: {
        turn: 0.08 * Math.sin(f * 0.03) - 0.14 * emiLook,
        tilt: -0.06 * (sigh1 + sigh2) - 0.08 * emiLook,
        dy: -0.04 * (sigh1 + sigh2) + breath * 0.5,
      },
      handR,
      handL: [-0.46, 0.36, 0.28],
      handLAt: SETH_HAND_ON_DESK,
      elbowR: dl(0.08, 0.9, -0.25, -0.3),
      elbowL: dl(0.08, -0.9, -0.25, -0.3),
      face,
    });
  }

  // Phase B: Walking smoothly out of Cabin to Open Shutter (start .. SETH_WALK_END)
  if (f <= SETH_WALK_END) {
    const w = stepWalk(SETH_WALK_PLAN, f);
    const sw = 0.26 * w.forwardR;
    const turn = SETH_WALK_PLAN.heading;
    return {
      hips: [w.hips[0], w.hips[1] + breath, w.hips[2]],
      turn,
      lean: [0, 0.04 * w.env],
      footR: w.footR,
      footL: w.footL,
      handR: local(w.hips, turn, 0.48, 0.32, 0.12 - sw),
      handL: local(w.hips, turn, -0.48, 0.32, 0.12 + sw),
      elbowPoleR: dl(turn, 1, -0.3, -0.4),
      elbowPoleL: dl(turn, -1, -0.3, -0.4),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: 0.05 * Math.sin(f * 0.06), tilt: 0.02 },
      face: { ...SETH_WEARY, blink },
    };
  }

  // Phase C: Standing at Open Shutter looking back over all 20 karigars
  const lookSweep = Math.sin((f - SETH_WALK_END) * 0.022) * 0.32;
  const resQ = ramp(f, 1590, 1640);
  const faceBase = faceChange(SETH_WEARY, SETH_RESOLUTE, resQ);
  const wEnd = stepWalk(SETH_WALK_PLAN, f);
  const standTurn = mix(SETH_WALK_PLAN.heading, -Math.PI * 0.62, ramp(f, SETH_WALK_END, SETH_WALK_END + 24));
  return {
    hips: [wEnd.hips[0], wEnd.hips[1] + breath, wEnd.hips[2]],
    turn: standTurn,
    lean: [0.02 * Math.sin(f * 0.04), 0.02],
    footR: wEnd.footR,
    footL: wEnd.footL,
    handR: local(wEnd.hips, standTurn, 0.42, 0.35 + 0.02 * Math.sin(f * 0.05), 0.26),
    handL: local(wEnd.hips, standTurn, -0.44, 0.32, 0.22),
    elbowPoleR: dl(standTurn, 0.9, -0.3, -0.35),
    elbowPoleL: dl(standTurn, -0.9, -0.3, -0.35),
    kneePoleR: dl(standTurn, 0.2, 0, 1),
    kneePoleL: dl(standTurn, -0.2, 0, 1),
    head: { turn: lookSweep, tilt: 0.03 * Math.sin(f * 0.035), dy: breath * 0.5 },
    face: { ...faceBase, blink },
  };
}

// ============================================================================
// 20 ACTIVE KARIGARS (Continuous Breathing, Blinking, Head Sway & Task Motion)
// ============================================================================
export const LIFT_WALK_PLAN: StepPlan = {
  f0: LIFT_WALK.f0,
  origin: D2([LIFT_WALK.fromX, LIFT_WALK.z]),
  heading: Math.PI / 2,
  L: (m2D(LIFT_WALK.toX - LIFT_WALK.fromX) - 0.07) / (LIFT_WALK.steps - 1),
  width: 0.16,
  steps: LIFT_WALK.steps,
  height: 1.21,
  drop: 0.08,
};
export const LIFT_WALK_END = LIFT_WALK.f0 + Math.ceil(LIFT_WALK.steps * 10.6);

export function karigarPose(idx: number, f: number): Pose3 {
  const k = KARIGARS[idx];
  const def = KARIGAR_CAST[idx];
  const ph = k.phase;
  const breath = 0.008 * Math.sin(f * 0.08 + ph * 1.7);
  const blink = periodicBlink(f, 95 + (idx % 5) * 11, idx * 23);
  const glance = Math.sin(f * 0.03 + ph) * 0.18;
  const face: Face = { ...def.face, blink };

  // 2-man lift helpers (k18 & k19) carrying shared wooden sofa frame along center aisle
  if (k.task === "carryA" || k.task === "carryB") {
    const offX = k.task === "carryA" ? 0 : m2D(LIFT_WALK.spacing);
    const w = stepWalk(LIFT_WALK_PLAN, f);
    const hips: V3 = [w.hips[0] + offX, w.hips[1] + breath, w.hips[2]];
    const fR = { ...w.footR, p: [w.footR.p[0] + offX, w.footR.p[1], w.footR.p[2]] as V3 };
    const fL = { ...w.footL, p: [w.footL.p[0] + offX, w.footL.p[1], w.footL.p[2]] as V3 };
    const holdY = 0.56 + 0.03 * Math.sin(f * 0.4);
    const turn = Math.PI / 2;
    return {
      hips,
      turn,
      lean: [0, 0.03 * w.env],
      footR: fR,
      footL: fL,
      handR: local(hips, turn, 0.34, holdY, 0.38),
      handL: local(hips, turn, -0.34, holdY, 0.38),
      elbowPoleR: dl(turn, 0.85, -0.3, -0.35),
      elbowPoleL: dl(turn, -0.85, -0.3, -0.35),
      kneePoleR: dl(turn, 0.2, 0, 1),
      kneePoleL: dl(turn, -0.2, 0, 1),
      head: { turn: glance, tilt: 0.02 * Math.sin(f * 0.06 + ph) },
      face,
    };
  }

  // Senior mistri k20 near cabin door holding hisaab diary
  if (k.task === "diary") {
    const atD = D2(k.at);
    return stance({
      at: atD,
      turn: k.turn,
      weight: -1,
      hipY: 1.22 + breath,
      open: 0.06,
      lean: [0.015 * Math.sin(f * 0.04), 0.03],
      head: { turn: 0.14 + 0.1 * Math.sin(f * 0.028), tilt: -0.04, dy: breath * 0.5 },
      handR: [0.35, 0.52 + 0.04 * Math.sin(f * 0.12), 0.36],
      handL: [-0.32, 0.54, 0.38],
      elbowR: dl(k.turn, 0.85, -0.25, -0.3),
      elbowL: dl(k.turn, -0.85, -0.25, -0.3),
      face,
    });
  }

  // Remaining 17 stationed karigars across Zones 1–4 with distinct active motions
  const atD = D2(k.at);
  const wOsc = Math.sin(f * (0.24 + (idx % 3) * 0.05) + ph);
  const wTap = Math.pow(Math.max(0, Math.sin(f * 0.28 + ph)), 3);

  let handR: V3 = [0.42, 0.42 + 0.22 * wTap, 0.38];
  let handL: V3 = [-0.42, 0.38 + 0.08 * wOsc, 0.36];

  if (k.task === "saw" || k.task === "sand" || k.task === "trim") {
    handR = [0.38, 0.38 + 0.06 * wOsc, 0.36 + 0.22 * wOsc];
    handL = [-0.38, 0.36, 0.4];
  } else if (k.task === "stitch" || k.task === "staple") {
    handR = [0.34, 0.42 + 0.16 * wTap, 0.42];
    handL = [-0.36, 0.38 + 0.05 * wOsc, 0.42];
  } else if (k.task === "wrap" || k.task === "rope" || k.task === "pull") {
    handR = [0.42 + 0.14 * wOsc, 0.48 + 0.12 * Math.cos(f * 0.18 + ph), 0.42];
    handL = [-0.42 - 0.14 * wOsc, 0.46 + 0.12 * Math.sin(f * 0.18 + ph), 0.42];
  }

  return stance({
    at: atD,
    turn: k.turn,
    weight: idx % 2 === 0 ? 1 : -1,
    hipY: 1.2 + breath,
    open: 0.07,
    lean: [0.02 * wOsc, 0.04 + 0.03 * wTap],
    head: {
      turn: glance,
      tilt: 0.04 * Math.sin(f * 0.04 + ph),
      dy: breath * 0.5,
    },
    handR,
    handL,
    elbowR: dl(k.turn, 0.9, -0.25, -0.3),
    elbowL: dl(k.turn, -0.9, -0.25, -0.3),
    face,
  });
}

export const LEAD_POSES = [
  { id: "raju", pose: rajuPose, style: RAJU.style },
  { id: "seth", pose: sharmaPose, style: SETH.style },
];
