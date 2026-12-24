// DAY 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1") PROCEDURAL 3D PROPS & CHARACTER RIGS
// STRICT QUALITY:
// - ZERO silhouette cutouts, ZERO blurry crowd clones.
// - Golden Jasoos (@gumnaam_a_333) matches soldier.ts articulated 2.5D style with
//   wide-open expressive eyes, #111111 outlines, stealth-gold suit, #FFD700 nameplate,
//   slamming open TOP SECRET: 1 JAN 2027 file, and waving Indian Tiranga option for finale.
// - Includes China Ballistic Missiles, USA Fighter Jets, Waving National Flags,
//   1 Jan 2027 Border Countdown Beacon, Empty Flank Target Markers, and Open Tank Hatch Slot.

import * as THREE from "three";
import {
  createFighterJet,
  createMissile,
  periodicBlink,
  type FighterJetHandle,
  type MissileHandle,
  type SoldierBrowMood,
  type SoldierMouthShape,
  type SoldierPose,
} from "../../kit/military";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.arc(x + w - rr, y + rr, rr, -Math.PI / 2, 0);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arc(x + w - rr, y + h - rr, rr, 0, Math.PI / 2);
  ctx.lineTo(x + rr, y + h);
  ctx.arc(x + rr, y + h - rr, rr, Math.PI / 2, Math.PI);
  ctx.lineTo(x, y + rr);
  ctx.arc(x + rr, y + rr, rr, Math.PI, Math.PI * 1.5);
  ctx.closePath();
}

function drawLimb(
  ctx: CanvasRenderingContext2D,
  p0: [number, number],
  ctrl: [number, number],
  p1: [number, number],
  width: number,
  fill: string,
  ink: string,
  outlineW = 5.5
): void {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = ink;
  ctx.lineWidth = width + outlineW * 2;
  ctx.beginPath();
  ctx.moveTo(p0[0], p0[1]);
  ctx.bezierCurveTo(
    p0[0] + (ctrl[0] - p0[0]) * 0.7,
    p0[1] + (ctrl[1] - p0[1]) * 0.7,
    p1[0] + (ctrl[0] - p1[0]) * 0.7,
    p1[1] + (ctrl[1] - p1[1]) * 0.7,
    p1[0],
    p1[1]
  );
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points: number,
  fillColor: string,
  strokeColor?: string,
  strokeW = 2
): void {
  const innerR = outerR * 0.42;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
  if (strokeColor) {
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeW;
    ctx.stroke();
  }
}

function drawTirangaInHand(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  windPhase: number,
  ink: string
): void {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(0.12);

  ctx.fillStyle = "#6E4B30";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.rect(-5, -206, 10, 276);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.moveTo(0, -228);
  ctx.lineTo(10, -205);
  ctx.lineTo(-10, -205);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const fw = 122;
  const fh = 76;
  const wy = (t: number) => Math.sin(t * 5.2 - windPhase * 4.2) * 8 * t;
  const stripeH = fh / 3;
  const cols = ["#FF9933", "#FFFFFF", "#138808"];
  for (let s = 0; s < 3; s++) {
    ctx.fillStyle = cols[s];
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const px = 5 + t * fw;
      const py = -200 + s * stripeH + wy(t);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = 10; i >= 0; i--) {
      const t = i / 10;
      const px = 5 + t * fw;
      const py = -200 + (s + 1) * stripeH + wy(t);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const cx = 5 + fw * 0.5;
  const cy = -200 + fh * 0.5 + wy(0.5);
  const cr = stripeH * 0.42;
  ctx.strokeStyle = "#000080";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(cx, cy, cr, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  for (let i = 0; i <= 12; i++) {
    const t = i / 12;
    const px = 5 + t * fw;
    const py = -200 + wy(t);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  for (let i = 12; i >= 0; i--) {
    const t = i / 12;
    const px = 5 + t * fw;
    const py = -200 + fh + wy(t);
    ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// 1. GOLDEN JASOOS (@gumnaam_a_333) STEALTH-GOLD RIG + TOP SECRET: 1 JAN 2027
// ============================================================================
export const GOLDEN_JASOOS_PALETTE = {
  stealthUniform: "#121A2B",
  stealthShade: "#0B101C",
  bootBlack: "#090D16",
  goldBright: "#FFD700",
  goldMid: "#F59E0B",
  goldDark: "#B45309",
  skin: "#C88A5B",
  skinShade: "#A67048",
  ink: "#111111",
} as const;

export interface GoldenJasoosOptions {
  pose?: SoldierPose;
  brow?: SoldierBrowMood;
  mouth?: SoldierMouthShape;
  loadout?: "secret_file" | "flag";
  blink?: number;
  frame?: number;
  fps?: number;
  blinkSeed?: number;
  fileSlamPhase?: number; // 0..1 opening slam of TOP SECRET: 1 JAN 2027
  windPhase?: number;
  position?: [number, number, number];
  scale?: number;
}

export interface GoldenJasoosHandle {
  group: THREE.Group;
  mesh: THREE.Mesh;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  update: (opts: GoldenJasoosOptions) => void;
}

export function renderGoldenJasoos2D(
  ctx: CanvasRenderingContext2D,
  options: GoldenJasoosOptions = {}
): void {
  const cx = ctx.canvas ? ctx.canvas.width * 0.5 : 256;
  const cy = ctx.canvas ? ctx.canvas.height * 0.92 : 588;
  const sc = 1.12;
  const ink = GOLDEN_JASOOS_PALETTE.ink;
  const pose = options.pose ?? "ready";
  const brow = options.brow ?? "proud";
  const mouth = options.mouth ?? "closed";
  const loadout = options.loadout ?? "secret_file";
  const frame = options.frame ?? 0;
  const windPhase = options.windPhase ?? frame * 0.08;
  const slam = clamp(options.fileSlamPhase ?? 1.0, 0, 1);
  const blink =
    options.blink !== undefined
      ? clamp(options.blink, 0, 1)
      : periodicBlink(frame, options.fps ?? 30, options.blinkSeed ?? 11);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Ground contact shadow with subtle gold halo
  const sh = ctx.createRadialGradient(0, 0, 8, 0, 0, 92);
  sh.addColorStop(0, "rgba(17, 17, 17, 0.55)");
  sh.addColorStop(0.75, "rgba(255, 215, 0, 0.22)");
  sh.addColorStop(1, "rgba(17, 17, 17, 0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(frame * 0.14) * 1.5;
  const hipL: [number, number] = [-23, -124 + bob];
  const hipR: [number, number] = [23, -124 + bob];
  const footL: [number, number] = [-33, -26];
  const footR: [number, number] = [33, -26];

  drawLimb(ctx, hipL, [-32, -74], footL, 26, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5.5);
  drawLimb(ctx, hipR, [32, -74], footR, 26, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5.5);

  for (const [kx, ky] of [
    [-30, -76],
    [30, -76],
  ] as const) {
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldMid;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, kx - 12, ky - 10, 24, 20, 6);
    ctx.fill();
    ctx.stroke();
  }

  // Gold-trimmed Thigh Holster
  ctx.save();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 18, -108 + bob, 26, 32, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.fillRect(14, -102 + bob, 32, 6);
  ctx.strokeRect(14, -102 + bob, 32, 6);
  ctx.fillRect(14, -88 + bob, 32, 5);
  ctx.strokeRect(14, -88 + bob, 32, 5);
  ctx.restore();

  // Stealth tactical boots w/ gold ankle trim
  for (const [fx, fy, dir] of [
    [footL[0], footL[1], -1],
    [footR[0], footR[1], 1],
  ] as const) {
    ctx.save();
    ctx.translate(fx, fy);
    ctx.scale(dir, 1);
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.bootBlack;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-16, -12);
    ctx.lineTo(14, -12);
    ctx.lineTo(18, 6);
    ctx.lineTo(36, 12);
    ctx.bezierCurveTo(42, 16, 40, 26, 30, 26);
    ctx.lineTo(-18, 26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
    ctx.fillRect(-14, -8, 26, 5);
    ctx.strokeRect(-14, -8, 26, 5);
    ctx.restore();
  }

  // Torso + Metallic Gold Tactical Vest
  const torsoTop = -232 + bob;
  const torsoBot = -114 + bob;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-43, torsoTop + 8);
  ctx.bezierCurveTo(-48, torsoTop - 4, 48, torsoTop - 4, 43, torsoTop + 8);
  ctx.lineTo(47, torsoBot - 14);
  ctx.bezierCurveTo(47, torsoBot + 4, -47, torsoBot + 4, -47, torsoBot - 14);
  ctx.closePath();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthUniform;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  ctx.stroke();

  const vestGrad = ctx.createLinearGradient(-38, torsoTop + 12, 38, torsoTop + 96);
  vestGrad.addColorStop(0, GOLDEN_JASOOS_PALETTE.goldBright);
  vestGrad.addColorStop(0.52, GOLDEN_JASOOS_PALETTE.goldMid);
  vestGrad.addColorStop(1, GOLDEN_JASOOS_PALETTE.goldDark);
  ctx.fillStyle = vestGrad;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.8;
  roundRectPath(ctx, -38, torsoTop + 12, 76, 84, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  roundRectPath(ctx, -30, torsoTop + 20, 60, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOLDEN JASOOS", 0, torsoTop + 31);

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  for (const px of [-29, -9, 11]) {
    roundRectPath(ctx, px, torsoTop + 52, 18, 30, 4);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldMid;
  ctx.fillRect(-46, torsoBot - 21, 92, 15);
  ctx.strokeRect(-46, torsoBot - 21, 92, 15);
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  roundRectPath(ctx, -13, torsoBot - 23, 26, 19, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Neck + High Stealth Collar
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.skinShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, -14, torsoTop - 16, 28, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  ctx.beginPath();
  ctx.moveTo(-28, torsoTop + 2);
  ctx.lineTo(-10, torsoTop - 6);
  ctx.lineTo(10, torsoTop - 6);
  ctx.lineTo(28, torsoTop + 2);
  ctx.lineTo(22, torsoTop + 16);
  ctx.lineTo(-22, torsoTop + 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Arms
  const shL: [number, number] = [-48, torsoTop + 18];
  const shR: [number, number] = [48, torsoTop + 18];
  let elbowL: [number, number] = [-74, torsoTop + 56];
  let handL: [number, number] = [-38, torsoTop + 62];
  let elbowR: [number, number] = [76, torsoTop + 54];
  let handR: [number, number] = [26, torsoTop + 66];

  if (loadout === "flag") {
    elbowL = [-74, torsoTop + 58];
    handL = [-56, torsoTop + 96];
    elbowR = [82, torsoTop + 34];
    handR = [86, torsoTop - 12];
  } else if (pose === "salute") {
    elbowR = [84, torsoTop + 18];
    handR = [56, torsoTop - 48];
  }

  drawLimb(ctx, shL, elbowL, handL, 21, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5);
  drawLimb(ctx, shR, elbowR, handR, 21, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5);

  // Gold Pauldrons
  for (const [sx, dir] of [
    [shL[0], -1],
    [shR[0], 1],
  ] as const) {
    ctx.save();
    ctx.translate(sx, shL[1] - 4);
    ctx.scale(dir, 1);
    const pGrad = ctx.createLinearGradient(-16, -18, 22, 24);
    pGrad.addColorStop(0, GOLDEN_JASOOS_PALETTE.goldBright);
    pGrad.addColorStop(1, GOLDEN_JASOOS_PALETTE.goldDark);
    ctx.fillStyle = pGrad;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, -14);
    ctx.bezierCurveTo(6, -22, 26, -6, 22, 22);
    ctx.lineTo(-8, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Gloves
  for (const [hx, hy] of [handL, handR]) {
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.bootBlack;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(hx, hy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
    ctx.fillRect(hx - 6, hy - 5, 12, 4);
  }

  // Loadout: Slamming Open TOP SECRET: 1 JAN 2027 File OR Waving Indian Tiranga
  if (loadout === "flag") {
    drawTirangaInHand(ctx, handR[0], handR[1], windPhase, ink);
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.bootBlack;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handR[0], handR[1], 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    const fx = -8;
    const fy = torsoTop + 56;
    const openScale = 0.72 + slam * 0.42;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-0.08);
    ctx.scale(openScale, openScale);

    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 82);
    aura.addColorStop(0, `rgba(255, 215, 0, ${0.45 + pulse * 0.28})`);
    aura.addColorStop(0.55, `rgba(239, 68, 68, ${0.22 + pulse * 0.16})`);
    aura.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fill();

    // Open double-spread dossier
    ctx.fillStyle = "#FDE047";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    roundRectPath(ctx, -46, -38, 92, 74, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#FFFBEB";
    ctx.lineWidth = 3;
    roundRectPath(ctx, -38, -30, 76, 58, 4);
    ctx.fill();
    ctx.stroke();

    // Red TOP SECRET stamp
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(-33, -24, 66, 15);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TOP SECRET", 0, -16);

    // 1 JAN 2027 deadline bar inside open file
    ctx.fillStyle = "#111111";
    ctx.fillRect(-33, -5, 66, 16);
    ctx.fillStyle = "#FFD700";
    ctx.font = "900 10.5px monospace";
    ctx.fillText("1 JAN 2027", 0, 3);

    // 9 DAYS badge
    ctx.fillStyle = "#EF4444";
    ctx.font = "900 9.5px sans-serif";
    ctx.fillText("9 DAYS LEFT!", 0, 20);
    ctx.restore();
  }

  // Head + Wide-Open Expressive Eyes + Brows + Mouth + Gold-Trimmed Beret
  const headX = 0;
  const headY = torsoTop - 64;
  const rx = 62;
  const ry = 56;

  ctx.save();
  ctx.translate(headX, headY);
  const traceHead = () => {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const px = rx * Math.cos(a) * (1 - 0.05 * Math.sin(a));
      const py = ry * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };
  traceHead();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.skin;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.2;
  ctx.stroke();

  for (const es of [-1, 1]) {
    ctx.fillStyle = es > 0 ? GOLDEN_JASOOS_PALETTE.skinShade : GOLDEN_JASOOS_PALETTE.skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(es * (rx + 4), 4, 10, 14, es * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.5;
  ctx.fillRect(rx - 2, -8, 9, 20);
  ctx.strokeRect(rx - 2, -8, 9, 20);

  const eyeY = -4;
  const eyeOffX = 24;
  const openH = Math.max(0.08, 1 - blink);
  for (const es of [-1, 1]) {
    const ex = es * eyeOffX;
    if (blink > 0.78) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex - 13, eyeY);
      ctx.lineTo(ex + 13, eyeY);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 14, 15.5 * openH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(ex, eyeY, 6.2 * Math.min(1, openH + 0.2), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex - 2.2, eyeY - 2.4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.2;
    ctx.lineCap = "round";
    const tilt = brow === "angry" ? es * 0.32 : brow === "shocked" ? -es * 0.22 : -es * 0.14;
    const by = brow === "shocked" ? eyeY - 28 : eyeY - 24;
    ctx.save();
    ctx.translate(ex, by);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 10, 5, 0.2, Math.PI * 0.85);
  ctx.stroke();

  const my = 31;
  ctx.lineWidth = 4.2;
  if (mouth === "closed") {
    ctx.beginPath();
    ctx.moveTo(-12, my);
    ctx.quadraticCurveTo(0, my + 4, 12, my);
    ctx.stroke();
  } else if (mouth === "wide" || mouth === "laugh") {
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my - 2, 19, 13, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouth === "round") {
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my + 2, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my + 1, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Gold-Trimmed Stealth Beret
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-69, -20);
  ctx.bezierCurveTo(-78, -74, -26, -96, 46, -86);
  ctx.bezierCurveTo(90, -78, 94, -44, 74, -24);
  ctx.bezierCurveTo(46, -16, -42, -14, -69, -20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, -23, 68, 9.5, 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.beginPath();
  ctx.arc(-26, -48, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawStar(ctx, -26, -48, 9.5, 5, "#111111");
  ctx.restore();

  // Bright Gold `#FFD700` Nameplate (`@gumnaam_a_333`) with `#111111` outline/shadow
  {
    const tag = "@gumnaam_a_333";
    const bxTop = headY - 102;
    ctx.save();
    ctx.font = "bold 25px monospace";
    const tw = ctx.measureText ? ctx.measureText(tag).width : tag.length * 15;
    const bw = Math.max(210, tw + 38);
    const bh = 44;
    const bx = -bw * 0.5;
    const by = bxTop - bh;

    ctx.fillStyle = ink;
    roundRectPath(ctx, bx + 5, by + 6, bw, bh, 16);
    ctx.fill();

    ctx.fillStyle = "#0F172A";
    ctx.strokeStyle = GOLDEN_JASOOS_PALETTE.goldBright;
    ctx.lineWidth = 4.5;
    roundRectPath(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    roundRectPath(ctx, bx - 2, by - 2, bw + 4, bh + 4, 17);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ink;
    ctx.fillText(tag, 2.5, by + bh * 0.53 + 2.5);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.strokeText(tag, 0, by + bh * 0.53);
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
    ctx.fillText(tag, 0, by + bh * 0.53);
    ctx.restore();
  }

  ctx.restore();
}

export function createGoldenJasoos(options: GoldenJasoosOptions = {}): GoldenJasoosHandle {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;

  const mat = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
  });

  const geo = new THREE.PlaneGeometry(1.6, 2.0);
  geo.translate(0, 1.0, 0);
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.name = "GoldenJasoos_gumnaam_a_333";
  group.add(mesh);

  const update = (nextOpts: GoldenJasoosOptions) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    renderGoldenJasoos2D(ctx, nextOpts);
    texture.needsUpdate = true;
  };

  update(options);
  if (options.position) group.position.set(...options.position);
  if (options.scale !== undefined) group.scale.setScalar(options.scale);

  return { group, mesh, canvas, texture, update };
}

// ============================================================================
// 2. WAVING NATIONAL FLAGS (INDIA, CHINA, PAKISTAN, USA)
// ============================================================================
export function createFlagTexture(
  country: "india" | "china" | "pakistan" | "usa"
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;

  if (country === "india") {
    const sh = h / 3;
    ctx.fillStyle = "#FF9933";
    ctx.fillRect(0, 0, w, sh);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, sh, w, sh);
    ctx.fillStyle = "#138808";
    ctx.fillRect(0, sh * 2, w, sh);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const cr = sh * 0.42;
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr);
      ctx.stroke();
    }
  } else if (country === "china") {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(0, 0, w, h);
    drawStar(ctx, w * 0.16, h * 0.26, 40, 5, "#FFDE00");
    for (const [sx, sy] of [
      [0.3, 0.12],
      [0.35, 0.22],
      [0.35, 0.35],
      [0.3, 0.46],
    ] as const) {
      drawStar(ctx, w * sx, h * sy, 14, 5, "#FFDE00");
    }
  } else if (country === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w * 0.26, h);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(w * 0.26, 0, w * 0.74, h);
    const cx = w * 0.63;
    const cy = h * 0.5;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 12, 52, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, cx + 38, cy - 22, 22, 5, "#FFFFFF");
  } else {
    const stripeH = h / 13;
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
      ctx.fillRect(0, i * stripeH, w, stripeH + 1);
    }
    const cw = w * 0.42;
    const ch = stripeH * 7;
    ctx.fillStyle = "#0A3161";
    ctx.fillRect(0, 0, cw, ch);
    for (let row = 0; row < 9; row++) {
      const cols = row % 2 === 0 ? 6 : 5;
      const y = (row + 0.8) * (ch / 9.8);
      for (let col = 0; col < cols; col++) {
        const xOff = row % 2 === 0 ? 0.55 : 1.05;
        const x = (col + xOff) * (cw / 6.1);
        drawStar(ctx, x, y, 7.2, 5, "#FFFFFF");
      }
    }
  }

  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface WavingFlagHandle {
  group: THREE.Group;
  updateWind: (phase: number) => void;
}

export function createWavingNationalFlag(
  country: "india" | "china" | "pakistan" | "usa",
  poleHeight: number,
  flagWidth = 5.4,
  flagHeight = 3.35
): WavingFlagHandle {
  const group = new THREE.Group();
  group.name = `Flag_${country}`;

  const poleMat = new THREE.MeshStandardMaterial({ color: "#383D42", roughness: 0.55, metalness: 0.72 });
  const baseMat = new THREE.MeshStandardMaterial({ color: "#4E493F", roughness: 0.9, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.35, metalness: 0.85 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 0.55, 10), baseMat);
  base.position.y = 0.275;
  base.castShadow = true;
  base.receiveShadow = true;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, poleHeight, 10), poleMat);
  pole.position.y = poleHeight * 0.5;
  pole.castShadow = true;

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.52, 8), goldMat);
  finial.position.y = poleHeight + 0.26;

  const clothGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 18, 6);
  clothGeo.translate(flagWidth * 0.5, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    map: createFlagTexture(country),
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0.08, poleHeight - flagHeight * 0.5 - 0.18, 0);
  cloth.castShadow = true;

  group.add(base, pole, finial, cloth);

  const updateWind = (phase: number) => {
    const pos = clothGeo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const t = clamp(px / flagWidth, 0, 1);
      pos.setZ(i, Math.sin(px * 1.4 - phase * 4.2 + py * 0.4) * 0.42 * t);
    }
    pos.needsUpdate = true;
    clothGeo.computeVertexNormals();
  };

  return { group, updateWind };
}

// ============================================================================
// 3. CHINA STANDING BALLISTIC MISSILE LAUNCHER
// ============================================================================
export function createStandingMissileLauncher(serial: string, scale = 3.1): THREE.Group {
  const root = new THREE.Group();
  root.name = `ChinaBallisticMissile_${serial}`;

  const padMat = new THREE.MeshStandardMaterial({ color: "#2B302C", roughness: 0.85, metalness: 0.5 });
  const accentMat = new THREE.MeshStandardMaterial({ color: "#4D544A", roughness: 0.8, metalness: 0.45 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.72 });

  const pad = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.55, 2.4), padMat);
  pad.position.y = 0.275;
  pad.castShadow = true;
  pad.receiveShadow = true;
  pad.add(new THREE.LineSegments(new THREE.EdgesGeometry(pad.geometry), inkLine));

  const erector = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.6, 0.52), accentMat);
  erector.position.set(0, 1.9, -0.78);
  erector.castShadow = true;
  erector.add(new THREE.LineSegments(new THREE.EdgesGeometry(erector.geometry), inkLine));

  const missile: MissileHandle = createMissile({
    serial,
    isFiring: false,
    inkOutlines: true,
    scale,
  });
  missile.group.rotation.x = Math.PI / 2;
  missile.group.position.set(0, 1.2 * scale + 0.55, 0.08);

  root.add(pad, erector, missile.group);
  return root;
}

// ============================================================================
// 4. AMERICA FIGHTER JET (USA Star Roundel + Wingtip Contrails)
// ============================================================================
export interface UsaJetHandle {
  group: THREE.Group;
  jet: FighterJetHandle;
  updateFlight: (timeSec: number, throttle?: number) => void;
}

function createUsaRoundelTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0A3161";
  ctx.fillRect(0, 40, 256, 48);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(10, 48, 236, 32);
  ctx.fillStyle = "#B22234";
  ctx.fillRect(10, 58, 236, 12);
  ctx.fillStyle = "#0A3161";
  ctx.beginPath();
  ctx.arc(128, 64, 50, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 6;
  ctx.stroke();
  drawStar(ctx, 128, 64, 42, 5, "#FFFFFF");
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createUsaFighterJet(scale = 0.86): UsaJetHandle {
  const jet = createFighterJet({
    camoColors: ["#535C66", "#353C45", "#7B8794", "#22272E"],
    unitCode: "USA-22",
    afterburner: 1.2,
    inkOutlines: true,
    roughness: 0.78,
  });

  const roundelMat = new THREE.MeshBasicMaterial({
    map: createUsaRoundelTexture(),
    transparent: true,
    side: THREE.DoubleSide,
  });
  for (const side of [-1, 1] as const) {
    const wTop = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.9), roundelMat);
    wTop.position.set(side * 3.85, 0.14, 3.1);
    wTop.rotation.x = -Math.PI / 2;
    jet.airframe.add(wTop);

    const wBot = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.9), roundelMat);
    wBot.position.set(side * 3.85, -0.09, 3.1);
    wBot.rotation.x = Math.PI / 2;
    jet.airframe.add(wBot);
  }

  const contrails: THREE.Mesh[] = [];
  const contrailGeo = new THREE.ConeGeometry(0.16, 20.0, 8);
  contrailGeo.rotateX(-Math.PI / 2);
  contrailGeo.translate(0, 0, 10.0);
  const contrailMat = new THREE.MeshBasicMaterial({
    color: "#F1F5F9",
    transparent: true,
    opacity: 0.7,
    side: THREE.DoubleSide,
  });
  for (const side of [-1, 1] as const) {
    const trail = new THREE.Mesh(contrailGeo, contrailMat);
    trail.position.set(side * 6.14, 0.02, 5.1);
    jet.airframe.add(trail);
    contrails.push(trail);
  }

  jet.group.scale.setScalar(scale);

  return {
    group: jet.group,
    jet,
    updateFlight: (timeSec: number, throttle = 1.0) => {
      jet.setFlightState({
        throttle,
        afterburner: 1.05 + throttle * 0.3,
        canardDeflection: Math.sin(timeSec * 3.2) * 0.06,
        time: timeSec,
      });
      contrails.forEach((m, idx) => {
        const s = 0.9 + Math.sin(timeSec * 14 + idx * 1.5) * 0.12;
        m.scale.set(s, s, 0.9 + throttle * 0.25);
      });
    },
  };
}

// ============================================================================
// 5. BORDER GLOWING COUNTDOWN BEACON ("ATTACK: 1 JAN 2027 • 9 DAYS")
// ============================================================================
export interface CountdownBeaconHandle {
  group: THREE.Group;
  update: (frame: number) => void;
}

export function createBorderCountdownBeacon(): CountdownBeaconHandle {
  const group = new THREE.Group();
  group.name = "BorderCountdownBeacon_1Jan2027";

  const steelMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.55, metalness: 0.72 });
  const redBeaconMat = new THREE.MeshBasicMaterial({ color: "#EF4444" });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.8 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.42, 1.2), steelMat);
  base.position.y = 0.21;
  base.add(new THREE.LineSegments(new THREE.EdgesGeometry(base.geometry), inkLine));
  group.add(base);

  for (const px of [-0.95, 0.95]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 0.2), steelMat);
    post.position.set(px, 1.8, 0);
    post.add(new THREE.LineSegments(new THREE.EdgesGeometry(post.geometry), inkLine));
    group.add(post);
  }

  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 448;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, c.width - 24, c.height - 24);
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, c.width - 56, c.height - 56);

  ctx.fillStyle = "#DC2626";
  ctx.fillRect(46, 46, c.width - 92, 82);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 44px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("THREAT COUNTDOWN", c.width / 2, 87);

  ctx.fillStyle = "#FFD700";
  ctx.font = "900 72px Impact, Arial Black, sans-serif";
  ctx.fillText("ATTACK: 1 JAN 2027", c.width / 2, 224);

  ctx.fillStyle = "#EF4444";
  roundRectPath(ctx, 134, 304, 500, 92, 18);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 50px Impact, Arial Black, sans-serif";
  ctx.fillText("ONLY 9 DAYS LEFT!", c.width / 2, 351);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.85, 1.68, 0.2),
    new THREE.MeshStandardMaterial({ color: "#111827", roughness: 0.45, metalness: 0.6 })
  );
  board.position.set(0, 2.45, 0);
  board.add(new THREE.LineSegments(new THREE.EdgesGeometry(board.geometry), inkLine));
  group.add(board);

  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.66, 1.52),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(0, 2.45, 0.11);
  group.add(screen);

  const beacons: THREE.Mesh[] = [];
  for (const bx of [-1.15, 1.15]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), redBeaconMat);
    lamp.position.set(bx, 3.44, 0);
    group.add(lamp);
    beacons.push(lamp);
  }

  return {
    group,
    update: (frame: number) => {
      const flash = Math.sin(frame * 0.45) > 0;
      redBeaconMat.color.set(flash ? "#EF4444" : "#7F1D1D");
      beacons.forEach((b) => b.scale.setScalar(flash ? 1.25 : 0.88));
    },
  };
}

// ============================================================================
// 6. SCENE 3 EMPTY FLANK GLOWING TARGET MARKERS ("NEEDED: 1,00,000 FAUJI")
// ============================================================================
export interface FlankTargetRigHandle {
  group: THREE.Group;
  update: (frame: number, revealFrame: number) => void;
}

export function createFlankTargetMarkerRig(slotTag: string): FlankTargetRigHandle {
  const group = new THREE.Group();
  group.name = `TargetSlot_${slotTag}`;

  const ringMat = new THREE.MeshBasicMaterial({
    color: "#FFD700",
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const outerRing = new THREE.Mesh(new THREE.RingGeometry(0.62, 0.84, 28), ringMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = 0.08;
  group.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.RingGeometry(0.28, 0.42, 24),
    new THREE.MeshBasicMaterial({ color: "#FF9933", side: THREE.DoubleSide })
  );
  innerRing.rotation.x = -Math.PI / 2;
  innerRing.position.y = 0.09;
  group.add(innerRing);

  const beamMat = new THREE.MeshBasicMaterial({
    color: "#FFD700",
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide,
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 1.9, 18, 1, true), beamMat);
  beam.position.y = 1.02;
  group.add(beam);

  // Floating tactical card above target marker
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0F172A";
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 8;
  roundRectPath(ctx, 8, 8, 240, 80, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 32px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(slotTag, 128, 50);

  const tagTex = new THREE.CanvasTexture(c);
  tagTex.colorSpace = THREE.SRGBColorSpace;
  const tagMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 0.5),
    new THREE.MeshBasicMaterial({ map: tagTex, transparent: true, side: THREE.DoubleSide })
  );
  tagMesh.position.y = 2.18;
  group.add(tagMesh);

  return {
    group,
    update: (frame: number, revealFrame: number) => {
      if (frame < revealFrame) {
        group.visible = false;
        return;
      }
      group.visible = true;
      const age = frame - revealFrame;
      const pop = clamp(age / 8, 0.1, 1);
      const pulse = 1 + Math.sin(frame * 0.28 + revealFrame) * 0.08;
      group.scale.setScalar(pop);
      outerRing.scale.setScalar(pulse);
      beamMat.opacity = 0.25 + 0.14 * Math.sin(frame * 0.25 + revealFrame);
      tagMesh.position.y = 2.15 + Math.sin(frame * 0.18 + revealFrame) * 0.06;
    },
  };
}

// ============================================================================
// 7. SCENE 4 OPEN TANK COMMANDER TURRET HATCH + GLOWING GOLDEN SLOT
// ============================================================================
export interface CommanderHatchHandle {
  group: THREE.Group;
  update: (frame: number) => void;
}

export function createCommanderHatchHighlight(): CommanderHatchHandle {
  const group = new THREE.Group();
  group.name = "CommanderTurretHatch_GoldenSlot";
  // Cupola coordinates inside tank.turret: [0.56, 0.96, 0.18]
  group.position.set(0.56, 0.96, 0.18);

  const armorMat = new THREE.MeshStandardMaterial({ color: "#424824", roughness: 0.78, metalness: 0.45 });
  const goldGlowMat = new THREE.MeshBasicMaterial({
    color: "#FFD700",
    transparent: true,
    opacity: 0.92,
    side: THREE.DoubleSide,
  });
  const beamMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    transparent: true,
    opacity: 0.36,
    side: THREE.DoubleSide,
  });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.85 });

  // Open circular hatch dark interior cavity + glowing gold rim collar
  const cavity = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.28, 0.08, 20),
    new THREE.MeshBasicMaterial({ color: "#090B0E" })
  );
  cavity.position.y = 0.03;
  group.add(cavity);

  const goldCollar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.045, 10, 24), goldGlowMat);
  goldCollar.rotation.x = Math.PI / 2;
  goldCollar.position.y = 0.06;
  group.add(goldCollar);

  // Hinged Armored Hatch Lid swung open 112° at rear hinge
  const hatchHinge = new THREE.Group();
  hatchHinge.position.set(0, 0.06, -0.32);
  hatchHinge.rotation.x = -1.92;
  const hatchLid = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 18), armorMat);
  hatchLid.position.set(0, 0.03, 0.32);
  hatchLid.add(new THREE.LineSegments(new THREE.EdgesGeometry(hatchLid.geometry), inkLine));
  hatchHinge.add(hatchLid);
  group.add(hatchHinge);

  // Glowing Golden Slot Vertical Light Column
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.27, 1.35, 20, 1, true), beamMat);
  beam.position.y = 0.72;
  group.add(beam);

  // Rotating Golden Target Reticle Halo
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 8, 28), goldGlowMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.92;
  group.add(halo);

  return {
    group,
    update: (frame: number) => {
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.26);
      beamMat.opacity = 0.28 + pulse * 0.22;
      halo.position.y = 0.85 + Math.sin(frame * 0.22) * 0.08;
      halo.scale.setScalar(0.95 + pulse * 0.14);
      goldCollar.scale.setScalar(1.0 + pulse * 0.06);
    },
  };
}

// ============================================================================
// 8. INDIAN CAMP & REAR-YARD TACTICAL PROPS (FILLING ALL EMPTY SPACES)
// ============================================================================
function addInkBox(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 30), inkLine));
  parent.add(m);
  return m;
}

function createCamoCanvasTexture(baseHex: string, patchHexA: string, patchHexB: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  let s = 4201;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 42; i++) {
    ctx.fillStyle = i % 2 === 0 ? patchHexA : patchHexB;
    ctx.beginPath();
    ctx.ellipse(rand() * 256, rand() * 256, 18 + rand() * 34, 12 + rand() * 22, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCrateStencilTexture(label: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#4B5636";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#2E3520";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 120);
  ctx.fillStyle = "#343D24";
  ctx.fillRect(10, 56, 236, 16);
  ctx.fillStyle = "#FACC15";
  ctx.font = "900 28px monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(label, 128, 36);
  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText("INDIA ARMY", 128, 96);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createCampWatchtower(): THREE.Group {
  const group = new THREE.Group();
  group.name = "IndiaCampWatchtower";
  const steelMat = new THREE.MeshStandardMaterial({ color: "#4A3B2C", roughness: 0.78, metalness: 0.6 });
  const bagMat = new THREE.MeshStandardMaterial({ color: "#8A7B5F", roughness: 0.92, metalness: 0.04 });
  const roofMat = new THREE.MeshStandardMaterial({ color: "#3B342A", roughness: 0.75, metalness: 0.5 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.72 });

  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.95, 0.95]) {
      addInkBox(group, new THREE.BoxGeometry(0.14, 5.4, 0.14), steelMat, inkLine, [sx * 0.85, 2.7, sz * 0.85]);
    }
  }
  for (const by of [1.4, 2.9, 4.4]) {
    addInkBox(group, new THREE.BoxGeometry(1.75, 0.09, 0.09), steelMat, inkLine, [0, by, 0.82]);
    addInkBox(group, new THREE.BoxGeometry(1.75, 0.09, 0.09), steelMat, inkLine, [0, by, -0.82]);
    addInkBox(group, new THREE.BoxGeometry(0.09, 0.09, 1.75), steelMat, inkLine, [-0.82, by, 0]);
    addInkBox(group, new THREE.BoxGeometry(0.09, 0.09, 1.75), steelMat, inkLine, [0.82, by, 0]);
  }
  addInkBox(group, new THREE.BoxGeometry(2.35, 0.18, 2.35), roofMat, inkLine, [0, 5.3, 0]);
  addInkBox(group, new THREE.BoxGeometry(2.1, 0.82, 2.1), bagMat, inkLine, [0, 5.8, 0]);
  for (const sx of [-0.95, 0.95]) {
    for (const sz of [-0.95, 0.95]) {
      addInkBox(group, new THREE.BoxGeometry(0.1, 1.1, 0.1), steelMat, inkLine, [sx, 6.72, sz]);
    }
  }
  addInkBox(group, new THREE.BoxGeometry(2.6, 0.12, 2.6), roofMat, inkLine, [0, 7.3, 0], [0.06, 0, 0]);
  return group;
}

export function createCamoCampTent(): THREE.Group {
  const group = new THREE.Group();
  group.name = "CamoCampTent";
  const camoTex = createCamoCanvasTexture("#5A6642", "#3D472B", "#7E7452");
  const tentMat = new THREE.MeshStandardMaterial({ map: camoTex, roughness: 0.92, metalness: 0.02 });
  const trimMat = new THREE.MeshStandardMaterial({ color: "#2D3321", roughness: 0.88 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.72 });

  addInkBox(group, new THREE.BoxGeometry(3.8, 1.55, 5.0), tentMat, inkLine, [0, 0.78, 0]);
  const roofGeo = new THREE.CylinderGeometry(2.15, 2.15, 5.2, 3);
  roofGeo.rotateX(Math.PI / 2);
  roofGeo.rotateZ(Math.PI);
  roofGeo.scale(1.0, 0.56, 1.0);
  addInkBox(group, roofGeo, tentMat, inkLine, [0, 1.76, 0]);
  // Dark doorway & guy-posts
  addInkBox(group, new THREE.BoxGeometry(1.15, 1.25, 0.1), trimMat, inkLine, [0, 0.64, 2.52]);
  return group;
}

export function createAmmoCrateStack(): THREE.Group {
  const group = new THREE.Group();
  group.name = "AmmoCrateStack";
  const tex1 = createCrateStencilTexture("125mm HE");
  const tex2 = createCrateStencilTexture("7.62mm");
  const mat1 = new THREE.MeshStandardMaterial({ map: tex1, roughness: 0.85, metalness: 0.12 });
  const mat2 = new THREE.MeshStandardMaterial({ map: tex2, roughness: 0.85, metalness: 0.12 });
  const drumMat = new THREE.MeshStandardMaterial({ color: "#364028", roughness: 0.65, metalness: 0.35 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.78 });

  addInkBox(group, new THREE.BoxGeometry(1.15, 0.62, 0.76), mat1, inkLine, [-0.35, 0.31, 0]);
  addInkBox(group, new THREE.BoxGeometry(1.1, 0.56, 0.72), mat2, inkLine, [0.42, 0.28, 0.38], [0, 0.28, 0]);
  addInkBox(group, new THREE.BoxGeometry(0.95, 0.52, 0.68), mat1, inkLine, [-0.25, 0.88, 0.06], [0, -0.18, 0]);
  // Military fuel drum beside crates
  addInkBox(group, new THREE.CylinderGeometry(0.28, 0.28, 0.86, 14), drumMat, inkLine, [0.92, 0.43, -0.32]);
  return group;
}

export function createMilitarySupplyTruck(): THREE.Group {
  const group = new THREE.Group();
  group.name = "IndiaMilitarySupplyTruck";
  const bodyTex = createCamoCanvasTexture("#4E5B39", "#374227", "#6B6746");
  const bodyMat = new THREE.MeshStandardMaterial({ map: bodyTex, roughness: 0.82, metalness: 0.22 });
  const tarpMat = new THREE.MeshStandardMaterial({ color: "#686248", roughness: 0.94, metalness: 0.04 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.3, metalness: 0.55 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#181A17", roughness: 0.9 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.8 });

  // Chassis & Cab
  addInkBox(group, new THREE.BoxGeometry(2.1, 0.36, 5.2), wheelMat, inkLine, [0, 0.52, 0]);
  addInkBox(group, new THREE.BoxGeometry(2.08, 1.35, 1.65), bodyMat, inkLine, [0, 1.38, 1.75]);
  addInkBox(group, new THREE.BoxGeometry(1.75, 0.52, 0.08), glassMat, inkLine, [0, 1.58, 2.58]);
  // Covered Cargo Bed
  addInkBox(group, new THREE.BoxGeometry(2.16, 0.68, 3.35), bodyMat, inkLine, [0, 1.04, -0.82]);
  addInkBox(group, new THREE.BoxGeometry(2.12, 1.15, 3.28), tarpMat, inkLine, [0, 1.92, -0.82]);

  // 6x6 Heavy Off-road Wheels
  for (const sx of [-1.05, 1.05]) {
    for (const wz of [1.75, -0.35, -1.75]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.32, 16), wheelMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.48, wz);
      wheel.castShadow = true;
      wheel.add(new THREE.LineSegments(new THREE.EdgesGeometry(wheel.geometry, 28), inkLine));
      group.add(wheel);
    }
  }
  return group;
}

export interface RadarDishHandle {
  group: THREE.Group;
  update: (timeSec: number) => void;
}

export function createTacticalRadarDish(): RadarDishHandle {
  const group = new THREE.Group();
  group.name = "IndiaTacticalRadar";
  const metalMat = new THREE.MeshStandardMaterial({ color: "#3D4732", roughness: 0.72, metalness: 0.45 });
  const dishMat = new THREE.MeshStandardMaterial({ color: "#94A3B8", roughness: 0.5, metalness: 0.6 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.8 });

  addInkBox(group, new THREE.BoxGeometry(1.7, 0.85, 1.7), metalMat, inkLine, [0, 0.425, 0]);
  addInkBox(group, new THREE.CylinderGeometry(0.22, 0.32, 1.8, 12), metalMat, inkLine, [0, 1.7, 0]);

  const head = new THREE.Group();
  head.position.set(0, 2.7, 0);
  addInkBox(head, new THREE.BoxGeometry(0.65, 0.45, 0.55), metalMat, inkLine, [0, 0, 0]);
  const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.25, 0.42, 16), dishMat);
  dish.rotation.x = Math.PI * 0.36;
  dish.position.set(0, 0.32, 0.36);
  dish.castShadow = true;
  dish.add(new THREE.LineSegments(new THREE.EdgesGeometry(dish.geometry, 28), inkLine));
  head.add(dish);
  group.add(head);

  return {
    group,
    update: (timeSec: number) => {
      head.rotation.y = Math.sin(timeSec * 0.9) * 1.1;
    },
  };
}

export function createSandbagAndWirePost(): THREE.Group {
  const group = new THREE.Group();
  group.name = "SandbagAndWirePost";
  const bagMat = new THREE.MeshStandardMaterial({ color: "#8A7B5F", roughness: 0.94, metalness: 0.02 });
  const wireMat = new THREE.MeshStandardMaterial({ color: "#4A3B2C", roughness: 0.78, metalness: 0.65 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.72 });

  // Stacked burlap sandbag row
  for (let row = 0; row < 3; row++) {
    const count = 4 - row;
    for (let i = 0; i < count; i++) {
      const bx = (i - (count - 1) * 0.5) * 0.66;
      addInkBox(group, new THREE.BoxGeometry(0.62, 0.24, 0.38), bagMat, inkLine, [bx, 0.12 + row * 0.22, 0]);
    }
  }
  // Concertina barbed wire coils right in front of sandbags
  for (let k = -2; k <= 2; k++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 16), wireMat);
    ring.position.set(k * 0.42, 0.34, 0.55);
    ring.rotation.y = 0.28;
    group.add(ring);
  }
  return group;
}

export function createCampGroundDetails(): THREE.Group {
  const group = new THREE.Group();
  group.name = "CampGroundTrackDetails";
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);
  ctx.fillStyle = "rgba(62, 52, 36, 0.28)";
  for (let y = 0; y < 512; y += 22) {
    ctx.fillRect(140, y, 52, 10);
    ctx.fillRect(320, y, 52, 10);
  }
  for (let i = 0; i < 24; i++) {
    ctx.fillStyle = i % 2 === 0 ? "rgba(138, 123, 95, 0.22)" : "rgba(74, 62, 42, 0.18)";
    ctx.beginPath();
    ctx.ellipse(((i * 97) % 440) + 36, ((i * 139) % 440) + 36, 26, 16, i * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const patchMat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
  });
  for (const [px, pz, rot] of [
    [-5.0, 4.2, 0.15],
    [4.8, 3.8, -0.2],
    [-2.5, -2.5, 0.08],
    [3.5, -4.5, -0.14],
    [0.0, 1.2, 0.05],
  ] as const) {
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), patchMat);
    plane.rotation.x = -Math.PI / 2;
    plane.rotation.z = rot;
    plane.position.set(px, 0.06, pz);
    group.add(plane);
  }
  return group;
}
