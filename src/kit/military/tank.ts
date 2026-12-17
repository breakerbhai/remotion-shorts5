// KIT · MILITARY · INDIAN ARMY BATTLE TANK (Arjun Mk-1A / T-90S Bhishma Hybrid MBT)
// Layered hard-surface procedural geometry, weathered matte military steel shaders (roughness = 0.85),
// authentic Indian Army camouflage (#424824 / #2E3316 / #5A553C), Tiranga insignia, and dual-mode
// `renderTank(ctx, options)` supporting both Three.js scenes/groups and 2.5D CanvasRenderingContext2D.
import * as THREE from "three";

export const TANK_PALETTE = {
  camoOlive: "#424824",
  camoDark: "#2E3316",
  camoTan: "#5A553C",
  glacisOlive: "#4B5320",
  skirtOlive: "#3E4426",
  skirtShadow: "#2F341D",
  eraOlive: "#3A3E22",
  gunmetalDark: "#252924",
  wornSteel: "#7B8075",
  rubberBlack: "#1A1B18",
  canvasTarp: "#6B6448",
  mudDark: "#3B3123",
  mudLight: "#544734",
  ink: "#111111",
  tirangaSaffron: "#FF9933",
  tirangaWhite: "#FFFFFF",
  tirangaGreen: "#138808",
  chakraNavy: "#000080",
} as const;

export interface TankCanvas2DOptions {
  x?: number;
  y?: number;
  scale?: number;
  flipX?: boolean;
  viewAngle?: number; // 0 = 3/4 front-left showcase
}

export interface TankOptions {
  position?: [number, number, number];
  rotationY?: number;
  scale?: number;
  turretYaw?: number;
  gunElevation?: number;
  recoil?: number;
  trackPhase?: number;
  hmgYaw?: number;
  roadWheelCount?: 6 | 7;
  unitNumber?: string;
  baNumber?: string;
  showTiranga?: boolean;
  camoColors?: [string, string, string];
  inkOutlines?: boolean;
  inkColor?: string;
  mudIntensity?: number;
  roughness?: number;
  headlightsOn?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  canvas2D?: TankCanvas2DOptions;
}

export interface TankTextureBundle {
  armorMap: THREE.CanvasTexture;
  armorBump: THREE.CanvasTexture;
  armorRoughness: THREE.CanvasTexture;
  trackMap: THREE.CanvasTexture;
  trackBump: THREE.CanvasTexture;
  decalMap: THREE.CanvasTexture;
  contactAlpha: THREE.CanvasTexture;
}

export interface TankHandle {
  group: THREE.Group;
  hull: THREE.Group;
  turret: THREE.Group;
  gunAssembly: THREE.Group;
  barrelTube: THREE.Group;
  hmgGroup: THREE.Group;
  roadWheels: THREE.Object3D[];
  sprockets: THREE.Object3D[];
  idlers: THREE.Object3D[];
  returnRollers: THREE.Object3D[];
  textures: TankTextureBundle;
  setPose: (pose: {
    turretYaw?: number;
    gunElevation?: number;
    recoil?: number;
    trackPhase?: number;
    hmgYaw?: number;
  }) => void;
}

export type TankRenderTarget =
  | THREE.Object3D
  | { scene: THREE.Object3D }
  | { parent: THREE.Object3D }
  | CanvasRenderingContext2D;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!];
}

function toTex(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(canvas);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  t.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

/**
 * Draws a crisp weathered Indian Tiranga flag + tactical stencil onto a 2D canvas.
 */
function paintTirangaAndStencil(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  unitNumber: string,
  baNumber: string
): void {
  ctx.save();
  // Subtle dark armor backing plate border
  ctx.fillStyle = "rgba(18, 20, 14, 0.72)";
  ctx.fillRect(x - 4, y - 4, w + 8, h + 8);

  const stripeH = h / 3;
  ctx.fillStyle = TANK_PALETTE.tirangaSaffron;
  ctx.fillRect(x, y, w, stripeH);
  ctx.fillStyle = TANK_PALETTE.tirangaWhite;
  ctx.fillRect(x, y + stripeH, w, stripeH);
  ctx.fillStyle = TANK_PALETTE.tirangaGreen;
  ctx.fillRect(x, y + stripeH * 2, w, stripeH);

  // Ashoka Chakra (24-spoke wheel)
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  const r = stripeH * 0.42;
  ctx.strokeStyle = TANK_PALETTE.chakraNavy;
  ctx.lineWidth = Math.max(1.2, r * 0.14);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = Math.max(0.7, r * 0.06);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    ctx.stroke();
  }

  // Painted matte weathering over insignia so it blends into armor
  const dust = ctx.createLinearGradient(x, y, x, y + h);
  dust.addColorStop(0, "rgba(75, 83, 32, 0.10)");
  dust.addColorStop(1, "rgba(46, 51, 22, 0.28)");
  ctx.fillStyle = dust;
  ctx.fillRect(x, y, w, h);

  // Tactical formation triangle + unit number beside Tiranga
  const sx = x + w + 18;
  ctx.fillStyle = "rgba(232, 228, 206, 0.88)";
  ctx.beginPath();
  ctx.moveTo(sx + 18, y + 6);
  ctx.lineTo(sx + 36, y + h * 0.58);
  ctx.lineTo(sx, y + h * 0.58);
  ctx.closePath();
  ctx.fill();

  ctx.font = `bold ${Math.round(h * 0.56)}px monospace`;
  ctx.textBaseline = "middle";
  ctx.fillText(unitNumber, sx + 44, y + h * 0.36);

  ctx.font = `bold ${Math.round(h * 0.28)}px monospace`;
  ctx.fillStyle = "rgba(220, 216, 195, 0.82)";
  ctx.fillText(`BA ${baNumber}`, sx, y + h * 0.84);
  ctx.restore();
}

/**
 * Generates procedural 1024x1024 military steel camo albedo, directional weld-seam bump,
 * high-roughness (~0.85) matte paint map, track/mud map, and Tiranga tactical decal map.
 */
export function createTankTextureBundle(options: TankOptions = {}): TankTextureBundle {
  const camo = options.camoColors ?? [
    TANK_PALETTE.camoOlive,
    TANK_PALETTE.camoDark,
    TANK_PALETTE.camoTan,
  ];
  const mud = clamp(options.mudIntensity ?? 0.75, 0, 1);
  const unitNumber = options.unitNumber ?? "42";
  const baNumber = options.baNumber ?? "04X-1182";
  const rng = makeRng(7919);

  // 1. Armor Albedo / Bump / Roughness (1024x1024)
  const S = 1024;
  const [cAlb, gAlb] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);

  gAlb.fillStyle = camo[0];
  gAlb.fillRect(0, 0, S, S);
  gBmp.fillStyle = "rgb(128,128,128)";
  gBmp.fillRect(0, 0, S, S);
  // Roughness baseline = 0.85 (217/255) -> strictly matte rolled armor, zero plastic sheen
  gRgh.fillStyle = "rgb(217,217,217)";
  gRgh.fillRect(0, 0, S, S);

  // Disruptive Indian Army Olive-Drab / Dark Forest / Desert-Tan camouflage blotches
  for (let i = 0; i < 64; i++) {
    const cx = rng() * S;
    const cy = rng() * S;
    const rx = 55 + rng() * 140;
    const ry = 38 + rng() * 100;
    const col = i % 2 === 0 ? camo[1] : camo[2];
    gAlb.save();
    gAlb.translate(cx, cy);
    gAlb.rotate(rng() * Math.PI);
    gAlb.fillStyle = col;
    gAlb.globalAlpha = 0.62 + rng() * 0.25;
    gAlb.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const radScale = 0.72 + rng() * 0.45;
      const px = Math.cos(a) * rx * radScale;
      const py = Math.sin(a) * ry * radScale;
      if (k === 0) gAlb.moveTo(px, py);
      else gAlb.lineTo(px, py);
    }
    gAlb.closePath();
    gAlb.fill();
    gAlb.restore();
  }

  // Rolled homogenous steel micro-grain
  for (let i = 0; i < 3600; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 1.5 + rng() * 5.5;
    gBmp.fillStyle = rng() > 0.5 ? "rgba(154,154,154,0.16)" : "rgba(102,102,102,0.16)";
    gBmp.fillRect(x, y, r, r * 0.7);
  }

  // Armor plate seams + directional weld beads + dome rivets
  const grid = [0, 256, 512, 768, 1024];
  for (let gx = 0; gx < grid.length - 1; gx++) {
    for (let gy = 0; gy < grid.length - 1; gy++) {
      const px = grid[gx];
      const py = grid[gy];
      const pw = grid[gx + 1] - px;
      const ph = grid[gy + 1] - py;

      // Dark panel recess line
      gAlb.strokeStyle = "rgba(16, 18, 12, 0.72)";
      gAlb.lineWidth = 4;
      gAlb.strokeRect(px + 2, py + 2, pw - 4, ph - 4);
      gBmp.strokeStyle = "rgb(62,62,62)";
      gBmp.lineWidth = 5;
      gBmp.strokeRect(px + 2, py + 2, pw - 4, ph - 4);

      // Directional weld seam ripples along top & left borders
      for (let w = 10; w < pw - 10; w += 9) {
        gBmp.fillStyle = "rgb(192,192,192)";
        gBmp.beginPath();
        gBmp.ellipse(px + w, py + 7, 4.5, 2.4, 0.45, 0, Math.PI * 2);
        gBmp.fill();
        gAlb.fillStyle = "rgba(86, 92, 68, 0.45)";
        gAlb.fillRect(px + w - 2, py + 5, 4, 3);
      }

      // Rivets / hex bolts with subtle metallic sheen (lower roughness ~0.38 on bolt crowns)
      const inset = 18;
      for (let rx = px + inset; rx <= px + pw - inset; rx += 48) {
        for (const ry of [py + inset, py + ph - inset]) {
          gAlb.fillStyle = "rgba(18, 20, 14, 0.7)";
          gAlb.beginPath();
          gAlb.arc(rx + 1.5, ry + 1.5, 5.2, 0, Math.PI * 2);
          gAlb.fill();

          gAlb.fillStyle = "#5C624E";
          gAlb.beginPath();
          gAlb.arc(rx, ry, 4.4, 0, Math.PI * 2);
          gAlb.fill();

          gBmp.fillStyle = "rgb(232,232,232)";
          gBmp.beginPath();
          gBmp.arc(rx, ry, 4.2, 0, Math.PI * 2);
          gBmp.fill();

          gRgh.fillStyle = "rgb(98,98,98)"; // subtle metallic gleam on rivet heads
          gRgh.beginPath();
          gRgh.arc(rx, ry, 4.2, 0, Math.PI * 2);
          gRgh.fill();
        }
      }
    }
  }

  // Subtle metallic scratches & chipped paint revealing worn steel
  for (let i = 0; i < 190; i++) {
    const x1 = rng() * S;
    const y1 = rng() * S;
    const ang = (rng() - 0.5) * 0.8;
    const len = 14 + rng() * 58;
    const x2 = x1 + Math.cos(ang) * len;
    const y2 = y1 + Math.sin(ang) * len;

    gAlb.strokeStyle = "rgba(135, 140, 128, 0.58)";
    gAlb.lineWidth = 1.2 + rng() * 1.4;
    gAlb.beginPath();
    gAlb.moveTo(x1, y1);
    gAlb.lineTo(x2, y2);
    gAlb.stroke();

    gBmp.strokeStyle = "rgb(82,82,82)";
    gBmp.lineWidth = 1.8;
    gBmp.beginPath();
    gBmp.moveTo(x1, y1);
    gBmp.lineTo(x2, y2);
    gBmp.stroke();

    gRgh.strokeStyle = "rgb(102,102,102)"; // bare metal scratch sheen
    gRgh.lineWidth = 2.0;
    gRgh.beginPath();
    gRgh.moveTo(x1, y1);
    gRgh.lineTo(x2, y2);
    gRgh.stroke();
  }

  // Mud & dry dust weathering splatters (ultra-matte roughness ~0.94)
  if (mud > 0.02) {
    const count = Math.round(280 * mud);
    for (let i = 0; i < count; i++) {
      const mx = rng() * S;
      const my = rng() * S;
      const mr = 4 + rng() * 24;
      gAlb.fillStyle = rng() > 0.4 ? "rgba(59, 49, 35, 0.34)" : "rgba(84, 71, 52, 0.28)";
      gAlb.beginPath();
      gAlb.ellipse(mx, my, mr, mr * (0.5 + rng() * 0.6), rng() * Math.PI, 0, Math.PI * 2);
      gAlb.fill();
      gRgh.fillStyle = "rgba(242, 242, 242, 0.6)";
      gRgh.beginPath();
      gRgh.arc(mx, my, mr, 0, Math.PI * 2);
      gRgh.fill();
    }
  }

  // 2. Track & Mud Texture (512x512)
  const TS = 512;
  const [cTrk, gTrk] = makeCanvas(TS, TS);
  const [cTrkB, gTrkB] = makeCanvas(TS, TS);
  gTrk.fillStyle = "#2A2B26";
  gTrk.fillRect(0, 0, TS, TS);
  gTrkB.fillStyle = "rgb(105,105,105)";
  gTrkB.fillRect(0, 0, TS, TS);

  for (let row = 0; row < TS; row += 32) {
    gTrk.fillStyle = "#1B1C18";
    gTrk.fillRect(0, row, TS, 6);
    gTrk.fillStyle = "#5B5F54";
    gTrk.fillRect(0, row + 10, TS, 7);
    gTrkB.fillStyle = "rgb(225,225,225)";
    gTrkB.fillRect(0, row + 9, TS, 9);
  }
  for (let i = 0; i < 240; i++) {
    const mx = rng() * TS;
    const my = rng() * TS;
    const mr = 4 + rng() * 18;
    gTrk.fillStyle = `rgba(68, 56, 40, ${0.32 * mud})`;
    gTrk.beginPath();
    gTrk.arc(mx, my, mr, 0, Math.PI * 2);
    gTrk.fill();
  }

  // 3. Turret Insignia Decal (512x256)
  const [cDec, gDec] = makeCanvas(512, 256);
  gDec.fillStyle = camo[0];
  gDec.fillRect(0, 0, 512, 256);
  paintTirangaAndStencil(gDec, 28, 58, 178, 118, unitNumber, baNumber);

  // 4. Heavy Tracked Contact Shadow Alpha (256x256)
  const [cSh, gSh] = makeCanvas(256, 256);
  gSh.clearRect(0, 0, 256, 256);
  const gr = gSh.createRadialGradient(128, 128, 30, 128, 128, 126);
  gr.addColorStop(0, "rgba(255,255,255,0.96)");
  gr.addColorStop(0.68, "rgba(255,255,255,0.72)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  gSh.fillStyle = gr;
  gSh.fillRect(18, 10, 220, 236);

  return {
    armorMap: toTex(cAlb, true, 1, 1),
    armorBump: toTex(cBmp, false, 1, 1),
    armorRoughness: toTex(cRgh, false, 1, 1),
    trackMap: toTex(cTrk, true, 1, 2),
    trackBump: toTex(cTrkB, false, 1, 2),
    decalMap: toTex(cDec, true, 1, 1),
    contactAlpha: toTex(cSh, false, 1, 1),
  };
}

/**
 * Enhances a matte military MeshStandardMaterial with procedural world-space lower-chassis
 * mud/dust grading and weld-cavity darkening so it never looks like smooth plastic.
 */
function applyMilitarySteelShader(mat: THREE.MeshStandardMaterial, mudIntensity: number): void {
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uMud = { value: mudIntensity };
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vTankLocalPos;`
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nvTankLocalPos = (modelMatrix * vec4(transformed, 1.0)).xyz;`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nuniform float uMud;\nvarying vec3 vTankLocalPos;`
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        float lowBand = 1.0 - smoothstep(0.05, 0.95, vTankLocalPos.y);
        float grit = fract(sin(dot(floor(vTankLocalPos.xz * 24.0), vec2(12.9898, 78.233))) * 43758.5453);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.18, 0.13), lowBand * uMud * (0.45 + 0.25 * grit));`
      );
  };
  mat.customProgramCacheKey = () => `indian-armor-${mudIntensity.toFixed(2)}`;
}

interface TankMaterials {
  armor: THREE.MeshStandardMaterial;
  glacis: THREE.MeshStandardMaterial;
  skirt: THREE.MeshStandardMaterial;
  era: THREE.MeshStandardMaterial;
  gunSteel: THREE.MeshStandardMaterial;
  wornSteel: THREE.MeshStandardMaterial;
  trackSteel: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  canvas: THREE.MeshStandardMaterial;
  opticGlass: THREE.MeshStandardMaterial;
  headlightGlow: THREE.MeshStandardMaterial;
  decalMat: THREE.MeshStandardMaterial;
  darkAO: THREE.MeshBasicMaterial;
  inkLine: THREE.LineBasicMaterial;
}

function createMilitaryMaterials(
  tex: TankTextureBundle,
  options: TankOptions
): TankMaterials {
  const baseRoughness = clamp(options.roughness ?? 0.85, 0.65, 0.98);
  const mud = clamp(options.mudIntensity ?? 0.75, 0, 1);

  const makeArmorMat = (tint: string, metalness = 0.28, bumpScale = 0.032) => {
    const m = new THREE.MeshStandardMaterial({
      color: new THREE.Color(tint),
      map: tex.armorMap,
      bumpMap: tex.armorBump,
      bumpScale,
      roughnessMap: tex.armorRoughness,
      roughness: baseRoughness,
      metalness,
    });
    applyMilitarySteelShader(m, mud);
    return m;
  };

  const armor = makeArmorMat("#FFFFFF", 0.30, 0.036);
  const glacis = makeArmorMat(TANK_PALETTE.glacisOlive, 0.32, 0.04);
  const skirt = makeArmorMat(TANK_PALETTE.skirtOlive, 0.24, 0.028);
  const era = makeArmorMat(TANK_PALETTE.eraOlive, 0.34, 0.034);

  const gunSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color(TANK_PALETTE.gunmetalDark),
    bumpMap: tex.armorBump,
    bumpScale: 0.022,
    roughness: 0.62,
    metalness: 0.78,
  });

  const wornSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color(TANK_PALETTE.wornSteel),
    bumpMap: tex.armorBump,
    bumpScale: 0.018,
    roughness: 0.42,
    metalness: 0.86,
  });

  const trackSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#6D7068"),
    map: tex.trackMap,
    bumpMap: tex.trackBump,
    bumpScale: 0.045,
    roughness: 0.84,
    metalness: 0.68,
  });

  const rubber = new THREE.MeshStandardMaterial({
    color: new THREE.Color(TANK_PALETTE.rubberBlack),
    roughness: 0.92,
    metalness: 0.08,
  });

  const canvas = new THREE.MeshStandardMaterial({
    color: new THREE.Color(TANK_PALETTE.canvasTarp),
    bumpMap: tex.armorBump,
    bumpScale: 0.02,
    roughness: 0.93,
    metalness: 0.02,
  });

  const opticGlass = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#2C4F66"),
    emissive: new THREE.Color("#3D1E08"),
    emissiveIntensity: 0.45,
    roughness: 0.14,
    metalness: 0.85,
  });

  const headlightGlow = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFF4D4"),
    emissive: new THREE.Color(options.headlightsOn !== false ? "#FFE0A3" : "#222218"),
    emissiveIntensity: options.headlightsOn !== false ? 2.1 : 0,
    roughness: 0.2,
    metalness: 0.1,
  });

  const decalMat = new THREE.MeshStandardMaterial({
    map: tex.decalMap,
    bumpMap: tex.armorBump,
    bumpScale: 0.015,
    roughness: baseRoughness,
    metalness: 0.22,
  });

  const darkAO = new THREE.MeshBasicMaterial({
    color: "#11130D",
  });

  const inkLine = new THREE.LineBasicMaterial({
    color: options.inkColor ?? TANK_PALETTE.ink,
    transparent: true,
    opacity: 0.72,
  });

  return {
    armor,
    glacis,
    skirt,
    era,
    gunSteel,
    wornSteel,
    trackSteel,
    rubber,
    canvas,
    opticGlass,
    headlightGlow,
    decalMat,
    darkAO,
    inkLine,
  };
}

function addInkAndShadow(
  mesh: THREE.Mesh,
  mats: TankMaterials,
  inkOutlines: boolean,
  castShadow: boolean,
  receiveShadow: boolean,
  edgeThreshold = 26
): THREE.Mesh {
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  if (inkOutlines) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, edgeThreshold);
    mesh.add(new THREE.LineSegments(edges, mats.inkLine));
  }
  return mesh;
}

/**
 * Custom beveled hull tub & sloped glacis geometry (Arjun/T-90 pike silhouette).
 * Extruded along X then centered on X = 0; forward is -Z.
 */
function buildHullBodyGeometry(): THREE.BufferGeometry {
  // Profile in (Z, Y) drawn as (x, y) in Shape, then rotated Y by +90deg so +shapeX -> -Z
  const s = new THREE.Shape();
  s.moveTo(-2.62, 0.42); // lower glacis tip (-Z front)
  s.lineTo(-2.96, 0.78); // glacis nose bevel
  s.lineTo(-1.58, 1.18); // upper sloped glacis plate
  s.lineTo(1.18, 1.18);  // turret ring deck
  s.lineTo(1.38, 1.32);  // raised rear engine deck step
  s.lineTo(2.86, 1.28);  // rear deck top
  s.lineTo(2.98, 0.92);  // rear upper slope
  s.lineTo(2.74, 0.42);  // lower rear plate
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 2.04,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 2,
  });
  geo.translate(0, 0, -1.02);
  geo.rotateY(-Math.PI / 2); // +shapeX maps to +Z? Wait: rotateY(-PI/2): (x,y,z)->(-z,y,x) so +x -> +z; let's check:
  // With rotateY(+PI/2): (x,y,z) -> (z, y, -x). So -2.96 (front) -> +2.96 Z! Let's rotateY(-Math.PI / 2):
  // rotateY(-PI/2): (x,y,z) -> (-z, y, x). Wait: -2.96 -> Z = -2.96 (front = -Z)! Correct!
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sponson fender geometry extending over the tracks on left/right sides.
 */
function buildSponsonFenderGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-3.04, 0.88);
  s.lineTo(-2.72, 1.12);
  s.lineTo(2.82, 1.12);
  s.lineTo(3.04, 0.92);
  s.lineTo(2.92, 0.82);
  s.lineTo(-2.96, 0.82);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.62,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.31);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Scalloped ballistic side skirt panel (iconic Arjun/T-90 wavy lower profile).
 */
function buildArmoredSkirtGeometry(length = 0.88, height = 0.56): THREE.BufferGeometry {
  const hw = length * 0.5;
  const s = new THREE.Shape();
  s.moveTo(-hw, height);
  s.lineTo(hw, height);
  s.lineTo(hw, 0.14);
  s.quadraticCurveTo(hw * 0.45, 0.0, 0, 0.08);
  s.quadraticCurveTo(-hw * 0.45, 0.0, -hw, 0.14);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.0325);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Custom LatheGeometry for dual road wheel with stamped concave dish & tire rim.
 */
function buildRoadWheelRimGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.06, -0.18),
    new THREE.Vector2(0.22, -0.18),
    new THREE.Vector2(0.25, -0.11),
    new THREE.Vector2(0.25, 0.11),
    new THREE.Vector2(0.22, 0.18),
    new THREE.Vector2(0.08, 0.18),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildRoadWheelDishGeometry(): THREE.BufferGeometry {
  const pts = [
    new THREE.Vector2(0.01, 0.21),
    new THREE.Vector2(0.075, 0.21),
    new THREE.Vector2(0.095, 0.14),
    new THREE.Vector2(0.165, 0.13),
    new THREE.Vector2(0.215, 0.19),
    new THREE.Vector2(0.225, 0.15),
    new THREE.Vector2(0.225, -0.15),
    new THREE.Vector2(0.08, -0.16),
  ];
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * 14-tooth rear drive sprocket wheel via Shape + ExtrudeGeometry.
 */
function buildDriveSprocketGeometry(teeth = 14, rInner = 0.24, rOuter = 0.32): THREE.BufferGeometry {
  const s = new THREE.Shape();
  const steps = teeth * 2;
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const r = i % 2 === 0 ? rOuter : rInner;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.01,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.04);
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Articulated track shoe geometry with rugged chevron tread ridge & center guide horn.
 */
function buildTrackShoeGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  // Cross section in (Z, Y)
  s.moveTo(-0.115, 0.0);
  s.lineTo(-0.085, -0.042); // outer grouser lug 1
  s.lineTo(-0.035, -0.042);
  s.lineTo(-0.015, -0.018);
  s.lineTo(0.015, -0.018);
  s.lineTo(0.035, -0.042);  // outer grouser lug 2
  s.lineTo(0.085, -0.042);
  s.lineTo(0.115, 0.0);
  s.lineTo(0.095, 0.032);
  s.lineTo(0.025, 0.032);
  s.lineTo(0.0, 0.075);     // central guide horn pointing inward
  s.lineTo(-0.025, 0.032);
  s.lineTo(-0.095, 0.032);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.54,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.008,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -0.27);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Low-profile arrow-wedge composite turret shell (T-90 / Arjun angular silhouette).
 */
function buildTurretShellGeometry(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  // Plan view in XZ drawn as (x, z)
  s.moveTo(-0.56, 1.48);  // front-left cheek beside mantlet
  s.lineTo(0.56, 1.48);   // front-right cheek
  s.lineTo(1.36, 0.42);   // angled wedge shoulder right
  s.lineTo(1.26, -0.68);  // turret rear flank right
  s.lineTo(0.98, -1.36);  // bustle rear right
  s.lineTo(-0.98, -1.36); // bustle rear left
  s.lineTo(-1.26, -0.68); // turret rear flank left
  s.lineTo(-1.36, 0.42);  // angled wedge shoulder left
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.56,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.17,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Faceted wedge ERA armor brick (Kontakt-5 / Kanchan style).
 */
function buildEraBrickGeometry(w = 0.32, h = 0.28, d = 0.14): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-w * 0.5, -h * 0.5);
  s.lineTo(w * 0.5, -h * 0.5);
  s.lineTo(w * 0.42, h * 0.5);
  s.lineTo(-w * 0.42, h * 0.5);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: d,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -d * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Ribbed pleated canvas dust shroud around gun mantlet (LatheGeometry).
 */
function buildMantletShroudGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const segs = 20;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const pleat = 0.024 * Math.sin(t * Math.PI * 8);
    const r = 0.22 - 0.07 * t + pleat;
    pts.push(new THREE.Vector2(Math.max(0.08, r), t * 0.36));
  }
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Continuous 125mm smoothbore barrel lathe profile with thermal sleeve & bore evacuator.
 * Extends along -Z from z = 0 to z = -4.25.
 */
function build125mmBarrelGeometry(): THREE.BufferGeometry {
  const profile: Array<[number, number]> = [
    [0.125, 0.0],
    [0.125, 0.38],
    [0.105, 0.42],
    [0.105, 1.52],  // rear thermal jacket
    [0.118, 1.56],
    [0.148, 1.62],  // bore evacuator (fume extractor) taper in
    [0.148, 2.28],  // bore evacuator cylinder
    [0.118, 2.34],
    [0.094, 2.39],
    [0.092, 3.92],  // forward thermal jacket
    [0.082, 3.96],
    [0.082, 4.18],
    [0.098, 4.20],  // muzzle ring
    [0.098, 4.28],
    [0.064, 4.28],  // recessed gun bore rim
    [0.062, 4.02],  // deep dark bore interior
  ];
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, 24);
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Ribbed external rear fuel drum (LatheGeometry).
 */
function buildFuelDrumGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -0.42),
    new THREE.Vector2(0.18, -0.42),
    new THREE.Vector2(0.195, -0.39),
    new THREE.Vector2(0.185, -0.18),
    new THREE.Vector2(0.205, -0.15), // stiffening rib
    new THREE.Vector2(0.185, -0.12),
    new THREE.Vector2(0.185, 0.12),
    new THREE.Vector2(0.205, 0.15),  // stiffening rib
    new THREE.Vector2(0.185, 0.18),
    new THREE.Vector2(0.195, 0.39),
    new THREE.Vector2(0.18, 0.42),
    new THREE.Vector2(0.01, 0.42),
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculpted rolled canvas tarp for rear turret bustle rack.
 */
function buildCanvasRollGeometry(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const y = (t - 0.5) * 1.48;
    const pinch =
      1 -
      0.16 * Math.exp(-Math.pow((t - 0.28) * 14, 2)) -
      0.16 * Math.exp(-Math.pow((t - 0.72) * 14, 2));
    const taper = Math.sin(Math.PI * clamp(t, 0.02, 0.98)) ** 0.28;
    pts.push(new THREE.Vector2(Math.max(0.02, 0.14 * taper * pinch), y));
  }
  const geo = new THREE.LatheGeometry(pts, 18);
  geo.rotateZ(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function buildTrackPathCurve(sideX: number): THREE.CatmullRomCurve3 {
  const loopPts: Array<[number, number]> = [
    [-1.98, 0.09],
    [1.96, 0.09],
    [2.48, 0.34],
    [2.64, 0.64],
    [2.44, 0.92],
    [1.88, 0.96],
    [-1.92, 0.96],
    [-2.52, 0.86],
    [-2.74, 0.58],
    [-2.48, 0.28],
  ];
  return new THREE.CatmullRomCurve3(
    loopPts.map(([pz, py]) => new THREE.Vector3(sideX, py, pz)),
    true,
    "catmullrom",
    0.2
  );
}

/**
 * Constructs a fully articulated, layered 3D Indian Army Battle Tank (`THREE.Group`).
 */
export function createIndianTank(options: TankOptions = {}): TankHandle {
  const tex = createTankTextureBundle(options);
  const mats = createMilitaryMaterials(tex, options);
  const ink = options.inkOutlines !== false;
  const cast = options.castShadow !== false;
  const recv = options.receiveShadow !== false;
  const wheelCount = options.roadWheelCount ?? 7;

  const root = new THREE.Group();
  root.name = "IndianBattleTank";

  const addM = (
    parent: THREE.Object3D,
    geo: THREE.BufferGeometry,
    mat: THREE.Material,
    pos: [number, number, number] = [0, 0, 0],
    rot: [number, number, number] = [0, 0, 0],
    edgeAngle = 26
  ) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(...pos);
    m.rotation.set(...rot);
    addInkAndShadow(m, mats, ink, cast, recv, edgeAngle);
    parent.add(m);
    return m;
  };

  // --- 0. Heavy Ground Contact Shadow beneath Tracked Footprint ---
  const contactShadowMat = new THREE.MeshBasicMaterial({
    color: "#11130D",
    alphaMap: tex.contactAlpha,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const shadowPlane = new THREE.Mesh(new THREE.PlaneGeometry(4.3, 6.8), contactShadowMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, 0.012, 0.05);
  shadowPlane.renderOrder = 0;
  root.add(shadowPlane);

  // --- 1. TREADS & RUNNING GEAR (BASE LAYER) ---
  const runningGear = new THREE.Group();
  root.add(runningGear);

  const trackShoeGeo = buildTrackShoeGeometry();
  const wheelRimGeo = buildRoadWheelRimGeometry();
  const wheelDishGeo = buildRoadWheelDishGeometry();
  const sprocketGeo = buildDriveSprocketGeometry(14, 0.24, 0.32);
  const skirtGeo = buildArmoredSkirtGeometry(0.88, 0.56);
  const eraSkirtGeo = buildEraBrickGeometry(0.76, 0.42, 0.09);

  const roadWheels: THREE.Object3D[] = [];
  const sprockets: THREE.Object3D[] = [];
  const idlers: THREE.Object3D[] = [];
  const returnRollers: THREE.Object3D[] = [];
  const trackGroups: Array<{ curve: THREE.CatmullRomCurve3; meshes: THREE.Mesh[] }> = [];

  const wheelZs =
    wheelCount === 6
      ? [-1.92, -1.16, -0.4, 0.36, 1.12, 1.88]
      : [-1.98, -1.32, -0.66, 0.0, 0.66, 1.32, 1.98];
  const rollerZs = [-1.42, -0.32, 0.78, 1.72];
  const skirtZs = [-2.22, -1.34, -0.46, 0.42, 1.30, 2.18];

  for (const side of [-1, 1] as const) {
    const trackX = side * 1.38;
    const curve = buildTrackPathCurve(trackX);
    const linkCount = 48;
    const linkMeshes: THREE.Mesh[] = [];
    for (let i = 0; i < linkCount; i++) {
      const m = new THREE.Mesh(trackShoeGeo, mats.trackSteel);
      addInkAndShadow(m, mats, ink, cast, recv, 34);
      runningGear.add(m);
      linkMeshes.push(m);
    }
    trackGroups.push({ curve, meshes: linkMeshes });

    // Dark recessed wheel-well backing shadow wall behind road wheels
    addM(
      runningGear,
      new THREE.BoxGeometry(0.14, 0.58, 4.9),
      mats.darkAO,
      [side * 1.06, 0.46, 0],
      [0, 0, 0],
      80
    );

    // 6-7 Dual Road Wheels with inner rubber rims, stamped steel dishes, hub lugs & torsion arms
    for (const wz of wheelZs) {
      const wg = new THREE.Group();
      wg.position.set(trackX, 0.36, wz);

      addM(wg, wheelRimGeo, mats.rubber, [0, 0, 0], [0, 0, 0], 45);
      addM(wg, wheelDishGeo, mats.armor, [0, 0, 0], [0, 0, 0], 32);

      // Machined center hub cap + 6 perimeter lug bolts
      addM(
        wg,
        new THREE.CylinderGeometry(0.082, 0.09, 0.08, 12),
        mats.wornSteel,
        [side * 0.22, 0, 0],
        [0, 0, Math.PI / 2],
        36
      );
      for (let b = 0; b < 6; b++) {
        const ba = (b / 6) * Math.PI * 2;
        addM(
          wg,
          new THREE.CylinderGeometry(0.015, 0.015, 0.03, 6),
          mats.wornSteel,
          [side * 0.23, Math.cos(ba) * 0.135, Math.sin(ba) * 0.135],
          [0, 0, Math.PI / 2],
          60
        );
      }

      // Torsion bar swing arm connecting chassis tub to wheel axle
      addM(
        runningGear,
        new THREE.BoxGeometry(0.16, 0.11, 0.30),
        mats.gunSteel,
        [side * 1.08, 0.45, wz + 0.1],
        [0.42, 0, 0],
        30
      );

      runningGear.add(wg);
      roadWheels.push(wg);
    }

    // Rear Toothed Drive Sprocket
    const sp = new THREE.Group();
    sp.position.set(trackX, 0.64, 2.48);
    addM(sp, sprocketGeo, mats.gunSteel, [side * 0.18, 0, 0]);
    addM(sp, sprocketGeo, mats.gunSteel, [-side * 0.18, 0, 0]);
    addM(
      sp,
      new THREE.CylinderGeometry(0.16, 0.18, 0.44, 14),
      mats.armor,
      [0, 0, 0],
      [0, 0, Math.PI / 2]
    );
    addM(
      sp,
      new THREE.CylinderGeometry(0.10, 0.12, 0.14, 10),
      mats.wornSteel,
      [side * 0.24, 0, 0],
      [0, 0, Math.PI / 2]
    );
    runningGear.add(sp);
    sprockets.push(sp);

    // Front Tensioner Idler Wheel
    const idl = new THREE.Group();
    idl.position.set(trackX, 0.58, -2.56);
    addM(idl, wheelDishGeo, mats.gunSteel, [0, 0, 0]);
    addM(
      idl,
      new THREE.CylinderGeometry(0.095, 0.105, 0.44, 12),
      mats.wornSteel,
      [0, 0, 0],
      [0, 0, Math.PI / 2]
    );
    runningGear.add(idl);
    idlers.push(idl);

    // Upper Return Rollers
    for (const rz of rollerZs) {
      const rr = addM(
        runningGear,
        new THREE.CylinderGeometry(0.105, 0.105, 0.36, 12),
        mats.gunSteel,
        [trackX, 0.85, rz],
        [0, 0, Math.PI / 2]
      );
      returnRollers.push(rr);
    }

    // Outer Armored Side Skirts (#3E4426 / #2F341D) + Forward Segmented ERA Panels (#3A3E22)
    for (let sIdx = 0; sIdx < skirtZs.length; sIdx++) {
      const sz = skirtZs[sIdx];
      addM(
        runningGear,
        skirtGeo,
        mats.skirt,
        [side * 1.71, 0.56, sz],
        [0, 0, 0],
        24
      );
      // Forward 3 skirt segments carry thick segmented ERA armor blocks
      if (sIdx < 3) {
        addM(
          runningGear,
          eraSkirtGeo,
          mats.era,
          [side * 1.77, 0.72, sz],
          [0, side * Math.PI * 0.5, 0],
          24
        );
      }
    }
  }

  // --- 2. LOWER HULL (CHASSIS) ---
  const hull = new THREE.Group();
  root.add(hull);

  addM(hull, buildHullBodyGeometry(), mats.glacis, [0, 0, 0]);
  const sponsonGeo = buildSponsonFenderGeometry();
  addM(hull, sponsonGeo, mats.armor, [-1.36, 0, 0]);
  addM(hull, sponsonGeo, mats.armor, [1.36, 0, 0]);

  // Glacis Weld Seam Ridges & Driver Periscope Armor Hood
  addM(
    hull,
    new THREE.BoxGeometry(1.94, 0.032, 0.04),
    mats.wornSteel,
    [0, 0.82, -2.84],
    [0.35, 0, 0]
  );
  addM(
    hull,
    new THREE.BoxGeometry(0.42, 0.14, 0.34),
    mats.armor,
    [0, 1.24, -1.72],
    [-0.12, 0, 0]
  );
  addM(hull, new THREE.BoxGeometry(0.28, 0.05, 0.06), mats.opticGlass, [0, 1.27, -1.90]);

  // Twin Forged Front Towing Hooks / U-Shackles
  for (const side of [-1, 1]) {
    addM(
      hull,
      new THREE.TorusGeometry(0.085, 0.028, 8, 16, Math.PI * 1.35),
      mats.wornSteel,
      [side * 0.72, 0.56, -2.84],
      [0.45, Math.PI * 0.5, 0]
    );
    // Mounting lug
    addM(hull, new THREE.BoxGeometry(0.11, 0.12, 0.14), mats.gunSteel, [side * 0.72, 0.60, -2.76]);
  }

  // Spare Track Links Mounted Across Front Glacis
  for (let i = -2; i <= 2; i++) {
    addM(
      hull,
      trackShoeGeo,
      mats.trackSteel,
      [i * 0.30, 0.99, -2.26],
      [-1.25, 0, Math.PI / 2],
      34
    );
  }

  // Twin Armored Headlights with Protective Welded Wire Cages
  for (const side of [-1, 1]) {
    const hlX = side * 1.38;
    const hlZ = -2.68;
    const hlY = 1.16;
    addM(
      hull,
      new THREE.CylinderGeometry(0.085, 0.095, 0.14, 14),
      mats.gunSteel,
      [hlX, hlY, hlZ],
      [Math.PI / 2, 0, 0]
    );
    addM(
      hull,
      new THREE.CircleGeometry(0.074, 14),
      mats.headlightGlow,
      [hlX, hlY, hlZ - 0.074],
      [0, Math.PI, 0],
      80
    );
    // Protective wire cage hoops around headlight
    for (const rotZ of [-0.55, 0, 0.55]) {
      addM(
        hull,
        new THREE.TorusGeometry(0.125, 0.011, 6, 16, Math.PI),
        mats.gunSteel,
        [hlX, hlY, hlZ - 0.02],
        [0, Math.PI / 2, rotZ],
        50
      );
    }
  }

  // Engine Deck Louvered Exhaust Vents + Side Exhaust Port
  for (const side of [-1, 1]) {
    addM(hull, new THREE.BoxGeometry(0.84, 0.06, 0.92), mats.gunSteel, [side * 0.52, 1.36, 2.02]);
    for (let s = 0; s < 7; s++) {
      addM(
        hull,
        new THREE.BoxGeometry(0.76, 0.03, 0.06),
        mats.darkAO,
        [side * 0.52, 1.39, 1.66 + s * 0.12],
        [-0.35, 0, 0],
        60
      );
    }
  }
  // Armored Exhaust Muffler Shroud on Left Rear Flank
  addM(hull, new THREE.BoxGeometry(0.24, 0.22, 0.78), mats.gunSteel, [-1.14, 1.18, 2.15]);

  // Rear Auxiliary Fuel Barrels + Retaining Straps + Mud Flaps
  const drumGeo = buildFuelDrumGeometry();
  for (const side of [-1, 1]) {
    addM(hull, drumGeo, mats.glacis, [side * 0.58, 1.16, 3.06]);
    // Steel mounting brackets & straps
    addM(hull, new THREE.BoxGeometry(0.06, 0.32, 0.44), mats.gunSteel, [side * 0.58, 1.08, 2.94]);
    // Ribbed Rear Mud Flaps behind drive sprockets
    addM(
      hull,
      new THREE.BoxGeometry(0.56, 0.42, 0.06),
      mats.rubber,
      [side * 1.38, 0.68, 2.98],
      [-0.32, 0, 0]
    );
  }

  // --- 3. TURRET (UPPER SWIVELING ASSEMBLY) ---
  const turret = new THREE.Group();
  turret.position.set(0, 1.24, -0.18);
  root.add(turret);

  // Turret Ring Collar
  addM(turret, new THREE.CylinderGeometry(1.12, 1.18, 0.12, 24), mats.gunSteel, [0, 0.02, 0]);

  // Main Sloped Composite Turret Shell
  addM(turret, buildTurretShellGeometry(), mats.armor, [0, 0.06, 0], [0, 0, 0], 22);

  // Faceted ERA Armor Bricks arrayed on front-left & front-right cheeks
  const cheekBrickGeo = buildEraBrickGeometry(0.36, 0.32, 0.14);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const bz = -1.46 + i * 0.38;
      const bx = side * (0.74 + i * 0.32);
      addM(
        turret,
        cheekBrickGeo,
        mats.era,
        [bx, 0.42, bz],
        [0.22, -side * 0.62, 0],
        24
      );
    }
    // Side-flank ERA Skirt Blocks on Turret (forward flank)
    for (let j = 0; j < 2; j++) {
      addM(
        turret,
        buildEraBrickGeometry(0.38, 0.32, 0.10),
        mats.era,
        [side * 1.50, 0.40, -0.35 + j * 0.44],
        [0, side * Math.PI * 0.5, 0],
        24
      );
    }
  }

  // Indian Army Tiranga Badge + Tactical Unit Stencil on Both Turret Sides (aft of ERA bricks)
  if (options.showTiranga !== false) {
    for (const side of [-1, 1]) {
      addM(
        turret,
        new THREE.BoxGeometry(0.03, 0.36, 0.72),
        mats.armor,
        [side * 1.44, 0.41, 0.66],
        [0, side * -0.14, 0],
        30
      );
      addM(
        turret,
        new THREE.PlaneGeometry(0.70, 0.34),
        mats.decalMat,
        [side * 1.46, 0.41, 0.66],
        [0, side * (Math.PI * 0.5 - 0.14), 0],
        85
      );
    }
  }

  // Commander's Cupola, Vision Blocks & Ring-Mounted 12.7mm Heavy Machine Gun
  const cupola = new THREE.Group();
  cupola.position.set(0.56, 0.78, 0.18);
  turret.add(cupola);
  addM(cupola, new THREE.CylinderGeometry(0.34, 0.38, 0.16, 16), mats.armor, [0, 0.08, 0]);
  addM(cupola, new THREE.CylinderGeometry(0.30, 0.30, 0.06, 16), mats.era, [0, 0.19, 0]);
  for (let v = 0; v < 6; v++) {
    const va = (v / 6) * Math.PI * 2;
    addM(
      cupola,
      new THREE.BoxGeometry(0.09, 0.05, 0.05),
      mats.opticGlass,
      [Math.sin(va) * 0.34, 0.10, Math.cos(va) * 0.34],
      [0, va, 0]
    );
  }

  // 12.7mm Anti-Aircraft HMG on Cupola Pintle
  const hmgGroup = new THREE.Group();
  hmgGroup.position.set(0, 0.22, -0.24);
  cupola.add(hmgGroup);
  addM(hmgGroup, new THREE.BoxGeometry(0.11, 0.14, 0.46), mats.gunSteel, [0, 0.08, -0.10]);
  addM(
    hmgGroup,
    new THREE.CylinderGeometry(0.022, 0.028, 0.92, 10),
    mats.gunSteel,
    [0, 0.10, -0.68],
    [Math.PI / 2, 0, 0]
  );
  addM(
    hmgGroup,
    new THREE.CylinderGeometry(0.034, 0.032, 0.11, 10),
    mats.wornSteel,
    [0, 0.10, -1.16],
    [Math.PI / 2, 0, 0]
  );
  // Ammo Box
  addM(hmgGroup, new THREE.BoxGeometry(0.18, 0.16, 0.24), mats.era, [0.16, 0.06, -0.06]);

  // Loader Hatch (Left)
  addM(turret, new THREE.CylinderGeometry(0.28, 0.30, 0.09, 14), mats.armor, [-0.58, 0.78, 0.12]);

  // Gunner's Primary Thermal Sight Housing + Laser Rangefinder Pod
  addM(turret, new THREE.BoxGeometry(0.38, 0.28, 0.42), mats.armor, [-0.64, 0.84, -0.78]);
  addM(turret, new THREE.BoxGeometry(0.26, 0.18, 0.04), mats.opticGlass, [-0.64, 0.85, -0.99]);
  // Commander's Panoramic CITV Sight Mast
  addM(turret, new THREE.CylinderGeometry(0.13, 0.15, 0.28, 12), mats.gunSteel, [0.46, 0.90, -0.62]);
  addM(turret, new THREE.BoxGeometry(0.18, 0.12, 0.18), mats.opticGlass, [0.46, 1.02, -0.64]);

  // Smoke Grenade Discharger Racks (4 tubes clustered per turret flank)
  for (const side of [-1, 1]) {
    const rack = new THREE.Group();
    rack.position.set(side * 1.32, 0.48, -0.72);
    rack.rotation.y = side * -0.45;
    turret.add(rack);
    addM(rack, new THREE.BoxGeometry(0.16, 0.14, 0.16), mats.gunSteel, [0, 0, 0]);
    for (let t = 0; t < 4; t++) {
      const row = Math.floor(t / 2);
      const col = t % 2;
      addM(
        rack,
        new THREE.CylinderGeometry(0.042, 0.042, 0.28, 10),
        mats.gunSteel,
        [side * 0.08, 0.04 + row * 0.09, -0.10 + col * 0.09],
        [1.15 - row * 0.18, 0, side * -0.35]
      );
    }
  }

  // Rear Storage Bustle Cage + Tied Rolled Canvas Gear + Whip Antennas
  const bustle = new THREE.Group();
  bustle.position.set(0, 0.46, 1.54);
  turret.add(bustle);
  addM(bustle, new THREE.BoxGeometry(1.76, 0.05, 0.46), mats.gunSteel, [0, -0.16, 0]);
  addM(bustle, new THREE.BoxGeometry(1.76, 0.34, 0.05), mats.gunSteel, [0, 0.0, 0.22]);
  for (const side of [-1, 1]) {
    addM(bustle, new THREE.BoxGeometry(0.05, 0.34, 0.46), mats.gunSteel, [side * 0.86, 0.0, 0]);
    // Whip Radio Antenna with spring base
    addM(turret, new THREE.CylinderGeometry(0.025, 0.032, 0.12, 8), mats.gunSteel, [side * 0.92, 0.82, 1.24]);
    addM(
      turret,
      new THREE.CylinderGeometry(0.008, 0.014, 1.48, 6),
      mats.gunSteel,
      [side * 0.92, 1.56, 1.28],
      [0.06, 0, side * 0.04]
    );
  }
  addM(bustle, buildCanvasRollGeometry(), mats.canvas, [0, 0.04, 0.02], [0, 0, 0], 45);

  // --- 4. MAIN 125MM SMOOTHBORE CANNON ASSEMBLY ---
  const gunAssembly = new THREE.Group();
  gunAssembly.position.set(0, 0.44, -1.36);
  turret.add(gunAssembly);

  // Armored Gun Mantlet + Pleated Canvas Shroud + Coaxial 7.62mm MG
  addM(gunAssembly, new THREE.BoxGeometry(0.68, 0.42, 0.38), mats.armor, [0, 0, -0.08]);
  addM(gunAssembly, buildMantletShroudGeometry(), mats.canvas, [0, 0, -0.22], [0, 0, 0], 40);
  addM(
    gunAssembly,
    new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8),
    mats.gunSteel,
    [0.24, 0.02, -0.34],
    [Math.PI / 2, 0, 0]
  );

  // Recoiling 125mm Smoothbore Barrel Tube + Thermal Sleeve + Bore Evacuator + MRS Mast
  const barrelTube = new THREE.Group();
  gunAssembly.add(barrelTube);
  addM(barrelTube, build125mmBarrelGeometry(), mats.glacis, [0, 0, -0.28], [0, 0, 0], 32);

  // Thermal Jacket Clamp Rings
  for (const cz of [-1.05, -1.55, -2.95, -3.65]) {
    addM(
      barrelTube,
      new THREE.TorusGeometry(0.104, 0.014, 8, 20),
      mats.gunSteel,
      [0, 0, cz],
      [0, 0, 0],
      50
    );
  }
  // Muzzle Reference Sensor (MRS) mast on barrel tip
  addM(barrelTube, new THREE.BoxGeometry(0.036, 0.11, 0.05), mats.wornSteel, [0, 0.125, -4.46]);

  // --- Pose Application Helper ---
  const tmpPos = new THREE.Vector3();
  const tmpTan = new THREE.Vector3();
  const setPose: TankHandle["setPose"] = (pose) => {
    if (pose.turretYaw !== undefined) turret.rotation.y = pose.turretYaw;
    if (pose.gunElevation !== undefined) gunAssembly.rotation.x = pose.gunElevation;
    if (pose.recoil !== undefined) barrelTube.position.z = Math.max(0, pose.recoil);
    if (pose.hmgYaw !== undefined) hmgGroup.rotation.y = pose.hmgYaw;

    const phase = pose.trackPhase ?? 0;
    const wheelAngle = -phase * 2.1;
    for (const w of roadWheels) w.rotation.x = wheelAngle;
    for (const s of sprockets) s.rotation.x = wheelAngle;
    for (const id of idlers) id.rotation.x = wheelAngle;
    for (const rr of returnRollers) rr.rotation.x = wheelAngle * 2.2;

    for (const tg of trackGroups) {
      const n = tg.meshes.length;
      for (let i = 0; i < n; i++) {
        const u = ((i / n + phase * 0.08) % 1 + 1) % 1;
        tg.curve.getPointAt(u, tmpPos);
        tg.curve.getTangentAt(u, tmpTan);
        const m = tg.meshes[i];
        m.position.copy(tmpPos);
        m.rotation.set(Math.atan2(tmpTan.y, -tmpTan.z), 0, 0);
      }
    }
  };

  setPose({
    turretYaw: options.turretYaw ?? 0,
    gunElevation: options.gunElevation ?? 0.04,
    recoil: options.recoil ?? 0,
    trackPhase: options.trackPhase ?? 0,
    hmgYaw: options.hmgYaw ?? 0,
  });

  if (options.position) root.position.set(...options.position);
  if (options.rotationY !== undefined) root.rotation.y = options.rotationY;
  if (options.scale !== undefined) root.scale.setScalar(options.scale);

  return {
    group: root,
    hull,
    turret,
    gunAssembly,
    barrelTube,
    hmgGroup,
    roadWheels,
    sprockets,
    idlers,
    returnRollers,
    textures: tex,
    setPose,
  };
}

/**
 * 2.5D Comic-Toon + Hard-Surface Military Canvas Renderer (`CanvasRenderingContext2D`).
 * Renders a layered 3/4-view Indian Army Arjun/T-90 Battle Tank with `#111111` ink outlines,
 * turret-on-hull & barrel-on-glacis cast shadows, 7 dual road wheels, ERA blocks, and Tiranga insignia.
 */
function renderTank2D(ctx: CanvasRenderingContext2D, options: TankOptions = {}): void {
  const c2 = options.canvas2D ?? {};
  const cx = c2.x ?? (ctx.canvas ? ctx.canvas.width * 0.5 : 540);
  const cy = c2.y ?? (ctx.canvas ? ctx.canvas.height * 0.62 : 520);
  const sc = (c2.scale ?? 1) * (options.scale ?? 1);
  const flip = c2.flipX ? -1 : 1;
  const ink = options.inkColor ?? TANK_PALETTE.ink;
  const camo = options.camoColors ?? [
    TANK_PALETTE.camoOlive,
    TANK_PALETTE.camoDark,
    TANK_PALETTE.camoTan,
  ];
  const wheelCount = options.roadWheelCount ?? 7;
  const unitNumber = options.unitNumber ?? "42";
  const elev = clamp(options.gunElevation ?? 0.04, -0.1, 0.35);

  const poly = (pts: Array<[number, number]>, fill: string | CanvasGradient, lw = 3.2) => {
    ctx.beginPath();
    pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = lw;
    ctx.strokeStyle = ink;
    ctx.lineJoin = "round";
    ctx.stroke();
  };

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc * flip, sc);

  // 1. Ground Contact Shadow beneath Heavy Tracked Footprint
  const gShadow = ctx.createRadialGradient(0, 128, 36, 0, 128, 330);
  gShadow.addColorStop(0, "rgba(12, 14, 10, 0.72)");
  gShadow.addColorStop(0.68, "rgba(12, 14, 10, 0.42)");
  gShadow.addColorStop(1, "rgba(12, 14, 10, 0)");
  ctx.fillStyle = gShadow;
  ctx.beginPath();
  ctx.ellipse(6, 128, 310, 56, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Track Frame, Rugged Tread Ridges & 6-7 Dual Road Wheels
  poly(
    [
      [-235, 58],
      [-256, 86],
      [-212, 122],
      [212, 122],
      [252, 84],
      [234, 48],
      [-208, 48],
    ],
    "#181A15",
    4
  );

  // Tread grouser teeth along bottom & front/rear wrap
  ctx.strokeStyle = "#5B6054";
  ctx.lineWidth = 3;
  for (let tx = -205; tx <= 205; tx += 18) {
    ctx.beginPath();
    ctx.moveTo(tx, 118);
    ctx.lineTo(tx + 8, 126);
    ctx.stroke();
  }

  // Dual Road Wheels (dark rubber rim, recessed inner AO, olive stamped dish, steel hub)
  const wheelSpan = 340;
  for (let i = 0; i < wheelCount; i++) {
    const wx = -wheelSpan * 0.5 + (i / (wheelCount - 1)) * wheelSpan;
    const wy = 92;
    ctx.fillStyle = "#121310";
    ctx.beginPath();
    ctx.arc(wx, wy, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    // Recessed inner dish shadow + painted hub
    ctx.fillStyle = TANK_PALETTE.skirtShadow;
    ctx.beginPath();
    ctx.arc(wx, wy, 15.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#7D8377";
    ctx.beginPath();
    ctx.arc(wx, wy, 6.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Front Idler & Rear Toothed Drive Sprocket
  for (const [sx, sy, r] of [
    [-226, 76, 21],
    [224, 72, 23],
  ] as const) {
    ctx.fillStyle = TANK_PALETTE.gunmetalDark;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.8;
    ctx.stroke();
  }

  // Outer Armored Side Skirts (#3E4426 / #2F341D) + ERA Side Panels (#3A3E22)
  for (let i = 0; i < 6; i++) {
    const sx = -212 + i * 74;
    poly(
      [
        [sx, 36],
        [sx + 70, 36],
        [sx + 70, 74],
        [sx + 35, 82],
        [sx, 74],
      ],
      i < 3 ? TANK_PALETTE.eraOlive : TANK_PALETTE.skirtOlive,
      2.6
    );
  }

  // 3. Lower Hull, Sloped Glacis (#4B5320), Spare Links, Headlight Cages & Rear Fuel Barrels
  const glacisGrad = ctx.createLinearGradient(-275, 0, -110, 62);
  glacisGrad.addColorStop(0, TANK_PALETTE.glacisOlive);
  glacisGrad.addColorStop(1, camo[1]);
  poly(
    [
      [-268, 44],
      [-245, 22],
      [-125, -4],
      [215, -4],
      [252, 24],
      [235, 44],
    ],
    glacisGrad,
    3.4
  );

  // Camo patches on hull
  ctx.save();
  ctx.fillStyle = camo[2];
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.ellipse(-185, 24, 34, 11, -0.25, 0, Math.PI * 2);
  ctx.ellipse(90, 22, 42, 12, 0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Spare Track Links + Towing Hooks on Front Glacis + Headlight Wire Cage
  for (let k = 0; k < 4; k++) {
    poly(
      [
        [-248 + k * 14, 24],
        [-238 + k * 14, 24],
        [-242 + k * 14, 36],
        [-252 + k * 14, 36],
      ],
      "#2D3025",
      1.8
    );
  }
  ctx.strokeStyle = "#7D8275";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-258, 42, 7, 0.4, Math.PI * 1.4);
  ctx.stroke();

  // Headlight + cage
  ctx.fillStyle = options.headlightsOn !== false ? "#FFE8A8" : "#3A3E2A";
  ctx.beginPath();
  ctx.arc(-238, 12, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Rear Auxiliary Fuel Barrel
  poly(
    [
      [226, -12],
      [268, -12],
      [272, 16],
      [228, 16],
    ],
    TANK_PALETTE.glacisOlive,
    2.6
  );

  // Cast Shadow from Turret onto Hull Deck
  ctx.fillStyle = "rgba(12, 15, 8, 0.45)";
  ctx.beginPath();
  ctx.ellipse(8, 2, 132, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cast Shadow from Main Gun Barrel onto Front Glacis
  ctx.fillStyle = "rgba(12, 15, 8, 0.36)";
  ctx.beginPath();
  ctx.moveTo(-105, -2);
  ctx.lineTo(-248, 24);
  ctx.lineTo(-244, 32);
  ctx.lineTo(-102, 8);
  ctx.closePath();
  ctx.fill();

  // 4. Low-Profile Sloped Composite Turret + Faceted ERA Bricks + Bustle Tarp + Smoke Rack
  const turretGrad = ctx.createLinearGradient(-130, -82, 130, 0);
  turretGrad.addColorStop(0, camo[0]);
  turretGrad.addColorStop(0.55, TANK_PALETTE.glacisOlive);
  turretGrad.addColorStop(1, camo[1]);
  poly(
    [
      [-126, -24],
      [-76, -68],
      [78, -68],
      [134, -38],
      [124, -4],
      [-104, -4],
    ],
    turretGrad,
    3.6
  );

  // Faceted ERA Bricks on Frontal Cheek
  for (let i = 0; i < 3; i++) {
    const bx = -114 + i * 24;
    const by = -28 - i * 11;
    poly(
      [
        [bx, by],
        [bx + 22, by - 9],
        [bx + 26, by + 10],
        [bx + 4, by + 18],
      ],
      TANK_PALETTE.eraOlive,
      2.2
    );
  }

  // Rear Storage Bustle Cage & Bezier Rolled Canvas Tarp
  poly(
    [
      [126, -42],
      [178, -42],
      [174, -14],
      [122, -14],
    ],
    TANK_PALETTE.gunmetalDark,
    2.4
  );
  ctx.fillStyle = TANK_PALETTE.canvasTarp;
  ctx.beginPath();
  ctx.moveTo(132, -44);
  ctx.bezierCurveTo(148, -56, 166, -54, 174, -40);
  ctx.bezierCurveTo(176, -26, 146, -22, 132, -32);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = ink;
  ctx.stroke();

  // 4-Tube Smoke Grenade Dischargers
  for (let t = 0; t < 4; t++) {
    const tx = -42 + (t % 2) * 11;
    const ty = -30 - Math.floor(t / 2) * 9;
    poly(
      [
        [tx, ty],
        [tx - 16, ty - 8],
        [tx - 14, ty - 14],
        [tx + 2, ty - 6],
      ],
      TANK_PALETTE.gunmetalDark,
      1.8
    );
  }

  // Commander's Cupola, Gunner Sight & Ring-Mounted 12.7mm HMG
  poly(
    [
      [18, -86],
      [64, -86],
      [68, -68],
      [14, -68],
    ],
    camo[0],
    2.8
  );
  poly(
    [
      [-52, -82],
      [-22, -82],
      [-20, -68],
      [-54, -68],
    ],
    TANK_PALETTE.eraOlive,
    2.4
  );
  // HMG
  ctx.strokeStyle = ink;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(28, -96);
  ctx.lineTo(-42, -104);
  ctx.stroke();

  // Tiranga Badge & Tactical Number on Turret Side
  if (options.showTiranga !== false) {
    paintTirangaAndStencil(ctx, -18, -48, 42, 26, unitNumber, options.baNumber ?? "04X-1182");
  }

  // 5. Long 125mm Smoothbore Gun Barrel + Canvas Mantlet Shroud + Bore Evacuator
  ctx.save();
  ctx.translate(-108, -36);
  ctx.rotate(elev);

  // Canvas Mantlet Shroud
  poly(
    [
      [8, -14],
      [-26, -10],
      [-26, 12],
      [8, 16],
    ],
    TANK_PALETTE.canvasTarp,
    2.6
  );

  // Main 125mm Gun Tube + Thermal Sleeve + Mid-Barrel Bore Evacuator + Muzzle Tip
  poly(
    [
      [-24, -7],
      [-115, -6],
      [-122, -11],
      [-172, -11],
      [-178, -5.5],
      [-298, -5],
      [-308, -7],
      [-312, 7],
      [-298, 5],
      [-178, 5.5],
      [-172, 11],
      [-122, 11],
      [-115, 6],
      [-24, 7],
    ],
    TANK_PALETTE.glacisOlive,
    3.0
  );
  ctx.restore();

  ctx.restore();
}

function isCanvas2D(ctx: TankRenderTarget): ctx is CanvasRenderingContext2D {
  return (
    typeof ctx === "object" &&
    ctx !== null &&
    typeof (ctx as CanvasRenderingContext2D).fillRect === "function" &&
    typeof (ctx as CanvasRenderingContext2D).beginPath === "function"
  );
}

/**
 * Primary procedural tank entrypoint:
 * - Pass a `THREE.Object3D` (or `{ scene }` / `{ parent }`) to build and mount the 3D Indian Battle Tank.
 * - Pass a `CanvasRenderingContext2D` to render the 2.5D layered comic-toon tank directly onto Canvas2D.
 */
export function renderTank(ctx: CanvasRenderingContext2D, options?: TankOptions): void;
export function renderTank(
  ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D },
  options?: TankOptions
): TankHandle;
export function renderTank(ctx: TankRenderTarget, options: TankOptions = {}): TankHandle | void {
  if (isCanvas2D(ctx)) {
    renderTank2D(ctx, options);
    return;
  }

  const handle = createIndianTank(options);
  if (ctx instanceof THREE.Object3D) {
    ctx.add(handle.group);
  } else if ("scene" in ctx && ctx.scene instanceof THREE.Object3D) {
    ctx.scene.add(handle.group);
  } else if ("parent" in ctx && ctx.parent instanceof THREE.Object3D) {
    ctx.parent.add(handle.group);
  }
  return handle;
}
