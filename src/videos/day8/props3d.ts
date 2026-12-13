// Day 8 Locked Real Furniture Workshop Blueprint + Split Hook + Sunset Kite Ground + School Gate
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import {
  corrugatedTinHD, corrugatedTinBump,
  zigzagPaverHD, zigzagPaverBump,
  woodHD, woodBump,
  fabricHD, fabricBump,
  brickHD, brickBump,
  roadHD, grassHD,
  clockDialTex, signboardTex, whatsappPhoneTex, fabricCatalogueWallTex, rep,
} from "./paint";

const mats = new Map<string, THREE.Material>();
export const lam = (key: string, make: () => THREE.MeshLambertMaterialParameters) => {
  let m = mats.get(key) as THREE.MeshLambertMaterial | undefined;
  if (!m) {
    m = twoTone(new THREE.MeshLambertMaterial(make()));
    mats.set(key, m);
  }
  return m;
};

export const unlit = (map: THREE.Texture, color = 0xffffff) =>
  new THREE.MeshBasicMaterial({ map, color, side: THREE.DoubleSide });

const shadowAll = (o: THREE.Object3D, cast = true) => {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = true;
    }
  });
  return o;
};

function makeClock(darkWoodM: THREE.Material, brassM: THREE.Material) {
  const clockGroup = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 24), darkWoodM);
  rim.rotation.x = Math.PI / 2;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.37, 24), unlit(clockDialTex()));
  dial.position.z = 0.045; dial.layers.set(NOINK);
  const clockHour = new THREE.Group(); clockHour.position.z = 0.06;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.19, 0.015), new THREE.MeshBasicMaterial({ color: "#1c1720" }));
  hBar.position.y = 0.085; hBar.layers.set(NOINK); clockHour.add(hBar);
  const clockMin = new THREE.Group(); clockMin.position.z = 0.068;
  const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.28, 0.015), new THREE.MeshBasicMaterial({ color: "#d93d32" }));
  mBar.position.y = 0.125; mBar.layers.set(NOINK); clockMin.add(mBar);
  const capPin = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 10), brassM);
  capPin.position.z = 0.075; capPin.layers.set(NOINK);
  clockGroup.add(rim, dial, clockHour, clockMin, capPin);
  return { clockGroup: shadowAll(clockGroup) as THREE.Group, clockHour, clockMin };
}

function makeTinySunbeamDust() {
  const count = 46;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const h3 = Math.sin(i * 45.164) * 43758.5453;
    pos[i * 3 + 0] = -2.8 + (h1 - Math.floor(h1)) * 5.6;
    pos[i * 3 + 1] = 0.9 + (h2 - Math.floor(h2)) * 2.2;
    pos[i * 3 + 2] = -3.2 + (h3 - Math.floor(h3)) * 3.0;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(16, 16, 1, 16, 16, 16);
  gr.addColorStop(0, "rgba(255, 240, 180, 0.95)");
  gr.addColorStop(0.5, "rgba(255, 225, 150, 0.32)");
  gr.addColorStop(1, "rgba(255, 220, 140, 0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(cv), size: 0.02, transparent: true, opacity: 0.25,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  pts.layers.set(NOINK); pts.renderOrder = 3;
  return pts;
}

function makeSunbeamTex() {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0.0, "rgba(255, 240, 195, 0.22)");
  gr.addColorStop(0.45, "rgba(255, 230, 175, 0.08)");
  gr.addColorStop(1.0, "rgba(255, 220, 160, 0.0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
  g.globalCompositeOperation = "destination-in";
  const hr = g.createLinearGradient(0, 0, 128, 0);
  hr.addColorStop(0.0, "rgba(255,255,255,0)");
  hr.addColorStop(0.25, "rgba(255,255,255,1)");
  hr.addColorStop(0.75, "rgba(255,255,255,1)");
  hr.addColorStop(1.0, "rgba(255,255,255,0)");
  g.fillStyle = hr; g.fillRect(0, 0, 128, 256);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Signature Wooden Sofa Blueprint:
 * - Dark polished teak/sheesham wood frame (#5C3419)
 * - Rounded wooden armrests on angled supports
 * - Front lower apron with recessed rectangular wood panels (2 for 2-seater, 3 for 3-seater)
 * - Off-white/cream cushions (#E6E4DC), optional teal-green (#558B86) square pillows
 * - Optional clear polythene wrap mesh
 */
function makeSignatureSofa(
  seats: 2 | 3,
  teakM: THREE.Material,
  darkRecessM: THREE.Material,
  cushionM: THREE.Material,
  pillowM: THREE.Material,
  withPillows = true,
  withWrap = false,
) {
  const g = new THREE.Group();
  const seatW = seats === 3 ? 1.86 : 1.32;
  const depth = 0.78;

  // Base apron with recessed panels
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(seatW, 0.24, depth), teakM);
  baseBox.position.set(0, 0.24, 0);
  g.add(baseBox);

  const panelW = (seatW - 0.14 - (seats - 1) * 0.08) / seats;
  for (let i = 0; i < seats; i++) {
    const px = -seatW / 2 + 0.07 + panelW / 2 + i * (panelW + 0.08);
    const rec = new THREE.Mesh(new THREE.BoxGeometry(panelW, 0.14, 0.03), darkRecessM);
    rec.position.set(px, 0.24, depth / 2 + 0.004);
    g.add(rec);
  }

  // Legs
  for (const [lx, lz] of [
    [-seatW / 2 + 0.06, -depth / 2 + 0.06], [seatW / 2 - 0.06, -depth / 2 + 0.06],
    [-seatW / 2 + 0.06, depth / 2 - 0.06], [seatW / 2 - 0.06, depth / 2 - 0.06],
  ] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.07), teakM);
    leg.position.set(lx, 0.07, lz);
    g.add(leg);
  }

  // Wooden back frame & slatted posts
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(seatW + 0.12, 0.62, 0.08), teakM);
  backFrame.position.set(0, 0.62, -depth / 2 + 0.04);
  g.add(backFrame);

  // Rounded wooden armrests on angled supports
  for (const side of [-1, 1]) {
    const ax = side * (seatW / 2 + 0.05);
    const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, depth + 0.04, 12), teakM);
    armTop.rotation.x = Math.PI / 2;
    armTop.position.set(ax, 0.60, 0.01);
    const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.08), teakM);
    frontPost.position.set(ax, 0.39, depth / 2 - 0.07);
    frontPost.rotation.x = -0.18;
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.08), teakM);
    backPost.position.set(ax, 0.40, -depth / 2 + 0.07);
    g.add(armTop, frontPost, backPost);
  }

  // Cream seat + back cushions
  const cw = (seatW - 0.08) / seats;
  for (let i = 0; i < seats; i++) {
    const cx = -seatW / 2 + 0.04 + cw / 2 + i * cw;
    const sc = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.03, 0.14, depth - 0.12), cushionM);
    sc.position.set(cx, 0.42, 0.02);
    const bc = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.03, 0.44, 0.14), cushionM);
    bc.position.set(cx, 0.68, -depth / 2 + 0.15);
    bc.rotation.x = -0.1;
    g.add(sc, bc);
  }

  // Teal-green square pillows on 2-seater
  if (withPillows) {
    for (const side of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.10), pillowM);
      pil.position.set(side * (seatW * 0.28), 0.62, -0.10);
      pil.rotation.z = side * -0.16;
      pil.rotation.y = side * -0.25;
      g.add(pil);
    }
  }

  let wrapMesh: THREE.Mesh | null = null;
  if (withWrap) {
    const wrapMat = new THREE.MeshBasicMaterial({
      color: "#d4f2ff", transparent: true, opacity: 0.13, depthWrite: false, side: THREE.DoubleSide,
    });
    wrapMesh = new THREE.Mesh(new THREE.BoxGeometry(seatW + 0.16, 0.86, depth + 0.08), wrapMat);
    wrapMesh.position.set(0, 0.46, 0.0);
    wrapMesh.layers.set(NOINK);
    wrapMesh.renderOrder = 2;
    g.add(wrapMesh);
  }

  return { group: shadowAll(g) as THREE.Group, wrapMesh };
}

// ============================================================================
// 1. REAL LOCKED FURNITURE WORKSHOP + SETH CABIN + TOTO + FOAM STACKS
// ============================================================================
export type RealWorkshopHandles = {
  group: THREE.Group;
  clockHour: THREE.Object3D;
  clockMin: THREE.Object3D;
  cabinDoor: THREE.Group;
  totoGroup: THREE.Group;
  threeSeater: THREE.Group;
  threeSeaterWrap: THREE.Mesh | null;
  twoSeater: THREE.Group;
  twoSeaterWrap: THREE.Mesh | null;
  phonePop: THREE.Group;
  phoneScreenMat: THREE.MeshBasicMaterial;
  cashBadge: THREE.Group;
  sunbeams: THREE.Group;
  dustPoints: THREE.Points;
};

export function buildRealWorkshop(): RealWorkshopHandles {
  const group = new THREE.Group();

  // Locked material palette from real workshop photos
  const paverFloorM = lam("d8_paver", () => ({ map: rep(zigzagPaverHD(), 5, 5), bumpMap: rep(zigzagPaverBump(), 5, 5), bumpScale: 0.04 }));
  const tinWallM = lam("d8_tin", () => ({ map: rep(corrugatedTinHD(), 4, 2), bumpMap: rep(corrugatedTinBump(), 4, 2), bumpScale: 0.05 }));
  const cabinBlueM = lam("d8_cabBlue", () => ({ color: "#4F7D96" }));
  const cabinPinkM = lam("d8_cabPink", () => ({ color: "#D9A7C7" }));
  const cabinGreyM = lam("d8_cabGrey", () => ({ color: "#8c929a" }));
  const teakM = lam("d8_teak", () => ({ map: woodHD("d8_tk", "#5C3419"), bumpMap: woodBump(), bumpScale: 0.045 }));
  const darkRecessM = lam("d8_teakDark", () => ({ map: woodHD("d8_tkd", "#3c1f0d"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const rawWoodM = lam("d8_rawWood", () => ({ map: woodHD("d8_rw", "#c8955c"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const creamCushM = lam("d8_cream", () => ({ map: fabricHD("d8_cr", "#E6E4DC"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const tealPilM = lam("d8_tealP", () => ({ map: fabricHD("d8_tp", "#558B86"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const mintSofaM = lam("d8_mint", () => ({ map: fabricHD("d8_mn", "#88C9B9"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const brownSofaM = lam("d8_brn", () => ({ map: fabricHD("d8_br", "#6e472c"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const steelM = twoTone(new THREE.MeshPhongMaterial({ color: "#4a515c", specular: "#b0b8c4", shininess: 55 }), 0.15);
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d4a246", specular: "#ffe29a", shininess: 65 }), 0.15);
  const foamPinkM = lam("d8_fp", () => ({ color: "#F28B9C" }));
  const foamPurpM = lam("d8_fpu", () => ({ color: "#7B7CE0" }));
  const foamWhiteM = lam("d8_fw", () => ({ color: "#f3f1eb" }));
  const tarpBlueM = lam("d8_tarp", () => ({ color: "#286bb8" }));
  const grassM = lam("d8_gr", () => ({ map: rep(grassHD(), 16, 16) }));
  const roadM = lam("d8_rd", () => ({ map: rep(roadHD(), 6, 1) }));

  // Exterior ground & road outside gate
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassM);
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.04; grass.receiveShadow = true; group.add(grass);
  const driveRoad = new THREE.Mesh(new THREE.PlaneGeometry(40, 6.0), roadM);
  driveRoad.rotation.x = -Math.PI / 2; driveRoad.position.set(2, -0.02, -7.8); driveRoad.receiveShadow = true; group.add(driveRoad);

  // Interlocking zigzag tan/terracotta paver tile floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 10.6), paverFloorM);
  floor.position.set(0.2, -0.08, 0.6); floor.receiveShadow = true; group.add(floor);

  // Corrugated galvanized tin walls + wide entrance gate on back-right
  const addTin = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material = tinWallM) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); group.add(shadowAll(m));
  };
  addTin(7.2, 4.6, 0.22, -2.2, 2.3, -4.4); // left-back tin wall behind cabin
  addTin(1.6, 4.6, 0.22, 5.4, 2.3, -4.4);  // right pillar wall
  addTin(3.8, 1.4, 0.22, 2.7, 3.9, -4.4);  // header above entrance gate
  addTin(0.22, 4.6, 10.2, -5.7, 2.3, 0.6); // left tin wall
  addTin(0.22, 4.6, 10.2, 6.1, 2.3, 0.6);  // right tin wall

  // Blue tarpaulin canopy (neeli plastic tirpal) over entrance gate + electrical switchboard on right steel pillar
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.08, 1.35), tarpBlueM);
  canopy.position.set(2.7, 3.15, -4.9); canopy.rotation.x = 0.22; group.add(shadowAll(canopy));
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.5, 0.22), steelM);
  pillar.position.set(4.55, 2.25, -4.32); group.add(shadowAll(pillar));
  const switchBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.48, 0.14), lam("d8_swb", () => ({ color: "#d8dce2" })));
  switchBox.position.set(4.55, 1.65, -4.16); group.add(shadowAll(switchBox));
  const redSwitch = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.04), new THREE.MeshBasicMaterial({ color: "#e03131" }));
  redSwitch.position.set(4.55, 1.72, -4.08); redSwitch.layers.set(NOINK); group.add(redSwitch);

  // Steel roof trusses + bright overhead white LED tube lights
  for (const z of [-3.5, -1.3, 0.9, 3.1]) {
    addTin(11.8, 0.18, 0.18, 0.2, 4.45, z, steelM);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.12), new THREE.MeshBasicMaterial({ color: "#ffffff" }));
    led.position.set(0.0, 4.32, z); led.layers.set(NOINK); group.add(led);
  }

  // ---------------- SETH'S OFFICE CABIN (CENTER-LEFT LANDMARK) ----------------
  // Exterior: slate-blue/teal plywood (#4F7D96) + pink/lavender trim (#D9A7C7) + right blue door + glass window
  // Interior: grey walls + pink trim + 2 rows fabric catalogue folders + teal-white glass almirah + dark glass desk + brown slatted chairs
  const cabin = new THREE.Group();
  cabin.position.set(-2.35, 0, -2.55);

  const cabBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 0.12), cabinGreyM);
  cabBack.position.set(0, 1.35, -1.2);
  const catWall = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), unlit(fabricCatalogueWallTex()));
  catWall.position.set(-0.2, 1.65, -1.12); catWall.layers.set(NOINK);
  const cabLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 2.5), cabinBlueM);
  cabLeft.position.set(-1.55, 1.35, 0);
  const cabRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 2.5), cabinBlueM);
  cabRight.position.set(1.55, 1.35, 0);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.14, 2.65), cabinBlueM);
  cabRoof.position.set(0, 2.72, 0);
  // Front wall: left half with horizontal glass window strip, right half doorway
  const cabFrontLow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.05, 0.12), cabinBlueM);
  cabFrontLow.position.set(-0.55, 0.525, 1.2);
  const cabFrontTop = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 0.12), cabinBlueM);
  cabFrontTop.position.set(-0.55, 2.38, 1.2);
  const cabGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.95), new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  cabGlass.position.set(-0.55, 1.56, 1.21); cabGlass.layers.set(NOINK);
  const cabTopDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.12), cabinBlueM);
  cabTopDoorHeader.position.set(1.02, 2.44, 1.2);

  // Light-pink/lavender trim strips (#D9A7C7) along cabin corners & window edge
  for (const tx of [-1.58, 0.45, 1.58]) {
    const vTrim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.72, 0.14), cabinPinkM);
    vTrim.position.set(tx, 1.36, 1.22); cabin.add(vTrim);
  }
  const hTrimTop = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.10, 0.16), cabinPinkM);
  hTrimTop.position.set(0, 2.68, 1.22);
  const hTrimWin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.15), cabinPinkM);
  hTrimWin.position.set(-0.55, 1.06, 1.22);
  cabin.add(cabBack, catWall, cabLeft, cabRight, cabRoof, cabFrontLow, cabFrontTop, cabGlass, cabTopDoorHeader, hTrimTop, hTrimWin);

  // Pivoting right-side blue cabin door with silver latch (swings open at 00:26.86!)
  const cabinDoor = new THREE.Group();
  cabinDoor.position.set(1.50, 0, 1.20);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.16, 0.10), cabinBlueM);
  doorLeaf.position.set(-0.49, 1.08, 0);
  const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.12), cabinPinkM);
  doorTrim.position.set(-0.49, 2.12, 0);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), steelM);
  latch.position.set(-0.88, 1.05, 0.03);
  cabinDoor.add(doorLeaf, doorTrim, latch);
  cabin.add(cabinDoor);

  // Interior props: Teal-and-white glass almirah, dark glass-top desk, brown slatted plastic chairs
  const almTeal = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.42), lam("d8_alm", () => ({ color: "#2d7d82" })));
  almTeal.position.set(-1.12, 0.92, -0.82);
  const almWhite = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 0.04), lam("d8_almw", () => ({ color: "#f1f3f5" })));
  almWhite.position.set(-1.12, 1.25, -0.60);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.62), lam("d8_dsk", () => ({ color: "#1c242b" })));
  deskTop.position.set(0.05, 0.76, 0.15);
  const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.56), teakM); deskLegL.position.set(-0.48, 0.375, 0.15);
  const deskLegR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.56), teakM); deskLegR.position.set(0.58, 0.375, 0.15);
  const brownChair = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.44), brownSofaM); brownChair.position.set(0.05, 0.22, -0.45);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.06), brownSofaM); chairBack.position.set(0.05, 0.66, -0.65);
  cabin.add(almTeal, almWhite, deskTop, deskLegL, deskLegR, brownChair, chairBack);
  group.add(shadowAll(cabin));

  // ---------------- LEFT SIDE: SILAI (SEWING) MACHINE TABLE + STOOL + GLUE TINS ----------------
  const silaiGroup = new THREE.Group(); silaiGroup.position.set(-4.35, 0, 0.65);
  const sTable = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.68), teakM); sTable.position.set(0, 0.76, 0);
  for (const [lx, lz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]] as const) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), steelM); lg.position.set(lx, 0.38, lz); silaiGroup.add(lg);
  }
  const sewHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), lam("d8_sew", () => ({ color: "#212529" })));
  sewHead.position.set(0, 0.92, 0);
  const stool = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.38), rawWoodM); stool.position.set(0.15, 0.23, 0.68);
  silaiGroup.add(sTable, sewHead, stool);
  group.add(shadowAll(silaiGroup));

  for (const [gx, gz, col] of [[-3.6, 1.4, "#e6a825"], [-3.3, 1.55, "#d9483b"], [3.6, 1.2, "#e6a825"]] as const) {
    const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.30, 12), lam("d8_tin_" + col, () => ({ color: col })));
    tin.position.set(gx, 0.15, gz); group.add(shadowAll(tin));
  }
  // Scattered wood shavings on floor
  for (let i = 0; i < 16; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.015, 0.045), rawWoodM);
    sh.position.set(-2.4 + (i % 5) * 1.15, 0.008, -0.6 + Math.floor(i / 5) * 0.95);
    sh.rotation.y = i * 0.85; group.add(sh);
  }

  // ---------------- BACK/RIGHT SIDE: PINK/PURPLE/WHITE FOAM SHEETS + BARE FRAMES + WRAPPED SOFAS ----------------
  const foamStack = new THREE.Group(); foamStack.position.set(4.65, 0, -2.0);
  const foamCols = [foamPinkM, foamPurpM, foamWhiteM, foamPinkM, foamPurpM];
  for (let i = 0; i < 5; i++) {
    const fm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.85), foamCols[i]);
    fm.position.set(0, 0.08 + i * 0.17, 0); foamStack.add(fm);
  }
  group.add(shadowAll(foamStack));

  // Background plastic-wrapped mint-green (#88C9B9) & brown sofas on back-right
  const mintSofa = makeSignatureSofa(2, teakM, darkRecessM, mintSofaM, tealPilM, false, true);
  mintSofa.group.position.set(4.55, 0, 0.65); mintSofa.group.rotation.y = -Math.PI / 2;
  group.add(mintSofa.group);
  const brownSofa = makeSignatureSofa(2, teakM, darkRecessM, brownSofaM, creamCushM, false, true);
  brownSofa.group.position.set(4.55, 0, 2.45); brownSofa.group.rotation.y = -Math.PI / 2;
  group.add(brownSofa.group);

  // Bare wooden sofa frame leaned on side
  const bareFrame = new THREE.Group(); bareFrame.position.set(1.2, 0, -3.55);
  const bf1 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.10, 0.68), rawWoodM); bf1.position.set(0, 0.25, 0);
  const bf2 = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.56, 0.08), rawWoodM); bf2.position.set(0, 0.54, -0.30);
  bareFrame.add(bf1, bf2); group.add(shadowAll(bareFrame));

  // ---------------- HERO SIGNATURE SOFAS (CENTER STAGE) ----------------
  const threeBuild = makeSignatureSofa(3, teakM, darkRecessM, creamCushM, tealPilM, false, true);
  threeBuild.group.position.set(0.45, 0, -0.75);
  group.add(threeBuild.group);

  const twoBuild = makeSignatureSofa(2, teakM, darkRecessM, creamCushM, tealPilM, true, true);
  twoBuild.group.position.set(0.65, 0, -0.45);
  twoBuild.group.visible = false;
  group.add(twoBuild.group);

  // ---------------- YELLOW-GREEN TOTO E-RICKSHAW + BARE FRAME ----------------
  const totoGroup = new THREE.Group(); totoGroup.position.set(2.55, 0, -5.65);
  const totoGreenM = lam("d8_totoG", () => ({ color: "#2f9e44" }));
  const totoYelM = lam("d8_totoY", () => ({ color: "#f5c518" }));
  const tireM = lam("d8_tire", () => ({ color: "#22242a" }));
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 2.2), totoGreenM); tBody.position.set(0, 0.62, 0);
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 2.15), totoYelM); tRoof.position.set(0, 1.85, 0);
  const tWind = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.65, 0.06), totoYelM); tWind.position.set(0, 1.25, -1.05);
  totoGroup.add(tBody, tRoof, tWind);
  for (const [px, pz] of [[-0.6, -1.0], [0.6, -1.0], [-0.6, 1.0], [0.6, 1.0]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), steelM);
    post.position.set(px, 1.38, pz); totoGroup.add(post);
  }
  for (const [wx, wz] of [[0, -1.05], [-0.7, 0.8], [0.7, 0.8]] as const) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14), tireM);
    wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.28, wz); totoGroup.add(wh);
  }
  // Bare wooden sofa frame carried on Toto!
  const totoFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.54, 0.72), rawWoodM);
  totoFrame.position.set(0, 1.22, 0.45); totoGroup.add(totoFrame);
  group.add(shadowAll(totoGroup));

  // Working Wall Clock mounted on back wall above cabin
  const { clockGroup, clockHour, clockMin } = makeClock(teakM, brassM);
  clockGroup.position.set(0.35, 3.05, -4.22); group.add(clockGroup);

  // Floating 3D Mobile Phone Pop-Up (Scene 2: 9:00 AM WhatsApp Defect Video)
  const phonePop = new THREE.Group(); phonePop.position.set(-0.62, 1.52, 0.65); phonePop.rotation.y = 0.28;
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.34, 0.06), steelM);
  const phoneScreenMat = unlit(whatsappPhoneTex(false));
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.22), phoneScreenMat);
  phoneScreen.position.z = 0.035; phoneScreen.layers.set(NOINK);
  phonePop.add(phoneBody, phoneScreen); phonePop.visible = false;
  group.add(shadowAll(phonePop));

  // Floating 3D Green Badge: KHATA ❌ -> JEB ✅ +₹270 (Scene 4)
  const cashBadge = new THREE.Group(); cashBadge.position.set(0.0, 2.22, 0.35); cashBadge.scale.setScalar(0.74);
  const badgeBoard = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.62, 0.08), teakM);
  const badgeFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.86, 0.54),
    unlit(signboardTex("d8_cash270", "KHATA ❌ → JEB ✅", "+₹270 CASH WIN!", "#216e39", "#ffffff")),
  );
  badgeFace.position.z = 0.045; badgeFace.layers.set(NOINK);
  cashBadge.add(badgeBoard, badgeFace); cashBadge.visible = false;
  group.add(shadowAll(cashBadge));

  // Sunbeams + subtle golden dust motes (indoor ONLY)
  const beamTex = makeSunbeamTex();
  const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const sunbeams = new THREE.Group();
  for (const [bx, by, bz, w, h, rz, rx] of [
    [2.3, 1.75, -2.5, 2.2, 5.0, -0.30, 0.52],
    [-0.4, 1.85, -1.8, 1.9, 4.8, -0.25, 0.50],
  ] as const) {
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), beamMat);
    bm.position.set(bx, by, bz); bm.rotation.set(rx, 0.15, rz); bm.layers.set(NOINK); bm.renderOrder = 2; sunbeams.add(bm);
  }
  group.add(sunbeams);
  const dustPoints = makeTinySunbeamDust(); group.add(dustPoints);

  return {
    group, clockHour, clockMin, cabinDoor, totoGroup,
    threeSeater: threeBuild.group, threeSeaterWrap: threeBuild.wrapMesh,
    twoSeater: twoBuild.group, twoSeaterWrap: twoBuild.wrapMesh,
    phonePop, phoneScreenMat, cashBadge, sunbeams, dustPoints,
  };
}

// ============================================================================
// 2. SCENE 1: WORKSHOP VS SCHOOL GATE SPLIT-SCREEN + AGE 19 STAMP
// ============================================================================
export type HookSplitHandles = {
  group: THREE.Group;
  ageStamp: THREE.Group;
};

export function buildHookSplit(): HookSplitHandles {
  const group = new THREE.Group();
  const paverFloorM = lam("d8_hkFl", () => ({ map: rep(zigzagPaverHD(), 3, 3) }));
  const grassM = lam("d8_hkGr", () => ({ map: rep(grassHD(), 8, 8) }));
  const tinWallM = lam("d8_hkTin", () => ({ map: rep(corrugatedTinHD(), 2, 1.5) }));
  const brickM = lam("d8_hkBr", () => ({ map: rep(brickHD(), 2, 2), bumpMap: rep(brickBump(), 2, 2), bumpScale: 0.05 }));
  const teakM = lam("d8_hkTk", () => ({ map: woodHD("d8_hkt", "#5C3419") }));
  const darkRecM = lam("d8_hkDr", () => ({ color: "#3c1f0d" }));
  const creamM = lam("d8_hkCr", () => ({ map: fabricHD("d8_hcr", "#E6E4DC") }));
  const tealM = lam("d8_hkTl", () => ({ map: fabricHD("d8_htl", "#558B86") }));
  const ironM = lam("d8_hkIr", () => ({ color: "#2b303a" }));

  // Left floor: Workshop pavers | Right floor: School courtyard grass/path
  const flL = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 12), paverFloorM); flL.position.set(-5, -0.08, 0); flL.receiveShadow = true;
  const flR = new THREE.Mesh(new THREE.BoxGeometry(10, 0.16, 12), grassM); flR.position.set(5, -0.08, 0); flR.receiveShadow = true;
  group.add(flL, flR);

  // Left backdrop: Tin wall + Signature sofa
  const tinL = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.8, 0.25), tinWallM); tinL.position.set(-2.85, 2.4, -3.5);
  group.add(shadowAll(tinL));
  const sofaL = makeSignatureSofa(2, teakM, darkRecM, creamM, tealM, true, false);
  sofaL.group.position.set(-1.75, 0, -1.85); sofaL.group.rotation.y = 0.25;
  group.add(sofaL.group);

  // Right backdrop: Brick School Gate + SCHOOL signboard
  const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.4, 0.65), brickM); pilL.position.set(0.85, 1.7, -3.4);
  const pilR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.4, 0.65), brickM); pilR.position.set(3.25, 1.7, -3.4);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.72, 0.35), brickM); archTop.position.set(2.05, 3.65, -3.4);
  const schoolSign = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.62), unlit(signboardTex("d8_schSign", "SCHOOL GATE", "ADMISSION", "#1e4b8f", "#ffffff")));
  schoolSign.position.set(2.05, 3.65, -3.20); schoolSign.layers.set(NOINK);
  const gateBars = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.2, 0.08), ironM); gateBars.position.set(2.05, 1.1, -3.4);
  group.add(shadowAll(pilL), shadowAll(pilR), shadowAll(archTop), schoolSign, shadowAll(gateBars));

  // Floating 3D Red Stamp: AGE: 19
  const ageStamp = new THREE.Group(); ageStamp.position.set(0.0, 2.18, 0.25); ageStamp.scale.setScalar(0.84);
  const stBox = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.56, 0.10), lam("d8_redSt", () => ({ color: "#c92a2a" })));
  const stFace = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.48), unlit(signboardTex("d8_age19", "AGE: 19", "BACK TO SCHOOL?", "#d92638", "#ffffff", "#ffd43b")));
  stFace.position.z = 0.055; stFace.layers.set(NOINK);
  ageStamp.add(stBox, stFace);
  group.add(shadowAll(ageStamp));

  return { group, ageStamp };
}

// ============================================================================
// 3. SCENE 5: GOLDEN SUNSET KITE GROUND (ZERO PARTICLES) + 26 DEC CALENDAR
// ============================================================================
export type KiteGroundHandles = {
  group: THREE.Group;
  kites: THREE.Group[];
  calendarCard: THREE.Group;
};

export function buildKiteGround(): KiteGroundHandles {
  const group = new THREE.Group();
  const grassM = lam("d8_kgGr", () => ({ map: rep(grassHD(), 16, 16) }));
  const brickM = lam("d8_kgBr", () => ({ map: rep(brickHD(), 4, 1) }));
  const trunkM = lam("d8_kgTr", () => ({ map: woodHD("d8_kgtr", "#5c3920") }));
  const leafM = lam("d8_kgLf", () => ({ color: "#4e7c3e" }));
  const teakM = lam("d8_kgTk", () => ({ map: woodHD("d8_kgtk", "#5C3419") }));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassM);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; group.add(ground);

  // Distant maidan brick boundary wall + sunset trees
  const wall = new THREE.Mesh(new THREE.BoxGeometry(34, 1.5, 0.45), brickM);
  wall.position.set(0, 0.75, -14); group.add(shadowAll(wall));
  for (const [tx, tz] of [[-7.8, -12.0], [7.8, -12.0], [10.8, -9.5], [-10.5, -9.0]] as const) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 2.2, 8), trunkM); tr.position.set(tx, 1.1, tz);
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.45, 1), leafM); lf.position.set(tx, 2.9, tz);
    group.add(shadowAll(tr), shadowAll(lf));
  }

  // Colorful 3D Diamond Kites swaying in sunset breeze
  const kites: THREE.Group[] = [];
  const kiteCols = ["#ff4d6d", "#ffd43b", "#4dabf7", "#69db7c"];
  for (let i = 0; i < 4; i++) {
    const kg = new THREE.Group();
    const kMat = lam("d8_kt_" + i, () => ({ color: kiteCols[i], side: THREE.DoubleSide }));
    const body = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), kMat);
    body.rotation.z = Math.PI / 4;
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 4), kMat);
    tail.position.set(0, -0.58, 0);
    // Kite string line reaching down toward players
    const lineMat = new THREE.MeshBasicMaterial({ color: "#f8f9fa", transparent: true, opacity: 0.75 });
    const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 5.2, 4), lineMat);
    line.position.set(0, -2.5, 0.6); line.rotation.x = 0.25; line.layers.set(NOINK);
    kg.add(body, tail, line);
    kg.position.set(-2.4 + i * 1.65, 3.6 + (i % 2) * 0.7, -2.8 - (i % 2) * 1.4);
    kites.push(kg);
    group.add(kg);
  }

  // Floating 3D Calendar Card: 26 DEC: SCHOOL ADMISSION
  const calendarCard = new THREE.Group(); calendarCard.position.set(0.0, 2.32, 0.45);
  const cBoard = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.68, 0.08), teakM);
  const cFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.96, 0.60),
    unlit(signboardTex("d8_26dec", "26 DEC • ADMISSION", "BHAI KE SAATH SCHOOL!", "#1f5f9e", "#ffffff", "#ffd43b")),
  );
  cFace.position.z = 0.045; cFace.layers.set(NOINK);
  calendarCard.add(cBoard, cFace); calendarCard.visible = false;
  group.add(shadowAll(calendarCard));

  return { group, kites, calendarCard };
}

// ============================================================================
// 4. SCENE 6: SCHOOL GATE PATH + DAY 9 & FOLLOW 3D SIGNBOARD
// ============================================================================
export type SchoolGateHandles = {
  group: THREE.Group;
  day9Board: THREE.Group;
};

export function buildSchoolGate(): SchoolGateHandles {
  const group = new THREE.Group();
  const grassM = lam("d8_sgGr", () => ({ map: rep(grassHD(), 16, 16) }));
  const roadM = lam("d8_sgRd", () => ({ map: rep(roadHD(), 2, 6) }));
  const brickM = lam("d8_sgBr", () => ({ map: rep(brickHD(), 2, 2), bumpMap: rep(brickBump(), 2, 2), bumpScale: 0.05 }));
  const teakM = lam("d8_sgTk", () => ({ map: woodHD("d8_sgtk", "#5C3419") }));
  const ironM = lam("d8_sgIr", () => ({ color: "#2b303a" }));

  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassM);
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; group.add(grass);
  const path = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 22), roadM);
  path.rotation.x = -Math.PI / 2; path.position.set(0, -0.005, -3.5); path.receiveShadow = true; group.add(path);

  const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.8, 0.85), brickM); pilL.position.set(-2.1, 1.9, -5.8);
  const pilR = new THREE.Mesh(new THREE.BoxGeometry(0.85, 3.8, 0.85), brickM); pilR.position.set(2.1, 1.9, -5.8);
  const arch = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.85, 0.55), brickM); arch.position.set(0, 4.1, -5.8);
  const schBoard = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.72), unlit(signboardTex("d8_schMain", "HIGH SCHOOL", "ADMISSION OPEN", "#1a4d8f", "#ffffff")));
  schBoard.position.set(0, 4.1, -5.50); schBoard.layers.set(NOINK);
  const gateL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.08), ironM); gateL.position.set(-1.3, 1.2, -5.8); gateL.rotation.y = 0.55;
  const gateR = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 0.08), ironM); gateR.position.set(1.3, 1.2, -5.8); gateR.rotation.y = -0.55;
  group.add(shadowAll(pilL), shadowAll(pilR), shadowAll(arch), schBoard, shadowAll(gateL), shadowAll(gateR));

  // Glowing 3D DAY 9 & FOLLOW Signboard
  const day9Board = new THREE.Group(); day9Board.position.set(0, 2.85, -3.6);
  const bPlank = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.76, 0.10), teakM);
  const bFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.28, 0.66),
    unlit(signboardTex("d8_day9", "DAY 9 • FOLLOW!", "CHALTE HAIN SCHOOL", "#c92a2a", "#ffffff", "#ffd43b")),
  );
  bFace.position.z = 0.055; bFace.layers.set(NOINK);
  day9Board.add(bPlank, bFace); day9Board.visible = false;
  group.add(shadowAll(day9Board));

  return { group, day9Board };
}
