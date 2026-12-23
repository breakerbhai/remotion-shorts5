// DAY 5 ("INDIA KI FAUJ - DAY 5") PROCEDURAL 3D FX, GOLDEN JASOOS RIG, RUSSIAN SU-57 JETS & TOP DONOR BILLBOARD
// Uses src/kit/military/ assets + procedural CanvasTextures + #111111 comic-ink outlines.

import * as THREE from "three";
import {
  createFighterJet,
  periodicBlink,
  type FighterJetHandle,
  type SoldierBrowMood,
  type SoldierMouthShape,
  type SoldierPose,
} from "../../kit/military";
import type { TopDonorRow } from "./crowdLayout";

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

// ============================================================================
// 1. GOLDEN JASOOS (@gumnaam_a_333) DEDICATED STEALTH + METALLIC GOLD RIG
//    - Stealth dark-navy/black base uniform (#0F172A / #182235)
//    - Metallic golden tactical vest, gold shoulder guards, gold belt/holster
//    - Gold-trimmed tactical beret/helmet + glowing Top Secret file w/ gold emblem
//    - Nameplate text `@gumnaam_a_333` in bright `#FFD700` with `#111111` ink outline/shadow
// ============================================================================
export interface GoldenJasoosOptions {
  pose?: SoldierPose;
  brow?: SoldierBrowMood;
  mouth?: SoldierMouthShape;
  blink?: number;
  frame?: number;
  fps?: number;
  blinkSeed?: number;
  fileOpenPhase?: number;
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

export const GOLDEN_JASOOS_PALETTE = {
  stealthUniform: "#121A2B",
  stealthShade: "#0B101C",
  stealthHighlight: "#1E293B",
  bootBlack: "#090D16",
  goldBright: "#FFD700",
  goldMid: "#F59E0B",
  goldDark: "#B45309",
  skin: "#C88A5B",
  skinShade: "#A67048",
  ink: "#111111",
} as const;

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
  const frame = options.frame ?? 0;
  const blink =
    options.blink !== undefined
      ? clamp(options.blink, 0, 1)
      : periodicBlink(frame, options.fps ?? 30, options.blinkSeed ?? 9);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.18);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Ground contact shadow with subtle gold halo rim
  const sh = ctx.createRadialGradient(0, 0, 8, 0, 0, 92);
  sh.addColorStop(0, "rgba(17, 17, 17, 0.55)");
  sh.addColorStop(0.75, "rgba(255, 215, 0, 0.22)");
  sh.addColorStop(1, "rgba(17, 17, 17, 0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  const bob = Math.sin(frame * 0.12) * 1.5;
  const hipL: [number, number] = [-23, -124 + bob];
  const hipR: [number, number] = [23, -124 + bob];
  const footL: [number, number] = [-33, -26];
  const footR: [number, number] = [33, -26];

  // Stealth dark-navy/black legs
  drawLimb(ctx, hipL, [-32, -74], footL, 26, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5.5);
  drawLimb(ctx, hipR, [32, -74], footR, 26, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5.5);

  // Gold tactical knee pads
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

  // Gold-trimmed Thigh Drop-Leg Holster on right leg
  ctx.save();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  roundRectPath(ctx, 18, -108 + bob, 26, 32, 5);
  ctx.fill();
  ctx.stroke();
  // Gold holster straps & clasp
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.fillRect(14, -102 + bob, 32, 6);
  ctx.strokeRect(14, -102 + bob, 32, 6);
  ctx.fillRect(14, -88 + bob, 32, 5);
  ctx.strokeRect(14, -88 + bob, 32, 5);
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldDark;
  roundRectPath(ctx, 24, -99 + bob, 14, 10, 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Stealth tactical boots with gold toe/lace trim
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
    // Gold ankle buckle accent
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
    ctx.fillRect(-14, -8, 26, 5);
    ctx.strokeRect(-14, -8, 26, 5);
    ctx.restore();
  }

  // Stealth Dark-Navy/Black Torso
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

  // Metallic Golden Tactical Vest (layered gradient plate-carrier)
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

  // Vest tactical armor ribbing & dark chest emblem
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  roundRectPath(ctx, -30, torsoTop + 20, 60, 22, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.font = "bold 12px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOLDEN JASOOS", 0, torsoTop + 31);

  // Metallic gold chest utility pouches
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  for (const px of [-29, -9, 11]) {
    roundRectPath(ctx, px, torsoTop + 52, 18, 30, 4);
    ctx.fill();
    ctx.stroke();
  }

  // Gold Tactical Belt & Heavy Gold Buckle
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldMid;
  ctx.fillRect(-46, torsoBot - 21, 92, 15);
  ctx.strokeRect(-46, torsoBot - 21, 92, 15);
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  roundRectPath(ctx, -13, torsoBot - 23, 26, 19, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.fillRect(-5, torsoBot - 17, 10, 7);
  ctx.restore();

  // Neck + High Stealth Collar with Gold Piping
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.skinShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, -14, torsoTop - 16, 28, 24, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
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

  // Arms holding glowing Top Secret File in front-left/chest
  const shL: [number, number] = [-48, torsoTop + 18];
  const shR: [number, number] = [48, torsoTop + 18];
  const elbowL: [number, number] = [-74, torsoTop + 56];
  const handL: [number, number] = [-38, torsoTop + 62];
  const elbowR: [number, number] = pose === "salute" ? [84, torsoTop + 18] : [76, torsoTop + 54];
  const handR: [number, number] = pose === "salute" ? [56, torsoTop - 48] : [22, torsoTop + 66];

  drawLimb(ctx, shL, elbowL, handL, 21, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5);
  drawLimb(ctx, shR, elbowR, handR, 21, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5);

  // Armored Gold Shoulder Guards (Pauldrons)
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
    // Gold shoulder chevron stripe
    ctx.fillStyle = GOLDEN_JASOOS_PALETTE.stealthShade;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(14, 6);
    ctx.lineTo(12, 13);
    ctx.lineTo(-4, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Stealth black tactical gloves with gold knuckle trim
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

  // Glowing Open Top Secret File with Crisp Gold Emblem held in hands!
  {
    const fx = -10;
    const fy = torsoTop + 56;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-0.1);

    // Subtle crisp aura glow behind the Top Secret file (no CSS blur)
    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 68);
    aura.addColorStop(0, `rgba(255, 215, 0, ${0.42 + pulse * 0.22})`);
    aura.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.fill();

    // Back dossier folder (rich gold-manila)
    ctx.fillStyle = "#FDE047";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    roundRectPath(ctx, -38, -32, 76, 62, 6);
    ctx.fill();
    ctx.stroke();

    // Open inner secret intelligence sheet
    ctx.fillStyle = "#FFFBEB";
    ctx.lineWidth = 3;
    roundRectPath(ctx, -30, -24, 60, 48, 4);
    ctx.fill();
    ctx.stroke();

    // Red TOP SECRET stamp bar
    ctx.fillStyle = "#DC2626";
    ctx.fillRect(-25, -19, 50, 13);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 9px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("TOP SECRET", 0, -12);

    // Crisp Gold Crest Emblem in center of file
    ctx.fillStyle = ink;
    ctx.beginPath();
    ctx.arc(0, 9, 13, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, 0, 9, 9.5, 5, GOLDEN_JASOOS_PALETTE.goldBright);
    ctx.restore();
  }

  // Head + Expressive Eyes + Lip-Sync + Gold-Trimmed Tactical Beret/Helmet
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

  // Ears + Stealth Comms Earpiece w/ Gold Antenna Tip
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

  // Expressive Eyes & Brows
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
    const tilt = brow === "angry" ? es * 0.32 : -es * 0.14;
    ctx.save();
    ctx.translate(ex, eyeY - 24);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Nose & Mouth (`talk()` lip-sync)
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

  // Gold-Trimmed Stealth Tactical Beret/Helmet Hybrid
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

  // Bright Metallic Gold Tactical Trim Band around beret/helmet rim
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.ellipse(0, -23, 68, 9.5, 0.03, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gold Winged Crest Emblem on Headgear
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.goldBright;
  ctx.beginPath();
  ctx.arc(-26, -48, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawStar(ctx, -26, -48, 9.5, 5, "#111111");
  ctx.restore();

  // Bright Golden Nameplate (`@gumnaam_a_333`) with `#FFD700` text & crisp `#111111` ink outline/shadow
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

    // Hard comic-ink drop shadow
    ctx.fillStyle = ink;
    roundRectPath(ctx, bx + 5, by + 6, bw, bh, 16);
    ctx.fill();

    // Stealth dark-navy pill with bright gold border
    ctx.fillStyle = "#0F172A";
    ctx.strokeStyle = GOLDEN_JASOOS_PALETTE.goldBright;
    ctx.lineWidth = 4.5;
    roundRectPath(ctx, bx, by, bw, bh, 16);
    ctx.fill();
    ctx.stroke();

    // Outer ink outline on pill
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    roundRectPath(ctx, bx - 2, by - 2, bw + 4, bh + 4, 17);
    ctx.stroke();

    // Nameplate text `@gumnaam_a_333` in bright #FFD700 with crisp #111111 ink outline + shadow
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
// 2. RUSSIAN SU-57 FIGHTER JET (Russian Tricolor Markings + Wingtip Contrails)
// ============================================================================
export interface RussianJetHandle {
  group: THREE.Group;
  jet: FighterJetHandle;
  updateFlight: (timeSec: number, throttle?: number) => void;
}

function createRussianMarkingTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d")!;
  // Russian White / Blue / Red Tricolor Flag + Red Star
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, 256, 54);
  ctx.fillStyle = "#0039A6";
  ctx.fillRect(0, 54, 256, 54);
  ctx.fillStyle = "#D52B1E";
  ctx.fillRect(0, 108, 256, 52);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 152);
  drawStar(ctx, 128, 80, 32, 5, "#D52B1E", "#FFFFFF", 4);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createRussianStarRoundelTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  drawStar(ctx, 64, 64, 52, 5, "#FFFFFF", "#111111", 4);
  drawStar(ctx, 64, 64, 42, 5, "#D52B1E", "#0039A6", 3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createRussianSu57Jet(scale = 0.88): RussianJetHandle {
  const jet = createFighterJet({
    camoColors: ["#455260", "#2A3440", "#738496", "#1A2129"],
    unitCode: "RU-57",
    afterburner: 1.25,
    inkOutlines: true,
    roughness: 0.78,
  });

  const tricolorMat = new THREE.MeshBasicMaterial({
    map: createRussianMarkingTexture(),
    side: THREE.DoubleSide,
  });
  const starMat = new THREE.MeshBasicMaterial({
    map: createRussianStarRoundelTexture(),
    transparent: true,
    side: THREE.DoubleSide,
  });

  // Russian Tricolor markings on canted twin vertical tails & dorsal spine
  for (const side of [-1, 1] as const) {
    const tailFlag = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.72), tricolorMat);
    tailFlag.position.set(side * 1.44, 1.38, 6.45);
    tailFlag.rotation.y = side > 0 ? Math.PI / 2 : -Math.PI / 2;
    tailFlag.rotation.x = side * 0.24;
    jet.airframe.add(tailFlag);

    // Russian Red Star roundels on upper & lower main wings
    const wingStarTop = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), starMat);
    wingStarTop.position.set(side * 3.85, 0.14, 3.1);
    wingStarTop.rotation.x = -Math.PI / 2;
    jet.airframe.add(wingStarTop);

    const wingStarBottom = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 1.45), starMat);
    wingStarBottom.position.set(side * 3.85, -0.09, 3.1);
    wingStarBottom.rotation.x = Math.PI / 2;
    jet.airframe.add(wingStarBottom);
  }

  // Dorsal Tricolor Banner Strip
  const spineFlag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.65), tricolorMat);
  spineFlag.position.set(0, 0.78, 1.2);
  spineFlag.rotation.x = -Math.PI / 2;
  jet.airframe.add(spineFlag);

  // Crisp Wingtip Contrail Ribbons behind both wingtips (x = ±6.14, y = 0.02, z = 4.3 -> +24)
  const contrailMeshes: THREE.Mesh[] = [];
  const contrailGeo = new THREE.ConeGeometry(0.18, 22.0, 8);
  contrailGeo.rotateX(-Math.PI / 2);
  contrailGeo.translate(0, 0, 11.0);
  const contrailMat = new THREE.MeshBasicMaterial({
    color: "#F1F5F9",
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  for (const side of [-1, 1] as const) {
    const trail = new THREE.Mesh(contrailGeo, contrailMat);
    trail.position.set(side * 6.14, 0.02, 5.1);
    jet.airframe.add(trail);
    contrailMeshes.push(trail);
  }

  jet.group.scale.setScalar(scale);

  return {
    group: jet.group,
    jet,
    updateFlight: (timeSec: number, throttle = 1.0) => {
      jet.setFlightState({
        throttle,
        afterburner: 1.05 + throttle * 0.35,
        canardDeflection: Math.sin(timeSec * 3.2) * 0.06,
        time: timeSec,
      });
      contrailMeshes.forEach((m, idx) => {
        const s = 0.9 + Math.sin(timeSec * 14 + idx * 1.5) * 0.12;
        m.scale.set(s, s, 0.92 + throttle * 0.25);
      });
    },
  };
}

// ============================================================================
// 3. TALLEST BORDER TOP DONOR BILLBOARD (Height 14.8m > Watchtower 7.5m & Tiranga 6.2m)
//    - Glowing gold-and-navy tactical steel billboard near the border behind Hero
//    - #1 Top Slot: Large glowing Crown + Circular Instagram DP + @top_supporter + UPDATES DAILY
//    - Slots #2-#5: Clean stacked donor list below
// ============================================================================
export interface TopDonorBoardHandle {
  group: THREE.Group;
  update: (frame: number) => void;
}

function drawGoldCrown(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number
): void {
  ctx.save();
  ctx.translate(cx, cy);
  const grad = ctx.createLinearGradient(0, -h * 0.6, 0, h * 0.5);
  grad.addColorStop(0, "#FFF3B0");
  grad.addColorStop(0.4, "#FFD700");
  grad.addColorStop(1, "#D97706");
  ctx.fillStyle = grad;
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";

  ctx.beginPath();
  ctx.moveTo(-w * 0.45, h * 0.45);
  ctx.lineTo(-w * 0.5, -h * 0.35);
  ctx.lineTo(-w * 0.22, h * 0.05);
  ctx.lineTo(0, -h * 0.52);
  ctx.lineTo(w * 0.22, h * 0.05);
  ctx.lineTo(w * 0.5, -h * 0.35);
  ctx.lineTo(w * 0.45, h * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Crown base band & ruby/sapphire jewels
  ctx.fillStyle = "#B45309";
  ctx.fillRect(-w * 0.44, h * 0.25, w * 0.88, h * 0.2);
  ctx.strokeRect(-w * 0.44, h * 0.25, w * 0.88, h * 0.2);

  for (const [jx, jy, col] of [
    [-w * 0.5, -h * 0.38, "#FFD700"],
    [0, -h * 0.54, "#EF4444"],
    [w * 0.5, -h * 0.38, "#FFD700"],
  ] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(jx, jy, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function createDonorBoardTexture(donors: readonly TopDonorRow[]): THREE.CanvasTexture {
  const W = 1024;
  const H = 1536;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;

  // Deep Tactical Navy Board Background
  const bg = ctx.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, "#0A152E");
  bg.addColorStop(0.5, "#102145");
  bg.addColorStop(1, "#091228");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Subtle tactical grid lines
  ctx.strokeStyle = "rgba(255, 215, 0, 0.08)";
  ctx.lineWidth = 2;
  for (let gx = 0; gx < W; gx += 64) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, H);
    ctx.stroke();
  }
  for (let gy = 0; gy < H; gy += 64) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(W, gy);
    ctx.stroke();
  }

  // Outer Gold + Ink Tactical Border
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 16;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  // Top Header Banner
  const hdrGrad = ctx.createLinearGradient(44, 44, W - 44, 180);
  hdrGrad.addColorStop(0, "#F59E0B");
  hdrGrad.addColorStop(0.5, "#FFD700");
  hdrGrad.addColorStop(1, "#F59E0B");
  ctx.fillStyle = hdrGrad;
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 6;
  roundRectPath(ctx, 44, 44, W - 88, 134, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#111111";
  ctx.font = "900 56px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BORDER TOP DONOR BOARD", W * 0.5, 96);
  ctx.font = "bold 28px sans-serif";
  ctx.fillStyle = "#1E293B";
  ctx.fillText("TALLEST HONOR WALL • INDIA KI FAUJ", W * 0.5, 148);

  // #1 TOP SLOT SPOTLIGHT CARD (y = 204..760)
  ctx.fillStyle = "#162A56";
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 8;
  roundRectPath(ctx, 52, 206, W - 104, 540, 26);
  ctx.fill();
  ctx.stroke();

  // #1 Rank Badge & UPDATES DAILY Tag
  ctx.fillStyle = "#FFD700";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 5;
  roundRectPath(ctx, 78, 228, 186, 56, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#111111";
  ctx.font = "900 32px sans-serif";
  ctx.fillText("#1 KING", 171, 257);

  ctx.fillStyle = "#16A34A";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 5;
  roundRectPath(ctx, W - 368, 228, 290, 56, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 28px sans-serif";
  ctx.fillText("UPDATES DAILY", W - 223, 257);

  // Large Glowing Golden Crown above Instagram DP
  drawGoldCrown(ctx, W * 0.5, 315, 165, 92);

  // Circular Instagram DP Slot with Double Gold Frame
  const dpX = W * 0.5;
  const dpY = 485;
  const dpR = 116;
  ctx.fillStyle = "#0B1325";
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.arc(dpX, dpY, dpR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stylized Instagram Avatar Silhouette + "IG DP" Emblem inside circle
  ctx.fillStyle = "#FFD700";
  ctx.beginPath();
  ctx.arc(dpX, dpY - 26, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(dpX, dpY + 62, 62, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#111111";
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 4;
  roundRectPath(ctx, dpX - 78, dpY + 72, 156, 40, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 22px sans-serif";
  ctx.fillText("INSTA DP", dpX, dpY + 93);

  // @top_supporter Hero Handle
  ctx.fillStyle = "#111111";
  ctx.font = "900 56px monospace";
  ctx.fillText(donors[0]?.handle ?? "@top_supporter", dpX + 4, 672);
  ctx.fillStyle = "#FFD700";
  ctx.fillText(donors[0]?.handle ?? "@top_supporter", dpX, 668);

  ctx.fillStyle = "#E2E8F0";
  ctx.font = "bold 26px sans-serif";
  ctx.fillText("YOUR INSTAGRAM DP & NAME WITH CROWN HERE", dpX, 718);

  // SLOTS #2–#5 STACKED LIST (y = 776..1460)
  donors.slice(1, 5).forEach((row, idx) => {
    const ry = 780 + idx * 168;
    ctx.fillStyle = idx % 2 === 0 ? "#0F2042" : "#132750";
    ctx.strokeStyle = "#F59E0B";
    ctx.lineWidth = 5;
    roundRectPath(ctx, 56, ry, W - 112, 146, 20);
    ctx.fill();
    ctx.stroke();

    // Rank badge
    ctx.fillStyle = "#FFD700";
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 4;
    roundRectPath(ctx, 80, ry + 34, 82, 78, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#111111";
    ctx.font = "900 40px sans-serif";
    ctx.fillText(`#${row.rank}`, 121, ry + 75);

    // Mini Circular IG DP slot
    ctx.fillStyle = "#091228";
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(224, ry + 73, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#94A3B8";
    ctx.beginPath();
    ctx.arc(224, ry + 62, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(224, ry + 98, 24, Math.PI, Math.PI * 2);
    ctx.fill();

    // Donor Handle
    ctx.textAlign = "left";
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 36px monospace";
    const clippedHandle = row.handle.length > 18 ? `${row.handle.slice(0, 17)}…` : row.handle;
    ctx.fillText(clippedHandle, 290, ry + 75);

    // Contribution Badge
    ctx.textAlign = "center";
    ctx.fillStyle = "#1E3A8A";
    ctx.strokeStyle = "#FFD700";
    ctx.lineWidth = 3.5;
    roundRectPath(ctx, W - 260, ry + 42, 180, 62, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFD700";
    ctx.font = "900 28px sans-serif";
    ctx.fillText(row.amount, W - 170, ry + 74);
  });

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createTopDonorBillboard(donors: readonly TopDonorRow[]): TopDonorBoardHandle {
  const group = new THREE.Group();
  group.name = "TallestBorderTopDonorBoard";

  const steelMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.55, metalness: 0.72 });
  const navyFrameMat = new THREE.MeshStandardMaterial({ color: "#0B162C", roughness: 0.48, metalness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({
    color: "#FFD700",
    emissive: "#B45309",
    emissiveIntensity: 0.45,
    roughness: 0.28,
    metalness: 0.85,
  });
  const concreteMat = new THREE.MeshStandardMaterial({ color: "#64748B", roughness: 0.9, metalness: 0.08 });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.78 });

  // Heavy twin tower foundation + lattice pillars rising 13.8m (taller than 7.5m watchtower)
  for (const lx of [-2.1, 2.1]) {
    const footing = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.7, 1.35), concreteMat);
    footing.position.set(lx, 0.35, 0);
    footing.castShadow = true;
    footing.receiveShadow = true;
    footing.add(new THREE.LineSegments(new THREE.EdgesGeometry(footing.geometry), inkLine));
    group.add(footing);

    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 13.0, 0.46), steelMat);
    pillar.position.set(lx, 6.5, -0.22);
    pillar.castShadow = true;
    pillar.add(new THREE.LineSegments(new THREE.EdgesGeometry(pillar.geometry), inkLine));
    group.add(pillar);
  }

  // Structural cross-beams
  for (const cy of [1.6, 3.2, 4.8]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.22, 0.26), steelMat);
    beam.position.set(0, cy, -0.22);
    beam.add(new THREE.LineSegments(new THREE.EdgesGeometry(beam.geometry), inkLine));
    group.add(beam);
  }

  // Massive Gold-and-Navy Tactical Billboard Frame (5.8m wide x 8.5m tall, centered at y = 9.0m)
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(5.95, 8.65, 0.46), navyFrameMat);
  frameBack.position.set(0, 9.0, 0);
  frameBack.castShadow = true;
  frameBack.add(new THREE.LineSegments(new THREE.EdgesGeometry(frameBack.geometry), inkLine));
  group.add(frameBack);

  // Glowing Metallic Gold Outer Rim Molding
  const topRim = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.26, 0.56), goldMat);
  topRim.position.set(0, 13.35, 0.04);
  const botRim = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.26, 0.56), goldMat);
  botRim.position.set(0, 4.65, 0.04);
  const leftRim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 8.95, 0.56), goldMat);
  leftRim.position.set(-2.98, 9.0, 0.04);
  const rightRim = new THREE.Mesh(new THREE.BoxGeometry(0.26, 8.95, 0.56), goldMat);
  rightRim.position.set(2.98, 9.0, 0.04);
  group.add(topRim, botRim, leftRim, rightRim);

  // Towering Golden Crown Spire at Top (reaches y = 14.8m — tallest landmark at the border!)
  const spireBase = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.42, 0.45), goldMat);
  spireBase.position.set(0, 13.7, 0.04);
  const spireCenter = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.15, 4), goldMat);
  spireCenter.rotation.y = Math.PI / 4;
  spireCenter.position.set(0, 14.35, 0.04);
  const spireLeft = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 4), goldMat);
  spireLeft.rotation.y = Math.PI / 4;
  spireLeft.position.set(-0.95, 14.15, 0.04);
  const spireRight = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.78, 4), goldMat);
  spireRight.rotation.y = Math.PI / 4;
  spireRight.position.set(0.95, 14.15, 0.04);
  group.add(spireBase, spireCenter, spireLeft, spireRight);

  // Crisp High-Res Illuminated Donor Board Display Face
  const tex = createDonorBoardTexture(donors);
  const screenMat = new THREE.MeshStandardMaterial({
    map: tex,
    emissive: new THREE.Color("#FFFFFF"),
    emissiveMap: tex,
    emissiveIntensity: 0.42,
    roughness: 0.35,
    metalness: 0.05,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(5.55, 8.2), screenMat);
  screen.position.set(0, 9.0, 0.25);
  group.add(screen);

  // Perimeter Marquee Gold Beacon Bulbs
  const bulbMat = new THREE.MeshBasicMaterial({ color: "#FFF3B0" });
  const bulbs: THREE.Mesh[] = [];
  for (let bx = -2.6; bx <= 2.61; bx += 0.65) {
    for (const by of [4.65, 13.35]) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), bulbMat);
      b.position.set(bx, by, 0.36);
      group.add(b);
      bulbs.push(b);
    }
  }

  return {
    group,
    update: (frame: number) => {
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);
      goldMat.emissiveIntensity = frame >= 720 && frame < 900 ? 0.55 + pulse * 0.45 : 0.3;
      screenMat.emissiveIntensity = frame >= 720 && frame < 900 ? 0.52 + pulse * 0.14 : 0.34;
      bulbs.forEach((b, idx) => {
        const on = ((Math.floor(frame / 4) + idx) % 3) === 0;
        b.scale.setScalar(on ? 1.25 : 0.8);
      });
    },
  };
}

// ============================================================================
// 4. INSTANCED CROWD SILHOUETTE TEXTURE
// ============================================================================
export function createCrowdSilhouetteTexture(side: "india" | "enemy"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;

  const uniform = side === "india" ? "#6C7D52" : "#5D6657";
  const gear = side === "india" ? "#465532" : "#3E453B";
  const ink = "#1C1E1B";

  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";

  ctx.fillStyle = uniform;
  ctx.fillRect(38, 146, 18, 88);
  ctx.strokeRect(38, 146, 18, 88);
  ctx.fillRect(72, 146, 18, 88);
  ctx.strokeRect(72, 146, 18, 88);

  ctx.fillRect(32, 76, 64, 74);
  ctx.strokeRect(32, 76, 64, 74);

  ctx.fillStyle = gear;
  ctx.beginPath();
  ctx.arc(64, 48, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "#242723";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(22, 118);
  ctx.lineTo(106, 82);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
