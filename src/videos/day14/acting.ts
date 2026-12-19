// Scene-by-scene full-body character acting, locomotion, squash-stretch & RMS-synced gestures for Day14ViewsShort
import { local, type Face, type Foot, type Pose3, type V3 } from "../../kit/character/skeleton";
import { mix, stepWalk } from "../../kit/character/motion";
import { FACE_PRESETS, HERO_CAST, periodicBlink, talk, type CastDef } from "./cast";
import { AT, CUTS } from "./timeline";
import { VO_RMS } from "./voRms";

export interface CharacterActor {
  id: "hero";
  cast: CastDef;
  at: readonly [number, number, number];
  pose: Pose3;
  phoneHand?: "R" | "L";
  phoneMode?: "camera" | "view" | "sneak";
  toolHand?: "L";
  toolSwing?: number;
  cushionHeld?: boolean;
  phoneGlow?: boolean;
  sweatVisible?: boolean;
  squash?: [number, number, number];
  refreshPull?: number;
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function getRms(frame: number): number {
  const i = clamp(Math.round(frame), 0, VO_RMS.length - 1);
  const i0 = Math.max(0, i - 1);
  const i1 = Math.min(VO_RMS.length - 1, i + 1);
  return (VO_RMS[i0] + VO_RMS[i] * 2 + VO_RMS[i1]) * 0.25;
}

function stepStance(
  turn: number,
  face: Face,
  handR: V3,
  handL: V3,
  opts: {
    hipsY?: number;
    shiftX?: number;
    shiftZ?: number;
    stepPhase?: number; // continuous phase for alternating foot lifts
    stepAmp?: number;
    lean?: [number, number];
    bend?: [number, number];
    head?: Pose3["head"];
  } = {}
): Pose3 {
  const hipsY = opts.hipsY ?? 1.21;
  const shiftX = opts.shiftX ?? 0;
  const shiftZ = opts.shiftZ ?? 0;
  const phase = opts.stepPhase ?? 0;
  const amp = opts.stepAmp ?? 0;

  // Alternating foot lift & stride when amp > 0
  const s = Math.sin(phase);
  const liftR = amp > 0 && s > 0 ? Math.sin(s * Math.PI) * amp : 0;
  const liftL = amp > 0 && s < 0 ? Math.sin(-s * Math.PI) * amp : 0;
  const strideR = s * amp * 0.65;
  const strideL = -s * amp * 0.65;

  const footR: Foot = {
    p: local([0, 0.034 + liftR, 0], turn, 0.28 + shiftX * 0.15, 0, strideR),
    heading: turn - 0.18 + s * 0.08,
    toe: liftR * 1.4,
  };
  const footL: Foot = {
    p: local([0, 0.034 + liftL, 0], turn, -0.28 + shiftX * 0.15, 0, 0.04 + strideL),
    heading: turn + 0.18 + s * 0.08,
    toe: liftL * 1.4,
  };

  return {
    hips: [shiftX, hipsY - (liftR + liftL) * 0.18, shiftZ],
    turn,
    lean: opts.lean,
    bend: opts.bend,
    head: opts.head,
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
  const rms = getRms(frame);
  const breath = Math.sin(frame * 0.1) * 0.03;
  const talkBob = rms * 0.055;
  const headTalkTilt = Math.sin(frame * 0.21) * (0.04 + rms * 0.09);

  // =========================================================
  // 1. [0-240f] Hook (Set A: Studio Stage)
  // =========================================================
  if (frame < CUTS.S2_START) {
    // Shot 1A (0-90f): Centered intro — holds glowing phone to side without blocking face, steps forward waving & grinning
    if (frame < 90) {
      const pullReveal = smooth((frame - 20) / 40);
      const walkProg = smooth((frame - 16) / 55);
      const stepZ = mix(-0.18, 0.12, walkProg);
      const wave = Math.sin(frame * 0.28) * 0.28;
      const phoneDrop = smooth((frame - 48) / 20);

      const facePreset = frame < 38 ? FACE_PRESETS.shocked : FACE_PRESETS.grin;
      const handR: V3 = [
        mix(-0.54, -0.62 + wave * 0.36, phoneDrop),
        mix(1.94, 2.36 + Math.abs(wave) * 0.22 + talkBob, phoneDrop),
        mix(0.56, 0.44, phoneDrop),
      ];
      const handL: V3 = [
        0.54 + Math.cos(frame * 0.24) * 0.14,
        1.64 + Math.sin(frame * 0.26) * 0.18 + talkBob,
        0.4 + rms * 0.16,
      ];

      const squashY = 1 + Math.sin(walkProg * Math.PI * 2) * 0.04;
      const pose = stepStance(
        mix(0.12, -0.04, pullReveal),
        lipFace(facePreset, frame, true),
        handR,
        handL,
        {
          hipsY: 1.21 + Math.abs(Math.sin(frame * 0.22)) * 0.03,
          shiftX: Math.sin(frame * 0.12) * 0.07,
          stepPhase: frame * 0.24,
          stepAmp: frame < 75 ? 0.2 : 0.08,
          lean: [Math.sin(frame * 0.14) * 0.05, 0.07 + rms * 0.09],
          head: { tilt: headTalkTilt, dy: breath + talkBob * 0.5, turn: mix(-0.06, 0.04, pullReveal) },
        }
      );

      return [
        {
          id: "hero",
          cast: HERO_CAST,
          at: [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1], stepZ],
          pose,
          phoneHand: frame < 58 ? "R" : undefined,
          phoneMode: "camera",
          phoneGlow: frame < 58,
          squash: [1 / Math.sqrt(squashY), squashY, 1 / Math.sqrt(squashY)],
        },
      ];
    }

    // Shot 1B (90-165f): Low-Angle Hero Shot — sideways step & emphatic torso lean
    if (frame < 165) {
      const dt = frame - 90;
      const sway = Math.sin(dt * 0.11);
      const gesture = Math.sin(dt * 0.28);
      const pose = stepStance(
        sway * 0.18,
        lipFace(FACE_PRESETS.grin, frame, true),
        [-0.64 + gesture * 0.22, 2.02 + Math.abs(gesture) * 0.28 + talkBob, 0.52 + rms * 0.18],
        [0.58 - gesture * 0.16, 1.72 + Math.cos(dt * 0.24) * 0.22, 0.44],
        {
          hipsY: 1.2 + Math.abs(sway) * 0.03,
          shiftX: sway * 0.16,
          stepPhase: dt * 0.18,
          stepAmp: 0.16,
          lean: [sway * 0.08, 0.08 + rms * 0.12],
          head: { tilt: headTalkTilt + sway * 0.05, dy: breath + talkBob * 0.5 },
        }
      );
      return [{ id: "hero", cast: HERO_CAST, at: [AT.HERO_STUDIO[0] + sway * 0.12, AT.HERO_STUDIO[1], 0.1], pose }];
    }

    // Shot 1C (165-240f): Medium Close-Up with S1_ZOOM — leans in emphatically pointing at camera
    const dt = frame - 165;
    const chop = Math.sin(dt * 0.34);
    const pose = stepStance(
      -0.08 + Math.sin(dt * 0.1) * 0.08,
      lipFace(FACE_PRESETS.grin, frame, true),
      [-0.46, 1.92 + chop * 0.2 + talkBob, 0.68 + rms * 0.16],
      [0.54, 1.66 - chop * 0.14, 0.48],
      {
        hipsY: 1.19 + breath * 0.5,
        shiftX: Math.sin(dt * 0.12) * 0.07,
        stepPhase: dt * 0.16,
        stepAmp: 0.1,
        lean: [0.04, 0.12 + rms * 0.12],
        head: { tilt: headTalkTilt, dy: breath + talkBob * 0.6 },
      }
    );
    return [{ id: "hero", cast: HERO_CAST, at: [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1], 0.12], pose }];
  }

  // =========================================================
  // 2. [240-480f] Milestone Flex (Set A: Studio Stage)
  // =========================================================
  if (frame < CUTS.S3_START) {
    // Shot 2A (240-320f): Front-facing milestone reveal — holds glowing phone toward camera, points with right hand
    if (frame < 320) {
      const dt = frame - 240;
      const tap = Math.sin(dt * 0.26) * 0.14;
      const weight = Math.sin(dt * 0.11) * 0.1;
      const pose = stepStance(
        0.12 + weight * 0.35,
        lipFace(FACE_PRESETS.grin, frame, true),
        [-0.44, 1.88 + tap + talkBob, 0.64],
        [0.5, 1.94 + Math.cos(dt * 0.16) * 0.05, 0.58],
        {
          hipsY: 1.2 + breath * 0.5,
          shiftX: weight,
          stepPhase: dt * 0.15,
          stepAmp: 0.12,
          lean: [weight * 0.35, 0.08 + rms * 0.08],
          head: { turn: -0.06, tilt: 0.05 + headTalkTilt * 0.6 },
        }
      );
      return [
        {
          id: "hero",
          cast: HERO_CAST,
          at: AT.HERO_STUDIO,
          pose,
          phoneHand: "L",
          phoneMode: "camera",
          phoneGlow: true,
        },
      ];
    }

    // Shot 2B (320-395f): Low-Angle Anticipation Squash (350-365) -> Jump Stretch (365-395)
    if (frame < 395) {
      if (frame < CUTS.S2_JUMP) {
        const dt = frame - 320;
        const crouchU = smooth((frame - 348) / 17);
        const hipsY = mix(1.21, 0.93, crouchU);
        const sx = mix(1.0, 1.13, crouchU);
        const sy = mix(1.0, 0.85, crouchU);
        const pose = stepStance(
          0.08,
          lipFace(FACE_PRESETS.grin, frame, true),
          [-0.52, mix(1.9, 1.45, crouchU) + Math.sin(dt * 0.24) * 0.08, 0.52],
          [0.52, mix(1.92, 1.48, crouchU), 0.52],
          {
            hipsY,
            shiftX: Math.sin(dt * 0.14) * 0.08 * (1 - crouchU),
            stepPhase: dt * 0.18,
            stepAmp: 0.14 * (1 - crouchU),
            lean: [0, crouchU * 0.24 + rms * 0.06],
            head: { tilt: headTalkTilt * 0.6, dy: -crouchU * 0.05 },
          }
        );
        return [
          {
            id: "hero",
            cast: HERO_CAST,
            at: AT.HERO_STUDIO,
            pose,
            phoneHand: "L",
            phoneMode: "camera",
            phoneGlow: true,
            squash: [sx, sy, sx],
          },
        ];
      }

      // Jump arc (365-395f)
      const jdt = frame - CUTS.S2_JUMP;
      const jumpPhase = clamp(jdt / 36, 0, 1);
      const jumpY = Math.sin(Math.PI * jumpPhase) * 0.38;
      // Stretch on launch & fall, normal at apex
      const stretch = Math.abs(Math.cos(Math.PI * jumpPhase)) * 0.13;
      const sy = 1 + stretch;
      const sx = 1 / Math.sqrt(sy);
      const cheerWave = Math.sin(jdt * 0.34) * 0.16;

      const pose = stepStance(
        0.04,
        lipFace(FACE_PRESETS.grin, frame, true),
        [-0.66, 2.74 + cheerWave, 0.36],
        [0.64, 2.76 - cheerWave, 0.38],
        {
          hipsY: 1.24,
          lean: [0, -0.06],
          head: { tilt: -0.08, dy: 0.04 },
        }
      );
      return [
        {
          id: "hero",
          cast: HERO_CAST,
          at: [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1] + jumpY, AT.HERO_STUDIO[2]],
          pose,
          phoneHand: "L",
          phoneMode: "camera",
          phoneGlow: true,
          squash: [sx, sy, sx],
        },
      ];
    }

    // Shot 2C (395-480f): Landing Squash (395-414f) + Side-Stepping Celebration Dance
    const dt = frame - 395;
    const landU = frame < 414 ? Math.sin(clamp((frame - 398) / 16, 0, 1) * Math.PI) : 0;
    const sy = 1 - landU * 0.14;
    const sx = 1 / Math.sqrt(sy);
    const groove = Math.sin(dt * 0.22);
    const pose = stepStance(
      groove * 0.2,
      lipFace(FACE_PRESETS.grin, frame, true),
      [-0.62 + groove * 0.18, 2.15 + Math.abs(groove) * 0.28 + talkBob, 0.45],
      [0.58 + groove * 0.14, 2.08 + Math.cos(dt * 0.25) * 0.22, 0.48],
      {
        hipsY: 1.21 - landU * 0.2,
        shiftX: groove * 0.16,
        stepPhase: dt * 0.24,
        stepAmp: 0.18,
        lean: [groove * 0.09, 0.06 + rms * 0.09],
        head: { tilt: groove * 0.08 + headTalkTilt * 0.6, dy: breath },
      }
    );
    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: [AT.HERO_STUDIO[0] + groove * 0.1, AT.HERO_STUDIO[1], AT.HERO_STUDIO[2]],
        pose,
        phoneHand: "L",
        phoneMode: "camera",
        phoneGlow: true,
        squash: [sx, sy, sx],
      },
    ];
  }

  // =========================================================
  // 3. [480-780f] Raat 1 Baje & Subah 7 Baje (Set B: Bedroom)
  // =========================================================
  if (frame < CUTS.S4_START) {
    const isMorning = frame >= CUTS.S3_MORNING;
    let blinkVal: number | undefined = undefined;
    if (!isMorning) {
      if (frame < 502) blinkVal = 1.0;
      else if (frame < 510) blinkVal = 1 - smooth((frame - 502) / 8);
      else if (frame >= 572 && frame < 580) blinkVal = 1.0;
    } else if (frame < 706) {
      blinkVal = frame < 698 ? 1.0 : 1 - smooth((frame - 698) / 8);
    }

    let refreshPulse = 0;
    if (!isMorning) {
      for (const rs of [522, 582, 638]) {
        const dt = frame - rs;
        if (dt >= 0 && dt < 30) refreshPulse = Math.sin((dt / 30) * Math.PI);
      }
    } else {
      const mdt = frame - 718;
      if (mdt >= 0) refreshPulse = Math.max(0, Math.sin(mdt * 0.24));
    }

    // Wake-up morning jolt squash/stretch at 690-715f
    const jolt = isMorning && frame < 712 ? Math.sin(((frame - CUTS.S3_MORNING) / 22) * Math.PI) : 0;
    const rock = Math.sin((frame - CUTS.S3_START) * (isMorning ? 0.22 : 0.1));
    const sitLean = isMorning ? 0.14 + rms * 0.08 : -0.06 + refreshPulse * 0.1;

    const facePreset = !isMorning
      ? frame >= 508 && frame < 536
        ? FACE_PRESETS.shocked
        : FACE_PRESETS.focused
      : FACE_PRESETS.nervous;

    const handR: V3 = [-0.26 + rock * 0.06, 2.02 + refreshPulse * 0.12 + jolt * 0.08, 0.62];
    const handL: V3 = [
      -0.16 + rock * 0.05,
      2.06 - refreshPulse * 0.16 + jolt * 0.08,
      0.66, // thumb/hand right on phone face
    ];

    const pose = stepStance(
      0.24 + rock * 0.09,
      lipFace(facePreset, frame, true, blinkVal),
      handR,
      handL,
      {
        hipsY: 1.08 + jolt * 0.08,
        shiftX: rock * 0.07,
        lean: [rock * 0.05, sitLean],
        head: {
          tilt: (isMorning ? -0.06 : 0.08) + headTalkTilt * 0.7,
          turn: -0.08 + rock * 0.08,
          dy: jolt * 0.06,
        },
      }
    );

    const sy = 1 + jolt * 0.09;
    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: AT.HERO_BEDROOM,
        pose,
        phoneHand: "R",
        phoneMode: "view",
        phoneGlow: !isMorning,
        refreshPull: refreshPulse,
        squash: [1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)],
      },
    ];
  }

  // =========================================================
  // 4. [780-990f] Karkhana 10:00 AM (Set C: Sofa Factory)
  // =========================================================
  if (frame < CUTS.S5_START) {
    const dt = frame - CUTS.S4_START;
    // Hammer cycle synced with SFX taps (~26 frames per strike)
    const strikePhase = dt * 0.28;
    const strikeDip = Math.max(0, -Math.sin(strikePhase));
    const hammerSwing = Math.sin(strikePhase) * 0.34;
    const sneakCycle = (dt % 65) / 65;
    const sneakUp = Math.sin(Math.PI * clamp(sneakCycle * 1.15, 0, 1));
    const refreshSwipe = sneakUp > 0.65 ? Math.sin(dt * 0.48) * 0.09 : 0;

    // Step closer to sofa & shift weight actively
    const stepCycle = dt * 0.16;
    const shiftX = Math.sin(stepCycle) * 0.14;
    const glanceTurn = sneakUp > 0.4 ? -0.32 : 0.24;
    const sy = 1 - strikeDip * 0.06;

    const pose = stepStance(
      -0.28 + Math.sin(stepCycle) * 0.12,
      lipFace(sneakUp > 0.5 ? FACE_PRESETS.nervous : FACE_PRESETS.focused, frame, true),
      [-0.4 + sneakUp * 0.14, 1.56 + sneakUp * 0.58 + refreshSwipe, 0.44 + sneakUp * 0.22],
      [0.48, 1.52 + hammerSwing, 0.68],
      {
        hipsY: 1.2 - strikeDip * 0.07,
        shiftX,
        stepPhase: stepCycle,
        stepAmp: 0.18,
        lean: [shiftX * 0.45, 0.08 + strikeDip * 0.12 + rms * 0.06],
        head: { turn: glanceTurn, tilt: (sneakUp > 0.4 ? 0.08 : -0.05) + headTalkTilt * 0.6 },
      }
    );

    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: [AT.HERO_KARKHANA[0] + shiftX * 0.35, AT.HERO_KARKHANA[1], AT.HERO_KARKHANA[2] + 0.12],
        pose,
        phoneHand: "R",
        phoneMode: "sneak",
        toolHand: "L",
        toolSwing: hammerSwing,
        phoneGlow: sneakUp > 0.3,
        refreshPull: sneakUp,
        squash: [1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)],
      },
    ];
  }

  // =========================================================
  // 5. [990-1170f] Punchline 3:00 PM -> 7:00 PM (Set C: Sofa Factory)
  // =========================================================
  if (frame < CUTS.S6_START) {
    // 5a (990-1065): Carries single foam cushion cleanly in both hands, steps beside sofa & places it at 0:35 (1050f)
    if (frame < CUTS.S5_TIRED) {
      const dt = frame - CUTS.S5_START;
      const u = smooth(dt / 60);
      const pressPulse = dt > 44 ? Math.sin(((dt - 44) / 20) * Math.PI) : 0;
      const liftY = mix(1.78, 1.44, u) - pressPulse * 0.1;
      const stepForward = smooth(dt / 44);
      const sy = 1 - pressPulse * 0.07;

      const pose = stepStance(
        -0.32,
        lipFace(FACE_PRESETS.focused, frame, true),
        [-0.3, liftY, 0.66],
        [0.3, liftY, 0.66],
        {
          hipsY: 1.19 - pressPulse * 0.07,
          shiftZ: mix(-0.18, 0.04, stepForward),
          stepPhase: stepForward * Math.PI,
          stepAmp: stepForward < 0.95 ? 0.2 : 0.04,
          lean: [0, 0.06 + u * 0.12 + pressPulse * 0.06],
          head: { tilt: 0.08 + headTalkTilt * 0.5 },
        }
      );
      return [
        {
          id: "hero",
          cast: HERO_CAST,
          at: [AT.HERO_KARKHANA[0] + mix(-0.18, 0.02, stepForward), AT.HERO_KARKHANA[1], AT.HERO_KARKHANA[2] - 0.05],
          pose,
          cushionHeld: dt < 60,
          squash: [1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)],
        },
      ];
    }

    // 5b (1065-1170): Tired step back, slumps shoulders & wipes sweat from forehead
    const tdt = frame - CUTS.S5_TIRED;
    const stepBack = smooth(tdt / 35);
    const wipeU = Math.sin(clamp(tdt / 48, 0, 1) * Math.PI);
    const wipeX = -0.34 + wipeU * 0.44;
    const sighBob = Math.sin(tdt * 0.14) * 0.03;

    const pose = stepStance(
      -0.16,
      lipFace(FACE_PRESETS.tired, frame, true),
      [wipeX, 2.5 + wipeU * 0.14, 0.46],
      [0.48, 1.18 + breath, 0.18],
      {
        hipsY: 1.12 + sighBob,
        shiftX: mix(0.05, -0.14, stepBack),
        stepPhase: stepBack * Math.PI,
        stepAmp: stepBack < 0.95 ? 0.18 : 0,
        lean: [-0.04, 0.18 + sighBob * 0.6],
        head: { tilt: 0.16 + headTalkTilt * 0.5, dy: -0.04 + sighBob },
      }
    );
    return [
      {
        id: "hero",
        cast: HERO_CAST,
        at: [AT.HERO_KARKHANA[0] - stepBack * 0.18, AT.HERO_KARKHANA[1], AT.HERO_KARKHANA[2]],
        pose,
        sweatVisible: true,
        squash: [1.04, 0.95 + sighBob * 0.3, 1.04],
      },
    ];
  }

  // =========================================================
  // 6. [1170-1440f] CTA Ending (Set A: Studio Stage)
  // =========================================================
  const cdt = frame - CUTS.S6_START;
  const isShare = frame >= CUTS.S6_SHARE;
  const isFollow = frame >= CUTS.S6_FOLLOW && !isShare;

  // Real multi-stride walk forward during 1170..1215f using kit stepWalk
  if (cdt < 44) {
    const walk = stepWalk(
      {
        f0: 0,
        origin: [0, -0.35],
        heading: 0,
        L: 0.36,
        width: 0.24,
        steps: 4,
        height: 1.21,
        drop: 0.1,
      },
      cdt
    );
    const armSwing = Math.sin(walk.phi) * 0.25 * walk.env;
    const pose: Pose3 = {
      hips: walk.hips,
      turn: 0,
      lean: [0, 0.08 + rms * 0.06],
      head: { tilt: headTalkTilt, dy: breath + talkBob * 0.4 },
      footR: walk.footR,
      footL: walk.footL,
      handR: [-0.54, 1.62 + armSwing, 0.42 + armSwing * 0.6],
      handL: [0.54, 1.62 - armSwing, 0.42 - armSwing * 0.6],
      face: lipFace(FACE_PRESETS.smile, frame, true),
    };
    return [{ id: "hero", cast: HERO_CAST, at: [AT.HERO_CTA[0], AT.HERO_CTA[1], 0], pose }];
  }

  // 1214..1440f: Energetic weight shift, emphatic point for FOLLOW, wide open gesture for SHARE
  const ptBob = Math.sin(frame * 0.24) * 0.1;
  const groove = Math.sin((cdt - 44) * 0.14);
  const beatPop = isFollow
    ? Math.sin(clamp((frame - CUTS.S6_FOLLOW) / 14, 0, 1) * Math.PI) * 0.09
    : isShare
      ? Math.sin(clamp((frame - CUTS.S6_SHARE) / 14, 0, 1) * Math.PI) * 0.09
      : 0;

  const handR: V3 = isShare
    ? [-0.74 + ptBob * 0.5, 1.98 + talkBob, 0.42]
    : isFollow
      ? [-0.34, 1.92 + ptBob + talkBob, 0.84 + rms * 0.1]
      : [-0.54, 1.78 + ptBob, 0.48];
  const handL: V3 = isShare
    ? [0.72 - ptBob * 0.5, 1.94 + talkBob, 0.42]
    : [0.52, 1.54 + breath + Math.cos(frame * 0.2) * 0.1, 0.34];

  const sy = 1 + beatPop;
  const pose = stepStance(
    groove * 0.12,
    lipFace(isShare ? FACE_PRESETS.grin : FACE_PRESETS.smile, frame, true),
    handR,
    handL,
    {
      hipsY: 1.21 + beatPop * 0.3,
      shiftX: groove * 0.12,
      stepPhase: (cdt - 44) * 0.18,
      stepAmp: 0.14,
      lean: [groove * 0.05, (isFollow ? 0.12 : 0.06) + rms * 0.08],
      head: { tilt: (isShare ? -0.06 : 0.04) + headTalkTilt, dy: breath + talkBob * 0.5 },
    }
  );

  return [
    {
      id: "hero",
      cast: HERO_CAST,
      at: [AT.HERO_CTA[0], AT.HERO_CTA[1], AT.HERO_CTA[2]],
      pose,
      squash: [1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)],
    },
  ];
}
