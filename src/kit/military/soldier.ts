// KIT · MILITARY · ARTICULATED 2.5D MILITARY SOLDIER CHARACTER ("India Ki Fauj")
// Dual-mode `renderSoldier(ctx, options)` supporting both 2.5D CanvasRenderingContext2D and
// Three.js cutout cards. Features wide-open expressive eyes (lid = 1.0), periodicBlink(),
// talk() lip-sync mouth shapes, 6 faction uniform presets, detachable loadouts
// (rifle / flag / shield_grenade / none), and `@username` overhead badge.
import * as THREE from "three";

export type SoldierFaction = "india" | "pakistan" | "china" | "usa" | "russia" | "japan" | "iran";
export type SoldierLoadout = "rifle" | "flag" | "shield_grenade" | "none";
export type SoldierBrowMood = "neutral" | "proud" | "angry" | "laughing" | "shocked";
export type SoldierMouthShape = "closed" | "open" | "round" | "wide" | "grin" | "laugh";
export type SoldierPose = "idle" | "ready" | "salute" | "wave" | "point" | "laugh" | "march" | "cheer";

export interface SoldierCanvas2DOptions {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
}

export interface SoldierOptions {
  faction?: SoldierFaction;
  loadout?: SoldierLoadout;
  pose?: SoldierPose;
  facing?: "front" | "back";
  brow?: SoldierBrowMood;
  mouth?: SoldierMouthShape;
  blink?: number; // 0 = wide open (lid=1.0), 1 = closed blink
  frame?: number; // optional frame for auto periodicBlink + flag wave
  fps?: number;
  blinkSeed?: number;
  windPhase?: number;
  username?: string;
  chestNameplate?: boolean; // crisp pure-white rectangular username nameplate attached to uniform chest
  hideOverheadBadge?: boolean; // optionally suppress floating overhead pill when using chest plate only
  glowIntensity?: number; // 0..1 holographic glow around @username badge
  glowColor?: string;
  skinColor?: string;
  lookX?: number; // -1..1
  lookY?: number; // -1..1
  inkColor?: string;
  position?: [number, number, number];
  scale?: number;
  canvas2D?: SoldierCanvas2DOptions;
}

export interface FactionPreset {
  name: string;
  uniformBase: string;
  camoA: string;
  camoB: string;
  camoC: string;
  vestColor: string;
  bootColor: string;
  skinDefault: string;
  headgear: "beret" | "helmet" | "visor_helmet" | "cap";
  headgearColor: string;
  headgearTrim: string;
  patchColors: [string, string, string];
  camoStyle: "disruptive" | "solid_tint" | "digital";
  hasMustache?: boolean;
}

export const SOLDIER_FACTIONS: Record<SoldierFaction, FactionPreset> = {
  india: {
    name: "India",
    uniformBase: "#5D6B44",
    camoA: "#3E4A2C",
    camoB: "#8A7954",
    camoC: "#2B2E22",
    vestColor: "#3D472B",
    bootColor: "#2B3022",
    skinDefault: "#C88A5B",
    headgear: "beret",
    headgearColor: "#3A4B26",
    headgearTrim: "#EAB308",
    patchColors: ["#FF9933", "#FFFFFF", "#138808"],
    camoStyle: "disruptive",
    hasMustache: false,
  },
  pakistan: {
    name: "Pakistan",
    uniformBase: "#4A5344",
    camoA: "#394134",
    camoB: "#5C6555",
    camoC: "#2A3026",
    vestColor: "#353C31",
    bootColor: "#242820",
    skinDefault: "#C9936B",
    headgear: "cap",
    headgearColor: "#3E4639",
    headgearTrim: "#D1D5DB",
    patchColors: ["#0E6B38", "#FFFFFF", "#0E6B38"],
    camoStyle: "solid_tint",
    hasMustache: true,
  },
  china: {
    name: "China",
    uniformBase: "#5A6356",
    camoA: "#41493E",
    camoB: "#747D6E",
    camoC: "#2C322A",
    vestColor: "#3B4238",
    bootColor: "#232722",
    skinDefault: "#DFB58E",
    headgear: "visor_helmet",
    headgearColor: "#485045",
    headgearTrim: "#94A3B8",
    patchColors: ["#DC2626", "#FACC15", "#DC2626"],
    camoStyle: "digital",
  },
  usa: {
    name: "USA",
    uniformBase: "#6C7158",
    camoA: "#4C503E",
    camoB: "#9A9173",
    camoC: "#2F3126",
    vestColor: "#524E3B",
    bootColor: "#4D3D2A",
    skinDefault: "#DEB08E",
    headgear: "visor_helmet",
    headgearColor: "#5C5E4B",
    headgearTrim: "#94A3B8",
    patchColors: ["#0A3161", "#FFFFFF", "#B22234"],
    camoStyle: "disruptive",
  },
  russia: {
    name: "Russia",
    uniformBase: "#525D3F",
    camoA: "#3B442D",
    camoB: "#6E7754",
    camoC: "#272D1E",
    vestColor: "#353C2A",
    bootColor: "#1F221C",
    skinDefault: "#E5BFA4",
    headgear: "helmet",
    headgearColor: "#424B34",
    headgearTrim: "#3B82F6",
    patchColors: ["#FFFFFF", "#1D4ED8", "#DC2626"],
    camoStyle: "disruptive",
  },
  japan: {
    name: "Japan",
    uniformBase: "#636B50",
    camoA: "#4B523B",
    camoB: "#828868",
    camoC: "#313627",
    vestColor: "#464D38",
    bootColor: "#24261E",
    skinDefault: "#E2BA95",
    headgear: "visor_helmet",
    headgearColor: "#535B44",
    headgearTrim: "#E2E8F0",
    patchColors: ["#FFFFFF", "#DC2626", "#FFFFFF"],
    camoStyle: "digital",
  },
  iran: {
    name: "Iran",
    uniformBase: "#6E654B",
    camoA: "#544D38",
    camoB: "#8C8162",
    camoC: "#363123",
    vestColor: "#4A4331",
    bootColor: "#26231B",
    skinDefault: "#C78E64",
    headgear: "helmet",
    headgearColor: "#5A533D",
    headgearTrim: "#16A34A",
    patchColors: ["#16A34A", "#FFFFFF", "#DC2626"],
    camoStyle: "solid_tint",
    hasMustache: true,
  },
};

export interface SoldierHandle {
  group: THREE.Group;
  mesh: THREE.Mesh;
  texture: THREE.CanvasTexture;
  canvas: HTMLCanvasElement;
  update: (options: SoldierOptions) => void;
}

export type SoldierRenderTarget =
  | THREE.Object3D
  | { scene: THREE.Object3D }
  | { parent: THREE.Object3D }
  | CanvasRenderingContext2D;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/**
 * Crisp 3-frame blink envelope (0 = wide open lid=1.0, 1 = closed blink).
 */
export function periodicBlink(frame: number, fps = 30, seed = 0): number {
  const period = Math.round(fps * 3.1);
  const f = ((frame + seed * 19) % period + period) % period;
  if (f === 0 || f === 2) return 0.65;
  if (f === 1) return 1.0;
  return 0.0;
}

/**
 * Helper mapping audio RMS / speech vowel intensity into discrete mouth shapes.
 */
export function talk(rmsOrShape: number | SoldierMouthShape): SoldierMouthShape {
  if (typeof rmsOrShape === "string") return rmsOrShape;
  const v = clamp(rmsOrShape, 0, 1);
  if (v < 0.08) return "closed";
  if (v < 0.28) return "open";
  if (v < 0.56) return "round";
  return "wide";
}

function darkenHex(hex: string, factor: number): string {
  const s = hex.replace("#", "");
  if (s.length !== 6) return hex;
  const r = Math.max(0, Math.min(255, Math.round(parseInt(s.slice(0, 2), 16) * factor)));
  const g = Math.max(0, Math.min(255, Math.round(parseInt(s.slice(2, 4), 16) * factor)));
  const b = Math.max(0, Math.min(255, Math.round(parseInt(s.slice(4, 6), 16) * factor)));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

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
  outlineW = 6
): void {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  // Outer ink stroke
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

  // Inner uniform sleeve/trouser fill
  ctx.strokeStyle = fill;
  ctx.lineWidth = width;
  ctx.stroke();
  ctx.restore();
}

function drawBoot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  bootColor: string,
  ink: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.fillStyle = bootColor;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";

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

  // Thick lug rubber sole
  ctx.fillStyle = "#161814";
  ctx.beginPath();
  ctx.rect(-18, 20, 56, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawRifle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  ink: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Wooden Buttstock (AK-47 / INSAS classic)
  ctx.fillStyle = "#704224";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-98, -6);
  ctx.lineTo(-52, -10);
  ctx.lineTo(-52, 8);
  ctx.lineTo(-102, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Receiver & Dust Cover
  ctx.fillStyle = "#2A2E33";
  ctx.beginPath();
  ctx.rect(-52, -13, 86, 22);
  ctx.fill();
  ctx.stroke();

  // Pistol Grip
  ctx.fillStyle = "#5B361D";
  ctx.beginPath();
  ctx.moveTo(-36, 9);
  ctx.lineTo(-22, 9);
  ctx.lineTo(-30, 34);
  ctx.lineTo(-44, 32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Curved Banana Magazine
  ctx.fillStyle = "#3E4348";
  ctx.beginPath();
  ctx.moveTo(-4, 9);
  ctx.bezierCurveTo(-2, 32, 8, 52, 22, 62);
  ctx.lineTo(38, 55);
  ctx.bezierCurveTo(24, 42, 14, 26, 12, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Wooden Forend Handguard
  ctx.fillStyle = "#7A4929";
  ctx.beginPath();
  ctx.rect(34, -10, 44, 17);
  ctx.fill();
  ctx.stroke();

  // Gas Tube & Barrel + Front Sight + Muzzle Brake
  ctx.fillStyle = "#23262A";
  ctx.beginPath();
  ctx.rect(78, -6, 62, 8);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(116, -6);
  ctx.lineTo(120, -22);
  ctx.lineTo(126, -22);
  ctx.lineTo(126, -6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillRect(138, -8, 12, 12);
  ctx.strokeRect(138, -8, 12, 12);
  ctx.restore();
}

function drawWavingFlag(
  ctx: CanvasRenderingContext2D,
  handX: number,
  handY: number,
  windPhase: number,
  ink: string,
  faction: SoldierFaction = "india"
): void {
  ctx.save();
  ctx.translate(handX, handY);
  ctx.rotate(0.14);

  // Tall steel/wood flagpole
  ctx.fillStyle = "#6E4B30";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.rect(-5, -206, 10, 276);
  ctx.fill();
  ctx.stroke();

  // Brass spear finial
  ctx.fillStyle = "#EAB308";
  ctx.beginPath();
  ctx.moveTo(0, -228);
  ctx.lineTo(10, -205);
  ctx.lineTo(-10, -205);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const fw = 118;
  const fh = 74;
  const wy = (t: number) => Math.sin(t * 5.2 - windPhase * 4.0) * 8 * t;

  const fillWaveRect = (t0: number, t1: number, yOff0: number, yOff1: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const t = t0 + (t1 - t0) * (i / steps);
      const px = 5 + t * fw;
      const py = -200 + yOff0 + wy(t);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    for (let i = steps; i >= 0; i--) {
      const t = t0 + (t1 - t0) * (i / steps);
      const px = 5 + t * fw;
      const py = -200 + yOff1 + wy(t);
      ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  const drawStar = (sx: number, sy: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? r : r * 0.42;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = sx + Math.cos(a) * rad;
      const py = sy + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  if (faction === "pakistan") {
    // White hoist stripe (26%) + Dark green field (74%) + white crescent & star
    fillWaveRect(0, 0.26, 0, fh, "#FFFFFF");
    fillWaveRect(0.26, 1.0, 0, fh, "#0E6B38");
    const cx = 5 + fw * 0.63;
    const cy = -200 + fh * 0.5 + wy(0.63);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(cx + 5, cy - 3, 13.5, 0, Math.PI * 2);
    ctx.fill();
    drawStar(cx + 10, cy - 6, 6.5, "#FFFFFF");
  } else if (faction === "china") {
    // Crimson red field + large gold star + 4 small gold stars
    fillWaveRect(0, 1.0, 0, fh, "#DE2910");
    const y0 = -200 + wy(0.18);
    drawStar(5 + fw * 0.18, y0 + fh * 0.28, 11.5, "#FFDE00");
    for (const [tx, ty] of [
      [0.33, 0.14],
      [0.38, 0.26],
      [0.38, 0.40],
      [0.32, 0.51],
    ] as const) {
      drawStar(5 + fw * tx, -200 + fh * ty + wy(tx), 4.4, "#FFDE00");
    }
  } else if (faction === "usa") {
    // USA Stars & Stripes waving flag
    const stripeH = fh / 7;
    for (let s = 0; s < 7; s++) {
      fillWaveRect(0, 1.0, s * stripeH, (s + 1) * stripeH, s % 2 === 0 ? "#B22234" : "#FFFFFF");
    }
    fillWaveRect(0, 0.44, 0, stripeH * 4, "#0A3161");
    for (const [sx, sy] of [
      [0.11, 0.14],
      [0.24, 0.14],
      [0.37, 0.14],
      [0.17, 0.28],
      [0.30, 0.28],
      [0.11, 0.42],
      [0.24, 0.42],
      [0.37, 0.42],
    ] as const) {
      drawStar(5 + fw * sx, -200 + fh * sy + wy(sx), 3.3, "#FFFFFF");
    }
  } else if (faction === "india") {
    // Indian Tiranga + Ashoka Chakra
    const stripeH = fh / 3;
    const cols = ["#FF9933", "#FFFFFF", "#138808"];
    for (let s = 0; s < 3; s++) {
      fillWaveRect(0, 1.0, s * stripeH, (s + 1) * stripeH, cols[s]);
    }
    const cx = 5 + fw * 0.5;
    const cy = -200 + fh * 0.5 + wy(0.5);
    const cr = stripeH * 0.42;
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 1.1;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx - Math.cos(a) * cr, cy - Math.sin(a) * cr);
      ctx.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr);
      ctx.stroke();
    }
  } else {
    const preset = SOLDIER_FACTIONS[faction];
    const stripeH = fh / 3;
    for (let s = 0; s < 3; s++) {
      fillWaveRect(0, 1.0, s * stripeH, (s + 1) * stripeH, preset.patchColors[s]);
    }
  }

  // Outer flag border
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

function drawTacticalShield(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ink: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.06);
  // Ballistic Shield Body
  ctx.fillStyle = "#262B31";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 5;
  roundRectPath(ctx, -48, -92, 96, 184, 16);
  ctx.fill();
  ctx.stroke();

  // Inner beveled steel plate
  ctx.fillStyle = "#363D45";
  ctx.lineWidth = 3;
  roundRectPath(ctx, -38, -80, 76, 160, 10);
  ctx.fill();
  ctx.stroke();

  // Armored Glass Viewing Slit
  ctx.fillStyle = "#7DD3FC";
  roundRectPath(ctx, -28, -56, 56, 20, 4);
  ctx.fill();
  ctx.stroke();

  // Diagonal glint on viewport
  ctx.strokeStyle = "#E0F2FE";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-18, -52);
  ctx.lineTo(-8, -40);
  ctx.stroke();

  // Bolt rivets
  ctx.fillStyle = "#94A3B8";
  for (const bx of [-30, 30]) {
    for (const by of [-70, 0, 70]) {
      ctx.beginPath();
      ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawGrenade(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  ink: string
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.18);
  // Segmented olive frag body
  ctx.fillStyle = "#3E4D2D";
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.ellipse(0, 6, 17, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Fragmentation grid grooves
  ctx.lineWidth = 2;
  for (const gy of [-4, 6, 16]) {
    ctx.beginPath();
    ctx.moveTo(-14, gy);
    ctx.lineTo(14, gy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(0, 26);
  ctx.stroke();

  // Fuze neck & safety spoon
  ctx.fillStyle = "#9CA3AF";
  ctx.lineWidth = 3;
  ctx.fillRect(-6, -22, 12, 10);
  ctx.strokeRect(-6, -22, 12, 10);
  ctx.beginPath();
  ctx.moveTo(4, -20);
  ctx.lineTo(17, -10);
  ctx.lineTo(16, 14);
  ctx.lineTo(10, 14);
  ctx.lineTo(10, -8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pull ring
  ctx.strokeStyle = "#EAB308";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-11, -18, 7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawHeadgear(
  ctx: CanvasRenderingContext2D,
  preset: FactionPreset,
  ink: string
): void {
  ctx.save();
  ctx.strokeStyle = ink;
  ctx.lineJoin = "round";

  if (preset.headgear === "beret") {
    // Tilted Olive-Green Military Beret + Badge
    ctx.fillStyle = preset.headgearColor;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-66, -22);
    ctx.bezierCurveTo(-76, -68, -28, -94, 42, -84);
    ctx.bezierCurveTo(86, -78, 92, -46, 74, -28);
    ctx.bezierCurveTo(50, -20, -40, -16, -66, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Beret leather band
    ctx.fillStyle = "#1E221A";
    ctx.beginPath();
    ctx.ellipse(0, -24, 66, 9, 0.04, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gold Indian Army Emblem Badge (Crossed Swords + Ashoka crest)
    ctx.fillStyle = preset.headgearTrim;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(-28, -46, 12.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Crossed swords blades + hilts
    ctx.beginPath();
    ctx.moveTo(-36, -38);
    ctx.lineTo(-20, -54);
    ctx.moveTo(-20, -38);
    ctx.lineTo(-36, -54);
    ctx.stroke();
    // Ashoka crown dot at top of emblem
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(-28, -51, 2.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset.headgear === "cap") {
    // Patrol Field Cap
    ctx.fillStyle = preset.headgearColor;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(-62, -26);
    ctx.lineTo(-56, -74);
    ctx.bezierCurveTo(-20, -82, 32, -80, 56, -68);
    ctx.lineTo(64, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Visor peak
    ctx.fillStyle = darkenHex(preset.headgearColor, 0.78);
    ctx.beginPath();
    ctx.moveTo(-64, -26);
    ctx.bezierCurveTo(-18, -32, 48, -28, 86, -16);
    ctx.bezierCurveTo(66, -10, 14, -14, -64, -26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    // Tactical Ballistic Combat Helmet (+ Visor Rim for China/Japan)
    ctx.fillStyle = preset.headgearColor;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.moveTo(-72, -16);
    ctx.bezierCurveTo(-76, -86, 76, -86, 72, -16);
    ctx.bezierCurveTo(56, -24, -56, -24, -72, -16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (preset.headgear === "visor_helmet") {
      // Tactical NVG / Visor Rim Mount
      ctx.fillStyle = "#262B31";
      ctx.lineWidth = 3.5;
      roundRectPath(ctx, -18, -52, 36, 18, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = preset.headgearTrim;
      ctx.beginPath();
      ctx.moveTo(-68, -24);
      ctx.bezierCurveTo(-22, -32, 22, -32, 68, -24);
      ctx.lineTo(66, -16);
      ctx.bezierCurveTo(20, -23, -20, -23, -66, -16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawUsernameBadge(
  ctx: CanvasRenderingContext2D,
  username: string,
  cx: number,
  topY: number,
  ink: string,
  flip = 1,
  glowIntensity = 0,
  glowColor = "#22D3EE"
): void {
  const raw = username.startsWith("@") ? username : `@${username}`;
  const isHero = raw === "@indiakifauj";
  const tag = raw.length > 17 ? `${raw.slice(0, 16)}…` : raw;
  ctx.save();
  if (flip < 0) {
    ctx.translate(cx, 0);
    ctx.scale(-1, 1);
    ctx.translate(-cx, 0);
  }
  const fontSize = isHero ? 23 : tag.length > 13 ? 18 : 20;
  ctx.font = `900 ${fontSize}px monospace`;
  const textW = ctx.measureText ? ctx.measureText(tag).width : tag.length * fontSize * 0.6;
  const padX = isHero ? 18 : 14;
  const maxW = isHero ? 280 : 235;
  const bw = Math.min(maxW, Math.max(108, textW + padX * 2));
  const bh = isHero ? 40 : 34;
  const bx = cx - bw * 0.5;
  const by = topY - bh;

  // Optional glowing holographic halo behind name tag
  if (glowIntensity > 0.02) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.85, glowIntensity * 0.72);
    ctx.strokeStyle = isHero ? "#FFD700" : glowColor;
    ctx.lineWidth = 10 * glowIntensity + 2;
    roundRectPath(ctx, bx - 4, by - 4, bw + 8, bh + 8, 18);
    ctx.stroke();
    ctx.globalAlpha = Math.min(0.35, glowIntensity * 0.28);
    ctx.fillStyle = isHero ? "#FFD700" : glowColor;
    roundRectPath(ctx, bx - 6, by - 6, bw + 12, bh + 12, 20);
    ctx.fill();
    ctx.restore();
  }

  // Hard comic-ink drop shadow
  ctx.fillStyle = ink;
  roundRectPath(ctx, bx + 4, by + 5, bw, bh, 15);
  ctx.fill();

  // Crisp WHITE pill background (#FFFFFF) with solid black border (#111111)
  ctx.fillStyle = "#FFFFFF";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = isHero ? 4.5 : 3.8;
  roundRectPath(ctx, bx, by, bw, bh, 15);
  ctx.fill();
  ctx.stroke();

  // Hero saffron highlight accent ring or holographic rim
  if (isHero) {
    ctx.strokeStyle = "#FF9933";
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, bx + 3.5, by + 3.5, bw - 7, bh - 7, 12);
    ctx.stroke();
  } else if (glowIntensity > 0.15) {
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, bx + 3, by + 3, bw - 6, bh - 6, 12);
    ctx.stroke();
  }

  // Bold BLACK text (#111111) for razor-sharp comic readability
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#111111";
  ctx.fillText(tag, cx, by + bh * 0.52, bw - padX * 1.4);
  ctx.restore();
}

/**
 * Renders an articulated 2.5D Military Soldier onto Canvas2D.
 */
export function renderSoldier2D(ctx: CanvasRenderingContext2D, options: SoldierOptions = {}): void {
  const c2 = options.canvas2D ?? {};
  const cx = c2.x ?? (ctx.canvas ? ctx.canvas.width * 0.5 : 400);
  const cy = c2.y ?? (ctx.canvas ? ctx.canvas.height * 0.85 : 640);
  const sc = (c2.scale ?? 1) * (options.scale ?? 1);
  const flip = c2.flipX ? -1 : 1;

  const faction = options.faction ?? "india";
  const preset = SOLDIER_FACTIONS[faction];
  const loadout = options.loadout ?? "rifle";
  const pose = options.pose ?? (loadout === "none" ? "idle" : "ready");
  const brow = options.brow ?? (pose === "laugh" ? "laughing" : "neutral");
  const mouth = options.mouth ?? (pose === "laugh" ? "laugh" : "closed");
  const ink = options.inkColor ?? "#111111";
  const skin = options.skinColor ?? preset.skinDefault;
  const skinShade = darkenHex(skin, 0.84);

  const blink =
    options.blink !== undefined
      ? clamp(options.blink, 0, 1)
      : options.frame !== undefined
      ? periodicBlink(options.frame, options.fps ?? 30, options.blinkSeed ?? 0)
      : 0;
  const windPhase = options.windPhase ?? (options.frame !== undefined ? options.frame * 0.08 : 0.6);
  const facing = options.facing ?? "front";

  ctx.save();
  ctx.translate(cx, cy); // anchor at ground contact between boots
  ctx.scale(sc * flip, sc);

  // 1. Ground contact shadow
  const sh = ctx.createRadialGradient(0, 0, 8, 0, 0, 88);
  sh.addColorStop(0, "rgba(17, 17, 17, 0.48)");
  sh.addColorStop(1, "rgba(17, 17, 17, 0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(0, 0, 82, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pose-driven limb & torso offsets (local origin: ground = 0, hips = -128, shoulders = -226, head = -298)
  const bob = pose === "laugh" ? Math.sin(windPhase * 3.0) * 4 : pose === "march" ? -6 : 0;
  const hipL: [number, number] = [-22, -124 + bob];
  const hipR: [number, number] = [22, -124 + bob];
  const footL: [number, number] = pose === "march" ? [-36, -34] : [-32, -26];
  const footR: [number, number] = pose === "march" ? [38, -26] : [32, -26];

  // 2. Legs & Combat Boots (with subtle trouser camo patches)
  drawLimb(ctx, hipL, [-32, -74], footL, 26, preset.uniformBase, ink, 5.5);
  drawLimb(ctx, hipR, [32, -74], footR, 26, preset.uniformBase, ink, 5.5);
  if (preset.camoStyle === "disruptive") {
    for (const [cx, cy, rx, ry, rot, col] of [
      [-28, -90, 9, 13, 0.18, preset.camoA],
      [29, -62, 8, 12, -0.2, preset.camoA],
      [-30, -56, 8, 10, -0.15, preset.camoB],
      [26, -94, 9, 11, 0.2, preset.camoB],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (preset.camoStyle === "digital") {
    ctx.fillStyle = preset.camoA;
    ctx.fillRect(-35, -96, 13, 12);
    ctx.fillRect(22, -68, 14, 12);
    ctx.fillStyle = preset.camoB;
    ctx.fillRect(-34, -64, 12, 10);
    ctx.fillRect(20, -96, 13, 10);
  }
  drawBoot(ctx, footL[0], footL[1], -1, preset.bootColor, ink);
  drawBoot(ctx, footR[0], footR[1], 1, preset.bootColor, ink);

  // 3. Torso + Disruptive/Digital Camo + Tactical Vest + Shoulder Patch
  const torsoTop = -232 + bob;
  const torsoBot = -114 + bob;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-42, torsoTop + 8);
  ctx.bezierCurveTo(-48, torsoTop - 4, 48, torsoTop - 4, 42, torsoTop + 8);
  ctx.lineTo(46, torsoBot - 14);
  ctx.bezierCurveTo(46, torsoBot + 4, -46, torsoBot + 4, -46, torsoBot - 14);
  ctx.closePath();
  ctx.fillStyle = preset.uniformBase;
  ctx.fill();

  // Clip camo patches inside torso
  ctx.save();
  ctx.clip();
  if (preset.camoStyle === "disruptive") {
    for (const [cx, cy, rx, ry, rot, col] of [
      [-22, torsoTop + 44, 24, 16, 0.3, preset.camoA],
      [26, torsoTop + 76, 22, 18, -0.4, preset.camoA],
      [16, torsoTop + 34, 18, 12, -0.2, preset.camoB],
      [-18, torsoTop + 88, 20, 14, 0.25, preset.camoB],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (preset.camoStyle === "digital") {
    ctx.fillStyle = preset.camoA;
    ctx.fillRect(-38, torsoTop + 18, 26, 14);
    ctx.fillRect(10, torsoTop + 48, 28, 16);
    ctx.fillStyle = preset.camoB;
    ctx.fillRect(-10, torsoTop + 26, 22, 12);
    ctx.fillRect(-34, torsoTop + 72, 24, 14);
  }
  ctx.restore();

  // Torso outline
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();

  // Tactical Plate-Carrier Vest + Ammo Pouches
  ctx.fillStyle = preset.vestColor;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, -36, torsoTop + 14, 72, 82, 10);
  ctx.fill();
  ctx.stroke();

  // Shoulder straps
  ctx.fillRect(-32, torsoTop + 2, 14, 18);
  ctx.strokeRect(-32, torsoTop + 2, 14, 18);
  ctx.fillRect(18, torsoTop + 2, 14, 18);
  ctx.strokeRect(18, torsoTop + 2, 14, 18);

  // Triple Magazine Pouches on vest
  ctx.fillStyle = darkenHex(preset.vestColor, 0.85);
  for (const px of [-28, -8, 12]) {
    roundRectPath(ctx, px, torsoTop + 56, 16, 28, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Tactical Belt & Buckle
  ctx.fillStyle = "#1E221A";
  ctx.fillRect(-45, torsoBot - 20, 90, 14);
  ctx.strokeRect(-45, torsoBot - 20, 90, 14);
  ctx.fillStyle = "#94A3B8";
  ctx.fillRect(-10, torsoBot - 21, 20, 16);
  ctx.strokeRect(-10, torsoBot - 21, 20, 16);
  ctx.restore();

  // 4. Neck, Uniform Collar, Arm Articulation & Loadout Props
  ctx.fillStyle = skinShade;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  roundRectPath(ctx, -14, torsoTop - 16, 28, 24, 6);
  ctx.fill();
  ctx.stroke();

  // Crisp uniform collar lapels
  ctx.fillStyle = preset.uniformBase;
  ctx.beginPath();
  ctx.moveTo(-26, torsoTop + 2);
  ctx.lineTo(-10, torsoTop - 4);
  ctx.lineTo(-4, torsoTop + 14);
  ctx.lineTo(-28, torsoTop + 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, torsoTop + 2);
  ctx.lineTo(10, torsoTop - 4);
  ctx.lineTo(4, torsoTop + 14);
  ctx.lineTo(28, torsoTop + 16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const shL: [number, number] = [-46, torsoTop + 18];
  const shR: [number, number] = [46, torsoTop + 18];

  let elbowL: [number, number] = [-72, torsoTop + 58];
  let handL: [number, number] = [-54, torsoTop + 92];
  let elbowR: [number, number] = [72, torsoTop + 58];
  let handR: [number, number] = [54, torsoTop + 92];

  if (loadout === "rifle") {
    elbowL = [-68, torsoTop + 56];
    handL = [-24, torsoTop + 62];
    elbowR = [68, torsoTop + 54];
    handR = [28, torsoTop + 56];
  } else if (loadout === "flag") {
    elbowL = [-72, torsoTop + 58];
    handL = [-58, torsoTop + 96];
    elbowR = [80, torsoTop + 34];
    handR = [84, torsoTop - 12];
  } else if (loadout === "shield_grenade") {
    elbowL = [-80, torsoTop + 52];
    handL = [-68, torsoTop + 72];
    elbowR = [88, torsoTop + 28];
    handR = [104, torsoTop - 16];
  } else if (pose === "salute") {
    elbowR = [84, torsoTop + 16];
    handR = [54, torsoTop - 52];
  } else if (pose === "wave") {
    elbowR = [86, torsoTop + 12];
    handR = [98, torsoTop - 48];
  } else if (pose === "point") {
    elbowL = [-82, torsoTop + 42];
    handL = [-116, torsoTop + 6];
    elbowR = [72, torsoTop + 56];
    handR = [52, torsoTop + 92];
  } else if (pose === "cheer") {
    elbowL = [-86, torsoTop + 8];
    handL = [-92, torsoTop - 58];
    elbowR = [86, torsoTop + 8];
    handR = [92, torsoTop - 58];
  } else if (pose === "laugh") {
    elbowL = [-76, torsoTop + 48];
    handL = [-44, torsoTop + 68];
    elbowR = [82, torsoTop + 16];
    handR = [94, torsoTop - 32];
  }

  // Draw Left & Right Arms
  drawLimb(ctx, shL, elbowL, handL, 21, preset.uniformBase, ink, 5);
  drawLimb(ctx, shR, elbowR, handR, 21, preset.uniformBase, ink, 5);
  if (preset.camoStyle === "disruptive") {
    ctx.fillStyle = preset.camoB;
    ctx.beginPath();
    ctx.ellipse((shL[0] + elbowL[0]) * 0.5, (shL[1] + elbowL[1]) * 0.5 + 8, 7, 5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse((shR[0] + elbowR[0]) * 0.5, (shR[1] + elbowR[1]) * 0.5 + 8, 7, 5, -0.3, 0, Math.PI * 2);
    ctx.fill();
  } else if (preset.camoStyle === "digital") {
    ctx.fillStyle = preset.camoA;
    ctx.fillRect((shL[0] + elbowL[0]) * 0.5 - 5, (shL[1] + elbowL[1]) * 0.5 + 4, 10, 8);
    ctx.fillRect((shR[0] + elbowR[0]) * 0.5 - 5, (shR[1] + elbowR[1]) * 0.5 + 4, 10, 8);
  }

  // Faction Shoulder Flag Patch (on left upper sleeve) + Chest Tag Badge for clear faction ID
  ctx.save();
  ctx.translate(shL[0] - 8, shL[1] + 12);
  ctx.rotate(0.24);
  const pw = 24;
  const ph = 16;
  if (faction === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-pw * 0.5, -ph * 0.5, pw * 0.28, ph);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(-pw * 0.5 + pw * 0.28, -ph * 0.5, pw * 0.72, ph);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(3, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(4.4, -0.8, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (faction === "china") {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
    ctx.fillStyle = "#FFDE00";
    ctx.beginPath();
    ctx.arc(-pw * 0.25, -ph * 0.16, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else if (faction === "usa") {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
      ctx.fillRect(-pw * 0.5, -ph * 0.5 + i * (ph / 5), pw, ph / 5);
    }
    ctx.fillStyle = "#0A3161";
    ctx.fillRect(-pw * 0.5, -ph * 0.5, pw * 0.48, ph * 0.6);
  } else {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = preset.patchColors[i];
      ctx.fillRect(-pw * 0.5, -ph * 0.5 + i * (ph / 3), pw, ph / 3);
    }
    if (faction === "india") {
      ctx.fillStyle = "#000080";
      ctx.beginPath();
      ctx.arc(0, 0, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2.2;
  ctx.strokeRect(-pw * 0.5, -ph * 0.5, pw, ph);
  ctx.restore();

  // Distinct Chest Nameplate (pure white rectangular plate w/ bold black username) OR Faction Flag Badge (front) OR Tactical Rucksack (back)
  if (facing === "back") {
    ctx.save();
    const rx = -34;
    const ry = torsoTop + 16;
    const rw = 68;
    const rh = 78;
    ctx.fillStyle = preset.vestColor;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    roundRectPath(ctx, rx, ry, rw, rh, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = preset.camoA;
    roundRectPath(ctx, rx - 4, ry - 10, rw + 8, 24, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = preset.camoB;
    roundRectPath(ctx, rx + 10, ry + 26, rw - 20, 34, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = ink;
    ctx.lineWidth = 5;
    for (const sx of [-24, 24]) {
      ctx.beginPath();
      ctx.moveTo(sx, torsoTop + 4);
      ctx.lineTo(sx, ry + rh);
      ctx.stroke();
    }
    ctx.restore();
  } else if (options.chestNameplate && options.username) {
    // Pure white rectangular military chest nameplate attached directly to uniform vest
    const rawUser = options.username.startsWith("@") ? options.username.slice(1) : options.username;
    const plateText = rawUser.length > 18 ? `${rawUser.slice(0, 17)}…` : rawUser;
    ctx.save();
    if (flip < 0) {
      ctx.scale(-1, 1);
    }
    const bw = 96;
    const bh = 28;
    const bx = -bw * 0.5;
    const by = torsoTop + 20;

    // Subtle crisp border shadow for separation on olive vest
    ctx.fillStyle = "#111111";
    ctx.fillRect(bx + 1.5, by + 1.5, bw, bh);

    // Pure white rectangular plate background (#FFFFFF) with solid black border
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 2.8;
    ctx.strokeRect(bx, by, bw, bh);

    // Bold black username centered clearly inside the rectangular plate
    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const fontSize = plateText.length > 14 ? 11.5 : plateText.length > 10 ? 13 : 14.5;
    ctx.font = `900 ${fontSize}px Arial, Helvetica, sans-serif`;
    ctx.fillText(plateText, 0, by + bh * 0.53, bw - 8);
    ctx.restore();
  } else if (
    faction === "india" ||
    faction === "russia" ||
    faction === "pakistan" ||
    faction === "china" ||
    faction === "usa"
  ) {
    ctx.save();
    const bx = -29;
    const by = torsoTop + 20;
    const bw = 58;
    const bh = 20;
    if (faction === "pakistan") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(bx, by, 14, bh);
      ctx.fillStyle = "#0E6B38";
      ctx.fillRect(bx + 14, by, bw - 14, bh);
    } else if (faction === "china") {
      ctx.fillStyle = "#DE2910";
      ctx.fillRect(bx, by, bw, bh);
    } else if (faction === "russia") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(bx, by, bw, bh / 3);
      ctx.fillStyle = "#0039A6";
      ctx.fillRect(bx, by + bh / 3, bw, bh / 3);
      ctx.fillStyle = "#D52B1E";
      ctx.fillRect(bx, by + (bh * 2) / 3, bw, bh / 3);
    } else if (faction === "usa") {
      ctx.fillStyle = "#0A3161";
      ctx.fillRect(bx, by, 24, bh);
      ctx.fillStyle = "#B22234";
      ctx.fillRect(bx + 24, by, bw - 24, bh * 0.5);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(bx + 24, by + bh * 0.5, bw - 24, bh * 0.5);
    } else {
      ctx.fillStyle = "#FF9933";
      ctx.fillRect(bx, by, bw, bh);
    }
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, bx, by, bw, bh, 4);
    ctx.stroke();

    const badgeText =
      faction === "india"
        ? "IND"
        : faction === "russia"
        ? "RUS"
        : faction === "pakistan"
        ? "PAK"
        : faction === "china"
        ? "CHN"
        : "USA";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 12px sans-serif";
    ctx.strokeStyle = ink;
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    if (faction !== "india") ctx.strokeText(badgeText, 0, by + bh * 0.54);
    ctx.fillStyle =
      faction === "india"
        ? "#111111"
        : faction === "china"
        ? "#FFDE00"
        : "#FFFFFF";
    ctx.fillText(badgeText, 0, by + bh * 0.54);
    ctx.restore();
  }

  // Hand mittens
  for (const [hx, hy] of [handL, handR]) {
    ctx.fillStyle = skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.arc(hx, hy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 5. Rounded Expressive Head + Wide-Open Eyes (lid = 1.0) + Brows + Talk Mouth + Headgear
  const headX = 0;
  const headY = torsoTop - 64 + (pose === "laugh" ? -4 : 0);
  const rx = 62;
  const ry = 56;

  ctx.save();
  ctx.translate(headX, headY);
  if (pose === "laugh") ctx.rotate(-0.08);

  const traceHead = () => {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = rx * ca * (1 - 0.05 * sa);
      const py = ry * sa;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  };

  traceHead();
  ctx.fillStyle = skin;
  ctx.fill();

  // Subtle right-side cel-shadow crescent
  ctx.save();
  traceHead();
  ctx.clip();
  ctx.fillStyle = skinShade;
  ctx.beginPath();
  ctx.arc(rx * 0.36, ry * 0.14, rx * 0.92, 0, Math.PI * 2);
  ctx.fill();
  traceHead();
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.ellipse(-rx * 0.14, -ry * 0.08, rx * 0.88, ry * 0.88, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  traceHead();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 6.2;
  ctx.stroke();

  // Ears
  for (const es of [-1, 1]) {
    ctx.fillStyle = es > 0 ? skinShade : skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(es * (rx + 4), 4, 10, 14, es * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  if (facing === "back") {
    ctx.save();
    traceHead();
    ctx.clip();
    ctx.fillStyle = "#1E1B18";
    ctx.fillRect(-rx - 6, -ry - 6, rx * 2 + 12, ry * 1.45);
    ctx.restore();
    traceHead();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 6.2;
    ctx.stroke();

    drawHeadgear(ctx, preset, ink);
    ctx.restore();
  } else {
  // Wide-Open Expressive Eyes (lid = 1.0, full sclera + iris + catchlight) or 3-frame blink
  const eyeY = -4;
  const eyeOffX = 24;
  const lookX = clamp(options.lookX ?? 0, -1, 1) * 4;
  const lookY = clamp(options.lookY ?? 0, -1, 1) * 3;
  const openH = Math.max(0.08, 1 - blink);

  for (const es of [-1, 1]) {
    const ex = es * eyeOffX;
    if (blink > 0.78) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - 13, eyeY);
      ctx.lineTo(ex + 13, eyeY);
      ctx.stroke();
    } else if (brow === "laughing" && pose === "laugh" && mouth === "laugh") {
      // Happy squinting laugh arcs when roaring with laughter
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.8;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY + 4, 13, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    } else {
      // Full wide-open expressive cartoon eyes (`lid = 1.0`)
      ctx.fillStyle = "#FFFFFF";
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, 14, 15.5 * openH, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupil + catchlight dot
      ctx.fillStyle = ink;
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + lookY * openH, 6.2 * Math.min(1, openH + 0.2), 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#FFFFFF";
      ctx.beginPath();
      ctx.arc(ex + lookX - 2.2, eyeY + lookY * openH - 2.4, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Articulated Eyebrows
    ctx.strokeStyle = ink;
    ctx.lineWidth = 5.2;
    ctx.lineCap = "round";
    let browTilt = 0;
    let browY = eyeY - 22;
    if (brow === "angry") {
      browTilt = es * 0.34;
      browY = eyeY - 19;
    } else if (brow === "proud") {
      browTilt = -es * 0.12;
      browY = eyeY - 24;
    } else if (brow === "shocked") {
      browTilt = -es * 0.22;
      browY = eyeY - 29;
    } else if (brow === "laughing") {
      browTilt = -es * 0.16;
      browY = eyeY - 25;
    }
    ctx.save();
    ctx.translate(ex, browY);
    ctx.rotate(browTilt);
    ctx.beginPath();
    ctx.moveTo(-13, 0);
    ctx.lineTo(13, 0);
    ctx.stroke();
    ctx.restore();
  }

  // Subtle nose bridge + optional mustache (for Pakistan/Iran veteran presets)
  ctx.strokeStyle = ink;
  ctx.lineWidth = 3.5;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 10, 5, 0.2, Math.PI * 0.85);
  ctx.stroke();

  if (preset.hasMustache) {
    ctx.fillStyle = "#1E1B18";
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-12, 13, -24, 18, -28, 25);
    ctx.bezierCurveTo(-16, 25, -6, 23, 0, 21);
    ctx.bezierCurveTo(6, 23, 16, 25, 28, 25);
    ctx.bezierCurveTo(24, 18, 12, 13, 0, 18);
    ctx.closePath();
    ctx.fill();
  }

  // Active Lip-Sync Mouth Shapes (`talk()` compatible)
  const my = 31;
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.2;
  ctx.lineCap = "round";
  if (mouth === "closed") {
    ctx.beginPath();
    ctx.moveTo(-12, my);
    ctx.quadraticCurveTo(0, my + 4, 12, my);
    ctx.stroke();
  } else if (mouth === "grin") {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.ellipse(0, my - 2, 18, 10, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mouth === "laugh" || mouth === "wide") {
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my - 2, 20, mouth === "laugh" ? 16 : 13, 0, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E86E78";
    ctx.beginPath();
    ctx.ellipse(0, my + 7, 10, 5, 0, 0, Math.PI);
    ctx.fill();
  } else if (mouth === "round") {
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my + 2, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // "open"
    ctx.fillStyle = "#5A1E28";
    ctx.beginPath();
    ctx.ellipse(0, my + 1, 14, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Headgear (Beret / Cap / Ballistic Helmet)
  drawHeadgear(ctx, preset, ink);
  ctx.restore();
  }

  // 6. Equipped Loadout Props (drawn cleanly with gripping hand overlap)
  if (loadout === "rifle") {
    drawRifle(ctx, 2, torsoTop + 56, -0.14, ink);
    // Re-draw gripping knuckles over pistol grip & forend
    for (const [hx, hy] of [handL, handR]) {
      ctx.fillStyle = skin;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(hx, hy + 2, 10.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (loadout === "flag") {
    drawWavingFlag(ctx, handR[0], handR[1], windPhase, ink, faction);
    ctx.fillStyle = skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handR[0], handR[1], 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (loadout === "shield_grenade") {
    drawTacticalShield(ctx, handL[0] - 8, handL[1] - 6, ink);
    drawGrenade(ctx, handR[0] + 4, handR[1] - 12, ink);
    ctx.fillStyle = skin;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(handR[0], handR[1], 10.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 7. Overhead @username Floating Badge (always un-mirrored)
  if (options.username && !options.hideOverheadBadge) {
    drawUsernameBadge(
      ctx,
      options.username,
      headX,
      headY - 98,
      ink,
      flip,
      options.glowIntensity ?? 0,
      options.glowColor ?? "#22D3EE"
    );
  }

  ctx.restore();
}

/**
 * Creates a Three.js 2.5D cutout plane carrying the procedural Soldier canvas texture.
 */
export function createSoldier(options: SoldierOptions = {}): SoldierHandle {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d")!;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
  });

  const geo = new THREE.PlaneGeometry(1.6, 2.0);
  geo.translate(0, 1.0, 0); // ground pivot at y = 0
  const mesh = new THREE.Mesh(geo, mat);
  const group = new THREE.Group();
  group.name = `Soldier_${options.faction ?? "india"}`;
  group.add(mesh);

  const update = (nextOpts: SoldierOptions) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    renderSoldier2D(ctx, {
      ...nextOpts,
      canvas2D: {
        x: canvas.width * 0.5,
        y: canvas.height * 0.92,
        scale: 1.12,
        ...nextOpts.canvas2D,
      },
    });
    tex.needsUpdate = true;
  };

  update(options);

  if (options.position) group.position.set(...options.position);
  if (options.scale !== undefined) group.scale.setScalar(options.scale);

  return { group, mesh, texture: tex, canvas, update };
}

function isCanvas2D(ctx: SoldierRenderTarget): ctx is CanvasRenderingContext2D {
  return (
    typeof ctx === "object" &&
    ctx !== null &&
    typeof (ctx as CanvasRenderingContext2D).fillRect === "function" &&
    typeof (ctx as CanvasRenderingContext2D).beginPath === "function"
  );
}

export function renderSoldier(ctx: CanvasRenderingContext2D, options?: SoldierOptions): void;
export function renderSoldier(
  ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D },
  options?: SoldierOptions
): SoldierHandle;
export function renderSoldier(
  ctx: SoldierRenderTarget,
  options: SoldierOptions = {}
): SoldierHandle | void {
  if (isCanvas2D(ctx)) {
    renderSoldier2D(ctx, options);
    return;
  }
  const handle = createSoldier(options);
  if (ctx instanceof THREE.Object3D) {
    ctx.add(handle.group);
  } else if ("scene" in ctx && ctx.scene instanceof THREE.Object3D) {
    ctx.scene.add(handle.group);
  } else if ("parent" in ctx && ctx.parent instanceof THREE.Object3D) {
    ctx.parent.add(handle.group);
  }
  return handle;
}
