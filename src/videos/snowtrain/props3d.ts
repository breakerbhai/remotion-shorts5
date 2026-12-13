// 3D Snowy Mountain Valley, Steel Rail Track, Vintage Coal Steam Locomotive + Coach,
// Dual-Mode Wireframe Edges (#00F5D4 cyan + #39FF14 matrix-green), & Laser Scan Plane.
import * as THREE from "three";
import { twoTone } from "./shade";
import { NOINK } from "./ink";

function makeTex(key: number, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const cv = document.createElement("canvas");
  cv.width = w; cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  void key;
  return t;
}

export type SnowTrainHandles = {
  group: THREE.Group;
  solidGroup: THREE.Group;
  wireGroup: THREE.Group;
  wireCyanMat: THREE.LineBasicMaterial;
  wireGreenMat: THREE.LineBasicMaterial;
  sleepers: THREE.Group;
  treesL: THREE.Group[];
  treesR: THREE.Group[];
  wheels: THREE.Group[];
  sideRods: THREE.Mesh[];
  fireboxLight: THREE.PointLight;
  fireboxGlow: THREE.Mesh;
  headlightGlow: THREE.Mesh;
  snowPoints: THREE.Points;
  smokePoints: THREE.Points;
  emberPoints: THREE.Points;
  laserPlane: THREE.Mesh;
};

function makeSoftCircleTex(inner: string, outer: string) {
  const cv = document.createElement("canvas"); cv.width = cv.height = 32;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
  gr.addColorStop(0, inner);
  gr.addColorStop(0.5, outer);
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(cv);
}

export function buildSnowTrainWorld(): SnowTrainHandles {
  const group = new THREE.Group();
  const solidGroup = new THREE.Group();
  const wireGroup = new THREE.Group();
  wireGroup.visible = false;
  group.add(solidGroup, wireGroup);

  const wireCyanMat = new THREE.LineBasicMaterial({ color: "#00F5D4", transparent: true, opacity: 0.95 });
  const wireGreenMat = new THREE.LineBasicMaterial({ color: "#39FF14", transparent: true, opacity: 0.88 });

  const addDual = (
    mesh: THREE.Mesh,
    parentSolid: THREE.Object3D,
    wireMat: THREE.LineBasicMaterial = wireCyanMat,
    threshold = 18,
  ) => {
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parentSolid.add(mesh);

    const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const line = new THREE.LineSegments(edges, wireMat);
    line.layers.set(NOINK);
    // Copy local transform hierarchy via update matrix or mirror position/rot/scale
    line.userData.mirrorOf = mesh;
    wireGroup.add(line);
    return { mesh, line };
  };

  // Materials
  const snowTex = makeTex(1, 256, 256, (g) => {
    g.fillStyle = "#e8f2fc"; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 400; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.45)" : "rgba(180,208,236,0.28)";
      g.fillRect((i * 73) % 256, (i * 139) % 256, 4, 3);
    }
  });
  snowTex.repeat.set(24, 24);
  const snowM = twoTone(new THREE.MeshLambertMaterial({ map: snowTex }));
  const rockM = twoTone(new THREE.MeshLambertMaterial({ color: "#4e6074" }));
  const pineM = twoTone(new THREE.MeshLambertMaterial({ color: "#1c4a38" }));
  const trunkM = twoTone(new THREE.MeshLambertMaterial({ color: "#4e3320" }));
  const woodM = twoTone(new THREE.MeshLambertMaterial({ color: "#5c3c24" }));
  const railM = twoTone(new THREE.MeshPhongMaterial({ color: "#9aa4b2", specular: "#ffffff", shininess: 80 }), 0.15);
  const ironM = twoTone(new THREE.MeshPhongMaterial({ color: "#222730", specular: "#7f8c9c", shininess: 50 }), 0.15);
  const redIronM = twoTone(new THREE.MeshLambertMaterial({ color: "#a82828" }));
  const brassM = twoTone(new THREE.MeshPhongMaterial({ color: "#d9a643", specular: "#fff0b3", shininess: 70 }), 0.15);
  const coachM = twoTone(new THREE.MeshLambertMaterial({ color: "#2c4257" }));
  const coachRoofM = twoTone(new THREE.MeshLambertMaterial({ color: "#3d4654" }));

  // 1. Snow Ground & Ballast Bed
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), snowM);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.04; ground.receiveShadow = true;
  solidGroup.add(ground);

  const ballast = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.10, 120), rockM);
  ballast.position.set(0, 0.01, 0);
  addDual(ballast, solidGroup, wireCyanMat, 25);

  // 2. Steel Rails & Scrolling Wooden Sleepers
  for (const rx of [-0.72, 0.72]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 120), railM);
    rail.position.set(rx, 0.14, 0);
    addDual(rail, solidGroup, wireCyanMat, 25);
  }
  const sleepers = new THREE.Group();
  solidGroup.add(sleepers);
  for (let i = 0; i < 48; i++) {
    const sl = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.07, 0.22), woodM);
    sl.position.set(0, 0.08, -36 + i * 1.5);
    addDual(sl, sleepers, wireCyanMat, 25);
  }

  // 3. Snow-Covered 3D Mountain Peaks Flanking Valley
  for (const [mx, mz, rad, h] of [
    [-16, -24, 11, 17], [17, -26, 12, 19],
    [-22, -6, 13, 21],  [23, -8, 13, 20],
    [-18, 14, 10, 14],  [19, 16, 11, 15],
  ] as const) {
    const mtn = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 6), rockM);
    mtn.position.set(mx, h * 0.5 - 0.1, mz);
    addDual(mtn, solidGroup, wireGreenMat, 12);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.46, h * 0.46, 6), snowM);
    cap.position.set(mx, h * 0.77, mz);
    addDual(cap, solidGroup, wireGreenMat, 12);
  }

  // 4. Scrolling Snow-Laden Pine Trees
  const makePine = (x: number, z: number) => {
    const tg = new THREE.Group();
    tg.position.set(x, 0, z);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 1.4, 7), trunkM);
    tr.position.y = 0.7;
    addDual(tr, tg, wireGreenMat, 20);
    for (let t = 0; t < 3; t++) {
      const r = 1.35 - t * 0.30;
      const tier = new THREE.Mesh(new THREE.ConeGeometry(r, 1.45, 7), pineM);
      tier.position.y = 1.7 + t * 0.95;
      addDual(tier, tg, wireGreenMat, 18);
      const snowCap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, 0.65, 7), snowM);
      snowCap.position.y = 2.15 + t * 0.95;
      addDual(snowCap, tg, wireGreenMat, 18);
    }
    solidGroup.add(tg);
    return tg;
  };
  const treesL: THREE.Group[] = [];
  const treesR: THREE.Group[] = [];
  for (let i = 0; i < 8; i++) {
    treesL.push(makePine(-4.8 - (i % 2) * 1.9, -28 + i * 7.5));
    treesR.push(makePine(4.9 + (i % 2) * 2.1, -25 + i * 7.5));
  }

  // 5. VINTAGE COAL STEAM LOCOMOTIVE (z = +0.55..+4.1) + COACH (z = -3.7..+0.25)
  const train = new THREE.Group();
  solidGroup.add(train);

  // Locomotive chassis & boiler
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.36, 3.6), ironM);
  chassis.position.set(0, 0.56, 2.25);
  addDual(chassis, train, wireCyanMat, 20);

  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 2.35, 16), ironM);
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 1.32, 2.75);
  addDual(boiler, train, wireCyanMat, 18);

  // Brass boiler bands
  for (const bz of [1.95, 2.75, 3.55]) {
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.64, 0.64, 0.08, 16), brassM);
    band.rotation.x = Math.PI / 2;
    band.position.set(0, 1.32, bz);
    addDual(band, train, wireCyanMat, 22);
  }

  // Smokestack chimney + cowcatcher
  const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.72, 12), ironM);
  chimney.position.set(0, 2.18, 3.50);
  addDual(chimney, train, wireCyanMat, 18);

  const cowcatcher = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.75, 4), redIronM);
  cowcatcher.rotation.y = Math.PI / 4;
  cowcatcher.rotation.x = Math.PI / 2;
  cowcatcher.position.set(0, 0.42, 4.18);
  addDual(cowcatcher, train, wireCyanMat, 18);

  // Front Headlight
  const hlBody = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.22, 12), brassM);
  hlBody.rotation.x = Math.PI / 2; hlBody.position.set(0, 1.56, 3.98);
  addDual(hlBody, train, wireCyanMat, 20);
  const headlightGlow = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), new THREE.MeshBasicMaterial({ color: "#fff0b3" }));
  headlightGlow.position.set(0, 1.56, 4.10); headlightGlow.layers.set(NOINK);
  train.add(headlightGlow);

  // Steam Cab + Glowing Orange Firebox
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.64, 1.55, 1.15), ironM);
  cab.position.set(0, 1.50, 1.02);
  addDual(cab, train, wireCyanMat, 20);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.10, 1.30), redIronM);
  cabRoof.position.set(0, 2.30, 1.02);
  addDual(cabRoof, train, wireCyanMat, 20);

  const fireboxGlow = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.48, 0.12), new THREE.MeshBasicMaterial({ color: "#ff7714" }));
  fireboxGlow.position.set(0, 1.05, 1.58); fireboxGlow.layers.set(NOINK);
  train.add(fireboxGlow);
  const fireboxLight = new THREE.PointLight("#ff6e14", 3.5, 6.0);
  fireboxLight.position.set(0, 1.15, 1.50);
  train.add(fireboxLight);

  // Rotating Spoked Wheels + Side Coupling Rods
  const wheels: THREE.Group[] = [];
  const sideRods: THREE.Mesh[] = [];
  const wheelZ = [3.45, 2.45, 1.45, -0.35, -3.10];
  for (const wz of wheelZ) {
    for (const sx of [-0.82, 0.82]) {
      const wg = new THREE.Group(); wg.position.set(sx, 0.44, wz);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.10, 16), redIronM);
      rim.rotation.z = Math.PI / 2;
      addDual(rim, wg, wireCyanMat, 24);
      const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.56, 0.05), brassM);
      const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.56), brassM);
      wg.add(sp1, sp2);
      train.add(wg);
      wheels.push(wg);
    }
  }
  for (const sx of [-0.90, 0.90]) {
    const rod = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 2.08), brassM);
    rod.position.set(sx, 0.44, 2.45);
    addDual(rod, train, wireCyanMat, 24);
    sideRods.push(rod);
  }

  // First Coach (z = -3.7..+0.25, roof y = 2.15 where 2.5D character stands!)
  const coachBody = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.42, 3.85), coachM);
  coachBody.position.set(0, 1.36, -1.75);
  addDual(coachBody, train, wireCyanMat, 20);
  const coachRoof = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.14, 4.02), coachRoofM);
  coachRoof.position.set(0, 2.12, -1.75);
  addDual(coachRoof, train, wireCyanMat, 20);

  // Warm coach windows
  for (const wz of [-2.85, -1.75, -0.65]) {
    for (const sx of [-0.89, 0.89]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.44), new THREE.MeshBasicMaterial({ color: "#ffd88a", side: THREE.DoubleSide }));
      win.rotation.y = Math.PI / 2;
      win.position.set(sx, 1.50, wz); win.layers.set(NOINK);
      train.add(win);
    }
  }

  // 6. Particle Buffers (Falling Snow, Steam Smoke Plume, Firebox Embers — driven by particles25d.ts)
  const makePtBuf = (maxCount: number, size: number, inner: string, outer: string, opacity: number, additive = false) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(maxCount * 3), 3));
    const mat = new THREE.PointsMaterial({
      map: makeSoftCircleTex(inner, outer),
      size,
      transparent: true,
      opacity,
      depthWrite: false,
      fog: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    const pts = new THREE.Points(geo, mat);
    pts.layers.set(NOINK); pts.frustumCulled = false; pts.renderOrder = 3;
    group.add(pts);
    return pts;
  };

  const snowPoints = makePtBuf(140, 0.042, "rgba(255,255,255,0.95)", "rgba(215,236,255,0.45)", 0.85);
  const smokePoints = makePtBuf(90, 0.56, "rgba(240,245,250,0.85)", "rgba(180,192,205,0.30)", 0.48);
  const emberPoints = makePtBuf(40, 0.075, "rgba(255,190,60,1.0)", "rgba(255,90,15,0.5)", 0.90, true);

  // 7. Sleek Neon-Cyan Laser Scan Ribbon (sweeps train front-to-back at 00:09.2 without washing out frame)
  const laserMat = new THREE.MeshBasicMaterial({
    color: "#00F5D4", transparent: true, opacity: 0.85, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  });
  const laserPlane = new THREE.Mesh(new THREE.PlaneGeometry(14, 0.24), laserMat);
  laserPlane.layers.set(NOINK); laserPlane.visible = false; laserPlane.renderOrder = 5;
  group.add(laserPlane);

  return {
    group, solidGroup, wireGroup, wireCyanMat, wireGreenMat,
    sleepers, treesL, treesR, wheels, sideRods,
    fireboxLight, fireboxGlow, headlightGlow,
    snowPoints, smokePoints, emberPoints, laserPlane,
  };
}
