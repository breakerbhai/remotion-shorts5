// Scene-by-scene character acting & poses (in D-units relative to each character's world root)
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FACE_PRESETS, FRIEND_CASUAL, HERO_CAST, MANAGER_CAST, periodicBlink, talk, type CastDef } from "./cast";
import { AT, CUTS } from "./timeline";
import { VO_RMS } from "./voRms";

export interface CharacterActor {
  id: "hero" | "friend" | "manager";
  cast: CastDef;
  at: readonly [number, number, number];
  pose: Pose3;
  phoneHand?: "R" | "L";
  toolHand?: "R";
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Ear position in D-units (head center = ~2.74D, headR = 0.50D)
const EAR_HAND_R: V3 = [-0.54, 2.66, 0.14];
const EAR_HAND_L: V3 = [0.54, 2.66, 0.14];

function baseStance(
  turn: number,
  face: Face,
  handR: V3,
  handL: V3,
  head?: Pose3["head"],
  lean?: [number, number]
): Pose3 {
  const footR = { p: local([0, 0.034, 0], turn, 0.28, 0, 0), heading: turn - 0.18 };
  const footL = { p: local([0, 0.034, 0], turn, -0.28, 0, 0.05), heading: turn + 0.18 };
  return {
    hips: [0, 1.21, 0],
    turn,
    lean,
    head,
    footR,
    footL,
    handR,
    handL,
    face,
  };
}

function lipFace(base: Face, frame: number, isSpeaking: boolean, blinkOffset: number): Face {
  const blink = periodicBlink(frame, 105, blinkOffset);
  if (!isSpeaking) return { ...base, blink };
  const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;
  const t = talk(rms, frame);
  return {
    ...base,
    blink,
    mouth: t.talking ? "talk" : base.mouth,
    talk: t.talking ? t.shape : undefined,
  };
}

export function activeActorsForFrame(frame: number): CharacterActor[] {
  const breath = Math.sin(frame * 0.09) * 0.025;
  const nod = Math.sin(frame * 0.18) * 0.08;

  // Scene 1 (0-120): Hero in workshop center, shocked eyes + talk(rms)
  if (frame < CUTS.S2_START) {
    const wave = Math.sin(frame * 0.22) * 0.14;
    const pose = baseStance(
      0,
      lipFace(FACE_PRESETS.shocked, frame, true, 11),
      [-0.58, 1.82 + wave, 0.36],
      [0.58, 1.78 - wave, 0.34],
      { tilt: Math.sin(frame * 0.14) * 0.06, dx: 0, dy: breath },
      [0, -0.04]
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_WORKSHOP, pose }];
  }

  // Scene 2 (120-330): Flashback outside teal/pink Office Cabin (Hero & Manager well-spaced; phone raised to ear!)
  if (frame < CUTS.S3_START) {
    const onPhone = frame >= CUTS.S2_PHONE;
    const phoneLerp = clamp((frame - CUTS.S2_PHONE) / 14, 0, 1);
    const heroTurn = onPhone ? 0.22 * (1 - phoneLerp) : 0.78;
    const handR: V3 = onPhone
      ? [-0.45 - 0.09 * phoneLerp, 1.65 + phoneLerp * 1.01, 0.22]
      : [-0.45, 1.52 + Math.sin(frame * 0.2) * 0.1, 0.42];
    const heroPose = baseStance(
      heroTurn,
      lipFace(FACE_PRESETS.neutral, frame, frame < CUTS.S2_PHONE + 40, 17),
      handR,
      [0.44, 1.32 + breath, 0.18],
      { turn: onPhone ? -0.08 : 0.18, tilt: onPhone ? -0.06 : 0 }
    );
    const mgrPose = baseStance(
      -0.88,
      { ...FACE_PRESETS.neutral, blink: periodicBlink(frame, 115, 41) },
      [-0.38, 1.35 + breath, 0.22],
      [0.44, 1.56 + nod * 0.4, 0.34],
      { tilt: nod * 0.35 }
    );
    return [
      { id: "hero", cast: HERO_CAST, at: AT.HERO_CABIN, pose: heroPose, phoneHand: onPhone ? "R" : undefined },
      { id: "manager", cast: MANAGER_CAST, at: AT.MANAGER_DOOR, pose: mgrPose },
    ];
  }

  // Scene 3 (330-510): Split-Screen Phone Call (phones cleanly at EAR height!)
  if (frame < CUTS.S4_START) {
    const heroSpeaking = frame < 415;
    const heroPose = baseStance(
      0.06,
      lipFace(FACE_PRESETS.worried, frame, heroSpeaking, 23),
      EAR_HAND_R,
      [0.54, 1.65 + Math.sin(frame * 0.16) * 0.1, 0.36],
      { tilt: 0.06 }
    );
    const shrug = Math.sin(frame * 0.18) * 0.12;
    const friendPose = baseStance(
      -0.08,
      lipFace(FACE_PRESETS.neutral, frame, !heroSpeaking, 37),
      EAR_HAND_R,
      [0.64, 1.72 + shrug, 0.24],
      { tilt: -0.08 }
    );
    return [
      { id: "hero", cast: HERO_CAST, at: AT.HERO_WORKSHOP, pose: heroPose, phoneHand: "R" },
      { id: "friend", cast: FRIEND_CASUAL, at: AT.FRIEND_YARD, pose: friendPose, phoneHand: "R" },
    ];
  }

  // Scene 4 (510-780): Friend close-up confident "PAKKA WADA" (510-675) -> Hero relieved smile (675-780)
  if (frame < CUTS.S5_START) {
    if (frame < CUTS.S4_HERO_CUT) {
      const nodConf = Math.sin((frame - CUTS.S4_START) * 0.22) * 0.1;
      const friendPose = baseStance(
        0.0,
        lipFace(FACE_PRESETS.grin, frame, frame > 580, 19),
        EAR_HAND_R,
        [0.52, 1.88 + Math.sin(frame * 0.2) * 0.06, 0.48],
        { tilt: 0.05, dy: nodConf * 0.2 }
      );
      return [{ id: "friend", cast: FRIEND_CASUAL, at: AT.FRIEND_YARD, pose: friendPose, phoneHand: "R" }];
    }
    const heroPose = baseStance(
      0.0,
      lipFace(FACE_PRESETS.smile, frame, false, 7),
      EAR_HAND_R,
      [0.44, 1.38 + breath, 0.2],
      { tilt: -0.06, dy: nod * 0.15 }
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_WORKSHOP, pose: heroPose, phoneHand: "R" }];
  }

  // Scene 5 (780-990): Exterior Night Yard by BIG BULL e-rickshaw — Hero thinking (hand on chin)
  if (frame < CUTS.S6_START) {
    const heroPose = baseStance(
      -0.18,
      lipFace(FACE_PRESETS.thoughtful, frame, true, 29),
      [-0.18, 2.18 + breath * 0.5, 0.3],
      [0.44, 1.32, 0.16],
      { tilt: 0.12, turn: -0.15 }
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_YARD, pose: heroPose }];
  }

  // Scene 6 (990-1260): Outside Office Cabin door — reaches high toward cabin door handle, then worried hand to chin
  if (frame < CUTS.S7_START) {
    const reach = clamp((frame - CUTS.S6_START) / 40, 0, 1);
    const frozen = frame >= CUTS.S6_FREEZE;
    const reachHand: V3 = [
      local([0, 0, 0], -0.82, -0.14, 1.92, 0.54 * reach)[0],
      1.92,
      local([0, 0, 0], -0.82, -0.14, 1.92, 0.54 * reach)[2],
    ];
    const chinWorryHand: V3 = [-0.18, 2.26 + breath * 0.4, 0.36];
    const heroPose = baseStance(
      frozen ? -0.35 : -0.82,
      lipFace(frozen ? FACE_PRESETS.worried : FACE_PRESETS.thoughtful, frame, frozen, 31),
      frozen ? chinWorryHand : reachHand,
      [0.42, 1.42 + breath, 0.22],
      { turn: frozen ? 0.28 : 0.0, tilt: frozen ? 0.1 : 0 }
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_CABIN, pose: heroPose }];
  }

  // Scene 7 (1260-1530): Split-Screen (Left: Shocked Hero on phone, Right: Friend smiling at other workshop holding tools)
  if (frame < CUTS.S8_START) {
    const heroSpeak = frame < 1345 || (frame >= 1410 && frame < 1455);
    const heroPose = baseStance(
      0.12,
      lipFace(FACE_PRESETS.shocked, frame, heroSpeak, 13),
      EAR_HAND_R,
      [0.54, 1.66, 0.34],
      { tilt: 0.08 }
    );
    const swing = Math.sin(frame * 0.22) * 0.12;
    const friendPose = baseStance(
      -0.06,
      lipFace(FACE_PRESETS.grin, frame, !heroSpeak, 43),
      [-0.54, 1.68 + swing, 0.44], // hammer tool in handR
      EAR_HAND_L, // phone raised cleanly to left ear
      { tilt: -0.06 }
    );
    return [
      { id: "hero", cast: HERO_CAST, at: AT.HERO_CABIN, pose: heroPose, phoneHand: "R" },
      { id: "friend", cast: FRIEND_CASUAL, at: AT.FRIEND_SITE, pose: friendPose, phoneHand: "L", toolHand: "R" },
    ];
  }

  // Scene 8 (1530-1830): Angry Hero on workshop floor + zoom out showing glowing Office Cabin behind him
  if (frame < CUTS.S9_START) {
    const gesture = Math.sin(frame * 0.28) * 0.14;
    const heroPose = baseStance(
      0.08,
      lipFace(FACE_PRESETS.angry, frame, true, 19),
      [-0.58, 1.68 + gesture, 0.38],
      [0.58, 1.68 - gesture, 0.38],
      { tilt: -0.06 },
      [0, 0.06]
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_WORKSHOP, pose: heroPose }];
  }

  // Scene 9 (1830-2040): Hero steps forward, faces viewer firmly & points/gestures
  if (frame < CUTS.S10_START) {
    const pointBob = Math.sin(frame * 0.24) * 0.08;
    const heroPose = baseStance(
      0.0,
      lipFace(FACE_PRESETS.neutral, frame, true, 7),
      [-0.42, 1.72 + pointBob, 0.68],
      [0.48, 1.44 + breath, 0.26],
      { tilt: 0 }
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_FRONT, pose: heroPose }];
  }

  // Scene 10 (2040-2340): Centered Hero smiles & gestures warmly to viewer
  const wave = Math.sin(frame * 0.16) * 0.14;
  const heroPose = baseStance(
    0.0,
    lipFace(FACE_PRESETS.smile, frame, true, 23),
    [-0.56, 1.78 + wave, 0.42],
    [0.56, 1.62 - wave * 0.5, 0.36],
    { tilt: -0.04 }
  );
  return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_FRONT, pose: heroPose }];
}
