/**
 * 2.5D Character IK Walking Stride & Articulated Hand Pose Rig
 * Integrated from denerFernandes/animeStudio (pose3d.ts, pose.ts, actorPose.ts)
 * into cartoon-3d-short's Canvas2D / Three.js 2.5D character pipeline.
 *
 * Features:
 * - Soft Two-Bone IK (SOFT_IK = 0.012 exponential easing near full reach — zero knee-snap pops)
 * - 2.5D Side-Plane Leg Stride + Yaw Projection (front / 3/4 / profile foreshortening + hipDy bob compensation)
 * - Natural Heel-Strike -> Flat-Stance -> Toe-Push ankle pitch
 * - Two-Bone Arm IK with Elbow Pole + Face/Torso Keep-Out Clearance (`faceFree` override for phoneEar/eat)
 * - Articulated Hand Pose Renderer (`open`, `grip`, `point`, `fist`, `openPalm`, `wave`, `hold`)
 */
export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export type HandPose = "open" | "grip" | "point" | "fist" | "openPalm" | "wave" | "hold";

export type ArmGesturePreset =
  | "idle"
  | "walkSwing"
  | "talk"
  | "openPalm"
  | "shrug"
  | "work"
  | "holdStomach"
  | "wipeSweat"
  | "phoneEar"
  | "liftProp"
  | "showWatch"
  | "point";

const DEG = Math.PI / 180;
const SOFT_IK = 0.012; // Exponential ease over last 1.2% of limb reach (animeStudio pose3d.ts)

const clamp = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp2 = (a: Vec2, b: Vec2, t: number): Vec2 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];

/** Projects a 3D body-space point (X right, Y down, Z forward) into 2.5D picture space. */
export function viewProject3D(p: Vec3, yawDeg: number, pitchDeg = 0): Vec3 {
  const yaw = yawDeg * DEG;
  const pitch = pitchDeg * DEG;
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(pitch), sp = Math.sin(pitch);
  const X = p[0] * cy + p[2] * sy;
  const Z = -p[0] * sy + p[2] * cy;
  return [X, p[1] * cp + Z * sp, -p[1] * sp + Z * cp];
}

/**
 * Soft Two-Bone IK Solver in 2D.
 * Applies exponential reach softening over the final `SOFT_IK` fraction of `l1 + l2`
 * so knees and elbows never snap straight on full extension.
 */
export function solveSoftTwoBoneIK(
  root: Vec2,
  target: Vec2,
  l1: number,
  l2: number,
  bend: 1 | -1 = 1,
): { mid: Vec2; end: Vec2; upperAngle: number; lowerAngle: number } {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const raw = Math.hypot(dx, dy);
  const L = Math.max(1e-4, l1 + l2);
  const soft = L * SOFT_IK;
  const da = L - soft;
  const softDist = raw > da ? da + soft * (1 - Math.exp(-(raw - da) / soft)) : raw;
  const d = clamp(softDist, Math.abs(l1 - l2) + 1e-3, L - 1e-3);

  const base = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1);
  const a1 = base - bend * Math.acos(cosA);

  const mid: Vec2 = [root[0] + Math.cos(a1) * l1, root[1] + Math.sin(a1) * l1];
  const a2 = Math.atan2(Math.sin(base) * d - (mid[1] - root[1]), Math.cos(base) * d - (mid[0] - root[0]));
  const end: Vec2 = [mid[0] + Math.cos(a2) * l2, mid[1] + Math.sin(a2) * l2];

  return { mid, end, upperAngle: a1, lowerAngle: a2 };
}

export interface WalkStrideOpts {
  phase: number;          // Normalized gait cycle 0..1
  hipY: number;           // Base standing hip Y in canvas space
  ankleY: number;         // Grounded ankle Y (sole - bootOffset)
  hipX?: number;          // Center hip X (default 300)
  stanceWidth?: number;   // Lateral hip offset in front/3-4 view
  strideLen?: number;     // Forward-backward step travel in 3D side plane
  liftHeight?: number;    // Swing foot peak lift
  viewYawDeg?: number;    // 0 = front, 35 = 3/4 view, 90 = profile
  thighLen?: number;
  shinLen?: number;
  hipBobAmp?: number;     // Double-frequency vertical hip bounce
}

export interface SolvedLeg25D {
  side: -1 | 1;
  hip: Vec2;
  knee: Vec2;
  ankle: Vec2;
  footPitchRad: number;   // Natural heel-strike / toe-push pitch
  depth: number;          // View-space depth for near/far draw order
  stance: boolean;
}

/**
 * 2.5D Side-Plane Walking Stride Solver (adapted from animeStudio `applyRig3d` sideIk):
 * - Computes foot arc in 3D side plane (Z forward, Y down) with planted stance phase (0..0.5)
 *   and swing lift arc (0.5..1.0).
 * - Compensates hip vertical bob (`hipDy`) so planted feet remain locked to `ankleY` (y=0).
 * - Projects hip, target, and Soft-IK knee into 2.5D screen space at `viewYawDeg`.
 */
export function solveWalkStride25D(opts: WalkStrideOpts): {
  hipCenterY: number;
  bodyLeanDeg: number;
  legs: [SolvedLeg25D, SolvedLeg25D];
} {
  const {
    phase,
    hipY,
    ankleY,
    hipX = 300,
    stanceWidth = 15,
    strideLen = 115,
    liftHeight = 42,
    viewYawDeg = 22,
    hipBobAmp = 9,
  } = opts;

  const legSpan = Math.max(20, ankleY - hipY);
  const l1 = opts.thighLen ?? legSpan * 0.52;
  const l2 = opts.shinLen ?? legSpan * 0.52;

  // Double-frequency hip bob (lowest at double support, highest at passing pose)
  const twoPi = Math.PI * 2;
  const hipDy = -hipBobAmp * Math.cos(2 * twoPi * phase);
  const hipCenterY = hipY + hipDy;
  const bodyLeanDeg = (viewYawDeg > 45 ? 4.5 : 1.8) + 1.5 * Math.cos(2 * twoPi * phase);

  const solveOne = (side: -1 | 1, phOffset: number): SolvedLeg25D => {
    const c = (((phase + phOffset) % 1) + 1) % 1;
    let zFoot = 0;
    let yLift = 0;
    let footPitchRad = 0;
    let stance = true;

    if (c < 0.5) {
      // Stance phase: foot stays planted on ground while body moves forward over it
      const s = c / 0.5;
      zFoot = strideLen * 0.5 - strideLen * s;
      yLift = 0;
      stance = true;
      // Heel strike settle (0..0.15) -> flat -> toe push-off (0.85..1.0)
      if (s < 0.15) footPitchRad = -0.18 * (1 - s / 0.15);
      else if (s > 0.85) footPitchRad = 0.24 * ((s - 0.85) / 0.15);
    } else {
      // Swing phase: smooth sinusoidal lift & forward swing
      const s = (c - 0.5) / 0.5;
      zFoot = -strideLen * 0.5 + strideLen * s - (strideLen / Math.PI) * Math.sin(twoPi * s);
      yLift = liftHeight * Math.sin(Math.PI * s);
      stance = false;
      footPitchRad = 0.34 * Math.sin(Math.PI * s) * (1 - 1.45 * s);
    }

    // Solve Soft-IK in 3D side plane (y down from hipCenterY, z forward)
    const sideTarget: Vec2 = [zFoot, (ankleY - yLift) - hipCenterY];
    const sideSolved = solveSoftTwoBoneIK([0, 0], sideTarget, l1, l2, 1);

    // Project 3D hip, knee, ankle into 2.5D view space
    const latX = side * stanceWidth;
    const pHip = viewProject3D([latX, 0, 0], viewYawDeg);
    const pKnee = viewProject3D([latX, sideSolved.mid[1], sideSolved.mid[0]], viewYawDeg);
    const pAnkle = viewProject3D([latX, sideSolved.end[1], sideSolved.end[0]], viewYawDeg);

    return {
      side,
      hip: [hipX + pHip[0], hipCenterY + pHip[1]],
      knee: [hipX + pKnee[0], hipCenterY + pKnee[1]],
      ankle: [hipX + pAnkle[0], hipCenterY + pAnkle[1]],
      footPitchRad: footPitchRad * Math.sin(Math.max(0.25, Math.abs(viewYawDeg) * DEG)),
      depth: (pKnee[2] + pAnkle[2]) * 0.5,
      stance,
    };
  };

  const legL = solveOne(-1, 0);
  const legR = solveOne(1, 0.5);
  return { hipCenterY, bodyLeanDeg, legs: [legL, legR] };
}

export interface ArmPoseInput {
  shoulder: Vec2;
  side: -1 | 1;
  upperLen: number;
  lowerLen: number;
  gesture: ArmGesturePreset;
  gesturePhase?: number;
  walkPhase?: number;
  headCenter?: Vec2;
  headRadius?: number;
  faceFree?: boolean; // True when hand intentionally touches face/ear (phoneEar, wipeSweat, eat)
  customTarget?: Vec2;
  wristHang?: number; // 0..1 gravity hang for relaxed wrists
}

export interface SolvedArm25D {
  shoulder: Vec2;
  elbow: Vec2;
  hand: Vec2;
  handAngleRad: number;
  handPose: HandPose;
  inFront: boolean;
}

/**
 * Computes natural 2.5D arm IK + face clearance + hand pose preset.
 */
export function solveArmPose25D(opts: ArmPoseInput): SolvedArm25D {
  const {
    shoulder,
    side,
    upperLen,
    lowerLen,
    gesture,
    gesturePhase = 0,
    walkPhase = 0,
    headCenter,
    headRadius = 115,
    faceFree = false,
    customTarget,
    wristHang = 0.25,
  } = opts;

  const twoPi = Math.PI * 2;
  const reach = upperLen + lowerLen;
  let target: Vec2 = [shoulder[0] + side * reach * 0.16, shoulder[1] + reach * 0.90];
  let bend: 1 | -1 = side > 0 ? 1 : -1;
  let handPose: HandPose = "open";
  let inFront = true;
  let allowFace = faceFree;

  switch (gesture) {
    case "walkSwing": {
      const sw = Math.sin(twoPi * (walkPhase + (side > 0 ? 0.5 : 0)));
      target = [shoulder[0] + side * reach * 0.18 + sw * reach * 0.24, shoulder[1] + reach * (0.88 - Math.abs(sw) * 0.10)];
      handPose = "open";
      inFront = sw > -0.15;
      break;
    }
    case "talk": {
      const s = Math.sin(twoPi * gesturePhase + (side > 0 ? 0.8 : 0));
      target = [shoulder[0] + side * reach * (0.36 + 0.10 * s), shoulder[1] + reach * (0.35 - 0.14 * s)];
      handPose = "openPalm";
      break;
    }
    case "openPalm":
    case "shrug": {
      const bob = Math.sin(twoPi * gesturePhase) * reach * 0.05;
      target = [shoulder[0] + side * reach * 0.62, shoulder[1] + reach * 0.16 + bob * side];
      handPose = "openPalm";
      break;
    }
    case "work": {
      const k = 0.5 + 0.5 * Math.sin(twoPi * gesturePhase + (side > 0 ? 0 : Math.PI));
      target = [shoulder[0] + side * reach * (0.34 + 0.18 * k), shoulder[1] + reach * (0.28 + 0.18 * (1 - k))];
      handPose = side > 0 ? "grip" : "hold";
      break;
    }
    case "holdStomach": {
      if (side > 0) {
        const k = Math.sin(twoPi * gesturePhase) * 6;
        target = [shoulder[0] - reach * 0.42, shoulder[1] + reach * 0.52 + k];
        handPose = "open";
      } else {
        target = [shoulder[0] - reach * 0.16, shoulder[1] + reach * 0.90];
        inFront = false;
      }
      break;
    }
    case "wipeSweat": {
      if (side > 0 && headCenter) {
        allowFace = true;
        target = [headCenter[0] + headRadius * 0.48, headCenter[1] - headRadius * 0.35];
        handPose = "openPalm";
      } else {
        target = [shoulder[0] + side * reach * 0.16, shoulder[1] + reach * 0.90];
        inFront = false;
      }
      break;
    }
    case "phoneEar": {
      if (side > 0 && headCenter) {
        allowFace = true;
        target = [headCenter[0] + headRadius * 1.08, headCenter[1] + headRadius * 0.04];
        bend = -1; // Bend elbow outward to the right so forearm & hand read clearly beside ear
        handPose = "openPalm";
      } else {
        target = [shoulder[0] + side * reach * 0.16, shoulder[1] + reach * 0.90];
        inFront = false;
      }
      break;
    }
    case "liftProp": {
      const bob = Math.sin(twoPi * gesturePhase) * 8;
      target = [shoulder[0] + side * reach * 0.25, shoulder[1] + reach * 0.54 + bob];
      handPose = "hold";
      break;
    }
    case "showWatch": {
      if (side < 0) {
        target = [shoulder[0] + reach * 0.30, shoulder[1] + reach * 0.14];
        handPose = "fist";
      } else {
        target = [shoulder[0] + reach * 0.72, shoulder[1] - reach * 0.08];
        handPose = "point";
      }
      break;
    }
    case "point": {
      if (side > 0) {
        target = [shoulder[0] + reach * 0.84, shoulder[1] - reach * 0.06];
        handPose = "point";
      } else {
        target = [shoulder[0] + side * reach * 0.14, shoulder[1] + reach * 0.90];
        inFront = false;
      }
      break;
    }
    default:
      inFront = false;
      break;
  }

  if (customTarget) target = customTarget;

  // Picture-space face clearance (animeStudio `FACE_CLEARANCE`): push non-face hand out of head ellipse
  if (!allowFace && headCenter) {
    const dx = target[0] - headCenter[0];
    const dy = target[1] - headCenter[1];
    const radLim = headRadius * 1.12;
    const distH = Math.hypot(dx, dy);
    if (distH < radLim) {
      const nx = distH > 1e-4 ? dx / distH : side;
      const ny = distH > 1e-4 ? dy / distH : 0.2;
      target = [headCenter[0] + nx * radLim, headCenter[1] + ny * radLim];
    }
  }

  const solved = solveSoftTwoBoneIK(shoulder, target, upperLen, lowerLen, bend);
  // Gravity wrist hang: blends forearm angle toward straight down (+PI/2) by `wristHang`
  const downDiff = Math.atan2(Math.sin(Math.PI / 2 - solved.lowerAngle), Math.cos(Math.PI / 2 - solved.lowerAngle));
  const handAngleRad = solved.lowerAngle + downDiff * clamp(wristHang, 0, 1) * 0.45;

  return {
    shoulder,
    elbow: solved.mid,
    hand: solved.end,
    handAngleRad,
    handPose,
    inFront,
  };
}

/**
 * Draws an articulated 2.5D hand pose on Canvas2D at `hand` oriented by `angleRad`.
 */
export function drawHandPose2D(
  g: CanvasRenderingContext2D,
  hand: Vec2,
  angleRad: number,
  pose: HandPose,
  u: number,
  skin = "#e6b084",
  ink = "#0b0a0c",
): void {
  g.save();
  g.translate(hand[0], hand[1]);
  g.rotate(angleRad);
  g.fillStyle = skin;
  g.strokeStyle = ink;
  g.lineWidth = 2.6 * u;
  g.lineJoin = "round";
  g.lineCap = "round";

  if (pose === "point") {
    // Palm + extended index finger
    g.beginPath();
    g.ellipse(0, 0, 6.2 * u, 5.4 * u, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
    g.beginPath();
    g.roundRect(3 * u, -2.6 * u, 10.5 * u, 4.4 * u, 2.2 * u);
    g.fill(); g.stroke();
  } else if (pose === "openPalm" || pose === "wave") {
    // Open expressive palm with thumb + splayed fingers
    g.beginPath();
    g.ellipse(0, 0, 6.6 * u, 6.0 * u, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
    for (const [fx, fy, len] of [[5 * u, -4 * u, 7.2 * u], [6.5 * u, 0, 8.2 * u], [5 * u, 4 * u, 6.8 * u], [-1 * u, -6 * u, 6.2 * u]] as const) {
      g.beginPath();
      g.roundRect(fx, fy - 1.5 * u, len, 3.0 * u, 1.5 * u);
      g.fill(); g.stroke();
    }
  } else if (pose === "grip" || pose === "fist" || pose === "hold") {
    g.beginPath();
    g.roundRect(-5.8 * u, -5.8 * u, 12.2 * u, 11.6 * u, 4.5 * u);
    g.fill(); g.stroke();
    g.beginPath();
    g.moveTo(0, -2.5 * u); g.lineTo(5 * u, -2.5 * u);
    g.moveTo(0, 2.5 * u); g.lineTo(5 * u, 2.5 * u);
    g.stroke();
  } else {
    g.beginPath();
    g.ellipse(0, 0, 6.8 * u, 6.4 * u, 0, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }

  g.restore();
}
