// DAY 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK") 3D PROPS & CHARACTER RIGS
// Reuses existing camp props & flags from day6india/fx.ts and builds crisp ink-outlined
// BrahMos Mobile Launcher, S-400 Air Defence TELAR+Radar, Agni-5 ICBM w/ Golden Lock Hologram,
// Tactical Milestone Board, and Day 7 Golden Jasoos (@gumnaam_a_333) Mission Brief rig.

import * as THREE from "three";
import {
  createMissile,
  periodicBlink,
  type MissileHandle,
  type SoldierBrowMood,
  type SoldierMouthShape,
  type SoldierPose,
} from "../../kit/military";
import {
  GOLDEN_JASOOS_PALETTE,
  createAmmoCrateStack,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createMilitarySupplyTruck,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  createWavingNationalFlag,
  type RadarDishHandle,
  type WavingFlagHandle,
} from "../day6india/fx";

export {
  GOLDEN_JASOOS_PALETTE,
  createAmmoCrateStack,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createMilitarySupplyTruck,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  createWavingNationalFlag,
  type RadarDishHandle,
  type WavingFlagHandle,
};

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

function addInkMesh(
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
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), inkLine));
  parent.add(m);
  return m;
}

function makeStenciledCardTexture(
  title: string,
  subtitle: string,
  bgHex: string,
  borderHex: string,
  textHex: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = borderHex;
  ctx.lineWidth = 14;
  ctx.strokeRect(8, 8, 496, 176);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 5;
  ctx.strokeRect(2, 2, 508, 188);
  ctx.fillStyle = textHex;
  ctx.font = "900 56px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(title, 256, 74);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 30px sans-serif";
  ctx.fillText(subtitle, 256, 138);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 1. DAY 7 GOLDEN JASOOS (@gumnaam_a_333) — MISSION BRIEF FOLDER EDITION
// ============================================================================
export interface Day7GoldenJasoosOptions {
  pose?: SoldierPose;
  brow?: SoldierBrowMood;
  mouth?: SoldierMouthShape;
  blink?: number;
  frame?: number;
  fps?: number;
  blinkSeed?: number;
  fileSlamPhase?: number; // 0..1 opening slam of MISSION BRIEF: 25,000 JAWAN
  position?: [number, number, number];
  scale?: number;
}

export interface Day7GoldenJasoosHandle {
  group: THREE.Group;
  mesh: THREE.Mesh;
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
  update: (opts: Day7GoldenJasoosOptions) => void;
}

export function renderDay7GoldenJasoos2D(
  ctx: CanvasRenderingContext2D,
  options: Day7GoldenJasoosOptions = {}
): void {
  const cx = ctx.canvas ? ctx.canvas.width * 0.5 : 256;
  const cy = ctx.canvas ? ctx.canvas.height * 0.92 : 588;
  const sc = 1.12;
  const ink = GOLDEN_JASOOS_PALETTE.ink;
  const pose = options.pose ?? "ready";
  const brow = options.brow ?? "proud";
  const mouth = options.mouth ?? "closed";
  const frame = options.frame ?? 0;
  const slam = clamp(options.fileSlamPhase ?? 1.0, 0, 1);
  const blink =
    options.blink !== undefined
      ? clamp(options.blink, 0, 1)
      : periodicBlink(frame, options.fps ?? 30, options.blinkSeed ?? 11);
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  const sh = ctx.createRadialGradient(0, 0, 8, 0, 0, 92);
  sh.addColorStop(0, "rgba(17, 17, 17, 0.55)");
  sh.addColorStop(0.75, "rgba(255, 215, 0, 0.24)");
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

  // Boots with gold trim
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

  // Torso & Gold Tactical Vest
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

  // Neck + Collar
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.skinShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, -14, torsoTop - 16, 28, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Arms
  const shL: [number, number] = [-48, torsoTop + 18];
  const shR: [number, number] = [48, torsoTop + 18];
  let elbowL: [number, number] = [-74, torsoTop + 56];
  let handL: [number, number] = [-38, torsoTop + 62];
  let elbowR: [number, number] = [76, torsoTop + 54];
  let handR: [number, number] = [26, torsoTop + 66];

  if (pose === "salute") {
    elbowR = [84, torsoTop + 18];
    handR = [56, torsoTop - 48];
  } else if (pose === "wave") {
    elbowR = [84, torsoTop + 26];
    handR = [86, torsoTop - 18 + Math.sin(frame * 0.35) * 14];
  }

  drawLimb(ctx, shL, elbowL, handL, 21, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5);
  drawLimb(ctx, shR, elbowR, handR, 21, GOLDEN_JASOOS_PALETTE.stealthUniform, ink, 5);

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

  // Slamming Open Day 7 Mission Brief Folder ("25,000 JAWAN • AGNI-5")
  {
    const fx = -8;
    const fy = torsoTop + 58;
    const openScale = 0.72 + slam * 0.44;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(-0.07);
    ctx.scale(openScale, openScale);

    const aura = ctx.createRadialGradient(0, 0, 10, 0, 0, 82);
    aura.addColorStop(0, `rgba(255, 215, 0, ${0.42 + pulse * 0.28})`);
    aura.addColorStop(0.55, `rgba(239, 68, 68, ${0.22 + pulse * 0.16})`);
    aura.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, 82, 0, Math.PI * 2);
    ctx.fill();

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

    ctx.fillStyle = "#DC2626";
    ctx.fillRect(-33, -24, 66, 15);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 9.5px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("MISSION BRIEF", 0, -16);

    ctx.fillStyle = "#0F172A";
    ctx.fillRect(-33, -5, 66, 16);
    ctx.fillStyle = "#FFD700";
    ctx.font = "900 9.5px monospace";
    ctx.fillText("25,000 JAWAN", 0, 3);

    ctx.fillStyle = "#B91C1C";
    ctx.font = "900 9px sans-serif";
    ctx.fillText("AGNI-5 UNLOCK!", 0, 20);
    ctx.restore();
  }

  // Head + Expressive Eyes + Gold Beret
  const headX = 0;
  const headY = torsoTop - 64;
  const rx = 62;
  const ry = 56;
  ctx.save();
  ctx.translate(headX, headY);
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const px = rx * Math.cos(a) * (1 - 0.05 * Math.sin(a));
    const py = ry * Math.sin(a);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = GOLDEN_JASOOS_PALETTE.skin;
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.2;
  ctx.stroke();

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
  } else {
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my + 1, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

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

  // `#FFD700` Nameplate (`@gumnaam_a_333`)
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

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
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

export function createDay7GoldenJasoos(
  options: Day7GoldenJasoosOptions = {}
): Day7GoldenJasoosHandle {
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
  group.name = "Day7GoldenJasoos_gumnaam_a_333";
  group.add(mesh);

  const update = (nextOpts: Day7GoldenJasoosOptions) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    renderDay7GoldenJasoos2D(ctx, nextOpts);
    texture.needsUpdate = true;
  };

  update(options);
  if (options.position) group.position.set(...options.position);
  if (options.scale !== undefined) group.scale.setScalar(options.scale);
  return { group, mesh, canvas, texture, update };
}

// ============================================================================
// 2. BRAHMOS MISSILE LAUNCHER (MOBILE TEL CHASSIS + UNLOCKED BEACON)
// ============================================================================
export interface BrahMosHandle {
  group: THREE.Group;
  update: (frame: number, activeGlow: boolean) => void;
}

export function createBrahMosLauncher(): BrahMosHandle {
  const group = new THREE.Group();
  group.name = "BrahMosMissileLauncher";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.8 });
  const padMat = new THREE.MeshStandardMaterial({ color: "#3A4038", roughness: 0.82, metalness: 0.25 });
  const truckMat = new THREE.MeshStandardMaterial({ color: "#4A5638", roughness: 0.78, metalness: 0.32 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#23282D", roughness: 0.65, metalness: 0.68 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#16181A", roughness: 0.92 });
  const unlockMat = new THREE.MeshBasicMaterial({
    color: "#22C55E",
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });

  // Concrete pad & TEL Truck Chassis
  addInkMesh(group, new THREE.BoxGeometry(3.8, 0.3, 5.2), padMat, inkLine, [0, 0.15, 0]);
  addInkMesh(group, new THREE.BoxGeometry(2.3, 0.65, 4.3), truckMat, inkLine, [0, 0.88, 0]);
  addInkMesh(group, new THREE.BoxGeometry(2.2, 1.15, 1.3), truckMat, inkLine, [0, 1.48, 1.45]);

  // 8x8 Heavy Tires
  const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.34, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.22, 1.22]) {
    for (const wz of [-1.6, -0.55, 0.55, 1.55]) {
      addInkMesh(group, wheelGeo, wheelMat, inkLine, [wx, 0.45, wz]);
    }
  }

  // Elevated Canister Support Boom + Dual Twin Launch Rails (hinged at rear, lifting nose forward+up)
  const armGroup = new THREE.Group();
  armGroup.position.set(0, 1.35, -0.8);
  armGroup.rotation.x = -0.68; // Tilts +Z upward toward +Y & forward toward +Z
  addInkMesh(armGroup, new THREE.BoxGeometry(1.5, 0.55, 3.3), steelMat, inkLine, [0, 0.35, 1.45]);

  const canisterMat = new THREE.MeshStandardMaterial({ color: "#586342", roughness: 0.72, metalness: 0.38 });
  addInkMesh(armGroup, new THREE.CylinderGeometry(0.42, 0.44, 3.2, 14), canisterMat, inkLine, [-0.52, 0.92, 1.5], [Math.PI / 2, 0, 0]);
  addInkMesh(armGroup, new THREE.CylinderGeometry(0.42, 0.44, 3.2, 14), canisterMat, inkLine, [0.52, 0.92, 1.5], [Math.PI / 2, 0, 0]);

  const missile: MissileHandle = createMissile({
    serial: "BRAHMOS",
    isFiring: false,
    inkOutlines: true,
    scale: 1.9,
  });
  missile.group.position.set(0, 1.32, 1.85);
  missile.group.rotation.x = Math.PI; // Flips -Z nose to +Z so nose points out along elevated boom
  armGroup.add(missile.group);
  group.add(armGroup);

  // Side placard ("BRAHMOS • UNLOCKED")
  const signTex = makeStenciledCardTexture("BRAHMOS", "UNLOCKED ✅", "#0F172A", "#22C55E", "#FFD700");
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 0.95),
    new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
  );
  sign.position.set(0, 4.45, 0.35);
  group.add(sign);

  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.06, 10, 40), unlockMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.42;
  group.add(halo);

  return {
    group,
    update: (frame: number, activeGlow: boolean) => {
      const p = 0.5 + 0.5 * Math.sin(frame * 0.22);
      unlockMat.opacity = activeGlow ? 0.55 + p * 0.38 : 0.32;
      halo.scale.setScalar(activeGlow ? 1.0 + p * 0.06 : 1.0);
      missile.setState({ isFiring: false, plumeIntensity: 0, plumePhase: frame / 30 });
    },
  };
}

// ============================================================================
// 3. S-400 AIR DEFENCE SYSTEM (4-TUBE TELAR + ROTATING RADAR + SHIELD DOME)
// ============================================================================
export interface S400SystemHandle {
  group: THREE.Group;
  update: (frame: number, activeShield: boolean) => void;
}

export function createS400System(): S400SystemHandle {
  const group = new THREE.Group();
  group.name = "S400AirDefenceSystem";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.8 });
  const padMat = new THREE.MeshStandardMaterial({ color: "#3A4038", roughness: 0.84, metalness: 0.22 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: "#434E34", roughness: 0.78, metalness: 0.36 });
  const canisterMat = new THREE.MeshStandardMaterial({ color: "#525D40", roughness: 0.68, metalness: 0.42 });
  const radarDishMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.42, metalness: 0.72 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#22272D", roughness: 0.62, metalness: 0.68 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#15171A", roughness: 0.92 });

  addInkMesh(group, new THREE.BoxGeometry(4.0, 0.3, 5.0), padMat, inkLine, [0, 0.15, 0]);
  addInkMesh(group, new THREE.BoxGeometry(2.6, 0.75, 4.4), chassisMat, inkLine, [0, 0.88, 0]);
  addInkMesh(group, new THREE.BoxGeometry(2.4, 1.15, 1.25), chassisMat, inkLine, [0, 1.48, 1.5]);

  const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.34, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.35, 1.35]) {
    for (const wz of [-1.6, -0.55, 0.55, 1.55]) {
      addInkMesh(group, wheelGeo, wheelMat, inkLine, [wx, 0.45, wz]);
    }
  }

  // 4 Vertical S-400 Launch Canister Tubes
  const tubeGeo = new THREE.CylinderGeometry(0.32, 0.34, 3.65, 16);
  const capGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.16, 16);
  for (const tx of [-0.62, 0.62]) {
    for (const tz of [-1.25, -0.35]) {
      addInkMesh(group, tubeGeo, canisterMat, inkLine, [tx, 3.05, tz]);
      addInkMesh(group, capGeo, steelMat, inkLine, [tx, 4.92, tz]);
    }
  }

  // Rotating Phased-Array Radar Mast & Dish
  addInkMesh(group, new THREE.CylinderGeometry(0.24, 0.3, 2.2, 12), steelMat, inkLine, [0, 2.35, 0.6]);
  const radarHead = new THREE.Group();
  radarHead.position.set(0, 3.75, 0.6);
  addInkMesh(radarHead, new THREE.BoxGeometry(1.75, 0.95, 0.24), radarDishMat, inkLine, [0, 0, 0]);
  addInkMesh(radarHead, new THREE.BoxGeometry(1.88, 1.06, 0.12), steelMat, inkLine, [0, 0, -0.14]);
  group.add(radarHead);

  const shieldRingMat = new THREE.MeshBasicMaterial({
    color: "#38BDF8",
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.065, 10, 48), shieldRingMat);
  shieldRing.rotation.x = Math.PI / 2;
  shieldRing.position.y = 0.45;
  group.add(shieldRing);

  const domeMat = new THREE.MeshBasicMaterial({
    color: "#38BDF8",
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.75, 18, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
    domeMat
  );
  dome.position.y = 0.3;
  group.add(dome);

  const signTex = makeStenciledCardTexture("S-400", "AIR DEFENCE ✅", "#0F172A", "#38BDF8", "#4ADE80");
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 0.92),
    new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide })
  );
  sign.position.set(0, 5.55, 0.1);
  group.add(sign);

  return {
    group,
    update: (frame: number, activeShield: boolean) => {
      const t = frame / 30;
      radarHead.rotation.y = t * 1.95;
      const p = 0.5 + 0.5 * Math.sin(frame * 0.25);
      shieldRingMat.opacity = activeShield ? 0.58 + p * 0.35 : 0.32;
      domeMat.opacity = activeShield ? 0.18 + p * 0.16 : 0.08;
      dome.rotation.y = t * 0.45;
    },
  };
}

// ============================================================================
// 4. AGNI-5 ICBM LAUNCHER + GOLDEN LOCK HOLOGRAM & COUNTDOWN GAUGE
// ============================================================================
export interface Agni5HologramHandle {
  group: THREE.Group;
  update: (frame: number, highlightLock: boolean) => void;
}

function makeAgniGaugeTexture(progressFrac: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0B1220";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 364);

  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(28, 28, 456, 70);
  ctx.fillStyle = "#111111";
  ctx.font = "900 38px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("AGNI-5 ICBM LOCK", 256, 64);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 32px monospace";
  ctx.fillText("TARGET: 25,000 JAWAN", 256, 150);

  // Progress gauge bar
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(46, 200, 420, 54);
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 5;
  ctx.strokeRect(46, 200, 420, 54);
  ctx.fillStyle = "#FFD700";
  ctx.fillRect(54, 208, Math.round(404 * clamp(progressFrac, 0.2, 0.96)), 38);

  ctx.fillStyle = "#FACC15";
  ctx.font = "900 40px Impact, Arial Black, sans-serif";
  ctx.fillText("25K = UNLOCK!", 256, 316);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createAgni5GoldenHologram(): Agni5HologramHandle {
  const group = new THREE.Group();
  group.name = "Agni5_GoldenLockHologram";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.82 });
  const padMat = new THREE.MeshStandardMaterial({ color: "#2D333B", roughness: 0.8, metalness: 0.35 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: "#3C462B", roughness: 0.8, metalness: 0.38 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#1F2429", roughness: 0.65, metalness: 0.68 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#15171A", roughness: 0.92 });

  addInkMesh(group, new THREE.CylinderGeometry(2.7, 3.1, 0.42, 18), padMat, inkLine, [0, 0.21, 0]);
  addInkMesh(group, new THREE.BoxGeometry(3.1, 0.82, 4.9), chassisMat, inkLine, [0, 0.82, 0]);

  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.62, 1.62]) {
    for (const wz of [-1.75, -0.58, 0.58, 1.75]) {
      addInkMesh(group, wheelGeo, wheelMat, inkLine, [wx, 0.48, wz]);
    }
  }

  // Launch Collar + Gantry Mast
  addInkMesh(group, new THREE.CylinderGeometry(1.1, 1.25, 0.95, 16), steelMat, inkLine, [0, 1.5, 0]);
  addInkMesh(group, new THREE.BoxGeometry(0.55, 6.4, 0.55), steelMat, inkLine, [-1.25, 4.0, -0.5]);

  // Towering Agni-5 ICBM (upright: nose pointing +Y)
  const missile = createMissile({
    serial: "AGNI-5",
    isFiring: false,
    inkOutlines: true,
    scale: 3.15,
  });
  missile.group.rotation.x = Math.PI / 2;
  missile.group.position.set(0, 5.25, 0);
  group.add(missile.group);

  // Golden Lock Hologram Cage & Rotating Rings
  const holoMat = new THREE.MeshBasicMaterial({
    color: "#FFD700",
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
  });
  const holoWireMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });

  const holoCylinder = new THREE.Mesh(
    new THREE.CylinderGeometry(1.95, 2.15, 7.2, 16, 4, true),
    holoWireMat
  );
  holoCylinder.position.y = 4.65;
  group.add(holoCylinder);

  const ringLower = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.08, 10, 48), holoMat);
  ringLower.rotation.x = Math.PI / 2;
  ringLower.position.y = 2.0;
  group.add(ringLower);

  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.075, 10, 48), holoMat);
  ringMid.rotation.x = Math.PI / 2;
  ringMid.position.y = 4.8;
  group.add(ringMid);

  const ringTop = new THREE.Mesh(new THREE.TorusGeometry(1.65, 0.07, 10, 48), holoMat);
  ringTop.rotation.x = Math.PI / 2;
  ringTop.position.y = 7.4;
  group.add(ringTop);

  // Countdown Gauge Panel mounted on right gantry side
  const gaugeTex = makeAgniGaugeTexture(0.76);
  const gaugeFrame = addInkMesh(
    group,
    new THREE.BoxGeometry(2.35, 1.75, 0.16),
    steelMat,
    inkLine,
    [1.65, 2.75, 0.45],
    [0, -0.35, 0]
  );
  const gaugeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.18, 1.6),
    new THREE.MeshBasicMaterial({ map: gaugeTex })
  );
  gaugeScreen.position.set(0, 0, 0.09);
  gaugeFrame.add(gaugeScreen);

  return {
    group,
    update: (frame: number, highlightLock: boolean) => {
      const t = frame / 30;
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.24);
      holoMat.opacity = highlightLock ? 0.65 + pulse * 0.32 : 0.36;
      holoWireMat.opacity = highlightLock ? 0.22 + pulse * 0.18 : 0.1;
      holoCylinder.rotation.y = t * 0.55;
      ringMid.position.y = 4.8 + Math.sin(t * 2.2) * 0.45;
      ringTop.scale.setScalar(1.0 + (highlightLock ? pulse * 0.07 : 0));
      missile.setState({ isFiring: false, plumeIntensity: 0, plumePhase: t });
    },
  };
}

// ============================================================================
// 5. TACTICAL MILESTONE BOARD ("NEXT TARGET: 25,000 JAWAN")
// ============================================================================
export interface MilestoneBoardHandle {
  group: THREE.Group;
  update: (frame: number) => void;
}

export function createTacticalMilestoneBoard(): MilestoneBoardHandle {
  const group = new THREE.Group();
  group.name = "TacticalMilestoneBoard_25K";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.82 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.55, metalness: 0.68 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FFD700" });

  addInkMesh(group, new THREE.BoxGeometry(3.3, 0.36, 1.2), steelMat, inkLine, [0, 0.18, 0]);
  addInkMesh(group, new THREE.BoxGeometry(0.24, 3.6, 0.24), steelMat, inkLine, [-1.4, 1.9, 0]);
  addInkMesh(group, new THREE.BoxGeometry(0.24, 3.6, 0.24), steelMat, inkLine, [1.4, 1.9, 0]);

  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 768, 512);
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 18;
  ctx.strokeRect(12, 12, 744, 488);

  ctx.fillStyle = "#DC2626";
  ctx.fillRect(36, 36, 696, 86);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 44px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("DIGITAL ARMY MILESTONE", 384, 79);

  ctx.fillStyle = "#FFD700";
  ctx.font = "900 66px Impact, Arial Black, sans-serif";
  ctx.fillText("NEXT: 25,000 JAWAN", 384, 198);

  // Status badges row
  const pills: Array<[string, string, number]> = [
    ["BRAHMOS ✅", "#16A34A", 142],
    ["S-400 ✅", "#16A34A", 384],
    ["AGNI-5 🔒", "#D97706", 626],
  ];
  for (const [label, col, px] of pills) {
    ctx.fillStyle = col;
    roundRectPath(ctx, px - 104, 272, 208, 72, 14);
    ctx.fill();
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "900 30px Impact, Arial Black, sans-serif";
    ctx.fillText(label, px, 309);
  }

  // Progress bar
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(58, 384, 652, 62);
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 5;
  ctx.strokeRect(58, 384, 652, 62);
  ctx.fillStyle = "#FF9933";
  ctx.fillRect(66, 392, 480, 46);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 32px monospace";
  ctx.fillText("25K = AGNI-5 UNLOCK", 384, 416);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  addInkMesh(group, new THREE.BoxGeometry(3.6, 2.45, 0.22), steelMat, inkLine, [0, 2.65, 0]);
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.26),
    new THREE.MeshBasicMaterial({ map: tex })
  );
  screen.position.set(0, 2.65, 0.12);
  group.add(screen);

  const lamps: THREE.Mesh[] = [];
  for (const lx of [-1.5, 1.5]) {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), beaconMat);
    lamp.position.set(lx, 4.02, 0);
    group.add(lamp);
    lamps.push(lamp);
  }

  return {
    group,
    update: (frame: number) => {
      const flash = Math.sin(frame * 0.36) > 0;
      beaconMat.color.set(flash ? "#FFD700" : "#B45309");
      lamps.forEach((l) => l.scale.setScalar(flash ? 1.25 : 0.9));
    },
  };
}
