// Day12Short · WORLD: Reuses Exact Day 9 & Day 10 Sofa Karkhana + 2 Additional Locations
//   1. Exact Day 9/10/11 Sofa Factory ([0,0]): power-cut morning (tube lights OFF, fans stopped, cool blue-grey + warm shafts)
//   2. Modest Indian Home ([40,0]): warm afternoon room + bathroom/washing doorway (Scene 10)
//   3. Rural Road & Marigold-lit Wedding Venue / Dawat ([80,0] -> [90,0]): Scenes 11–12
import * as THREE from "three";
import { mountLight, paintedSky, palette, fog, type Light } from "../../kit/light";
import { applySiteLight, type SiteLight } from "../../kit/character/paint";
import {
  clockDialTex,
  corrugatedTinBump,
  corrugatedTinHD,
  fabricBump,
  fabricHD,
  glueTinTex,
  grassHD,
  meterBoardTex,
  rep,
  roadHD,
  woodBump,
  woodHD,
  zigzagPaverBump,
  zigzagPaverHD,
} from "../day9/paint";
import { plateFoodTex } from "../day10/paint";
import {
  BG1_BENCH,
  BG2_BENCH,
  BIKE_PARKED_AT,
  CUT_S06,
  CUT_S09,
  CUT_S09_CLOCK,
  CUT_S10_READY,
  CUT_S11,
  CUT_S11_RIDE,
  CUT_S12,
  D_SCALE,
  DISPATCH_SOFAS,
  FACTORY,
  FOAM_STACK,
  HOME,
  HOME_ORIGIN,
  HOME_TABLE,
  IMAG_ORIGIN,
  RAJU_BENCH,
  UPHOLSTERY_TABLE,
  WALL_CLOCK_AT,
  WEDDING_ORIGIN,
  WEDDING_TABLE,
  locationAt,
} from "./layout";

const INK_LINE = "#111111";
const edgeLineMat = new THREE.LineBasicMaterial({ color: INK_LINE });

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

function createYellowFoamTexture() {
  const col = makeCanvas(256, 256);
  const bump = makeCanvas(256, 256);
  const c = col.getContext("2d")!;
  const b = bump.getContext("2d")!;
  c.fillStyle = "#F5D97E";
  c.fillRect(0, 0, 256, 256);
  b.fillStyle = "#909090";
  b.fillRect(0, 0, 256, 256);
  const rng = seededRand(4044);
  for (let i = 0; i < 620; i++) {
    const x = rng() * 256;
    const y = rng() * 256;
    const r = 1 + rng() * 2.2;
    c.fillStyle = "rgba(184,148,70,0.28)";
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

function makeWallClock(teakMat: THREE.Material, steelMat: THREE.Material) {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 24), teakMat);
  rim.rotation.x = Math.PI / 2;
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.41, 24),
    new THREE.MeshBasicMaterial({ map: clockDialTex() })
  );
  dial.position.z = 0.05;
  const hourHand = new THREE.Group();
  hourHand.position.z = 0.065;
  const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.2, 0.015), new THREE.MeshBasicMaterial({ color: "#111111" }));
  hBar.position.y = 0.09;
  hourHand.add(hBar);

  const minHand = new THREE.Group();
  minHand.position.z = 0.072;
  const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.3, 0.015), new THREE.MeshBasicMaterial({ color: "#DC2626" }));
  mBar.position.y = 0.135;
  minHand.add(mBar);

  const pin = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), steelMat);
  pin.position.z = 0.08;
  g.add(rim, dial, hourHand, minHand, pin);
  return { group: g, hourHand, minHand };
}

function makeMotorcycle(trussMat: THREE.Material) {
  const g = new THREE.Group();
  const redPaint = new THREE.MeshStandardMaterial({ color: "#B91C1C", roughness: 0.35, metalness: 0.3 });
  const tireMat = new THREE.MeshStandardMaterial({ color: "#18181B", roughness: 0.85 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: "#E2E8F0", roughness: 0.25, metalness: 0.85 });
  const seatMat = new THREE.MeshStandardMaterial({ color: "#1F2937", roughness: 0.7 });

  const wheels: THREE.Group[] = [];
  for (const wx of [-0.62, 0.62]) {
    const wg = new THREE.Group();
    wg.position.set(wx, 0.3, 0);
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 10, 20), tireMat);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 14), chromeMat);
    rim.rotation.x = Math.PI / 2;
    const sp1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.04), trussMat);
    const sp2 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.42, 0.04), trussMat);
    wg.add(tire, rim, sp1, sp2);
    wheels.push(wg);
    g.add(wg);
  }
  // Frame, engine block, tank, seat, forks, handlebars, headlight
  addOutlinedMesh(g, new THREE.BoxGeometry(0.85, 0.26, 0.24), trussMat, 0, 0.46, 0);
  addOutlinedMesh(g, new THREE.BoxGeometry(0.46, 0.22, 0.26), redPaint, 0.22, 0.76, 0);
  addOutlinedMesh(g, new THREE.BoxGeometry(0.58, 0.14, 0.26), seatMat, -0.26, 0.74, 0);
  const fork = addOutlinedMesh(g, new THREE.CylinderGeometry(0.035, 0.035, 0.72, 10), chromeMat, 0.5, 0.62, 0);
  fork.rotation.z = 0.24;
  addOutlinedMesh(g, new THREE.CylinderGeometry(0.024, 0.024, 0.56, 8).rotateX(Math.PI / 2), chromeMat, 0.38, 0.96, 0);
  const hl = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 10),
    new THREE.MeshBasicMaterial({ color: "#FEF08A" })
  );
  hl.position.set(0.62, 0.84, 0);
  g.add(hl);
  const exhaust = addOutlinedMesh(g, new THREE.CylinderGeometry(0.035, 0.04, 0.72, 10).rotateZ(Math.PI / 2), chromeMat, -0.35, 0.34, 0.16);
  void exhaust;
  return { group: g, wheels };
}

export interface Day12World {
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

export function mountDay12World(scene: THREE.Scene, gl: THREE.WebGLRenderer): Day12World {
  const PAL = palette("#FFFDF7", "#3D4F63", "#F59E0B");
  PAL.skyTop.set("#6B8CAE");
  PAL.horizon.set("#C5D6E8");
  const sunDirVec: [number, number, number] = [0.62, 0.58, 0.52];
  const light: Light = mountLight(scene, gl, PAL, {
    sun: sunDirVec,
    strength: 2.2,
    fill: 1.15,
    warm: "#E2ECFA",
    skyCol: "#9FB8D4",
    groundCol: "#707A85",
  });
  const sky = paintedSky(scene, PAL, light.sunDir, { halo: 0.7 });
  fog(scene, PAL, 24, 130);

  // Reused exact Day 9 & Day 10 textures
  const paverMat = new THREE.MeshStandardMaterial({
    map: rep(zigzagPaverHD(), 4, 4),
    bumpMap: rep(zigzagPaverBump(), 4, 4),
    bumpScale: 0.035,
    roughness: 0.86,
  });
  const tinWallMat = new THREE.MeshStandardMaterial({
    map: rep(corrugatedTinHD(), 4, 2),
    bumpMap: rep(corrugatedTinBump(), 4, 2),
    bumpScale: 0.045,
    roughness: 0.72,
    metalness: 0.25,
  });
  const teakMat = new THREE.MeshStandardMaterial({
    map: woodHD("d12_teak", "#8B5A2B"),
    bumpMap: woodBump(),
    bumpScale: 0.025,
    roughness: 0.72,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: woodHD("d12_dark", "#5E3A1E"),
    bumpMap: woodBump(),
    bumpScale: 0.025,
    roughness: 0.78,
  });
  const yellowFoam = createYellowFoamTexture();
  const yellowFoamMat = new THREE.MeshStandardMaterial({
    map: yellowFoam.map,
    bumpMap: yellowFoam.bumpMap,
    bumpScale: 0.03,
    roughness: 0.92,
  });
  const fabricMats: Record<string, THREE.MeshStandardMaterial> = {
    "#1E3A5F": new THREE.MeshStandardMaterial({ map: fabricHD("d12_nv", "#1E3A5F"), bumpMap: fabricBump(), bumpScale: 0.02, roughness: 0.84 }),
    "#9E472A": new THREE.MeshStandardMaterial({ map: fabricHD("d12_tr", "#9E472A"), bumpMap: fabricBump(), bumpScale: 0.02, roughness: 0.84 }),
    "#B8862D": new THREE.MeshStandardMaterial({ map: fabricHD("d12_oc", "#B8862D"), bumpMap: fabricBump(), bumpScale: 0.02, roughness: 0.84 }),
  };
  const trussMat = new THREE.MeshStandardMaterial({ color: "#3E4752", roughness: 0.56, metalness: 0.45 });
  const shutterMat = new THREE.MeshStandardMaterial({ color: "#525D6B", roughness: 0.52, metalness: 0.45 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.3, metalness: 0.72 });
  const offBulbMat = new THREE.MeshStandardMaterial({ color: "#475569", roughness: 0.35, metalness: 0.2 });

  // =========================================================================
  // LOCATION 1: EXACT DAY 9 / DAY 10 SOFA FACTORY (POWER-CUT MORNING)
  // =========================================================================
  const factory = new THREE.Group();
  scene.add(factory);

  const fFloor = new THREE.Mesh(new THREE.PlaneGeometry(16, 14), paverMat);
  fFloor.rotation.x = -Math.PI / 2;
  fFloor.receiveShadow = true;
  factory.add(fFloor);

  // Exterior morning courtyard outside open LEFT (-X) shutter
  const extStreet = new THREE.Mesh(
    new THREE.PlaneGeometry(70, 70),
    new THREE.MeshStandardMaterial({ color: "#888E96", roughness: 0.92 })
  );
  extStreet.rotation.x = -Math.PI / 2;
  extStreet.position.set(-28, -0.02, 0);
  extStreet.receiveShadow = true;
  factory.add(extStreet);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.38, 2.35, 30), new THREE.MeshStandardMaterial({ color: "#9A5B44", roughness: 0.88 }), -14.2, 1.18, 0);

  // Back wall & Right wall with two HIGH dusty windows
  addOutlinedMesh(factory, new THREE.BoxGeometry(15.2, FACTORY.wallH, 0.25), tinWallMat, 0, FACTORY.wallH / 2, FACTORY.minZ - 0.12, false, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 3.1, 12.8), tinWallMat, FACTORY.maxX, 1.55, 0, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 0.55, 12.8), tinWallMat, FACTORY.maxX, 4.68, 0, true, true);
  for (const wz of [-5.5, -1.2, 4.2]) {
    const wLen = wz === -5.5 ? 2.2 : wz === -1.2 ? 3.2 : 4.2;
    addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, 1.35, wLen), tinWallMat, FACTORY.maxX, 3.77, wz, true, true);
  }
  const winGlowMat = new THREE.MeshBasicMaterial({ color: "#D6E8F8", transparent: true, opacity: 0.72 });
  for (const winZ of [-3.6, 1.25]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.3), winGlowMat);
    pane.rotation.y = -Math.PI / 2;
    pane.position.set(FACTORY.maxX - 0.14, 3.77, winZ);
    factory.add(pane);
    for (let gz = -0.6; gz <= 0.6; gz += 0.4) {
      addOutlinedMesh(factory, new THREE.BoxGeometry(0.06, 1.32, 0.04), trussMat, FACTORY.maxX - 0.12, 3.77, winZ + gz, false, false);
    }
  }

  // Left wall: open roll-up shutter bay (z = -3.4..1.6) + closed dispatch bay
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 2.8), tinWallMat, FACTORY.minX, FACTORY.wallH / 2, -4.8, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.25, FACTORY.wallH, 4.6), tinWallMat, FACTORY.minX, FACTORY.wallH / 2, 3.9, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.26, 1.55, 5.0), shutterMat, FACTORY.shutterX, 4.02, -0.9, true, true);
  addOutlinedMesh(factory, new THREE.BoxGeometry(0.14, 2.8, 2.3), shutterMat, FACTORY.minX + 0.18, 1.4, 3.15, true, true);

  // Pitched steel roof trusses + UNLIT overhead tube lights (OFF during power outage!) + STOPPED ceiling fans
  const roofGroup = new THREE.Group();
  roofGroup.position.set(0, 4.95, 0);
  roofGroup.rotation.z = 0.055;
  factory.add(roofGroup);
  addOutlinedMesh(roofGroup, new THREE.BoxGeometry(15.6, 0.14, 12.8), trussMat, 0, 0.22, 0, false, false);
  for (const tz of [-4.2, -1.4, 1.4, 4.2]) {
    addOutlinedMesh(roofGroup, new THREE.BoxGeometry(15.2, 0.22, 0.18), trussMat, 0, 0.04, tz, false, false);
    // Tube light OFF (dark unlit grey tube)
    addOutlinedMesh(roofGroup, new THREE.BoxGeometry(1.65, 0.08, 0.12), offBulbMat, -1.4, -0.1, tz, false, false);
    addOutlinedMesh(roofGroup, new THREE.BoxGeometry(1.65, 0.08, 0.12), offBulbMat, 2.2, -0.1, tz, false, false);
  }
  // Stopped ceiling fans (power cut)
  for (const [fx, fz] of [[-1.6, -0.4], [2.2, -0.4]] as const) {
    addOutlinedMesh(factory, new THREE.CylinderGeometry(0.03, 0.03, 0.72, 8), trussMat, fx, 4.58, fz, false, false);
    for (let b = 0; b < 3; b++) {
      const blade = addOutlinedMesh(factory, new THREE.BoxGeometry(0.56, 0.025, 0.12), offBulbMat, fx, 4.22, fz, false, false);
      blade.rotation.y = (b * Math.PI * 2) / 3 + 0.35;
      blade.position.x += Math.cos(blade.rotation.y) * 0.28;
      blade.position.z -= Math.sin(blade.rotation.y) * 0.28;
    }
  }

  // Factory signage, electrical meter board, glue tins (reused from Day 9)
  const mainSign = new THREE.Mesh(
    new THREE.PlaneGeometry(3.6, 1.05),
    new THREE.MeshBasicMaterial({ map: createSignTexture("SOFA MANUFACTURING UNIT", "HANDCRAFTED FRAMES & UPHOLSTERY", "#1E3A5F", "#FFFDF7", "#F59E0B") })
  );
  mainSign.position.set(-2.2, 3.65, FACTORY.minZ + 0.04);
  factory.add(mainSign);

  const meterFace = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.5), new THREE.MeshBasicMaterial({ map: meterBoardTex() }));
  meterFace.position.set(4.55, 1.72, FACTORY.minZ + 0.05);
  factory.add(meterFace);

  for (const [gx, gz, label, bg, acc] of [
    [-3.55, 1.35, "FEVICOL", "#2b5c9e", "#e03131"],
    [-3.20, 1.52, "DENDRITE", "#e6a825", "#c92a2a"],
  ] as const) {
    const tin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.3, 14),
      new THREE.MeshBasicMaterial({ map: glueTinTex(label, bg, acc) })
    );
    tin.position.set(gx, 0.15, gz);
    factory.add(tin);
  }

  // Open-slat wooden sofa skeleton stations
  buildSofaFrameStation(factory, RAJU_BENCH, darkWoodMat, teakMat);
  buildSofaFrameStation(factory, BG1_BENCH, darkWoodMat, teakMat);
  buildSofaFrameStation(factory, BG2_BENCH, darkWoodMat, teakMat);

  // Unpacked & opened foam + fabric prop on Raju's bench (becomes visible in Scene 06..09)
  const workProps = new THREE.Group();
  const benchFoam = addOutlinedMesh(workProps, new THREE.BoxGeometry(0.88, 0.12, 0.44), yellowFoamMat, RAJU_BENCH.at[0] - 0.15, RAJU_BENCH.h + 0.16, RAJU_BENCH.at[1]);
  const benchCloth = addOutlinedMesh(workProps, new THREE.CylinderGeometry(0.08, 0.08, 0.46, 12).rotateX(Math.PI / 2), fabricMats["#1E3A5F"], RAJU_BENCH.at[0] + 0.42, RAJU_BENCH.h + 0.12, RAJU_BENCH.at[1] + 0.12);
  void benchFoam; void benchCloth;
  workProps.visible = false;
  factory.add(workProps);

  // Center Yellow PU Foam Sheets & Roll Stack
  for (let i = 0; i < 4; i++) {
    addOutlinedMesh(
      factory,
      new THREE.BoxGeometry(FOAM_STACK.w - i * 0.04, 0.16, FOAM_STACK.d - i * 0.03),
      yellowFoamMat,
      FOAM_STACK.at[0],
      0.08 + i * 0.165,
      FOAM_STACK.at[1]
    );
  }
  addOutlinedMesh(factory, new THREE.CylinderGeometry(0.22, 0.22, 0.95, 14).rotateZ(Math.PI / 2), yellowFoamMat, FOAM_STACK.at[0], 0.88, FOAM_STACK.at[1]);

  // Midground Upholstery Worktable w/ Cloth Rolls
  const ux = UPHOLSTERY_TABLE.at[0], uz = UPHOLSTERY_TABLE.at[1], uh = UPHOLSTERY_TABLE.h;
  addOutlinedMesh(factory, new THREE.BoxGeometry(UPHOLSTERY_TABLE.w, uh - 0.08, UPHOLSTERY_TABLE.d), darkWoodMat, ux, (uh - 0.08) / 2, uz);
  addOutlinedMesh(factory, new THREE.BoxGeometry(UPHOLSTERY_TABLE.w + 0.06, 0.08, UPHOLSTERY_TABLE.d + 0.06), teakMat, ux, uh - 0.04, uz);
  for (const [bx, col] of [[-0.4, "#1E3A5F"], [0.0, "#9E472A"], [0.4, "#B8862D"]] as const) {
    addOutlinedMesh(factory, new THREE.CylinderGeometry(0.11, 0.11, 0.52, 12).rotateX(Math.PI / 2), fabricMats[col], ux + bx, uh + 0.11, uz);
  }

  // Finished Sofas near left dispatch bay
  for (const [sx, sz, col] of DISPATCH_SOFAS) {
    const fMat = fabricMats[col] ?? fabricMats["#1E3A5F"];
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.38, 0.36, 0.78), fMat, sx, 0.18, sz);
    addOutlinedMesh(factory, new THREE.BoxGeometry(1.38, 0.44, 0.2), fMat, sx, 0.56, sz - 0.27);
  }

  // Working Wall Clock (shows ~1:15 in morning -> 3:00 PM in Scene 09!)
  const wallClock = makeWallClock(teakMat, steelMat);
  wallClock.group.position.set(...WALL_CLOCK_AT);
  factory.add(wallClock.group);

  // Warm morning daylight shafts entering through open left shutter & dusty high right windows
  const beamMat = new THREE.MeshBasicMaterial({
    color: "#FFF2CE",
    transparent: true,
    opacity: 0.09,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (const winZ of [-3.6, 1.25]) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.8), beamMat);
    beam.position.set(4.6, 2.5, winZ);
    beam.rotation.z = -0.52;
    factory.add(beam);
  }
  const shutterBeam = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.2), beamMat);
  shutterBeam.position.set(-4.6, 2.1, -0.8);
  shutterBeam.rotation.z = 0.46;
  factory.add(shutterBeam);

  // Green Neem Tree outside open LEFT Shutter
  const neemTree = new THREE.Group();
  neemTree.position.set(-9.8, 0, -1.6);
  factory.add(neemTree);
  const barkMat = new THREE.MeshStandardMaterial({ map: woodHD("d12_bark", "#4B3621"), roughness: 0.94 });
  addOutlinedMesh(neemTree, new THREE.CylinderGeometry(0.18, 0.3, 2.6, 12), barkMat, 0, 1.3, 0);
  const leafShades = ["#2D5A27", "#4A7C32", "#6B9E44"].map((col) => new THREE.MeshStandardMaterial({ color: col, roughness: 0.84 }));
  const clRng = seededRand(5055);
  for (let i = 0; i < 16; i++) {
    const ang = (i / 16) * Math.PI * 2 + clRng() * 0.35;
    const rad = i < 6 ? 0.45 + clRng() * 0.4 : 0.85 + clRng() * 0.75;
    const mesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46 + clRng() * 0.32, 1), leafShades[i % 3]);
    mesh.position.set(Math.cos(ang) * rad, 2.85 + (i < 6 ? 0.8 : 0.25) + clRng() * 0.6, Math.sin(ang) * rad);
    mesh.scale.set(1.15, 0.82, 1.05);
    neemTree.add(mesh);
  }

  // =========================================================================
  // LOCATION 1b: WARM-AMBER IMAGINATION BEAT ([120, 0], Scene 05b)
  // =========================================================================
  const imagination = new THREE.Group();
  imagination.visible = false;
  scene.add(imagination);
  const [ix0, iz0] = IMAG_ORIGIN;
  const imagFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: "#B45309", roughness: 0.75 })
  );
  imagFloor.rotation.x = -Math.PI / 2;
  imagFloor.position.set(ix0, 0, iz0);
  imagination.add(imagFloor);
  const imagBack = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 6),
    new THREE.MeshBasicMaterial({ color: "#F59E0B" })
  );
  imagBack.position.set(ix0, 2.8, iz0 - 3.6);
  imagination.add(imagBack);
  // Marigold & glowing cash aura spheres
  for (let i = 0; i < 12; i++) {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 10, 10),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? "#FDE047" : "#FB923C" })
    );
    orb.position.set(ix0 - 2.2 + i * 0.4, 2.25 + 0.15 * Math.sin(i), iz0 - 2.2);
    imagination.add(orb);
  }

  // =========================================================================
  // LOCATION 2: MODEST INDIAN HOME ([40, 0], Scene 10)
  // =========================================================================
  const home = new THREE.Group();
  home.visible = false;
  scene.add(home);
  const [hx0, hz0] = HOME_ORIGIN;
  const hWallMat = new THREE.MeshStandardMaterial({ color: "#F5E6D3", roughness: 0.88 });
  const hFloorMat = new THREE.MeshStandardMaterial({ color: "#C9B9A6", roughness: 0.85 });
  const hFloor = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 8.5), hFloorMat);
  hFloor.rotation.x = -Math.PI / 2;
  hFloor.position.set(hx0, 0, hz0);
  hFloor.receiveShadow = true;
  home.add(hFloor);

  addOutlinedMesh(home, new THREE.BoxGeometry(7.8, HOME.wallH, 0.22), hWallMat, hx0, HOME.wallH / 2, HOME.minZ, false, true);
  addOutlinedMesh(home, new THREE.BoxGeometry(0.22, HOME.wallH, 7.8), hWallMat, HOME.minX, HOME.wallH / 2, hz0, false, true);
  addOutlinedMesh(home, new THREE.BoxGeometry(0.22, HOME.wallH, 7.8), hWallMat, HOME.maxX, HOME.wallH / 2, hz0, false, true);

  // Bathroom / washing doorway on back-right wall
  addOutlinedMesh(home, new THREE.BoxGeometry(1.15, 2.25, 0.12), darkWoodMat, hx0 + 1.8, 1.125, HOME.minZ + 0.14);
  const bathInside = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), new THREE.MeshBasicMaterial({ color: "#BAE6FD" }));
  bathInside.position.set(hx0 + 1.8, 1.08, HOME.minZ + 0.21);
  home.add(bathInside);

  // Dining table & warm afternoon light
  addOutlinedMesh(home, new THREE.BoxGeometry(HOME_TABLE.w, 0.06, HOME_TABLE.d), teakMat, HOME_TABLE.at[0], HOME_TABLE.h, HOME_TABLE.at[1]);
  for (const lx of [-0.5, 0.5]) {
    for (const lz of [-0.28, 0.28]) {
      addOutlinedMesh(home, new THREE.BoxGeometry(0.07, HOME_TABLE.h, 0.07), darkWoodMat, HOME_TABLE.at[0] + lx, HOME_TABLE.h / 2, HOME_TABLE.at[1] + lz);
    }
  }
  const homeLight = new THREE.PointLight("#FFB74D", 2.8, 12, 1.0);
  homeLight.position.set(hx0, 2.6, hz0 + 0.5);
  home.add(homeLight);

  // Water splash droplets for Scene 10b bathroom transition
  const splashGroup = new THREE.Group();
  const splashDrops: THREE.Mesh[] = [];
  const dropMat = new THREE.MeshBasicMaterial({ color: "#BAE6FD", transparent: true, opacity: 0.85 });
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), dropMat);
    d.position.set(hx0 + 0.6 + (i % 4) * 0.14 - 0.2, 1.0 + Math.floor(i / 4) * 0.12, hz0 + 0.35);
    splashGroup.add(d);
    splashDrops.push(d);
  }
  splashGroup.visible = false;
  home.add(splashGroup);

  // =========================================================================
  // LOCATION 3: RURAL ROAD & MARIGOLD-LIT WEDDING VENUE / DAWAT (Scenes 11–12)
  // =========================================================================
  const outdoor = new THREE.Group();
  outdoor.visible = false;
  scene.add(outdoor);

  const oGrass = new THREE.Mesh(
    new THREE.PlaneGeometry(60, 40),
    new THREE.MeshStandardMaterial({ map: rep(grassHD(), 12, 8), roughness: 0.92 })
  );
  oGrass.rotation.x = -Math.PI / 2;
  oGrass.position.set(82, -0.02, 0);
  oGrass.receiveShadow = true;
  outdoor.add(oGrass);

  const villageRoad = new THREE.Mesh(
    new THREE.PlaneGeometry(24, 4.4),
    new THREE.MeshStandardMaterial({ map: rep(roadHD(false), 6, 1), roughness: 0.88 })
  );
  villageRoad.rotation.x = -Math.PI / 2;
  villageRoad.position.set(78, 0.0, 0.0);
  villageRoad.receiveShadow = true;
  outdoor.add(villageRoad);

  // Tree-lined rural village road
  for (const [tx, tz] of [[73.5, -3.2], [77.5, -3.4], [81.5, -3.2], [84.5, -3.5]] as const) {
    addOutlinedMesh(outdoor, new THREE.CylinderGeometry(0.16, 0.24, 2.2, 10), barkMat, tx, 1.1, tz);
    for (let k = 0; k < 4; k++) {
      const foliage = new THREE.Mesh(new THREE.DodecahedronGeometry(0.75, 1), leafShades[k % 3]);
      foliage.position.set(tx + (k - 1.5) * 0.35, 2.55 + (k % 2) * 0.3, tz + (k % 2 - 0.5) * 0.3);
      outdoor.add(foliage);
    }
  }

  // Mistri's Motorcycle
  const moto = makeMotorcycle(trussMat);
  moto.group.position.set(BIKE_PARKED_AT[0], 0, BIKE_PARKED_AT[1]);
  outdoor.add(moto.group);

  // Traditional Indian Evening Wedding Venue / Dawat ([90, 0])
  const [wx0, wz0] = WEDDING_ORIGIN;
  const weddingCourtyard = new THREE.Mesh(
    new THREE.PlaneGeometry(11, 10),
    new THREE.MeshStandardMaterial({ color: "#7C2D12", roughness: 0.88 })
  );
  weddingCourtyard.rotation.x = -Math.PI / 2;
  weddingCourtyard.position.set(wx0, 0.01, wz0);
  outdoor.add(weddingCourtyard);

  // Mandap poles + Marigold (genda) flower garlands + fairy lights
  const marigoldOrange = new THREE.MeshBasicMaterial({ color: "#F97316" });
  const marigoldYellow = new THREE.MeshBasicMaterial({ color: "#FACC15" });
  const fairyGlowMat = new THREE.MeshBasicMaterial({ color: "#FEF08A" });
  for (const [px, pz] of [[wx0 - 3.2, wz0 - 2.6], [wx0 + 3.2, wz0 - 2.6], [wx0 - 3.2, wz0 + 2.6], [wx0 + 3.2, wz0 + 2.6]] as const) {
    addOutlinedMesh(outdoor, new THREE.CylinderGeometry(0.08, 0.08, 3.2, 10), new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.6 }), px, 1.6, pz);
  }
  // Draped marigold garlands + fairy lights across back & sides
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const gx = wx0 - 3.2 + t * 6.4;
    const sag = 0.45 * Math.sin(t * Math.PI);
    const flower = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), i % 2 === 0 ? marigoldOrange : marigoldYellow);
    flower.position.set(gx, 2.85 - sag, wz0 - 2.6);
    outdoor.add(flower);
    const fairy = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), fairyGlowMat);
    fairy.position.set(gx, 2.98 - sag * 0.7, wz0 - 2.55);
    outdoor.add(fairy);
  }

  // Dawat Banquet Table + Food Plates (reusing Day 10 plateFoodTex!) + Tumblers
  const wtMat = new THREE.MeshStandardMaterial({ color: "#FFFBEB", roughness: 0.65 });
  addOutlinedMesh(outdoor, new THREE.BoxGeometry(WEDDING_TABLE.w, 0.08, WEDDING_TABLE.d), wtMat, WEDDING_TABLE.at[0], WEDDING_TABLE.h, WEDDING_TABLE.at[1]);
  for (const lx of [-1.2, 1.2]) {
    for (const lz of [-0.32, 0.32]) {
      addOutlinedMesh(outdoor, new THREE.BoxGeometry(0.07, WEDDING_TABLE.h, 0.07), darkWoodMat, WEDDING_TABLE.at[0] + lx, WEDDING_TABLE.h / 2, WEDDING_TABLE.at[1] + lz);
    }
  }
  const foodPlateMat = new THREE.MeshBasicMaterial({ map: plateFoodTex() });
  for (const [px, pz] of [
    [WEDDING_TABLE.at[0], WEDDING_TABLE.at[1] + 0.18],
    [WEDDING_TABLE.at[0] - 0.9, WEDDING_TABLE.at[1] - 0.18],
    [WEDDING_TABLE.at[0] + 0.9, WEDDING_TABLE.at[1] - 0.18],
  ] as const) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.02, 16), foodPlateMat);
    plate.position.set(px, WEDDING_TABLE.h + 0.05, pz);
    outdoor.add(plate);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.03, 0.11, 10), steelMat);
    glass.position.set(px + 0.22, WEDDING_TABLE.h + 0.095, pz);
    outdoor.add(glass);
  }
  const weddingLight = new THREE.PointLight("#FDBA74", 3.2, 16, 1.0);
  weddingLight.position.set(wx0, 2.8, wz0 + 0.5);
  outdoor.add(weddingLight);

  const chars = new THREE.Group();
  chars.scale.setScalar(D_SCALE);
  scene.add(chars);

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    const loc = locationAt(frame);
    factory.visible = loc === "factory";
    imagination.visible = loc === "imagination";
    home.visible = loc === "home";
    outdoor.visible = loc === "road" || loc === "wedding";
    sky.visible = loc === "factory" || loc === "road" || loc === "wedding";

    workProps.visible = frame >= CUT_S06 && frame < CUT_S09_CLOCK + 60;

    // Wall clock hands: morning (~9:15) -> 3:00 PM at Scene 09b!
    if (frame >= CUT_S09_CLOCK) {
      wallClock.hourHand.rotation.z = -(3 / 12) * Math.PI * 2;
      wallClock.minHand.rotation.z = 0;
    } else if (frame >= CUT_S09) {
      const p = (frame - CUT_S09) / Math.max(1, CUT_S09_CLOCK - CUT_S09);
      wallClock.hourHand.rotation.z = -((1.5 + 1.5 * p) / 12) * Math.PI * 2;
      wallClock.minHand.rotation.z = -p * Math.PI * 2;
    } else {
      wallClock.hourHand.rotation.z = -(9.25 / 12) * Math.PI * 2;
      wallClock.minHand.rotation.z = -(0.25) * Math.PI * 2;
    }

    // Water splash droplets in Scene 10b
    splashGroup.visible = frame >= CUT_S10_READY && frame < CUT_S11;
    if (splashGroup.visible) {
      const t = (frame - CUT_S10_READY) / 15;
      splashDrops.forEach((d, idx) => {
        d.position.y = 1.0 + 0.4 * Math.abs(Math.sin(t * 3 + idx * 0.4));
      });
    }

    // Motorcycle position & wheel rotation in Scene 11
    if (loc === "road") {
      if (frame < CUT_S11_RIDE) {
        moto.group.position.set(BIKE_PARKED_AT[0], 0, BIKE_PARKED_AT[1]);
        moto.wheels.forEach((w) => { w.rotation.z = 0; });
      } else {
        const t = Math.min(1, (frame - CUT_S11_RIDE) / Math.max(1, CUT_S12 - CUT_S11_RIDE - 1));
        const bx = 76.8 + (83.2 - 76.8) * t;
        moto.group.position.set(bx, 0, 0.0);
        moto.wheels.forEach((w) => { w.rotation.z = -t * Math.PI * 10; });
      }
    }

    // Lighting per location
    if (loc === "factory") {
      // Cool blue-grey power-cut morning light + warm daylight shafts
      PAL.skyTop.set("#6B8CAE");
      PAL.horizon.set("#C5D6E8");
      light.sun.intensity = 2.05;
      light.sky.intensity = 1.15;
    } else if (loc === "imagination") {
      light.sun.intensity = 2.4;
      light.sky.intensity = 1.25;
    } else if (loc === "home") {
      light.sun.intensity = 1.7;
      light.sky.intensity = 1.15;
    } else if (loc === "road") {
      // Golden hour
      PAL.skyTop.set("#4B648A");
      PAL.horizon.set("#FDBA74");
      light.sun.intensity = 2.6;
      light.sky.intensity = 1.2;
    } else {
      // Evening wedding venue
      PAL.skyTop.set("#1E293B");
      PAL.horizon.set("#475569");
      light.sun.intensity = 1.35;
      light.sky.intensity = 0.85;
    }

    light.fit(cam, 38, 10);

    const keyDir: [number, number, number] = [0.58, 0.64, 0.5];
    let site: SiteLight;
    if (loc === "factory") {
      site = {
        color: "#E4EEFA",
        ambient: "#8BA3BE",
        lamps: [
          { pos: [FACTORY.shutterX + 0.8, 2.2, -0.8], color: "#FFE8B8", strength: 0.95, reach: 7.2 },
          { pos: [FACTORY.maxX - 0.8, 3.4, -1.2], color: "#D6E8F8", strength: 0.7, reach: 6.5 },
        ],
      };
    } else if (loc === "imagination") {
      site = {
        color: "#FDE68A",
        ambient: "#D97706",
        lamps: [{ pos: [ix0, 2.4, iz0 + 1.2], color: "#FBBF24", strength: 1.4, reach: 8.0 }],
      };
    } else if (loc === "home") {
      site = {
        color: "#FFF4E0",
        ambient: "#E2C098",
        lamps: [{ pos: [hx0, 2.5, hz0 + 0.5], color: "#FFB74D", strength: 1.15, reach: 7.0 }],
      };
    } else if (loc === "road") {
      site = {
        color: "#FDBA74",
        ambient: "#B4836B",
        lamps: [{ pos: [78, 3.0, 2.0], color: "#FDE047", strength: 0.9, reach: 10.0 }],
      };
    } else {
      site = {
        color: "#FDE68A",
        ambient: "#9A6B4C",
        lamps: [
          { pos: [wx0, 2.8, wz0 + 0.6], color: "#F59E0B", strength: 1.35, reach: 9.0 },
          { pos: [wx0 - 2.2, 2.6, wz0 - 1.5], color: "#FB923C", strength: 0.9, reach: 7.0 },
        ],
      };
    }

    return {
      keyDir,
      site,
      shadow: loc === "wedding" ? "#2A1F2B" : "#344152",
      shadowStrength: 0.34,
      shadowLength: loc === "road" ? 1.35 : 1.05,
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
