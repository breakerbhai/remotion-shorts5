// Day12Short · ACTING: Pure frame -> Pose3 for the 12-Scene Storyboard
//   - EYE_OPENNESS = 1.0 (only natural 3-frame blinks every ~105 frames; wide-open "O" eyes on shock)
//   - Active Raju narrator lip-sync (talk() synced to words.ts)
//   - Realistic hand gestures: wristwatch 3:30, foam/fabric/tools, clenched fist, brow sweat wipe, bike keys, direct camera look
//   - Wide planted stance (ANKLE_SEPARATION >= 0.26 m, FOOT_SLIDE === 0.0 mm/f within every planted segment)
import { local, DIM, type Pose3, type V3, type Face } from "../../kit/character/skeleton";
import { faceChange, mix, ramp, talk } from "../../kit/character/motion";
import {
  GUEST_BLUE,
  GUEST_MAROON,
  MANAGER,
  MANAGER_PERSUASIVE,
  MANAGER_SMIRK,
  MISTRI,
  MOTHER,
  RAJU_ANGRY,
  RAJU_FACTORY,
  RAJU_FESTIVE,
  RAJU_REFUSE,
  RAJU_STUNNED,
  RAJU_THOUGHTFUL,
  type CastDef,
} from "./cast";
import {
  CLOCK_THREE_FRAME,
  CUT_S01_RAJU,
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S04_WATCH,
  CUT_S05,
  CUT_S05_BACK,
  CUT_S05_IMAG,
  CUT_S06,
  CUT_S06_MED,
  CUT_S07,
  CUT_S07_SHOCK,
  CUT_S08,
  CUT_S09,
  CUT_S09_CLOCK,
  CUT_S10,
  CUT_S10_READY,
  CUT_S11,
  CUT_S11_RIDE,
  CUT_S12,
  CUT_S12_CAM,
  CUT_S12_FLASH,
  D_SCALE,
  FRAMES,
  HOME_MOTHER_AT,
  HOME_RAJU_AT,
  IMAG_RAJU_AT,
  MANAGER_FACE_AT,
  MANAGER_S07_AT,
  MISTRI_AT,
  RAJU_BENCH,
  RAJU_KEYS_AT,
  RAJU_WORDS,
  RAJU_WORK_AT,
  SHOCK_HEARTBEAT_FRAME,
  WEDDING_GUEST1_AT,
  WEDDING_GUEST2_AT,
  WEDDING_RAJU_AT,
  WEDDING_TABLE,
  day12Cam,
  m2D,
} from "./layout";

export const HAND_R = DIM.hand * D_SCALE;
const D2 = (p: [number, number]): [number, number] => [m2D(p[0]), m2D(p[1])];
const dl = (turn: number, right: number, up: number, front: number): V3 => local([0, 0, 0], turn, right, up, front);

const FREE_TOE = 0.36;
const FREE_TOE_LIFT = DIM.foot * Math.sin(FREE_TOE);

export function periodicBlink(f: number, period = 105, offset = 0): number {
  const m = ((f + offset) % period + period) % period;
  if (m < 3) return [0.65, 1.0, 0.5][Math.floor(m)];
  return 0;
}

function camAzimuth(atM: [number, number], f: number): number {
  const cam = day12Cam(f).pos;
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

function walkPose(
  atD: [number, number],
  heading: number,
  phase: number,
  face: Face,
  swingAmp = 0.42
): Pose3 {
  const c: V3 = [atD[0], 1.2 + 0.03 * Math.abs(Math.sin(phase)), atD[1]];
  const s = Math.sin(phase);
  const liftR = Math.max(0, s) * 0.16;
  const liftL = Math.max(0, -s) * 0.16;
  const fR = local([atD[0], 0.034 + liftR, atD[1]], heading, 0.30, 0, s * swingAmp);
  const fL = local([atD[0], 0.034 + liftL, atD[1]], heading, -0.30, 0, -s * swingAmp);
  return {
    hips: c,
    turn: heading,
    lean: [0, 0.05],
    footR: { p: fR, heading, toe: liftR > 0.02 ? 0.28 : 0.0 },
    footL: { p: fL, heading, toe: liftL > 0.02 ? 0.28 : 0.0 },
    kneePoleR: dl(heading, 0.45, 0, 0.9),
    kneePoleL: dl(heading, -0.45, 0, 0.9),
    handR: local(c, heading, 0.38, 0.22, -s * 0.36),
    handL: local(c, heading, -0.38, 0.22, s * 0.36),
    elbowPoleR: dl(heading, 0.9, 0.1, -0.3),
    elbowPoleL: dl(heading, -0.9, 0.1, -0.3),
    face,
  };
}

const RAJU_WORK_D = D2(RAJU_WORK_AT);
const IMAG_RAJU_D = D2(IMAG_RAJU_AT);
const HOME_RAJU_D = D2(HOME_RAJU_AT);
const HOME_MOTHER_D = D2(HOME_MOTHER_AT);
const MGR_FACE_D = D2(MANAGER_FACE_AT);
const MGR_S07_D = D2(MANAGER_S07_AT);
const MISTRI_D = D2(MISTRI_AT);
const RAJU_KEYS_D = D2(RAJU_KEYS_AT);
const WEDDING_RAJU_D = D2(WEDDING_RAJU_AT);
const WEDDING_G1_D = D2(WEDDING_GUEST1_AT);
const WEDDING_G2_D = D2(WEDDING_GUEST2_AT);

export const RAJU_BENCH_HAND_L: V3 = [
  m2D(RAJU_BENCH.at[0] + 0.48),
  m2D(RAJU_BENCH.h + 0.1 + HAND_R),
  m2D(RAJU_BENCH.at[1] + 0.04),
];

function talkFace(base: Face, f: number, blinkOffset = 0): Face {
  const blink = periodicBlink(f, 105, blinkOffset);
  const tState = talk(f, RAJU_WORDS);
  return {
    ...base,
    lid: 1.0,
    blink,
    mouth: tState.talking ? "talk" : base.mouth,
    talk: tState.talking ? tState.mouth : base.talk,
  };
}

// ============================================================================
// 1. RAJU (MAIN CHARACTER)
// ============================================================================
export function rajuPose(f: number): Pose3 {
  const br = Math.sin(f * 0.055);
  const blink = periodicBlink(f, 105, 19);

  // Scene 01b (165..404): Raju stunned/confused looking at camera/Manager
  if (f < CUT_S02) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.12, 0.35);
    const face = talkFace(RAJU_STUNNED, f, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.12,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      lean: [0.02, -0.02],
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0, 0.25), tilt: 0.04 * Math.sin(f * 0.04) },
      handR: [0.42, 0.42 + 0.03 * br, 0.26],
      handL: [-0.38, 0.25, 0.24],
      elbowR: dl(yaw, 0.9, 0.15, -0.2),
      elbowL: dl(yaw, -0.8, 0.1, -0.2),
      face,
    });
  }

  // Scene 02 (405..638): Raju enters through open left shutter gate looking around empty factory
  if (f < CUT_S03) {
    const t = Math.min(1, (f - CUT_S02) / (CUT_S03 - CUT_S02 - 1));
    const atM: [number, number] = [mix(-5.65, -3.75, t), mix(0.15, 0.25, t)];
    const atD = D2(atM);
    const lookYaw = 0.45 * Math.sin(t * Math.PI * 1.4);
    const p = walkPose(atD, 1.35, t * 14, { ...RAJU_FACTORY.face, blink, lid: 1.0 });
    p.head = { turn: clampAngleDiff(camAzimuth(atM, f) - 1.35, lookYaw, 0.45) };
    return p;
  }

  // Scene 03 (639..785): Two-shot listening to Manager gesturing toward pending sofa frame
  if (f < CUT_S04) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.48, 0.32);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.42,
      torsoYaw: yaw,
      weight: -1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0.15, 0.25) },
      handR: [0.38, 0.25 + 0.02 * br, 0.28],
      handL: [-0.36, 0.28, 0.22],
      elbowR: dl(yaw, 0.85, 0.1, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face: { ...RAJU_FACTORY.face, blink, lid: 1.0 },
    });
  }

  // Scene 04 (786..1043): Raju politely refuses & points right index toward wristwatch on left wrist (3:30 PM)
  if (f < CUT_S05) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.22, 0.35);
    const shake = f >= CUT_S04 && f < CUT_S04 + 65 ? 0.16 * Math.sin((f - CUT_S04) * 0.24) : 0;
    const face = talkFace(RAJU_REFUSE, f, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.2,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, shake, 0.3), tilt: -0.04 },
      handR: [0.08, 0.72 + 0.02 * br, 0.56],
      handL: [-0.06, 0.70, 0.54],
      elbowR: dl(yaw, 0.9, 0.12, -0.15),
      elbowL: dl(yaw, -0.9, 0.12, -0.15),
      face,
    });
  }

  // Scene 05a (1044..1244): Listening to Manager's sweet promise
  if (f < CUT_S05_IMAG) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.42, 0.35);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.36,
      torsoYaw: yaw,
      weight: -1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0.1, 0.25) },
      handR: [0.22, 0.65 + 0.02 * br, 0.36],
      handL: [-0.36, 0.24, 0.22],
      elbowR: dl(yaw, 0.85, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face: { ...RAJU_FACTORY.face, blink, lid: 1.0 },
    });
  }

  // Scene 05b (1245..1379): Warm-amber imagination beat — Raju happily holding cash notes in hand
  if (f < CUT_S05_BACK) {
    const yaw = clampAngleDiff(camAzimuth(IMAG_RAJU_AT, f), 0.1, 0.3);
    const face = talkFace({ eyes: "moon", lid: 1.0, mouth: "smile", brows: { ang: 0.12, height: 0.03 } }, f, 19);
    return stance({
      at: IMAG_RAJU_D,
      footYaw: 0.08,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      head: { turn: clampAngleDiff(camAzimuth(IMAG_RAJU_AT, f) - yaw, 0, 0.25), tilt: 0.04 },
      handR: [0.22, 0.72 + 0.03 * br, 0.48],
      handL: [-0.26, 0.56, 0.38],
      elbowR: dl(yaw, 0.9, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 05c (1380..1439): Back in factory nodding yes
  if (f < CUT_S06) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.3, 0.35);
    const nod = 0.06 * Math.sin((f - CUT_S05_BACK) * 0.22);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.26,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0, 0.25), dy: nod },
      handR: [0.36, 0.32, 0.28],
      handL: [-0.36, 0.28, 0.24],
      face: { ...RAJU_FACTORY.face, mouth: "smile", blink, lid: 1.0 },
    });
  }

  // Scene 06 (1440..1610): Work begins — tearing packaging, arranging yellow foam, fabric & tools on sofa frame
  if (f < CUT_S07) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), -0.45, 0.45);
    const workWave = Math.sin((f - CUT_S06) * 0.24);
    const face = talkFace(RAJU_FACTORY.face, f, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: -0.45,
      torsoYaw: yaw,
      weight: -1,
      open: 0.06,
      lean: [-0.08, 0.12],
      bend: [-0.06, 0.08],
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, -0.06, 0.35), dy: -0.02 },
      handR: [0.22, 0.56 + 0.16 * workWave, 0.54],
      handL: [0, 0, 0],
      handLAt: RAJU_BENCH_HAND_L,
      elbowR: dl(yaw, 0.9, 0.2, -0.25),
      elbowL: dl(yaw, -0.95, 0.15, -0.2),
      face,
    });
  }

  // Scene 07 (1611..1859): Manager denies payment -> extreme close-up of Raju's shocked eyes & stunned face
  if (f < CUT_S08) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.15, 0.3);
    const shockBlend = ramp(f, CUT_S07_SHOCK, SHOCK_HEARTBEAT_FRAME + 12);
    const rawFace = faceChange(RAJU_FACTORY.face, RAJU_STUNNED, shockBlend);
    const face = talkFace(rawFace, f, 19);
    if (shockBlend > 0.35) {
      face.eyes = "O";
      face.blink = 0; // wide-open shocked eyes, never blink on shock beat
    }
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.15,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      lean: [0, -0.03 * shockBlend],
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0, 0.25) },
      handR: [0.42, 0.35 + 0.18 * shockBlend, 0.25],
      handL: [-0.40, 0.28 + 0.12 * shockBlend, 0.22],
      elbowR: dl(yaw, 0.9, 0.12, -0.2),
      elbowL: dl(yaw, -0.9, 0.12, -0.2),
      face,
    });
  }

  // Scene 08 (1860..2027): Anger & Helplessness — clenched fist, wristwatch glance, reluctantly picking up tools
  if (f < CUT_S09) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.18, 0.35);
    const t = (f - CUT_S08) / (CUT_S09 - CUT_S08 - 1);
    const fistRaise = Math.sin(Math.min(1, t * 1.8) * Math.PI);
    const face = talkFace(RAJU_ANGRY, f, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.15,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      lean: [0, 0.05],
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0, 0.28), tilt: -0.04 },
      handR: [0.18, 0.56 + 0.32 * fistRaise, 0.48],
      handL: [-0.14, 0.54, 0.44],
      elbowR: dl(yaw, 0.95, 0.15, -0.2),
      elbowL: dl(yaw, -0.9, 0.12, -0.2),
      face,
    });
  }

  // Scene 09 (2028..2219): Racing against time — fast assembly, wiping sweat from forehead, rushing out
  if (f < CUT_S10) {
    if (f < CUT_S09_CLOCK) {
      const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), -0.35, 0.45);
      const t = (f - CUT_S09) / (CUT_S09_CLOCK - CUT_S09 - 1);
      const wipeSweat = t > 0.62 ? Math.sin(((t - 0.62) / 0.38) * Math.PI) : 0;
      const hammer = Math.sin((f - CUT_S09) * 0.42);
      const face = talkFace(RAJU_THOUGHTFUL, f, 19);
      return stance({
        at: RAJU_WORK_D,
        footYaw: -0.35,
        torsoYaw: yaw,
        weight: -1,
        open: 0.06,
        lean: [-0.06, 0.1],
        head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0, 0.3) },
        handR: wipeSweat > 0.1
          ? [0.12 * (1 - wipeSweat), 0.72 + 0.48 * wipeSweat, 0.36]
          : [0.22, 0.58 + 0.22 * hammer, 0.54],
        handL: [0, 0, 0],
        handLAt: RAJU_BENCH_HAND_L,
        elbowR: dl(yaw, 0.92, 0.24, -0.22),
        elbowL: dl(yaw, -0.95, 0.15, -0.2),
        face,
      });
    }
    // 2115..2219: Rushing out through open left shutter gate after clock hits 3:00 PM (clear of RAJU_BENCH)
    const t = Math.min(1, (f - CUT_S09_CLOCK) / (CUT_S10 - CUT_S09_CLOCK - 1));
    const atM: [number, number] = [mix(-1.22, -5.65, t), mix(0.25, -0.15, t)];
    const atD = D2(atM);
    const p = walkPose(atD, -1.35, t * 18, talkFace(RAJU_THOUGHTFUL, f, 19), 0.52);
    p.head = { turn: clampAngleDiff(camAzimuth(atM, f) + 1.35, 0, 0.5) };
    return p;
  }

  // Scene 10 (2220..2336): Modest Indian Home — family urges hurry, quick water splash -> festive kurta
  if (f < CUT_S11) {
    const yaw = clampAngleDiff(camAzimuth(HOME_RAJU_AT, f), -0.12, 0.35);
    const splashWave = f >= CUT_S10_READY ? Math.sin((f - CUT_S10_READY) * 0.24) : 0;
    const face = talkFace(
      f >= CUT_S10_READY ? { ...RAJU_FESTIVE.face, mouth: "smile" } : RAJU_THOUGHTFUL,
      f,
      19
    );
    return stance({
      at: HOME_RAJU_D,
      footYaw: -0.1,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      head: { turn: clampAngleDiff(camAzimuth(HOME_RAJU_AT, f) - yaw, 0, 0.25) },
      handR: [0.22, 0.72 + 0.16 * splashWave, 0.38],
      handL: [-0.28, 0.64, 0.32],
      elbowR: dl(yaw, 0.9, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.15, -0.2),
      face,
    });
  }

  // Scene 11a (2337..2444): Receiving Mistri's motorcycle keys
  if (f < CUT_S11_RIDE) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_KEYS_AT, f), -0.35, 0.4);
    const reach = ramp(f, CUT_S11 + 15, CUT_S11 + 55);
    const face = talkFace(RAJU_FESTIVE.face, f, 19);
    return stance({
      at: RAJU_KEYS_D,
      footYaw: -0.35,
      torsoYaw: yaw,
      weight: -1,
      open: 0.05,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_KEYS_AT, f) - yaw, -0.12, 0.28) },
      handR: [-0.25 - 0.15 * reach, 0.65 + 0.08 * reach, 0.42],
      handL: [-0.36, 0.28, 0.26],
      elbowR: dl(yaw, 0.88, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 11b (2445..2561): Golden-hour motorcycle ride along rural village road
  if (f < CUT_S12) {
    const t = Math.min(1, (f - CUT_S11_RIDE) / (CUT_S12 - CUT_S11_RIDE - 1));
    const bikeX = mix(76.8, 83.2, t);
    const atD = D2([bikeX, 0.0]);
    const bounce = 0.025 * Math.sin(f * 0.45);
    const c: V3 = [atD[0], 0.95 + bounce, atD[1]];
    const heading = Math.PI / 2; // riding +X
    const face = talkFace(RAJU_FESTIVE.face, f, 19);
    return {
      hips: c,
      turn: heading,
      lean: [0, 0.18],
      head: { turn: clampAngleDiff(camAzimuth([bikeX, 0], f) - heading, 0, 0.65) },
      footR: { p: local([atD[0], 0.34, atD[1]], heading, 0.32, 0, 0.08), heading, toe: 0.12 },
      footL: { p: local([atD[0], 0.34, atD[1]], heading, -0.32, 0, 0.08), heading, toe: 0.12 },
      kneePoleR: dl(heading, 0.55, 0.1, 0.85),
      kneePoleL: dl(heading, -0.55, 0.1, 0.85),
      handR: local(c, heading, 0.36, 0.38, 0.62),
      handL: local(c, heading, -0.36, 0.38, 0.62),
      elbowPoleR: dl(heading, 0.9, 0.1, -0.2),
      elbowPoleL: dl(heading, -0.9, 0.1, -0.2),
      face,
    };
  }

  // Scene 12 (2562..2999): Marigold-lit evening wedding feast -> thoughtful plate look -> direct camera look
  const inCamLook = f >= CUT_S12_CAM;
  const lookUpT = inCamLook ? ramp(f, CUT_S12_CAM, CUT_S12_CAM + 38) : 0;
  const yaw = clampAngleDiff(camAzimuth(WEDDING_RAJU_AT, f), inCamLook ? 0.0 : -0.15, 0.3);
  const face = talkFace(RAJU_THOUGHTFUL, f, 19);
  return stance({
    at: WEDDING_RAJU_D,
    footYaw: 0.0,
    torsoYaw: yaw,
    weight: 1,
    open: 0.04,
    hipY: 0.92,
    lean: [0, mix(0.14, 0.02, lookUpT)],
    head: {
      turn: clampAngleDiff(camAzimuth(WEDDING_RAJU_AT, f) - yaw, 0, 0.22),
      dy: mix(-0.07, 0.02, lookUpT),
    },
    handR: [0.22, 0.44, 0.45],
    handL: [-0.24, 0.44, 0.42],
    handLAt: [m2D(WEDDING_TABLE.at[0] - 0.18), m2D(WEDDING_TABLE.h + HAND_R + 0.01), m2D(WEDDING_TABLE.at[1] + 0.25)],
    elbowR: dl(yaw, 0.85, 0.1, -0.2),
    elbowL: dl(yaw, -0.85, 0.1, -0.2),
    face,
  });
}

// ============================================================================
// 2. MANAGER (Middle-aged Indian man: light blue shirt, neat moustache)
// ============================================================================
export function managerPose(f: number): Pose3 {
  const br = Math.sin(f * 0.05 + 0.9);
  const blink = periodicBlink(f, 112, 41);

  // Scene 01a (0..164) & Scene 12b Flashback (2720..2794): Subtle mischievous smile
  if (f < CUT_S01_RAJU || (f >= CUT_S12_FLASH && f < CUT_S12_CAM)) {
    const yaw = clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f), 0.12, 0.3);
    return stance({
      at: MGR_FACE_D,
      footYaw: 0.1,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f) - yaw, 0, 0.2), tilt: 0.03 },
      handR: [0.36, 0.36 + 0.03 * br, 0.26],
      handL: [-0.36, 0.22, 0.22],
      face: { ...MANAGER_SMIRK, blink, lid: 1.0 },
    });
  }

  // Scene 03 (639..785): Manager walks up & gestures toward pending sofa frame
  if (f < CUT_S04) {
    const yaw = clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f), -0.45, 0.35);
    const gest = Math.sin((f - CUT_S03) * 0.12);
    return stance({
      at: MGR_FACE_D,
      footYaw: -0.4,
      torsoYaw: yaw,
      weight: -1,
      open: 0.05,
      head: { turn: clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f) - yaw, -0.1, 0.25) },
      handR: [0.22, 0.62 + 0.08 * gest, 0.45],
      handL: [-0.34 - 0.12 * gest, 0.68, 0.42],
      elbowR: dl(yaw, 0.85, 0.15, -0.2),
      elbowL: dl(yaw, -0.9, 0.15, -0.2),
      face: { ...MANAGER_PERSUASIVE, blink, lid: 1.0 },
    });
  }

  // Scene 05a (1044..1244): Friendly persuasive smile promising cash
  if (f < CUT_S05_IMAG) {
    const yaw = clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f), -0.28, 0.35);
    const gest = Math.sin((f - CUT_S05) * 0.14);
    return stance({
      at: MGR_FACE_D,
      footYaw: -0.25,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f) - yaw, 0, 0.25) },
      handR: [0.26, 0.64 + 0.06 * gest, 0.48],
      handL: [-0.28, 0.58 - 0.04 * gest, 0.42],
      face: { ...MANAGER_PERSUASIVE, blink, lid: 1.0 },
    });
  }

  // Scene 07a (1611..1754): Returns, inspects opened materials, casually denies payment with mischievous smile
  const yaw = clampAngleDiff(camAzimuth(MANAGER_S07_AT, f), -0.25, 0.35);
  return stance({
    at: MGR_S07_D,
    footYaw: -0.22,
    torsoYaw: yaw,
    weight: -1,
    open: 0.04,
    head: { turn: clampAngleDiff(camAzimuth(MANAGER_S07_AT, f) - yaw, 0, 0.25), tilt: 0.05 },
    handR: [0.34, 0.46 + 0.05 * br, 0.32],
    handL: [-0.32, 0.32, 0.28],
    face: { ...MANAGER_SMIRK, blink, lid: 1.0 },
  });
}

// ============================================================================
// 3. MISTRI / MECHANIC (Scene 11a: Grey work shirt, handing bike keys)
// ============================================================================
export function mistriPose(f: number): Pose3 {
  const yaw = clampAngleDiff(camAzimuth(MISTRI_AT, f), 0.45, 0.35);
  const blink = periodicBlink(f, 108, 33);
  const give = ramp(f, CUT_S11 + 10, CUT_S11 + 45);
  return stance({
    at: MISTRI_D,
    footYaw: 0.4,
    torsoYaw: yaw,
    weight: 1,
    open: 0.05,
    head: { turn: clampAngleDiff(camAzimuth(MISTRI_AT, f) - yaw, 0.1, 0.25) },
    handR: [0.28 + 0.18 * give, 0.62 + 0.08 * give, 0.46],
    handL: [-0.36, 0.26, 0.24],
    face: { ...MISTRI.face, blink, lid: 1.0 },
  });
}

// ============================================================================
// 4. MOTHER (Scene 10: Urging Raju to hurry at home)
// ============================================================================
export function motherPose(f: number): Pose3 {
  const yaw = clampAngleDiff(camAzimuth(HOME_MOTHER_AT, f), 0.42, 0.35);
  const blink = periodicBlink(f, 104, 11);
  const urge = Math.sin((f - CUT_S10) * 0.2);
  return stance({
    at: HOME_MOTHER_D,
    footYaw: 0.38,
    torsoYaw: yaw,
    weight: 1,
    open: 0.04,
    head: { turn: clampAngleDiff(camAzimuth(HOME_MOTHER_AT, f) - yaw, 0.1, 0.25) },
    handR: [0.24, 0.68 + 0.08 * urge, 0.46],
    handL: [-0.32, 0.38, 0.28],
    face: { ...MOTHER.face, blink, lid: 1.0 },
  });
}

// ============================================================================
// 5. WEDDING GUESTS (Scene 12: Background festive diners at dawat)
// ============================================================================
export function guestPose(atM: [number, number], f: number, offset: number): Pose3 {
  const yaw = clampAngleDiff(camAzimuth(atM, f), 0.0, 0.35);
  const blink = periodicBlink(f, 110, offset);
  return stance({
    at: D2(atM),
    footYaw: 0.0,
    torsoYaw: yaw,
    weight: offset % 2 === 0 ? 1 : -1,
    open: 0.04,
    hipY: 0.92,
    handR: [0.22, 0.48 + 0.04 * Math.sin(f * 0.08 + offset), 0.42],
    handL: [-0.26, 0.42, 0.36],
    face: { eyes: "moon", lid: 1.0, blink, mouth: "smile", brows: { ang: 0.08, height: 0.02 } },
  });
}

export interface CastSlot {
  id: string;
  style: CastDef["style"];
  pose: (f: number) => Pose3;
}

export function activeCastForFrame(f: number): CastSlot[] {
  // Scene 01a (0..164): Manager smile
  if (f < CUT_S01_RAJU) {
    return [{ id: "manager", style: MANAGER.style, pose: managerPose }];
  }
  // Scene 01b (165..404): Raju stunned
  if (f < CUT_S02) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  // Scene 02 (405..638): Raju entering silent power-cut factory
  if (f < CUT_S03) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  // Scene 03 (639..785): Two-shot Manager + Raju
  if (f < CUT_S04) {
    return [
      { id: "raju", style: RAJU_FACTORY.style, pose: rajuPose },
      { id: "manager", style: MANAGER.style, pose: managerPose },
    ];
  }
  // Scene 04 (786..1043): Raju refuses & points to wristwatch
  if (f < CUT_S05) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  // Scene 05a (1044..1244): Manager promises cash
  if (f < CUT_S05_IMAG) {
    return [
      { id: "manager", style: MANAGER.style, pose: managerPose },
      { id: "raju", style: RAJU_FACTORY.style, pose: rajuPose },
    ];
  }
  // Scene 05b (1245..1379): Imagination beat — Raju happy with cash
  if (f < CUT_S05_BACK) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  // Scene 05c..06 (1380..1610): Raju nodding & working
  if (f < CUT_S07) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  // Scene 07a (1611..1754): Manager casually denies payment + Raju
  if (f < CUT_S07_SHOCK) {
    return [
      { id: "manager", style: MANAGER.style, pose: managerPose },
      { id: "raju", style: RAJU_FACTORY.style, pose: rajuPose },
    ];
  }
  // Scene 07b..09 (1755..2219): Raju shocked -> angry -> racing against time
  if (f < CUT_S10) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  // Scene 10 (2220..2336): Modest Indian Home — Mother + Raju (changes into festive kurta at CUT_S10_READY)
  if (f < CUT_S11) {
    return [
      { id: "raju", style: f >= CUT_S10_READY ? RAJU_FESTIVE.style : RAJU_FACTORY.style, pose: rajuPose },
      { id: "mother", style: MOTHER.style, pose: motherPose },
    ];
  }
  // Scene 11a (2337..2444): Mistri hands bike keys to Raju (festive kurta)
  if (f < CUT_S11_RIDE) {
    return [
      { id: "raju", style: RAJU_FESTIVE.style, pose: rajuPose },
      { id: "mistri", style: MISTRI.style, pose: mistriPose },
    ];
  }
  // Scene 11b (2445..2561): Golden-hour motorcycle ride
  if (f < CUT_S12) {
    return [{ id: "raju", style: RAJU_FESTIVE.style, pose: rajuPose }];
  }
  // Scene 12b (2720..2794): Flashback of Manager's mischievous smile
  if (f >= CUT_S12_FLASH && f < CUT_S12_CAM) {
    return [{ id: "manager", style: MANAGER.style, pose: managerPose }];
  }
  // Scene 12a & 12c (2562..2719 & 2795..2999): Marigold Wedding Feast (Raju + Guests)
  return [
    { id: "raju", style: RAJU_FESTIVE.style, pose: rajuPose },
    { id: "guest1", style: GUEST_MAROON.style, pose: (fr) => guestPose(WEDDING_GUEST1_AT, fr, 21) },
    { id: "guest2", style: GUEST_BLUE.style, pose: (fr) => guestPose(WEDDING_GUEST2_AT, fr, 53) },
  ];
}

export { FRAMES };
