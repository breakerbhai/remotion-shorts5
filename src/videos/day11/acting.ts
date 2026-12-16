// Day11Short · ACTING: Pure frame -> Pose3 for the 12-Scene Storyboard
//   - Strict eye openness >= 0.85 (brief 4-frame blinks every ~110 frames), understated natural acting
//   - 3/4 Front-Facing Camera Orientation for active characters
//   - Wide planted stance (ANKLE_SEPARATION >= 0.24 m, FOOT_SLIDE === 0.0 mm/f within every scene)
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { faceChange, ramp, mix, mix3 } from "../../kit/character/motion";
import {
  BG_CARPENTER_1,
  BG_CARPENTER_2,
  CHILD,
  MOTHER,
  RAJU,
  RAJU_EMPATHY,
  SETH,
  SETH_CONCERNED,
  SETH_RESOLUTE,
} from "./cast";
import {
  BG1_AT,
  BG2_AT,
  CHILD_AT,
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S05,
  CUT_S06,
  CUT_S07,
  CUT_S08,
  CUT_S09,
  CUT_S10,
  CUT_S11,
  CUT_S12,
  D_SCALE,
  EMI_CHIME_FRAME,
  KITCHEN_COUNTER,
  KITCHEN_TABLE,
  MOTHER_AT,
  RAJU_AT,
  RAJU_BENCH,
  SETH_CHAIR_AT,
  SETH_DESK,
  SETH_DISPATCH_AT,
  SETH_ENTRANCE_AT,
  SETH_FINALE_AT,
  SIGH1_FRAME,
  SIGH2_FRAME,
  day11Cam,
  isKitchenFrame,
  m2D,
} from "./layout";

export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.36;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

function periodicBlink(f: number, period = 110, offset = 0): number {
  const m = ((f + offset) % period + period) % period;
  if (m < 4) return [0.6, 0.95, 0.95, 0.45][Math.floor(m)];
  return 0;
}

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
  footYaw: number;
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

/** Planted-feet stance with wide ankle separation (>= 0.28 m for adults, >= 0.25 m for scaled child) */
export function stance(o: StanceOpts): Pose3 {
  const fg = o.footYaw;
  const tg = o.torsoYaw;
  const w = o.weight ?? 1;
  const hipY = o.hipY ?? 1.21;
  const c = local([o.at[0], hipY, o.at[1]], fg, 0.06 * w, 0, 0);
  const floor: V3 = [o.at[0], 0.034, o.at[1]];
  const support = { p: local(floor, fg, 0.32 * w, 0, 0), heading: fg - 0.28 * w };
  const free = {
    p: local(floor, fg, -(0.35 + (o.open ?? 0)) * w, FREE_TOE_LIFT, 0.14),
    heading: fg + 0.28 * w,
    toe: FREE_TOE,
  };
  const kneeA = dl(tg, 0.8 * w, 0, 0.55);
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

// ============================================================================
// 1. FACTORY OWNER (SETH JI): Light blue shirt, dark trousers, spectacles, light moustache
// ============================================================================
const S_CHAIR_D = D2(SETH_CHAIR_AT);
const S_DISPATCH_D = D2(SETH_DISPATCH_AT);
const S_ENTRANCE_D = D2(SETH_ENTRANCE_AT);
const S_FINALE_D = D2(SETH_FINALE_AT);

export const SETH_HAND_L_DESK: V3 = [
  m2D(SETH_DESK.at[0] - 0.14),
  m2D(SETH_DESK.h + HAND_R + 0.001),
  m2D(SETH_DESK.at[1] - SETH_DESK.d / 2 + 0.06),
];

export const SETH_HAND_R_DESK: V3 = [
  m2D(SETH_DESK.at[0] + 0.14),
  m2D(SETH_DESK.h + HAND_R + 0.001),
  m2D(SETH_DESK.at[1] - SETH_DESK.d / 2 + 0.06),
];

function sethSeatedPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.072 + 1.1);
  const blink = periodicBlink(f, 112, 37);
  const camAz = camAzimuth(SETH_CHAIR_AT, f);
  const torsoYaw = clampAngleDiff(camAz, 0.0, 0.42);
  const headTurn = clampAngleDiff(camAz, torsoYaw, 0.26);

  const hips: V3 = [S_CHAIR_D[0], 0.9 + breath, S_CHAIR_D[1]];
  const footCenterZ = S_CHAIR_D[1] + 0.45;
  const footR = { p: [S_CHAIR_D[0] + 0.34, 0.034, footCenterZ] as V3, heading: 0.0, toe: 0 };
  const footL = { p: [S_CHAIR_D[0] - 0.34, 0.034, footCenterZ] as V3, heading: 0.0, toe: 0 };

  let handR: V3 = SETH_HAND_R_DESK;
  let handL: V3 = SETH_HAND_L_DESK;
  let headTilt = -0.02;
  let leanZ = 0.06;

  // Scene 01 (0..149): Calm posture, hidden silent stress
  if (f < CUT_S02) {
    const sigh = Math.exp(-Math.pow((f - 105) / 22, 2));
    leanZ = 0.06 + 0.03 * sigh;
    headTilt = -0.03 - 0.03 * sigh;
  }
  // Scene 03 (300..449): Looking down at papers on desk with worried expression
  else if (f >= CUT_S03 && f < CUT_S04) {
    leanZ = 0.1;
    headTilt = -0.06;
  }
  // Scene 05 (600..749): Pressing keys on calculator, fingers stopping at total (f695..749)
  else if (f >= CUT_S05 && f < CUT_S06) {
    const calcActive = 1 - ramp(f, 690, 705);
    const press = 0.04 * Math.pow(Math.max(0, Math.sin(f * 0.42)), 2) * calcActive;
    handR = [
      m2D(SETH_DESK.at[0] - 0.12),
      m2D(SETH_DESK.h + HAND_R + 0.03 + press),
      m2D(SETH_DESK.at[1] + 0.12),
    ];
    handL = [
      m2D(SETH_DESK.at[0] - 0.36),
      m2D(SETH_DESK.h + HAND_R + 0.01),
      m2D(SETH_DESK.at[1] - 0.08),
    ];
    leanZ = 0.11;
    headTilt = -0.07;
  }
  // Scene 07 (900..1049): Holding open large red-stamped electricity bill
  else if (f >= CUT_S07 && f < CUT_S08) {
    const sigh2 = Math.exp(-Math.pow((f - SIGH2_FRAME) / 22, 2));
    handR = local(hips, torsoYaw, 0.24, 0.56 - 0.02 * sigh2, 0.52);
    handL = local(hips, torsoYaw, -0.24, 0.56 - 0.02 * sigh2, 0.52);
    leanZ = 0.08 + 0.04 * sigh2;
    headTilt = -0.05 - 0.04 * sigh2;
  }
  // Scene 08 (1050..1169): Holding smartphone displaying LOAN EMI PAYMENT REMINDER
  else if (f >= CUT_S08 && f < CUT_S09) {
    const raise = ramp(f, 1050, 1075);
    handR = local(hips, torsoYaw, 0.2, mix(0.56, 0.72, raise), mix(0.5, 0.64, raise));
    handL = SETH_HAND_L_DESK;
    leanZ = 0.07;
    headTilt = -0.05;
  }
  // Scene 09 (1170..1319): Overhead desk shot, hands resting quietly on desk papers
  else if (f >= CUT_S09 && f < CUT_S10) {
    handR = [
      m2D(SETH_DESK.at[0] + 0.18),
      m2D(SETH_DESK.h + HAND_R + 0.015),
      m2D(SETH_DESK.at[1] - 0.12),
    ];
    handL = [
      m2D(SETH_DESK.at[0] - 0.24),
      m2D(SETH_DESK.h + HAND_R + 0.015),
      m2D(SETH_DESK.at[1] - 0.12),
    ];
    leanZ = 0.12;
    headTilt = -0.07;
  }
  // Scene 11 (1500..1709): Looking out toward workers, lowers head slightly & takes deep breath (no crying)
  else if (f >= CUT_S11 && f < CUT_S12) {
    const deepBreath = Math.sin(Math.PI * ramp(f, 1565, 1665));
    const headLower = ramp(f, 1575, 1625) * (1 - 0.35 * ramp(f, 1655, 1705));
    leanZ = 0.06 + 0.04 * deepBreath;
    headTilt = -0.02 - 0.075 * headLower;
    handR = SETH_HAND_R_DESK;
    handL = SETH_HAND_L_DESK;
  }

  const worryQ =
    f < CUT_S02 ? 0.55
    : f < CUT_S04 ? 0.8
    : f < CUT_S10 ? 0.95
    : 0.75;
  const faceBase = faceChange(SETH.face, SETH_CONCERNED, worryQ);

  return {
    hips,
    turn: torsoYaw,
    lean: [0.01 * Math.sin(f * 0.04), leanZ],
    footR,
    footL,
    kneePoleR: dl(torsoYaw, 0.25, 0.35, 1.2),
    kneePoleL: dl(torsoYaw, -0.25, 0.35, 1.2),
    handR,
    handL,
    elbowPoleR: dl(torsoYaw, 0.9, -0.25, -0.3),
    elbowPoleL: dl(torsoYaw, -0.9, -0.25, -0.3),
    head: {
      turn: headTurn,
      tilt: headTilt,
      dy: breath * 0.6,
    },
    face: { ...faceBase, blink },
  };
}

export function sethPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.072 + 1.1);
  const blink = periodicBlink(f, 112, 37);

  // Scene 04 (450..599): Standing beside unsold dispatch sofas checking almost empty order register
  if (f >= CUT_S04 && f < CUT_S05) {
    const camAz = camAzimuth(SETH_DISPATCH_AT, f);
    const footYaw = 0.35;
    const torsoYaw = clampAngleDiff(camAz, footYaw, 0.45);
    const headTurn = clampAngleDiff(camAz, torsoYaw, 0.25);
    return stance({
      at: S_DISPATCH_D,
      footYaw,
      torsoYaw,
      weight: 1,
      hipY: 1.22 + breath,
      open: 0.06,
      lean: [0.01 * Math.sin(f * 0.04), 0.05],
      head: { turn: headTurn, tilt: -0.05, dy: breath * 0.5 },
      handR: [0.24, 0.56 + 0.02 * Math.sin(f * 0.08), 0.44],
      handL: [-0.22, 0.54, 0.46],
      elbowR: dl(torsoYaw, 0.85, -0.25, -0.3),
      elbowL: dl(torsoYaw, -0.85, -0.25, -0.3),
      face: { ...SETH_CONCERNED, blink },
    });
  }

  // Scene 10 (1320..1499): Standing quietly near open left factory entrance looking across workers (3/4 front-facing)
  if (f >= CUT_S10 && f < CUT_S11) {
    const camAz = camAzimuth(SETH_ENTRANCE_AT, f);
    const footYaw = 0.52;
    const torsoYaw = clampAngleDiff(camAz, footYaw, 0.42);
    const headTurn = clampAngleDiff(camAz, torsoYaw, 0.28);
    return stance({
      at: S_ENTRANCE_D,
      footYaw,
      torsoYaw,
      weight: -1,
      hipY: 1.22 + breath,
      open: 0.07,
      lean: [0.012 * Math.sin(f * 0.035), 0.025],
      head: { turn: headTurn, tilt: -0.02 + 0.015 * Math.sin(f * 0.03), dy: breath * 0.5 },
      handR: [0.42, 0.32, 0.22],
      handL: [-0.42, 0.32, 0.22],
      elbowR: dl(torsoYaw, 0.9, -0.25, -0.35),
      elbowL: dl(torsoYaw, -0.9, -0.25, -0.35),
      face: { ...SETH_CONCERNED, blink },
    });
  }

  // Scene 12 (1710..2159): Standing alongside Carpenter & background workers on warm sunlit factory floor
  if (f >= CUT_S12) {
    const camAz = camAzimuth(SETH_FINALE_AT, f);
    const footYaw = 0.05;
    const torsoYaw = clampAngleDiff(camAz, footYaw, 0.4);
    const headTurn = clampAngleDiff(camAz, torsoYaw, 0.25);
    const resQ = ramp(f, 1740, 1840);
    const faceBase = faceChange(SETH_CONCERNED, SETH_RESOLUTE, resQ);
    return stance({
      at: S_FINALE_D,
      footYaw,
      torsoYaw,
      weight: 1,
      hipY: 1.22 + breath,
      open: 0.07,
      lean: [0.01 * Math.sin(f * 0.035), 0.02],
      head: { turn: headTurn, tilt: 0.01 * Math.sin(f * 0.03), dy: breath * 0.5 },
      handR: [0.42, 0.34, 0.22],
      handL: [-0.42, 0.34, 0.22],
      elbowR: dl(torsoYaw, 0.9, -0.25, -0.35),
      elbowL: dl(torsoYaw, -0.9, -0.25, -0.35),
      face: { ...faceBase, blink },
    });
  }

  return sethSeatedPose(f);
}

// ============================================================================
// 2. CARPENTER (RAJU): Brown work shirt, dark trousers, sanding wooden sofa frame
// ============================================================================
const RAJU_D = D2(RAJU_AT);
export const RAJU_HAND_ON_BENCH: V3 = [
  m2D(RAJU_BENCH.at[0] + RAJU_BENCH.w / 2 - 0.01),
  m2D(RAJU_BENCH.h + HAND_R + 0.001),
  m2D(RAJU_BENCH.at[1] + 0.18),
];

export function rajuPose(f: number): Pose3 {
  const breath = 0.008 * Math.sin(f * 0.08);
  const blink = periodicBlink(f, 106, 19);
  const camAz = camAzimuth(RAJU_AT, f);

  // In Scene 03 (300..449), OTS behind Raju looking across hall toward Seth Ji
  const isOTS = f >= CUT_S03 && f < CUT_S04;
  const footYaw = 0.14;
  const torsoYaw = isOTS ? 0.72 : clampAngleDiff(camAz, footYaw, 0.26);
  const headTurn = isOTS ? 0.92 : clampAngleDiff(camAz, torsoYaw, 0.34);

  const sandCycle = Math.sin(f * 0.24);
  const isSanding = (f >= CUT_S02 && f < CUT_S03) || (f >= CUT_S10 && f < CUT_S11) || f >= CUT_S12;
  const pauseHand: V3 = [0.42, 0.38, 0.26];
  const sandHand: V3 = [0.38 + 0.06 * sandCycle, 0.44, 0.36 + 0.08 * sandCycle];
  const handR = isSanding ? sandHand : pauseHand;

  const empathyQ = Math.max(
    ramp(f, CUT_S03, CUT_S03 + 25) * (1 - ramp(f, CUT_S04 - 20, CUT_S04)),
    ramp(f, CUT_S12, CUT_S12 + 30)
  );
  const faceBase = faceChange(RAJU.face, RAJU_EMPATHY, empathyQ);
  const nodEnd = f >= CUT_S12 ? Math.sin(Math.PI * ramp(f, 1790, 1850)) : 0;

  return stance({
    at: RAJU_D,
    footYaw,
    torsoYaw,
    weight: 1,
    hipY: 1.21 + breath,
    open: 0.07,
    lean: [0.015 * Math.sin(f * 0.05), isSanding ? 0.045 : 0.02],
    head: {
      turn: headTurn,
      tilt: -0.02 - 0.03 * nodEnd,
      dy: breath * 0.5,
    },
    handR,
    handL: [-0.42, 0.36, 0.24],
    handLAt: isOTS ? undefined : RAJU_HAND_ON_BENCH,
    elbowR: dl(torsoYaw, 0.9, -0.22, -0.35),
    elbowL: dl(torsoYaw, -0.9, -0.22, -0.35),
    face: { ...faceBase, blink },
  });
}

// ============================================================================
// 3. 2 BACKGROUND CARPENTERS (Quiet work at rear wooden sofa frame stations)
// ============================================================================
const BG1_D = D2(BG1_AT);
const BG2_D = D2(BG2_AT);

export function bg1Pose(f: number): Pose3 {
  const breath = 0.007 * Math.sin(f * 0.075 + 1.9);
  const blink = periodicBlink(f, 108, 63);
  const work = Math.sin(f * 0.2 + 0.7);
  return stance({
    at: BG1_D,
    footYaw: 0.16,
    torsoYaw: 0.16,
    weight: 1,
    hipY: 1.2 + breath,
    open: 0.06,
    lean: [0.015 * Math.sin(f * 0.04), 0.04],
    head: { turn: 0.14 + 0.05 * Math.sin(f * 0.03), tilt: -0.03, dy: breath * 0.5 },
    handR: [0.36, 0.42 + 0.08 * Math.max(0, work), 0.38],
    handL: [-0.34, 0.38, 0.38],
    elbowR: dl(0.16, 0.9, -0.24, -0.3),
    elbowL: dl(0.16, -0.9, -0.24, -0.3),
    face: { ...BG_CARPENTER_1.face, blink },
  });
}

export function bg2Pose(f: number): Pose3 {
  const breath = 0.007 * Math.sin(f * 0.08 + 0.4);
  const blink = periodicBlink(f, 114, 82);
  const work = Math.sin(f * 0.22 + 2.1);
  return stance({
    at: BG2_D,
    footYaw: -0.14,
    torsoYaw: -0.14,
    weight: -1,
    hipY: 1.2 + breath,
    open: 0.06,
    lean: [0.015 * Math.cos(f * 0.04), 0.04],
    head: { turn: -0.12 + 0.05 * Math.cos(f * 0.03), tilt: -0.03, dy: breath * 0.5 },
    handR: [0.36, 0.40 + 0.06 * work, 0.4],
    handL: [-0.36, 0.38, 0.38],
    elbowR: dl(-0.14, 0.9, -0.24, -0.3),
    elbowL: dl(-0.14, -0.9, -0.24, -0.3),
    face: { ...BG_CARPENTER_2.face, blink },
  });
}

// ============================================================================
// 4. MOTHER & YOUNG CHILD (Scene 06 Indian Home Kitchen, frames 750–899 only)
// ============================================================================
const MOTHER_D = D2(MOTHER_AT);
const CHILD_D = D2(CHILD_AT);

export function motherPose(f: number): Pose3 {
  const breath = 0.007 * Math.sin(f * 0.08);
  const blink = periodicBlink(f, 108, 25);
  const camAz = camAzimuth(MOTHER_AT, f);
  const footYaw = 0.28;
  const torsoYaw = clampAngleDiff(camAz, footYaw, 0.45);
  const headTurn = clampAngleDiff(camAz, torsoYaw, 0.25);
  const stir = Math.sin(f * 0.18);

  return stance({
    at: MOTHER_D,
    footYaw,
    torsoYaw,
    weight: 1,
    hipY: 1.2 + breath,
    open: 0.06,
    lean: [0.01 * Math.sin(f * 0.04), 0.035],
    head: { turn: headTurn, tilt: -0.04, dy: breath * 0.5 },
    handR: [0.3 + 0.06 * stir, 0.48, 0.42 + 0.04 * Math.cos(f * 0.18)],
    handL: [-0.28, 0.46, 0.38],
    elbowR: dl(torsoYaw, 0.85, -0.22, -0.3),
    elbowL: dl(torsoYaw, -0.85, -0.22, -0.3),
    face: { ...MOTHER.face, blink },
  });
}

export function childPose(f: number): Pose3 {
  const breath = 0.006 * Math.sin(f * 0.09 + 1.0);
  const blink = periodicBlink(f, 104, 51);
  const camAz = camAzimuth(CHILD_AT, f);
  const footYaw = 0.12;
  const torsoYaw = clampAngleDiff(camAz, footYaw, 0.35);
  const headTurn = clampAngleDiff(camAz, torsoYaw, 0.22);

  // Child is scaled by size=0.68 from feet, so stance offset open=0.14 yields >= 0.26m world ankle sep
  return stance({
    at: CHILD_D,
    footYaw,
    torsoYaw,
    weight: -1,
    hipY: 1.18 + breath,
    open: 0.14,
    lean: [0.01 * Math.sin(f * 0.04), 0.02],
    head: { turn: headTurn, tilt: 0.02 * Math.sin(f * 0.03), dy: breath * 0.4 },
    handR: [0.34, 0.42, 0.32],
    handL: [-0.34, 0.42, 0.32],
    elbowR: dl(torsoYaw, 0.85, -0.22, -0.3),
    elbowL: dl(torsoYaw, -0.85, -0.22, -0.3),
    face: { ...CHILD.face, blink },
  });
}

export function activeCastForFrame(f: number) {
  if (isKitchenFrame(f)) {
    return [
      { id: "mother", pose: motherPose, style: MOTHER.style },
      { id: "child", pose: childPose, style: CHILD.style },
    ];
  }
  const showBg =
    f < CUT_S02 || // Scene 01
    (f >= CUT_S03 && f < CUT_S04) || // Scene 03 wide OTS
    (f >= CUT_S10 && f < CUT_S11) || // Scene 10 wide workshop
    f >= CUT_S12; // Scene 12 wide emotional finale
  const base = [
    { id: "seth", pose: sethPose, style: SETH.style },
    { id: "raju", pose: rajuPose, style: RAJU.style },
  ];
  if (showBg) {
    base.push(
      { id: "bg1", pose: bg1Pose, style: BG_CARPENTER_1.style },
      { id: "bg2", pose: bg2Pose, style: BG_CARPENTER_2.style }
    );
  }
  return base;
}

// Keep references for unused imports lint cleanliness
export { KITCHEN_COUNTER, KITCHEN_TABLE, SIGH1_FRAME, EMI_CHIME_FRAME };
