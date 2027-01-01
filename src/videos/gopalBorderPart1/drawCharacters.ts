// GOPAL BHAR BORDER SERIES PART 1 — 2D FLAT-VECTOR CEL/TOON CHARACTER RENDERER
// Imports 100% from src/kit/gopal_border/MASTER_ASSETS.ts (zero inline duplicate hexes, zero URLs).
// Distinct personality acting per character:
//   - Havildar Gopal: calm, grounded breathing, controlled gestures, handlebar mustache, smart eye tracking.
//   - Munna (reusing Gopal's palette — no separate registry entry exists): bouncy, nervous sweat drops,
//     quick blinking, wide eyes, untied bootlace gag, cautious tiptoe crouch.
//   - Chacha Haru: hunched elder sway, low round wire glasses, suspicious brow tilts, chai/binoculars/lantern.
//   - Fauji Murga: strutting rooster, bobbing comb, flapping wing, cheeky eye & beak sync.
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
  | "shrug"
  | "think"
  | "hush"
  | "wave"
  | "sneak"
  | "lantern_lift"
  | "cover_head"
  | "adjust_glasses"
  | "pencil_twirl"
  | "hands_on_hips";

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
  lookX?: number; // -1..1 eye direction
  lookY?: number; // -1..1 eye direction
  headTiltDeg?: number;
  looseBoot?: boolean;
  nightRim?: boolean; // cool moon/lantern rim highlight in dark scenes
  lanternRim?: boolean; // warm amber rim highlight when near lantern
  sweatDrop?: boolean;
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

function drawEyesAndBrows(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  sep: number,
  eyeR: number,
  lw: number,
  emotion: EmotionId,
  blink: boolean,
  lookX = 0,
  lookY = 0,
  winkLeft = false
) {
  const px = Math.max(-1, Math.min(1, lookX)) * eyeR * 0.34;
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
        cy + (winkLeft && side === -1 ? -eyeR * 0.6 : emotion === "laugh" ? -eyeR * 0.65 : eyeR * 0.24),
        ex + eyeR,
        cy + (winkLeft && side === -1 ? 2 : 0)
      );
      g.stroke();
    } else if (emotion === "laugh") {
      // Happy crescent laugh eyes
      g.strokeStyle = INK;
      g.lineWidth = Math.max(3, lw);
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(ex - eyeR * 0.9, cy + eyeR * 0.2);
      g.quadraticCurveTo(ex, cy - eyeR * 0.85, ex + eyeR * 0.9, cy + eyeR * 0.2);
      g.stroke();
    } else {
      const yScale = emotion === "nervous" || emotion === "excited" ? 1.18 : emotion === "serious" ? 0.9 : 1.06;
      g.fillStyle = WHITE;
      g.strokeStyle = INK;
      g.lineWidth = Math.max(2.2, lw * 0.7);
      g.beginPath();
      g.ellipse(ex, cy, eyeR, eyeR * yScale, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();

      // Half-lidded cool/suspicious shadow
      if (emotion === "smirk" || emotion === "suspicious" || emotion === "serious") {
        g.save();
        g.beginPath();
        g.ellipse(ex, cy, eyeR - 1, eyeR * yScale - 1, 0, 0, Math.PI * 2);
        g.clip();
        g.fillStyle = "rgba(11,10,12,0.14)";
        g.fillRect(ex - eyeR, cy - eyeR * 1.2, eyeR * 2, eyeR * (emotion === "serious" ? 0.75 : 0.55));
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

    // Expressive eyebrows
    let tilt = 0;
    let yOff = 0;
    if (emotion === "suspicious") { tilt = side * 6; yOff = side === -1 ? 3 : -4; }
    else if (emotion === "serious") { tilt = side * 8; yOff = 4; }
    else if (emotion === "smirk") { tilt = side === -1 ? -4 : 6; yOff = side === 1 ? -5 : 1; }
    else if (emotion === "nervous" || emotion === "embarrassed") { tilt = -side * 7; yOff = -4; }
    else if (emotion === "excited") { yOff = -8; }
    else if (emotion === "laugh") { yOff = -6; }

    const by = cy - eyeR * 1.5 + yOff;
    g.strokeStyle = INK;
    g.lineWidth = Math.max(3, lw * 1.05);
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(ex - eyeR * 0.95, by + tilt);
    g.lineTo(ex + eyeR * 0.95, by - tilt);
    g.stroke();
  }
}

function drawMouth(
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  openAmt: number,
  lw: number,
  emotion: EmotionId
) {
  if (openAmt > 0.12 || emotion === "laugh") {
    const effOpen = emotion === "laugh" ? Math.max(0.55, openAmt) : openAmt;
    const h = Math.max(6, w * 0.72 * effOpen);
    g.fillStyle = MOUTH_COL;
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.beginPath();
    g.ellipse(cx, cy + 2, w * (0.68 + effOpen * 0.25), h, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    // Upper teeth highlight when talking loudly / laughing
    if (effOpen > 0.35) {
      g.fillStyle = WHITE;
      g.fillRect(cx - w * 0.42, cy + 2 - h * 0.72, w * 0.84, Math.max(3, h * 0.26));
      g.fillStyle = TONGUE_COL;
      g.beginPath();
      g.ellipse(cx, cy + 2 + h * 0.34, w * 0.34, h * 0.32, 0, 0, Math.PI);
      g.fill();
    }
  } else {
    g.strokeStyle = INK;
    g.lineWidth = lw;
    g.lineCap = "round";
    g.beginPath();
    if (emotion === "suspicious" || emotion === "serious") {
      g.moveTo(cx - w * 0.56, cy + 5);
      g.quadraticCurveTo(cx, cy - 2, cx + w * 0.56, cy + 4);
    } else if (emotion === "nervous") {
      g.moveTo(cx - w * 0.5, cy + 4);
      g.quadraticCurveTo(cx - w * 0.18, cy - 2, cx, cy + 5);
      g.quadraticCurveTo(cx + w * 0.22, cy + 10, cx + w * 0.52, cy + 2);
    } else if (emotion === "embarrassed") {
      g.moveTo(cx - w * 0.4, cy + 4);
      g.quadraticCurveTo(cx + w * 0.1, cy + 1, cx + w * 0.46, cy + 8);
    } else {
      const smileDepth = emotion === "smirk" || emotion === "wink" ? 13 : 10;
      g.moveTo(cx - w * 0.65, cy - 2);
      g.quadraticCurveTo(cx + (emotion === "smirk" ? 6 : 0), cy + smileDepth, cx + w * 0.65, cy - 5);
    }
    g.stroke();
  }
}

function drawRimArc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = 4;
  g.lineCap = "round";
  g.globalAlpha = 0.55;
  g.beginPath();
  g.arc(x, y, r, -Math.PI * 0.85, -Math.PI * 0.22);
  g.stroke();
  g.restore();
}

function jawOpen(speaking: boolean, rms: number, frame: number, rhythmHz: number): number {
  if (!speaking) return 0;
  const mod = 0.5 + 0.5 * Math.abs(Math.sin(frame * rhythmHz));
  return Math.min(1, Math.max(0.18, rms * 1.18 * mod));
}

function drawArm(
  g: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  sleeveColor: string,
  skinColor: string,
  lw: number,
  width = 30
) {
  g.strokeStyle = INK;
  g.lineWidth = width;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();

  g.strokeStyle = sleeveColor;
  g.lineWidth = width - 11;
  g.stroke();

  g.fillStyle = skinColor;
  g.strokeStyle = INK;
  g.lineWidth = Math.max(2.2, lw * 0.8);
  g.beginPath();
  g.arc(x1, y1, width * 0.44, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

// ============================================================================
// HAVILDAR GOPAL (BSF Hero — calm, sharp, controlled gestures)
// ============================================================================
export function drawHavildarGopal(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.havildar_gopal.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.8);
  const blink = (o.frame + 13) % 104 >= 100;
  const breath = Math.sin(o.frame * 0.065) * 3.2;
  const weightShift = Math.sin(o.frame * 0.025) * 3;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.24);
  const em = o.emotion ?? "calm";
  const gest = o.gesture ?? "idle";
  const headTilt = ((o.headTiltDeg ?? Math.sin(o.frame * 0.03) * 1.8) * Math.PI) / 180;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 96, 16);

  // Legs & dark brown combat boots
  for (const s of [-1, 1]) {
    g.fillStyle = C.camoA!;
    g.strokeStyle = INK;
    g.lineWidth = lw;
    rrect(g, s * 32 - 20 + weightShift * 0.3, -108 + breath * 0.3, 40, 88, 12);
    g.fill();
    g.stroke();
    g.fillStyle = C.bootsOrLegs;
    rrect(g, s * 34 - 22, -32, 54, 30, 8);
    g.fill();
    g.stroke();
    // Boot toe shine
    g.fillStyle = "rgba(255,255,255,0.14)";
    rrect(g, s * 34 - 14, -27, 26, 7, 3);
    g.fill();
  }

  // Torso (subtle breathing scale)
  g.save();
  g.translate(weightShift, breath);
  g.fillStyle = C.uniformBase;
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.beginPath();
  g.ellipse(0, -182, 94, 96, 0, 0, Math.PI * 2);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = C.camoA!;
  g.beginPath(); g.ellipse(-42, -212, 38, 22, 0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.camoB!;
  g.beginPath(); g.ellipse(46, -158, 36, 22, -0.3, 0, Math.PI * 2); g.fill();
  g.fillStyle = C.camoC!;
  g.beginPath(); g.ellipse(-18, -148, 26, 16, 0.2, 0, Math.PI * 2); g.fill();
  // Subtle cel shade on right belly
  g.fillStyle = "rgba(11,10,12,0.14)";
  g.beginPath(); g.ellipse(54, -182, 62, 108, 0, 0, Math.PI * 2); g.fill();
  // Belt + brass buckle
  g.fillStyle = C.bootsOrLegs;
  g.fillRect(-100, -124, 200, 24);
  g.fillStyle = C.headgearTrim;
  rrect(g, -18, -127, 36, 30, 5);
  g.fill();
  g.stroke();
  g.restore();
  g.beginPath();
  g.ellipse(0, -182, 94, 96, 0, 0, Math.PI * 2);
  g.stroke();

  // IND chest badge
  g.fillStyle = C.accentPrimary;
  rrect(g, 18, -220, 50, 22, 5);
  g.fill();
  g.stroke();
  g.fillStyle = INK;
  g.font = "900 13px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("IND", 43, -208);

  // Tiranga shoulder patch
  const [f0, f1, f2] = CHARACTER_REGISTRY.havildar_gopal.flagColors;
  g.fillStyle = f0; g.fillRect(-86, -224, 20, 6);
  g.fillStyle = f1; g.fillRect(-86, -218, 20, 6);
  g.fillStyle = f2; g.fillRect(-86, -212, 20, 6);
  g.strokeStyle = INK; g.lineWidth = 2.2; g.strokeRect(-86, -224, 20, 18);

  // Red-white check gamchha with gently swaying tassels
  const [gc1, gc2] = C.gamchha!;
  const gSway = Math.sin(o.frame * 0.09) * 3;
  g.save();
  rrect(g, -68, -262, 44, 152, 8);
  g.fillStyle = gc2; g.fill();
  g.save(); g.clip();
  g.fillStyle = gc1;
  for (let gx = -68; gx < -20; gx += 14) g.fillRect(gx, -264, 6, 156);
  g.globalAlpha = 0.72;
  for (let gy = -260; gy < -108; gy += 14) g.fillRect(-68, gy, 44, 6);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw * 0.85; g.stroke();
  for (let i = 0; i < 4; i++) {
    g.strokeStyle = gc1; g.lineWidth = 3.5;
    g.beginPath(); g.moveTo(-62 + i * 10, -110); g.lineTo(-64 + i * 10 + gSway, -96); g.stroke();
  }
  g.restore();

  // Left arm (resting / on hip / hush)
  if (gest === "hush") {
    drawArm(g, -82, -220, -116, -210, -52, -296, C.uniformBase, C.skin, lw, 31);
  } else {
    drawArm(g, -82, -220, -118, -172, -88, -134, C.uniformBase, C.skin, lw, 31);
  }

  // Right arm (story-specific acting!)
  let rx = 98, ry = -138, rcx = 118, rcy = -176;
  if (gest === "point_up") { rx = 128; ry = -322; rcx = 148; rcy = -238; }
  else if (gest === "point_right") { rx = 166; ry = -212; rcx = 126; rcy = -224; }
  else if (gest === "hush") { rx = 116; ry = -282; rcx = 144; rcy = -238; }
  else if (gest === "think") { rx = 44; ry = -290; rcx = 122; rcy = -222; }
  else if (gest === "pencil_twirl") { rx = 118; ry = -256; rcx = 142; rcy = -196; }
  else if (gest === "wave" || (o.speaking && gest === "idle")) {
    const wv = Math.sin(o.frame * 0.18) * 14;
    rx = 116; ry = -198 + wv; rcx = 132; rcy = -172;
  }
  drawArm(g, 82, -220, rcx, rcy, rx, ry, C.uniformBase, C.skin, lw, 31);

  // Held prop: twirling pencil or chai glass
  if (o.prop === "pencil" || gest === "pencil_twirl") {
    g.save();
    g.translate(rx, ry);
    g.rotate(o.frame * 0.18);
    g.fillStyle = STYLE_LOCK.hudPalette.accentAmber;
    g.strokeStyle = INK; g.lineWidth = 3.5;
    rrect(g, -46, -5, 92, 10, 3); g.fill(); g.stroke();
    g.fillStyle = "#fca5a5"; g.fillRect(-46, -5, 14, 10);
    g.restore();
  } else if (o.prop === "chai") {
    const ct = CHARACTER_REGISTRY.chacha_haru.palette;
    g.fillStyle = ct.accentPrimary; g.strokeStyle = INK; g.lineWidth = 3.6;
    rrect(g, rx - 12, ry - 32, 24, 30, 5); g.fill(); g.stroke();
  }

  // Head with subtle expressive tilt
  g.save();
  g.translate(0, -336);
  g.rotate(headTilt);
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, 0, 78, 72, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  // Ears
  for (const s of [-1, 1]) {
    g.fillStyle = C.skin; g.beginPath(); g.ellipse(s * 76, 4, 12, 18, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  if (o.lanternRim) drawRimArc(g, 0, 0, 73, "rgba(255,214,120,0.85)");
  else if (o.nightRim) drawRimArc(g, 0, 0, 73, "rgba(180,210,255,0.65)");

  drawEyesAndBrows(g, 4, -8, 26, 15, lw * 0.65, em, blink, o.lookX ?? 0.15, o.lookY ?? 0, em === "wink");
  drawMouth(g, 4, 30, 26, open, lw * 0.65, em);

  // Iconic handlebar mustache
  g.fillStyle = C.mustache!; g.strokeStyle = INK; g.lineWidth = lw * 0.6;
  for (const s of [-1, 1]) {
    g.beginPath();
    g.moveTo(4, 14);
    g.quadraticCurveTo(4 + s * 28, 4, 4 + s * 46, 20);
    g.quadraticCurveTo(4 + s * 52, 8, 4 + s * 44, 2);
    g.quadraticCurveTo(4 + s * 24, 14, 4, 22);
    g.closePath(); g.fill(); g.stroke();
  }

  // Olive beret + circular gold emblem
  g.fillStyle = C.headgear; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath();
  g.moveTo(-80, -34);
  g.bezierCurveTo(-86, -98, 88, -98, 86, -34);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = C.headgearTrim;
  g.beginPath(); g.arc(-28, -56, 13, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();

  g.restore(); // end torso breath/weight
  g.restore();
}

// ============================================================================
// MUNNA (Young nervous/energetic border jawan — reuses Gopal's palette)
// NOTE: Munna is NOT in MASTER_ASSETS.ts CHARACTER_REGISTRY; preserves existing drawMunna() design.
// ============================================================================
export function drawMunna(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.havildar_gopal.palette;
  const sc = (o.scale ?? 1) * 0.88;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.6);
  const em = o.emotion ?? "excited";
  const gest = o.gesture ?? "idle";
  const sneaking = gest === "sneak";
  const nervousJitter = em === "nervous" ? Math.sin(o.frame * 0.85) * 2.2 : 0;
  const bounce = o.speaking
    ? Math.abs(Math.sin(o.frame * 0.34)) * -10
    : sneaking
      ? Math.sin(o.frame * 0.14) * 5
      : Math.sin(o.frame * 0.1) * 2.6;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.42);
  const blink = (o.frame + 31) % 86 >= 83;
  const headTilt = ((o.headTiltDeg ?? (em === "nervous" ? Math.sin(o.frame * 0.25) * 3.5 : Math.sin(o.frame * 0.08) * 2.2)) * Math.PI) / 180;

  g.save();
  g.translate(o.x + nervousJitter, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 74, 14);

  const step = sneaking ? Math.sin(o.frame * 0.18) * 14 : 0;
  // Legs & boots (with flopping untied bootlace gag!)
  for (const s of [-1, 1]) {
    const legLift = sneaking && s === 1 ? Math.max(0, -step) : 0;
    g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
    rrect(g, s * 24 - 14 + (s === 1 ? step * 0.5 : -step * 0.5), -126 + bounce * 0.35 - legLift, 28, 104, 10);
    g.fill(); g.stroke();
    g.fillStyle = C.bootsOrLegs;
    const bootY = -28 + (o.looseBoot && s === 1 ? -4 : 0) - legLift;
    rrect(g, s * 28 - 18 + (s === 1 ? step * 0.5 : -step * 0.5), bootY, 42, 26, 7);
    g.fill(); g.stroke();
    if (o.looseBoot && s === 1) {
      const flop = Math.sin(o.frame * 0.24) * 6;
      g.strokeStyle = C.accentPrimary; g.lineWidth = 4.5; g.lineCap = "round";
      g.beginPath(); g.moveTo(28, bootY + 8); g.quadraticCurveTo(54, bootY + 28 + flop, 74, bootY + 14 - flop * 0.4); g.stroke();
    }
  }

  g.save();
  g.translate(0, bounce + (sneaking ? 14 : 0));
  if (sneaking) g.rotate(0.14);

  // Lean torso
  g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -196, 64, 82, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  rrect(g, -22, -234, 44, 18, 4); g.fill(); g.stroke();
  g.fillStyle = INK; g.font = "900 10px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("BSF", 0, -224);

  // Arms swinging excitedly / covering head / sneaking forward
  if (gest === "cover_head") {
    drawArm(g, -58, -230, -96, -310, -48, -372, C.uniformBase, C.skin, lw, 24);
    drawArm(g, 58, -230, 96, -310, 48, -372, C.uniformBase, C.skin, lw, 24);
  } else if (gest === "sneak") {
    drawArm(g, -58, -230, -76, -182, -26, -172, C.uniformBase, C.skin, lw, 24);
    drawArm(g, 58, -230, 92, -206, 128, -214, C.uniformBase, C.skin, lw, 24);
  } else {
    const wave = o.speaking || em === "nervous" ? Math.sin(o.frame * 0.36) * 26 : Math.sin(o.frame * 0.1) * 5;
    drawArm(g, -58, -230, -88, -194, -88, -162 - wave * 0.6, C.uniformBase, C.skin, lw, 24);
    drawArm(g, 58, -230, 92, -204, gest === "point_right" ? 136 : 92, gest === "point_right" ? -236 : -162 + wave, C.uniformBase, C.skin, lw, 24);
  }

  // Round youthful head + wide eyes
  g.save();
  g.translate(0, -326);
  g.rotate(headTilt);
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, 0, 68, 64, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  if (o.lanternRim) drawRimArc(g, 0, 0, 63, "rgba(255,214,120,0.85)");
  else if (o.nightRim) drawRimArc(g, 0, 0, 63, "rgba(180,210,255,0.65)");
  drawEyesAndBrows(g, 0, -6, 22, 16, lw * 0.65, em, blink, o.lookX ?? 0, o.lookY ?? 0);
  drawMouth(g, 0, 28, 22, open, lw * 0.65, em);
  if (o.sweatDrop || em === "nervous") drawSweatDrop(g, -46, -24, o.frame);

  // Slightly oversized tilted cap
  g.fillStyle = C.headgear; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -48, 64, 24, -0.08, Math.PI, Math.PI * 2); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(22, -48, 44, 9, 0.08, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();

  g.restore();
  g.restore();
}

// ============================================================================
// CHACHA HARU (Elder chai-wala — slow, suspicious, glasses, lungi, lantern)
// ============================================================================
export function drawChachaHaru(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.chacha_haru.palette;
  const ln = PROP_REGISTRY.brass_lantern;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.6);
  const breath = Math.sin(o.frame * 0.045) * 2.5;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.14);
  const blink = (o.frame + 55) % 120 >= 116;
  const em = o.emotion ?? "suspicious";
  const gest = o.gesture ?? "idle";
  const headTilt = ((o.headTiltDeg ?? Math.sin(o.frame * 0.025) * 2.2) * Math.PI) / 180;
  const glassesDrop = gest === "adjust_glasses" ? 12 : 0;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 88, 15);

  // Feet & chappals
  for (const s of [-1, 1]) {
    g.fillStyle = C.bootsOrLegs; g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    g.beginPath(); g.ellipse(s * 34, -8, 26, 11, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }

  g.save();
  g.translate(0, breath);

  // Blue-white check lungi
  const [l1, l2] = C.lungi!;
  rrect(g, -74, -148, 148, 134, 10);
  g.fillStyle = l2; g.fill();
  g.save(); g.clip();
  g.fillStyle = l1;
  for (let x = -74; x < 74; x += 26) g.fillRect(x, -150, 12, 138);
  g.globalAlpha = 0.72;
  for (let y = -148; y < -14; y += 26) g.fillRect(-74, y, 148, 10);
  g.restore();
  g.strokeStyle = INK; g.lineWidth = lw; g.stroke();

  // Cream kurta + tan vest
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.ellipse(0, -214, 78, 86, 0, 0, Math.PI * 2); g.fill();
  g.save(); g.clip();
  g.fillStyle = C.camoA!; g.fillRect(-84, -304, 62, 180);
  g.fillStyle = C.camoB!; g.fillRect(22, -304, 62, 180);
  g.restore();
  g.beginPath(); g.ellipse(0, -214, 78, 86, 0, 0, Math.PI * 2); g.stroke();

  // Yellow-brown gamchha
  const [g1, g2] = C.gamchha!;
  rrect(g, -62, -280, 32, 126, 6);
  g.fillStyle = g1; g.fill(); g.strokeStyle = INK; g.lineWidth = lw * 0.75; g.stroke();
  g.strokeStyle = g2; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-46, -278); g.lineTo(-46, -156); g.stroke();

  // Left arm
  drawArm(g, -68, -238, -96, -192, -72, -162, C.uniformBase, C.skin, lw, 26);

  // Right arm holding chai / binoculars / brass lantern / adjusting glasses
  let rx = 108, ry = -232;
  if (o.prop === "binoculars") { rx = 86; ry = -322; }
  else if (o.prop === "lantern" || gest === "lantern_lift") { rx = 124; ry = -352; }
  else if (gest === "adjust_glasses") { rx = 56; ry = -326; }
  else if (gest === "point_right") { rx = 148; ry = -244; }
  drawArm(g, 68, -238, 114, ry + 34, rx, ry, C.uniformBase, C.skin, lw, 26);

  if (o.prop === "chai") {
    g.fillStyle = C.accentPrimary; g.strokeStyle = INK; g.lineWidth = 3.5;
    rrect(g, rx - 12, ry - 34, 24, 28, 4); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,0.75)"; g.lineWidth = 3;
    const sw = Math.sin(o.frame * 0.12) * 8;
    g.beginPath(); g.moveTo(rx, ry - 40); g.quadraticCurveTo(rx - 10 + sw, ry - 58, rx + sw * 0.5, ry - 76); g.stroke();
  } else if (o.prop === "binoculars") {
    g.fillStyle = "#262b33"; g.strokeStyle = INK; g.lineWidth = 4;
    rrect(g, rx - 46, ry - 18, 52, 26, 6); g.fill(); g.stroke();
    g.fillStyle = STYLE_LOCK.hudPalette.accentCyan;
    g.beginPath(); g.arc(rx - 40, ry - 5, 7, 0, Math.PI * 2); g.fill();
  } else if (o.prop === "lantern" || gest === "lantern_lift") {
    const swing = Math.sin(o.frame * 0.08) * 0.12;
    g.save();
    g.translate(rx, ry + 4);
    g.rotate(swing);
    // Warm glow pool
    const glow = g.createRadialGradient(0, 44, 6, 0, 44, 150);
    glow.addColorStop(0, "rgba(255,224,130,0.65)");
    glow.addColorStop(0.4, "rgba(255,168,54,0.22)");
    glow.addColorStop(1, "rgba(255,168,54,0)");
    g.fillStyle = glow; g.beginPath(); g.arc(0, 44, 150, 0, Math.PI * 2); g.fill();
    g.fillStyle = ln.brassBody; g.strokeStyle = INK; g.lineWidth = 4;
    rrect(g, -22, 16, 44, 58, 8); g.fill(); g.stroke();
    g.fillStyle = ln.glassTint; rrect(g, -14, 24, 28, 38, 4); g.fill(); g.stroke();
    g.fillStyle = ln.flameOuter; g.beginPath(); g.arc(0, 46, 9 + Math.sin(o.frame * 0.35) * 1.5, 0, Math.PI * 2); g.fill();
    g.fillStyle = ln.flameCore; g.beginPath(); g.arc(0, 48, 4, 0, Math.PI * 2); g.fill();
    g.restore();
  }

  // Bald dome head + side hair tufts
  g.save();
  g.translate(0, -336);
  g.rotate(headTilt);
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, 0, 72, 66, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  if (o.lanternRim) drawRimArc(g, 0, 0, 67, "rgba(255,214,120,0.85)");
  else if (o.nightRim) drawRimArc(g, 0, 0, 67, "rgba(180,210,255,0.62)");
  for (const s of [-1, 1]) {
    g.fillStyle = C.hairOrComb; g.strokeStyle = INK; g.lineWidth = lw * 0.7;
    g.beginPath(); g.ellipse(s * 68, -8, 14, 20, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  drawEyesAndBrows(g, 0, -4, 24, 13, lw * 0.65, em, blink, o.lookX ?? 0, o.lookY ?? 0);
  // Wire round glasses low on nose (drops lower when inspecting logbook!)
  g.strokeStyle = C.accentSecondary; g.lineWidth = 4;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 24, 8 + glassesDrop, 16, 0, Math.PI * 2); g.stroke(); }
  g.beginPath(); g.moveTo(-8, 8 + glassesDrop); g.lineTo(8, 8 + glassesDrop); g.stroke();
  drawMouth(g, 0, 34, 20, open, lw * 0.6, em);
  // White elder mustache
  g.fillStyle = C.mustache!; g.strokeStyle = INK; g.lineWidth = lw * 0.55;
  for (const s of [-1, 1]) {
    g.beginPath(); g.ellipse(s * 18, 20, 22, 9, s * 0.16, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.restore();

  g.restore();
  g.restore();
}

// ============================================================================
// FAUJI MURGA (Comic relief border rooster)
// ============================================================================
export function drawFaujiMurga(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.fauji_murga.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.5);
  const strut = Math.sin(o.frame * 0.25) * 6;
  const headBob = Math.sin(o.frame * 0.22) * 3;
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.45);
  const blink = (o.frame + 19) % 95 >= 92;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 72, 12);

  // Teal-black tail plumes swaying
  for (let i = 0; i < 3; i++) {
    g.fillStyle = i % 2 === 0 ? C.camoC! : INK;
    g.strokeStyle = INK; g.lineWidth = lw * 0.8;
    g.beginPath();
    g.ellipse(-66 - i * 14, -92 - i * 18 + Math.sin(o.frame * 0.12 + i) * 4, 48, 16, -0.7 - i * 0.28, 0, Math.PI * 2);
    g.fill(); g.stroke();
  }
  // Yellow legs
  g.strokeStyle = C.bootsOrLegs; g.lineWidth = 10; g.lineCap = "round";
  g.beginPath(); g.moveTo(-14, -56); g.lineTo(-14, -6); g.moveTo(16, -56); g.lineTo(26, -20 + strut); g.stroke();

  // Cream/ochre plump body
  g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -82, 62, 50, -0.1, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.uniformBase;
  g.beginPath(); g.ellipse(18, -74, 38, 36, 0, 0, Math.PI * 2); g.fill();

  // Tricolour wing mark (flaps slightly)
  g.save();
  g.translate(-4, -84);
  g.rotate(o.speaking ? Math.sin(o.frame * 0.4) * 0.22 : 0);
  const [f0, f1, f2] = CHARACTER_REGISTRY.fauji_murga.flagColors;
  g.fillStyle = f0; g.fillRect(-12, -8, 26, 8);
  g.fillStyle = f1; g.fillRect(-12, 0, 26, 8);
  g.fillStyle = f2; g.fillRect(-12, 8, 26, 8);
  g.strokeStyle = INK; g.lineWidth = 2.4; g.strokeRect(-12, -8, 26, 24);
  g.restore();

  // Head + crimson scalloped comb & wattle
  g.save();
  g.translate(44, -142 + headBob);
  g.fillStyle = C.uniformBase; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  for (let i = 0; i < 3; i++) {
    g.beginPath(); g.arc(-16 + i * 16, -34 + (i === 1 ? -8 : 0), 14, 0, Math.PI * 2); g.fill(); g.stroke();
  }
  g.beginPath(); g.ellipse(30, 14, 7, 11, 0.2, 0, Math.PI * 2); g.fill(); g.stroke();
  // Beak
  g.fillStyle = C.skin;
  g.beginPath(); g.moveTo(28, -4); g.lineTo(62, 4 - open * 10); g.lineTo(28, 10); g.closePath(); g.fill(); g.stroke();
  if (open > 0.1) {
    g.beginPath(); g.moveTo(28, 8); g.lineTo(58, 18 + open * 10); g.lineTo(28, 18); g.closePath(); g.fill(); g.stroke();
  }
  if (blink) {
    g.strokeStyle = INK; g.lineWidth = 3.5; g.beginPath(); g.moveTo(2, -4); g.lineTo(18, -4); g.stroke();
  } else {
    g.fillStyle = WHITE; g.beginPath(); g.arc(10, -4, 10, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(14, -4, 4.5, 0, Math.PI * 2); g.fill();
    // Cheeky flat brow
    g.strokeStyle = INK; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -14); g.lineTo(22, -10); g.stroke();
  }
  g.restore();

  g.restore();
}

// Preserved export for registry completeness (NOT used in Gopal Part 1 mystery ending)
export function drawCommanderKasim(g: CanvasRenderingContext2D, o: CharDrawOpts) {
  const C = CHARACTER_REGISTRY.commander_kasim.palette;
  const sc = o.scale ?? 1;
  const lw = strokeForZoom("hero", o.zoom ?? 1, 2.8);
  const open = jawOpen(o.speaking, o.rms, o.frame, 0.2);
  const blink = o.frame % 108 >= 105;

  g.save();
  g.translate(o.x, o.y);
  g.scale(sc * (o.flipX ? -1 : 1), sc);
  drawShadow(g, 0, 0, 82, 15);
  for (const s of [-1, 1]) {
    g.fillStyle = C.camoA!; g.strokeStyle = INK; g.lineWidth = lw;
    rrect(g, s * 28 - 16, -158, 32, 108, 10); g.fill(); g.stroke();
    g.fillStyle = C.bootsOrLegs;
    rrect(g, s * 28 - 18, -78, 42, 76, 8); g.fill(); g.stroke();
  }
  g.fillStyle = C.uniformBase; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, -238, 72, 94, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.fillStyle = C.accentPrimary;
  rrect(g, 18, -280, 44, 20, 4); g.fill(); g.stroke();
  g.fillStyle = WHITE; g.font = "900 12px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText("PAK", 40, -270);
  const hy = -378;
  g.fillStyle = C.skin; g.strokeStyle = INK; g.lineWidth = lw;
  g.beginPath(); g.ellipse(0, hy, 64, 60, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  drawEyesAndBrows(g, 0, hy - 6, 22, 13, lw * 0.65, o.emotion ?? "smirk", blink);
  drawMouth(g, 0, hy + 28, 22, open, lw * 0.65, o.emotion ?? "smirk");
  g.fillStyle = C.mustache!;
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(0, hy + 14); g.quadraticCurveTo(s * 24, hy + 6, s * 40, hy + 14); g.quadraticCurveTo(s * 24, hy + 22, 0, hy + 20); g.closePath(); g.fill(); g.stroke();
  }
  g.fillStyle = C.headgear; rrect(g, -68, hy - 72, 136, 40, 12); g.fill(); g.stroke();
  g.fillStyle = C.bootsOrLegs; g.beginPath(); g.ellipse(0, hy - 32, 70, 12, 0, 0, Math.PI * 2); g.fill(); g.stroke();
  g.restore();
}
