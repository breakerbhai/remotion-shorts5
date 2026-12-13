// Day 9 Hyper-Detailed Real Furniture Workshop + Pickup Truck + Toto + Monsoon Rain + Micro-Particles
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import {
  corrugatedTinHD, corrugatedTinBump,
  zigzagPaverHD, zigzagPaverBump,
  woodHD, woodBump,
  fabricHD, fabricBump,
  roadHD, grassHD,
  clockDialTex, maaCallPhoneTex, fabricCatalogueWallTex, glueTinTex, meterBoardTex, rep,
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

/** Ultra-tiny sunbeam dust motes (0.015 radius, warm #FFD98E, ~0.35 opacity — zero white snowballs) */
function makeTinySunbeamDust() {
  const count = 84;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const h3 = Math.sin(i * 45.164) * 43758.5453;
    pos[i * 3 + 0] = -2.4 + (h1 - Math.floor(h1)) * 5.8;
    pos[i * 3 + 1] = 0.6 + (h2 - Math.floor(h2)) * 2.5;
    pos[i * 3 + 2] = -3.6 + (h3 - Math.floor(h3)) * 4.2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  gr.addColorStop(0, "rgba(255, 217, 142, 0.95)");
  gr.addColorStop(0.55, "rgba(255, 217, 142, 0.35)");
  gr.addColorStop(1, "rgba(255, 217, 142, 0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(cv), size: 0.028, transparent: true, opacity: 0.35,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  pts.layers.set(NOINK); pts.renderOrder = 3;
  return pts;
}

function makeSunbeamTex() {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0.0, "rgba(255, 232, 180, 0.22)");
  gr.addColorStop(0.45, "rgba(255, 224, 165, 0.08)");
  gr.addColorStop(1.0, "rgba(255, 217, 142, 0.0)");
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

/** Signature Wooden Sofa: Dark teak frame, rounded armrests on angled supports, 3 recessed front apron panels, thick cream cushions */
function makeSignatureSofa(
  seats: 2 | 3,
  teakM: THREE.Material,
  darkRecessM: THREE.Material,
  cushionM: THREE.Material,
  pillowM: THREE.Material,
  withPillows = false,
  withCushions = true,
) {
  const g = new THREE.Group();
  const seatW = seats === 3 ? 1.86 : 1.32;
  const depth = 0.78;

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

  for (const [lx, lz] of [
    [-seatW / 2 + 0.06, -depth / 2 + 0.06], [seatW / 2 - 0.06, -depth / 2 + 0.06],
    [-seatW / 2 + 0.06, depth / 2 - 0.06], [seatW / 2 - 0.06, depth / 2 - 0.06],
  ] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.07), teakM);
    leg.position.set(lx, 0.07, lz);
    g.add(leg);
  }

  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(seatW + 0.12, 0.62, 0.08), teakM);
  backFrame.position.set(0, 0.62, -depth / 2 + 0.04);
  g.add(backFrame);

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

  const cushionGroup = new THREE.Group();
  const cw = (seatW - 0.08) / seats;
  for (let i = 0; i < seats; i++) {
    const cx = -seatW / 2 + 0.04 + cw / 2 + i * cw;
    const sc = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.03, 0.15, depth - 0.12), cushionM);
    sc.position.set(cx, 0.42, 0.02);
    const bc = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.03, 0.46, 0.15), cushionM);
    bc.position.set(cx, 0.68, -depth / 2 + 0.15);
    bc.rotation.x = -0.1;
    cushionGroup.add(sc, bc);
  }
  if (withPillows) {
    for (const side of [-1, 1]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.10), pillowM);
      pil.position.set(side * (seatW * 0.28), 0.60, -0.08);
      pil.rotation.z = side * -0.16; pil.rotation.y = side * -0.25;
      cushionGroup.add(pil);
    }
  }
  cushionGroup.visible = withCushions;
  g.add(cushionGroup);

  return { group: shadowAll(g) as THREE.Group, cushionGroup };
}

/** Bare wooden slat skeleton frame (adhoore state) */
function makeBareSofaSkeleton(rawWoodM: THREE.Material) {
  const g = new THREE.Group();
  const W = 1.65, D = 0.74;
  // Base perimeter rails + slats
  const fRail = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, 0.07), rawWoodM); fRail.position.set(0, 0.28, D / 2 - 0.04);
  const bRail = new THREE.Mesh(new THREE.BoxGeometry(W, 0.08, 0.07), rawWoodM); bRail.position.set(0, 0.28, -D / 2 + 0.04);
  g.add(fRail, bRail);
  for (let i = 0; i < 6; i++) {
    const sx = -W / 2 + 0.14 + i * ((W - 0.28) / 5);
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.04, D), rawWoodM);
    slat.position.set(sx, 0.29, 0);
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.54, 0.06), rawWoodM);
    backPost.position.set(sx, 0.56, -D / 2 + 0.04);
    g.add(slat, backPost);
  }
  const topBack = new THREE.Mesh(new THREE.BoxGeometry(W, 0.07, 0.07), rawWoodM);
  topBack.position.set(0, 0.82, -D / 2 + 0.04);
  g.add(topBack);
  for (const side of [-1, 1]) {
    const ax = side * (W / 2 - 0.04);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.07, D), rawWoodM); arm.position.set(ax, 0.58, 0);
    const legF = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.58, 0.07), rawWoodM); legF.position.set(ax, 0.29, D / 2 - 0.04);
    const legB = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.82, 0.07), rawWoodM); legB.position.set(ax, 0.41, -D / 2 + 0.04);
    g.add(arm, legF, legB);
  }
  return shadowAll(g) as THREE.Group;
}

/** Mini Pickup Truck ("Chhota Hathi" style) with cargo bed, headlights, spoked wheels, exhaust puffs */
export type PickupTruckHandles = {
  group: THREE.Group;
  wheels: THREE.Group[];
  headlightGlows: THREE.Mesh[];
  cargoSofa: THREE.Group;
  exhaustPuffs: THREE.Mesh[];
};

function makePickupTruck(
  teakM: THREE.Material, darkRecessM: THREE.Material, creamCushM: THREE.Material, tealPilM: THREE.Material, steelM: THREE.Material,
): PickupTruckHandles {
  const g = new THREE.Group();
  const cabM = lam("d9_cabWhite", () => ({ color: "#e9edf2" }));
  const bedBlueM = lam("d9_bedBlue", () => ({ color: "#2b5c8f" }));
  const glassM = new THREE.MeshBasicMaterial({ color: "#4e6d88" });
  const tireM = lam("d9_pkTire", () => ({ color: "#22242a" }));
  const rimM = lam("d9_pkRim", () => ({ color: "#c2c9d2" }));

  // Cab (left side, x = -1.15)
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.32, 1.56), cabM); cab.position.set(-1.15, 1.02, 0);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 1.34), glassM);
  windshield.position.set(-1.73, 1.28, 0); windshield.layers.set(NOINK);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.60), steelM);
  bumper.position.set(-1.74, 0.44, 0);
  g.add(cab, windshield, bumper);

  // Blinking amber headlights (front facing -X)
  const headlightGlows: THREE.Mesh[] = [];
  for (const lz of [-0.54, 0.54]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), new THREE.MeshBasicMaterial({ color: "#ffbe3b" }));
    hl.rotation.z = Math.PI / 2; hl.position.set(-1.74, 0.68, lz); hl.layers.set(NOINK);
    g.add(hl);
    headlightGlows.push(hl);
  }

  // Flatbed cargo tray (right side, x = +0.58)
  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.16, 1.62), bedBlueM); bedFloor.position.set(0.58, 0.72, 0);
  const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.42, 0.08), bedBlueM); sideRailL.position.set(0.58, 1.01, -0.77);
  const sideRailR = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.42, 0.08), bedBlueM); sideRailR.position.set(0.58, 1.01, 0.77);
  const tailGate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 1.62), bedBlueM); tailGate.position.set(1.66, 1.01, 0);
  g.add(bedFloor, sideRailL, sideRailR, tailGate);

  // Exhaust pipe + subtle translucent grey smoke puffs (#CCCCCC, 0.25 opacity)
  const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), steelM);
  exPipe.rotation.z = Math.PI / 2; exPipe.position.set(1.62, 0.36, -0.58);
  g.add(exPipe);
  const exhaustPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const pMat = new THREE.MeshBasicMaterial({ color: "#CCCCCC", transparent: true, opacity: 0.25, depthWrite: false });
    const pf = new THREE.Mesh(new THREE.SphereGeometry(0.11 + i * 0.04, 10, 10), pMat);
    pf.position.set(1.92 + i * 0.26, 0.38 + i * 0.11, -0.58);
    pf.layers.set(NOINK);
    g.add(pf);
    exhaustPuffs.push(pf);
  }

  // Rotating spoked wheels
  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of [[-1.18, -0.78], [-1.18, 0.78], [1.05, -0.78], [1.05, 0.78]] as const) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.32, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16), tireM);
    tire.rotation.x = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.20, 10), rimM);
    hub.rotation.x = Math.PI / 2;
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.21), steelM);
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.21), steelM);
    wg.add(tire, hub, sp1, sp2);
    wheels.push(wg);
    g.add(wg);
  }

  // Cargo sofa inside pickup bed (visible in Cut 11 & Cut 12 after loading!)
  const cargoSofaWrap = makeSignatureSofa(3, teakM, darkRecessM, creamCushM, tealPilM, false, true);
  cargoSofaWrap.group.position.set(0.58, 0.80, 0);
  cargoSofaWrap.group.rotation.y = Math.PI / 2;
  cargoSofaWrap.group.scale.setScalar(0.76);
  cargoSofaWrap.group.visible = false;
  g.add(cargoSofaWrap.group);

  return { group: shadowAll(g) as THREE.Group, wheels, headlightGlows, cargoSofa: cargoSofaWrap.group, exhaustPuffs };
}

export type RealWorkshopHandles = {
  group: THREE.Group;
  clockHour: THREE.Object3D;
  clockMin: THREE.Object3D;
  cabinDoor: THREE.Group;
  totoGroup: THREE.Group;
  totoWheels: THREE.Group[];
  pickupTruck: PickupTruckHandles;
  bareSofa: THREE.Group;
  heroSofa: THREE.Group;
  heroCushions: THREE.Group;
  phonePop: THREE.Group;
  phoneScreenMat: THREE.MeshBasicMaterial;
  sunbeams: THREE.Group;
  dustPoints: THREE.Points;
  rainGroup: THREE.Group;
  rainDrops: THREE.Mesh[];
  puddleRings: THREE.Mesh[];
  tirpalDrips: THREE.Mesh[];
};

export function buildRealWorkshop(): RealWorkshopHandles {
  const group = new THREE.Group();

  const paverFloorM = lam("d9_paver", () => ({ map: rep(zigzagPaverHD(), 5, 5), bumpMap: rep(zigzagPaverBump(), 5, 5), bumpScale: 0.04 }));
  const tinWallM = lam("d9_tin", () => ({ map: rep(corrugatedTinHD(), 4, 2), bumpMap: rep(corrugatedTinBump(), 4, 2), bumpScale: 0.05 }));
  const cabinBlueM = lam("d9_cabBlue", () => ({ color: "#4F7D96" }));
  const cabinPinkM = lam("d9_cabPink", () => ({ color: "#D9A7C7" }));
  const cabinGreyM = lam("d9_cabGrey", () => ({ color: "#8c929a" }));
  const teakM = lam("d9_teak", () => ({ map: woodHD("d9_tk", "#5C3419"), bumpMap: woodBump(), bumpScale: 0.045 }));
  const darkRecessM = lam("d9_teakDark", () => ({ map: woodHD("d9_tkd", "#3c1f0d"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const rawWoodM = lam("d9_rawWood", () => ({ map: woodHD("d9_rw", "#C48B5A"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const creamCushM = lam("d9_cream", () => ({ map: fabricHD("d9_cr", "#E6E4DC"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const tealPilM = lam("d9_tealP", () => ({ map: fabricHD("d9_tp", "#558B86"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const mintSofaM = lam("d9_mint", () => ({ map: fabricHD("d9_mn", "#88C9B9"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const brownSofaM = lam("d9_brn", () => ({ map: fabricHD("d9_br", "#6e472c"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const steelM = twoTone(new THREE.MeshPhongMaterial({ color: "#4a515c", specular: "#b0b8c4", shininess: 55 }), 0.15);
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d4a246", specular: "#ffe29a", shininess: 65 }), 0.15);
  const foamPinkM = lam("d9_fp", () => ({ color: "#F28B9C" }));
  const foamPurpM = lam("d9_fpu", () => ({ color: "#7B7CE0" }));
  const foamWhiteM = lam("d9_fw", () => ({ color: "#f3f1eb" }));
  const tarpBlueM = lam("d9_tarp", () => ({ color: "#286bb8" }));
  const grassM = lam("d9_gr", () => ({ map: rep(grassHD(), 16, 16) }));
  const roadM = lam("d9_rd", () => ({ map: rep(roadHD(true), 6, 1) }));

  // Exterior ground & wet road outside gate
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassM);
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.04; grass.receiveShadow = true; group.add(grass);
  const driveRoad = new THREE.Mesh(new THREE.PlaneGeometry(46, 6.4), roadM);
  driveRoad.rotation.x = -Math.PI / 2; driveRoad.position.set(2, -0.02, -7.8); driveRoad.receiveShadow = true; group.add(driveRoad);

  // Interlocking zigzag tan/terracotta paver tile floor (#B68E68 / #9E7652)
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

  // Blue tarpaulin canopy (neeli plastic tirpal) over entrance gate + electrical meter board on right pillar
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 1.4), tarpBlueM);
  canopy.position.set(2.7, 3.15, -4.95); canopy.rotation.x = 0.22; group.add(shadowAll(canopy));
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.5, 0.22), steelM);
  pillar.position.set(4.55, 2.25, -4.32); group.add(shadowAll(pillar));
  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.14), lam("d9_swb", () => ({ color: "#cfd6de" })));
  meterBox.position.set(4.55, 1.68, -4.16); group.add(shadowAll(meterBox));
  const meterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.48), unlit(meterBoardTex()));
  meterFace.position.set(4.55, 1.68, -4.08); meterFace.layers.set(NOINK); group.add(meterFace);

  // Steel roof trusses + glowing overhead white-yellow LED bulbs
  for (const z of [-3.5, -1.3, 0.9, 3.1]) {
    addTin(11.8, 0.18, 0.18, 0.2, 4.45, z, steelM);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.12), new THREE.MeshBasicMaterial({ color: "#fff8d6" }));
    led.position.set(0.0, 4.32, z); led.layers.set(NOINK); group.add(led);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: "#ffe8a3" }));
    bulb.position.set(2.2, 4.22, z); bulb.layers.set(NOINK); group.add(bulb);
  }

  // ---------------- SETH'S OFFICE CABIN (CENTER-LEFT LANDMARK) ----------------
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

  const cabFrontLow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.05, 0.12), cabinBlueM);
  cabFrontLow.position.set(-0.55, 0.525, 1.2);
  const cabFrontTop = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 0.12), cabinBlueM);
  cabFrontTop.position.set(-0.55, 2.38, 1.2);
  const cabGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.95), new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  cabGlass.position.set(-0.55, 1.56, 1.21); cabGlass.layers.set(NOINK);
  const cabTopDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.12), cabinBlueM);
  cabTopDoorHeader.position.set(1.02, 2.44, 1.2);

  for (const tx of [-1.58, 0.45, 1.58]) {
    const vTrim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.72, 0.14), cabinPinkM);
    vTrim.position.set(tx, 1.36, 1.22); cabin.add(vTrim);
  }
  const hTrimTop = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.10, 0.16), cabinPinkM);
  hTrimTop.position.set(0, 2.68, 1.22);
  const hTrimWin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.15), cabinPinkM);
  hTrimWin.position.set(-0.55, 1.06, 1.22);
  cabin.add(cabBack, catWall, cabLeft, cabRight, cabRoof, cabFrontLow, cabFrontTop, cabGlass, cabTopDoorHeader, hTrimTop, hTrimWin);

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

  const almTeal = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.42), lam("d9_alm", () => ({ color: "#2d7d82" })));
  almTeal.position.set(-1.12, 0.92, -0.82);
  const almWhite = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 0.04), lam("d9_almw", () => ({ color: "#f1f3f5" })));
  almWhite.position.set(-1.12, 1.25, -0.60);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.62), lam("d9_dsk", () => ({ color: "#1c242b" })));
  deskTop.position.set(0.05, 0.76, 0.15);
  const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.56), teakM); deskLegL.position.set(-0.48, 0.375, 0.15);
  const deskLegR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.56), teakM); deskLegR.position.set(0.58, 0.375, 0.15);
  cabin.add(almTeal, almWhite, deskTop, deskLegL, deskLegR);
  group.add(shadowAll(cabin));

  // ---------------- LEFT SIDE: SILAI MACHINE TABLE + THREAD SPOOLS + GLUE TINS + SHAVINGS ----------------
  const silaiGroup = new THREE.Group(); silaiGroup.position.set(-4.35, 0, 0.65);
  const sTable = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.68), teakM); sTable.position.set(0, 0.76, 0);
  for (const [lx, lz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]] as const) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), steelM); lg.position.set(lx, 0.38, lz); silaiGroup.add(lg);
  }
  const sewHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), lam("d9_sew", () => ({ color: "#212529" })));
  sewHead.position.set(-0.08, 0.92, 0);
  // Thread spools on silai table
  for (const [sx, sz, col] of [[0.32, -0.14, "#e03131"], [0.42, 0.02, "#228be6"], [0.34, 0.16, "#ffd43b"]] as const) {
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10), lam("d9_sp_" + col, () => ({ color: col })));
    spool.position.set(sx, 0.86, sz); silaiGroup.add(spool);
  }
  const stool = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.38), rawWoodM); stool.position.set(0.15, 0.23, 0.68);
  silaiGroup.add(sTable, sewHead, stool);
  group.add(shadowAll(silaiGroup));

  // Adhesive / paint tins (Fevicol / Dendrite style dabbe)
  for (const [gx, gz, label, bg, acc] of [
    [-3.55, 1.35, "FEVICOL", "#2b5c9e", "#e03131"],
    [-3.20, 1.52, "DENDRITE", "#e6a825", "#c92a2a"],
    [3.55, 1.15, "FEVICOL", "#2b5c9e", "#e03131"],
  ] as const) {
    const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.30, 14), unlit(glueTinTex(label, bg, acc)));
    tin.position.set(gx, 0.15, gz); group.add(shadowAll(tin));
  }

  // Scattered golden-brown wood shavings (#C48B5A) + sawdust specks on floor
  for (let i = 0; i < 24; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.015, 0.048), rawWoodM);
    sh.position.set(-2.8 + (i % 6) * 1.12, 0.008, -1.2 + Math.floor(i / 6) * 0.85);
    sh.rotation.y = i * 0.85; group.add(sh);
  }

  // ---------------- BACK/RIGHT SIDE: PINK/PURPLE/WHITE FOAM SHEETS + SIDE SOFAS ----------------
  const foamStack = new THREE.Group(); foamStack.position.set(4.65, 0, -2.0);
  const foamCols = [foamPinkM, foamPurpM, foamWhiteM, foamPinkM, foamPurpM];
  for (let i = 0; i < 5; i++) {
    const fm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.85), foamCols[i]);
    fm.position.set(0, 0.08 + i * 0.17, 0); foamStack.add(fm);
  }
  group.add(shadowAll(foamStack));

  const mintSofa = makeSignatureSofa(2, teakM, darkRecessM, mintSofaM, tealPilM, false, true);
  mintSofa.group.position.set(4.55, 0, 0.65); mintSofa.group.rotation.y = -Math.PI / 2;
  group.add(mintSofa.group);
  const brownSofa = makeSignatureSofa(2, teakM, darkRecessM, brownSofaM, creamCushM, false, true);
  brownSofa.group.position.set(4.55, 0, 2.45); brownSofa.group.rotation.y = -Math.PI / 2;
  group.add(brownSofa.group);

  // ---------------- HERO SOFA ZONE (z = -2.35 so front action lane z = +0.4..+1.2 never overlaps!) ----------------
  const bareSofa = makeBareSofaSkeleton(rawWoodM);
  bareSofa.position.set(0.75, 0, -2.30);
  group.add(bareSofa);

  const heroWrap = makeSignatureSofa(3, teakM, darkRecessM, creamCushM, tealPilM, false, true);
  heroWrap.group.position.set(0.75, 0, -2.30);
  heroWrap.group.visible = false;
  group.add(heroWrap.group);

  // ---------------- YELLOW-GREEN TOTO E-RICKSHAW + BARE SOFA FRAME + ROPE ----------------
  const totoGroup = new THREE.Group(); totoGroup.position.set(2.65, 0, -6.2);
  const totoGreenM = lam("d9_totoG", () => ({ color: "#2f9e44" }));
  const totoYelM = lam("d9_totoY", () => ({ color: "#f5c518" }));
  const tireM = lam("d9_tire", () => ({ color: "#22242a" }));
  const tBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72, 2.2), totoGreenM); tBody.position.set(0, 0.62, 0);
  const tRoof = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.08, 2.15), totoYelM); tRoof.position.set(0, 1.85, 0);
  const tWind = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.65, 0.06), totoYelM); tWind.position.set(0, 1.25, -1.05);
  totoGroup.add(tBody, tRoof, tWind);
  for (const [px, pz] of [[-0.6, -1.0], [0.6, -1.0], [-0.6, 1.0], [0.6, 1.0]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 8), steelM);
    post.position.set(px, 1.38, pz); totoGroup.add(post);
  }
  const totoWheels: THREE.Group[] = [];
  for (const [wx, wz] of [[0, -1.05], [-0.7, 0.8], [0.7, 0.8]] as const) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.28, wz);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14), tireM);
    wh.rotation.z = Math.PI / 2;
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.04), steelM);
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.44), steelM);
    wg.add(wh, sp1, sp2); totoWheels.push(wg); totoGroup.add(wg);
  }
  const totoFrame = makeBareSofaSkeleton(rawWoodM);
  totoFrame.scale.setScalar(0.68);
  totoFrame.position.set(0, 1.05, 0.35);
  // Yellow/brown rope tying frame onto Toto
  const ropeM = lam("d9_rope", () => ({ color: "#e6b84c" }));
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.04, 0.04), ropeM); r1.position.set(0, 1.36, 0.35);
  totoGroup.add(totoFrame, r1);
  totoGroup.visible = false;
  group.add(shadowAll(totoGroup));

  // ---------------- MINI PICKUP TRUCK (CHHOTA HATHI) AT GATE ----------------
  const pickupTruck = makePickupTruck(teakM, darkRecessM, creamCushM, tealPilM, steelM);
  pickupTruck.group.position.set(2.85, 0, -6.15);
  pickupTruck.group.visible = false;
  group.add(pickupTruck.group);

  // Working Wall Clock mounted on back wall above cabin
  const { clockGroup, clockHour, clockMin } = makeClock(teakM, brassM);
  clockGroup.position.set(0.35, 3.05, -4.22); group.add(clockGroup);

  // Floating 3D Vibrating Phone Pop-Up (Cut 1: MAA CALLING - KHANA)
  const phonePop = new THREE.Group(); phonePop.position.set(-0.28, 1.50, 0.55); phonePop.rotation.y = 0.20;
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.34, 0.06), steelM);
  const phoneScreenMat = unlit(maaCallPhoneTex(false));
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.22), phoneScreenMat);
  phoneScreen.position.z = 0.035; phoneScreen.layers.set(NOINK);
  phonePop.add(phoneBody, phoneScreen); phonePop.visible = false;
  group.add(shadowAll(phonePop));

  // Indoor sunbeams + ultra-tiny golden dust motes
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

  // ---------------- MONSOON RAIN STREAKS, TIRPAL DRIPS & PUDDLE RINGS (Cut 5 & Cut 6) ----------------
  const rainGroup = new THREE.Group();
  const rainMat = new THREE.MeshBasicMaterial({ color: "#CFE8FF", transparent: true, opacity: 0.72, side: THREE.DoubleSide, depthWrite: false });
  const rainDrops: THREE.Mesh[] = [];
  for (let i = 0; i < 64; i++) {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(0.022, 0.52), rainMat);
    r.position.set(0.4 + (i % 16) * 0.34, 0.5 + Math.floor(i / 16) * 1.15, -5.0 - (i % 5) * 0.65);
    r.rotation.z = -0.20; r.layers.set(NOINK);
    rainGroup.add(r); rainDrops.push(r);
  }
  const tirpalDrips: THREE.Mesh[] = [];
  for (let i = 0; i < 10; i++) {
    const dr = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 6), rainMat);
    dr.position.set(1.0 + i * 0.38, 2.8, -5.58);
    dr.layers.set(NOINK);
    rainGroup.add(dr); tirpalDrips.push(dr);
  }
  const puddleRings: THREE.Mesh[] = [];
  for (let i = 0; i < 6; i++) {
    const ringMat = new THREE.MeshBasicMaterial({ color: "#CFE8FF", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.21, 18), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(1.2 + (i % 3) * 1.35, 0.015, -6.2 - Math.floor(i / 3) * 1.2);
    ring.layers.set(NOINK);
    rainGroup.add(ring); puddleRings.push(ring);
  }
  rainGroup.visible = false;
  group.add(rainGroup);

  return {
    group, clockHour, clockMin, cabinDoor,
    totoGroup, totoWheels, pickupTruck,
    bareSofa, heroSofa: heroWrap.group, heroCushions: heroWrap.cushionGroup,
    phonePop, phoneScreenMat, sunbeams, dustPoints,
    rainGroup, rainDrops, puddleRings, tirpalDrips,
  };
}
