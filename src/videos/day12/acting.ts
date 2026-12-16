// Day12Short · ACTING: Pure frame -> Pose3 for the 12-Scene Storyboard
//   - True Wide-Open Eyes (eyes: "O", lid: 1.0, crisp 3-frame blinks every ~105 frames)
//   - Active Lip-Sync on Raju (RAJU_WORDS), Manager (MANAGER_WORDS), and Mother (MOTHER_WORDS)
//   - Continuous scene-by-scene body, arm, hammer-strike, fist, breath, towel-dry, key-handoff & eating motion
//   - Wide planted stance (ANKLE_SEPARATION >= 0.26 m, FOOT_SLIDE === 0.0 mm/f on stationary segments)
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
  CUT_S01_RAJU,
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S05,
  CUT_S05_BACK,
  CUT_S05_IMAG,
  CUT_S06,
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
  MANAGER_WORDS,
  MISTRI_AT,
  MOTHER_WORDS,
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
  swingAmp = 0.44
): Pose3 {
  const c: V3 = [atD[0], 1.2 + 0.035 * Math.abs(Math.sin(phase)), atD[1]];
  const s = Math.sin(phase);
  const liftR = Math.max(0, s) * 0.18;
  const liftL = Math.max(0, -s) * 0.18;
  const fR = local([atD[0], 0.034 + liftR, atD[1]], heading, 0.30, 0, s * swingAmp);
  const fL = local([atD[0], 0.034 + liftL, atD[1]], heading, -0.30, 0, -s * swingAmp);
  return {
    hips: c,
    turn: heading,
    lean: [0, 0.06],
    footR: { p: fR, heading, toe: liftR > 0.02 ? 0.3 : 0.0 },
    footL: { p: fL, heading, toe: liftL > 0.02 ? 0.3 : 0.0 },
    kneePoleR: dl(heading, 0.45, 0, 0.9),
    kneePoleL: dl(heading, -0.45, 0, 0.9),
    handR: local(c, heading, 0.38, 0.24, -s * 0.38),
    handL: local(c, heading, -0.38, 0.24, s * 0.38),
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

export const RAJU_BENCH_HAND_L: V3 = [
  m2D(RAJU_BENCH.at[0] + 0.48),
  m2D(RAJU_BENCH.h + 0.1 + HAND_R),
  m2D(RAJU_BENCH.at[1] + 0.04),
];

function talkFace(base: Face, f: number, words: typeof RAJU_WORDS, blinkOffset = 0): Face {
  const blink = periodicBlink(f, 105, blinkOffset);
  const tState = talk(f, words);
  return {
    ...base,
    eyes: "O",
    lid: 1.0,
    blink,
    mouth: tState.talking ? "talk" : base.mouth,
    talk: tState.talking ? tState.mouth : base.talk,
  };
}

function listeningFace(base: Face, f: number, blinkOffset = 0): Face {
  return {
    ...base,
    eyes: "O",
    lid: 1.0,
    blink: periodicBlink(f, 105, blinkOffset),
  };
}

// ============================================================================
// 1. RAJU (MAIN CHARACTER)
// ============================================================================
export function rajuPose(f: number): Pose3 {
  const br = Math.sin(f * 0.065);
  const blink = periodicBlink(f, 105, 19);

  // Scene 01b (165..404): Raju stunned/confused, expressive hands & head motion + lip-sync
  if (f < CUT_S02) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.12, 0.35);
    const wave = Math.sin((f - CUT_S01_RAJU) * 0.09);
    const face = talkFace(RAJU_STUNNED, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.12,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      hipY: 1.21 + 0.014 * br,
      lean: [0.02 * wave, -0.02],
      head: {
        turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0.12 * wave, 0.25),
        tilt: 0.05 * Math.sin(f * 0.05),
      },
      handR: [0.42, 0.48 + 0.12 * wave, 0.32],
      handL: [-0.38, 0.30 - 0.06 * wave, 0.28],
      elbowR: dl(yaw, 0.9, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 02 (405..638): Raju walks forward from open factory shutter inspecting silent workshop
  if (f < CUT_S03) {
    const t = Math.min(1, (f - CUT_S02) / (CUT_S03 - CUT_S02 - 1));
    const atM: [number, number] = [mix(-6.1, -3.2, t), mix(-2.2, 0.15, t)];
    const atD = D2(atM);
    const lookYaw = 0.52 * Math.sin(t * Math.PI * 2.2);
    const heading = Math.atan2(-3.2 - -6.1, 0.15 - -2.2);
    const p = walkPose(atD, heading, t * 18, listeningFace(RAJU_FACTORY.face, f, 19));
    p.head = { turn: clampAngleDiff(camAzimuth(atM, f) - heading, lookYaw, 0.55) };
    return p;
  }

  // Scene 03 (639..785): Raju listens while Manager speaks (702..780), shifting weight & nodding
  if (f < CUT_S04) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.48, 0.32);
    const t = (f - CUT_S03) / (CUT_S04 - CUT_S03 - 1);
    const nod = 0.035 * Math.sin(t * Math.PI * 4);
    const managerSpeaking = f >= 702 && f <= 780;
    const face = managerSpeaking
      ? listeningFace(RAJU_FACTORY.face, f, 19)
      : talkFace(RAJU_FACTORY.face, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.42,
      torsoYaw: yaw,
      weight: -1,
      open: 0.04,
      hipY: 1.21 + 0.012 * br,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0.15, 0.25), dy: nod },
      handR: [0.36, 0.30 + 0.06 * Math.sin(t * 6), 0.32],
      handL: [-0.34, 0.32 + 0.04 * br, 0.26],
      elbowR: dl(yaw, 0.85, 0.1, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 04 (786..1043): Raises left forearm to chest, points right finger at wristwatch (3:30), shakes head "no"
  if (f < CUT_S05) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.22, 0.35);
    const shake = f >= CUT_S04 && f < CUT_S04 + 125 ? 0.22 * Math.sin((f - CUT_S04) * 0.26) : 0;
    const tap = 0.05 * Math.sin((f - CUT_S04) * 0.22);
    const face = talkFace(RAJU_REFUSE, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.2,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      hipY: 1.21 + 0.012 * br,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, shake, 0.35), tilt: -0.04 },
      handR: [0.06 + 0.02 * tap, 0.80 + tap, 0.54],
      handL: [-0.12, 0.76, 0.50],
      elbowR: dl(yaw, 0.92, 0.15, -0.15),
      elbowL: dl(yaw, -0.92, 0.15, -0.15),
      face,
    });
  }

  // Scene 05a (1044..1244): Listening to Manager's sweet promise (mouth closed while Manager speaks 1119..1231)
  if (f < CUT_S05_IMAG) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.42, 0.35);
    const thinkSway = Math.sin((f - CUT_S05) * 0.08);
    const managerSpeaking = f >= 1119 && f <= 1231;
    const face = managerSpeaking
      ? listeningFace({ ...RAJU_FACTORY.face, mouth: "smile" }, f, 19)
      : talkFace(RAJU_FACTORY.face, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.36,
      torsoYaw: yaw,
      weight: -1,
      open: 0.04,
      hipY: 1.21 + 0.012 * br,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0.12 + 0.05 * thinkSway, 0.25) },
      handR: [0.18, 0.72 + 0.04 * thinkSway, 0.42],
      handL: [-0.36, 0.28 + 0.03 * br, 0.26],
      elbowR: dl(yaw, 0.85, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 05b (1245..1379): Warm-amber imagination beat — happily holding cash notes & bouncing excitedly
  if (f < CUT_S05_BACK) {
    const yaw = clampAngleDiff(camAzimuth(IMAG_RAJU_AT, f), 0.1, 0.3);
    const bounce = Math.sin((f - CUT_S05_IMAG) * 0.16);
    const face = talkFace({ eyes: "O", lid: 1.0, mouth: "smile", brows: { ang: 0.12, height: 0.032 } }, f, RAJU_WORDS, 19);
    return stance({
      at: IMAG_RAJU_D,
      footYaw: 0.08,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      hipY: 1.21 + 0.025 * Math.abs(bounce),
      head: { turn: clampAngleDiff(camAzimuth(IMAG_RAJU_AT, f) - yaw, 0.06 * bounce, 0.25), tilt: 0.05 * bounce },
      handR: [0.22, 0.76 + 0.08 * bounce, 0.50],
      handL: [-0.26, 0.58 + 0.05 * bounce, 0.40],
      elbowR: dl(yaw, 0.9, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 05c (1380..1439): Back in factory nodding yes decisively
  if (f < CUT_S06) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.3, 0.35);
    const nod = 0.065 * Math.sin((f - CUT_S05_BACK) * 0.26);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.26,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0, 0.25), dy: nod },
      handR: [0.34, 0.38 + 0.06 * Math.sin(f * 0.2), 0.32],
      handL: [-0.36, 0.28, 0.24],
      face: talkFace({ ...RAJU_FACTORY.face, mouth: "smile" }, f, RAJU_WORDS, 19),
    });
  }

  // Scene 06 (1440..1610): Actual rhythmic hammering & foam-fitting swings + body dip on each strike
  if (f < CUT_S07) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), -0.45, 0.45);
    const phase = (f - CUT_S06) * 0.32;
    const strike = Math.pow(0.5 - 0.5 * Math.cos(phase), 1.6); // 0 = raised high, 1 = strike down
    const dip = 0.045 * strike;
    const face = talkFace(RAJU_FACTORY.face, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: -0.45,
      torsoYaw: yaw,
      weight: -1,
      open: 0.06,
      hipY: 1.20 - dip,
      lean: [-0.08 - 0.04 * strike, 0.12 + 0.08 * strike],
      bend: [-0.06, 0.08 + 0.05 * strike],
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, -0.06, 0.35), dy: -0.02 - 0.03 * strike },
      handR: [0.18 + 0.06 * (1 - strike), 0.94 - 0.52 * strike, 0.48 + 0.12 * strike],
      handL: [0, 0, 0],
      handLAt: RAJU_BENCH_HAND_L,
      elbowR: dl(yaw, 0.92, 0.35 - 0.2 * strike, -0.25),
      elbowL: dl(yaw, -0.95, 0.15, -0.2),
      face,
    });
  }

  // Scene 07 (1611..1859): 07a Manager denies payment (Raju stunned while Manager speaks 1698..1784) -> 07b Extreme CU shock
  if (f < CUT_S08) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.15, 0.3);
    const shockBlend = ramp(f, CUT_S07_SHOCK, SHOCK_HEARTBEAT_FRAME + 12);
    const managerSpeaking = f >= 1698 && f <= 1784;
    const rawFace = faceChange(RAJU_FACTORY.face, RAJU_STUNNED, shockBlend);
    const face = managerSpeaking
      ? listeningFace(rawFace, f, 19)
      : talkFace(rawFace, f, RAJU_WORDS, 19);
    if (shockBlend > 0.25) {
      face.eyes = "O";
      face.blink = 0; // wide-open shocked eyes, never blink on shock beat
    }
    const tremor = shockBlend * 0.015 * Math.sin(f * 1.1);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.15,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      hipY: 1.21 - 0.02 * shockBlend,
      lean: [tremor, -0.04 * shockBlend],
      head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, tremor, 0.25) },
      handR: [0.42 + tremor, 0.36 + 0.22 * shockBlend, 0.28],
      handL: [-0.40 - tremor, 0.30 + 0.16 * shockBlend, 0.24],
      elbowR: dl(yaw, 0.9, 0.12, -0.2),
      elbowL: dl(yaw, -0.9, 0.12, -0.2),
      face,
    });
  }

  // Scene 08 (1860..2027): Clenched fist trembling -> deep chest breath -> wristwatch glance -> reluctant reach to bench
  if (f < CUT_S09) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), 0.15, 0.35);
    const localF = f - CUT_S08;
    const fistPhase = ramp(f, CUT_S08, CUT_S08 + 25) * (1 - ramp(f, CUT_S09 - 45, CUT_S09 - 15));
    const tremble = fistPhase * 0.016 * Math.sin(f * 1.45);
    const deepBreath = Math.sin(Math.min(1, Math.max(0, (localF - 50) / 65)) * Math.PI);
    const watchCheck = ramp(f, CUT_S09 - 55, CUT_S09 - 35) * (1 - ramp(f, CUT_S09 - 22, CUT_S09));
    const reachWork = ramp(f, CUT_S09 - 25, CUT_S09 - 2);
    const face = talkFace(RAJU_ANGRY, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_WORK_D,
      footYaw: 0.15,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      hipY: 1.21 + 0.03 * deepBreath - 0.02 * reachWork,
      lean: [tremble - 0.04 * reachWork, 0.05 + 0.06 * reachWork - 0.03 * deepBreath],
      head: {
        turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, -0.1 * watchCheck, 0.28),
        dy: -0.05 - 0.03 * watchCheck,
        tilt: -0.04 * fistPhase,
      },
      handR: [
        0.18 + tremble - 0.08 * reachWork,
        0.54 + 0.36 * fistPhase + 0.08 * deepBreath - 0.16 * reachWork,
        0.48 + 0.08 * reachWork,
      ],
      handL: [-0.14 - 0.06 * watchCheck, 0.54 + 0.20 * watchCheck, 0.44 + 0.08 * watchCheck],
      elbowR: dl(yaw, 0.95, 0.15, -0.2),
      elbowL: dl(yaw, -0.9, 0.12, -0.2),
      face,
    });
  }

  // Scene 09 (2028..2219): 09a Rhythmic fast hammering + forehead sweat-wipe -> 09b Rushing out of factory
  if (f < CUT_S10) {
    if (f < CUT_S09_CLOCK) {
      const yaw = clampAngleDiff(camAzimuth(RAJU_WORK_AT, f), -0.35, 0.45);
      const t = (f - CUT_S09) / (CUT_S09_CLOCK - CUT_S09 - 1);
      const wipeSweat = t > 0.62 ? Math.sin(((t - 0.62) / 0.38) * Math.PI) : 0;
      const strike = Math.pow(0.5 - 0.5 * Math.cos((f - CUT_S09) * 0.46), 1.5);
      const face = talkFace(RAJU_THOUGHTFUL, f, RAJU_WORDS, 19);
      return stance({
        at: RAJU_WORK_D,
        footYaw: -0.35,
        torsoYaw: yaw,
        weight: -1,
        open: 0.06,
        hipY: 1.20 - 0.04 * strike * (1 - wipeSweat),
        lean: [-0.06, 0.1 + 0.07 * strike * (1 - wipeSweat)],
        head: { turn: clampAngleDiff(camAzimuth(RAJU_WORK_AT, f) - yaw, 0.12 * wipeSweat, 0.3) },
        handR: wipeSweat > 0.1
          ? [0.12 * Math.cos((t - 0.62) * 18), 0.72 + 0.52 * wipeSweat, 0.38]
          : [0.18 + 0.06 * (1 - strike), 0.92 - 0.48 * strike, 0.50 + 0.1 * strike],
        handL: [0, 0, 0],
        handLAt: RAJU_BENCH_HAND_L,
        elbowR: dl(yaw, 0.92, 0.28, -0.22),
        elbowL: dl(yaw, -0.95, 0.15, -0.2),
        face,
      });
    }
    const t = Math.min(1, (f - CUT_S09_CLOCK) / (CUT_S10 - CUT_S09_CLOCK - 1));
    const atM: [number, number] = [mix(-1.22, -5.65, t), mix(0.25, -0.15, t)];
    const atD = D2(atM);
    const p = walkPose(atD, -1.35, t * 20, talkFace(RAJU_THOUGHTFUL, f, RAJU_WORDS, 19), 0.52);
    p.head = { turn: clampAngleDiff(camAzimuth(atM, f) + 1.35, 0, 0.5) };
    return p;
  }

  // Scene 10 (2220..2336): 10a Listens as Mother speaks -> 10b Brisk towel drying hair/face -> steps forward ready
  if (f < CUT_S11) {
    const yaw = clampAngleDiff(camAzimuth(HOME_RAJU_AT, f), -0.12, 0.35);
    const motherSpeaking = f >= 2261 && f <= 2301;
    const towelPhase = f >= CUT_S10_READY && f < CUT_S10_READY + 38
      ? Math.sin(((f - CUT_S10_READY) / 38) * Math.PI)
      : 0;
    const towelScrub = Math.sin((f - CUT_S10_READY) * 0.55);
    const baseFace = f >= CUT_S10_READY ? { ...RAJU_FESTIVE.face, mouth: "smile" as const } : RAJU_THOUGHTFUL;
    const face = motherSpeaking
      ? listeningFace(baseFace, f, 19)
      : talkFace(baseFace, f, RAJU_WORDS, 19);
    return stance({
      at: HOME_RAJU_D,
      footYaw: -0.1,
      torsoYaw: yaw,
      weight: 1,
      open: 0.05,
      hipY: 1.21 + 0.015 * br,
      head: {
        turn: clampAngleDiff(camAzimuth(HOME_RAJU_AT, f) - yaw, 0.14 * towelPhase * towelScrub, 0.28),
        tilt: 0.08 * towelPhase * towelScrub,
      },
      handR: towelPhase > 0.05
        ? [0.14 + 0.16 * towelScrub, 1.12 + 0.08 * Math.abs(towelScrub), 0.36]
        : [0.24, 0.52 + 0.08 * br, 0.36],
      handL: towelPhase > 0.05
        ? [-0.14 + 0.14 * towelScrub, 1.08 + 0.08 * Math.abs(towelScrub), 0.36]
        : [-0.28, 0.48 - 0.05 * br, 0.32],
      elbowR: dl(yaw, 0.92, 0.25, -0.2),
      elbowL: dl(yaw, -0.92, 0.25, -0.2),
      face,
    });
  }

  // Scene 11a (2337..2444): Reaches out to receive metallic bike keys from Mistri with grateful nod
  if (f < CUT_S11_RIDE) {
    const yaw = clampAngleDiff(camAzimuth(RAJU_KEYS_AT, f), -0.45, 0.4);
    const reach = Math.sin(Math.min(1, Math.max(0, (f - (CUT_S11 + 12)) / 65)) * Math.PI);
    const nod = f > CUT_S11 + 55 ? 0.05 * Math.sin((f - (CUT_S11 + 55)) * 0.24) : 0;
    const face = talkFace(RAJU_FESTIVE.face, f, RAJU_WORDS, 19);
    return stance({
      at: RAJU_KEYS_D,
      footYaw: -0.35,
      torsoYaw: yaw,
      weight: -1,
      open: 0.05,
      hipY: 1.21 + 0.014 * br,
      head: { turn: clampAngleDiff(camAzimuth(RAJU_KEYS_AT, f) - yaw, -0.18, 0.32), dy: nod },
      handR: [-0.28 - 0.26 * reach, 0.68 + 0.12 * reach, 0.44 + 0.1 * reach],
      handL: [-0.36, 0.32 + 0.04 * br, 0.28],
      elbowR: dl(yaw, 0.88, 0.15, -0.2),
      elbowL: dl(yaw, -0.85, 0.1, -0.2),
      face,
    });
  }

  // Scene 11b (2445..2561): Golden-hour motorcycle ride with suspension bounce & handlebar grip
  if (f < CUT_S12) {
    const t = Math.min(1, (f - CUT_S11_RIDE) / (CUT_S12 - CUT_S11_RIDE - 1));
    const bikeX = mix(76.8, 83.2, t);
    const atD = D2([bikeX, 0.0]);
    const bounce = 0.032 * Math.sin(f * 0.55);
    const c: V3 = [atD[0], 0.95 + bounce, atD[1]];
    const heading = Math.PI / 2;
    const face = talkFace(RAJU_FESTIVE.face, f, RAJU_WORDS, 19);
    return {
      hips: c,
      turn: heading,
      lean: [0, 0.18 + 0.02 * Math.sin(f * 0.3)],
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

  // Scene 12 (2562..2999): Looks down at plate -> reacts to Manager flashback -> turns directly to camera
  const inCamLook = f >= CUT_S12_CAM;
  const lookUpT = inCamLook ? ramp(f, CUT_S12_CAM, CUT_S12_CAM + 36) : 0;
  const yaw = clampAngleDiff(camAzimuth(WEDDING_RAJU_AT, f), inCamLook ? 0.0 : -0.15, 0.3);
  const browRaise = inCamLook ? 0.012 * Math.sin((f - CUT_S12_CAM) * 0.12) : 0;
  const baseFace: Face = {
    ...RAJU_THOUGHTFUL,
    brows: { ang: mix(0.16, 0.22, lookUpT), height: 0.032 + browRaise },
  };
  const face = talkFace(baseFace, f, RAJU_WORDS, 19);
  const gestR = inCamLook ? 0.08 * Math.sin((f - CUT_S12_CAM) * 0.18) : 0.02 * br;
  return stance({
    at: WEDDING_RAJU_D,
    footYaw: 0.0,
    torsoYaw: yaw,
    weight: 1,
    open: 0.04,
    hipY: 0.92 + 0.01 * br,
    lean: [0, mix(0.14, 0.02, lookUpT)],
    head: {
      turn: clampAngleDiff(camAzimuth(WEDDING_RAJU_AT, f) - yaw, 0, 0.22),
      dy: mix(-0.07, 0.025, lookUpT),
    },
    handR: [0.24 + 0.04 * gestR, 0.44 + 0.12 * Math.max(0, gestR), 0.46],
    handL: [-0.24, 0.44, 0.42],
    handLAt: [m2D(WEDDING_TABLE.at[0] - 0.18), m2D(WEDDING_TABLE.h + HAND_R + 0.01), m2D(WEDDING_TABLE.at[1] + 0.25)],
    elbowR: dl(yaw, 0.85, 0.1, -0.2),
    elbowL: dl(yaw, -0.85, 0.1, -0.2),
    face,
  });
}

// ============================================================================
// 2. MANAGER (Active lip-sync in Scenes 03, 05, 07 + dynamic breathing/smirk in 01 & 12b)
// ============================================================================
export function managerPose(f: number): Pose3 {
  const br = Math.sin(f * 0.06 + 0.9);
  const blink = periodicBlink(f, 112, 41);

  // Scene 01a (0..164) & Scene 12b Flashback (2720..2794): Subtle breathing, brow lift, head tilt & smirk shift
  if (f < CUT_S01_RAJU || (f >= CUT_S12_FLASH && f < CUT_S12_CAM)) {
    const yaw = clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f), 0.12, 0.3);
    const segStart = f < CUT_S01_RAJU ? 0 : CUT_S12_FLASH;
    const t = Math.min(1, (f - segStart) / 90);
    const smirkPulse = 0.5 + 0.5 * Math.sin((f - segStart) * 0.08);
    const face: Face = {
      ...MANAGER_SMIRK,
      eyes: "O",
      lid: 1.0,
      blink,
      mouthTilt: mix(0.03, 0.10, t),
      mouthScale: mix(0.94, 1.12, smirkPulse),
      brows: { ang: -0.16, height: 0.03 + 0.008 * Math.sin(f * 0.09) },
    };
    return stance({
      at: MGR_FACE_D,
      footYaw: 0.1,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      hipY: 1.21 + 0.016 * br,
      lean: [0.02 * Math.sin(f * 0.05), 0.02 * br],
      head: {
        turn: clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f) - yaw, 0.06 * Math.sin(f * 0.06), 0.22),
        tilt: 0.04 + 0.03 * Math.sin(f * 0.05),
      },
      handR: [0.34, 0.42 + 0.08 * Math.sin(f * 0.07), 0.30],
      handL: [-0.36, 0.24 + 0.04 * br, 0.24],
      face,
    });
  }

  // Scene 03 (639..785): Talks ("Tere liye ek kaam rakha hai, chal shuru kar de"), points arm to sofa bench, nods
  if (f < CUT_S04) {
    const yaw = clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f), -0.45, 0.35);
    const gest = Math.sin((f - CUT_S03) * 0.15);
    const nod = 0.04 * Math.sin((f - CUT_S03) * 0.22);
    const face = talkFace(MANAGER_PERSUASIVE, f, MANAGER_WORDS, 41);
    return stance({
      at: MGR_FACE_D,
      footYaw: -0.4,
      torsoYaw: yaw,
      weight: -1,
      open: 0.05,
      hipY: 1.21 + 0.012 * br,
      head: { turn: clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f) - yaw, -0.12, 0.25), dy: nod },
      handR: [0.22 - 0.14 * gest, 0.70 + 0.10 * gest, 0.54],
      handL: [-0.38 - 0.12 * gest, 0.66, 0.44],
      elbowR: dl(yaw, 0.88, 0.18, -0.2),
      elbowL: dl(yaw, -0.92, 0.15, -0.2),
      face,
    });
  }

  // Scene 05a (1044..1244): Talks ("Kaam kar de bhai... paisa de dunga"), hands rub/gesture cash, warm brows
  if (f < CUT_S05_IMAG) {
    const yaw = clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f), -0.28, 0.35);
    const rub = Math.sin((f - CUT_S05) * 0.24);
    const face = talkFace(MANAGER_PERSUASIVE, f, MANAGER_WORDS, 41);
    return stance({
      at: MGR_FACE_D,
      footYaw: -0.25,
      torsoYaw: yaw,
      weight: 1,
      open: 0.04,
      hipY: 1.21 + 0.014 * br,
      head: { turn: clampAngleDiff(camAzimuth(MANAGER_FACE_AT, f) - yaw, 0.05 * rub, 0.25), tilt: 0.03 },
      handR: [0.14 + 0.06 * rub, 0.70 + 0.05 * rub, 0.52],
      handL: [-0.14 + 0.06 * rub, 0.68 - 0.05 * rub, 0.50],
      elbowR: dl(yaw, 0.85, 0.14, -0.2),
      elbowL: dl(yaw, -0.85, 0.14, -0.2),
      face,
    });
  }

  // Scene 07a (1611..1784): Talks ("Laga diya na kaam pe! Aaj paisa nahi milega!"), dismissive hand wave & smirk
  const yaw = clampAngleDiff(camAzimuth(MANAGER_S07_AT, f), -0.25, 0.35);
  const dismissWave = Math.sin((f - CUT_S07) * 0.22);
  const face = talkFace(
    { ...MANAGER_SMIRK, brows: { ang: -0.14, height: 0.036 + 0.008 * dismissWave } },
    f,
    MANAGER_WORDS,
    41
  );
  return stance({
    at: MGR_S07_D,
    footYaw: -0.22,
    torsoYaw: yaw,
    weight: -1,
    open: 0.04,
    hipY: 1.21 + 0.014 * br,
    head: { turn: clampAngleDiff(camAzimuth(MANAGER_S07_AT, f) - yaw, 0.06 * dismissWave, 0.25), tilt: 0.06 },
    handR: [0.34 + 0.16 * dismissWave, 0.72 + 0.10 * Math.abs(dismissWave), 0.44],
    handL: [-0.32, 0.34 + 0.04 * br, 0.28],
    elbowR: dl(yaw, 0.92, 0.18, -0.2),
    elbowL: dl(yaw, -0.85, 0.12, -0.2),
    face,
  });
}

// ============================================================================
// 3. MISTRI / MECHANIC (Scene 11a: Grey work shirt, extends right arm handing over bike keys)
// ============================================================================
export function mistriPose(f: number): Pose3 {
  const yaw = clampAngleDiff(camAzimuth(MISTRI_AT, f), 0.48, 0.35);
  const give = ramp(f, CUT_S11 + 8, CUT_S11 + 42);
  const nod = 0.03 * Math.sin((f - CUT_S11) * 0.16);
  return stance({
    at: MISTRI_D,
    footYaw: 0.4,
    torsoYaw: yaw,
    weight: 1,
    open: 0.05,
    hipY: 1.21 + 0.012 * Math.sin(f * 0.06),
    lean: [0.06 * give, 0.04 * give],
    head: { turn: clampAngleDiff(camAzimuth(MISTRI_AT, f) - yaw, 0.16, 0.28), dy: nod },
    handR: [0.32 + 0.32 * give, 0.66 + 0.10 * give, 0.48 + 0.12 * give],
    handL: [-0.36, 0.30, 0.26],
    elbowR: dl(yaw, 0.92, 0.16, -0.18),
    elbowL: dl(yaw, -0.85, 0.1, -0.2),
    face: listeningFace(MISTRI.face, f, 33),
  });
}

// ============================================================================
// 4. MOTHER (Scene 10: Actively waves both hands & speaks "Jaldi ready ho ja, der ho rahi hai!")
// ============================================================================
export function motherPose(f: number): Pose3 {
  const yaw = clampAngleDiff(camAzimuth(HOME_MOTHER_AT, f), 0.42, 0.35);
  const urge = Math.sin((f - CUT_S10) * 0.28);
  const face = talkFace(MOTHER.face, f, MOTHER_WORDS, 11);
  return stance({
    at: HOME_MOTHER_D,
    footYaw: 0.38,
    torsoYaw: yaw,
    weight: 1,
    open: 0.04,
    hipY: 1.21 + 0.014 * Math.abs(urge),
    head: { turn: clampAngleDiff(camAzimuth(HOME_MOTHER_AT, f) - yaw, 0.1, 0.25), tilt: 0.04 * urge },
    handR: [0.24 + 0.10 * urge, 0.72 + 0.14 * urge, 0.48],
    handL: [-0.24 - 0.10 * urge, 0.68 - 0.12 * urge, 0.44],
    elbowR: dl(yaw, 0.9, 0.18, -0.2),
    elbowL: dl(yaw, -0.9, 0.18, -0.2),
    face,
  });
}

// ============================================================================
// 5. WEDDING GUESTS (Scene 12: Chatting & eating motion at dawat table)
// ============================================================================
export function guestPose(atM: [number, number], f: number, offset: number): Pose3 {
  const yaw = clampAngleDiff(camAzimuth(atM, f), 0.0, 0.35);
  const eatWave = 0.5 + 0.5 * Math.sin(f * 0.11 + offset);
  const chatTurn = 0.18 * Math.sin(f * 0.07 + offset * 0.5);
  return stance({
    at: D2(atM),
    footYaw: 0.0,
    torsoYaw: yaw,
    weight: offset % 2 === 0 ? 1 : -1,
    open: 0.04,
    hipY: 0.92 + 0.012 * eatWave,
    head: { turn: clampAngleDiff(camAzimuth(atM, f) - yaw, chatTurn, 0.35) },
    handR: [0.16, 0.46 + 0.28 * eatWave, 0.44 - 0.08 * eatWave],
    handL: [-0.26, 0.42, 0.36],
    face: listeningFace({ eyes: "O", lid: 1.0, mouth: eatWave > 0.7 ? "o" : "smile", brows: { ang: 0.08, height: 0.024 } }, f, offset),
  });
}

export interface CastSlot {
  id: string;
  style: CastDef["style"];
  pose: (f: number) => Pose3;
}

export function activeCastForFrame(f: number): CastSlot[] {
  if (f < CUT_S01_RAJU) {
    return [{ id: "manager", style: MANAGER.style, pose: managerPose }];
  }
  if (f < CUT_S02) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  if (f < CUT_S03) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  if (f < CUT_S04) {
    return [
      { id: "raju", style: RAJU_FACTORY.style, pose: rajuPose },
      { id: "manager", style: MANAGER.style, pose: managerPose },
    ];
  }
  if (f < CUT_S05) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  if (f < CUT_S05_IMAG) {
    return [
      { id: "manager", style: MANAGER.style, pose: managerPose },
      { id: "raju", style: RAJU_FACTORY.style, pose: rajuPose },
    ];
  }
  if (f < CUT_S05_BACK) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  if (f < CUT_S07) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  if (f < CUT_S07_SHOCK) {
    return [
      { id: "manager", style: MANAGER.style, pose: managerPose },
      { id: "raju", style: RAJU_FACTORY.style, pose: rajuPose },
    ];
  }
  if (f < CUT_S10) {
    return [{ id: "raju", style: RAJU_FACTORY.style, pose: rajuPose }];
  }
  if (f < CUT_S11) {
    return [
      { id: "raju", style: f >= CUT_S10_READY ? RAJU_FESTIVE.style : RAJU_FACTORY.style, pose: rajuPose },
      { id: "mother", style: MOTHER.style, pose: motherPose },
    ];
  }
  if (f < CUT_S11_RIDE) {
    return [
      { id: "raju", style: RAJU_FESTIVE.style, pose: rajuPose },
      { id: "mistri", style: MISTRI.style, pose: mistriPose },
    ];
  }
  if (f < CUT_S12) {
    return [{ id: "raju", style: RAJU_FESTIVE.style, pose: rajuPose }];
  }
  if (f >= CUT_S12_FLASH && f < CUT_S12_CAM) {
    return [{ id: "manager", style: MANAGER.style, pose: managerPose }];
  }
  return [
    { id: "raju", style: RAJU_FESTIVE.style, pose: rajuPose },
    { id: "guest1", style: GUEST_MAROON.style, pose: (fr) => guestPose(WEDDING_GUEST1_AT, fr, 21) },
    { id: "guest2", style: GUEST_BLUE.style, pose: (fr) => guestPose(WEDDING_GUEST2_AT, fr, 53) },
  ];
}

export { FRAMES };
