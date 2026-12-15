// Day11Short · WORLD: Hyper-Detailed 3D Sofa Manufacturing Factory (PBR procedural textures + EdgesGeometry #1A1614 outlines).
// Builds aged lime-plaster/brick walls, oil-stained concrete floor, Seth Ji's glass-partitioned Account Cabin,
// 19 workbenches/sofa stations across 5 zones, 2-man carried sofa frame, heavy corrugated shutter, volumetric light shafts,
// and a multi-branched swaying Neem tree outside in twilight blue.
import * as THREE from "three";
import { mountLight, paintedSky, palette, fog, type Light } from "../../kit/light";
import { applySiteLight, type SiteLight } from "../../kit/character/paint";
import {
  CABIN,
  D_SCALE,
  EMI_CHIME_FRAME,
  FACTORY,
  KARIGARS,
  LIFT_WALK,
  RAJU_BENCH,
  SETH_DESK,
  SIGH2_FRAME,
} from "./layout";

const INK_LINE = "#1A1614";

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

function seededRand(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Procedural aged lime-plaster + lower dado + damp patches + exposed red-clay brick reveals */
function createFactoryWallTextures() {
  const col = makeCanvas(512, 512);
  const bump = makeCanvas(512, 512);
  const rough = makeCanvas(512, 512);
  const c = col.getContext("2d")!;
  const b = bump.getContext("2d")!;
  const r = rough.getContext("2d")!;
  const rng = seededRand(1011);

  c.fillStyle = "#D6CFC2";
  c.fillRect(0, 0, 512, 512);
  b.fillStyle = "#888888";
  b.fillRect(0, 0, 512, 512);
  r.fillStyle = "#E0E0E0";
  r.fillRect(0, 0, 512, 512);

  // Damp plaster blotches
  for (let i = 0; i < 40; i++) {
    const x = rng() * 512;
    const y = rng() * 310;
    const rad = 18 + rng() * 55;
    const g = c.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(128,118,104,0.16)");
    g.addColorStop(1, "rgba(128,118,104,0)");
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  // Exposed red-clay brick patches (#8C3B2B) where plaster chipped off
  const patches = [
    [62, 130, 120, 74],
    [340, 210, 110, 66],
    [195, 68, 86, 52],
  ];
  for (const [px, py, pw, ph] of patches) {
    c.fillStyle = "#9C8D7E";
    c.fillRect(px - 4, py - 4, pw + 8, ph + 8);
    b.fillStyle = "#4A4A4A";
    b.fillRect(px, py, pw, ph);
    for (let row = 0; row < ph; row += 14) {
      const off = ((row / 14) % 2) * 16;
      for (let colX = 0; colX < pw; colX += 32) {
        c.fillStyle = rng() > 0.4 ? "#8C3B2B" : "#773022";
        c.fillRect(px + colX + (off % 16), py + row, 28, 11);
        b.fillStyle = "#B5B5B5";
        b.fillRect(px + colX + (off % 16), py + row, 28, 11);
      }
    }
  }

  // Lower-half oil-stained turquoise/grey dado paint (#4A5D5E)
  c.fillStyle = "#4A5D5E";
  c.fillRect(0, 300, 512, 212);
  c.fillStyle = "#2C3839";
  c.fillRect(0, 296, 512, 6);
  r.fillStyle = "#9A9A9A";
  r.fillRect(0, 300, 512, 212);

  for (let i = 0; i < 35; i++) {
    const x = rng() * 512;
    const y = 305 + rng() * 200;
    const rad = 10 + rng() * 34;
    const g = c.createRadialGradient(x, y, 1, x, y, rad);
    g.addColorStop(0, "rgba(28,32,32,0.28)");
    g.addColorStop(1, "rgba(28,32,32,0)");
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  const map = new THREE.CanvasTexture(col);
  map.wrapS = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 1);
  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.repeat.set(3, 1);

  return { map, bumpMap, roughnessMap };
}

/** Poured concrete floor (#6E7175) with scuffs, sawdust (#C8A26E) and oil stains (#2E3033) */
function createConcreteFloorTextures() {
  const col = makeCanvas(512, 512);
  const rough = makeCanvas(512, 512);
  const bump = makeCanvas(512, 512);
  const c = col.getContext("2d")!;
  const r = rough.getContext("2d")!;
  const b = bump.getContext("2d")!;
  const rng = seededRand(2022);

  c.fillStyle = "#6E7175";
  c.fillRect(0, 0, 512, 512);
  r.fillStyle = "#C8C8C8";
  r.fillRect(0, 0, 512, 512);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 512, 512);

  // Expansion joint grid lines
  c.strokeStyle = "rgba(38,40,44,0.42)";
  c.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i, 512);
    c.stroke();
    c.beginPath();
    c.moveTo(0, i);
    c.lineTo(512, i);
    c.stroke();
  }

  // Subtle dark oil stains (#2E3033)
  for (let i = 0; i < 16; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rad = 14 + rng() * 34;
    const g = c.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(46,48,51,0.52)");
    g.addColorStop(1, "rgba(46,48,51,0)");
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    r.fillStyle = "rgba(70,70,70,0.6)";
    r.beginPath();
    r.arc(x, y, rad * 0.65, 0, Math.PI * 2);
    r.fill();
  }

  // Sawdust scatter patches (#C8A26E)
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    c.fillStyle = rng() > 0.35 ? "rgba(200,162,110,0.42)" : "rgba(222,190,140,0.3)";
    c.fillRect(x, y, 2 + rng() * 4, 1.5 + rng() * 2.5);
    b.fillStyle = "#A2A2A2";
    b.fillRect(x, y, 3, 3);
  }

  const map = new THREE.CanvasTexture(col);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(4, 4);
  map.colorSpace = THREE.SRGBColorSpace;
  const roughnessMap = new THREE.CanvasTexture(rough);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 4);
  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);

  return { map, roughnessMap, bumpMap };
}

/** Sheesham/Teak wood-grain procedural PBR texture (#7A4928) */
function createWoodTextures(baseHex = "#7A4928") {
  const col = makeCanvas(256, 256);
  const bump = makeCanvas(256, 256);
  const c = col.getContext("2d")!;
  const b = bump.getContext("2d")!;
  c.fillStyle = baseHex;
  c.fillRect(0, 0, 256, 256);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 256, 256);

  const rng = seededRand(3033);
  for (let y = 0; y < 256; y += 3) {
    const tone = rng() > 0.5 ? "rgba(42,22,10,0.22)" : "rgba(200,145,95,0.14)";
    c.fillStyle = tone;
    c.fillRect(0, y, 256, 2);
    b.fillStyle = rng() > 0.5 ? "#686868" : "#969696";
    b.fillRect(0, y, 256, 2);
  }
  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

/** High-density PU foam porous texture (#F4E3B2) */
function createFoamTexture() {
  const col = makeCanvas(256, 256);
  const bump = makeCanvas(256, 256);
  const c = col.getContext("2d")!;
  const b = bump.getContext("2d")!;
  c.fillStyle = "#F4E3B2";
  c.fillRect(0, 0, 256, 256);
  b.fillStyle = "#909090";
  b.fillRect(0, 0, 256, 256);
  const rng = seededRand(4044);
  for (let i = 0; i < 650; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 1 + rng() * 2.2;
    c.fillStyle = "rgba(184,154,96,0.28)";
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
    b.fillStyle = "#5C5C5C";
    b.beginPath();
    b.arc(x, y, r, 0, Math.PI * 2);
    b.fill();
  }
  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

/** Woven upholstery fabric texture */
function createWovenFabricTexture(hex: string) {
  const col = makeCanvas(256, 256);
  const bump = makeCanvas(256, 256);
  const c = col.getContext("2d")!;
  const b = bump.getContext("2d")!;
  c.fillStyle = hex;
  c.fillRect(0, 0, 256, 256);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 256; i += 6) {
    c.fillStyle = "rgba(255,255,255,0.06)";
    c.fillRect(i, 0, 2, 256);
    c.fillStyle = "rgba(0,0,0,0.09)";
    c.fillRect(0, i, 256, 2);
    b.fillStyle = "#9C9C9C";
    b.fillRect(i, 0, 3, 256);
    b.fillStyle = "#666666";
    b.fillRect(0, i, 256, 3);
  }
  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

/** Crisp Latin industrial signage texture (zero missing glyph boxes) */
function createSignTexture(title: string, subtitle: string, bg: string, titleCol: string, subCol: string) {
  const c = makeCanvas(512, 160);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = INK_LINE;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 144);
  ctx.fillStyle = titleCol;
  ctx.font = "900 34px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 68);
  ctx.fillStyle = subCol;
  ctx.font = "800 28px Arial, sans-serif";
  ctx.fillText(subtitle, 256, 120);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Red-stamped Electricity Bill texture (#C92A2A stamp) */
function createBillTexture() {
  const c = makeCanvas(256, 320);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#F7F3E9";
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = INK_LINE;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 308);
  ctx.fillStyle = "#222";
  ctx.font = "bold 20px Arial, sans-serif";
  ctx.fillText("ELECTRICITY BILL", 28, 46);
  for (let y = 78; y <= 174; y += 24) {
    ctx.fillStyle = "#555";
    ctx.fillRect(28, y, 192, 6);
  }
  ctx.save();
  ctx.translate(134, 232);
  ctx.rotate(-0.22);
  ctx.strokeStyle = "#C92A2A";
  ctx.lineWidth = 6;
  ctx.strokeRect(-72, -26, 144, 52);
  ctx.fillStyle = "#C92A2A";
  ctx.font = "900 24px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DUE NOW", 0, 8);
  ctx.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const edgeLineMat = new THREE.LineBasicMaterial({ color: INK_LINE });

function addOutlinedMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true
) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), edgeLineMat);
  mesh.add(edges);
  parent.add(mesh);
  return mesh;
}

export interface Day11World {
  chars: THREE.Group;
  liftFrameGroup: THREE.Group;
  update: (frame: number, cam: THREE.PerspectiveCamera) => {
    keyDir: [number, number, number];
    site: SiteLight;
    shadow: string;
    shadowStrength: number;
    shadowLength: number;
  };
  siteLight: (obj: THREE.Object3D, site: SiteLight) => void;
  dispose: () => void;
}

export function mountDay11World(scene: THREE.Scene, gl: THREE.WebGLRenderer): Day11World {
  const PAL = palette("#F5EFE6", "#4A5D5E", "#F59E0B");
  const sunDirVec: [number, number, number] = [0.68, 0.42, 0.6];
  const light: Light = mountLight(scene, gl, PAL, {
    sun: sunDirVec,
    strength: 2.35,
    fill: 0.45,
    warm: "#B8D4F5",
    skyCol: "#3B6EA5",
    groundCol: "#5E564C",
  });
  const sky = paintedSky(scene, PAL, light.sunDir, { halo: 0.65 });
  fog(scene, PAL, 18, 95);

  const wallTex = createFactoryWallTextures();
  const floorTex = createConcreteFloorTextures();
  const teakTex = createWoodTextures("#7A4928");
  const darkWoodTex = createWoodTextures("#5B351B");
  const foamTex = createFoamTexture();
  const navyTex = createWovenFabricTexture("#1E3A5F");
  const terraTex = createWovenFabricTexture("#9E472A");
  const ochreTex = createWovenFabricTexture("#B8862D");

  const wallMat = new THREE.MeshStandardMaterial({
    map: wallTex.map,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.03,
    roughnessMap: wallTex.roughnessMap,
    roughness: 0.88,
  });
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    roughnessMap: floorTex.roughnessMap,
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.02,
    roughness: 0.85,
  });
  const teakMat = new THREE.MeshStandardMaterial({
    map: teakTex.map,
    bumpMap: teakTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.72,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: darkWoodTex.map,
    bumpMap: darkWoodTex.bumpMap,
    bumpScale: 0.025,
    roughness: 0.78,
  });
  const foamMat = new THREE.MeshStandardMaterial({
    map: foamTex.map,
    bumpMap: foamTex.bumpMap,
    bumpScale: 0.03,
    roughness: 0.92,
  });
  const fabricMats: Record<string, THREE.MeshStandardMaterial> = {
    "#1E3A5F": new THREE.MeshStandardMaterial({ map: navyTex.map, bumpMap: navyTex.bumpMap, bumpScale: 0.02, roughness: 0.84 }),
    "#9E472A": new THREE.MeshStandardMaterial({ map: terraTex.map, bumpMap: terraTex.bumpMap, bumpScale: 0.02, roughness: 0.84 }),
    "#B8862D": new THREE.MeshStandardMaterial({ map: ochreTex.map, bumpMap: ochreTex.bumpMap, bumpScale: 0.02, roughness: 0.84 }),
  };
  const polyWrapMat = new THREE.MeshStandardMaterial({
    color: "#E8F4FC",
    transparent: true,
    opacity: 0.35,
    roughness: 0.14,
    metalness: 0.1,
  });
  const metalShutterMat = new THREE.MeshStandardMaterial({
    color: "#475569",
    roughness: 0.52,
    metalness: 0.45,
  });
  const conduitMat = new THREE.MeshStandardMaterial({ color: "#363E46", roughness: 0.48, metalness: 0.6 });

  const factory = new THREE.Group();
  scene.add(factory);

  // 1. Concrete Factory Floor & Exterior Dusk Courtyard
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  factory.add(floor);

  const extGround = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 24),
    new THREE.MeshStandardMaterial({ color: "#3F4640", roughness: 0.95 })
  );
  extGround.rotation.x = -Math.PI / 2;
  extGround.position.set(17, -0.02, 0);
  extGround.receiveShadow = true;
  factory.add(extGround);

  // 2. Aged Factory Walls (back, left, front-top, right with shutter opening)
  addOutlinedMesh(factory, new THREE.BoxGeometry(15.2, FACTORY.wallH, 0.25), wallMat, 0, FACTORY.wallH / 2, FACTORY.minZ - 0.12, false, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 12.8), wallMat, FACTORY.minX - 0.12, FACTORY.wallH / 2, 0, false, true);
  // Right wall split around the open shutter bay (z: -2.2 .. +2.6)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 4.0), wallMat, FACTORY.maxX, FACTORY.wallH / 2, -4.2, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 3.8), wallMat, FACTORY.maxX, FACTORY.wallH / 2, 4.5, true, true);
  // Heavy Corrugated Metal Shutter rolled up partially above shutter bay (y = 3.15..5.2)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.22, 2.05, 4.8), metalShutterMat, FACTORY.shutterX, 4.18, 0.2, true, true);
  for (let rz = -2.0; rz <= 2.4; rz += 0.35) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.0, 0.06), metalShutterMat);
    rib.position.set(FACTORY.shutterX, 4.18, rz);
    factory.add(rib);
  }

  // Electrical Conduit Pipes along back wall
  const conduitH = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 14.5, 10).rotateZ(Math.PI / 2), conduitMat);
  conduitH.position.set(0, 3.35, FACTORY.minZ + 0.05);
  factory.add(conduitH);

  // Roof Trusses & Cool Industrial LED Tube Lights (#DCEEFF)
  const ledMat = new THREE.MeshBasicMaterial({ color: "#DCEEFF" });
  for (const bx of [-4.2, -0.5, 3.4]) {
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.24, 0.28, 12.6), conduitMat, bx, 4.85, 0, false, false);
    for (const lz of [-2.8, 1.6]) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 1.45), ledMat);
      tube.position.set(bx, 4.65, lz);
      factory.add(tube);
    }
  }

  // 3. Crisp Latin Factory Signage (NO missing font glyph boxes)
  const makeSign = (title: string, sub: string, bg: string, tCol: string, sCol: string, w: number, h: number) =>
    new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: createSignTexture(title, sub, bg, tCol, sCol) })
    );

  const mainSign = makeSign("SOFA MANUFACTURING UNIT", "HANDCRAFTED FRAMES & UPHOLSTERY", "#1E3A5F", "#FFFDF7", "#F59E0B", 3.6, 1.05);
  mainSign.position.set(-1.5, 3.85, FACTORY.minZ + 0.04);
  factory.add(mainSign);

  const dispatchSign = makeSign("DISPATCH & ORDERS", "ORDERS: 0 PENDING", "#2B2D42", "#FFFDF7", "#EF4444", 2.4, 0.78);
  dispatchSign.position.set(4.5, 2.55, 5.95);
  dispatchSign.rotation.y = Math.PI;
  factory.add(dispatchSign);

  const cabinSign = makeSign("ACCOUNT OFFICE", "SETH JI CABIN", "#4B3621", "#FFFDF7", "#FBBF24", 1.85, 0.56);
  cabinSign.position.set(5.95, 2.48, CABIN.z1 + 0.04);
  factory.add(cabinSign);

  // 4. Seth Ji's Partitioned Account Cabin (back-right)
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#CFE8F7",
    transparent: true,
    opacity: 0.26,
    roughness: 0.12,
  });
  // Left wall of cabin (x = 3.1, z = -6.1..-2.25)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.14, 1.05, 3.85), darkWoodMat, CABIN.x0, 0.525, -4.18, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 1.35, 3.85), glassMat, CABIN.x0, 1.72, -4.18, false, false);
  // Front wall of cabin with wide open doorway (x = 3.35..5.85 open; x = 5.85..7.4 partitioned)
  addOutlinedMesh(factory, new THREE.BoxGeometry(1.55, 1.05, 0.14), darkWoodMat, 6.62, 0.525, CABIN.z1, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(1.55, 1.35, 0.06), glassMat, 6.62, 1.72, CABIN.z1, false, false);

  // Seth Ji's Teak Desk + Ledger + Red-Stamped Electricity Bill + Glowing EMI Phone + Desk Lamp
  addOutlinedMesh(factory, new THREE.BoxGeometry(SETH_DESK.w, SETH_DESK.h - 0.08, SETH_DESK.d), darkWoodMat, SETH_DESK.at[0], (SETH_DESK.h - 0.08) / 2, SETH_DESK.at[1]);
  addOutlinedMesh(factory, new THREE.BoxGeometry(SETH_DESK.w + 0.08, 0.08, SETH_DESK.d + 0.08), teakMat, SETH_DESK.at[0], SETH_DESK.h - 0.04, SETH_DESK.at[1]);

  // Open Red-Bound Ledger (left on desk)
  const ledgerMat = new THREE.MeshStandardMaterial({ color: "#8B1E24", roughness: 0.7 });
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.36, 0.04, 0.28), ledgerMat, SETH_DESK.at[0] - 0.34, SETH_DESK.h + 0.02, SETH_DESK.at[1] - 0.05);
  const pageMat = new THREE.MeshStandardMaterial({ color: "#FAF5E8", roughness: 0.9 });
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.32, 0.02, 0.24), pageMat, SETH_DESK.at[0] - 0.34, SETH_DESK.h + 0.045, SETH_DESK.at[1] - 0.05);

  // Red-Stamped Electricity Bill (center on desk)
  const billMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.30),
    new THREE.MeshBasicMaterial({ map: createBillTexture() })
  );
  billMesh.rotation.x = -Math.PI / 2;
  billMesh.rotation.z = 0.14;
  billMesh.position.set(SETH_DESK.at[0] + 0.04, SETH_DESK.h + 0.015, SETH_DESK.at[1] + 0.05);
  factory.add(billMesh);

  // Glowing Smartphone (#38BDF8)
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    color: "#0F172A",
    emissive: "#38BDF8",
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const phone = addOutlinedMesh(factory, new THREE.BoxGeometry(0.11, 0.018, 0.20), phoneScreenMat, SETH_DESK.at[0] + 0.38, SETH_DESK.h + 0.015, SETH_DESK.at[1] + 0.02);

  // Warm Tungsten Desk Lamp (#FFB74D, PointLight intensity 2.6)
  const brassMat = new THREE.MeshStandardMaterial({ color: "#D4A039", roughness: 0.35, metalness: 0.65 });
  const lampShadeMat = new THREE.MeshStandardMaterial({ color: "#1F513D", emissive: "#FFB74D", emissiveIntensity: 0.35, roughness: 0.5 });
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.03, 0.08, 0.36, 12), brassMat, SETH_DESK.at[0] + 0.52, SETH_DESK.h + 0.18, SETH_DESK.at[1] - 0.22);
  addOutlinedMesh(factory, new THREE.ConeGeometry(0.14, 0.14, 16), lampShadeMat, SETH_DESK.at[0] + 0.48, SETH_DESK.h + 0.38, SETH_DESK.at[1] - 0.18);
  const deskLamp = new THREE.PointLight("#FFB74D", 2.6, 5.5, 1.4);
  deskLamp.position.set(SETH_DESK.at[0] + 0.42, SETH_DESK.h + 0.34, SETH_DESK.at[1] - 0.14);
  factory.add(deskLamp);

  // Cool Factory Bay Fill Lights
  const bayLight1 = new THREE.PointLight("#DCEEFF", 1.35, 11, 1.2);
  bayLight1.position.set(-3.2, 4.1, 0.2);
  const bayLight2 = new THREE.PointLight("#DCEEFF", 1.25, 11, 1.2);
  bayLight2.position.set(1.8, 4.1, 0.5);
  factory.add(bayLight1, bayLight2);

  // 5. Raju's Foreground Station A Workbench + Half-Built Wooden Sofa Frame
  addOutlinedMesh(factory, new THREE.BoxGeometry(RAJU_BENCH.w, RAJU_BENCH.h - 0.08, RAJU_BENCH.d), darkWoodMat, RAJU_BENCH.at[0], (RAJU_BENCH.h - 0.08) / 2, RAJU_BENCH.at[1]);
  addOutlinedMesh(factory, new THREE.BoxGeometry(RAJU_BENCH.w + 0.06, 0.08, RAJU_BENCH.d + 0.06), teakMat, RAJU_BENCH.at[0], RAJU_BENCH.h - 0.04, RAJU_BENCH.at[1]);
  // Wooden sofa frame rails on Raju's bench
  addOutlinedMesh(factory, new THREE.BoxGeometry(1.05, 0.28, 0.48), teakMat, RAJU_BENCH.at[0], RAJU_BENCH.h + 0.14, RAJU_BENCH.at[1]);

  // 6. All 17 Stationary Karigar Workbenches / Sofa Stations across Zones 1–4
  for (const k of KARIGARS) {
    if (k.zone === "helper") continue;
    const [w, h, d] = k.propSize;
    const [px, pz] = k.propAt;
    if (k.zone === "carpenter") {
      addOutlinedMesh(factory, new THREE.BoxGeometry(w, h - 0.08, d), darkWoodMat, px, (h - 0.08) / 2, pz);
      addOutlinedMesh(factory, new THREE.BoxGeometry(w + 0.06, 0.08, d + 0.06), teakMat, px, h - 0.04, pz);
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.84, 0.14, 0.36), teakMat, px, h + 0.07, pz);
    } else if (k.zone === "foam") {
      addOutlinedMesh(factory, new THREE.BoxGeometry(w, h - 0.1, d), darkWoodMat, px, (h - 0.1) / 2, pz);
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.95, 0.16, 0.56), foamMat, px, h + 0.02, pz);
      // Golden PU foam roll on bench side
      addOutlinedMesh(factory, new THREE.CylinderGeometry(0.14, 0.14, 0.44, 14).rotateZ(Math.PI / 2), foamMat, px + 0.32, h + 0.22, pz);
    } else if (k.zone === "upholstery") {
      addOutlinedMesh(factory, new THREE.BoxGeometry(w, h - 0.08, d), conduitMat, px, (h - 0.08) / 2, pz);
      addOutlinedMesh(factory, new THREE.BoxGeometry(w, 0.08, d), teakMat, px, h - 0.04, pz);
      const fabMat = fabricMats[k.color] ?? fabricMats["#1E3A5F"];
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.92, 0.22, 0.52), fabMat, px, h + 0.11, pz);
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.92, 0.34, 0.16), fabMat, px, h + 0.24, pz - 0.18);
    } else if (k.zone === "packing") {
      // Finished 3-Seater Sofa with clear protective poly-sheet wrap
      const fabMat = fabricMats[k.color] ?? fabricMats["#1E3A5F"];
      addOutlinedMesh(factory, new THREE.BoxGeometry(w, 0.34, d), fabMat, px, 0.17, pz);
      addOutlinedMesh(factory, new THREE.BoxGeometry(w, 0.44, 0.2), fabMat, px, 0.54, pz - d * 0.35);
      // Poly-sheet protective wrap
      const wrap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.06, 0.78, d + 0.06), polyWrapMat);
      wrap.position.set(px, 0.4, pz);
      factory.add(wrap);
    }
  }

  // Extra stacked ready sofas waiting near loading bay (Orders: 0 Pending)
  for (let i = 0; i < 2; i++) {
    const sx = 4.6 + i * 1.45;
    const sz = 4.25;
    const fMat = i === 0 ? fabricMats["#1E3A5F"] : fabricMats["#9E472A"];
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.25, 0.36, 0.74), fMat, sx, 0.18, sz);
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.25, 0.42, 0.18), fMat, sx, 0.56, sz - 0.26);
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.78, 0.8), polyWrapMat);
    wrap.position.set(sx, 0.4, sz);
    factory.add(wrap);
  }

  // 7. 2-Man Carried Wooden Sofa Frame (follows k18 & k19 in world.ts update)
  const liftFrameGroup = new THREE.Group();
  addOutlinedMesh(liftFrameGroup, new THREE.BoxGeometry(1.22, 0.12, 0.52), teakMat, 0, 0.62, 0);
  addOutlinedMesh(liftFrameGroup, new THREE.BoxGeometry(1.22, 0.26, 0.1), teakMat, 0, 0.78, -0.2);
  factory.add(liftFrameGroup);

  // 8. Diagonal Volumetric Twilight Light Shafts through Open Shutter
  const shaftMat = new THREE.MeshBasicMaterial({
    color: "#60A5FA",
    transparent: true,
    opacity: 0.085,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const sz of [-0.9, 0.85]) {
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 2.2), shaftMat);
    shaft.position.set(5.4, 1.85, sz);
    shaft.rotation.z = 0.48;
    shaft.rotation.y = 0.22;
    factory.add(shaft);
  }

  // 9. Multi-Layered Procedural Outdoor Neem Tree (trunk + 6 forked branches + 18 organic swaying clusters)
  const neemTree = new THREE.Group();
  neemTree.position.set(10.2, 0, -0.65);
  factory.add(neemTree);

  const barkTex = createWoodTextures("#4B3621");
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex.map, bumpMap: barkTex.bumpMap, bumpScale: 0.06, roughness: 0.94 });
  addOutlinedMesh(neemTree, new THREE.CylinderGeometry(0.18, 0.30, 2.6, 12), barkMat, 0, 1.3, 0);

  const branchSpecs: [number, number, number, number, number, number][] = [
    [0.0, 2.2, 0.0, 0.35, 0.25, 1.3],
    [0.0, 2.35, 0.0, -0.42, -0.22, 1.25],
    [0.0, 2.45, 0.0, 0.18, -0.45, 1.2],
    [0.15, 2.7, 0.25, 0.55, 0.35, 0.95],
    [-0.2, 2.8, -0.15, -0.5, -0.3, 0.95],
    [0.05, 2.9, -0.25, 0.25, -0.6, 0.9],
  ];
  for (const [bx, by, bz, rx, rz, len] of branchSpecs) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, len, 8), barkMat);
    br.position.set(bx, by + len * 0.35, bz);
    br.rotation.set(rx, 0, rz);
    br.castShadow = true;
    neemTree.add(br);
  }

  const leafShades = ["#2D4F1E", "#3E6B27", "#568232"].map(
    (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.88 })
  );
  const leafClusters: { mesh: THREE.Mesh; basePos: [number, number, number]; idx: number }[] = [];
  const clRng = seededRand(5055);
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + clRng() * 0.35;
    const rad = i < 6 ? 0.45 + clRng() * 0.4 : 0.85 + clRng() * 0.75;
    const cx = Math.cos(ang) * rad;
    const cz = Math.sin(ang) * rad;
    const cy = 2.85 + (i < 6 ? 0.85 : 0.25) + clRng() * 0.65;
    const size = 0.46 + clRng() * 0.34;
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 1), leafShades[i % 3]);
    mesh.position.set(cx, cy, cz);
    mesh.scale.set(1.15, 0.82, 1.05);
    mesh.castShadow = true;
    neemTree.add(mesh);
    leafClusters.push({ mesh, basePos: [cx, cy, cz], idx: i });
  }

  // Characters group (D * D_SCALE)
  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    // 1) Sway 18 Neem foliage clusters gently in evening breeze
    for (const c of leafClusters) {
      c.mesh.position.x = c.basePos[0] + 0.045 * Math.sin(frame * 0.035 + c.idx);
      c.mesh.position.y = c.basePos[1] + 0.02 * Math.cos(frame * 0.042 + c.idx * 0.7);
      c.mesh.rotation.z = 0.05 * Math.sin(frame * 0.035 + c.idx);
    }

    // 2) Pulse smartphone EMI alert brightness at EMI_CHIME_FRAME
    const emiGlow = Math.exp(-Math.pow((frame - EMI_CHIME_FRAME) / 28, 2));
    phoneScreenMat.emissiveIntensity = 0.85 + 2.2 * emiGlow;

    // 3) Sync 2-man lifted wooden sofa frame between k18 and k19
    const liftEnd = LIFT_WALK.f0 + LIFT_WALK.steps * 10.6;
    const liftU = Math.min(1, Math.max(0, (frame - LIFT_WALK.f0) / (liftEnd - LIFT_WALK.f0)));
    const liftSmooth = liftU * liftU * (3 - 2 * liftU);
    const liftX = LIFT_WALK.fromX + (LIFT_WALK.toX - LIFT_WALK.fromX) * liftSmooth + LIFT_WALK.spacing * 0.5;
    liftFrameGroup.position.set(liftX, 0.02 * Math.sin(frame * 0.4), LIFT_WALK.z);

    // 4) Twilight blue sky & warm cabin desk pool
    const duskProgress = Math.min(1, Math.max(0, (frame - SIGH2_FRAME) / 900));
    PAL.skyTop.set(duskProgress > 0.5 ? "#1D3557" : "#2D4F7C");
    PAL.horizon.set(duskProgress > 0.5 ? "#5D7CA3" : "#7A94B8");
    light.fit(cam, 32, 8);

    const keyDir: [number, number, number] = [-0.52, 0.65, 0.55];
    const site: SiteLight = {
      color: "#EDF3FA",
      ambient: "#8EA0B8",
      lamps: [
        {
          pos: [SETH_DESK.at[0] + 0.42, SETH_DESK.h + 0.34, SETH_DESK.at[1] - 0.14],
          color: "#FFB74D",
          strength: 1.15,
          reach: 3.4,
        },
        {
          pos: [FACTORY.shutterX - 0.3, 2.2, 0.2],
          color: "#60A5FA",
          strength: 0.55,
          reach: 4.5,
        },
      ],
    };

    return {
      keyDir,
      site,
      shadow: "#232938",
      shadowStrength: 0.42,
      shadowLength: 1.15,
    };
  };

  return {
    chars,
    liftFrameGroup,
    update,
    siteLight: applySiteLight,
    dispose: () => {
      sky.geometry.dispose();
    },
  };
}
