// GOPAL BHAR BORDER SERIES PART 1 (V2) — JOINTED 2D FLAT-VECTOR CEL/TOON CHARACTER RIG
// Every character uses 2-segment FK joints:
//   - Arms: shoulder -> elbow -> wrist -> hand
//   - Legs: hip -> knee -> ankle -> boot/chappal (Chacha Haru now has REAL legs under lungi!)
// All audit fixes baked in:
//   - Noise-gated 5-viseme RMS lip-sync (strictly closed when !speaking or rms < 0.06)
//   - Flip-safe chest badges (IND / BSF NEVER mirror backwards) & world-space lookX
//   - Distinct NEW Munna design from MASTER_ASSETS.ts CHARACTER_REGISTRY.munna
//   - Continuous walk cycles, breathing, staggered blinking, squash/bounce, smooth prop animation
import {
  CHARACTER_REGISTRY,
  PROP_REGISTRY,
  STYLE_LOCK,
  strokeForZoom,
} from "../../kit/gopal_border/MASTER_ASSETS";
import type { EmotionId } from "./timeline";

const INK = STYLE_LOCK.inkColor;
const WHITE = STYLE_LOCK.inkWhite;
const MOUTH_COL = STYLE_LOCK.mouthInner;
const TONGUE_COL = STYLE_LOCK.tongueColor;

export type CharGesture =
  | "idle"
  | "point_up"
  | "point_right"
  | "point_left"
  | "point_head"
  | "shrug"
  | "think"
  | "hush"
  | "wave"
  | "sneak"
  | "lantern_lift"
  | "place_chai"
  | "cover_head"
  | "adjust_glasses"
  | "pencil_twirl"
  | "hands_on_hips";

export type VisemeId = "closed" | "E" | "A" | "O" | "laugh";

export interface CharDrawOpts {
  x: number;
  y: number;
  scale?: number;
  zoom?: number;
  flipX?: boolean;
  frame: number;
  speaking: boolean;
  rms: number;
  emotion?: EmotionId;
  prop?: "none" | "chai" | "binoculars" | "lantern" | "pencil" | "logbook";
  gesture?: CharGesture;
  lookX?: number; // WORLD-SPACE: +1 = screen RIGHT, -1 = screen LEFT (flip-safe!)
  lookY?: number; // -1 = up, +1 = down
  headTiltDeg?: number;
  looseBoot?: boolean;
  nightRim?: boolean;
  lanternRim?: boolean;
  sweatDrop?: boolean;
  walking?: boolean;
  walkPhase?: number; // radians driven by world displacement or frame
  lanternLift?: number; // 0..1 smooth raise animation
  chaiPlace?: number; // 0..1 smooth lowering onto crate
  reachRight?: number; // 0..1 arm reach forward (e.g., opening almari)
}

function rrect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.lineTo(x + w - rr, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr);
  g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr);
  g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

function drawShadow(g: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, alpha = 0.34) {
  g.save();
  g.fillStyle = `rgba(11,10,12,${alpha})`;
  g.beginPath();
  g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

function drawSweatDrop(g: CanvasRenderingContext2D, x: number, y: number, frame: number) {
  const drop = (frame % 36) / 36;
  const dy = drop * 18;
  g.save();
  g.globalAlpha = Math.max(0, 1 - drop * 0.85);
  g.fillStyle = STYLE_LOCK.hudPalette.accentCyan;
  g.strokeStyle = INK;
  g.lineWidth = 2.6;
  g.beginPath();
  g.moveTo(x, y - 14 + dy);
  g.quadraticCurveTo(x + 11, y + 4 + dy, x, y + 10 + dy);
  g.quadraticCurveTo(x - 11, y + 4 + dy, x, y - 14 + dy);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

// ============================================================================
// TWO-SEGMENT JOINTED LIMB (shoulder->elbow->wrist or hip->knee->ankle)
// ============================================================================
function drawJointedLimb(
  g: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  len1: number,
  len2: number,
  ang1: number,
  ang2: number,
  thick1: number,
  thick2: number,
  fillColor: string,
  endColor: string,
  lw: number,
  isBoot: boolean,
  looseLace?: { frame: number; color: string }
): { x1: number; y1: number; x2: number; y2: number } {
  const x1 = x0 + Math.sin(ang1) * len1;
  const y1 = y0 + Math.cos(ang1) * len1;
  const total = ang1 + ang2;
  const x2 = x1 + Math.sin(total) * len2;
  const y2 = y1 + Math.cos(total) * len2;

  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  // Toon outline pass
  g.strokeStyle = INK;
  g.lineWidth = thick1 + lw * 1.9;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.lineWidth = thick2 + lw * 1.9;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();

  // Fill pass
  g.strokeStyle = fillColor;
  g.lineWidth = thick1;
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.stroke();
  g.lineWidth = thick2;
  g.beginPath();
  g.moveTo(x1, y1);
  g.lineTo(x2, y2);
  g.stroke();
  g.restore();

  if (isBoot) {
    g.save();
    g.translate(x2, y2);
    g.rotate(total * 0.14);
    g.fillStyle = endColor;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(2.2, lw * 0.9);
    rrect(g, -20, -10, 56, 28, 9);
    g.fill();
    g.stroke();
    g.fillStyle = "rgba(255,255,255,0.16)";
    rrect(g, -4, -6, 24, 6, 3);
    g.fill();
    if (looseLace) {
      const flop = Math.sin(looseLace.frame * 0.24) * 8;
      g.strokeStyle = looseLace.color;
      g.lineWidth = 4.6;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(18, 2);
      g.quadraticCurveTo(46, 24 + flop, 66, 8 - flop * 0.45);
      g.stroke();
    }
    g.restore();
  } else {
    g.fillStyle = endColor;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(2.2, lw * 0.85);
    g.beginPath();
    g.arc(x2, y2, thick2 * 0.58, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }

  return { x1, y1, x2, y2 };
}

// ============================================================================
// NOISE-GATED 5-VISEME RMS LIP-SYNC (strictly closed on silence!)
// ============================================================================
export function getViseme(speaking: boolean, rms: number, frame: number, rhythmHz = 0.34): VisemeId {
  if (!speaking || rms < 0.06) return "closed";
  const beat = Math.sin(frame * rhythmHz);
  if (rms > 0.72) return beat >= 0 ? "laugh" : "O";
  if (rms > 0.40) return beat >= 0 ? "A" : "O";
  return beat >= 0 ? "E" : "A";
}

function drawEyesAndBrows(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sep: number,
  eyeR: number,
  lw: number,
  emotion: EmotionId,
  blink: boolean,
  localLookX = 0,
  lookY = 0,
  winkLeft = false
) {
  const px = Math.max(-1, Math.min(1, localLookX)) * eyeR * 0.34;
  const py = Math.max(-1, Math.min(1, lookY)) * eyeR * 0.28;

  for (const side of [-1, 1]) {
    const ex = cx + side * sep;
    const closed = blink || (winkLeft && side === -1);

    if (closed) {
      g.strokeStyle = INK;
      g.lineWidth = Math.max(2.6, lw);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ex - eyeR, cy + (winkLeft && side === -1 ? 2 : 0));
      g.quadraticCurveTo(
        ex,
        cy + (winkLeft && side === -1 ? -eyeR * 0.6 : emotion === "laugh" ? -eyeR * 0.65 : eyeR * 0.28),
        ex + eyeR,
        cy + (winkLeft && side === -1 ? 2 : 0)
      );
      g.stroke();
    } else if (emotion === "laugh") {
      g.strokeStyle = INK;
      g.lineWidth = Math.max(3, lw);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ex - eyeR * 0.9, cy + eyeR * 0.22);
      g.quadraticCurveTo(ex, cy - eyeR * 0.85, ex + eyeR * 0.9, cy + eyeR * 0.22);
      g.stroke();
    } else {
      const yScale = emotion === "nervous" || emotion === "excited" ? 1.18 : emotion === "serious" ? 0.92 : 1.06;
      g.fillStyle = WHITE;
      g.strokeStyle = INK;
      g.lineWidth = Math.max(2.2, lw * 0.72);
      g.beginPath();
      g.ellipse(ex, cy, eyeR, eyeR * yScale, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      if (emotion === "smirk" || emotion === "suspicious" || emotion === "serious") {
        g.save();
        g.beginPath();
        g.ellipse(ex, cy, eyeR - 1, eyeR * yScale - 1, 0, 0, Math.PI * 2);
        g.clip();
        g.fillStyle = "rgba(11,10,12,0.14)";
        g.fillRect(ex - eyeR, cy - eyeR * 1.2, eyeR * 2, eyeR * (emotion === "serious" ? 0.72 : 0.52));
        g.restore();
      }

      const pupilR = emotion === "nervous" ? eyeR * 0.36 : eyeR * 0.46;
      g.fillStyle = INK;
      g.beginPath();
      g.arc(ex + px, cy + py, pupilR, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = WHITE;
      g.beginPath();
      g.arc(ex + px - pupilR * 0.32, cy + py - pupilR * 0.32, Math.max(1.8, pupilR * 0.34), 0, Math.PI * 2);
      g.fill();
    }

    let tilt = 0;
    let yOff = 0;
    if (emotion === "suspicious") { tilt = side * 6; yOff = side === -1 ? 3 : -4; }
    else if (emotion === "serious") { tilt = side * 8; yOff = 4; }
    else if (emotion === "smirk") { tilt = side === -1 ? -4 : 6; yOff = side === 1 ? -5 : 1; }
    else if (emotion === "nervous" || emotion === "embarrassed") { tilt = -side * 7; yOff = -4; }
    else if (emotion === "excited") { yOff = -7; }
    else if (emotion === "laugh") { yOff = -6; }

    const by = cy - eyeR * 1.48 + yOff;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(3, lw * 1.05);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(ex - eyeR * 0.95, by + tilt);
    g.lineTo(ex + eyeR * 0.95, by - tilt);
    g.stroke();
  }
}

function drawVisemeMouth(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  viseme: VisemeId,
  lw: number,
  emotion: EmotionId
) {
  g.save();
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.lineCap = "round";
  if (viseme === "closed") {
    if (emotion === "laugh") {
      // Closed grinning crescent during non-dialogue chuckles
      g.fillStyle = MOUTH_COL;
      g.beginPath();
      g.moveTo(cx - w * 0.68, cy - 3);
      g.lineTo(cx + w * 0.68, cy - 3);
      g.quadraticCurveTo(cx, cy + w * 0.72, cx - w * 0.68, cy - 3);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = WHITE;
      g.fillRect(cx - w * 0.48, cy - 1, w * 0.96, Math.max(3, w * 0.16));
    } else if (emotion === "suspicious" || emotion === "serious") {
      g.beginPath();
      g.moveTo(cx - w * 0.56, cy + 4);
      g.quadraticCurveTo(cx, cy - 2, cx + w * 0.56, cy + 3);
      g.stroke();
    } else if (emotion === "nervous") {
      g.beginPath();
      g.moveTo(cx - w * 0.5, cy + 4);
      g.quadraticCurveTo(cx - w * 0.18, cy - 2, cx, cy + 4);
      g.quadraticCurveTo(cx + w * 0.22, cy + 9, cx + w * 0.5, cy + 2);
      g.stroke();
    } else if (emotion === "embarrassed") {
      g.beginPath();
      g.moveTo(cx - w * 0.4, cy + 4);
      g.quadraticCurveTo(cx + w * 0.1, cy + 1, cx + w * 0.46, cy + 7);
      g.stroke();
    } else {
      const smileDepth = emotion === "smirk" || emotion === "wink" ? 13 : 10;
      g.beginPath();
      g.moveTo(cx - w * 0.65, cy - 2);
      g.quadraticCurveTo(cx + (emotion === "smirk" ? 6 : 0), cy + smileDepth, cx + w * 0.65, cy - 5);
      g.stroke();
    }
  } else if (viseme === "E") {
    g.fillStyle = MOUTH_COL;
    rrect(g, cx - w * 0.68, cy - 4, w * 1.36, Math.max(10, w * 0.42), 5);
    g.fill();
    g.stroke();
    g.fillStyle = WHITE;
    g.fillRect(cx - w * 0.52, cy - 2, w * 1.04, Math.max(3, w * 0.16));
  } else if (viseme === "A") {
    const h = Math.max(15, w * 0.66);
    g.fillStyle = MOUTH_COL;
    g.beginPath();
    g.moveTo(cx - w * 0.64, cy - 4);
    g.lineTo(cx + w * 0.64, cy - 4);
    g.quadraticCurveTo(cx + w * 0.52, cy + h, cx, cy + h);
    g.quadraticCurveTo(cx - w * 0.52, cy + h, cx - w * 0.64, cy - 4);
    g.closePath();
    g.fill();
    g.stroke();
    g.fillStyle = WHITE;
    g.fillRect(cx - w * 0.46, cy - 2, w * 0.92, Math.max(3, w * 0.16));
    g.fillStyle = TONGUE_COL;
    g.beginPath();
    g.ellipse(cx, cy + h * 0.68, w * 0.28, Math.max(4, h * 0.24), 0, 0, Math.PI * 2);
    g.fill();
  } else if (viseme === "O") {
    g.fillStyle = MOUTH_COL;
    g.beginPath();
    g.ellipse(cx, cy + 4, w * 0.36, w * 0.44, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = TONGUE_COL;
    g.beginPath();
    g.ellipse(cx, cy + 4 + w * 0.22, w * 0.18, Math.max(3, w * 0.14), 0, 0, Math.PI);
    g.fill();
  } else {
    const h = Math.max(18, w * 0.56);
    g.fillStyle = MOUTH_COL;
    g.beginPath();
    g.ellipse(cx, cy + 5, w * 0.72, h, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.fillStyle = WHITE;
    g.fillRect(cx - w * 0.5, cy + 5 - h * 0.78, w, Math.max(4, h * 0.26));
    g.fillStyle = TONGUE_COL;
    g.beginPath();
    g.ellipse(cx, cy + 5 + h * 0.38, w * 0.34, Math.max(4, h * 0.28), 0, 0, Math.PI);
    g.fill();
  }
  g.restore();
}

function drawRimArc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, flipX: boolean) {
  g.save();
  if (flipX) g.scale(-1, 1); // keep rim aligned to world top-left light!
  g.strokeStyle = color;
  g.lineWidth = 4;
  g.lineCap = "round";
  g.globalAlpha = 0.55;
  g.beginPath();
  g.arc(x, y, r, -Math.PI * 0.85, -Math.PI * 0.22);
  g.stroke();
  g.restore();
}

// ============================================================================
// HAVILDAR GOPAL (Ref Match + 2-segment jointed limbs + flip-safe badge/gaze)
// ============================================================================
export function drawHavildarGopal(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.havildar_gopal.palette;
  const sc = o.scale ?? 1;
  const flip = !!o.flipX;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.8) * 0.52;
  const em = o.emotion ?? "calm";
  const gest = o.gesture ?? "idle";
  const blink = (o.frame + 13) % 104 >= 100;
  const breath = Math.sin(o.frame * 0.065) * 3.0;
  const laughBounce = em === "laugh" ? Math.abs(Math.sin(o.frame * 0.36)) * -11 : 0;
  const walking = !!o.walking;
  const wp = o.walkPhase ?? o.frame * 0.22;
  const ws = Math.sin(wp);
  const wc = Math.cos(wp);
  const bob = walking ? -Math.abs(ws) * 10 : breath + laughBounce;
  const weightShift = walking ? 0 : Math.sin(o.frame * 0.025) * 3;
  const viseme = getViseme(o.speaking, o.rms, o.frame, 0.32);
  const localLookX = (flip ? -1 : 1) * (o.lookX ?? 0.1);
  const headTilt = ((o.headTiltDeg ?? Math.sin(o.frame * 0.03) * 1.6) * Math.PI) / 180;

  const lLeg: [number, number] = walking ? [ws * 0.46, -Math.max(0, -wc) * 0.55] : [0.04, 0];
  const rLeg: [number, number] = walking ? [-ws * 0.46, -Math.max(0, wc) * 0.55] : [-0.04, 0];

  let lArm: [number, number] = walking ? [-ws * 0.45, -0.35] : [-0.24, -0.35];
  let rArm: [number, number] = walking ? [ws * 0.45, -0.35] : [0.24, -0.35];
  if (gest === "point_up") rArm = [2.35, -0.16];
  else if (gest === "point_right" || gest === "point_left") {
    const reach = o.reachRight ?? 1;
    rArm = [1.38 * reach + 0.24 * (1 - reach), -0.16];
  } else if (gest === "point_head") {
    rArm = [1.85, -1.52];
  } else if (gest === "hush") {
    lArm = [-0.4, -0.8];
    rArm = [0.65, -2.0];
  } else if (gest === "think") {
    rArm = [0.75, -1.95];
  } else if (gest === "pencil_twirl") {
    rArm = [0.95 + Math.sin(o.frame * 0.12) * 0.1, -1.2 + Math.cos(o.frame * 0.12) * 0.08];
  } else if (gest === "place_chai") {
    const p = o.chaiPlace ?? 1;
    rArm = [0.75 + p * 0.55, -1.35 + p * 0.95];
  } else if (gest === "wave" || (o.speaking && gest === "idle")) {
    rArm = [0.58 + Math.sin(o.frame * 0.18) * 0.18, -1.15];
  } else if (em === "laugh" && gest === "idle") {
    lArm = [-0.55, -0.95];
    rArm = [0.55, -0.95];
  }

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (flip ? -1 : 1), sc);
  drawShadow(g, 0, 0, 96, 16);

  const hipY = -126 + bob;
  drawJointedLimb(g, -28 + weightShift * 0.3, hipY, 58, 56, lLeg[0], lLeg[1], 30, 26, C.camoA!, C.bootsOrLegs, lw, true);
  drawJointedLimb(g, 28 + weightShift * 0.3, hipY, 58, 56, rLeg[0], rLeg[1], 30, 26, C.camoA!, C.bootsOrLegs, lw, true);

  g.save();
  g.translate(weightShift, hipY);
  g.rotate(walking ? 0.045 : Math.sin(o.frame * 0.03) * 0.015);

  // Back arm
  drawJointedLimb(g, -78, -110, 52, 48, lArm[0], lArm[1], 26, 22, C.uniformBase, C.skin, lw, false);

  // Stout round camo torso
  g.fillStyle = C.uniformBase;
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.beginPath();
  g.ellipse(0, -68, 94, 94, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = C.camoA!;
  g.beginPath(); g.ellipse(-42, -98, 38, 22, 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.camoB!;
  g.beginPath(); g.ellipse(46, -44, 36, 22, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.camoC!;
  g.beginPath(); g.ellipse(-18, -34, 26, 16, 0.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(11,10,12,0.14)";
  g.beginPath(); g.ellipse(54, -68, 62, 108, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.bootsOrLegs;
  g.fillRect(-100, -14, 200, 24);
  g.fillStyle = C.headgearTrim;
  rrect(g, -18, -17, 36, 30, 5);
  g.fill();
  g.stroke();
  g.restore();
  g.beginPath();
  g.ellipse(0, -68, 94, 94, 0, 0, Math.PI * 2);
  g.stroke();

  // Flip-safe IND chest badge
  g.save();
  g.translate(42, -98);
  if (flip) g.scale(-1, 1);
  g.fillStyle = C.accentPrimary;
  g.strokeStyle = INK;
  g.lineWidth = lw * 0.7;
  rrect(g, -25, -12, 50, 24, 5);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  g.font = "900 14px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("IND", 0, 1);
  g.restore();

  // Tiranga shoulder patch
  const [f0, f1, f2] = CHARACTER_REGISTRY.havildar_gopal.flagColors;
  g.fillStyle = f0; g.fillRect(-86, -110, 20, 6);
  g.fillStyle = f1; g.fillRect(-86, -104, 20, 6);
  g.fillStyle = f2; g.fillRect(-86, -98, 20, 6);
  g.strokeStyle = INK; g.lineWidth = 2.2; g.strokeRect(-86, -110, 20, 18);

  // Red-white check gamchha
  const [gc1, gc2] = C.gamchha!;
  const gSway = Math.sin(o.frame * 0.09) * 3;
  g.save();
  rrect(g, -68, -148, 44, 148, 8);
  g.fillStyle = gc2; g.fill();
  g.save(); g.clip();
  g.fillStyle = gc1;
  for (let gx = -68; gx < -20; gx += 14) g.fillRect(gx, -150, 6, 152);
  g.globalAlpha = 0.72;
  for (let gy = -146; gy < -4; gy += 14) g.fillRect(-68, gy, 44, 6);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw * 0.85; g.stroke();
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = gc1; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(-62 + i * 10, 0); g.lineTo(-64 + i * 10 + gSway, 14); g.stroke();
  }
  g.restore();

  // Head + beret + handlebar mustache
  g.save();
  g.translate(0, -218);
  g.rotate(headTilt);
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, 0, 78, 72, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  for (const s of [-1, 1]) {
    g.fillStyle = C.skin; g.beginPath(); g.ellipse(s * 76, 4, 12, 18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  if (o.lanternRim) drawRimArc(g, 0, 0, 73, "rgba(255,214,120,0.85)", flip);
  else if (o.nightRim) drawRimArc(g, 0, 0, 73, "rgba(180,210,255,0.65)", flip);

  drawEyesAndBrows(g, 4, -8, 26, 15, lw * 0.65, em, blink, localLookX, o.lookY ?? 0, em === "wink");
  drawVisemeMouth(g, 4, 30, 26, viseme, lw * 0.65, em);

  g.fillStyle = C.mustache!; g.strokeStyle = INK; g.lineWidth = lw * 0.6;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(4, 14);
    g.quadraticCurveTo(4 + s * 28, 4, 4 + s * 46, 20);
    g.quadraticCurveTo(4 + s * 52, 8, 4 + s * 44, 2);
    g.quadraticCurveTo(4 + s * 24, 14, 4, 22);
    g.closePath(); g.fill(); g.stroke();
  }

  g.fillStyle = C.headgear; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath();
  g.moveTo(-80, -34);
  g.bezierCurveTo(-86, -98, 88, -98, 86, -34);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.headgearTrim;
  g.beginPath(); g.arc(-28, -56, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();

  // Front arm + held props
  const hand = drawJointedLimb(g, 78, -110, 52, 48, rArm[0], rArm[1], 26, 22, C.uniformBase, C.skin, lw, false);
  if (o.prop === "pencil" || gest === "pencil_twirl") {
    g.save();
    g.translate(hand.x2, hand.y2);
    g.rotate(0.4 + Math.sin(o.frame * 0.16) * 0.55); // gentle wrist twirl, NOT helicopter spin!
    g.fillStyle = STYLE_LOCK.hudPalette.accentAmber;
    g.strokeStyle = INK; g.lineWidth = 3.2;
    rrect(g, -38, -5, 76, 10, 3); g.fill(); g.stroke();
    g.fillStyle = STYLE_LOCK.hudPalette.accentAlertSoft; g.fillRect(-38, -5, 13, 10);
    g.restore();
  } else if (o.prop === "chai" && (o.chaiPlace ?? 0) < 0.85) {
    const ct = CHARACTER_REGISTRY.chacha_haru.palette;
    g.fillStyle = ct.accentPrimary; g.strokeStyle = INK; g.lineWidth = 3.4;
    rrect(g, hand.x2 - 12, hand.y2 - 30, 24, 28, 5); g.fill(); g.stroke();
  }

  g.restore();
  g.restore();
}

// ============================================================================
// MUNNA (NEW DISTINCT DESIGN from MASTER_ASSETS.ts CHARACTER_REGISTRY.munna!)
// Slim, young, narrower oval face, spiky dark hair, tilted teal cap, sage-olive shirt, satchel, whistle lanyard
// ============================================================================
export function drawMunna(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.munna.palette;
  const ex = PROP_REGISTRY.story_extras;
  const sc = o.scale ?? 1;
  const flip = !!o.flipX;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.6) * 0.52;
  const em = o.emotion ?? "excited";
  const gest = o.gesture ?? "idle";
  const sneaking = gest === "sneak";
  const walking = !!o.walking || sneaking;
  const wp = o.walkPhase ?? o.frame * (sneaking ? 0.19 : 0.27);
  const ws = Math.sin(wp);
  const wc = Math.cos(wp);
  const nervousJitter = em === "nervous" ? Math.sin(o.frame * 0.85) * 2.0 : 0;
  const bounce = o.speaking
    ? Math.abs(Math.sin(o.frame * 0.34)) * -8
    : em === "laugh"
      ? Math.abs(Math.sin(o.frame * 0.4)) * -10
      : walking
        ? -Math.abs(ws) * (sneaking ? 6 : 11)
        : Math.sin(o.frame * 0.09) * 2.4;
  const viseme = getViseme(o.speaking, o.rms, o.frame, 0.40);
  const blink = (o.frame + 31) % 86 >= 83;
  const localLookX = (flip ? -1 : 1) * (o.lookX ?? 0);
  const headTilt = ((o.headTiltDeg ?? (em === "nervous" ? Math.sin(o.frame * 0.22) * 3.0 : Math.sin(o.frame * 0.08) * 2.0)) * Math.PI) / 180;

  const hipY = -148 + (sneaking ? 34 : 0) + bounce;
  const lLeg: [number, number] = sneaking
    ? [0.42 + ws * 0.34, -0.78]
    : walking
      ? [ws * 0.52, -Math.max(0, -wc) * 0.58]
      : [0.05, 0];
  const rLeg: [number, number] = sneaking
    ? [0.42 - ws * 0.34, -0.78]
    : walking
      ? [-ws * 0.52, -Math.max(0, wc) * 0.58]
      : [-0.05, 0];

  let lArm: [number, number] = walking ? [-ws * 0.52, -0.35] : [-0.28, -0.35];
  let rArm: [number, number] = walking ? [ws * 0.52, -0.35] : [0.28, -0.35];
  if (gest === "cover_head") { lArm = [-2.35, -0.72]; rArm = [2.35, 0.72]; }
  else if (gest === "sneak") { lArm = [0.45, -0.85]; rArm = [1.05, -0.45]; }
  else if (gest === "point_right" || gest === "point_left") { rArm = [1.38, -0.18]; }
  else if (em === "embarrassed") { lArm = [-0.65, -1.65]; }
  else if (o.speaking || em === "nervous") {
    const wave = Math.sin(o.frame * 0.30) * 0.22;
    rArm = [0.55 + wave, -0.95];
  }

  g.save();
  g.translate(o.x + nervousJitter, o.y);
  g.scale(sc * (flip ? -1 : 1), sc);
  drawShadow(g, 0, 0, 74, 14);

  // Slim cargo legs + combat boots (optional flopping untied orange lace!)
  drawJointedLimb(g, -18, hipY, 70, 68, lLeg[0], lLeg[1], 22, 18, C.camoA!, C.bootsOrLegs, lw, true);
  drawJointedLimb(
    g, 18, hipY, 70, 68, rLeg[0], rLeg[1], 22, 18, C.camoA!, C.bootsOrLegs, lw, true,
    o.looseBoot ? { frame: o.frame, color: C.accentPrimary } : undefined
  );

  // Upper body pivot at waist (कमर)
  g.save();
  g.translate(0, hipY);
  g.rotate(sneaking ? 0.26 : walking ? 0.06 : 0);

  // Back arm
  drawJointedLimb(g, -46, -112, 56, 52, lArm[0], lArm[1], 19, 16, C.camoB!, C.skin, lw, false);

  // Slim sage-olive shirt torso + canvas satchel + orange whistle lanyard
  g.fillStyle = C.uniformBase; g.strokeStyle = INK; g.lineWidth = lw;
  rrect(g, -48, -134, 96, 138, 22); g.fill(); g.stroke();
  g.strokeStyle = ex.satchelStrap; g.lineWidth = 9;
  g.beginPath(); g.moveTo(-36, -128); g.lineTo(38, -8); g.stroke();
  g.fillStyle = ex.satchelBag; g.strokeStyle = INK; g.lineWidth = 2.8;
  g.fillRect(14, -40, 30, 30); g.strokeRect(14, -40, 30, 30);
  g.fillStyle = C.bootsOrLegs; g.fillRect(-48, -14, 96, 18);
  g.strokeStyle = C.accentPrimary; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-16, -128); g.quadraticCurveTo(-6, -78, 12, -92); g.stroke();

  // Flip-safe BSF badge
  g.save();
  g.translate(-20, -100);
  if (flip) g.scale(-1, 1);
  g.fillStyle = C.accentSecondary; g.strokeStyle = INK; g.lineWidth = 2.6;
  rrect(g, -22, -11, 44, 22, 5); g.fill(); g.stroke();
  g.fillStyle = WHITE; g.font = "900 12px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("BSF", 0, 1);
  g.restore();

  // Neck + distinct narrow oval young head + spiky hair + tilted dark-teal cap
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  rrect(g, -15, -154, 30, 28, 7); g.fill(); g.stroke();
  g.save();
  g.translate(0, -206);
  g.rotate(headTilt);
  g.fillStyle = C.skin;
  g.beginPath();
  g.moveTo(-50, -16); g.quadraticCurveTo(-52, -62, 0, -64); g.quadraticCurveTo(52, -62, 50, -16);
  g.quadraticCurveTo(46, 48, 0, 56); g.quadraticCurveTo(-46, 48, -50, -16);
  g.closePath(); g.fill(); g.stroke();
  for (const s of [-1, 1]) {
    g.fillStyle = C.skin; g.beginPath(); g.ellipse(s * 50, 0, 10, 16, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  if (o.lanternRim) drawRimArc(g, 0, 0, 50, "rgba(255,214,120,0.85)", flip);
  else if (o.nightRim) drawRimArc(g, 0, 0, 50, "rgba(180,210,255,0.65)", flip);

  // Spiky dark hair peeking out
  g.fillStyle = C.hairOrComb;
  g.beginPath();
  g.moveTo(-50, -22); g.lineTo(-58, -8); g.lineTo(-44, -10); g.lineTo(-34, -30);
  g.lineTo(26, -30); g.lineTo(42, -10); g.lineTo(56, -16); g.lineTo(48, -32);
  g.closePath(); g.fill(); g.stroke();

  drawEyesAndBrows(g, 2, -2, 20, 13, lw * 0.68, em, blink, localLookX, o.lookY ?? 0);
  drawVisemeMouth(g, 2, 28, 20, viseme, lw * 0.68, em);
  if (o.sweatDrop || em === "nervous") drawSweatDrop(g, -40, -18, o.frame);

  // Distinct tilted dark-teal BSF field cap
  g.fillStyle = C.headgear; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath();
  g.moveTo(-54, -30); g.quadraticCurveTo(-56, -88, 6, -86); g.quadraticCurveTo(58, -84, 56, -30);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = ex.capVisor;
  g.beginPath(); g.ellipse(30, -30, 42, 11, 0.08, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.headgearTrim; g.beginPath(); g.arc(-6, -54, 9, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();

  // Front arm
  drawJointedLimb(g, 46, -112, 56, 52, rArm[0], rArm[1], 19, 16, C.uniformBase, C.skin, lw, false);

  g.restore();
  g.restore();
}

// ============================================================================
// CHACHA HARU (Ref Match + REAL jointed knees/shins under blue check lungi!)
// ============================================================================
export function drawChachaHaru(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.chacha_haru.palette;
  const ln = PROP_REGISTRY.brass_lantern;
  const sc = o.scale ?? 1;
  const flip = !!o.flipX;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.6) * 0.52;
  const walking = !!o.walking;
  const wp = o.walkPhase ?? o.frame * 0.18;
  const ws = Math.sin(wp);
  const wc = Math.cos(wp);
  const bob = walking ? -Math.abs(ws) * 8 : Math.sin(o.frame * 0.045) * 2.5;
  const viseme = getViseme(o.speaking, o.rms, o.frame, 0.22);
  const blink = (o.frame + 55) % 120 >= 116;
  const em = o.emotion ?? "suspicious";
  const gest = o.gesture ?? "idle";
  const localLookX = (flip ? -1 : 1) * (o.lookX ?? 0);
  const headTilt = ((o.headTiltDeg ?? Math.sin(o.frame * 0.025) * 2.0) * Math.PI) / 180;
  const glassesDrop = gest === "adjust_glasses" ? 12 : 0;

  const hipY = -126 + bob;
  const lLeg: [number, number] = walking ? [ws * 0.36, -Math.max(0, -wc) * 0.45] : [0.03, 0];
  const rLeg: [number, number] = walking ? [-ws * 0.36, -Math.max(0, wc) * 0.45] : [-0.03, 0];

  let rArm: [number, number] = [0.46, -1.05];
  if (o.prop === "binoculars") rArm = [0.95, -1.95];
  else if (o.prop === "lantern" || gest === "lantern_lift") {
    const lift = o.lanternLift ?? 1;
    rArm = [0.55 + lift * 0.85, -0.75 - lift * 0.95];
  } else if (gest === "adjust_glasses") rArm = [0.75, -2.05];
  else if (gest === "point_right") rArm = [1.32, -0.18];

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (flip ? -1 : 1), sc);
  drawShadow(g, 0, 0, 88, 15);

  // REAL jointed legs underneath lungi!
  drawJointedLimb(g, -24, hipY, 58, 60, lLeg[0], lLeg[1], 19, 16, C.skin, C.bootsOrLegs, lw, true);
  drawJointedLimb(g, 24, hipY, 58, 60, rLeg[0], rLeg[1], 19, 16, C.skin, C.bootsOrLegs, lw, true);

  g.save();
  g.translate(0, hipY);
  g.rotate(walking ? 0.04 : 0);

  // Back arm
  drawJointedLimb(g, -64, -116, 48, 46, -0.25, -0.35, 21, 18, C.uniformBase, C.skin, lw, false);

  // Blue-white check lungi
  const [l1, l2] = C.lungi!;
  rrect(g, -68, -28, 136, 102, 12);
  g.fillStyle = l2; g.fill();
  g.save(); g.clip();
  g.fillStyle = l1;
  for (let x = -68; x < 70; x += 26) g.fillRect(x, -30, 12, 108);
  g.globalAlpha = 0.72;
  for (let y = -28; y < 76; y += 26) g.fillRect(-68, y, 136, 10);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw; g.stroke();

  // Cream kurta + tan vest
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.ellipse(0, -82, 76, 80, 0, 0, Math.PI * 2); g.fill();
  g.save(); g.clip();
  g.fillStyle = C.camoA!; g.fillRect(-84, -168, 58, 174);
  g.fillStyle = C.camoB!; g.fillRect(26, -168, 58, 174);
  g.restore();
  g.beginPath(); g.ellipse(0, -82, 76, 80, 0, 0, Math.PI * 2); g.stroke();

  // Yellow-brown gamchha
  const [g1, g2] = C.gamchha!;
  rrect(g, -60, -148, 30, 120, 6);
  g.fillStyle = g1; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.8; g.stroke();
  g.strokeStyle = g2; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-45, -146); g.lineTo(-45, -30); g.stroke();

  // Head + bald dome + tufts + glasses + white mustache
  g.save();
  g.translate(0, -210);
  g.rotate(headTilt);
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, 0, 72, 66, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  if (o.lanternRim) drawRimArc(g, 0, 0, 67, "rgba(255,214,120,0.85)", flip);
  else if (o.nightRim) drawRimArc(g, 0, 0, 67, "rgba(180,210,255,0.62)", flip);
  for (const s of [-1, 1]) {
    g.fillStyle = C.hairOrComb; g.strokeStyle = INK; g.lineWidth = lw * 0.7;
    g.beginPath(); g.ellipse(s * 68, -8, 14, 20, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  drawEyesAndBrows(g, 0, -4, 24, 13, lw * 0.65, em, blink, localLookX, o.lookY ?? 0);
  g.strokeStyle = C.accentSecondary; g.lineWidth = 4;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 24, 8 + glassesDrop, 16, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(-8, 8 + glassesDrop); g.lineTo(8, 8 + glassesDrop); g.stroke();
  drawVisemeMouth(g, 0, 34, 20, viseme, lw * 0.6, em);
  g.fillStyle = C.mustache!; g.strokeStyle = INK; g.lineWidth = lw * 0.55;
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(s * 18, 20, 22, 9, s * 0.16, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();

  // Front arm + held prop
  const hand = drawJointedLimb(g, 64, -116, 48, 46, rArm[0], rArm[1], 21, 18, C.uniformBase, C.skin, lw, false);
  if (o.prop === "chai") {
    g.fillStyle = C.accentPrimary; g.strokeStyle = INK; g.lineWidth = 3.4;
    rrect(g, hand.x2 - 12, hand.y2 - 32, 24, 28, 4); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.72)"; g.lineWidth = 3;
    const sw = Math.sin(o.frame * 0.12) * 8;
    g.beginPath(); g.moveTo(hand.x2, hand.y2 - 38); g.quadraticCurveTo(hand.x2 - 10 + sw, hand.y2 - 56, hand.x2 + sw * 0.5, hand.y2 - 74); g.stroke();
  } else if (o.prop === "binoculars") {
    g.fillStyle = STYLE_LOCK.inkMid; g.strokeStyle = INK; g.lineWidth = 4;
    rrect(g, hand.x2 - 44, hand.y2 - 16, 52, 26, 6); g.fill(); g.stroke();
    g.fillStyle = STYLE_LOCK.hudPalette.accentCyan;
    g.beginPath(); g.arc(hand.x2 - 38, hand.y2 - 3, 7, 0, Math.PI * 2); g.fill();
  } else if (o.prop === "lantern" || gest === "lantern_lift") {
    const swing = Math.sin(o.frame * 0.08) * 0.12;
    g.save();
    g.translate(hand.x2, hand.y2 + 4);
    g.rotate(swing);
    const glow = g.createRadialGradient(0, 44, 6, 0, 44, 175);
    glow.addColorStop(0, "rgba(255,224,130,0.68)");
    glow.addColorStop(0.45, "rgba(255,168,54,0.22)");
    glow.addColorStop(1, "rgba(255,168,54,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(0, 44, 175, 0, Math.PI * 2); g.fill();
    g.fillStyle = ln.brassBody; g.strokeStyle = INK; g.lineWidth = 4;
    rrect(g, -22, 16, 44, 58, 8); g.fill(); g.stroke();
    g.fillStyle = ln.glassTint; rrect(g, -14, 24, 28, 38, 4); g.fill(); g.stroke();
    g.fillStyle = ln.flameOuter; g.beginPath(); g.arc(0, 46, 9 + Math.sin(o.frame * 0.35) * 1.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = ln.flameCore; g.beginPath(); g.arc(0, 48, 4, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  g.restore();
  g.restore();
}

// ============================================================================
// FAUJI MURGA (Comic relief border rooster — locked ref match)
// ============================================================================
export function drawFaujiMurga(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.fauji_murga.palette;
  const sc = o.scale ?? 1;
  const flip = !!o.flipX;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.5) * 0.52;
  const strut = o.walking ? Math.sin(o.walkPhase ?? o.frame * 0.30) * 14 : Math.sin(o.frame * 0.16) * 4;
  const headBob = Math.sin(o.frame * 0.22) * 3;
  const vis = getViseme(o.speaking, o.rms, o.frame, 0.44);
  const beakOpen = vis === "closed" ? 0 : vis === "laugh" ? 1 : vis === "A" || vis === "O" ? 0.65 : 0.35;
  const blink = (o.frame + 19) % 95 >= 92;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (flip ? -1 : 1), sc);
  drawShadow(g, 0, 0, 72, 12);

  for (let i = 0; i < 3; i++) {
    g.fillStyle = i % 2 === 0 ? C.camoC! : INK;
    g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    g.beginPath();
    g.ellipse(-66 - i * 14, -92 - i * 18 + Math.sin(o.frame * 0.12 + i) * 4, 48, 16, -0.7 - i * 0.28, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
  g.strokeStyle = C.bootsOrLegs; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath();
  g.moveTo(-14, -56); g.lineTo(-14 - strut * 0.5, -6);
  g.moveTo(16, -56); g.lineTo(24 + strut * 0.5, -14);
  g.stroke();

  g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -82, 62, 50, -0.1, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.ellipse(18, -74, 38, 36, 0, 0, Math.PI * 2); g.fill();

  g.save();
  g.translate(-4, -84);
  g.rotate(o.emotion === "laugh" ? Math.sin(o.frame * 0.38) * 0.26 : 0);
  const [f0, f1, f2] = CHARACTER_REGISTRY.fauji_murga.flagColors;
  g.fillStyle = f0; g.fillRect(-12, -8, 26, 8);
  g.fillStyle = f1; g.fillRect(-12, 0, 26, 8);
  g.fillStyle = f2; g.fillRect(-12, 8, 26, 8);
  g.strokeStyle = INK; g.lineWidth = 2.4; g.strokeRect(-12, -8, 26, 24);
  g.restore();

  g.save();
  g.translate(44, -142 + headBob);
  g.fillStyle = C.uniformBase; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.arc(-16 + i * 16, -34 + (i === 1 ? -8 : 0), 14, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.beginPath(); g.ellipse(30, 14, 7, 11, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.skin;
  g.beginPath(); g.moveTo(28, -4); g.lineTo(62, 4 - beakOpen * 10); g.lineTo(28, 10); g.closePath(); g.fill(); g.stroke();
  if (beakOpen > 0.1) {
    g.beginPath(); g.moveTo(28, 8); g.lineTo(58, 18 + beakOpen * 10); g.lineTo(28, 18); g.closePath(); g.fill(); g.stroke();
  }
  if (blink) {
    g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(2, -4); g.lineTo(18, -4); g.stroke();
  } else {
    g.fillStyle = WHITE; g.beginPath(); g.arc(10, -4, 10, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(14, -4, 4.5, 0, Math.PI * 2); g.fill();
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -14); g.lineTo(22, -10); g.stroke();
  }
  g.restore();

  g.restore();
}
