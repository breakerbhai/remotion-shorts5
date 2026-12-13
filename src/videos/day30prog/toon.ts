// Segment Zero / Rick's Clips 2.5D Billboard Character Rig
// Uses src/utils/segmentZeroStyle.ts (#FCF9F4 bean head, #E2D3DB right-side shadow, #160C0E outline)
// Hero outfit: brown leather aviator helmet + cyan goggles, teal open coat, animated yellow-black striped scarf,
// curved stick arms/legs, small dark mittens, brown laced boots, swappable expressions + RMS lip-sync.
import { SEGMENT_ZERO_PALETTE, drawSegmentZeroHead, type SegZeroEyeMode, type SegZeroMouthMode } from "../../utils/segmentZeroStyle";

export type HeroExpr = "smug" | "shocked" | "happy" | "determined";
export type HeroPose = "stand" | "balance" | "lean" | "wave" | "holdCard" | "summon" | "stiff" | "tpose" | "cheer";

export interface HeroRigOpts {
  expr: HeroExpr;
  pose: HeroPose;
  walkPhase?: number;
  scarfWave?: number;
  mouthOpen?: number;
  blink?: boolean;
  headTilt?: number;
  bodyLean?: number;
  squashY?: number;
  armRaise?: number;
}

const INK = SEGMENT_ZERO_PALETTE.ink;

function drawCurvedLimb(
  g: CanvasRenderingContext2D,
  x0: number, y0: number,
  cx: number, cy: number,
  x1: number, y1: number,
  w: number,
  col = INK,
) {
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = col;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(x0, y0);
  g.quadraticCurveTo(cx, cy, x1, y1);
  g.stroke();
}

function drawBoot(g: CanvasRenderingContext2D, x: number, y: number, dir: number, u: number) {
  g.save();
  g.translate(x, y);
  g.fillStyle = SEGMENT_ZERO_PALETTE.bootsBrown;
  g.strokeStyle = INK;
  g.lineWidth = 5.5 * u;
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(-12 * u, -24 * u);
  g.lineTo(10 * u, -24 * u);
  g.lineTo(14 * u, 2 * u);
  g.lineTo(26 * u * dir, 6 * u);
  g.lineTo(24 * u * dir, 16 * u);
  g.lineTo(-14 * u, 16 * u);
  g.closePath();
  g.fill();
  g.stroke();
  // Cross laces
  g.strokeStyle = "#f2e6d8";
  g.lineWidth = 2.4 * u;
  for (let i = 0; i < 3; i++) {
    const ly = (-18 + i * 7) * u;
    g.beginPath();
    g.moveTo(-5 * u, ly); g.lineTo(6 * u, ly + 4 * u);
    g.moveTo(6 * u, ly); g.lineTo(-5 * u, ly + 4 * u);
    g.stroke();
  }
  g.restore();
}

function drawMitten(g: CanvasRenderingContext2D, x: number, y: number, u: number) {
  g.fillStyle = "#3a251c";
  g.strokeStyle = INK;
  g.lineWidth = 4.5 * u;
  g.beginPath();
  g.arc(x, y, 12 * u, 0, Math.PI * 2);
  g.fill();
  g.stroke();
}

function drawAviatorHelmet(g: CanvasRenderingContext2D, cx: number, cy: number, rx: number, ry: number, u: number, tilt: number) {
  g.save();
  g.translate(cx, cy);
  g.rotate(tilt);

  // Ear flaps
  for (const s of [-1, 1]) {
    g.fillStyle = SEGMENT_ZERO_PALETTE.capBrown;
    g.strokeStyle = INK;
    g.lineWidth = 6.5 * u;
    g.beginPath();
    g.roundRect(s * rx * 0.86 - 14 * u, -ry * 0.25, 28 * u, ry * 0.72, 10 * u);
    g.fill();
    g.stroke();
    // Cream fleece lining
    g.fillStyle = "#efe6d8";
    g.beginPath();
    g.roundRect(s * rx * 0.82 - 7 * u, -ry * 0.16, 14 * u, ry * 0.54, 6 * u);
    g.fill();
    g.stroke();
  }

  // Aviator dome lifted cleanly above brows/eyes to avoid helmet-face crowding
  g.fillStyle = SEGMENT_ZERO_PALETTE.capBrown;
  g.strokeStyle = INK;
  g.lineWidth = 7.5 * u;
  g.beginPath();
  g.ellipse(0, -ry * 0.42, rx * 1.03, ry * 0.66, 0, Math.PI * 0.95, Math.PI * 2.05);
  g.quadraticCurveTo(0, -ry * 0.22, -rx * 1.02, -ry * 0.36);
  g.closePath();
  g.fill();
  g.stroke();

  // Seam lines
  g.lineWidth = 3.5 * u;
  g.beginPath();
  g.moveTo(0, -ry * 1.06);
  g.quadraticCurveTo(-12 * u, -ry * 0.72, -8 * u, -ry * 0.34);
  g.moveTo(0, -ry * 1.06);
  g.quadraticCurveTo(18 * u, -ry * 0.72, 14 * u, -ry * 0.34);
  g.stroke();

  // Goggles band
  g.fillStyle = "#36251a";
  g.lineWidth = 5 * u;
  g.beginPath();
  g.roundRect(-rx * 0.96, -ry * 0.64, rx * 1.92, 22 * u, 8 * u);
  g.fill();
  g.stroke();

  // Cyan goggle lenses
  for (const s of [-1, 1]) {
    const gx = s * rx * 0.36;
    const gy = -ry * 0.53;
    g.fillStyle = "#5c4a3c";
    g.beginPath(); g.arc(gx, gy, 24 * u, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "#88d4d8";
    g.beginPath(); g.arc(gx, gy, 16 * u, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = "rgba(255,255,255,0.6)";
    g.beginPath(); g.arc(gx - 5 * u, gy - 5 * u, 5 * u, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

export function drawSegmentZeroHero(g: CanvasRenderingContext2D, opts: HeroRigOpts): void {
  const {
    expr, pose, walkPhase = 0, scarfWave = 0, mouthOpen = 0,
    blink = false, headTilt = 0, bodyLean = 0, squashY = 1, armRaise = 0,
  } = opts;

  const u = 1.0; // Design space 1024x1024, centered at x = 512, sole at y = 960
  const cx = 512;
  const soleY = 960;
  const hipY = soleY - 210 * squashY;
  const torsoH = 225 * squashY;
  const shoulderY = hipY - torsoH;
  const headRy = 148;
  const headRx = 162;
  const headCy = shoulderY - headRy * 0.72; // no neck!

  g.save();

  // 1. Legs (curved noodle stick legs + brown laced boots)
  const stride = pose === "stiff" || pose === "tpose" ? 0 : Math.sin(walkPhase * Math.PI * 2) * 28;
  const liftL = pose === "balance" ? -18 : Math.max(0, Math.sin(walkPhase * Math.PI * 2)) * 22;
  const liftR = pose === "balance" ? -12 : Math.max(0, -Math.sin(walkPhase * Math.PI * 2)) * 22;

  const footLX = cx - 44 + stride * 0.4;
  const footLY = soleY - 16 - liftL;
  const footRX = cx + 44 - stride * 0.4;
  const footRY = soleY - 16 - liftR;

  const bowL = pose === "stiff" ? 0 : -14;
  const bowR = pose === "stiff" ? 0 : 14;
  drawCurvedLimb(g, cx - 36, hipY - 10, cx - 44 + bowL, (hipY + footLY) * 0.5, footLX, footLY - 10, 14 * u);
  drawCurvedLimb(g, cx + 36, hipY - 10, cx + 44 + bowR, (hipY + footRY) * 0.5, footRX, footRY - 10, 14 * u);
  drawBoot(g, footLX, footLY, -1, 0.95);
  drawBoot(g, footRX, footRY, 1, 0.95);

  // Body lean around hip
  g.translate(cx, hipY);
  g.rotate(bodyLean);
  g.translate(-cx, -hipY);

  // 2. Back arms (before torso) or front arms depending on pose
  const drawArm = (side: -1 | 1) => {
    const sx = cx + side * 82;
    const sy = shoulderY + 34;
    let ex = sx + side * 48;
    let ey = sy + 64;
    let hx = sx + side * 34;
    let hy = sy + 132;

    if (pose === "tpose" || pose === "balance") {
      ex = sx + side * 78;
      ey = sy - 10;
      hx = sx + side * 155;
      hy = sy - (pose === "balance" ? 28 : 4);
    } else if (pose === "wave" && side < 0) {
      ex = sx - 68; ey = sy - 30;
      hx = sx - 96; hy = sy - 115 + Math.sin(scarfWave * 4) * 16;
    } else if (pose === "cheer" || pose === "summon") {
      const k = pose === "cheer" ? 1 : armRaise;
      ex = sx + side * 72;
      ey = sy - 24 * k;
      hx = sx + side * (58 - 20 * k);
      hy = sy - 118 * k + 110 * (1 - k);
    } else if (pose === "holdCard") {
      if (side > 0) {
        ex = sx + 68; ey = sy + 12;
        hx = sx + 126; hy = sy - 18;
      } else {
        ex = sx - 44; ey = sy + 52;
        hx = sx - 18; hy = sy + 92;
      }
    } else if (pose === "lean") {
      ex = sx + side * 56; ey = sy + 54;
      hx = sx + side * 18; hy = sy + 124;
    } else if (pose === "stiff") {
      ex = sx + side * 18; ey = sy + 66;
      hx = sx + side * 26; hy = sy + 132;
    }

    drawCurvedLimb(g, sx, sy, ex, ey, hx, hy, 13.5 * u);
    drawMitten(g, hx, hy, 0.92);
  };

  drawArm(-1);
  drawArm(1);

  // 3. Narrow Bell Teal Coat (0.6x headWidth = ~195px wide) with baked dark edge shade & lapels
  const coatTopW = 86;
  const coatBotW = 114;
  g.save();
  g.beginPath();
  g.moveTo(cx - coatTopW, shoulderY + 12);
  g.lineTo(cx + coatTopW, shoulderY + 12);
  g.quadraticCurveTo(cx + coatBotW + 10, hipY - 35, cx + coatBotW, hipY + 18);
  g.quadraticCurveTo(cx, hipY + 40, cx - coatBotW, hipY + 18);
  g.quadraticCurveTo(cx - coatBotW - 10, hipY - 35, cx - coatTopW, shoulderY + 12);
  g.closePath();

  const cg = g.createLinearGradient(cx - coatBotW, 0, cx + coatBotW, 0);
  cg.addColorStop(0, SEGMENT_ZERO_PALETTE.coatTeal);
  cg.addColorStop(0.68, SEGMENT_ZERO_PALETTE.coatTeal);
  cg.addColorStop(1, "#1e5666"); // baked x0.68 shadow edge
  g.fillStyle = cg;
  g.fill();
  g.lineWidth = 8.5;
  g.strokeStyle = INK;
  g.lineJoin = "round";
  g.stroke();

  // Cream coat collar lapels & pocket slits
  g.fillStyle = "#eae4d6";
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(cx - 82, shoulderY + 12); g.lineTo(cx - 22, shoulderY + 52); g.lineTo(cx - 64, shoulderY + 72); g.closePath();
  g.fill(); g.stroke();
  g.beginPath();
  g.moveTo(cx + 82, shoulderY + 12); g.lineTo(cx + 22, shoulderY + 52); g.lineTo(cx + 64, shoulderY + 72); g.closePath();
  g.fill(); g.stroke();
  // Pocket slits
  g.strokeStyle = INK; g.lineWidth = 4.5;
  g.beginPath();
  g.moveTo(cx - 72, hipY - 56); g.lineTo(cx - 56, hipY - 12);
  g.moveTo(cx + 72, hipY - 56); g.lineTo(cx + 56, hipY - 12);
  g.stroke();
  g.restore();

  // 4. Animated Yellow-and-Black Striped Scarf
  const waveDx = pose === "stiff" ? 0 : Math.sin(scarfWave * 3.2) * 26;
  const waveDx2 = pose === "stiff" ? 0 : Math.cos(scarfWave * 2.5) * 18;
  // Trailing tail
  g.save();
  g.fillStyle = SEGMENT_ZERO_PALETTE.scarfYellow;
  g.strokeStyle = INK;
  g.lineWidth = 6.5;
  g.lineJoin = "round";
  g.beginPath();
  g.moveTo(cx + 16, shoulderY + 26);
  g.quadraticCurveTo(cx + 42 + waveDx, shoulderY + 95, cx + 28 + waveDx * 1.4, shoulderY + 195);
  g.lineTo(cx + 66 + waveDx * 1.4, shoulderY + 192);
  g.quadraticCurveTo(cx + 80 + waveDx, shoulderY + 95, cx + 56, shoulderY + 24);
  g.closePath();
  g.fill(); g.stroke();
  // Scarf stripes
  g.strokeStyle = "#b57c16"; g.lineWidth = 3.5;
  for (let i = 1; i <= 5; i++) {
    const sy = shoulderY + 28 + i * 28;
    const dx = waveDx * (i / 5) * 1.1;
    g.beginPath(); g.moveTo(cx + 22 + dx, sy); g.lineTo(cx + 64 + dx, sy - 4); g.stroke();
  }
  // Collar wrap
  g.fillStyle = SEGMENT_ZERO_PALETTE.scarfYellow;
  g.strokeStyle = INK; g.lineWidth = 6.5;
  g.beginPath();
  g.roundRect(cx - 52 + waveDx2 * 0.1, shoulderY + 4, 118, 34, 14);
  g.fill(); g.stroke();
  g.restore();

  // 5. Head (#FCF9F4 + #E2D3DB shadow + #160C0E outline + expressions + lip-sync) + Aviator Helmet
  const eyeMode: SegZeroEyeMode = blink
    ? "blink"
    : expr === "shocked"
      ? "shock"
      : expr === "happy"
        ? "happy"
        : "halfOval";

  const mouthMode: SegZeroMouthMode = mouthOpen > 0.22
    ? "grin"
    : expr === "shocked"
      ? "o"
      : expr === "happy"
        ? "grin"
        : expr === "determined"
          ? "neutral"
          : "smirk";

  drawSegmentZeroHead(g, cx, headCy, headRx, headRy, eyeMode, mouthMode, headTilt);
  drawAviatorHelmet(g, cx, headCy, headRx, headRy, 1.0, headTilt);

  g.restore();
}

/** Background Soldier / Crew / Crowd Stick Character in Segment Zero Style */
export function drawSegmentZeroExtra(
  g: CanvasRenderingContext2D,
  coatCol: string,
  hatCol: string,
  expr: "smug" | "sad" | "cheer" | "monocle",
  flat2d = false,
): void {
  const cx = 512, soleY = 960, hipY = 740, shoulderY = 535, headCy = 415;
  // Legs
  drawCurvedLimb(g, cx - 34, hipY, cx - 38, 845, cx - 42, soleY - 16, 13);
  drawCurvedLimb(g, cx + 34, hipY, cx + 38, 845, cx + 42, soleY - 16, 13);
  drawBoot(g, cx - 42, soleY - 16, -1, 0.85);
  drawBoot(g, cx + 42, soleY - 16, 1, 0.85);
  // Arms
  const armY = expr === "cheer" ? shoulderY - 95 : shoulderY + 130;
  drawCurvedLimb(g, cx - 74, shoulderY + 25, cx - 102, shoulderY + 55, cx - 86, armY, 12);
  drawCurvedLimb(g, cx + 74, shoulderY + 25, cx + 102, shoulderY + 55, cx + 86, armY, 12);
  drawMitten(g, cx - 86, armY, 0.82);
  drawMitten(g, cx + 86, armY, 0.82);
  // Coat
  g.fillStyle = coatCol; g.strokeStyle = INK; g.lineWidth = 8;
  g.beginPath(); g.roundRect(cx - 78, shoulderY, 156, 220, 42); g.fill(); g.stroke();
  // Head
  if (flat2d) {
    g.fillStyle = "#e6b89c"; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.ellipse(cx, headCy, 125, 118, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = INK;
    g.beginPath(); g.arc(cx - 38, headCy - 12, 10, 0, Math.PI * 2); g.arc(cx + 38, headCy - 12, 10, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.beginPath();
    if (expr === "sad") g.arc(cx, headCy + 52, 28, Math.PI * 1.15, Math.PI * 1.85);
    else g.arc(cx, headCy + 24, 28, 0.15, Math.PI - 0.15);
    g.stroke();
  } else {
    drawSegmentZeroHead(g, cx, headCy, 138, 126, expr === "cheer" ? "happy" : "halfOval", expr === "cheer" ? "grin" : "smirk", 0);
    g.fillStyle = hatCol; g.strokeStyle = INK; g.lineWidth = 7;
    g.beginPath(); g.ellipse(cx, headCy - 66, 136, 68, 0, Math.PI, Math.PI * 2); g.closePath(); g.fill(); g.stroke();
    if (expr === "monocle") {
      g.strokeStyle = "#f4c430"; g.lineWidth = 5;
      g.beginPath(); g.arc(cx + 38, headCy - 14, 26, 0, Math.PI * 2); g.stroke();
    }
  }
}
