// KIT · MILITARY · ARID RUGGED BORDER BATTLEFIELD & TERRAIN ENVIRONMENT
// High-altitude / desert Line-of-Control conflict zone: undulating track-rutted plain,
// fractured rocks, sparse parched scrub (zero lush vegetation), multi-strand barbed wire
// & concertina fence, stacked burlap sandbag bunkers, concrete dragon's teeth & steel
// hedgehogs, steel watchtower with Indian Tiranga flag, distant tents, layered arid
// mountain ridges with aerial perspective, and golden-hour dusty sky.
import * as THREE from "three";

export const BATTLEFIELD_PALETTE = {
  earthBase: "#7C6E51",
  earthDark: "#5C5139",
  rockGrey: "#8B806B",
  gravelSand: "#A2947A",
  sandbagLight: "#8A7B5F",
  sandbagDark: "#6D5E44",
  rustIron: "#4A3B2C",
  hedgehogSteel: "#3B342A",
  concreteTan: "#8E8472",
  ridgeNear: "#5A4D3E",
  ridgeMid: "#726552",
  ridgeFar: "#8A7E6B",
  skyTop: "#556A7D",
  skyMid: "#A89072",
  skyHorizon: "#DEC092",
  sunGlow: "#FFE3A8",
  tirangaSaffron: "#FF9933",
  tirangaWhite: "#FFFFFF",
  tirangaGreen: "#138808",
  chakraNavy: "#000080",
  ink: "#111111",
} as const;

export interface BattlefieldCanvas2DOptions {
  width?: number;
  height?: number;
  horizonY?: number;
}

export interface BattlefieldOptions {
  position?: [number, number, number];
  scale?: number;
  showWatchtower?: boolean;
  showTiranga?: boolean;
  showOutpostTents?: boolean;
  showTerrain?: boolean;
  showMountains?: boolean;
  inkOutlines?: boolean;
  inkColor?: string;
  dustIntensity?: number; // 0..1
  windPhase?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  canvas2D?: BattlefieldCanvas2DOptions;
}

export interface BattlefieldTextureBundle {
  groundMap: THREE.CanvasTexture;
  groundBump: THREE.CanvasTexture;
  groundRoughness: THREE.CanvasTexture;
  sandbagMap: THREE.CanvasTexture;
  sandbagBump: THREE.CanvasTexture;
  rockMap: THREE.CanvasTexture;
  flagMap: THREE.CanvasTexture;
  skyMap: THREE.CanvasTexture;
}

export interface BattlefieldHandle {
  group: THREE.Group;
  terrain: THREE.Mesh;
  flagMesh: THREE.Mesh | null;
  dustVeils: THREE.Mesh[];
  textures: BattlefieldTextureBundle;
  getGroundHeight: (x: number, z: number) => number;
  setAtmosphere: (state: { windPhase?: number; dustIntensity?: number }) => void;
}

export type BattlefieldRenderTarget =
  | THREE.Object3D
  | { scene: THREE.Object3D }
  | { parent: THREE.Object3D }
  | CanvasRenderingContext2D;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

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

function makeRng(seed: number): () => number {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function hash2(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2(ix, iz);
  const b = hash2(ix + 1, iz);
  const c = hash2(ix, iz + 1);
  const d = hash2(ix + 1, iz + 1);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

function fbm2D(x: number, z: number, octaves = 4): number {
  let sum = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    sum += (valueNoise2D(x * freq, z * freq) - 0.5) * 2.0 * amp;
    freq *= 2.05;
    amp *= 0.48;
  }
  return sum;
}

/**
 * Deterministic terrain elevation function (meters).
 * Keeps the foreground Maidan staging plain (`z > -6`) relatively level for tanks/troops,
 * adds a raised defensive berm along the border divide (`z ≈ -11..-15`), and rises into
 * rugged barren foothills farther north (`z < -22`).
 */
export function getBattlefieldGroundHeight(x: number, z: number): number {
  const micro = fbm2D(x * 0.12, z * 0.12, 3) * 0.18;
  const macro = fbm2D(x * 0.035 + 4.1, z * 0.035 - 2.3, 4) * 0.75;

  // Tank-track path shallow rut depression curving through foreground plain
  const pathCenterX = -4.0 + Math.sin(z * 0.08) * 3.5;
  const pathDist = Math.abs(x - pathCenterX);
  const rut = pathDist < 3.2 && z > -16 ? -0.07 * (1 - pathDist / 3.2) : 0;

  // Keep foreground plain (`z > -6`) gentle so armored vehicles sit cleanly
  const plainBlend = clamp((-z - 4.0) / 14.0, 0.0, 1.0);
  const plainH = micro * 0.45 + macro * 0.18 + rut;

  // Border berm along diagonal divide: zLine(x) = -12.5 - x * 0.14
  const zLine = -12.5 - x * 0.14;
  const distToLine = Math.abs(z - zLine);
  const berm = distToLine < 3.0 ? Math.cos((distToLine / 3.0) * Math.PI * 0.5) * 0.68 : 0;

  // Rugged foothills rising toward background mountain horizon (z < -22)
  const hillT = clamp((-z - 22.0) / 38.0, 0.0, 1.0);
  const ridgeNoise = Math.abs(fbm2D(x * 0.055 + 1.7, z * 0.055 + 9.2, 4));
  const foothills = hillT * hillT * (4.5 + ridgeNoise * 11.5);

  return plainH + plainBlend * (micro + macro * 0.75) + berm + foothills;
}

/**
 * Generates procedural 1024x1024 arid ground albedo/bump/roughness, 512x512 burlap sandbag,
 * 512x512 fractured rock, Indian Tiranga flag, and golden-hour dusty sky textures.
 */
export function createBattlefieldTextureBundle(): BattlefieldTextureBundle {
  const rng = makeRng(6113);

  // 1. 1024x1024 Arid Earth, Gravel, Cracked Soil & Tank Track Ruts
  const S = 1024;
  const [cGnd, gGnd] = makeCanvas(S, S);
  const [cBmp, gBmp] = makeCanvas(S, S);
  const [cRgh, gRgh] = makeCanvas(S, S);

  gGnd.fillStyle = BATTLEFIELD_PALETTE.earthBase;
  gGnd.fillRect(0, 0, S, S);
  gBmp.fillStyle = "rgb(128,128,128)";
  gBmp.fillRect(0, 0, S, S);
  // High matte roughness ~0.90 (230/255)
  gRgh.fillStyle = "rgb(230,230,230)";
  gRgh.fillRect(0, 0, S, S);

  // Organic dusty soil blotches (irregular polygons, subtle blending so tiling stays natural)
  const soilCols = [
    BATTLEFIELD_PALETTE.earthDark,
    BATTLEFIELD_PALETTE.rockGrey,
    BATTLEFIELD_PALETTE.gravelSand,
    "#6B5E44",
  ];
  for (let i = 0; i < 180; i++) {
    const cx = rng() * S;
    const cy = rng() * S;
    const rx = 38 + rng() * 130;
    const ry = 24 + rng() * 90;
    gGnd.save();
    gGnd.translate(cx, cy);
    gGnd.rotate(rng() * Math.PI);
    gGnd.fillStyle = soilCols[i % soilCols.length];
    gGnd.globalAlpha = 0.12 + rng() * 0.14;
    gGnd.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2;
      const rad = 0.65 + rng() * 0.55;
      const px = Math.cos(a) * rx * rad;
      const py = Math.sin(a) * ry * rad;
      if (k === 0) gGnd.moveTo(px, py);
      else gGnd.lineTo(px, py);
    }
    gGnd.closePath();
    gGnd.fill();
    gGnd.restore();
  }

  // Scattered coarse gravel & stone chips
  for (let i = 0; i < 4200; i++) {
    const x = rng() * S;
    const y = rng() * S;
    const r = 1.2 + rng() * 4.2;
    gGnd.fillStyle = rng() > 0.5 ? "rgba(162, 148, 122, 0.45)" : "rgba(68, 58, 42, 0.45)";
    gGnd.fillRect(x, y, r, r * (0.7 + rng() * 0.5));
    gBmp.fillStyle = rng() > 0.5 ? "rgb(176,176,176)" : "rgb(82,82,82)";
    gBmp.fillRect(x, y, r, r);
  }

  // Parallel Armored Tank Track Ruts & Tire Treads diagonally across ground tile
  for (const laneX of [280, 680]) {
    for (const trackOff of [-36, 36]) {
      const tx = laneX + trackOff;
      gGnd.fillStyle = "rgba(64, 54, 38, 0.36)";
      gGnd.fillRect(tx - 15, 0, 30, S);
      gBmp.fillStyle = "rgb(86,86,86)";
      gBmp.fillRect(tx - 15, 0, 30, S);

      // Grouser cleat impressions every 16px
      for (let py = 0; py < S; py += 16) {
        gGnd.fillStyle = "rgba(48, 40, 28, 0.46)";
        gGnd.fillRect(tx - 13, py, 26, 6);
        gBmp.fillStyle = "rgb(54,54,54)";
        gBmp.fillRect(tx - 13, py, 26, 6);
        gBmp.fillStyle = "rgb(158,158,158)";
        gBmp.fillRect(tx - 13, py + 7, 26, 4);
      }
    }
  }

  // Dry cracked earth fissures
  gGnd.strokeStyle = "rgba(52, 44, 30, 0.38)";
  gBmp.strokeStyle = "rgb(62,62,62)";
  for (let i = 0; i < 65; i++) {
    let px = rng() * S;
    let py = rng() * S;
    gGnd.lineWidth = 1.2 + rng() * 1.4;
    gBmp.lineWidth = 2.0;
    gGnd.beginPath();
    gBmp.beginPath();
    gGnd.moveTo(px, py);
    gBmp.moveTo(px, py);
    for (let s = 0; s < 5; s++) {
      px += (rng() - 0.5) * 42;
      py += (rng() - 0.5) * 42;
      gGnd.lineTo(px, py);
      gBmp.lineTo(px, py);
    }
    gGnd.stroke();
    gBmp.stroke();
  }

  // 2. 512x512 Burlap Sandbag Texture
  const B = 512;
  const [cBag, gBag] = makeCanvas(B, B);
  const [cBagB, gBagB] = makeCanvas(B, B);
  gBag.fillStyle = BATTLEFIELD_PALETTE.sandbagLight;
  gBag.fillRect(0, 0, B, B);
  gBagB.fillStyle = "rgb(128,128,128)";
  gBagB.fillRect(0, 0, B, B);

  for (let y = 0; y < B; y += 8) {
    gBag.fillStyle = y % 16 === 0 ? "rgba(78,66,46,0.28)" : "rgba(154,140,112,0.22)";
    gBag.fillRect(0, y, B, 4);
    gBagB.fillStyle = y % 16 === 0 ? "rgb(156,156,156)" : "rgb(98,98,98)";
    gBagB.fillRect(0, y, B, 4);
  }
  for (let x = 0; x < B; x += 8) {
    gBag.fillStyle = x % 16 === 0 ? "rgba(78,66,46,0.22)" : "rgba(154,140,112,0.16)";
    gBag.fillRect(x, 0, 4, B);
  }
  for (let i = 0; i < 80; i++) {
    gBag.fillStyle = "rgba(92, 80, 56, 0.25)";
    gBag.beginPath();
    gBag.arc(rng() * B, rng() * B, 10 + rng() * 35, 0, Math.PI * 2);
    gBag.fill();
  }

  // 3. 512x512 Fractured Rock Texture
  const [cRk, gRk] = makeCanvas(B, B);
  gRk.fillStyle = "#6F644F";
  gRk.fillRect(0, 0, B, B);
  for (let i = 0; i < 120; i++) {
    gRk.fillStyle = i % 2 === 0 ? "rgba(139,128,107,0.34)" : "rgba(62,53,40,0.36)";
    gRk.fillRect(rng() * B, rng() * B, 35 + rng() * 140, 8 + rng() * 26);
  }

  // 4. Indian Tiranga Border Flag (512x256)
  const [cFlg, gFlg] = makeCanvas(512, 256);
  const sh = 256 / 3;
  gFlg.fillStyle = BATTLEFIELD_PALETTE.tirangaSaffron;
  gFlg.fillRect(0, 0, 512, sh);
  gFlg.fillStyle = BATTLEFIELD_PALETTE.tirangaWhite;
  gFlg.fillRect(0, sh, 512, sh);
  gFlg.fillStyle = BATTLEFIELD_PALETTE.tirangaGreen;
  gFlg.fillRect(0, sh * 2, 512, sh);

  const cx = 256;
  const cy = 128;
  const cr = sh * 0.42;
  gFlg.strokeStyle = BATTLEFIELD_PALETTE.chakraNavy;
  gFlg.lineWidth = 4;
  gFlg.beginPath();
  gFlg.arc(cx, cy, cr, 0, Math.PI * 2);
  gFlg.stroke();
  gFlg.lineWidth = 2;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    gFlg.beginPath();
    gFlg.moveTo(cx, cy);
    gFlg.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr);
    gFlg.stroke();
  }
  // Subtle desert dust weathering on cloth
  gFlg.fillStyle = "rgba(124, 110, 81, 0.14)";
  gFlg.fillRect(0, 0, 512, 256);

  // 5. Golden-Hour Dusty Sky Gradient (512x512)
  const [cSky, gSky] = makeCanvas(512, 512);
  const sk = gSky.createLinearGradient(0, 0, 0, 512);
  sk.addColorStop(0.0, BATTLEFIELD_PALETTE.skyTop);
  sk.addColorStop(0.45, "#8C8778");
  sk.addColorStop(0.74, BATTLEFIELD_PALETTE.skyMid);
  sk.addColorStop(0.92, BATTLEFIELD_PALETTE.skyHorizon);
  sk.addColorStop(1.0, "#C7AF8B");
  gSky.fillStyle = sk;
  gSky.fillRect(0, 0, 512, 512);

  return {
    groundMap: toTex(cGnd, true, 4, 4),
    groundBump: toTex(cBmp, false, 4, 4),
    groundRoughness: toTex(cRgh, false, 4, 4),
    sandbagMap: toTex(cBag, true, 1, 1),
    sandbagBump: toTex(cBagB, false, 1, 1),
    rockMap: toTex(cRk, true, 1, 1),
    flagMap: toTex(cFlg, true, 1, 1),
    skyMap: toTex(cSky, true, 1, 1),
  };
}

function addEnvMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial | null,
  pos: [number, number, number] = [0, 0, 0],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1],
  castShadow = true,
  receiveShadow = true,
  edgeThreshold = 30
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  if (inkLine) {
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, edgeThreshold), inkLine));
  }
  parent.add(m);
  return m;
}

/**
 * Faceted jagged boulder geometry via deterministic vertex perturbation.
 */
function buildJaggedRockGeometry(seed: number): THREE.BufferGeometry {
  const geo = new THREE.DodecahedronGeometry(1.0, 1);
  const pos = geo.getAttribute("position");
  const rng = makeRng(seed);
  const v = new THREE.Vector3();
  const bucketMap = new Map<string, number>();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const key = `${v.x.toFixed(2)},${v.y.toFixed(2)},${v.z.toFixed(2)}`;
    let scale = bucketMap.get(key);
    if (scale === undefined) {
      scale = 0.72 + rng() * 0.56;
      bucketMap.set(key, scale);
    }
    v.multiplyScalar(scale);
    if (v.y < -0.25) v.y *= 0.55; // flatter seated rock base
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Distant jagged mountain ridge mesh extruded into a long 3D range strip.
 */
export function buildMountainRidgeGeometry(
  width: number,
  baseHeight: number,
  peakVariance: number,
  depth: number,
  seed: number
): THREE.BufferGeometry {
  const segs = 96;
  const s = new THREE.Shape();
  s.moveTo(-width * 0.5, 0);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const x = (t - 0.5) * width;
    const n1 = Math.abs(fbm2D(t * 11.5 + seed, seed * 0.37, 4));
    const n2 = Math.sin(t * Math.PI) * 0.45 + 0.55;
    const y = baseHeight * (0.35 + 0.65 * n2) + Math.pow(n1, 0.85) * peakVariance;
    s.lineTo(x, y);
  }
  s.lineTo(width * 0.5, 0);
  s.closePath();

  const geo = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: depth * 0.35,
    bevelSize: 1.4,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -depth * 0.5);
  return geo;
}

/**
 * Rounded burlap sandbag geometry.
 */
function buildSandbagGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(0.68, 0.22, 0.38, 4, 2, 3);
  const pos = geo.getAttribute("position");
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    const nx = v.x / 0.34;
    const nz = v.z / 0.19;
    // Pillow bulge in center, pinched corners
    const bulge = Math.max(0.58, 1.0 - 0.22 * (nx * nx + nz * nz));
    v.y *= bulge;
    v.x *= 1.0 - 0.08 * (v.y / 0.11) * (v.y / 0.11);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

/**
 * Constructs the full procedural rugged border battlefield (`THREE.Group`).
 */
export function createBattlefield(options: BattlefieldOptions = {}): BattlefieldHandle {
  const tex = createBattlefieldTextureBundle();
  const ink = options.inkOutlines !== false;
  const cast = options.castShadow !== false;
  const recv = options.receiveShadow !== false;
  const dust = clamp(options.dustIntensity ?? 0.65, 0, 1);

  const root = new THREE.Group();
  root.name = "BorderBattlefield";

  const inkLine = ink
    ? new THREE.LineBasicMaterial({
        color: options.inkColor ?? BATTLEFIELD_PALETTE.ink,
        transparent: true,
        opacity: 0.48,
      })
    : null;

  // 1. Undulating Arid Ground Terrain (140m wide x 130m deep)
  const terrainGeo = new THREE.PlaneGeometry(140, 130, 110, 100);
  terrainGeo.rotateX(-Math.PI / 2);
  terrainGeo.translate(0, 0, -34); // spans z = -99 to +31
  const tPos = terrainGeo.getAttribute("position");
  for (let i = 0; i < tPos.count; i++) {
    const px = tPos.getX(i);
    const pz = tPos.getZ(i);
    tPos.setY(i, getBattlefieldGroundHeight(px, pz));
  }
  tPos.needsUpdate = true;
  terrainGeo.computeVertexNormals();

  const groundMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: tex.groundMap,
    bumpMap: tex.groundBump,
    bumpScale: 0.065,
    roughnessMap: tex.groundRoughness,
    roughness: 0.92,
    metalness: 0.03,
  });
  const terrain = new THREE.Mesh(terrainGeo, groundMat);
  terrain.receiveShadow = recv;
  terrain.visible = options.showTerrain !== false;
  root.add(terrain);

  // Materials for fortifications, rocks, obstacles, watchtower & horizon ridges
  const rockMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: tex.rockMap,
    bumpMap: tex.groundBump,
    bumpScale: 0.05,
    roughness: 0.92,
    metalness: 0.04,
  });
  const scrubMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#5E5035"),
    roughness: 0.95,
    metalness: 0.0,
  });
  const sandbagMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: tex.sandbagMap,
    bumpMap: tex.sandbagBump,
    bumpScale: 0.035,
    roughness: 0.94,
    metalness: 0.02,
  });
  const concreteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(BATTLEFIELD_PALETTE.concreteTan),
    bumpMap: tex.groundBump,
    bumpScale: 0.03,
    roughness: 0.90,
    metalness: 0.05,
  });
  const rustSteelMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(BATTLEFIELD_PALETTE.rustIron),
    roughness: 0.78,
    metalness: 0.62,
  });
  const hedgehogMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(BATTLEFIELD_PALETTE.hedgehogSteel),
    roughness: 0.76,
    metalness: 0.68,
  });
  const tentMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#6D634B"),
    roughness: 0.94,
    metalness: 0.02,
  });

  // 2. Scattered Rocky Boulders, Jagged Stones & Sparse Parched Desert Scrub
  const rockGeos = [
    buildJaggedRockGeometry(101),
    buildJaggedRockGeometry(207),
    buildJaggedRockGeometry(319),
  ];
  const rng = makeRng(8821);
  for (let i = 0; i < 115; i++) {
    const rx = (rng() - 0.5) * 76;
    const rz = -52 + rng() * 68; // mostly midground & edges, keep center-front driveable
    if (Math.abs(rx) < 4.5 && rz > -6 && rz < 12) continue; // keep center tank lane clear
    const ry = getBattlefieldGroundHeight(rx, rz);
    const sBase = 0.24 + rng() * 1.15;
    const geo = rockGeos[i % rockGeos.length];
    addEnvMesh(
      root,
      geo,
      rockMat,
      inkLine,
      [rx, ry - sBase * 0.06, rz],
      [rng() * 0.4, rng() * Math.PI * 2, rng() * 0.4],
      [sBase * (0.9 + rng() * 0.7), sBase * (0.45 + rng() * 0.45), sBase * (0.8 + rng() * 0.7)],
      cast,
      recv,
      36
    );

    // Occasional tiny dry parched desert scrub twig clinging next to rock crevice
    if (i % 4 === 0) {
      for (let t = 0; t < 3; t++) {
        addEnvMesh(
          root,
          new THREE.CylinderGeometry(0.015, 0.04, 0.26 + rng() * 0.18, 5),
          scrubMat,
          null,
          [rx + (rng() - 0.5) * sBase * 0.8, ry + 0.1, rz + (rng() - 0.5) * sBase * 0.8],
          [(rng() - 0.5) * 0.9, rng() * Math.PI, (rng() - 0.5) * 0.9],
          [1, 1, 1],
          false,
          recv
        );
      }
    }
  }

  // 3. Military Border Defensive Lines (The Divide along zLine(x) = -12.5 - x * 0.14)
  const fenceZ = (x: number) => -12.5 - x * 0.14;
  const postXs: number[] = [];
  for (let px = -28; px <= 28; px += 3.5) postXs.push(px);

  // Slanted rusted iron pickets with Y-top arms
  const postPts: THREE.Vector3[] = [];
  for (const px of postXs) {
    const pz = fenceZ(px);
    const py = getBattlefieldGroundHeight(px, pz);
    postPts.push(new THREE.Vector3(px, py, pz));

    const postG = new THREE.Group();
    postG.position.set(px, py, pz);
    postG.rotation.y = 0.14;
    addEnvMesh(postG, new THREE.BoxGeometry(0.09, 1.55, 0.09), rustSteelMat, inkLine, [0, 0.72, 0], [0.06, 0, 0.03], [1, 1, 1], cast, recv);
    // Angled top security bracket
    addEnvMesh(postG, new THREE.BoxGeometry(0.06, 0.42, 0.06), rustSteelMat, inkLine, [0, 1.54, 0.10], [0.55, 0, 0], [1, 1, 1], cast, recv);
    root.add(postG);
  }

  // Multi-strand barbed wire + barb cross-studs
  for (const wireH of [0.38, 0.72, 1.06, 1.38]) {
    const curvePts: THREE.Vector3[] = [];
    for (let i = 0; i < postPts.length; i++) {
      const p = postPts[i];
      curvePts.push(new THREE.Vector3(p.x, p.y + wireH, p.z));
      if (i + 1 < postPts.length) {
        const n = postPts[i + 1];
        curvePts.push(new THREE.Vector3((p.x + n.x) * 0.5, (p.y + n.y) * 0.5 + wireH - 0.06, (p.z + n.z) * 0.5));
      }
    }
    const wireCurve = new THREE.CatmullRomCurve3(curvePts);
    const wireGeo = new THREE.TubeGeometry(wireCurve, 96, 0.018, 5, false);
    addEnvMesh(root, wireGeo, rustSteelMat, null, [0, 0, 0], [0, 0, 0], [1, 1, 1], false, false);

    // Barb wire star-studs spaced along strands
    for (let b = 0; b < 32; b++) {
      const pt = wireCurve.getPointAt((b + 0.5) / 32);
      addEnvMesh(
        root,
        new THREE.OctahedronGeometry(0.045, 0),
        hedgehogMat,
        null,
        [pt.x, pt.y, pt.z],
        [b * 0.7, b * 1.1, 0],
        [1, 1, 1],
        false,
        false
      );
    }
  }

  // Coiled Concertina Wire along base of border fence
  const coilPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 160; i++) {
    const t = i / 160;
    const cx = -22 + t * 44;
    const cz = fenceZ(cx) + 0.52 + Math.cos(t * Math.PI * 36) * 0.32;
    const cy = getBattlefieldGroundHeight(cx, cz) + 0.30 + Math.sin(t * Math.PI * 36) * 0.28;
    coilPts.push(new THREE.Vector3(cx, cy, cz));
  }
  const coilGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(coilPts), 160, 0.015, 4, false);
  addEnvMesh(root, coilGeo, rustSteelMat, null, [0, 0, 0], [0, 0, 0], [1, 1, 1], false, false);

  // 4. Stacked Burlap Sandbag Bunkers & Earthen Blast Walls
  const bagGeo = buildSandbagGeometry();
  const buildSandbagWall = (centerX: number, centerZ: number, arcRadius: number, countPerRow: number, rows: number, yaw: number) => {
    const bunker = new THREE.Group();
    const baseY = getBattlefieldGroundHeight(centerX, centerZ);
    bunker.position.set(centerX, baseY, centerZ);
    bunker.rotation.y = yaw;
    for (let r = 0; r < rows; r++) {
      const n = countPerRow - (r % 2);
      for (let c = 0; c < n; c++) {
        const ang = ((c / Math.max(1, n - 1)) - 0.5) * 1.45;
        const bx = Math.sin(ang) * arcRadius;
        const bz = -Math.cos(ang) * arcRadius + arcRadius;
        addEnvMesh(
          bunker,
          bagGeo,
          sandbagMat,
          inkLine,
          [bx, 0.11 + r * 0.19, bz],
          [0, -ang, 0],
          [1, 1, 1],
          cast,
          recv,
          34
        );
      }
    }
    // Reinforced concrete firing-step cap / timber overhead cover on taller bunkers
    if (rows >= 5) {
      addEnvMesh(
        bunker,
        new THREE.BoxGeometry(2.6, 0.14, 1.35),
        concreteMat,
        inkLine,
        [0, rows * 0.19 + 0.08, 0.55],
        [0, 0, 0],
        [1, 1, 1],
        cast,
        recv
      );
    }
    root.add(bunker);
  };

  buildSandbagWall(-5.8, -8.2, 2.2, 6, 5, 0.18);
  buildSandbagWall(7.5, -10.5, 2.4, 7, 4, -0.22);
  buildSandbagWall(-14.5, -6.5, 1.9, 5, 4, 0.35);

  // 5. Anti-Tank Dragon's Teeth & Steel Hedgehogs near the Border Divide
  const toothGeo = new THREE.CylinderGeometry(0.16, 0.56, 1.18, 4);
  toothGeo.rotateY(Math.PI / 4);
  for (let i = 0; i < 10; i++) {
    const tx = -9.5 + i * 2.2;
    const tz = fenceZ(tx) + 2.4 + (i % 2) * 1.25;
    const ty = getBattlefieldGroundHeight(tx, tz);
    addEnvMesh(root, toothGeo, concreteMat, inkLine, [tx, ty + 0.45, tz], [0, 0.14, 0], [1, 1, 1], cast, recv, 28);
  }

  // Steel Czech Hedgehogs
  const beamGeo = new THREE.BoxGeometry(0.12, 1.65, 0.12);
  for (const hx of [-2.8, 0.2, 3.2, 12.2, 15.0]) {
    const hz = fenceZ(hx) + 4.3;
    const hy = getBattlefieldGroundHeight(hx, hz);
    const hg = new THREE.Group();
    hg.position.set(hx, hy + 0.54, hz);
    addEnvMesh(hg, beamGeo, hedgehogMat, inkLine, [0, 0, 0], [0.62, 0, 0.62], [1, 1, 1], cast, recv);
    addEnvMesh(hg, beamGeo, hedgehogMat, inkLine, [0, 0, 0], [-0.62, 0, 0.62], [1, 1, 1], cast, recv);
    addEnvMesh(hg, beamGeo, hedgehogMat, inkLine, [0, 0, 0], [0.62, 0, -0.62], [1, 1, 1], cast, recv);
    root.add(hg);
  }

  // 6. Military Border Watchtower + Indian Tiranga Flag
  let flagMesh: THREE.Mesh | null = null;
  if (options.showWatchtower !== false) {
    const wx = -11.4;
    const wz = -10.8;
    const wy = getBattlefieldGroundHeight(wx, wz);
    const tower = new THREE.Group();
    tower.position.set(wx, wy, wz);
    tower.rotation.y = 0.24;

    // 4 steel tower legs + cross-braces
    for (const sx of [-0.95, 0.95]) {
      for (const sz of [-0.95, 0.95]) {
        addEnvMesh(
          tower,
          new THREE.BoxGeometry(0.14, 5.6, 0.14),
          rustSteelMat,
          inkLine,
          [sx * 0.85, 2.75, sz * 0.85],
          [sz * -0.06, 0, sx * 0.06],
          [1, 1, 1],
          cast,
          recv
        );
      }
    }
    for (const by of [1.4, 3.0, 4.5]) {
      addEnvMesh(tower, new THREE.BoxGeometry(1.75, 0.08, 0.08), rustSteelMat, inkLine, [0, by, 0.85], [0, 0, 0], [1, 1, 1], cast, recv);
      addEnvMesh(tower, new THREE.BoxGeometry(1.75, 0.08, 0.08), rustSteelMat, inkLine, [0, by, -0.85], [0, 0, 0], [1, 1, 1], cast, recv);
      addEnvMesh(tower, new THREE.BoxGeometry(0.08, 0.08, 1.75), rustSteelMat, inkLine, [-0.85, by, 0], [0, 0, 0], [1, 1, 1], cast, recv);
      addEnvMesh(tower, new THREE.BoxGeometry(0.08, 0.08, 1.75), rustSteelMat, inkLine, [0.85, by, 0], [0, 0, 0], [1, 1, 1], cast, recv);
    }

    // Elevated Guard Box + Sandbag Parapet + Corrugated Roof + Searchlight
    addEnvMesh(tower, new THREE.BoxGeometry(2.35, 0.18, 2.35), concreteMat, inkLine, [0, 5.4, 0], [0, 0, 0], [1, 1, 1], cast, recv);
    addEnvMesh(tower, new THREE.BoxGeometry(2.15, 0.85, 2.15), sandbagMat, inkLine, [0, 5.9, 0], [0, 0, 0], [1, 1, 1], cast, recv);
    // Corner roof posts & pitched tin roof
    for (const sx of [-0.96, 0.96]) {
      for (const sz of [-0.96, 0.96]) {
        addEnvMesh(tower, new THREE.BoxGeometry(0.10, 1.15, 0.10), rustSteelMat, inkLine, [sx, 6.85, sz], [0, 0, 0], [1, 1, 1], cast, recv);
      }
    }
    addEnvMesh(tower, new THREE.BoxGeometry(2.65, 0.10, 2.65), rustSteelMat, inkLine, [0, 7.45, 0], [0.08, 0, 0], [1, 1, 1], cast, recv);
    // Searchlight cylinder
    addEnvMesh(
      tower,
      new THREE.CylinderGeometry(0.18, 0.22, 0.34, 12),
      hedgehogMat,
      inkLine,
      [1.08, 6.45, -0.92],
      [Math.PI / 2 - 0.18, 0, 0],
      [1, 1, 1],
      cast,
      recv
    );
    root.add(tower);
  }

  if (options.showTiranga !== false) {
    const fx = -7.8;
    const fz = -9.4;
    const fy = getBattlefieldGroundHeight(fx, fz);
    addEnvMesh(root, new THREE.CylinderGeometry(0.32, 0.42, 0.45, 10), concreteMat, inkLine, [fx, fy + 0.2, fz], [0, 0, 0], [1, 1, 1], cast, recv);
    addEnvMesh(root, new THREE.CylinderGeometry(0.045, 0.065, 6.2, 10), hedgehogMat, inkLine, [fx, fy + 3.1, fz], [0, 0, 0], [1, 1, 1], cast, recv);

    const flagGeo = new THREE.PlaneGeometry(1.95, 1.10, 16, 6);
    flagGeo.translate(0.975, 0, 0); // hinge at flagpole
    const flagMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color("#FFFFFF"),
      map: tex.flagMap,
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide,
    });
    flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(fx, fy + 5.55, fz);
    flagMesh.rotation.y = 0.28;
    flagMesh.castShadow = cast;
    root.add(flagMesh);
  }

  // 7. Distant Military Outpost Tents & Camo Netting Shelters
  if (options.showOutpostTents !== false) {
    for (const [tx, tz, rotY] of [
      [-18.0, -22.5, 0.22],
      [-23.5, -26.0, -0.15],
      [19.5, -24.0, -0.28],
    ] as const) {
      const ty = getBattlefieldGroundHeight(tx, tz);
      const tent = new THREE.Group();
      tent.position.set(tx, ty, tz);
      tent.rotation.y = rotY;
      addEnvMesh(tent, new THREE.BoxGeometry(3.8, 1.5, 5.2), tentMat, inkLine, [0, 0.75, 0], [0, 0, 0], [1, 1, 1], cast, recv);
      const roofGeo = new THREE.CylinderGeometry(2.1, 2.1, 5.4, 3);
      roofGeo.rotateX(Math.PI / 2);
      roofGeo.rotateZ(Math.PI);
      roofGeo.scale(1.0, 0.55, 1.0);
      addEnvMesh(tent, roofGeo, tentMat, inkLine, [0, 1.72, 0], [0, 0, 0], [1, 1, 1], cast, recv);
      root.add(tent);
    }
  }

  // 8. Layered Distant Barren Rocky Mountain Horizon (Aerial Perspective)
  if (options.showMountains !== false) {
    const nearRidgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(BATTLEFIELD_PALETTE.ridgeNear),
      roughness: 0.96,
      metalness: 0.02,
    });
    const midRidgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(BATTLEFIELD_PALETTE.ridgeMid),
      roughness: 0.98,
      metalness: 0.0,
    });
    const farRidgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(BATTLEFIELD_PALETTE.ridgeFar),
      roughness: 0.99,
      metalness: 0.0,
    });

    addEnvMesh(
      root,
      buildMountainRidgeGeometry(240, 9.5, 13.5, 12, 13),
      nearRidgeMat,
      null,
      [-6, -0.5, -62],
      [0, 0, 0],
      [1, 1, 1],
      false,
      recv,
      38
    );
    addEnvMesh(
      root,
      buildMountainRidgeGeometry(235, 16.5, 16.5, 14, 37),
      midRidgeMat,
      null,
      [10, -1.0, -92],
      [0, 0, 0],
      [1, 1, 1],
      false,
      false
    );
    addEnvMesh(
      root,
      buildMountainRidgeGeometry(300, 24.0, 21.0, 16, 71),
      farRidgeMat,
      null,
      [0, -1.5, -124],
      [0, 0, 0],
      [1, 1, 1],
      false,
      false
    );
  }

  // 9. Dusty Golden-Hour Sky Dome + Low-Lying Horizon Dust Veils
  const skyGeo = new THREE.SphereGeometry(220, 32, 20);
  const skyMat = new THREE.MeshBasicMaterial({
    map: tex.skyMap,
    side: THREE.BackSide,
  });
  root.add(new THREE.Mesh(skyGeo, skyMat));

  const dustVeils: THREE.Mesh[] = [];
  for (let d = 0; d < 3; d++) {
    const dMat = new THREE.MeshBasicMaterial({
      color: "#D4BE98",
      transparent: true,
      opacity: clamp((0.18 - d * 0.03) * (0.4 + dust * 0.8), 0.04, 0.28),
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const veil = new THREE.Mesh(new THREE.PlaneGeometry(210, 14), dMat);
    veil.position.set(d * 8 - 8, 4.5 + d * 2.8, -46 - d * 26);
    root.add(veil);
    dustVeils.push(veil);
  }

  const setAtmosphere: BattlefieldHandle["setAtmosphere"] = (st) => {
    const wp = st.windPhase ?? 0;
    if (flagMesh) {
      const pos = flagMesh.geometry.getAttribute("position");
      for (let i = 0; i < pos.count; i++) {
        const px = pos.getX(i);
        const factor = clamp(px / 1.95, 0, 1);
        pos.setZ(i, Math.sin(px * 4.2 - wp * 5.0) * 0.16 * factor);
      }
      pos.needsUpdate = true;
      flagMesh.geometry.computeVertexNormals();
    }
    if (st.dustIntensity !== undefined) {
      const dVal = clamp(st.dustIntensity, 0, 1);
      for (let i = 0; i < dustVeils.length; i++) {
        const mat = dustVeils[i].material as THREE.MeshBasicMaterial;
        mat.opacity = clamp((0.18 - i * 0.03) * (0.4 + dVal * 0.8), 0.04, 0.28);
      }
    }
  };

  setAtmosphere({ windPhase: options.windPhase ?? 0.6, dustIntensity: dust });

  if (options.position) root.position.set(...options.position);
  if (options.scale !== undefined) root.scale.setScalar(options.scale);

  return {
    group: root,
    terrain,
    flagMesh,
    dustVeils,
    textures: tex,
    getGroundHeight: getBattlefieldGroundHeight,
    setAtmosphere,
  };
}

/**
 * 2.5D Comic-Toon Canvas2D renderer for the rugged arid border battlefield.
 */
function renderBattlefield2D(ctx: CanvasRenderingContext2D, options: BattlefieldOptions = {}): void {
  const c2 = options.canvas2D ?? {};
  const w = c2.width ?? (ctx.canvas ? ctx.canvas.width : 1280);
  const h = c2.height ?? (ctx.canvas ? ctx.canvas.height : 720);
  const hy = c2.horizonY ?? h * 0.44;
  const ink = options.inkColor ?? BATTLEFIELD_PALETTE.ink;

  // 1. Golden-hour dusty sky
  const sky = ctx.createLinearGradient(0, 0, 0, hy);
  sky.addColorStop(0, BATTLEFIELD_PALETTE.skyTop);
  sky.addColorStop(0.58, BATTLEFIELD_PALETTE.skyMid);
  sky.addColorStop(1, BATTLEFIELD_PALETTE.skyHorizon);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, hy);

  // 2. Layered arid mountain ridges
  for (const [col, amp, baseY] of [
    [BATTLEFIELD_PALETTE.ridgeFar, 78, hy + 6],
    [BATTLEFIELD_PALETTE.ridgeMid, 58, hy + 14],
    [BATTLEFIELD_PALETTE.ridgeNear, 42, hy + 24],
  ] as const) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= w; x += w / 16) {
      const peak = Math.abs(Math.sin(x * 0.009 + amp)) * amp;
      ctx.lineTo(x, baseY - peak);
    }
    ctx.lineTo(w, baseY + 40);
    ctx.lineTo(0, baseY + 40);
    ctx.closePath();
    ctx.fill();
  }

  // 3. Dry beaten Maidan earth plain
  const gnd = ctx.createLinearGradient(0, hy, 0, h);
  gnd.addColorStop(0, BATTLEFIELD_PALETTE.rockGrey);
  gnd.addColorStop(0.45, BATTLEFIELD_PALETTE.earthBase);
  gnd.addColorStop(1, BATTLEFIELD_PALETTE.earthDark);
  ctx.fillStyle = gnd;
  ctx.fillRect(0, hy, w, h - hy);

  // 4. Barbed wire fence line + posts
  const fy = hy + (h - hy) * 0.24;
  ctx.strokeStyle = BATTLEFIELD_PALETTE.rustIron;
  ctx.lineWidth = 2;
  for (const off of [-18, -8, 2, 12]) {
    ctx.beginPath();
    ctx.moveTo(0, fy + off);
    ctx.lineTo(w, fy + off + 18);
    ctx.stroke();
  }
  for (let px = 60; px < w; px += 110) {
    const py = fy + (px / w) * 18;
    ctx.strokeStyle = ink;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(px, py + 24);
    ctx.lineTo(px, py - 24);
    ctx.stroke();
  }
}

function isCanvas2D(ctx: BattlefieldRenderTarget): ctx is CanvasRenderingContext2D {
  return (
    typeof ctx === "object" &&
    ctx !== null &&
    typeof (ctx as CanvasRenderingContext2D).fillRect === "function" &&
    typeof (ctx as CanvasRenderingContext2D).beginPath === "function"
  );
}

export function renderBattlefield(ctx: CanvasRenderingContext2D, options?: BattlefieldOptions): void;
export function renderBattlefield(
  ctx: THREE.Object3D | { scene: THREE.Object3D } | { parent: THREE.Object3D },
  options?: BattlefieldOptions
): BattlefieldHandle;
export function renderBattlefield(
  ctx: BattlefieldRenderTarget,
  options: BattlefieldOptions = {}
): BattlefieldHandle | void {
  if (isCanvas2D(ctx)) {
    renderBattlefield2D(ctx, options);
    return;
  }
  const handle = createBattlefield(options);
  if (ctx instanceof THREE.Object3D) {
    ctx.add(handle.group);
  } else if ("scene" in ctx && ctx.scene instanceof THREE.Object3D) {
    ctx.scene.add(handle.group);
  } else if ("parent" in ctx && ctx.parent instanceof THREE.Object3D) {
    ctx.parent.add(handle.group);
  }
  return handle;
}
