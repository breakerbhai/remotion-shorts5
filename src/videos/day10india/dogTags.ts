// DAY 10 ("RED ALERT, RAFALE & BRAHMOS, AGNI-5 SILO & 20K->25K")
// HIGH-PRIORITY ULTRA-READABLE 3D METALLIC / MILITARY DOG-TAG NAMEPLATES
// - Large, bold yellow/white typography on dark translucent tactical backing (ZERO CSS blur!)
// - Riveted gunmetal frame, glowing saffron (#FF9933) / green (#138808) border, bold #111111 ink outline
// - Crisp role badge (RADAR OP, RAFALE PILOT, BRAHMOS CREW, AGNI-5 RESERVE, COMMANDER)
// - Auto-sized font filling full tag width so EVERY follower handle is crystal legible on mobile screens!

import * as THREE from "three";

export type DogTagRole =
  | "RADAR OP"
  | "RAFALE PILOT"
  | "BRAHMOS CREW"
  | "AGNI-5 RESERVE"
  | "COMMANDER";

export interface DogTagOptions {
  handle: string;
  role: DogTagRole;
  width?: number; // world units (default 3.2m wide for instant mobile readability!)
  accent?: "saffron" | "green" | "gold" | "cyan";
}

export interface DogTagHandle {
  group: THREE.Group;
  mesh: THREE.Mesh;
  texture: THREE.CanvasTexture;
  material: THREE.MeshBasicMaterial;
  dispose: () => void;
}

const ACCENT_COLORS: Record<NonNullable<DogTagOptions["accent"]>, { top: string; bot: string; roleBg: string; roleFg: string; handle: string }> = {
  saffron: {
    top: "#FF9933",
    bot: "#138808",
    roleBg: "#FF9933",
    roleFg: "#111111",
    handle: "#FEF08A",
  },
  green: {
    top: "#22C55E",
    bot: "#FF9933",
    roleBg: "#16A34A",
    roleFg: "#FFFFFF",
    handle: "#FFFFFF",
  },
  gold: {
    top: "#FACC15",
    bot: "#FF9933",
    roleBg: "#FACC15",
    roleFg: "#111111",
    handle: "#FFFFFF",
  },
  cyan: {
    top: "#38BDF8",
    bot: "#138808",
    roleBg: "#0EA5E9",
    roleFg: "#FFFFFF",
    handle: "#FEF08A",
  },
};

function drawRoundRect(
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
  ctx.arcTo(x + w, y, x + w, y + rr, rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
  ctx.lineTo(x + rr, y + h);
  ctx.arcTo(x, y + h, x, y + h - rr, rr);
  ctx.lineTo(x, y + rr);
  ctx.arcTo(x, y, x + rr, y, rr);
  ctx.closePath();
}

function drawDogTagCanvas(options: DogTagOptions): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 304;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const pal = ACCENT_COLORS[options.accent ?? "saffron"];
  const label = options.handle.startsWith("@") ? options.handle : `@${options.handle}`;

  // Subtle metallic glow ring (solid layered strokes, ZERO blur!)
  drawRoundRect(ctx, 14, 18, 996, 268, 36);
  ctx.strokeStyle = "rgba(255, 153, 51, 0.42)";
  ctx.lineWidth = 18;
  ctx.stroke();

  // Hard comic-toon ink shadow offset
  drawRoundRect(ctx, 30, 34, 972, 248, 30);
  ctx.fillStyle = "#0b0a0c";
  ctx.fill();

  // Outer gunmetal dog-tag plate
  drawRoundRect(ctx, 22, 24, 972, 248, 30);
  const metalGrad = ctx.createLinearGradient(0, 24, 0, 272);
  metalGrad.addColorStop(0.0, "#334155");
  metalGrad.addColorStop(0.45, "#0F172A");
  metalGrad.addColorStop(1.0, "#090D16");
  ctx.fillStyle = metalGrad;
  ctx.fill();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 12;
  ctx.stroke();

  // Dark translucent tactical backing panel inside metallic rim
  drawRoundRect(ctx, 38, 40, 940, 216, 22);
  ctx.fillStyle = "rgba(10, 14, 24, 0.94)";
  ctx.fill();

  // Split Saffron (top/left) -> Green (bottom/right) glowing military border
  const borderGrad = ctx.createLinearGradient(38, 40, 978, 256);
  borderGrad.addColorStop(0.0, pal.top);
  borderGrad.addColorStop(0.5, "#FFFFFF");
  borderGrad.addColorStop(1.0, pal.bot);
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = 9;
  ctx.stroke();

  // Corner dog-tag steel rivets
  const rivets: Array<[number, number]> = [
    [66, 68],
    [950, 68],
    [66, 228],
    [950, 228],
  ];
  for (const [rx, ry] of rivets) {
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(rx, ry, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#CBD5E1";
    ctx.beginPath();
    ctx.arc(rx - 1, ry - 1, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Left dog-tag notch / chain hole accent
  ctx.fillStyle = "#FF9933";
  ctx.fillRect(92, 60, 24, 10);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(118, 60, 24, 10);
  ctx.fillStyle = "#138808";
  ctx.fillRect(144, 60, 24, 10);

  // Role badge chip (top centered)
  ctx.font = "900 34px 'Arial Black', Impact, sans-serif";
  const roleW = Math.max(240, ctx.measureText(options.role).width + 64);
  const roleX = 508 - roleW * 0.5;
  drawRoundRect(ctx, roleX, 50, roleW, 50, 14);
  ctx.fillStyle = pal.roleBg;
  ctx.fill();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = pal.roleFg;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(options.role, 508, 76);

  // Subtle horizontal tactical divider
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  ctx.fillRect(104, 114, 808, 3);

  // HUGE, ULTRA-BOLD FOLLOWER HANDLE (auto-fitted cleanly up to 840px width)
  let fontSize = 92;
  while (fontSize > 48) {
    ctx.font = `900 ${fontSize}px 'Arial Black', Impact, sans-serif`;
    if (ctx.measureText(label).width <= 836) break;
    fontSize -= 4;
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  // Thick dark ink outline for instant readability over explosions, clouds, or flags
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 14;
  ctx.lineJoin = "round";
  ctx.strokeText(label, 508, 184);

  ctx.fillStyle = pal.handle;
  ctx.fillText(label, 508, 184);

  // Bottom pointer notch arrow
  ctx.beginPath();
  ctx.moveTo(476, 270);
  ctx.lineTo(540, 270);
  ctx.lineTo(508, 298);
  ctx.closePath();
  ctx.fillStyle = pal.top;
  ctx.fill();
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 6;
  ctx.stroke();

  return canvas;
}

const sharedGeos = new Map<number, THREE.PlaneGeometry>();

function getTagGeo(width: number): THREE.PlaneGeometry {
  const key = Math.round(width * 100);
  const existing = sharedGeos.get(key);
  if (existing) return existing;
  const height = width * (304 / 1024);
  const geo = new THREE.PlaneGeometry(width, height);
  // Pivot at bottom arrow tip so floating above a soldier head is exact
  geo.translate(0, height * 0.5, 0);
  sharedGeos.set(key, geo);
  return geo;
}

export function createDogTagNameplate(options: DogTagOptions): DogTagHandle {
  const width = options.width ?? 3.4;
  const canvas = drawDogTagCanvas(options);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
    depthTest: false, // Never clipped by smoke puffs, barrels, or wingtips!
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(getTagGeo(width), material);
  mesh.renderOrder = 20;
  const group = new THREE.Group();
  group.name = `DogTag_${options.handle}`;
  group.add(mesh);

  return {
    group,
    mesh,
    texture,
    material,
    dispose: () => {
      texture.dispose();
      material.dispose();
    },
  };
}
