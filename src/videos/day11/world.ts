// Day11Short · WORLD: Bright Daytime Sofa Karkhana matching reference architecture:
//   - Slanted steel-truss shed roof (#3E4752) + aged lime-plaster/brick walls + high gridded right windows
//   - Heavy open roll-up shutter on LEFT wall revealing sunny sky (#87CEEB), brick wall, street & Neem tree
//   - Right-side open-top wooden-framed glass partition office corner (desk, black chair, lamp, ledger, calculator, bill, phone)
//   - Foreground-left open-slat wooden sofa skeleton frame, center yellow PU foam stacks, upholstery tables & wrapped bales
import * as THREE from "three";
import { mountLight, paintedSky, palette, fog, type Light } from "../../kit/light";
import { applySiteLight, type SiteLight } from "../../kit/character/paint";
import {
  BG_KARIGAR_BENCH,
  CABIN,
  D_SCALE,
  DISPATCH_SOFAS,
  EMI_CHIME_FRAME,
  FACTORY,
  FOAM_STACK,
  RAJU_BENCH,
  SETH_CHAIR,
  SETH_DESK,
  UPHOLSTERY_TABLE,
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

  for (let i = 0; i < 42; i++) {
    const x = rng() * 512;
    const y = rng() * 300;
    const rad = 18 + rng() * 52;
    const g = c.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(128,118,104,0.15)");
    g.addColorStop(1, "rgba(128,118,104,0)");
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  for (const [px, py, pw, ph] of [
    [62, 130, 120, 74],
    [340, 210, 110, 66],
    [195, 68, 86, 52],
  ]) {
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
    g.addColorStop(0, "rgba(28,32,32,0.25)");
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

  c.strokeStyle = "rgba(38,40,44,0.38)";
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

  for (let i = 0; i < 16; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    const rad = 14 + rng() * 34;
    const g = c.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(46,48,51,0.42)");
    g.addColorStop(1, "rgba(46,48,51,0)");
    c.fillStyle = g;
    c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }

  for (let i = 0; i < 420; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    c.fillStyle = rng() > 0.35 ? "rgba(200,162,110,0.46)" : "rgba(222,190,140,0.34)";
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

function createWoodTextures(baseHex = "#8B5A2B") {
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
    c.fillStyle = rng() > 0.5 ? "rgba(42,22,10,0.22)" : "rgba(210,155,105,0.15)";
    c.fillRect(0, y, 256, 2);
    b.fillStyle = rng() > 0.5 ? "#686868" : "#969696";
    b.fillRect(0, y, 256, 2);
  }
  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  const bumpMap = new THREE.CanvasTexture(bump);
  return { map, bumpMap };
}

function createFoamTexture() {
  const col = makeCanvas(256, 256);
  const bump = makeCanvas(256, 256);
  const c = col.getContext("2d")!;
  const b = bump.getContext("2d")!;
  c.fillStyle = "#F3DC99";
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
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 24), edgeLineMat));
  parent.add(mesh);
  return mesh;
}

export interface Day11World {
  chars: THREE.Group;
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
  // Bright Sunny Afternoon Palette
  const PAL = palette("#FFFDF7", "#4A5D5E", "#F59E0B");
  PAL.skyTop.set("#52A8E8");
  PAL.horizon.set("#CBE7F8");
  const sunDirVec: [number, number, number] = [0.62, 0.58, 0.52];
  const light: Light = mountLight(scene, gl, PAL, {
    sun: sunDirVec,
    strength: 3.1,
    fill: 0.72,
    warm: "#FFF2D6",
    skyCol: "#87CEEB",
    groundCol: "#B8A99A",
  });
  const sky = paintedSky(scene, PAL, light.sunDir, { halo: 0.9 });
  fog(scene, PAL, 24, 125);

  const wallTex = createFactoryWallTextures();
  const floorTex = createConcreteFloorTextures();
  const teakTex = createWoodTextures("#8B5A2B");
  const darkWoodTex = createWoodTextures("#5E3A1E");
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
  const trussMat = new THREE.MeshStandardMaterial({ color: "#3E4752", roughness: 0.56, metalness: 0.45 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: "#525D6B", roughness: 0.52, metalness: 0.45 });
  const chairLeatherMat = new THREE.MeshStandardMaterial({ color: "#222428", roughness: 0.52 });

  const factory = new THREE.Group();
  scene.add(factory);

  // 1. Concrete Factory Floor + Bright Daytime Exterior Street & Courtyard on LEFT (-X)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  factory.add(floor);

  const extStreet = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: "#8B8882", roughness: 0.92 })
  );
  extStreet.rotation.x = -Math.PI / 2;
  extStreet.position.set(-28, -0.02, 0);
  extStreet.receiveShadow = true;
  factory.add(extStreet);

  // Exterior sunlit brick compound wall + distant daytime buildings on LEFT (-X)
  const extWallMat = new THREE.MeshStandardMaterial({ color: "#9A5B44", roughness: 0.88 });
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.38, 2.35, 30), extWallMat, -14.2, 1.18, 0, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(6, 5.8, 9), new THREE.MeshStandardMaterial({ color: "#B8B0A4", roughness: 0.88 }), -21.0, 2.9, -5.5, false, false);
  addOutlinedMesh(factory, new THREE.BoxGeometry(6, 4.8, 9), new THREE.MeshStandardMaterial({ color: "#C4B4A2", roughness: 0.88 }), -21.5, 2.4, 5.5, false, false);

  // 2. Aged Factory Walls (back, right w/ 2 high gridded windows, left w/ tall open roll-up shutter)
  addOutlinedMesh(factory, new THREE.BoxGeometry(15.2, FACTORY.wallH, 0.25), wallMat, 0, FACTORY.wallH / 2, FACTORY.minZ - 0.12, false, true);

  // Right wall split around two HIGH gridded factory windows (y = 3.1..4.45m, z = -3.8 & z = +1.4)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 3.1, 12.8), wallMat, FACTORY.maxX, 1.55, 0, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 0.55, 12.8), wallMat, FACTORY.maxX, 4.68, 0, true, true);
  for (const wz of [-5.5, -1.2, 4.2]) {
    const wLen = wz === -5.5 ? 2.2 : wz === -1.2 ? 3.2 : 4.2;
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 1.35, wLen), wallMat, FACTORY.maxX, 3.77, wz, true, true);
  }
  const winGlowMat = new THREE.MeshBasicMaterial({ color: "#E6F4FF", transparent: true, opacity: 0.72 });
  for (const winZ of [-3.6, 1.25]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.3), winGlowMat);
    pane.rotation.y = -Math.PI / 2;
    pane.position.set(FACTORY.maxX - 0.14, 3.77, winZ);
    factory.add(pane);
    for (let gz = -0.6; gz <= 0.6; gz += 0.4) {
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 1.32, 0.04), trussMat, FACTORY.maxX - 0.12, 3.77, winZ + gz, false, false);
    }
    for (let gy = 3.35; gy <= 4.15; gy += 0.4) {
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 0.04, 1.75), trussMat, FACTORY.maxX - 0.12, gy, winZ, false, false);
    }
  }

  // Left wall split around heavy open roll-up shutter bay (z = -3.0..+1.8)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 3.3), wallMat, FACTORY.minX, FACTORY.wallH / 2, -4.65, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 4.6), wallMat, FACTORY.minX, FACTORY.wallH / 2, 4.1, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.24, 1.65, 4.8), shutterMat, FACTORY.shutterX, 3.98, -0.6, true, true);
  for (let rz = -2.8; rz <= 1.6; rz += 0.35) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.6, 0.06), shutterMat);
    rib.position.set(FACTORY.shutterX, 3.98, rz);
    factory.add(rib);
  }

  // Raw wooden planks leaned against left wall just inside shutter
  for (let i = 0; i < 4; i++) {
    const plank = addOutlinedMesh(factory, new THREE.BoxGeometry(0.08, 1.85, 0.24), teakMat, -7.12, 0.9, 2.25 + i * 0.28);
    plank.rotation.z = -0.18;
  }

  // Slanted Steel-Truss Shed Roof (#3E4752 rafters & corrugated panels)
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, 4.95, 0);
  roofGroup.rotation.z = 0.055; // slanted shed roof slope
  factory.add(roofGroup);
  addOutlinedMesh(roofGroup, new THREE.BoxGeometry(15.6, 0.14, 12.8), trussMat, 0, 0.22, 0, false, false);
  for (const tz of [-4.2, -1.4, 1.4, 4.2]) {
    addOutlinedMesh(roofGroup, new THREE.BoxGeometry(15.2, 0.22, 0.18), trussMat, 0, 0.04, tz, false, false);
  }

  // Electrical Conduit Pipes along back wall
  const conduitH = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 14.5, 10).rotateZ(Math.PI / 2), trussMat);
  conduitH.position.set(0, 3.15, FACTORY.minZ + 0.05);
  factory.add(conduitH);

  // 3. Crisp Latin Factory Signage
  const makeSign = (title: string, sub: string, bg: string, tCol: string, sCol: string, w: number, h: number) =>
    new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: createSignTexture(title, sub, bg, tCol, sCol) })
    );

  const mainSign = makeSign("SOFA MANUFACTURING UNIT", "HANDCRAFTED FRAMES & UPHOLSTERY", "#1E3A5F", "#FFFDF7", "#F59E0B", 3.6, 1.05);
  mainSign.position.set(-0.5, 3.65, FACTORY.minZ + 0.04);
  factory.add(mainSign);

  // Dispatch Board inside Left Shutter beside wrapped sofa bales
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.1, 2.1, 0.1), trussMat, -6.5, 1.05, -1.6);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.1, 2.1, 0.1), trussMat, -4.9, 1.05, -1.6);
  const boardPanel = addOutlinedMesh(factory, new THREE.BoxGeometry(2.1, 0.78, 0.08), trussMat, -5.7, 1.85, -1.6);
  const dispatchSign = makeSign("DISPATCH & ORDERS", "ORDERS: 0 PENDING", "#2B2D42", "#FFFDF7", "#EF4444", 2.0, 0.7);
  dispatchSign.position.set(0, 0, 0.05);
  boardPanel.add(dispatchSign);

  // 4. RIGHT SIDE: Seth Ji's Open-Top Wooden-Framed Glass Partition Office Corner
  const glassMat = new THREE.MeshStandardMaterial({
    color: "#DFF1FC",
    transparent: true,
    opacity: 0.22,
    roughness: 0.1,
  });
  // Left waist-to-shoulder glass partition (x = 3.3, z = -6.1..-2.75, height 1.95m open top)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.12, 0.85, 3.35), darkWoodMat, CABIN.x0, 0.425, -4.42, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.05, 1.05, 3.35), glassMat, CABIN.x0, 1.38, -4.42, false, false);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.12, 0.08, 3.35), teakMat, CABIN.x0, 1.93, -4.42, true, true);
  // Front right partition with wide open entrance (x = 4.95..7.4, z = -2.75)
  addOutlinedMesh(factory, new THREE.BoxGeometry(2.45, 0.85, 0.12), darkWoodMat, 6.18, 0.425, CABIN.z1, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(2.45, 1.05, 0.05), glassMat, 6.18, 1.38, CABIN.z1, false, false);
  addOutlinedMesh(factory, new THREE.BoxGeometry(2.45, 0.08, 0.12), teakMat, 6.18, 1.93, CABIN.z1, true, true);

  // Ergonomic Black Office Chair at SETH_CHAIR.at
  const cx = SETH_CHAIR.at[0], cz = SETH_CHAIR.at[1];
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.045, 0.045, 0.4, 10), trussMat, cx, 0.2, cz);
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.28, 0.3, 0.05, 12), trussMat, cx, 0.03, cz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.56, 0.08, 0.54), chairLeatherMat, cx, SETH_CHAIR.seatH - 0.03, cz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.54, 0.72, 0.09), chairLeatherMat, cx, SETH_CHAIR.seatH + 0.34, cz - 0.26);
  for (const ax of [-0.28, 0.28]) {
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 0.22, 0.36), chairLeatherMat, cx + ax, SETH_CHAIR.seatH + 0.12, cz - 0.02);
  }

  // Seth Ji's Warm Wooden Desk + Open Ledger + Calculator + Red-Stamped Bill + Smartphone + Banker Lamp
  addOutlinedMesh(factory, new THREE.BoxGeometry(SETH_DESK.w, SETH_DESK.h - 0.08, SETH_DESK.d), darkWoodMat, SETH_DESK.at[0], (SETH_DESK.h - 0.08) / 2, SETH_DESK.at[1]);
  addOutlinedMesh(factory, new THREE.BoxGeometry(SETH_DESK.w + 0.08, 0.08, SETH_DESK.d + 0.08), teakMat, SETH_DESK.at[0], SETH_DESK.h - 0.04, SETH_DESK.at[1]);

  // Open hisaab ledger + calculator
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.36, 0.04, 0.28), new THREE.MeshStandardMaterial({ color: "#8B1E24", roughness: 0.7 }), SETH_DESK.at[0] - 0.36, SETH_DESK.h + 0.02, SETH_DESK.at[1] - 0.04);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.32, 0.02, 0.24), new THREE.MeshStandardMaterial({ color: "#FAF5E8", roughness: 0.9 }), SETH_DESK.at[0] - 0.36, SETH_DESK.h + 0.045, SETH_DESK.at[1] - 0.04);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.14, 0.025, 0.18), trussMat, SETH_DESK.at[0] - 0.12, SETH_DESK.h + 0.016, SETH_DESK.at[1] + 0.16);

  // Red-stamped Electricity Bill
  const billMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.32),
    new THREE.MeshBasicMaterial({ map: createBillTexture() })
  );
  billMesh.rotation.x = -Math.PI / 2;
  billMesh.rotation.z = 0.14;
  billMesh.position.set(SETH_DESK.at[0] + 0.08, SETH_DESK.h + 0.015, SETH_DESK.at[1] + 0.04);
  factory.add(billMesh);

  // Smartphone
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    color: "#0F172A",
    emissive: "#38BDF8",
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.12, 0.02, 0.22), phoneScreenMat, SETH_DESK.at[0] + 0.42, SETH_DESK.h + 0.015, SETH_DESK.at[1] + 0.04);

  // Brass Banker/Desk Lamp (#FFB74D)
  const brassMat = new THREE.MeshStandardMaterial({ color: "#D4A039", roughness: 0.35, metalness: 0.65 });
  const lampShadeMat = new THREE.MeshStandardMaterial({ color: "#1F513D", emissive: "#FFB74D", emissiveIntensity: 0.45, roughness: 0.5 });
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.03, 0.08, 0.36, 12), brassMat, SETH_DESK.at[0] + 0.52, SETH_DESK.h + 0.18, SETH_DESK.at[1] - 0.22);
  addOutlinedMesh(factory, new THREE.ConeGeometry(0.14, 0.14, 16), lampShadeMat, SETH_DESK.at[0] + 0.48, SETH_DESK.h + 0.38, SETH_DESK.at[1] - 0.18);
  const deskLamp = new THREE.PointLight("#FFB74D", 2.4, 5.5, 1.4);
  deskLamp.position.set(SETH_DESK.at[0] + 0.42, SETH_DESK.h + 0.34, SETH_DESK.at[1] - 0.14);
  factory.add(deskLamp);

  // Bright Daytime Interior Skylight/Window Fill
  const dayFill1 = new THREE.PointLight("#FFF8E8", 1.85, 15, 1.0);
  dayFill1.position.set(-2.0, 4.2, 0.5);
  const dayFill2 = new THREE.PointLight("#EBF5FF", 1.65, 14, 1.0);
  dayFill2.position.set(3.2, 4.2, -1.5);
  factory.add(dayFill1, dayFill2);

  // 5. FOREGROUND-LEFT WORKBENCH (Station A): Detailed Open-Slat Wooden Sofa Skeleton Frame
  const rx = RAJU_BENCH.at[0], rz = RAJU_BENCH.at[1], rh = RAJU_BENCH.h;
  addOutlinedMesh(factory, new THREE.BoxGeometry(RAJU_BENCH.w, rh - 0.08, RAJU_BENCH.d), darkWoodMat, rx, (rh - 0.08) / 2, rz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(RAJU_BENCH.w + 0.06, 0.08, RAJU_BENCH.d + 0.06), teakMat, rx, rh - 0.04, rz);
  // Open-slat wooden sofa skeleton frame sitting on bench (seat rails, corner legs, armrests, vertical backrest slats)
  addOutlinedMesh(factory, new THREE.BoxGeometry(1.16, 0.08, 0.54), teakMat, rx, rh + 0.08, rz);
  for (const lx of [-0.54, 0.54]) {
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.08, 0.38, 0.54), teakMat, rx + lx, rh + 0.2, rz); // armrests
  }
  addOutlinedMesh(factory, new THREE.BoxGeometry(1.16, 0.07, 0.08), teakMat, rx, rh + 0.44, rz - 0.23); // top backrest rail
  for (let sx = -0.42; sx <= 0.42; sx += 0.21) {
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 0.36, 0.06), teakMat, rx + sx, rh + 0.26, rz - 0.23); // visible backrest slats
  }

  // 6. CENTER & MIDGROUND: Stacked Thick Yellow PU Foam Sheets + Carpentry/Upholstery Table w/ Fabric Bolts
  for (let i = 0; i < 4; i++) {
    addOutlinedMesh(
      factory,
      new THREE.BoxGeometry(FOAM_STACK.w - i * 0.04, 0.16, FOAM_STACK.d - i * 0.03),
      foamMat,
      FOAM_STACK.at[0],
      0.08 + i * 0.165,
      FOAM_STACK.at[1]
    );
  }

  // Midground upholstery worktable with rolled navy, terracotta & ochre fabric bolts
  const ux = UPHOLSTERY_TABLE.at[0], uz = UPHOLSTERY_TABLE.at[1], uh = UPHOLSTERY_TABLE.h;
  addOutlinedMesh(factory, new THREE.BoxGeometry(UPHOLSTERY_TABLE.w, uh - 0.08, UPHOLSTERY_TABLE.d), darkWoodMat, ux, (uh - 0.08) / 2, uz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(UPHOLSTERY_TABLE.w + 0.06, 0.08, UPHOLSTERY_TABLE.d + 0.06), teakMat, ux, uh - 0.04, uz);
  for (const [bx, col] of [[-0.4, "#1E3A5F"], [0.0, "#9E472A"], [0.4, "#B8862D"]] as const) {
    addOutlinedMesh(factory, new THREE.CylinderGeometry(0.11, 0.11, 0.52, 12).rotateX(Math.PI / 2), fabricMats[col], ux + bx, uh + 0.11, uz);
  }

  // 7. LEFT SHUTTER AREA: 2 Poly-Wrapped Finished Sofa Bales + 1 Background Karigar Upholstery Bench
  for (const [sx, sz, col] of DISPATCH_SOFAS) {
    const fMat = fabricMats[col] ?? fabricMats["#1E3A5F"];
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.38, 0.36, 0.78), fMat, sx, 0.18, sz);
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.38, 0.44, 0.2), fMat, sx, 0.56, sz - 0.27);
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.82, 0.84), polyWrapMat);
    wrap.position.set(sx, 0.42, sz);
    factory.add(wrap);
  }

  addOutlinedMesh(factory, new THREE.BoxGeometry(BG_KARIGAR_BENCH.w, BG_KARIGAR_BENCH.h - 0.08, BG_KARIGAR_BENCH.d), trussMat, BG_KARIGAR_BENCH.at[0], (BG_KARIGAR_BENCH.h - 0.08) / 2, BG_KARIGAR_BENCH.at[1]);
  addOutlinedMesh(factory, new THREE.BoxGeometry(BG_KARIGAR_BENCH.w, 0.08, BG_KARIGAR_BENCH.d), teakMat, BG_KARIGAR_BENCH.at[0], BG_KARIGAR_BENCH.h - 0.04, BG_KARIGAR_BENCH.at[1]);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.95, 0.24, 0.52), fabricMats["#1E3A5F"], BG_KARIGAR_BENCH.at[0], BG_KARIGAR_BENCH.h + 0.12, BG_KARIGAR_BENCH.at[1]);

  // 8. Bright Afternoon Sunbeams streaming from high right windows & left open shutter
  const sunBeamMat = new THREE.MeshBasicMaterial({
    color: "#FFF6D6",
    transparent: true,
    opacity: 0.075,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const winZ of [-3.6, 1.25]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.8), sunBeamMat);
    beam.position.set(4.6, 2.5, winZ);
    beam.rotation.z = -0.52;
    factory.add(beam);
  }

  // 9. Multi-Cluster Green Neem Tree outside LEFT Shutter ([-10.2, 0, -0.6])
  const neemTree = new THREE.Group();
  neemTree.position.set(-10.2, 0, -0.6);
  factory.add(neemTree);

  const barkTex = createWoodTextures("#4B3621");
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex.map, bumpMap: barkTex.bumpMap, bumpScale: 0.06, roughness: 0.94 });
  addOutlinedMesh(neemTree, new THREE.CylinderGeometry(0.18, 0.3, 2.6, 12), barkMat, 0, 1.3, 0);

  for (const [bx, by, bz, rx, rz, len] of [
    [0.0, 2.2, 0.0, 0.35, 0.25, 1.3],
    [0.0, 2.35, 0.0, -0.42, -0.22, 1.25],
    [0.0, 2.45, 0.0, 0.18, -0.45, 1.2],
    [0.15, 2.7, 0.25, 0.55, 0.35, 0.95],
    [-0.2, 2.8, -0.15, -0.5, -0.3, 0.95],
    [0.05, 2.9, -0.25, 0.25, -0.6, 0.9],
  ] as const) {
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, len, 8), barkMat);
    br.position.set(bx, by + len * 0.35, bz);
    br.rotation.set(rx, 0, rz);
    br.castShadow = true;
    neemTree.add(br);
  }

  const leafShades = ["#2D5A27", "#4A7C32", "#6B9E44"].map(
    (col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.84 })
  );
  const leafClusters: { mesh: THREE.Mesh; basePos: [number, number, number]; idx: number }[] = [];
  const clRng = seededRand(5055);
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + clRng() * 0.35;
    const rad = i < 6 ? 0.45 + clRng() * 0.4 : 0.85 + clRng() * 0.75;
    const cx2 = Math.cos(ang) * rad;
    const cz2 = Math.sin(ang) * rad;
    const cy2 = 2.85 + (i < 6 ? 0.85 : 0.25) + clRng() * 0.65;
    const size = 0.46 + clRng() * 0.34;
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(size, 1), leafShades[i % 3]);
    mesh.position.set(cx2, cy2, cz2);
    mesh.scale.set(1.15, 0.82, 1.05);
    mesh.castShadow = true;
    neemTree.add(mesh);
    leafClusters.push({ mesh, basePos: [cx2, cy2, cz2], idx: i });
  }

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    for (const c of leafClusters) {
      c.mesh.position.x = c.basePos[0] + 0.045 * Math.sin(frame * 0.035 + c.idx);
      c.mesh.position.y = c.basePos[1] + 0.02 * Math.cos(frame * 0.042 + c.idx * 0.7);
      c.mesh.rotation.z = 0.05 * Math.sin(frame * 0.035 + c.idx);
    }

    const emiGlow = Math.exp(-Math.pow((frame - EMI_CHIME_FRAME) / 28, 2));
    phoneScreenMat.emissiveIntensity = 0.85 + 2.2 * emiGlow;

    light.fit(cam, 34, 8);

    const keyDir: [number, number, number] = [0.58, 0.64, 0.5];
    const site: SiteLight = {
      color: "#FFFBF2",
      ambient: "#B8CCE0",
      lamps: [
        {
          pos: [SETH_DESK.at[0] + 0.42, SETH_DESK.h + 0.34, SETH_DESK.at[1] - 0.14],
          color: "#FFB74D",
          strength: 1.0,
          reach: 3.6,
        },
        {
          pos: [FACTORY.shutterX + 0.5, 2.2, -0.6],
          color: "#CBE7F8",
          strength: 0.75,
          reach: 5.5,
        },
      ],
    };

    return {
      keyDir,
      site,
      shadow: "#364050",
      shadowStrength: 0.36,
      shadowLength: 1.05,
    };
  };

  return {
    chars,
    update,
    siteLight: applySiteLight,
    dispose: () => {
      sky.geometry.dispose();
    },
  };
}
