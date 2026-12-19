// Scene-by-scene character acting & poses for Day14ViewsShort (1440 frames @ 30fps)
import { local, type Face, type Pose3, type V3 } from "../../kit/character/skeleton";
import { FACE_PRESETS, HERO_CAST, periodicBlink, talk, type CastDef } from "./cast";
import { AT, CUTS } from "./timeline";
import { VO_RMS } from "./voRms";

export interface CharacterActor {
  id: "hero";
  cast: CastDef;
  at: readonly [number, number, number];
  pose: Pose3;
  phoneHand?: "R" | "L";
  toolHand?: "L";
  phoneGlow?: boolean;
  sweatVisible?: boolean;
  /** World-space target for phone cyan light when phoneHand is set */
  refreshPull?: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function baseStance(
  turn: number,
  face: Face,
  handR: V3,
  handL: V3,
  head?: Pose3["head"],
  lean?: [number, number],
  hipsY = 1.21
): Pose3 {
  const footR = { p: local([0, 0.034, 0], turn, 0.28, 0, 0), heading: turn - 0.18 };
  const footL = { p: local([0, 0.034, 0], turn, -0.28, 0, 0.04), heading: turn + 0.18 };
  return {
    hips: [0, hipsY, 0],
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

function lipFace(base: Face, frame: number, isSpeaking: boolean, blinkOverride?: number): Face {
  const blink = blinkOverride !== undefined ? blinkOverride : periodicBlink(frame, 105, 13);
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

  // 1. [0-240f] Hook (Set A: Studio Stage) — faces camera, warm smile, right hand waving
  if (frame < CUTS.S2_START) {
    const wave = Math.sin(frame * 0.24) * 0.22;
    const isZoom = frame >= CUTS.S1_ZOOM;
    const pose = baseStance(
      0,
      lipFace(isZoom ? FACE_PRESETS.grin : FACE_PRESETS.smile, frame, true),
      [-0.68 + wave * 0.45, 2.38 + Math.abs(wave) * 0.25, 0.42],
      [0.52, 1.44 + breath, 0.28],
      { tilt: Math.sin(frame * 0.12) * 0.05, dy: breath }
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_STUDIO, pose }];
  }

  // 2. [240-480f] Milestone Flex (Set A: Studio Stage)
  if (frame < CUTS.S3_START) {
    // 2a (240-365): holds phone in left hand, points with right hand
    if (frame < CUTS.S2_JUMP) {
      const pt = Math.sin((frame - CUTS.S2_START) * 0.2) * 0.08;
      const pose = baseStance(
        0.12,
        lipFace(FACE_PRESETS.grin, frame, true),
        [-0.45, 1.84 + pt, 0.65],
        [0.48, 1.92, 0.56],
        { turn: -0.08, tilt: 0.04 }
      );
      return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_STUDIO, pose, phoneHand: "L", phoneGlow: true }];
    }
    // 2b (365-480): joyful jump with both arms raised (y + 0.35m)
    const jdt = frame - CUTS.S2_JUMP;
    const jumpPhase = clamp(jdt / 36, 0, 1);
    const jumpArc = Math.sin(Math.PI * jumpPhase);
    const jumpY = jumpArc * 0.35;
    const cheerWave = Math.sin(jdt * 0.3) * 0.12;
    const pose = baseStance(
      0.06,
      lipFace(FACE_PRESETS.grin, frame, true),
      [-0.64, 2.75 + cheerWave, 0.36],
      [0.64, 2.75 - cheerWave, 0.36],
      { tilt: -0.06, dy: 0.03 }
    );
    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1] + jumpY, AT.HERO_STUDIO[2]],
        pose,
        phoneHand: "L",
        phoneGlow: true,
      },
    ];
  }

  // 3. [480-780f] Raat 1 Baje (480-690) & Subah 7 Baje (690-780) — Set B: Bedroom
  if (frame < CUTS.S4_START) {
    const isMorning = frame >= CUTS.S3_MORNING;
    // Blink shut then snap wide open in night phase
    let blinkVal: number | undefined = undefined;
    if (!isMorning) {
      if (frame < 504) blinkVal = 1.0; // eyes shut asleep briefly
      else if (frame < 512) blinkVal = 1 - smooth((frame - 504) / 8); // snap wide open!
      else if (frame >= 570 && frame < 578) blinkVal = 1.0; // drowsy blink
    } else if (frame < 706) {
      blinkVal = frame < 698 ? 1.0 : 1 - smooth((frame - 698) / 8); // wake up blink
    }

    // 3x refresh gesture at night (520..560, 580..620, 635..675) & morning (718..775)
    let refreshPulse = 0;
    if (!isMorning) {
      for (const rs of [522, 582, 638]) {
        const dt = frame - rs;
        if (dt >= 0 && dt < 30) refreshPulse = Math.sin((dt / 30) * Math.PI);
      }
    } else {
      const mdt = frame - 718;
      if (mdt >= 0) refreshPulse = Math.max(0, Math.sin(mdt * 0.22));
    }

    const facePreset = !isMorning
      ? frame >= 510 && frame < 530
        ? FACE_PRESETS.shocked
        : FACE_PRESETS.focused
      : FACE_PRESETS.nervous;

    const handR: V3 = [-0.28, 2.02 + refreshPulse * 0.14, 0.62];
    const handL: V3 = [-0.14, 2.04 - refreshPulse * 0.18, 0.56]; // left thumb/hand pulls down to refresh
    const pose = baseStance(
      0.24,
      lipFace(facePreset, frame, true, blinkVal),
      handR,
      handL,
      { tilt: isMorning ? -0.04 : 0.08, turn: -0.06 },
      [0, -0.06],
      1.08
    );

    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: AT.HERO_BEDROOM,
        pose,
        phoneHand: "R",
        phoneGlow: !isMorning,
        refreshPull: refreshPulse,
      },
    ];
  }

  // 4. [780-990f] Karkhana 10:00 AM (Set C: Sofa Factory)
  // Left hand presses/hammers cushion onto sofa frame; right hand sneaks phone up & refreshes with nervous glance
  if (frame < CUTS.S5_START) {
    const dt = frame - CUTS.S4_START;
    const hammerSwing = Math.sin(dt * 0.34) * 0.24;
    const sneakCycle = (dt % 65) / 65;
    const sneakUp = Math.sin(Math.PI * clamp(sneakCycle * 1.15, 0, 1));
    const refreshSwipe = sneakUp > 0.7 ? Math.sin(dt * 0.45) * 0.08 : 0;

    // Nervous sideways glance between sofa (left) & phone (right)
    const glanceTurn = sneakUp > 0.4 ? -0.28 : 0.22;

    const pose = baseStance(
      -0.25,
      lipFace(sneakUp > 0.5 ? FACE_PRESETS.nervous : FACE_PRESETS.focused, frame, true),
      [-0.42 + sneakUp * 0.12, 1.56 + sneakUp * 0.56 + refreshSwipe, 0.44 + sneakUp * 0.18],
      [0.52, 1.58 + hammerSwing, 0.62],
      { turn: glanceTurn, tilt: sneakUp > 0.4 ? 0.06 : -0.04 }
    );

    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: AT.HERO_KARKHANA,
        pose,
        phoneHand: "R",
        toolHand: "L",
        phoneGlow: sneakUp > 0.3,
        refreshPull: sneakUp,
      },
    ];
  }

  // 5. [990-1170f] Punchline 3:00 PM -> 7:00 PM (Set C: Sofa Factory)
  if (frame < CUTS.S6_START) {
    // 5a (990-1065): Places final cushion onto sofa
    if (frame < CUTS.S5_TIRED) {
      const u = smooth((frame - CUTS.S5_START) / 65);
      const pressY = 1.68 - u * 0.36;
      const pose = baseStance(
        -0.32,
        lipFace(FACE_PRESETS.focused, frame, true),
        [-0.36, pressY, 0.68],
        [0.44, pressY, 0.68],
        { tilt: 0.12 },
        [0, 0.1]
      );
      return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_KARKHANA, pose }];
    }

    // 5b (1065-1170): Slumps shoulders tiredly & wipes sweat from forehead with right forearm
    const tdt = frame - CUTS.S5_TIRED;
    const wipeU = Math.sin(clamp(tdt / 45, 0, 1) * Math.PI);
    const wipeX = -0.35 + wipeU * 0.45;
    const pose = baseStance(
      -0.18,
      lipFace(FACE_PRESETS.tired, frame, true),
      [wipeX, 2.52 + wipeU * 0.14, 0.46],
      [0.48, 1.18 + breath, 0.16],
      { tilt: 0.16, dy: -0.04 },
      [0, 0.18],
      1.14
    );
    return [{ id: "hero", cast: HERO_CAST, at: AT.HERO_KARKHANA, pose, sweatVisible: true }];
  }

  // 6. [1170-1440f] CTA Ending (Set A: Studio Stage)
  // Steps forward smiling, points forward for "abhi follow kar lo", then gestures sideways for "share karo"
  const cdt = frame - CUTS.S6_START;
  const stepU = smooth(cdt / 45);
  const stepZ = -0.15 + stepU * 0.5;
  const isShare = frame >= CUTS.S6_SHARE;
  const isFollow = frame >= CUTS.S6_FOLLOW && !isShare;

  const ptBob = Math.sin(frame * 0.22) * 0.08;
  const handR: V3 = isShare
    ? [-0.72 + ptBob * 0.5, 1.92, 0.35] // open sideways gesture for SHARE
    : isFollow
      ? [-0.36, 1.88 + ptBob, 0.78] // pointing forward for FOLLOW
      : [-0.54, 1.72 + ptBob, 0.42];
  const handL: V3 = isShare
    ? [0.68 - ptBob * 0.5, 1.88, 0.38]
    : [0.5, 1.48 + breath, 0.26];

  const pose = baseStance(
    0,
    lipFace(FACE_PRESETS.smile, frame, true),
    handR,
    handL,
    { tilt: isShare ? -0.05 : 0.03, dy: breath }
  );

  return [
    {
      id: "hero",
      cast: HERO_CAST,
      at: [AT.HERO_CTA[0], AT.HERO_CTA[1], stepZ],
      pose,
    },
  ];
}
