// Dense, Cluttered 3D Set Dressing for Day 7 (4 Distinct Environments + Physical 3D Signboards):
// 1. HomeRoom: wood floor, desk + monitor + keyboard/mouse + mic + coffee cup, chair, bed, wall posters, window w/ stars+moon.
// 2. BrickAlley: cobblestone path, grass tufts, brick wall, left/right printed-grain clay brick stacks.
// 3. MosqueExt: cobblestone steps, grass tufts, arched masjid doorway, central dome, twin minarets.
// 4. Workshop: cluttered walls, wooden rafters, shavings, glue tins, planks, foam rolls, hanging bulbs, SETH WORKSHOP sign,
//    3 MISTRI vs MERI GALTI 3D signboard, outdoor gate + full-size Pickup Tempo + trees.
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";
import {
  workshopFloorHD, workshopFloorBump,
  plasterWallHD, plasterWallBump,
  brickHD, brickBump, clayBrickTex,
  woodHD, woodBump,
  fabricHD, fabricBump,
  roadHD, grassHD, cobbleTex,
  clockDialTex, monitorScreenTex, signboardTex, wallPosterTex, rep,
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
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 24), darkWoodM);
  rim.rotation.x = Math.PI / 2;
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.41, 24), unlit(clockDialTex()));
  dial.position.z = 0.045; dial.layers.set(NOINK);
  const clockHour = new THREE.Group(); clockHour.position.z = 0.06;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.21, 0.015), new THREE.MeshBasicMaterial({ color: "#1c1720" }));
  hBar.position.y = 0.095; hBar.layers.set(NOINK); clockHour.add(hBar);
  const clockMin = new THREE.Group(); clockMin.position.z = 0.068;
  const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.31, 0.015), new THREE.MeshBasicMaterial({ color: "#d93d32" }));
  mBar.position.y = 0.14; mBar.layers.set(NOINK); clockMin.add(mBar);
  const capPin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), brassM);
  capPin.position.z = 0.075; capPin.layers.set(NOINK);
  clockGroup.add(rim, dial, clockHour, clockMin, capPin);
  return { clockGroup: shadowAll(clockGroup) as THREE.Group, clockHour, clockMin };
}

function makeTinySunbeamDust() {
  const count = 42;
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const h1 = Math.sin(i * 12.9898) * 43758.5453;
    const h2 = Math.sin(i * 78.233) * 43758.5453;
    const h3 = Math.sin(i * 45.164) * 43758.5453;
    pos[i * 3 + 0] = -2.6 + (h1 - Math.floor(h1)) * 5.2;
    pos[i * 3 + 1] = 1.0 + (h2 - Math.floor(h2)) * 1.9;
    pos[i * 3 + 2] = -3.4 + (h3 - Math.floor(h3)) * 2.4;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(16, 16, 1, 16, 16, 16);
  gr.addColorStop(0, "rgba(255, 240, 180, 0.95)");
  gr.addColorStop(0.5, "rgba(255, 225, 150, 0.35)");
  gr.addColorStop(1, "rgba(255, 220, 140, 0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({
    map: new THREE.CanvasTexture(cv), size: 0.025, transparent: true, opacity: 0.24,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }));
  pts.layers.set(NOINK); pts.renderOrder = 3;
  return pts;
}

function makeSunbeamTex() {
  const cv = document.createElement("canvas"); cv.width = 128; cv.height = 256;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 256);
  gr.addColorStop(0.0, "rgba(255, 240, 195, 0.24)");
  gr.addColorStop(0.45, "rgba(255, 230, 175, 0.09)");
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

function addGrassTufts(parent: THREE.Group, grassM: THREE.Material, positions: [number, number][]) {
  for (const [gx, gz] of positions) {
    const tuft = new THREE.Group();
    tuft.position.set(gx, 0, gz);
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.24 + (i % 2) * 0.08, 5), grassM);
      blade.position.set((i - 1.5) * 0.05, 0.11, ((i % 2) - 0.5) * 0.06);
      blade.rotation.z = (i - 1.5) * 0.18;
      tuft.add(blade);
    }
    parent.add(shadowAll(tuft));
  }
}

// ============================================================================
// 1. HOME ROOM ENVIRONMENT (Dense Desk + Posters + Bed + Window + Moonlight)
// ============================================================================
export type HomeRoomHandles = {
  group: THREE.Group;
  clockHour: THREE.Object3D;
  clockMin: THREE.Object3D;
  screenMesh: THREE.Mesh;
  screenMats: Record<"stuck" | "render8am" | "tokens" | "uploaded" | "rec915", THREE.MeshBasicMaterial>;
  deskMic: THREE.Group;
  tokensSign: THREE.Group;
  nightStars: THREE.Points;
  moonMesh: THREE.Mesh;
  sunbeams: THREE.Group;
  dustPoints: THREE.Points;
  hangingBulb: THREE.Group;
  bulbLight: THREE.PointLight;
};

export function buildHomeRoom(): HomeRoomHandles {
  const group = new THREE.Group();
  const floorWoodM = lam("hr2_floor", () => ({ map: rep(woodHD("hr2_fl", "#9b6d46"), 4, 4), bumpMap: rep(woodBump(), 4, 4), bumpScale: 0.035 }));
  const wallM = lam("hr2_wall", () => ({ map: rep(plasterWallHD("hr2_w", "#e6d8c3"), 3, 1), bumpMap: rep(plasterWallBump(), 3, 1), bumpScale: 0.03 }));
  const woodM = lam("hr2_wood", () => ({ map: woodHD("hr2_wd", "#a56938"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const darkWoodM = lam("hr2_dwood", () => ({ map: woodHD("hr2_dwd", "#5c3920"), bumpMap: woodBump(), bumpScale: 0.04 }));
  const ironM = twoTone(new THREE.MeshPhongMaterial({ color: "#2d323c", specular: "#888888", shininess: 45 }), 0.15);
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d4a246", specular: "#ffe29a", shininess: 65 }), 0.15);
  const bedSheetM = lam("hr2_sheet", () => ({ map: fabricHD("hr2_sh", "#4a7399"), bumpMap: fabricBump(), bumpScale: 0.025 }));
  const rugM = lam("hr2_rug", () => ({ map: fabricHD("hr2_rg", "#94483a"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const pillowM = lam("hr2_pil", () => ({ map: fabricHD("hr2_pl", "#f2ece1"), bumpMap: fabricBump(), bumpScale: 0.02 }));
  const mugM = lam("hr2_mug", () => ({ color: "#e85d3f" }));

  const floor = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.16, 9.2), floorWoodM);
  floor.position.set(0, -0.08, 0.2); floor.receiveShadow = true; group.add(floor);

  // Woven floor rug under desk/room center
  const rug = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.02, 2.2), rugM);
  rug.position.set(0.1, 0.01, -0.1); rug.receiveShadow = true; group.add(rug);

  const addWall = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); group.add(shadowAll(m));
  };
  addWall(1.4, 4.4, 0.28, -4.1, 2.2, -4.1, wallM);
  addWall(2.0, 1.4, 0.28, -2.4, 0.7, -4.1, wallM);
  addWall(2.0, 1.45, 0.28, -2.4, 3.675, -4.1, wallM);
  addWall(6.2, 4.4, 0.28, 1.7, 2.2, -4.1, wallM);
  addWall(0.28, 4.4, 9.0, -4.8, 2.2, 0.2, wallM);
  addWall(0.28, 4.4, 9.0, 4.8, 2.2, 0.2, wallM);
  addWall(2.1, 0.10, 0.34, -2.4, 1.4, -4.1, darkWoodM);
  addWall(2.1, 0.10, 0.34, -2.4, 2.95, -4.1, darkWoodM);
  addWall(0.08, 1.55, 0.14, -2.4, 2.18, -4.1, darkWoodM);
  // Ceiling rafters in home room
  for (const z of [-3.4, -1.4, 0.6]) addWall(9.8, 0.18, 0.22, 0, 4.25, z, darkWoodM);

  // Framed Wall Posters
  for (const [px, py, k, title, col] of [
    [-0.95, 2.25, "p1", "CREATE", "#c94a38"],
    [1.35, 2.35, "p2", "DAY 7", "#2b6cb0"],
  ] as const) {
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.94), unlit(wallPosterTex(k, title, col)));
    poster.position.set(px, py, -3.94); poster.layers.set(NOINK); group.add(poster);
  }

  // Night stars + glowing moon outside bedroom window
  const starPos = new Float32Array(50 * 3);
  for (let i = 0; i < 50; i++) {
    starPos[i * 3 + 0] = -6.0 + ((i * 37) % 100) * 0.09;
    starPos[i * 3 + 1] = 1.6 + ((i * 53) % 100) * 0.03;
    starPos[i * 3 + 2] = -7.5 - ((i * 19) % 10) * 0.4;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
  const nightStars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#fff8d6", size: 0.08, fog: false }));
  nightStars.layers.set(NOINK); group.add(nightStars);

  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), new THREE.MeshBasicMaterial({ color: "#fff5c8", fog: false }));
  moonMesh.position.set(-2.9, 2.55, -8.5); moonMesh.layers.set(NOINK); group.add(moonMesh);

  const { clockGroup, clockHour, clockMin } = makeClock(darkWoodM, brassM);
  clockGroup.position.set(0.18, 2.75, -3.93); group.add(clockGroup);

  // Cozy Single Bed + folded blanket
  const bed = new THREE.Group(); bed.position.set(2.55, 0, -2.35);
  const bFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 2.15), darkWoodM); bFrame.position.y = 0.26;
  const bHead = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.85, 0.12), darkWoodM); bHead.position.set(0, 0.52, -1.04);
  const matt = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.18, 2.02), pillowM); matt.position.set(0, 0.44, 0.02);
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.40, 0.16, 1.38), bedSheetM); blanket.position.set(0, 0.48, 0.34);
  const pil = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.42), pillowM); pil.position.set(0, 0.58, -0.68);
  for (const [lx, lz] of [[-0.65, -0.98], [0.65, -0.98], [-0.65, 0.98], [0.65, 0.98]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.20, 0.08), darkWoodM);
    leg.position.set(lx, 0.10, lz); bed.add(leg);
  }
  bed.add(bFrame, bHead, matt, blanket, pil); group.add(shadowAll(bed));

  // Study Desk + Monitor + Keyboard + Mouse + Coffee Cup + Desk Mic + Desk Lamp
  const desk = new THREE.Group(); desk.position.set(-0.85, 0, -0.95);
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.08, 0.86), woodM); dTop.position.y = 0.76; desk.add(dTop);
  for (const lx of [-0.76, 0.76]) for (const lz of [-0.34, 0.34]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.76, 0.08), darkWoodM);
    leg.position.set(lx, 0.38, lz); desk.add(leg);
  }
  const monStand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.14), ironM); monStand.position.set(-0.1, 0.90, -0.18);
  const monFrame = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.68, 0.06), ironM); monFrame.position.set(-0.1, 1.26, -0.18);
  const screenMats = {
    stuck: unlit(monitorScreenTex("stuck")),
    render8am: unlit(monitorScreenTex("render8am")),
    tokens: unlit(monitorScreenTex("tokens")),
    uploaded: unlit(monitorScreenTex("uploaded")),
    rec915: unlit(monitorScreenTex("rec915")),
  };
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.60), screenMats.stuck);
  screenMesh.position.set(-0.1, 1.26, -0.145); screenMesh.layers.set(NOINK);

  // Keyboard + Mouse + Coffee Mug
  const kb = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.03, 0.18), ironM); kb.position.set(-0.1, 0.815, 0.14);
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.11), ironM); mouse.position.set(0.28, 0.815, 0.14);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 12), mugM); mug.position.set(-0.62, 0.855, 0.16);
  desk.add(monStand, monFrame, screenMesh, kb, mouse, mug);

  const deskMic = new THREE.Group(); deskMic.position.set(0.54, 0.80, 0.08);
  const micBase = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.12, 0.04, 12), ironM);
  const micArm = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.38, 8), ironM); micArm.position.y = 0.19;
  const micHead = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.11, 6, 10), brassM); micHead.position.y = 0.42;
  deskMic.add(micBase, micArm, micHead); desk.add(deskMic);

  const chair = new THREE.Group(); chair.position.set(-1.35, 0, 0.35); chair.rotation.y = 0.45;
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.07, 0.48), bedSheetM); cSeat.position.y = 0.46;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.48, 0.07), bedSheetM); cBack.position.set(0, 0.72, -0.21);
  const cPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.44, 8), ironM); cPost.position.y = 0.23;
  chair.add(cSeat, cBack, cPost); desk.add(chair);
  group.add(shadowAll(desk));

  // Physical 3D TOKENS EXHAUSTED plaque on wall/desk when active
  const tokensSign = new THREE.Group(); tokensSign.position.set(0.18, 2.02, -3.88);
  const tsBoard = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.52, 0.06), darkWoodM);
  const tsFace = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 0.46), unlit(signboardTex("tok", "TOKENS EXHAUSTED!", "RENDER FAILED", "#b82828", "#ffffff")));
  tsFace.position.z = 0.035; tsFace.layers.set(NOINK);
  tokensSign.add(tsBoard, tsFace); tokensSign.visible = false; group.add(shadowAll(tokensSign));

  const beamTex = makeSunbeamTex();
  const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const sunbeams = new THREE.Group();
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 4.8), beamMat);
  bm.position.set(-2.0, 1.65, -2.3); bm.rotation.set(0.55, 0.15, -0.32); bm.layers.set(NOINK); bm.renderOrder = 2; sunbeams.add(bm);
  group.add(sunbeams);

  const dustPoints = makeTinySunbeamDust(); group.add(dustPoints);

  const hangingBulb = new THREE.Group(); hangingBulb.position.set(-0.2, 2.75, -0.2);
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.55, 6), new THREE.MeshBasicMaterial({ color: "#1d1c22" })); cord.position.y = 0.78;
  const shadeCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 14, 1, true), darkWoodM); shadeCone.position.y = 0.04;
  const bulbMesh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), new THREE.MeshBasicMaterial({ color: "#ffe7a3" })); bulbMesh.position.y = -0.02; bulbMesh.layers.set(NOINK);
  const poolCone = new THREE.Mesh(new THREE.ConeGeometry(1.9, 2.75, 20, 1, true), new THREE.MeshBasicMaterial({
    map: beamTex, color: "#ffd584", transparent: true, opacity: 0.38, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false,
  }));
  poolCone.position.y = -1.38; poolCone.layers.set(NOINK); poolCone.renderOrder = 2;
  hangingBulb.add(cord, shadeCone, bulbMesh, poolCone); group.add(hangingBulb);

  const bulbLight = new THREE.PointLight("#ffbd66", 0, 10.5, 1.4); bulbLight.position.set(-0.2, 2.65, -0.2); group.add(bulbLight);

  return { group, clockHour, clockMin, screenMesh, screenMats, deskMic, tokensSign, nightStars, moonMesh, sunbeams, dustPoints, hangingBulb, bulbLight };
}

// ============================================================================
// 2. OUTDOOR BRICK ALLEY (Cobblestone path + grass tufts + clay brick stacks)
// ============================================================================
export type BrickAlleyHandles = { group: THREE.Group; frontPile: THREE.Group[]; alleyPile: THREE.Group[] };

export function buildBrickAlley(): BrickAlleyHandles {
  const group = new THREE.Group();
  const roadM = lam("ba2_road", () => ({ map: rep(roadHD(), 8, 1) }));
  const cobM = lam("ba2_cob", () => ({ map: rep(cobbleTex(), 6, 3), bumpMap: rep(workshopFloorBump(), 6, 3), bumpScale: 0.05 }));
  const grassM = lam("ba2_grass", () => ({ map: rep(grassHD(), 16, 16) }));
  const tuftM = lam("ba2_tuft", () => ({ color: "#4d8c37" }));
  const brickM = lam("ba2_brickW", () => ({ map: rep(brickHD(), 3, 2), bumpMap: rep(brickBump(), 3, 2), bumpScale: 0.06 }));
  const creamM = lam("ba2_cream", () => ({ map: rep(plasterWallHD("ba2_cr", "#e8d8c2"), 2, 1), bumpMap: rep(plasterWallBump(), 2, 1), bumpScale: 0.03 }));
  const clayM = lam("ba2_clay", () => ({ map: clayBrickTex(), bumpMap: brickBump(), bumpScale: 0.05 }));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassM);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; ground.receiveShadow = true; group.add(ground);

  const alley = new THREE.Mesh(new THREE.BoxGeometry(24, 0.1, 6.2), cobM);
  alley.position.set(0, -0.05, 0); alley.receiveShadow = true; group.add(alley);

  const road = new THREE.Mesh(new THREE.PlaneGeometry(60, 5.0), roadM);
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.005, 4.2); road.receiveShadow = true; group.add(road);

  const houseWall = new THREE.Mesh(new THREE.BoxGeometry(5.5, 4.4, 3.8), brickM); houseWall.position.set(-4.1, 2.2, -3.5);
  const sideAlleyWall = new THREE.Mesh(new THREE.BoxGeometry(4.8, 3.4, 0.45), creamM); sideAlleyWall.position.set(3.8, 1.7, -3.3);
  group.add(shadowAll(houseWall), shadowAll(sideAlleyWall));

  addGrassTufts(group, tuftM, [[-2.4, -1.8], [-1.3, -2.5], [0.6, -2.6], [2.4, -2.2], [-2.5, 1.8], [2.3, 1.9]]);

  const frontPile: THREE.Group[] = [];
  const alleyPile: THREE.Group[] = [];
  const makeBrickLayer = (x: number, y: number, z: number) => {
    const g = new THREE.Group(); g.position.set(x, y, z);
    for (let bx = -1; bx <= 1; bx++) for (let bz = -1; bz <= 0; bz++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.12, 0.15), clayM);
      b.position.set(bx * 0.30, 0.06, bz * 0.18); g.add(b);
    }
    return shadowAll(g) as THREE.Group;
  };
  for (let layer = 0; layer < 4; layer++) {
    const fp = makeBrickLayer(-1.75, layer * 0.125, -0.55); frontPile.push(fp); group.add(fp);
    const ap = makeBrickLayer(1.75, layer * 0.125, -0.85); alleyPile.push(ap); group.add(ap);
  }
  return { group, frontPile, alleyPile };
}

// ============================================================================
// 3. JUMMA MOSQUE EXTERIOR (Cobblestone path + grass tufts + dome + minarets)
// ============================================================================
export function buildMosqueExt(): THREE.Group {
  const group = new THREE.Group();
  const grassM = lam("mq2_grass", () => ({ map: rep(grassHD(), 16, 16) }));
  const tuftM = lam("mq2_tuft", () => ({ color: "#4d8c37" }));
  const stoneM = lam("mq2_stone", () => ({ map: rep(cobbleTex(), 5, 4), bumpMap: rep(workshopFloorBump(), 5, 4), bumpScale: 0.04 }));
  const creamM = lam("mq2_cream", () => ({ map: rep(plasterWallHD("mq2_cr", "#f5efe4"), 2, 1), bumpMap: rep(plasterWallBump(), 2, 1), bumpScale: 0.03 }));
  const jadeM = lam("mq2_jade", () => ({ color: "#1d5c4e" }));
  const domeM = lam("mq2_dome", () => ({ color: "#edf3f8" }));
  const brassM = lam("mq2_brass", () => ({ color: "#d4a246" }));
  const darkM = lam("mq2_dark", () => ({ color: "#1c2228" }));
  const leafM = lam("mq2_leaf", () => ({ color: "#45853b" }));
  const trunkM = lam("mq2_trunk", () => ({ map: woodHD("mq2_tr", "#6c452b") }));

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassM);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; ground.receiveShadow = true; group.add(ground);

  const courtyard = new THREE.Mesh(new THREE.BoxGeometry(16, 0.12, 12), stoneM);
  courtyard.position.set(0, -0.06, -1.5); courtyard.receiveShadow = true; group.add(courtyard);
  addGrassTufts(group, tuftM, [[-3.1, -1.2], [3.1, -1.2], [-2.5, 0.8], [2.6, 0.9]]);

  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(8.8 - s * 0.4, 0.14, 2.4 - s * 0.35), stoneM);
    step.position.set(0, 0.07 + s * 0.14, -3.9); group.add(shadowAll(step));
  }

  const pierL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.6, 1.3), creamM); pierL.position.set(-2.3, 2.3, -5.2);
  const pierR = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.6, 1.3), creamM); pierR.position.set(2.3, 2.3, -5.2);
  const topHeader = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.4, 1.3), creamM); topHeader.position.set(0, 4.1, -5.2);
  const parapet = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.32, 1.45), jadeM); parapet.position.set(0, 4.85, -5.2);
  const archRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.16, 10, 24, Math.PI), jadeM); archRing.position.set(0, 2.15, -4.52);
  const doorVoid = new THREE.Mesh(new THREE.BoxGeometry(2.3, 3.3, 0.4), darkM); doorVoid.position.set(0, 1.65, -5.35);
  group.add(shadowAll(pierL), shadowAll(pierR), shadowAll(topHeader), shadowAll(parapet), shadowAll(archRing), doorVoid);

  const domeBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.65, 0.55, 20), jadeM); domeBase.position.set(0, 5.1, -5.2);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.55, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.65), domeM); dome.position.set(0, 5.35, -5.2);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.65, 10), brassM); finial.position.set(0, 7.15, -5.2);
  group.add(shadowAll(domeBase), shadowAll(dome), shadowAll(finial));

  for (const mx of [-3.6, 3.6]) {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.35, 6.2, 14), creamM); shaft.position.set(mx, 3.1, -5.0);
    const balc = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.40, 0.18, 14), jadeM); balc.position.set(mx, 4.8, -5.0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.30, 14, 10), domeM); cap.position.set(mx, 6.25, -5.0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.38, 8), brassM); tip.position.set(mx, 6.65, -5.0);
    group.add(shadowAll(shaft), shadowAll(balc), shadowAll(cap), shadowAll(tip));
  }

  for (const [tx, tz] of [[-4.8, -2.5], [4.8, -2.5]] as const) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.20, 1.4, 8), trunkM); tr.position.set(tx, 0.7, tz);
    const lf = new THREE.Mesh(new THREE.ConeGeometry(0.75, 2.8, 10), leafM); lf.position.set(tx, 2.4, tz);
    group.add(shadowAll(tr), shadowAll(lf));
  }
  return group;
}

// ============================================================================
// 4. CLUTTERED FURNITURE WORKSHOP + PICKUP TEMPO + PHYSICAL 3D SIGNBOARDS
// ============================================================================
export type WorkshopHandles = {
  group: THREE.Group;
  clockHour: THREE.Object3D;
  clockMin: THREE.Object3D;
  cornerSofa: THREE.Group;
  sofaJointGlow: THREE.Mesh;
  sofaBasePanel: THREE.Mesh;
  pickupTruck: THREE.Group;
  shelf: THREE.Group;
  debateBoard: THREE.Group;
  sunbeams: THREE.Group;
  dustPoints: THREE.Points;
};

export function buildWorkshop(): WorkshopHandles {
  const group = new THREE.Group();
  const floorM = lam("ws2_fl", () => ({ map: rep(workshopFloorHD(), 4, 4), bumpMap: rep(workshopFloorBump(), 4, 4), bumpScale: 0.04 }));
  const wallM = lam("ws2_wl", () => ({ map: rep(plasterWallHD(), 3, 1), bumpMap: rep(plasterWallBump(), 3, 1), bumpScale: 0.035 }));
  const brickM = lam("ws2_br", () => ({ map: rep(brickHD(), 3, 2), bumpMap: rep(brickBump(), 3, 2), bumpScale: 0.06 }));
  const woodM = lam("ws2_wd", () => ({ map: woodHD("ws2_wd", "#a56938"), bumpMap: woodBump(), bumpScale: 0.045 }));
  const darkWoodM = lam("ws2_dwd", () => ({ map: woodHD("ws2_dwd", "#6f4424"), bumpMap: woodBump(), bumpScale: 0.045 }));
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d4a246", specular: "#ffe29a", shininess: 65 }), 0.15);
  const ironM = twoTone(new THREE.MeshPhongMaterial({ color: "#3d424d", specular: "#9a9a9a", shininess: 50 }), 0.15);
  const grassM = lam("ws2_gr", () => ({ map: rep(grassHD(), 16, 16) }));
  const roadM = lam("ws2_rd", () => ({ map: rep(roadHD(), 6, 1) }));
  const tealFabM = lam("ws2_tf", () => ({ map: fabricHD("ws2_teal", "#266f73"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const mustardFabM = lam("ws2_mf", () => ({ map: fabricHD("ws2_must", "#d69a32"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const redFabM = lam("ws2_rf", () => ({ map: fabricHD("ws2_red", "#b85543"), bumpMap: fabricBump(), bumpScale: 0.03 }));
  const foamM = lam("ws2_foam", () => ({ color: "#f3dc8a" }));
  const truckBlueM = lam("ws2_tb", () => ({ color: "#2d5c88" }));
  const tireM = lam("ws2_tr", () => ({ color: "#23252c" }));

  const grass = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), grassM);
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.02; grass.receiveShadow = true; group.add(grass);

  const driveRoad = new THREE.Mesh(new THREE.PlaneGeometry(40, 6.2), roadM);
  driveRoad.rotation.x = -Math.PI / 2; driveRoad.position.set(2, -0.005, -7.2); driveRoad.receiveShadow = true; group.add(driveRoad);

  const floor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, 9.6), floorM);
  floor.position.set(0.2, -0.08, 0.4); floor.receiveShadow = true; group.add(floor);

  const addWall = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); group.add(shadowAll(m));
  };
  addWall(1.4, 4.4, 0.28, -4.6, 2.2, -4.1, brickM);
  addWall(1.8, 1.3, 0.28, -3.0, 0.65, -4.1, wallM);
  addWall(1.8, 1.5, 0.28, -3.0, 3.65, -4.1, wallM);
  addWall(3.6, 4.4, 0.28, -0.3, 2.2, -4.1, brickM);
  addWall(2.8, 1.55, 0.28, 2.9, 3.625, -4.1, wallM);
  addWall(1.4, 4.4, 0.28, 5.0, 2.2, -4.1, brickM);
  addWall(0.14, 2.85, 0.34, 1.55, 1.425, -4.1, darkWoodM);
  addWall(0.14, 2.85, 0.34, 4.25, 1.425, -4.1, darkWoodM);
  addWall(2.85, 0.16, 0.36, 2.9, 2.88, -4.1, darkWoodM);
  addWall(0.28, 4.4, 9.2, -5.3, 2.2, 0.4, brickM);
  addWall(0.28, 4.4, 9.2, 5.8, 2.2, 0.4, wallM);
  addWall(1.9, 0.12, 0.36, -3.0, 1.3, -4.1, darkWoodM);
  // Wooden roof rafters
  for (const z of [-3.6, -1.6, 0.4, 2.4]) addWall(11.4, 0.22, 0.24, 0.2, 4.3, z, darkWoodM);

  // Exterior trees outside workshop gate
  const leafM = lam("ws2_lf", () => ({ color: "#529443" }));
  const trkM = lam("ws2_trk", () => ({ map: woodHD("ws2_tk", "#6c452b") }));
  for (const [tx, tz] of [[6.2, -9.8], [-3.8, -10.5]] as const) {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.0, 8), trkM); tr.position.set(tx, 1.0, tz);
    const lf = new THREE.Mesh(new THREE.DodecahedronGeometry(1.25, 1), leafM); lf.position.set(tx, 2.7, tz);
    group.add(shadowAll(tr), shadowAll(lf));
  }

  // Physical 3D Signboard: SETH WORKSHOP above gate
  const wsSign = new THREE.Group(); wsSign.position.set(2.9, 3.22, -3.90);
  const wsBoard = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.56, 0.08), darkWoodM);
  const wsFace = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.48), unlit(signboardTex("seth_ws", "SETH WORKSHOP", "FURNITURE & REPAIR", "#8c5228", "#ffffff")));
  wsFace.position.z = 0.045; wsFace.layers.set(NOINK);
  wsSign.add(wsBoard, wsFace); group.add(shadowAll(wsSign));

  // Cluttered Storage Shelf + Foam Rolls + Glue Tins + Stacked Planks
  const shelf = new THREE.Group(); shelf.position.set(-2.3, 0, -3.65);
  for (const sx of [-0.75, 0.75]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.3, 0.52), darkWoodM); post.position.set(sx, 1.15, 0); shelf.add(post);
  }
  for (const sy of [0.55, 1.35, 2.15]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.07, 0.56), woodM); plank.position.set(0, sy, 0); shelf.add(plank);
  }
  const rollMats = [redFabM, tealFabM, mustardFabM];
  for (let i = 0; i < 3; i++) {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.68, 12), rollMats[i]);
    roll.rotation.z = Math.PI / 2; roll.position.set(-0.32 + (i % 2) * 0.65, 1.52 + Math.floor(i / 2) * 0.8, 0); shelf.add(roll);
  }
  const foamBlock = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.42), foamM); foamBlock.position.set(-0.28, 0.76, 0); shelf.add(foamBlock);
  const glueTin = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.22, 12), lam("ws2_gt", () => ({ color: "#e8a825" })));
  glueTin.position.set(0.38, 0.70, 0.05); shelf.add(glueTin);
  group.add(shadowAll(shelf));

  // Clutter on workshop sides: stacked wooden planks + scattered shavings + floor tools (never blocking center floor!)
  const plankStack = new THREE.Group(); plankStack.position.set(-3.8, 0, -2.5);
  for (let i = 0; i < 4; i++) {
    const pl = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.32), i % 2 ? woodM : darkWoodM);
    pl.position.set((i % 2) * 0.04, 0.04 + i * 0.085, 0); pl.rotation.y = 0.28 + i * 0.03;
    plankStack.add(pl);
  }
  group.add(shadowAll(plankStack));

  // Glue tins + hand saw + shavings scattered on floor edges
  const glueBucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 0.32, 12), lam("ws2_gb", () => ({ color: "#e09f24" })));
  glueBucket.position.set(-2.5, 0.16, -0.8); group.add(shadowAll(glueBucket));
  const sawBlade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.14), ironM);
  sawBlade.position.set(-2.1, 0.015, 0.3); sawBlade.rotation.y = 0.6; group.add(shadowAll(sawBlade));
  for (let i = 0; i < 14; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.015, 0.04), foamM);
    sh.position.set(-2.2 + (i % 5) * 0.95, 0.008, -2.2 + Math.floor(i / 5) * 1.1);
    sh.rotation.y = i * 0.9; group.add(sh);
  }

  // Hanging workshop bulbs
  for (const bx of [-1.8, 1.4]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 6), ironM); cord.position.set(bx, 3.7, -1.6);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: "#ffe9a8" })); bulb.position.set(bx, 3.12, -1.6); bulb.layers.set(NOINK);
    group.add(cord, bulb);
  }

  // Working Wall Clock
  const { clockGroup, clockHour, clockMin } = makeClock(darkWoodM, brassM);
  clockGroup.position.set(-0.3, 2.75, -3.93); group.add(clockGroup);

  // Physical 3D Debate Easel Signboard (Scene 5: 3 MISTRI vs MERI GALTI)
  const debateBoard = new THREE.Group(); debateBoard.position.set(1.22, 0, -1.65); debateBoard.rotation.y = -0.25;
  const dbPost = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.85, 0.10), darkWoodM); dbPost.position.set(0, 0.92, -0.06);
  const dbPlank = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.62, 0.08), darkWoodM); dbPlank.position.set(0, 1.55, 0);
  const dbFace = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 0.54), unlit(signboardTex("deb", "3 MISTRI vs MERI GALTI", "KISKI GALTI THI?", "#22344d", "#ffffff")));
  dbFace.position.set(0, 1.55, 0.045); dbFace.layers.set(NOINK);
  debateBoard.add(dbPost, dbPlank, dbFace); debateBoard.visible = false; group.add(shadowAll(debateBoard));

  // L-Shape Corner Sofa
  const cornerSofa = new THREE.Group(); cornerSofa.position.set(0.4, 0, -0.95);
  const lMain = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.26, 0.86), woodM); lMain.position.set(0, 0.28, 0);
  const lReturn = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.26, 1.32), woodM); lReturn.position.set(-0.65, 0.28, 0.82);
  const cornerJoint = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.22, 0.30), darkWoodM); cornerJoint.position.set(-0.62, 0.24, 0.22);
  const sofaJointGlow = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshBasicMaterial({ color: "#ff2424", transparent: true, opacity: 0.95 }));
  sofaJointGlow.position.set(-0.62, 0.26, 0.42); sofaJointGlow.layers.set(NOINK); sofaJointGlow.visible = false;
  const sofaBasePanel = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.06, 0.80), darkWoodM); sofaBasePanel.position.set(0, 0.12, 0);
  for (const [lx, lz] of [[-1.0, -0.35], [1.0, -0.35], [1.0, 0.35], [-1.0, 1.38], [-0.3, 1.38]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.16, 8), darkWoodM);
    leg.position.set(lx, 0.08, lz); cornerSofa.add(leg);
  }
  for (const cx of [-0.65, 0.02, 0.69]) {
    const cush = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.22, 0.74), tealFabM); cush.position.set(cx, 0.51, 0.03);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.48, 0.20), tealFabM); back.position.set(cx, 0.82, -0.31); back.rotation.x = -0.08;
    cornerSofa.add(cush, back);
  }
  const chCush = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.22, 0.92), tealFabM); chCush.position.set(-0.65, 0.51, 0.88);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.54, 0.86), tealFabM); armR.position.set(1.02, 0.54, 0);
  const pil = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.12), mustardFabM); pil.position.set(-0.72, 0.76, -0.14); pil.rotation.z = 0.18;
  cornerSofa.add(lMain, lReturn, cornerJoint, sofaJointGlow, sofaBasePanel, chCush, armR, pil);
  group.add(shadowAll(cornerSofa));

  // Full-size Pickup Tempo
  const pickupTruck = new THREE.Group(); pickupTruck.position.set(2.9, 0, -5.7);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.22, 1.6), darkWoodM); bed.position.set(-0.4, 0.64, 0);
  const bedSideF = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.48, 0.08), truckBlueM); bedSideF.position.set(-0.4, 0.98, 0.76);
  const bedSideB = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.48, 0.08), truckBlueM); bedSideB.position.set(-0.4, 0.98, -0.76);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.4, 1.55), truckBlueM); cab.position.set(1.55, 1.2, 0);
  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 0.55), new THREE.MeshBasicMaterial({ color: "#88c4e8" }));
  windshield.position.set(2.21, 1.45, 0); windshield.rotation.y = Math.PI / 2;
  pickupTruck.add(bed, bedSideF, bedSideB, cab, windshield);
  for (const [wx, wz] of [[-1.15, -0.8], [-1.15, 0.8], [1.5, -0.8], [1.5, 0.8]] as const) {
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 14), tireM);
    wh.rotation.x = Math.PI / 2; wh.position.set(wx, 0.35, wz); pickupTruck.add(wh);
  }
  group.add(shadowAll(pickupTruck));

  const beamTex = makeSunbeamTex();
  const beamMat = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const sunbeams = new THREE.Group();
  for (const [bx, by, bz, w, h, rz, rx] of [
    [-2.4, 1.55, -2.1, 2.1, 5.0, -0.35, 0.55],
    [2.65, 1.35, -2.0, 2.3, 5.2, -0.28, 0.52],
  ] as const) {
    const bm = new THREE.Mesh(new THREE.PlaneGeometry(w, h), beamMat);
    bm.position.set(bx, by, bz); bm.rotation.set(rx, 0.15, rz); bm.layers.set(NOINK); bm.renderOrder = 2; sunbeams.add(bm);
  }
  group.add(sunbeams);
  const dustPoints = makeTinySunbeamDust(); group.add(dustPoints);

  return { group, clockHour, clockMin, cornerSofa, sofaJointGlow, sofaBasePanel, pickupTruck, shelf, debateBoard, sunbeams, dustPoints };
}
