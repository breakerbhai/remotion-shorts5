// Day 10 Procedural 3D Sets & Props:
// 1. Night Home Room (bed, starry window, nightstand, vibrating phone "MANAGER CALLING")
// 2. Real Furniture Workshop (Day 9 blueprint + 3 chair cushions + 10x 18x18" cushion stack + wall clock)
// 3. Berhampore Night Street + Shahi Hotel (glowing streetlamps, signboard, scooter, glowing hotel & dinner plates)
// 4. Morning Workshop Gate (Toto with detached flat tyre on ground) + Afternoon Pickup Truck with 38 cushions cargo stack
import * as THREE from "three";
import { twoTone } from "../day9/shade";
import { NOINK } from "../day9/ink";
import {
  corrugatedTinHD, corrugatedTinBump,
  zigzagPaverHD, zigzagPaverBump,
  woodHD, woodBump,
  fabricHD, fabricBump,
  roadHD, grassHD,
  clockDialTex, fabricCatalogueWallTex, glueTinTex, meterBoardTex, rep,
  managerCallPhoneTex, nightWindowTex, berhamporeSignTex, hotelSignTex, plateFoodTex, cushion18Tex,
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

function makeSignatureSofa(
  seats: 2 | 3,
  teakM: THREE.Material,
  darkRecessM: THREE.Material,
  cushionM: THREE.Material,
) {
  const g = new THREE.Group();
  const seatW = seats === 3 ? 1.86 : 1.32;
  const depth = 0.78;
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(seatW, 0.24, depth), teakM);
  baseBox.position.set(0, 0.24, 0); g.add(baseBox);

  const panelW = (seatW - 0.14 - (seats - 1) * 0.08) / seats;
  for (let i = 0; i < seats; i++) {
    const px = -seatW / 2 + 0.07 + panelW / 2 + i * (panelW + 0.08);
    const rec = new THREE.Mesh(new THREE.BoxGeometry(panelW, 0.14, 0.03), darkRecessM);
    rec.position.set(px, 0.24, depth / 2 + 0.004); g.add(rec);
  }
  for (const [lx, lz] of [
    [-seatW / 2 + 0.06, -depth / 2 + 0.06], [seatW / 2 - 0.06, -depth / 2 + 0.06],
    [-seatW / 2 + 0.06, depth / 2 - 0.06], [seatW / 2 - 0.06, depth / 2 - 0.06],
  ] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.14, 0.07), teakM);
    leg.position.set(lx, 0.07, lz); g.add(leg);
  }
  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(seatW + 0.12, 0.62, 0.08), teakM);
  backFrame.position.set(0, 0.62, -depth / 2 + 0.04); g.add(backFrame);

  for (const side of [-1, 1]) {
    const ax = side * (seatW / 2 + 0.05);
    const armTop = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, depth + 0.04, 12), teakM);
    armTop.rotation.x = Math.PI / 2; armTop.position.set(ax, 0.60, 0.01);
    const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.08), teakM);
    frontPost.position.set(ax, 0.39, depth / 2 - 0.07); frontPost.rotation.x = -0.18;
    const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.44, 0.08), teakM);
    backPost.position.set(ax, 0.40, -depth / 2 + 0.07);
    g.add(armTop, frontPost, backPost);
  }
  const cw = (seatW - 0.08) / seats;
  for (let i = 0; i < seats; i++) {
    const cx = -seatW / 2 + 0.04 + cw / 2 + i * cw;
    const sc = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.03, 0.15, depth - 0.12), cushionM);
    sc.position.set(cx, 0.42, 0.02);
    const bc = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.03, 0.46, 0.15), cushionM);
    bc.position.set(cx, 0.68, -depth / 2 + 0.15); bc.rotation.x = -0.1;
    g.add(sc, bc);
  }
  return shadowAll(g) as THREE.Group;
}

/** Beat 2 & 3: 3 Chair Cushions Workbench (ply bases -> foam layers -> 3 finished chair cushions) */
export type ChairCushionSet = {
  group: THREE.Group;
  plyBases: THREE.Mesh[];
  foamLayers: THREE.Mesh[];
  finishedCovers: THREE.Mesh[];
};

function makeThreeChairCushions(
  rawWoodM: THREE.Material,
  teakM: THREE.Material,
  foamPinkM: THREE.Material,
  tealCushM: THREE.Material,
): ChairCushionSet {
  const g = new THREE.Group();
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.09, 0.92), teakM);
  bench.position.set(0, 0.72, 0); g.add(bench);
  for (const [lx, lz] of [[-1.08, -0.36], [1.08, -0.36], [-1.08, 0.36], [1.08, 0.36]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.72, 0.08), teakM);
    leg.position.set(lx, 0.36, lz); g.add(leg);
  }

  const plyBases: THREE.Mesh[] = [];
  const foamLayers: THREE.Mesh[] = [];
  const finishedCovers: THREE.Mesh[] = [];

  for (let i = 0; i < 3; i++) {
    const x = -0.74 + i * 0.74;
    const ply = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.04, 0.56), rawWoodM);
    ply.position.set(x, 0.79, 0);
    const foam = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.10, 0.54), foamPinkM);
    foam.position.set(x, 0.86, 0);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.15, 0.58), tealCushM);
    cover.position.set(x, 0.85, 0);
    plyBases.push(ply); foamLayers.push(foam); finishedCovers.push(cover);
    g.add(ply, foam, cover);
  }
  return { group: shadowAll(g) as THREE.Group, plyBases, foamLayers, finishedCovers };
}

/** Beat 6: Stack of 10 x 18x18 inch cushions + size label */
function makeTenCushionStack(
  teakM: THREE.Material,
  creamM: THREE.Material,
  mintM: THREE.Material,
  tealM: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const bench = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.95), teakM);
  bench.position.set(0, 0.66, 0); g.add(bench);
  for (const [lx, lz] of [[-0.68, -0.38], [0.68, -0.38], [-0.68, 0.38], [0.68, 0.38]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.66, 0.07), teakM);
    leg.position.set(lx, 0.33, lz); g.add(leg);
  }
  const cols = [creamM, mintM, tealM];
  for (let i = 0; i < 10; i++) {
    const col = i < 5 ? -0.32 : 0.32;
    const row = i % 5;
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.14, 0.52), cols[i % cols.length]);
    c.position.set(col, 0.77 + row * 0.145, 0);
    c.rotation.y = ((i % 3) - 1) * 0.06;
    g.add(c);
  }
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), unlit(cushion18Tex()));
  tag.position.set(0, 1.56, 0.28); tag.layers.set(NOINK);
  g.add(tag);
  return shadowAll(g) as THREE.Group;
}

/** Beat 7: Mini Pickup Truck with 38 cushions cargo stack */
export type PickupTruckHandles = {
  group: THREE.Group;
  wheels: THREE.Group[];
  headlightGlows: THREE.Mesh[];
  cargoCushions: THREE.Mesh[];
  exhaustPuffs: THREE.Mesh[];
};

function makePickupTruck(
  creamM: THREE.Material, mintM: THREE.Material, tealM: THREE.Material, steelM: THREE.Material,
): PickupTruckHandles {
  const g = new THREE.Group();
  const cabM = lam("d10_cabWhite", () => ({ color: "#e9edf2" }));
  const bedBlueM = lam("d10_bedBlue", () => ({ color: "#2b5c8f" }));
  const glassM = new THREE.MeshBasicMaterial({ color: "#4e6d88" });
  const tireM = lam("d10_pkTire", () => ({ color: "#22242a" }));
  const rimM = lam("d10_pkRim", () => ({ color: "#c2c9d2" }));

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.32, 1.56), cabM); cab.position.set(-1.15, 1.02, 0);
  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.56, 1.34), glassM);
  windshield.position.set(-1.73, 1.28, 0); windshield.layers.set(NOINK);
  const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 1.60), steelM);
  bumper.position.set(-1.74, 0.44, 0);
  g.add(cab, windshield, bumper);

  const headlightGlows: THREE.Mesh[] = [];
  for (const lz of [-0.54, 0.54]) {
    const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 12), new THREE.MeshBasicMaterial({ color: "#ffbe3b" }));
    hl.rotation.z = Math.PI / 2; hl.position.set(-1.74, 0.68, lz); hl.layers.set(NOINK);
    g.add(hl); headlightGlows.push(hl);
  }

  const bedFloor = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.16, 1.62), bedBlueM); bedFloor.position.set(0.62, 0.72, 0);
  const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.44, 0.08), bedBlueM); sideRailL.position.set(0.62, 1.02, -0.77);
  const sideRailR = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.44, 0.08), bedBlueM); sideRailR.position.set(0.62, 1.02, 0.77);
  const tailGate = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 1.62), bedBlueM); tailGate.position.set(1.75, 1.02, 0);
  g.add(bedFloor, sideRailL, sideRailR, tailGate);

  const exPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.45, 8), steelM);
  exPipe.rotation.z = Math.PI / 2; exPipe.position.set(1.66, 0.36, -0.58); g.add(exPipe);
  const exhaustPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const pf = new THREE.Mesh(
      new THREE.SphereGeometry(0.11 + i * 0.04, 10, 10),
      new THREE.MeshBasicMaterial({ color: "#CCCCCC", transparent: true, opacity: 0.25, depthWrite: false }),
    );
    pf.position.set(1.96 + i * 0.26, 0.38 + i * 0.11, -0.58); pf.layers.set(NOINK);
    g.add(pf); exhaustPuffs.push(pf);
  }

  const wheels: THREE.Group[] = [];
  for (const [wx, wz] of [[-1.18, -0.78], [-1.18, 0.78], [1.05, -0.78], [1.05, 0.78]] as const) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.32, wz);
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.18, 16), tireM); tire.rotation.x = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.20, 10), rimM); hub.rotation.x = Math.PI / 2;
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.21), steelM);
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 0.21), steelM);
    wg.add(tire, hub, sp1, sp2); wheels.push(wg); g.add(wg);
  }

  // 38 Cushions stacked neatly inside truck bed (4 cols x 2 rows x 5 layers -> 38 items)
  const cargoCushions: THREE.Mesh[] = [];
  const mats38 = [creamM, mintM, tealM];
  for (let i = 0; i < 38; i++) {
    const col = i % 4;
    const row = Math.floor(i / 4) % 2;
    const layer = Math.floor(i / 8);
    const cm = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.56), mats38[i % mats38.length]);
    cm.position.set(-0.22 + col * 0.50, 0.88 + layer * 0.155, -0.34 + row * 0.68);
    cm.rotation.y = ((i % 3) - 1) * 0.04;
    cm.visible = false;
    cargoCushions.push(cm);
    g.add(cm);
  }

  return { group: shadowAll(g) as THREE.Group, wheels, headlightGlows, cargoCushions, exhaustPuffs };
}

/** Beat 4: Berhampore Night Street + Scooter + Shahi Hotel + Food Plates */
export type NightStreetHandles = {
  group: THREE.Group;
  scooterGroup: THREE.Group;
  scooterWheels: THREE.Group[];
  hotelSignMat: THREE.MeshBasicMaterial;
};

function makeNightStreet(
  teakM: THREE.Material,
  steelM: THREE.Material,
  rawWoodM: THREE.Material,
): NightStreetHandles {
  const g = new THREE.Group();
  const roadM = lam("d10_nRoad", () => ({ map: rep(roadHD(true), 10, 1) }));
  const sidewalkM = lam("d10_sidewalk", () => ({ color: "#686e7a" }));
  const hotelWallM = lam("d10_hotWall", () => ({ color: "#e6b87d" }));
  const hotelTrimM = lam("d10_hotTrim", () => ({ color: "#9c362e" }));
  const clothM = lam("d10_tblCloth", () => ({ color: "#f8f9fa" }));

  // Long night street + sidewalk
  const road = new THREE.Mesh(new THREE.PlaneGeometry(54, 7.6), roadM);
  road.rotation.x = -Math.PI / 2; road.position.set(0, -0.02, 0.8); road.receiveShadow = true; g.add(road);
  const walk = new THREE.Mesh(new THREE.BoxGeometry(54, 0.18, 5.2), sidewalkM);
  walk.position.set(0, 0.07, -4.2); walk.receiveShadow = true; g.add(walk);

  // Berhampore Town Signpost (left side of street ride)
  const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 10), steelM);
  postL.position.set(-4.8, 1.45, -2.1);
  const bSign = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.82, 0.10), unlit(berhamporeSignTex()));
  bSign.position.set(-4.8, 2.75, -2.1); bSign.layers.set(NOINK);
  g.add(postL, bSign);

  // Glowing Streetlamps along the night road
  for (const lx of [-8.0, -3.5, 1.0, 5.5, 10.0]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 10), steelM);
    pole.position.set(lx, 2.1, -2.2);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.85), steelM);
    arm.position.set(lx, 4.15, -1.8);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 12), new THREE.MeshBasicMaterial({ color: "#ffe066" }));
    lamp.position.set(lx, 4.02, -1.42); lamp.layers.set(NOINK);
    g.add(pole, arm, lamp);
  }

  // Shahi Hotel Building + Outdoor Dining Table (centered around x = 4.2, z = -3.4)
  const hotel = new THREE.Group(); hotel.position.set(4.5, 0.16, -4.6);
  const hBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.8, 2.4), hotelWallM); hBody.position.set(0, 1.9, 0);
  const hAwning = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 1.5), hotelTrimM);
  hAwning.position.set(0, 2.55, 1.65); hAwning.rotation.x = 0.22;
  const hWindow = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 1.5), new THREE.MeshBasicMaterial({ color: "#ffd8a8" }));
  hWindow.position.set(0, 1.25, 1.22); hWindow.layers.set(NOINK);
  const hotelSignMat = unlit(hotelSignTex(true));
  const hSign = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.15, 0.14), hotelSignMat);
  hSign.position.set(0, 3.35, 1.28); hSign.layers.set(NOINK);
  hotel.add(hBody, hAwning, hWindow, hSign);

  // Warm bulb string under awning
  for (let i = -2; i <= 2; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), new THREE.MeshBasicMaterial({ color: "#ffec99" }));
    b.position.set(i * 1.05, 2.38, 2.05); b.layers.set(NOINK); hotel.add(b);
  }
  g.add(hotel);

  // Dining table & two plates of food outside Shahi Hotel
  const tbl = new THREE.Group(); tbl.position.set(4.5, 0.16, -1.55);
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.92), clothM); tTop.position.set(0, 0.78, 0);
  const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.76, 12), teakM); tLeg.position.set(0, 0.38, 0);
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 0.06, 14), steelM); tBase.position.set(0, 0.03, 0);
  const plateMat = new THREE.MeshBasicMaterial({ map: plateFoodTex(), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide });
  for (const px of [-0.42, 0.42]) {
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.46), plateMat);
    pl.rotation.x = -Math.PI / 2; pl.position.set(px, 0.835, 0.05); pl.layers.set(NOINK);
    tbl.add(pl);
  }
  for (const cx of [-0.95, 0.95]) {
    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.42), rawWoodM);
    chairSeat.position.set(cx, 0.48, 0);
    const chairLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.06), steelM);
    chairLeg.position.set(cx, 0.24, 0);
    tbl.add(chairSeat, chairLeg);
  }
  tbl.add(tTop, tLeg, tBase);
  g.add(tbl);

  // Procedural Scooter for Berhampore night ride
  const scooterGroup = new THREE.Group();
  const scootBlueM = lam("d10_scoot", () => ({ color: "#1c7ed6" }));
  const tireM = lam("d10_scTire", () => ({ color: "#22242a" }));
  const scBody = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.44, 0.56), scootBlueM); scBody.position.set(0, 0.52, 0);
  const scFront = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.92, 0.48), scootBlueM); scFront.position.set(0.62, 0.82, 0); scFront.rotation.z = -0.20;
  const scSeat = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.16, 0.46), lam("d10_scSeat", () => ({ color: "#212529" })));
  scSeat.position.set(-0.22, 0.80, 0);
  const scLight = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: "#fff3bf" }));
  scLight.position.set(0.80, 1.04, 0); scLight.layers.set(NOINK);
  scooterGroup.add(scBody, scFront, scSeat, scLight);
  const scooterWheels: THREE.Group[] = [];
  for (const wx of [-0.52, 0.58]) {
    const wg = new THREE.Group(); wg.position.set(wx, 0.24, 0);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.14, 14), tireM); wh.rotation.x = Math.PI / 2;
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.04, 0.16), steelM);
    wg.add(wh, sp); scooterWheels.push(wg); scooterGroup.add(wg);
  }
  g.add(scooterGroup);

  g.visible = false;
  return { group: shadowAll(g) as THREE.Group, scooterGroup, scooterWheels, hotelSignMat };
}

/** Beat 1: Cozy Home Room at Night */
export type HomeRoomHandles = {
  group: THREE.Group;
  phonePop: THREE.Group;
  phoneScreenMat: THREE.MeshBasicMaterial;
};

function makeHomeRoom(teakM: THREE.Material, rawWoodM: THREE.Material, steelM: THREE.Material): HomeRoomHandles {
  const g = new THREE.Group();
  const wallM = lam("d10_homeWall", () => ({ color: "#d8c8b4" }));
  const floorM = lam("d10_homeFloor", () => ({ color: "#7c5b43" }));
  const sheetM = lam("d10_bedSheet", () => ({ color: "#5c7cfa" }));
  const pillowM = lam("d10_pillow", () => ({ color: "#f8f9fa" }));

  const floor = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.16, 7.5), floorM); floor.position.set(0, -0.08, 0);
  const backW = new THREE.Mesh(new THREE.BoxGeometry(9.0, 4.2, 0.18), wallM); backW.position.set(0, 2.1, -2.8);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.2, 7.5), wallM); leftW.position.set(-4.4, 2.1, 0);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.2, 7.5), wallM); rightW.position.set(4.4, 2.1, 0);
  g.add(floor, backW, leftW, rightW);

  // Starry night window on back wall
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.45), unlit(nightWindowTex()));
  win.position.set(-1.35, 2.25, -2.68); win.layers.set(NOINK); g.add(win);

  // Bed & pillow
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.34, 1.45), teakM); bedFrame.position.set(-1.45, 0.24, -1.65);
  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.16, 1.32), sheetM); mattress.position.set(-1.45, 0.46, -1.65);
  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 0.42), pillowM); pillow.position.set(-2.08, 0.59, -1.65);
  g.add(bedFrame, mattress, pillow);

  // Nightstand + glowing warm bedside lamp
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.68, 0.56), rawWoodM); stand.position.set(0.35, 0.34, -2.05);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.24, 10), steelM); lampBase.position.set(0.35, 0.80, -2.05);
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.26, 14), new THREE.MeshBasicMaterial({ color: "#ffe082" }));
  lampShade.position.set(0.35, 1.02, -2.05); lampShade.layers.set(NOINK);
  g.add(stand, lampBase, lampShade);

  // Floating 3D Vibrating Phone Pop-Up ("MANAGER CALLING")
  const phonePop = new THREE.Group(); phonePop.position.set(-0.38, 1.48, 0.52); phonePop.rotation.y = 0.18;
  const phoneBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.34, 0.06), steelM);
  const phoneScreenMat = unlit(managerCallPhoneTex(false));
  const phoneScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.22), phoneScreenMat);
  phoneScreen.position.z = 0.035; phoneScreen.layers.set(NOINK);
  phonePop.add(phoneBody, phoneScreen);
  g.add(phonePop);

  g.visible = false;
  return { group: shadowAll(g) as THREE.Group, phonePop, phoneScreenMat };
}

export type Day10WorldHandles = {
  home: HomeRoomHandles;
  workshopGroup: THREE.Group;
  street: NightStreetHandles;
  clockHour: THREE.Object3D;
  clockMin: THREE.Object3D;
  cabinDoor: THREE.Group;
  totoGroup: THREE.Group;
  totoWheels: THREE.Group[];
  flatTyre: THREE.Mesh;
  pickupTruck: PickupTruckHandles;
  chairCushions: ChairCushionSet;
  tenStack: THREE.Group;
  sunbeams: THREE.Group;
  dustPoints: THREE.Points;
};

export function buildDay10World(): Day10WorldHandles {
  const paverFloorM = lam("d10_paver", () => ({ map: rep(zigzagPaverHD(), 5, 5), bumpMap: rep(zigzagPaverBump(), 5, 5), bumpScale: 0.04 }));
  const tinWallM = lam("d10_tin", () => ({ map: rep(corrugatedTinHD(), 4, 2), bumpMap: rep(corrugatedTinBump(), 4, 2), bumpScale: 0.05 }));
  const cabinBlueM = lam("d10_cabBlue", () => ({ color: "#4F7D96" }));
  const cabinPinkM = lam("d10_cabPink", () => ({ color: "#D9A7C7" }));
  const cabinGreyM = lam("d10_cabGrey", () => ({ color: "#8c929a" }));
  const teakM = lam("d10_teak", () => ({ map: woodHD("d10_tk", "#5C3419"), bumpMap: woodBump(), bumpScale: 0.045 }));
  const darkRecessM = lam("d10_teakDark", () => ({ map: woodHD("d10_tkd", "#3c1f0d"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const rawWoodM = lam("d10_rawWood", () => ({ map: woodHD("d10_rw", "#C48B5A"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const creamCushM = lam("d10_cream", () => ({ map: fabricHD("d10_cr", "#E6E4DC"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const tealPilM = lam("d10_tealP", () => ({ map: fabricHD("d10_tp", "#558B86"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const mintSofaM = lam("d10_mint", () => ({ map: fabricHD("d10_mn", "#88C9B9"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const brownSofaM = lam("d10_brn", () => ({ map: fabricHD("d10_br", "#6e472c"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const steelM = twoTone(new THREE.MeshPhongMaterial({ color: "#4a515c", specular: "#b0b8c4", shininess: 55 }), 0.15);
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d4a246", specular: "#ffe29a", shininess: 65 }), 0.15);
  const foamPinkM = lam("d10_fp", () => ({ color: "#F28B9C" }));
  const foamPurpM = lam("d10_fpu", () => ({ color: "#7B7CE0" }));
  const foamWhiteM = lam("d10_fw", () => ({ color: "#f3f1eb" }));
  const tarpBlueM = lam("d10_tarp", () => ({ color: "#286bb8" }));
  const grassM = lam("d10_gr", () => ({ map: rep(grassHD(), 16, 16) }));
  const roadM = lam("d10_rd", () => ({ map: rep(roadHD(false), 6, 1) }));

  // 1. Night Home Room
  const home = makeHomeRoom(teakM, rawWoodM, steelM);

  // 2. Berhampore Night Street + Shahi Hotel
  const street = makeNightStreet(teakM, steelM, rawWoodM);

  // 3. Real Workshop Set
  const workshopGroup = new THREE.Group();
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 140), grassM);
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.04; grass.receiveShadow = true; workshopGroup.add(grass);
  const driveRoad = new THREE.Mesh(new THREE.PlaneGeometry(46, 6.4), roadM);
  driveRoad.rotation.x = -Math.PI / 2; driveRoad.position.set(2, -0.02, -7.8); driveRoad.receiveShadow = true; workshopGroup.add(driveRoad);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 10.6), paverFloorM);
  floor.position.set(0.2, -0.08, 0.6); floor.receiveShadow = true; workshopGroup.add(floor);

  const addTin = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material = tinWallM) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); workshopGroup.add(shadowAll(m));
  };
  addTin(7.2, 4.6, 0.22, -2.2, 2.3, -4.4);
  addTin(1.6, 4.6, 0.22, 5.4, 2.3, -4.4);
  addTin(3.8, 1.4, 0.22, 2.7, 3.9, -4.4);
  addTin(0.22, 4.6, 10.2, -5.7, 2.3, 0.6);
  addTin(0.22, 4.6, 10.2, 6.1, 2.3, 0.6);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.08, 1.4), tarpBlueM);
  canopy.position.set(2.7, 3.15, -4.95); canopy.rotation.x = 0.22; workshopGroup.add(shadowAll(canopy));
  const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.22, 4.5, 0.22), steelM);
  pillar.position.set(4.55, 2.25, -4.32); workshopGroup.add(shadowAll(pillar));
  const meterBox = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.52, 0.14), lam("d10_swb", () => ({ color: "#cfd6de" })));
  meterBox.position.set(4.55, 1.68, -4.16); workshopGroup.add(shadowAll(meterBox));
  const meterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.48), unlit(meterBoardTex()));
  meterFace.position.set(4.55, 1.68, -4.08); meterFace.layers.set(NOINK); workshopGroup.add(meterFace);

  for (const z of [-3.5, -1.3, 0.9, 3.1]) {
    addTin(11.8, 0.18, 0.18, 0.2, 4.45, z, steelM);
    const led = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.12), new THREE.MeshBasicMaterial({ color: "#fff8d6" }));
    led.position.set(0.0, 4.32, z); led.layers.set(NOINK); workshopGroup.add(led);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), new THREE.MeshBasicMaterial({ color: "#ffe8a3" }));
    bulb.position.set(2.2, 4.22, z); bulb.layers.set(NOINK); workshopGroup.add(bulb);
  }

  // Seth's Office Cabin
  const cabin = new THREE.Group(); cabin.position.set(-2.35, 0, -2.55);
  const cabBack = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.7, 0.12), cabinGreyM); cabBack.position.set(0, 1.35, -1.2);
  const catWall = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), unlit(fabricCatalogueWallTex()));
  catWall.position.set(-0.2, 1.65, -1.12); catWall.layers.set(NOINK);
  const cabLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 2.5), cabinBlueM); cabLeft.position.set(-1.55, 1.35, 0);
  const cabRight = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.7, 2.5), cabinBlueM); cabRight.position.set(1.55, 1.35, 0);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.14, 2.65), cabinBlueM); cabRoof.position.set(0, 2.72, 0);
  const cabFrontLow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.05, 0.12), cabinBlueM); cabFrontLow.position.set(-0.55, 0.525, 1.2);
  const cabFrontTop = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.65, 0.12), cabinBlueM); cabFrontTop.position.set(-0.55, 2.38, 1.2);
  const cabGlass = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 0.95), new THREE.MeshBasicMaterial({ color: "#bfe6ff", transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
  cabGlass.position.set(-0.55, 1.56, 1.21); cabGlass.layers.set(NOINK);
  const cabTopDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.52, 0.12), cabinBlueM); cabTopDoorHeader.position.set(1.02, 2.44, 1.2);

  for (const tx of [-1.58, 0.45, 1.58]) {
    const vTrim = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.72, 0.14), cabinPinkM);
    vTrim.position.set(tx, 1.36, 1.22); cabin.add(vTrim);
  }
  const hTrimTop = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.10, 0.16), cabinPinkM); hTrimTop.position.set(0, 2.68, 1.22);
  const hTrimWin = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.08, 0.15), cabinPinkM); hTrimWin.position.set(-0.55, 1.06, 1.22);
  cabin.add(cabBack, catWall, cabLeft, cabRight, cabRoof, cabFrontLow, cabFrontTop, cabGlass, cabTopDoorHeader, hTrimTop, hTrimWin);

  const cabinDoor = new THREE.Group(); cabinDoor.position.set(1.50, 0, 1.20);
  const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 2.16, 0.10), cabinBlueM); doorLeaf.position.set(-0.49, 1.08, 0);
  const doorTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.12), cabinPinkM); doorTrim.position.set(-0.49, 2.12, 0);
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.05, 0.14), steelM); latch.position.set(-0.88, 1.05, 0.03);
  cabinDoor.add(doorLeaf, doorTrim, latch); cabin.add(cabinDoor);

  const almTeal = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.85, 0.42), lam("d10_alm", () => ({ color: "#2d7d82" }))); almTeal.position.set(-1.12, 0.92, -0.82);
  const almWhite = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.05, 0.04), lam("d10_almw", () => ({ color: "#f1f3f5" }))); almWhite.position.set(-1.12, 1.25, -0.60);
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.62), lam("d10_dsk", () => ({ color: "#1c242b" }))); deskTop.position.set(0.05, 0.76, 0.15);
  const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.56), teakM); deskLegL.position.set(-0.48, 0.375, 0.15);
  const deskLegR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.75, 0.56), teakM); deskLegR.position.set(0.58, 0.375, 0.15);
  cabin.add(almTeal, almWhite, deskTop, deskLegL, deskLegR);
  workshopGroup.add(shadowAll(cabin));

  // Silai machine table + glue tins + wood shavings
  const silaiGroup = new THREE.Group(); silaiGroup.position.set(-4.35, 0, 0.65);
  const sTable = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.68), teakM); sTable.position.set(0, 0.76, 0);
  for (const [lx, lz] of [[-0.5, -0.28], [0.5, -0.28], [-0.5, 0.28], [0.5, 0.28]] as const) {
    const lg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.06), steelM); lg.position.set(lx, 0.38, lz); silaiGroup.add(lg);
  }
  const sewHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.18), lam("d10_sew", () => ({ color: "#212529" }))); sewHead.position.set(-0.08, 0.92, 0);
  for (const [sx, sz, col] of [[0.32, -0.14, "#e03131"], [0.42, 0.02, "#228be6"], [0.34, 0.16, "#ffd43b"]] as const) {
    const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.12, 10), lam("d10_sp_" + col, () => ({ color: col })));
    spool.position.set(sx, 0.86, sz); silaiGroup.add(spool);
  }
  const stool = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.46, 0.38), rawWoodM); stool.position.set(0.15, 0.23, 0.68);
  silaiGroup.add(sTable, sewHead, stool); workshopGroup.add(shadowAll(silaiGroup));

  for (const [gx, gz, label, bg, acc] of [
    [-3.55, 1.35, "FEVICOL", "#2b5c9e", "#e03131"],
    [-3.20, 1.52, "DENDRITE", "#e6a825", "#c92a2a"],
    [3.55, 1.15, "FEVICOL", "#2b5c9e", "#e03131"],
  ] as const) {
    const tin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.30, 14), unlit(glueTinTex(label, bg, acc)));
    tin.position.set(gx, 0.15, gz); workshopGroup.add(shadowAll(tin));
  }
  for (let i = 0; i < 24; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.015, 0.048), rawWoodM);
    sh.position.set(-2.8 + (i % 6) * 1.12, 0.008, -1.2 + Math.floor(i / 6) * 0.85);
    sh.rotation.y = i * 0.85; workshopGroup.add(sh);
  }

  // Foam stack + side sofas
  const foamStack = new THREE.Group(); foamStack.position.set(4.65, 0, -2.0);
  const foamCols = [foamPinkM, foamPurpM, foamWhiteM, foamPinkM, foamPurpM];
  for (let i = 0; i < 5; i++) {
    const fm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 1.85), foamCols[i]);
    fm.position.set(0, 0.08 + i * 0.17, 0); foamStack.add(fm);
  }
  workshopGroup.add(shadowAll(foamStack));

  const mintSofa = makeSignatureSofa(2, teakM, darkRecessM, mintSofaM);
  mintSofa.position.set(4.55, 0, 0.65); mintSofa.rotation.y = -Math.PI / 2; workshopGroup.add(mintSofa);
  const brownSofa = makeSignatureSofa(2, teakM, darkRecessM, brownSofaM);
  brownSofa.position.set(4.55, 0, 2.45); brownSofa.rotation.y = -Math.PI / 2; workshopGroup.add(brownSofa);

  // Beat 2 & 3: 3 Chair Cushions Workbench
  const chairCushions = makeThreeChairCushions(rawWoodM, teakM, foamPinkM, tealPilM);
  chairCushions.group.position.set(0.65, 0, -1.85);
  chairCushions.group.visible = false;
  workshopGroup.add(chairCushions.group);

  // Beat 6: 10 x 18x18" Cushion Stack
  const tenStack = makeTenCushionStack(teakM, creamCushM, mintSofaM, tealPilM);
  tenStack.position.set(0.55, 0, -1.55);
  tenStack.visible = false;
  workshopGroup.add(tenStack);

  // Beat 5: Toto E-Rickshaw outside gate + detached flat tyre on ground
  const totoGroup = new THREE.Group(); totoGroup.position.set(2.55, 0, -6.25);
  const totoGreenM = lam("d10_totoG", () => ({ color: "#2f9e44" }));
  const totoYelM = lam("d10_totoY", () => ({ color: "#f5c518" }));
  const tireM = lam("d10_tire", () => ({ color: "#22242a" }));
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
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 14), tireM); wh.rotation.z = Math.PI / 2;
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.04), steelM);
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.44), steelM);
    wg.add(wh, sp1, sp2); totoWheels.push(wg); totoGroup.add(wg);
  }
  totoGroup.visible = false;
  workshopGroup.add(shadowAll(totoGroup));

  const flatTyre = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.09, 12, 20), tireM);
  flatTyre.rotation.x = Math.PI / 2;
  flatTyre.position.set(1.52, 0.09, -5.25);
  flatTyre.visible = false;
  workshopGroup.add(shadowAll(flatTyre));

  // Beat 7 & 8: Mini Pickup Truck with 38 cushions cargo
  const pickupTruck = makePickupTruck(creamCushM, mintSofaM, tealPilM, steelM);
  pickupTruck.group.position.set(2.85, 0, -6.15);
  pickupTruck.group.visible = false;
  workshopGroup.add(pickupTruck.group);

  // Wall Clock
  const { clockGroup, clockHour, clockMin } = makeClock(teakM, brassM);
  clockGroup.position.set(0.35, 3.05, -4.22); workshopGroup.add(clockGroup);

  // Sunbeams + dust motes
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
  workshopGroup.add(sunbeams);
  const dustPoints = makeTinySunbeamDust(); workshopGroup.add(dustPoints);

  return {
    home, workshopGroup, street,
    clockHour, clockMin, cabinDoor,
    totoGroup, totoWheels, flatTyre,
    pickupTruck, chairCushions, tenStack,
    sunbeams, dustPoints,
  };
}
