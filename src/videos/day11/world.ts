// Day11Short · WORLD: Two Environments
//   Environment A: Bright Daytime Indian Sofa Manufacturing Factory (Open right-side office corner, NO glass partition)
//   Environment B: Modest Indian Home Kitchen (Scene 06 only: frames 750–900)
import * as THREE from "three";
import { mountLight, paintedSky, palette, fog, type Light } from "../../kit/light";
import { applySiteLight, type SiteLight } from "../../kit/character/paint";
import {
  BG1_BENCH,
  BG2_BENCH,
  D_SCALE,
  DISPATCH_SOFAS,
  EMI_CHIME_FRAME,
  FACTORY,
  FOAM_STACK,
  KITCHEN,
  KITCHEN_COUNTER,
  KITCHEN_ORIGIN,
  KITCHEN_TABLE,
  RAJU_BENCH,
  SETH_CHAIR,
  SETH_DESK,
  UPHOLSTERY_TABLE,
  isKitchenFrame,
} from "./layout";

const INK_LINE = "#111111";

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

  c.fillStyle = "#D8D1C4";
  c.fillRect(0, 0, 512, 512);
  b.fillStyle = "#888888";
  b.fillRect(0, 0, 512, 512);
  r.fillStyle = "#DFDFDF";
  r.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 40; i++) {
    const x = rng() * 512;
    const y = rng() * 300;
    const rad = 18 + rng() * 52;
    const g = c.createRadialGradient(x, y, 2, x, y, rad);
    g.addColorStop(0, "rgba(128,118,104,0.14)");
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

  c.fillStyle = "#526566";
  c.fillRect(0, 300, 512, 212);
  c.fillStyle = "#2C3839";
  c.fillRect(0, 296, 512, 6);
  r.fillStyle = "#9A9A9A";
  r.fillRect(0, 300, 512, 212);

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

  c.fillStyle = "#767A7E";
  c.fillRect(0, 0, 512, 512);
  r.fillStyle = "#C6C6C6";
  r.fillRect(0, 0, 512, 512);
  b.fillStyle = "#808080";
  b.fillRect(0, 0, 512, 512);

  c.strokeStyle = "rgba(38,40,44,0.34)";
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

  for (let i = 0; i < 380; i++) {
    const x = rng() * 512;
    const y = rng() * 512;
    c.fillStyle = rng() > 0.35 ? "rgba(206,168,116,0.44)" : "rgba(222,190,140,0.3)";
    c.fillRect(x, y, 2 + rng() * 3.5, 1.5 + rng() * 2.5);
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
  ctx.font = "900 32px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(title, 256, 66);
  ctx.fillStyle = subCol;
  ctx.font = "800 26px Arial, sans-serif";
  ctx.fillText(subtitle, 256, 118);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createBillTexture() {
  const c = makeCanvas(256, 320);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FAF6EC";
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = INK_LINE;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 244, 308);
  ctx.fillStyle = "#1E293B";
  ctx.font = "900 20px Arial, sans-serif";
  ctx.fillText("ELECTRICITY BILL", 28, 44);
  for (let y = 74; y <= 170; y += 24) {
    ctx.fillStyle = "#64748B";
    ctx.fillRect(28, y, 192, 6);
  }
  ctx.save();
  ctx.translate(132, 232);
  ctx.rotate(-0.2);
  ctx.strokeStyle = "#DC2626";
  ctx.lineWidth = 6;
  ctx.strokeRect(-74, -26, 148, 52);
  ctx.fillStyle = "#DC2626";
  ctx.font = "900 24px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DUE NOW", 0, 8);
  ctx.restore();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createRegisterTexture(title: string, empty: boolean) {
  const c = makeCanvas(256, 200);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FAF5E8";
  ctx.fillRect(0, 0, 256, 200);
  ctx.strokeStyle = INK_LINE;
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 192);
  ctx.beginPath();
  ctx.moveTo(128, 4);
  ctx.lineTo(128, 196);
  ctx.stroke();
  ctx.fillStyle = "#1E293B";
  ctx.font = "900 15px Arial, sans-serif";
  ctx.fillText(title, 14, 28);
  if (!empty) {
    for (let y = 48; y <= 170; y += 22) {
      ctx.fillStyle = "#64748B";
      ctx.fillRect(14, y, 98, 4);
      ctx.fillRect(142, y, 98, 4);
    }
  } else {
    ctx.fillStyle = "#94A3B8";
    ctx.font = "700 14px Arial, sans-serif";
    ctx.fillText("0 ORDERS", 150, 56);
    for (let y = 52; y <= 170; y += 28) {
      ctx.fillStyle = "#CBD5E1";
      ctx.fillRect(14, y, 98, 2);
      ctx.fillRect(142, y, 98, 2);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createEmiPhoneTexture() {
  const c = makeCanvas(256, 440);
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#0F172A";
  ctx.fillRect(0, 0, 256, 440);
  ctx.fillStyle = "#1E293B";
  ctx.fillRect(16, 56, 224, 220);
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 6;
  ctx.strokeRect(16, 56, 224, 220);
  ctx.fillStyle = "#F59E0B";
  ctx.font = "900 22px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("ALERT", 128, 102);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 20px Arial, sans-serif";
  ctx.fillText("LOAN EMI", 128, 148);
  ctx.fillText("PAYMENT", 128, 178);
  ctx.fillText("REMINDER", 128, 208);
  ctx.fillStyle = "#EF4444";
  ctx.fillRect(48, 232, 160, 24);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 14px Arial, sans-serif";
  ctx.fillText("DUE TODAY", 128, 249);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function createKitchenTileTexture() {
  const col = makeCanvas(256, 256);
  const c = col.getContext("2d")!;
  c.fillStyle = "#E8D5C0";
  c.fillRect(0, 0, 256, 256);
  c.strokeStyle = "#C9B29A";
  c.lineWidth = 3;
  for (let i = 0; i <= 256; i += 64) {
    c.beginPath();
    c.moveTo(i, 0);
    c.lineTo(i, 256);
    c.stroke();
    c.beginPath();
    c.moveTo(0, i);
    c.lineTo(256, i);
    c.stroke();
  }
  const map = new THREE.CanvasTexture(col);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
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

function buildSofaFrameStation(
  parent: THREE.Object3D,
  bench: { at: [number, number]; w: number; d: number; h: number },
  darkWoodMat: THREE.Material,
  teakMat: THREE.Material
) {
  const [rx, rz] = bench.at;
  const rh = bench.h;
  addOutlinedMesh(parent, new THREE.BoxGeometry(bench.w, rh - 0.08, bench.d), darkWoodMat, rx, (rh - 0.08) / 2, rz);
  addOutlinedMesh(parent, new THREE.BoxGeometry(bench.w + 0.06, 0.08, bench.d + 0.06), teakMat, rx, rh - 0.04, rz);
  // Open-slat wooden sofa skeleton frame on bench
  addOutlinedMesh(parent, new THREE.BoxGeometry(1.12, 0.08, 0.52), teakMat, rx, rh + 0.08, rz);
  for (const lx of [-0.52, 0.52]) {
    addOutlinedMesh(parent, new THREE.BoxGeometry(0.08, 0.36, 0.52), teakMat, rx + lx, rh + 0.2, rz);
  }
  addOutlinedMesh(parent, new THREE.BoxGeometry(1.12, 0.07, 0.08), teakMat, rx, rh + 0.42, rz - 0.22);
  for (let sx = -0.4; sx <= 0.4; sx += 0.2) {
    addOutlinedMesh(parent, new THREE.BoxGeometry(0.055, 0.34, 0.055), teakMat, rx + sx, rh + 0.25, rz - 0.22);
  }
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
  PAL.skyTop.set("#58ACE8");
  PAL.horizon.set("#CBE7F8");
  const sunDirVec: [number, number, number] = [0.62, 0.58, 0.52];
  const light: Light = mountLight(scene, gl, PAL, {
    sun: sunDirVec,
    strength: 3.2,
    fill: 1.35,
    warm: "#FFF6E0",
    skyCol: "#E8EEF5",
    groundCol: "#C4B4A2",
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
    opacity: 0.32,
    roughness: 0.14,
    metalness: 0.1,
  });
  const trussMat = new THREE.MeshStandardMaterial({ color: "#3E4752", roughness: 0.56, metalness: 0.45 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: "#525D6B", roughness: 0.52, metalness: 0.45 });
  const chairLeatherMat = new THREE.MeshStandardMaterial({ color: "#222428", roughness: 0.52 });

  // =========================================================================
  // ENVIRONMENT A: BRIGHT DAYTIME SOFA FACTORY (NO GLASS PARTITION WALL)
  // =========================================================================
  const factory = new THREE.Group();
  scene.add(factory);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  factory.add(floor);

  // Sunny exterior courtyard & distant buildings outside LEFT (-X) roll-up shutter (NO delivery truck)
  const extStreet = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: "#9C968D", roughness: 0.92 })
  );
  extStreet.rotation.x = -Math.PI / 2;
  extStreet.position.set(-28, -0.02, 0);
  extStreet.receiveShadow = true;
  factory.add(extStreet);

  const extWallMat = new THREE.MeshStandardMaterial({ color: "#9A5B44", roughness: 0.88 });
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.38, 2.35, 30), extWallMat, -14.2, 1.18, 0, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(6, 5.8, 9), new THREE.MeshStandardMaterial({ color: "#C5BDB1", roughness: 0.88 }), -21.0, 2.9, -5.5, false, false);
  addOutlinedMesh(factory, new THREE.BoxGeometry(6, 4.8, 9), new THREE.MeshStandardMaterial({ color: "#CEBEB0", roughness: 0.88 }), -21.5, 2.4, 5.5, false, false);

  // Back wall
  addOutlinedMesh(factory, new THREE.BoxGeometry(15.2, FACTORY.wallH, 0.25), wallMat, 0, FACTORY.wallH / 2, FACTORY.minZ - 0.12, false, true);

  // Right wall with two HIGH gridded factory windows
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 3.1, 12.8), wallMat, FACTORY.maxX, 1.55, 0, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 0.55, 12.8), wallMat, FACTORY.maxX, 4.68, 0, true, true);
  for (const wz of [-5.5, -1.2, 4.2]) {
    const wLen = wz === -5.5 ? 2.2 : wz === -1.2 ? 3.2 : 4.2;
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 1.35, wLen), wallMat, FACTORY.maxX, 3.77, wz, true, true);
  }
  const winGlowMat = new THREE.MeshBasicMaterial({ color: "#E6F4FF", transparent: true, opacity: 0.78 });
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

  // Left wall: open sunlit roll-up shutter bay (z = -3.4 .. 1.6) + closed dispatch bay shutter (z = 1.6 .. 6.2)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 2.8), wallMat, FACTORY.minX, FACTORY.wallH / 2, -4.8, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 4.6), wallMat, FACTORY.minX, FACTORY.wallH / 2, 3.9, true, true);
  // Open shutter rolled up at top
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.26, 1.55, 5.0), shutterMat, FACTORY.shutterX, 4.02, -0.9, true, true);
  // Closed dispatch bay gate panel on front-left wall (z = 2.0 .. 4.3)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.14, 2.8, 2.3), shutterMat, FACTORY.minX + 0.18, 1.4, 3.15, true, true);
  for (let hy = 0.4; hy <= 2.4; hy += 0.35) {
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.18, 0.05, 2.28), trussMat, FACTORY.minX + 0.2, hy, 3.15, false, false);
  }

  // Pitched steel roof trusses (#3E4752)
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, 4.95, 0);
  roofGroup.rotation.z = 0.055;
  factory.add(roofGroup);
  addOutlinedMesh(roofGroup, new THREE.BoxGeometry(15.6, 0.14, 12.8), trussMat, 0, 0.22, 0, false, false);
  for (const tz of [-4.2, -1.4, 1.4, 4.2]) {
    addOutlinedMesh(roofGroup, new THREE.BoxGeometry(15.2, 0.22, 0.18), trussMat, 0, 0.04, tz, false, false);
  }

  // Signage
  const makeSign = (title: string, sub: string, bg: string, tCol: string, sCol: string, w: number, h: number) =>
    new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: createSignTexture(title, sub, bg, tCol, sCol) })
    );

  const mainSign = makeSign("SOFA MANUFACTURING UNIT", "HANDCRAFTED FRAMES & UPHOLSTERY", "#1E3A5F", "#FFFDF7", "#F59E0B", 3.6, 1.05);
  mainSign.position.set(-0.8, 3.65, FACTORY.minZ + 0.04);
  factory.add(mainSign);

  // Dispatch Board near closed dispatch bay & finished sofas
  const boardPanel = addOutlinedMesh(factory, new THREE.BoxGeometry(0.08, 0.78, 2.05), trussMat, FACTORY.minX + 0.26, 3.18, 3.15);
  const dispatchSign = makeSign("DISPATCH & ORDERS", "ORDERS: 0 PENDING", "#2B2D42", "#FFFDF7", "#EF4444", 1.95, 0.7);
  dispatchSign.rotation.y = Math.PI / 2;
  dispatchSign.position.set(0.05, 0, 0);
  boardPanel.add(dispatchSign);

  // OPEN RIGHT-SIDE OFFICE CORNER (NO GLASS PARTITION WALL!)
  const cx = SETH_CHAIR.at[0], cz = SETH_CHAIR.at[1];
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.045, 0.045, 0.4, 10), trussMat, cx, 0.2, cz);
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.28, 0.3, 0.05, 12), trussMat, cx, 0.03, cz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.56, 0.08, 0.54), chairLeatherMat, cx, SETH_CHAIR.seatH - 0.03, cz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.54, 0.72, 0.09), chairLeatherMat, cx, SETH_CHAIR.seatH + 0.34, cz - 0.26);
  for (const ax of [-0.28, 0.28]) {
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 0.22, 0.36), chairLeatherMat, cx + ax, SETH_CHAIR.seatH + 0.12, cz - 0.02);
  }

  // Wooden Desk + Empty Order Register (left side) + Salary Register + Calculator + Red-Stamped Bill + Loan Papers + Phone
  const dx = SETH_DESK.at[0], dz = SETH_DESK.at[1], dh = SETH_DESK.h;
  addOutlinedMesh(factory, new THREE.BoxGeometry(SETH_DESK.w, dh - 0.08, SETH_DESK.d), darkWoodMat, dx, (dh - 0.08) / 2, dz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(SETH_DESK.w + 0.08, 0.08, SETH_DESK.d + 0.08), teakMat, dx, dh - 0.04, dz);

  // Empty Order Register (left side of desk)
  const orderRegMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.36, 0.26),
    new THREE.MeshBasicMaterial({ map: createRegisterTexture("ORDER REGISTER", true) })
  );
  orderRegMesh.rotation.x = -Math.PI / 2;
  orderRegMesh.position.set(dx - 0.44, dh + 0.016, dz - 0.06);
  factory.add(orderRegMesh);

  // Salary Register (red bound ledger, center-left)
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.38, 0.025, 0.28), new THREE.MeshStandardMaterial({ color: "#8B1E24", roughness: 0.7 }), dx - 0.06, dh + 0.012, dz - 0.12);
  const salRegMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.24),
    new THREE.MeshBasicMaterial({ map: createRegisterTexture("SALARY REGISTER", false) })
  );
  salRegMesh.rotation.x = -Math.PI / 2;
  salRegMesh.position.set(dx - 0.06, dh + 0.028, dz - 0.12);
  factory.add(salRegMesh);

  // Calculator with keys
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.16, 0.024, 0.22), trussMat, dx - 0.12, dh + 0.014, dz + 0.16);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.12, 0.008, 0.05), new THREE.MeshStandardMaterial({ color: "#94A3B8" }), dx - 0.12, dh + 0.028, dz + 0.09);

  // Red-stamped Electricity Bill + Loan Papers (right side of desk)
  const billMat = new THREE.MeshBasicMaterial({ map: createBillTexture() });
  const deskBillMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.34), billMat);
  deskBillMesh.rotation.x = -Math.PI / 2;
  deskBillMesh.rotation.z = 0.12;
  deskBillMesh.position.set(dx + 0.28, dh + 0.016, dz - 0.04);
  factory.add(deskBillMesh);

  const loanPaperMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.3),
    new THREE.MeshBasicMaterial({ map: createRegisterTexture("LOAN / EMI", false) })
  );
  loanPaperMesh.rotation.x = -Math.PI / 2;
  loanPaperMesh.rotation.z = -0.14;
  loanPaperMesh.position.set(dx + 0.46, dh + 0.02, dz + 0.1);
  factory.add(loanPaperMesh);

  // Smartphone on desk (hidden while held in Scene 08)
  const phoneScreenMat = new THREE.MeshStandardMaterial({
    color: "#0F172A",
    emissive: "#38BDF8",
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const deskPhone = addOutlinedMesh(factory, new THREE.BoxGeometry(0.12, 0.02, 0.22), phoneScreenMat, dx + 0.56, dh + 0.015, dz - 0.14);

  // Interior daytime window bounce lights
  const dayFill1 = new THREE.PointLight("#FFF8E8", 1.75, 16, 1.0);
  dayFill1.position.set(-2.0, 4.2, 0.5);
  const dayFill2 = new THREE.PointLight("#E8EEF5", 1.55, 15, 1.0);
  dayFill2.position.set(3.2, 4.2, -1.5);
  factory.add(dayFill1, dayFill2);

  // Wooden sofa skeleton stations (Foreground Raju + 2 Background Carpenters)
  buildSofaFrameStation(factory, RAJU_BENCH, darkWoodMat, teakMat);
  buildSofaFrameStation(factory, BG1_BENCH, darkWoodMat, teakMat);
  buildSofaFrameStation(factory, BG2_BENCH, darkWoodMat, teakMat);

  // Center Yellow PU Foam Rolls/Sheets Stack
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
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.22, 0.22, 0.95, 14).rotateZ(Math.PI / 2), foamMat, FOAM_STACK.at[0], 0.88, FOAM_STACK.at[1]);

  // Midground Upholstery Worktable w/ Fabric Bolts
  const ux = UPHOLSTERY_TABLE.at[0], uz = UPHOLSTERY_TABLE.at[1], uh = UPHOLSTERY_TABLE.h;
  addOutlinedMesh(factory, new THREE.BoxGeometry(UPHOLSTERY_TABLE.w, uh - 0.08, UPHOLSTERY_TABLE.d), darkWoodMat, ux, (uh - 0.08) / 2, uz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(UPHOLSTERY_TABLE.w + 0.06, 0.08, UPHOLSTERY_TABLE.d + 0.06), teakMat, ux, uh - 0.04, uz);
  for (const [bx, col] of [[-0.4, "#1E3A5F"], [0.0, "#9E472A"], [0.4, "#B8862D"]] as const) {
    addOutlinedMesh(factory, new THREE.CylinderGeometry(0.11, 0.11, 0.52, 12).rotateX(Math.PI / 2), fabricMats[col], ux + bx, uh + 0.11, uz);
  }

  // Finished Upholstered Sofas lined up near closed dispatch bay
  for (const [sx, sz, col] of DISPATCH_SOFAS) {
    const fMat = fabricMats[col] ?? fabricMats["#1E3A5F"];
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.38, 0.36, 0.78), fMat, sx, 0.18, sz);
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.38, 0.44, 0.2), fMat, sx, 0.56, sz - 0.27);
    const wrap = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.82, 0.84), polyWrapMat);
    wrap.position.set(sx, 0.42, sz);
    factory.add(wrap);
  }

  // Bright Afternoon Sunbeams streaming from high right windows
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

  // Multi-Cluster Green Neem Tree outside LEFT Shutter (clearly visible through open shutter in Scene 10)
  const neemTree = new THREE.Group();
  neemTree.position.set(-9.8, 0, -1.6);
  factory.add(neemTree);
  const barkTex = createWoodTextures("#4B3621");
  const barkMat = new THREE.MeshStandardMaterial({ map: barkTex.map, bumpMap: barkTex.bumpMap, bumpScale: 0.06, roughness: 0.94 });
  addOutlinedMesh(neemTree, new THREE.CylinderGeometry(0.18, 0.3, 2.6, 12), barkMat, 0, 1.3, 0);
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

  // =========================================================================
  // ENVIRONMENT B: MODEST INDIAN HOME KITCHEN (Scene 06: frames 750–900 only)
  // =========================================================================
  const kitchen = new THREE.Group();
  kitchen.visible = false;
  scene.add(kitchen);

  const [kx0, kz0] = KITCHEN_ORIGIN;
  const kWallMat = new THREE.MeshStandardMaterial({ color: "#F5E6D3", roughness: 0.88 });
  const kFloorMat = new THREE.MeshStandardMaterial({ color: "#C9B9A6", roughness: 0.85 });
  const kTileMat = new THREE.MeshStandardMaterial({ map: createKitchenTileTexture(), roughness: 0.65 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.28, metalness: 0.75 });

  // Kitchen floor & #F5E6D3 plaster walls
  const kFloor = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 7.2), kFloorMat);
  kFloor.rotation.x = -Math.PI / 2;
  kFloor.position.set(kx0, 0, kz0);
  kFloor.receiveShadow = true;
  kitchen.add(kFloor);

  addOutlinedMesh(kitchen, new THREE.BoxGeometry(6.8, KITCHEN.wallH, 0.22), kWallMat, kx0, KITCHEN.wallH / 2, KITCHEN.minZ, false, true);
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(0.22, KITCHEN.wallH, 6.8), kWallMat, KITCHEN.minX, KITCHEN.wallH / 2, kz0, false, true);
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(0.22, KITCHEN.wallH, 6.8), kWallMat, KITCHEN.maxX, KITCHEN.wallH / 2, kz0, false, true);
  // Tiled backsplash behind counter
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(2.6, 1.15, 0.04), kTileMat, KITCHEN_COUNTER.at[0], 1.42, KITCHEN.minZ + 0.14, false, true);

  // Kitchen Counter + Gas Stove + Steel Cooking Pot & Tawa + Wall Utensil Shelf
  const [cxK, czK] = KITCHEN_COUNTER.at;
  const chK = KITCHEN_COUNTER.h;
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(KITCHEN_COUNTER.w, chK - 0.06, KITCHEN_COUNTER.d), darkWoodMat, cxK, (chK - 0.06) / 2, czK);
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(KITCHEN_COUNTER.w + 0.06, 0.06, KITCHEN_COUNTER.d + 0.06), new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.45 }), cxK, chK - 0.03, czK);
  // 2-burner gas stove & cooking vessel
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(0.68, 0.06, 0.36), steelMat, cxK - 0.18, chK + 0.03, czK);
  addOutlinedMesh(kitchen, new THREE.CylinderGeometry(0.14, 0.12, 0.14, 14), steelMat, cxK - 0.32, chK + 0.13, czK);
  addOutlinedMesh(kitchen, new THREE.CylinderGeometry(0.14, 0.14, 0.025, 14), trussMat, cxK - 0.02, chK + 0.08, czK);
  // Wall shelf with steel dabbas & plates
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(1.4, 0.05, 0.24), teakMat, cxK, 1.88, KITCHEN.minZ + 0.24);
  for (let i = 0; i < 4; i++) {
    addOutlinedMesh(kitchen, new THREE.CylinderGeometry(0.065, 0.065, 0.18, 12), steelMat, cxK - 0.45 + i * 0.28, 1.99, KITCHEN.minZ + 0.24);
  }

  // Wooden Dining Table + 2 Simple Chairs + Steel Plates & Tumblers
  const [txK, tzK] = KITCHEN_TABLE.at;
  const thK = KITCHEN_TABLE.h;
  addOutlinedMesh(kitchen, new THREE.BoxGeometry(KITCHEN_TABLE.w, 0.06, KITCHEN_TABLE.d), teakMat, txK, thK - 0.03, tzK);
  for (const lx of [-KITCHEN_TABLE.w / 2 + 0.08, KITCHEN_TABLE.w / 2 - 0.08]) {
    for (const lz of [-KITCHEN_TABLE.d / 2 + 0.08, KITCHEN_TABLE.d / 2 - 0.08]) {
      addOutlinedMesh(kitchen, new THREE.BoxGeometry(0.07, thK - 0.06, 0.07), darkWoodMat, txK + lx, (thK - 0.06) / 2, tzK + lz);
    }
  }
  // Steel plates & tumblers on dining table
  addOutlinedMesh(kitchen, new THREE.CylinderGeometry(0.14, 0.12, 0.02, 16), steelMat, txK, thK + 0.01, tzK + 0.14);
  addOutlinedMesh(kitchen, new THREE.CylinderGeometry(0.04, 0.032, 0.11, 12), steelMat, txK + 0.2, thK + 0.055, tzK + 0.1);

  // Warm Golden Kitchen Light (#FFB74D)
  const kitchenLight = new THREE.PointLight("#FFB74D", 2.8, 10, 1.1);
  kitchenLight.position.set(kx0 + 0.3, 2.55, kz0 + 0.2);
  kitchen.add(kitchenLight);

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    const kitchenOn = isKitchenFrame(frame);
    factory.visible = !kitchenOn;
    kitchen.visible = kitchenOn;
    sky.visible = !kitchenOn;

    if (kitchenOn) {
      light.sun.intensity = 1.45;
      light.sky.intensity = 1.15;
    } else {
      light.sun.intensity = 3.2;
      light.sky.intensity = 1.35;
      for (const c of leafClusters) {
        c.mesh.position.x = c.basePos[0] + 0.045 * Math.sin(frame * 0.035 + c.idx);
        c.mesh.position.y = c.basePos[1] + 0.02 * Math.cos(frame * 0.042 + c.idx * 0.7);
        c.mesh.rotation.z = 0.05 * Math.sin(frame * 0.035 + c.idx);
      }
      const inEmiScene = frame >= 1050 && frame < 1170;
      deskPhone.visible = !inEmiScene;
      const emiGlow = Math.exp(-Math.pow((frame - EMI_CHIME_FRAME) / 28, 2));
      phoneScreenMat.emissiveIntensity = 0.85 + 2.0 * emiGlow;
    }

    light.fit(cam, 34, 8);

    const keyDir: [number, number, number] = [0.58, 0.64, 0.5];
    const site: SiteLight = kitchenOn
      ? {
          color: "#FFF4E0",
          ambient: "#E8C9A0",
          lamps: [
            { pos: [kx0 + 0.3, 2.5, kz0 + 0.2], color: "#FFB74D", strength: 1.1, reach: 6.5 },
          ],
        }
      : {
          color: "#FFFBF2",
          ambient: "#C6D7E8",
          lamps: [
            { pos: [SETH_DESK.at[0] + 0.42, SETH_DESK.h + 0.34, SETH_DESK.at[1] - 0.14], color: "#FFB74D", strength: 0.8, reach: 3.6 },
            { pos: [FACTORY.shutterX + 0.5, 2.2, -0.6], color: "#CBE7F8", strength: 0.75, reach: 5.5 },
          ],
        };

    return {
      keyDir,
      site,
      shadow: "#364050",
      shadowStrength: 0.34,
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
