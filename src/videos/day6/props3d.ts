// 3D diorama builders for Day 6: Workshop, Street + E-Rickshaw (Toto), 3D Comparison Scale,
// Wall Clock, Unfinished/Raw/Designer Sofas, JANIPUR signboard, and Workshop Props.
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import {
  workshopFloorHD, plasterWallHD, brickHD, woodHD, fabricHD, roadHD, grassHD, shutterHD,
  clockDialTex, janipurSignTex, scalePlaqueTex, rep,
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

export const unlit = (map: THREE.Texture, color = 0xffffff) => {
  const m = new THREE.MeshBasicMaterial({ map, color, side: THREE.DoubleSide });
  return m;
};

const shadowAll = (o: THREE.Object3D, cast = true) => {
  o.traverse((c) => {
    if ((c as THREE.Mesh).isMesh) {
      c.castShadow = cast;
      c.receiveShadow = true;
    }
  });
  return o;
};

export type WorkshopHandles = {
  group: THREE.Group;
  clockHour: THREE.Object3D;
  clockMin: THREE.Object3D;
  scaleGroup: THREE.Group;
  scaleBeam: THREE.Object3D;
  scaleLeftPan: THREE.Object3D;
  scaleRightPan: THREE.Object3D;
  unfinishedSofa: THREE.Group;
  unfinishedFoam: THREE.Object3D;
  unfinishedCover: THREE.Object3D;
  rawFrame: THREE.Group;
  designerSofa: THREE.Group;
  janipurSign: THREE.Group;
  parathaPlate: THREE.Group;
  packedBag: THREE.Group;
  workbench: THREE.Group;
  sunbeams: THREE.Group;
  dustPoints: THREE.Points;
  hangingBulb: THREE.Group;
  bulbLight: THREE.PointLight;
};

export function buildWorkshop(): WorkshopHandles {
  const group = new THREE.Group();

  const floorM = lam("wsFloor", () => ({ map: rep(workshopFloorHD(), 4, 4) }));
  const wallM = lam("wsWall", () => ({ map: rep(plasterWallHD(), 3, 1) }));
  const brickM = lam("wsBrick", () => ({ map: rep(brickHD(), 3, 2) }));
  const woodM = lam("wsWood", () => ({ map: woodHD("wsWood", "#a56938") }));
  const darkWoodM = lam("wsDarkWood", () => ({ map: woodHD("wsDarkWood", "#6f4424") }));
  const ironM = twoTone(new THREE.MeshPhongMaterial({ color: "#3d424d", specular: "#8a8a8a", shininess: 45 }), 0.15);
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d4a246", specular: "#ffe29a", shininess: 65 }), 0.15);
  const grassM = lam("grass", () => ({ map: rep(grassHD(), 16, 16) }));
  const foamM = lam("foam", () => ({ color: "#f3dc8a" }));
  const redFabM = lam("redFab", () => ({ map: fabricHD("terra", "#b85543") }));
  const tealFabM = lam("tealFab", () => ({ map: fabricHD("teal", "#266f73") }));
  const mustardFabM = lam("mustFab", () => ({ map: fabricHD("mustard", "#d69a32") }));
  const navyFabM = lam("navyFab", () => ({ map: fabricHD("navy", "#2a4468") }));

  // Exterior courtyard grass
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassM);
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true;
  group.add(grass);

  // Workshop slab floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, 9.6), floorM);
  floor.position.set(0.2, -0.08, 0.4); floor.receiveShadow = true;
  group.add(floor);

  // Back wall left + middle + header over doorway (doorway x = 2.1 .. 4.3)
  const addWall = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    group.add(shadowAll(m));
  };
  // Back wall segments around window (x=-3.9..-2.1, y=1.3..2.9) and open doorway (x=2.1..4.2, y=0..2.75)
  addWall(1.4, 4.4, 0.28, -4.6, 2.2, -4.1, wallM);          // far left back
  addWall(1.8, 1.3, 0.28, -3.0, 0.65, -4.1, wallM);         // below window
  addWall(1.8, 1.5, 0.28, -3.0, 3.65, -4.1, wallM);         // above window
  addWall(4.2, 4.4, 0.28, 0.0, 2.2, -4.1, wallM);           // center back wall (clock + shelf)
  addWall(2.1, 1.65, 0.28, 3.15, 3.575, -4.1, wallM);       // lintel above doorway
  addWall(1.6, 4.4, 0.28, 5.0, 2.2, -4.1, brickM);          // right brick pier
  // Doorframe trim
  addWall(0.14, 2.75, 0.34, 2.12, 1.375, -4.1, darkWoodM);
  addWall(0.14, 2.75, 0.34, 4.18, 1.375, -4.1, darkWoodM);
  addWall(2.22, 0.16, 0.36, 3.15, 2.78, -4.1, darkWoodM);
  // Left & Right side walls (open enough on front/right for cameras)
  addWall(0.28, 4.4, 9.2, -5.3, 2.2, 0.4, brickM);
  addWall(0.28, 4.4, 9.2, 5.8, 2.2, 0.4, wallM);
  // Window sill & frame
  addWall(1.9, 0.12, 0.36, -3.0, 1.3, -4.1, darkWoodM);
  addWall(0.08, 1.6, 0.12, -3.0, 2.1, -4.1, darkWoodM);
  // Timber ceiling beams
  for (const z of [-3.6, -1.6, 0.4, 2.4]) addWall(11.4, 0.22, 0.24, 0.2, 4.3, z, darkWoodM);

  // Exterior background buildings & trees visible through doorway & window
  const bgWall = lam("bgHouse", () => ({ color: "#d6a47a" }));
  const bgRoof = lam("bgRoof", () => ({ color: "#8e4a3d" }));
  const treeLeaf = lam("treeLeaf", () => ({ color: "#589c48" }));
  const trunkM = lam("trunk", () => ({ color: "#764d32" }));
  for (const [hx, hz, w, h, d] of [[6.5, -14, 5, 5.5, 4.5], [-4.5, -16, 6, 6.2, 5], [14, -18, 6, 7, 5]] as const) {
    const hb = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bgWall);
    hb.position.set(hx, h / 2, hz);
    const hr = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 2.2, 4), bgRoof);
    hr.rotation.y = Math.PI / 4; hr.position.set(hx, h + 1.1, hz);
    group.add(shadowAll(hb), shadowAll(hr));
  }
  for (const [tx, tz, sc] of [[2.8, -8.8, 1.1], [5.4, -7.2, 0.9], [-3.2, -9.2, 1.0]] as const) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16 * sc, 0.22 * sc, 1.8 * sc, 7), trunkM);
    tr.position.set(tx, 0.9 * sc, tz);
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.1 * sc, 1), treeLeaf);
    lf.position.set(tx, 2.4 * sc, tz);
    group.add(shadowAll(tr), shadowAll(lf));
  }

  // Workshop storage shelf on back wall (x = -1.35, z = -3.65) with colorful fabric rolls & foam
  const shelf = new THREE.Group();
  shelf.position.set(-1.35, 0, -3.65);
  for (const sx of [-0.8, 0.8]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.52), darkWoodM);
    post.position.set(sx, 1.15, 0); shelf.add(post);
  }
  for (const sy of [0.55, 1.35, 2.15]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.07, 0.56), woodM);
    plank.position.set(0, sy, 0); shelf.add(plank);
  }
  const rollMats = [redFabM, tealFabM, mustardFabM, navyFabM];
  for (let i = 0; i < 4; i++) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.72, 12), rollMats[i]);
    roll.rotation.z = Math.PI / 2; roll.position.set(-0.35 + (i % 2) * 0.72, 1.52 + Math.floor(i / 2) * 0.8, 0);
    shelf.add(roll);
  }
  const foamBlock = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.36, 0.44), foamM);
  foamBlock.position.set(-0.3, 0.78, 0); shelf.add(foamBlock);
  group.add(shadowAll(shelf));

  // Wall Clock at [0.15, 2.75, -3.93] (clear of top DAY 6 header)
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0.15, 2.75, -3.93);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24), darkWoodM);
  rim.rotation.x = Math.PI / 2;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.41, 24), unlit(clockDialTex()));
  dial.position.z = 0.045; dial.layers.set(NOINK);
  const clockHour = new THREE.Group(); clockHour.position.z = 0.06;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.21, 0.015), new THREE.MeshBasicMaterial({ color: "#1c1720" }));
  hBar.position.y = 0.09; hBar.layers.set(NOINK); clockHour.add(hBar);
  const clockMin = new THREE.Group(); clockMin.position.z = 0.068;
  const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.31, 0.015), new THREE.MeshBasicMaterial({ color: "#d93d32" }));
  mBar.position.y = 0.135; mBar.layers.set(NOINK); clockMin.add(mBar);
  const capPin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), brassM);
  capPin.position.z = 0.075; capPin.layers.set(NOINK);
  clockGroup.add(rim, dial, clockHour, clockMin, capPin);
  group.add(shadowAll(clockGroup));

  // Workbench (x = -0.2, z = 0.65)
  const workbench = new THREE.Group();
  workbench.position.set(-0.2, 0, 0.65);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.92), woodM);
  top.position.y = 0.76; workbench.add(top);
  for (const lx of [-0.76, 0.76]) for (const lz of [-0.36, 0.36]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.76, 0.09), darkWoodM);
    leg.position.set(lx, 0.38, lz); workbench.add(leg);
  }
  group.add(shadowAll(workbench));

  // Paratha steel thali plate on workbench (Scene 3c)
  const parathaPlate = new THREE.Group();
  parathaPlate.position.set(-0.2, 0.82, 0.68);
  const plateM = twoTone(new THREE.MeshPhongMaterial({ color: "#cfd6de", specular: "#ffffff", shininess: 80 }), 0.15);
  const paraM = lam("paratha", () => ({ color: "#d7933e" }));
  const plateMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.03, 20), plateM);
  parathaPlate.add(plateMesh);
  for (const [px, pz, ry] of [[-0.06, -0.02, 0.3], [0.06, 0.04, -0.5]] as const) {
    const p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.022, 3), paraM);
    p1.position.set(px, 0.025, pz); p1.rotation.y = ry;
    parathaPlate.add(p1);
  }
  group.add(shadowAll(parathaPlate));

  // 1) 3D Comparison Scale (Scene 1 Hook) at [-1.25, 0, 1.55]
  const scaleGroup = new THREE.Group();
  scaleGroup.position.set(-1.25, 0, 1.55);
  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.14, 18), darkWoodM);
  sBase.position.y = 0.07;
  const sPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 1.95, 14), brassM);
  sPillar.position.y = 1.04;
  const scaleBeam = new THREE.Group();
  scaleBeam.position.set(0, 1.98, 0);
  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.09, 0.09), brassM);
  const pivotCap = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 14), ironM);
  scaleBeam.add(beamBar, pivotCap);

  const makePan = (xOff: number, plaqueTex: THREE.Texture, weightCount: number, isHeavy: boolean) => {
    const pan = new THREE.Group();
    pan.position.set(xOff, 0, 0);
    for (const dx of [-0.28, 0.28]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.72, 6), ironM);
      rod.position.set(dx * 0.5, -0.36, 0); rod.rotation.z = dx * 0.38;
      pan.add(rod);
    }
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.08, 18), brassM);
    dish.position.y = -0.74; pan.add(dish);
    if (isHeavy) {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.42), lam("emiBlk", () => ({ color: "#d6453a" })));
      blk.position.y = -0.51; pan.add(blk);
    } else {
      for (let i = 0; i < weightCount; i++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.045, 14), brassM);
        coin.position.set((i % 2 - 0.5) * 0.22, -0.68 + Math.floor(i / 2) * 0.05, 0);
        pan.add(coin);
      }
    }
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.47), unlit(plaqueTex));
    plaque.position.set(0, -1.04, 0.15); plaque.layers.set(NOINK);
    pan.add(plaque);
    return pan;
  };

  const scaleLeftPan = makePan(-1.08, scalePlaqueTex("emiPlq", "EMI भार", "₹12,000", "#d93d32", "#ffffff"), 1, true);
  const scaleRightPan = makePan(1.08, scalePlaqueTex("pktPlq", "जेब में", "₹6,000", "#2f8a57", "#ffffff"), 4, false);
  scaleBeam.add(scaleLeftPan, scaleRightPan);
  scaleGroup.add(shadowAll(sBase), shadowAll(sPillar), shadowAll(scaleBeam));
  group.add(scaleGroup);

  // 2) Unfinished Sofa (Scene 2) at [-1.25, 0, -0.55]
  const unfinishedSofa = new THREE.Group();
  unfinishedSofa.position.set(-1.25, 0, -0.55);
  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.32, 0.92), woodM);
  frameBase.position.y = 0.32;
  const frameBack = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.65, 0.16), woodM);
  frameBack.position.set(0, 0.72, -0.38);
  unfinishedSofa.add(frameBase, frameBack);
  for (const ax of [-0.92, 0.92]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.92), woodM);
    arm.position.set(ax, 0.52, 0); unfinishedSofa.add(arm);
    for (const az of [-0.36, 0.36]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.03, 0.18, 8), darkWoodM);
      leg.position.set(ax * 0.95, 0.09, az); unfinishedSofa.add(leg);
    }
  }
  const unfinishedFoam = new THREE.Group();
  const fSeat = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.18, 0.74), foamM);
  fSeat.position.set(0, 0.56, 0.05);
  const fBack = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.42, 0.14), foamM);
  fBack.position.set(0, 0.82, -0.24);
  unfinishedFoam.add(fSeat, fBack);
  const unfinishedCover = new THREE.Group();
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.21, 0.76), redFabM);
  cSeat.position.set(0, 0.57, 0.05);
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.46, 0.18), redFabM);
  cBack.position.set(0, 0.83, -0.24);
  const cArmL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.94), redFabM); cArmL.position.set(-0.92, 0.54, 0);
  const cArmR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.56, 0.94), redFabM); cArmR.position.set(0.92, 0.54, 0);
  unfinishedCover.add(cSeat, cBack, cArmL, cArmR);
  unfinishedSofa.add(unfinishedFoam, unfinishedCover);
  group.add(shadowAll(unfinishedSofa));

  // 3) Raw New Sofa Frame (Scene 3a: SEAT NOT READY - missing seat cushion!) at [1.45, 0, -0.6]
  const rawFrame = new THREE.Group();
  rawFrame.position.set(1.45, 0, -0.6);
  for (const fx of [-0.9, 0.9]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.58, 0.88), woodM);
    side.position.set(fx, 0.42, 0); rawFrame.add(side);
  }
  for (const fz of [-0.38, 0.38]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.1), woodM);
    rail.position.set(0, 0.28, fz); rawFrame.add(rail);
  }
  const backStrut = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.48, 0.12), woodM);
  backStrut.position.set(0, 0.72, -0.36); rawFrame.add(backStrut);
  group.add(shadowAll(rawFrame));

  // 4) Finished Designer 3D Sofa (Scenes 6-7) at [0.0, 0, -0.3]
  const designerSofa = new THREE.Group();
  designerSofa.position.set(0.0, 0, -0.3);
  const dBase = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.26, 0.98), darkWoodM);
  dBase.position.y = 0.29; designerSofa.add(dBase);
  for (const lx of [-1.04, 1.04]) for (const lz of [-0.4, 0.4]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.025, 0.2, 10), brassM);
    leg.position.set(lx, 0.1, lz); designerSofa.add(leg);
  }
  for (const cx of [-0.64, 0, 0.64]) {
    const cush = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.8), tealFabM);
    cush.position.set(cx, 0.52, 0.04); designerSofa.add(cush);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.52, 0.22), tealFabM);
    back.position.set(cx, 0.86, -0.32); back.rotation.x = -0.1; designerSofa.add(back);
    const tuft = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), brassM);
    tuft.position.set(cx, 0.88, -0.2); designerSofa.add(tuft);
  }
  for (const ax of [-1.06, 1.06]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.98), tealFabM);
    arm.position.set(ax, 0.56, 0);
    const bolster = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.46, 12), mustardFabM);
    bolster.rotation.x = Math.PI / 2; bolster.position.set(ax * 0.78, 0.68, 0.04);
    designerSofa.add(arm, bolster);
  }
  group.add(shadowAll(designerSofa));

  // 5) JANGIPUR ➔ 3D Wooden Signboard (Scene 4) shifted left & compact so never clipped
  const janipurSign = new THREE.Group();
  janipurSign.position.set(2.35, 0, -1.65);
  janipurSign.rotation.y = -0.25;
  const sPost = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.1), darkWoodM);
  sPost.position.set(0, 1.05, -0.09);
  const sBoard = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.52, 0.08), woodM);
  sBoard.position.set(0, 1.82, 0);
  const sFace = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 0.46), unlit(janipurSignTex()));
  sFace.position.set(0, 1.82, 0.045); sFace.layers.set(NOINK);
  janipurSign.add(sPost, sBoard, sFace);
  group.add(shadowAll(janipurSign));

  // 6) Packed machine & tool-bag on floor beside Dost (Scene 4)
  const packedBag = new THREE.Group();
  packedBag.position.set(2.45, 0, -0.35);
  const bagMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.28), lam("bag", () => ({ color: "#8a5a32" })));
  bagMesh.position.y = 0.16;
  const machMesh = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.24), lam("mach", () => ({ color: "#3d728a" })));
  machMesh.position.set(0.48, 0.17, 0.06);
  packedBag.add(bagMesh, machMesh);
  group.add(shadowAll(packedBag));

  // 7) Volumetric Sunbeams (God Rays) from window (x=-3.0,y=2.1,z=-4.1) & doorway (x=3.15,y=1.4,z=-4.1)
  const beamTex = (() => {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 256;
    const g = cv.getContext("2d")!;
    const gr = g.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0.0, "rgba(255, 240, 195, 0.30)");
    gr.addColorStop(0.45, "rgba(255, 230, 175, 0.14)");
    gr.addColorStop(1.0, "rgba(255, 220, 160, 0.0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 256);
    // Soft horizontal falloff mask
    g.globalCompositeOperation = "destination-in";
    const hr = g.createLinearGradient(0, 0, 128, 0);
    hr.addColorStop(0.0, "rgba(255,255,255,0)");
    hr.addColorStop(0.25, "rgba(255,255,255,1)");
    hr.addColorStop(0.75, "rgba(255,255,255,1)");
    hr.addColorStop(1.0, "rgba(255,255,255,0)");
    g.fillStyle = hr;
    g.fillRect(0, 0, 128, 256);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const beamMat = new THREE.MeshBasicMaterial({
    map: beamTex, transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.DoubleSide, fog: false,
  });
  const sunbeams = new THREE.Group();
  for (const [bx, by, bz, w, h, rz, rx] of [
    [-2.4, 1.55, -2.1, 2.2, 5.2, -0.35, 0.55],
    [2.65, 1.35, -2.0, 2.4, 5.4, -0.28, 0.52],
  ] as const) {
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), beamMat);
    bm.position.set(bx, by, bz);
    bm.rotation.set(rx, 0.15, rz);
    bm.layers.set(NOINK);
    bm.renderOrder = 2;
    sunbeams.add(bm);
  }
  group.add(sunbeams);

  // 8) 180+ Floating 3D Dust Particles inside workshop
  const dustCount = 180;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const h3 = Math.sin(i * 45.164) * 43758.5453;
    dustPos[i * 3 + 0] = -4.2 + (h1 - Math.floor(h1)) * 8.4;
    dustPos[i * 3 + 1] = 0.25 + (h2 - Math.floor(h2)) * 3.3;
    dustPos[i * 3 + 2] = -3.6 + (h3 - Math.floor(h3)) * 5.8;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
  const dustTex = (() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 32;
    const g = cv.getContext("2d")!;
    const gr = g.createRadialGradient(16, 16, 1, 16, 16, 16);
    gr.addColorStop(0, "rgba(255, 245, 200, 0.95)");
    gr.addColorStop(0.45, "rgba(255, 232, 165, 0.45)");
    gr.addColorStop(1, "rgba(255, 220, 140, 0)");
    g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(cv);
  })();
  const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    map: dustTex, size: 0.085, transparent: true, opacity: 0.72,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  dustPoints.layers.set(NOINK);
  dustPoints.renderOrder = 3;
  group.add(dustPoints);

  // 9) Hanging Warm Bulb + Golden Pool Cone (Scenes 6-7 Evening 6:00 PM)
  const hangingBulb = new THREE.Group();
  hangingBulb.position.set(0.0, 2.75, -0.3);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.55, 6), new THREE.MeshBasicMaterial({ color: "#1d1c22" }));
  cord.position.y = 0.78;
  const shadeCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 14, 1, true), darkWoodM);
  shadeCone.position.y = 0.04;
  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffe7a3" }));
  bulbMesh.position.y = -0.02; bulbMesh.layers.set(NOINK);
  const poolCone = new THREE.Mesh(
    new THREE.ConeGeometry(1.75, 2.75, 20, 1, true),
    new THREE.MeshBasicMaterial({
      map: beamTex, color: "#ffd584", transparent: true, opacity: 0.42,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
    }),
  );
  poolCone.position.y = -1.38; poolCone.layers.set(NOINK); poolCone.renderOrder = 2;
  hangingBulb.add(cord, shadeCone, bulbMesh, poolCone);
  group.add(hangingBulb);

  const bulbLight = new THREE.PointLight("#ffbd66", 0, 9.5, 1.5);
  bulbLight.position.set(0.0, 2.65, -0.3);
  group.add(bulbLight);

  return {
    group, clockHour, clockMin, scaleGroup, scaleBeam, scaleLeftPan, scaleRightPan,
    unfinishedSofa, unfinishedFoam, unfinishedCover, rawFrame, designerSofa,
    janipurSign, parathaPlate, packedBag, workbench,
    sunbeams, dustPoints, hangingBulb, bulbLight,
  };
}

export type StreetHandles = {
  group: THREE.Group;
  toto: THREE.Group;
  wheels: THREE.Object3D[];
};

export function buildStreetScene(): StreetHandles {
  const group = new THREE.Group();
  const roadM = lam("road", () => ({ map: rep(roadHD(), 10, 1) }));
  const sideM = lam("sidewalk", () => ({ map: rep(workshopFloorHD(), 8, 2) }));
  const grassM = lam("stGrass", () => ({ map: rep(grassHD(), 16, 16) }));
  const totoGreen = lam("totoGreen", () => ({ color: "#267d46" }));
  const totoYellow = lam("totoYellow", () => ({ color: "#edb828" }));
  const tireM = lam("tire", () => ({ color: "#25262e" }));
  const woodM = lam("stWood", () => ({ map: woodHD("stWood", "#b57a44") }));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassM);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; ground.receiveShadow = true;
  group.add(ground);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(80, 7.5), roadM);
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0, 1.2); road.receiveShadow = true;
  group.add(road);

  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(80, 0.14, 3.2), sideM);
  sidewalk.position.set(0, 0.06, -4.1); sidewalk.receiveShadow = true;
  group.add(sidewalk);

  // Indian street shops & trees along the sidewalk
  const shopCols = ["#d9946c", "#c9b38b", "#92b0c7", "#d47d64", "#c4a874"];
  const shutCols = ["#46789c", "#3e7858", "#8c5244", "#546278"];
  for (let i = 0; i < 8; i++) {
    const sx = -16 + i * 4.8;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(4.2, 4.6, 4.0), lam(`shop${i % 5}`, () => ({ color: shopCols[i % 5] })));
    wall.position.set(sx, 2.3, -7.2);
    const shut = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.5), lam(`shut${i % 4}`, () => ({ map: shutterHD(shutCols[i % 4]) })));
    shut.position.set(sx, 1.45, -5.18);
    const awn = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.14, 1.2), lam("awn", () => ({ color: "#c94c38" })));
    awn.position.set(sx, 2.85, -4.8); awn.rotation.x = 0.18;
    group.add(shadowAll(wall), shadowAll(shut), shadowAll(awn));
  }
  const treeLeaf = lam("stLeaf", () => ({ color: "#559a45" }));
  const trunk = lam("stTrunk", () => ({ color: "#764c30" }));
  for (let i = 0; i < 6; i++) {
    const tx = -12 + i * 5.2;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 2.1, 8), trunk);
    t.position.set(tx, 1.05, -3.2);
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 1), treeLeaf);
    lf.position.set(tx, 2.8, -3.2);
    group.add(shadowAll(t), shadowAll(lf));
  }

  // 3D E-Rickshaw (Toto) facing +x at z = 1.2
  const toto = new THREE.Group();
  toto.position.set(0, 0, 1.2);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 1.15), tireM);
  chassis.position.set(0, 0.34, 0);
  const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.85, 1.06), totoGreen);
  frontCowl.position.set(0.95, 0.82, 0);
  const seatBench = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.22, 0.96), lam("totoSeat", () => ({ color: "#2d323c" })));
  seatBench.position.set(0.18, 0.72, 0);
  const rearBox = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.56, 1.12), totoGreen);
  rearBox.position.set(-0.68, 0.70, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.12, 1.22), totoYellow);
  roof.position.set(-0.05, 1.98, 0);
  toto.add(chassis, frontCowl, seatBench, rearBox, roof);

  // Canopy pillars + windshield frame
  for (const [px, pz] of [[-1.12, -0.52], [-1.12, 0.52], [0.95, -0.48], [0.95, 0.48]] as const) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.15, 8), tireM);
    p.position.set(px, 1.42, pz); toto.add(p);
  }
  // Wooden sofa seat structure loaded on back of Toto!
  const cargoFrame = new THREE.Group();
  cargoFrame.position.set(-0.68, 1.15, 0); cargoFrame.rotation.z = 0.08;
  const cfBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 1.45), woodM);
  const cfBack = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 1.45), woodM);
  cfBack.position.set(-0.4, 0.25, 0);
  cargoFrame.add(cfBase, cfBack);
  toto.add(cargoFrame);

  // 3 wheels
  const wheels: THREE.Object3D[] = [];
  for (const [wx, wz] of [[1.08, 0], [-0.85, -0.62], [-0.85, 0.62]] as const) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.14, 16), tireM);
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.3, wz);
    wheels.push(w); toto.add(w);
  }
  group.add(shadowAll(toto));

  return { group, toto, wheels };
}
