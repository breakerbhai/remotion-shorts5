// 3D World builder for Day3IndiaKiFauj:
// - Exact Day 1 & Day 2 arid border battlefield + expanded ground/fence/watchtowers
// - Hero Jawan (@indiakifauj) with VO_RMS lip-sync + Featured Followers
// - 10,406 Indian Army (342 detailed front jawans + 10,064 lightweight instanced jawans, all with unique @username banners)
// - Expanded Enemy Force (280 instanced infantry, 6 enemy tanks, 5 enemy fighter jets)
// - Indian Military Kit: Arjun Tank (tank.ts), S-400 + BrahMos & Agni-5 (missile.ts), Twin Rafales (rafaleJet.ts), B-2 Bomber (b2Bomber.ts)
import * as THREE from "three";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import {
  createB2Bomber,
  createBattlefield,
  createFighterJet,
  createIndianTank,
  createMissile,
  createRafaleJet,
  getBattlefieldGroundHeight,
  periodicBlink,
  renderSoldier,
  talk,
  updateB2Bomber,
  updateRafaleJet,
  type B2BomberController,
  type FighterJetHandle,
  type MissileHandle,
  type RafaleJetController,
  type SoldierBrowMood,
  type SoldierLoadout,
  type SoldierPose,
  type TankHandle,
} from "../../kit/military";
import {
  CHEST_PLATE_Y,
  computeDay3ArmyPlan,
  createBackgroundArmy10k,
  createFrontCrowdWithChestNameplates,
  type Day3ArmyPlan,
  type NpcEntry,
} from "./crowdLayout";
import { createDay3Fx, type Day3FxHandle } from "./fx";
import {
  AGNI5_POS,
  CUTS,
  ENEMY_TANK_POSITIONS,
  HERO_POS,
  LAUNCHPAD_POS,
  TANK_INDIA_POS,
  b2BomberPosAt,
  rafaleLeadPosAt,
} from "./timeline";
import { VO_RMS } from "./voRms";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const smooth = (t: number) => {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
};

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function makeEnemyFlagTexture(kind: "china" | "pakistan"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext("2d")!;

  const drawStar = (sx: number, sy: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const rad = k % 2 === 0 ? r : r * 0.42;
      const a = -Math.PI / 2 + (k * Math.PI) / 5;
      const px = sx + Math.cos(a) * rad;
      const py = sy + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  };

  if (kind === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, 66, 160);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(66, 0, 190, 160);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(162, 80, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(174, 72, 30, 0, Math.PI * 2);
    ctx.fill();
    drawStar(184, 65, 13, "#FFFFFF");
  } else {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(0, 0, 256, 160);
    drawStar(48, 44, 22, "#FFDE00");
    for (const [sx, sy] of [
      [84, 22],
      [96, 40],
      [96, 62],
      [82, 80],
    ] as const) {
      drawStar(sx, sy, 8.5, "#FFDE00");
    }
  }
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 156);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeLaunchpadSignTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#18181B";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = "#22C55E";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = "#4ADE80";
  ctx.font = "900 32px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("AIR DEFENCE ONLINE", 256, 64);

  ctx.fillStyle = "#FACC15";
  ctx.font = "900 28px Arial Black, Impact, sans-serif";
  ctx.fillText("S-400 + BRAHMOS + RAFALE", 256, 116);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 23px Arial, sans-serif";
  ctx.fillText("SUDARSHAN CHAKRA ACTIVE", 256, 158);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeGoldenJasoosTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, "#78350F");
  grad.addColorStop(0.3, "#FDE047");
  grad.addColorStop(0.55, "#F59E0B");
  grad.addColorStop(0.8, "#FEF08A");
  grad.addColorStop(1, "#92400E");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 12;
  ctx.strokeRect(8, 8, 496, 240);
  ctx.strokeStyle = "#FFFBEB";
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, 476, 220);

  ctx.fillStyle = "#111111";
  ctx.font = "900 54px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOLDEN JASOOS", 256, 112);

  ctx.fillStyle = "#7F1D1D";
  ctx.font = "900 28px Arial Black, sans-serif";
  ctx.fillText("SHARE + RED HEARTS", 256, 178);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeStormCloudTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 64, 12, 128, 64, 120);
  g.addColorStop(0, "rgba(24, 30, 42, 0.92)");
  g.addColorStop(0.55, "rgba(38, 48, 64, 0.65)");
  g.addColorStop(1, "rgba(38, 48, 64, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Day3WorldHandle {
  root: THREE.Group;
  plan: Day3ArmyPlan;
  enemyTankCount: number;
  enemyJetCount: number;
  enemyInfantryCount: number;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function createDay3World(scene: THREE.Scene): Day3WorldHandle {
  const npcs = npcsData as NpcEntry[];
  const followers = followersData as string[];
  const plan = computeDay3ArmyPlan(npcs, followers);

  const root = new THREE.Group();
  root.name = "Day3IndiaKiFaujWorld";
  scene.add(root);

  const defaultFogColor = new THREE.Color("#C9B491");
  const stormFogColor = new THREE.Color("#2D3748");
  const whisperFogColor = new THREE.Color("#261116");
  const sceneFog = new THREE.Fog("#C9B491", plan.fogNear, plan.fogFar);
  scene.fog = sceneFog;

  const hemi = new THREE.HemisphereLight("#FFF3D6", "#6D5B42", 0.98);
  root.add(hemi);

  const sun = new THREE.DirectionalLight("#FFE7BA", 1.85);
  sun.position.set(22, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = plan.fogFar;
  sun.shadow.camera.left = -36;
  sun.shadow.camera.right = 36;
  sun.shadow.camera.top = 36;
  sun.shadow.camera.bottom = -36;
  root.add(sun);

  const rimLight = new THREE.DirectionalLight("#FFB74D", 0.72);
  rimLight.position.set(8, 7, -14);
  root.add(rimLight);

  const jasoosSpot = new THREE.PointLight("#EF4444", 0, 14, 1.5);
  jasoosSpot.position.set(HERO_POS[0], 3.2, HERO_POS[1] + 2.4);
  root.add(jasoosSpot);

  // 1. Exact Locked Arid Border Battlefield from Day 1 & Day 2
  const battlefield = createBattlefield({
    showWatchtower: true,
    showTiranga: true,
    showOutpostTents: true,
    dustIntensity: 0.55,
    inkOutlines: true,
  });
  // Disable battlefield's inner 220m sky dome so our expanded skyRadius (>=560m) never clips the 10,406 army
  battlefield.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.SphereGeometry) {
      obj.visible = false;
    }
  });
  root.add(battlefield.group);

  // 2. Expanded Ground Field & Sky Dome sized for 10,406 Army + Larger Enemy Force
  const extGeo = new THREE.PlaneGeometry(plan.campGroundWidth, plan.campGroundDepth, 128, 128);
  extGeo.rotateX(-Math.PI / 2);
  extGeo.translate(0, -0.02, plan.campCenterZ);
  const extPos = extGeo.getAttribute("position");
  for (let i = 0; i < extPos.count; i++) {
    const px = extPos.getX(i);
    const pz = extPos.getZ(i);
    extPos.setY(i, getBattlefieldGroundHeight(px, pz) - 0.015);
  }
  extPos.needsUpdate = true;
  extGeo.computeVertexNormals();

  const extGroundMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: battlefield.textures.groundMap,
    bumpMap: battlefield.textures.groundBump,
    bumpScale: 0.065,
    roughnessMap: battlefield.textures.groundRoughness,
    roughness: 0.92,
    metalness: 0.03,
  });
  const extGround = new THREE.Mesh(extGeo, extGroundMat);
  extGround.receiveShadow = true;
  root.add(extGround);

  const expandedSkyGeo = new THREE.SphereGeometry(plan.skyRadius, 32, 20);
  const expandedSkyMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: battlefield.textures.skyMap,
    side: THREE.BackSide,
    fog: false,
  });
  const expandedSky = new THREE.Mesh(expandedSkyGeo, expandedSkyMat);
  root.add(expandedSky);

  // Extended Border Fence, Barbed Wire, Trenches & Flank Watchtowers beyond [-28..+28]
  const fenceZ = (x: number) => -12.5 - x * 0.14;
  const rustMat = new THREE.MeshStandardMaterial({ color: "#4A3B2C", roughness: 0.78, metalness: 0.62 });
  const extConcreteMat = new THREE.MeshStandardMaterial({ color: "#8E8472", roughness: 0.9, metalness: 0.05 });
  const extSandbagMat = new THREE.MeshStandardMaterial({
    map: battlefield.textures.sandbagMap,
    bumpMap: battlefield.textures.sandbagBump,
    bumpScale: 0.03,
    roughness: 0.94,
  });

  const extFencePosts: Array<[number, number]> = [];
  for (let x = -91; x <= -31.5; x += 3.5) extFencePosts.push([x, fenceZ(x)]);
  for (let x = 31.5; x <= 91; x += 3.5) extFencePosts.push([x, fenceZ(x)]);
  const extPostGeo = new THREE.BoxGeometry(0.1, 1.6, 0.1);
  const extPostInst = new THREE.InstancedMesh(extPostGeo, rustMat, extFencePosts.length);
  const fenceDummy = new THREE.Object3D();
  for (let i = 0; i < extFencePosts.length; i++) {
    const [fx, fz] = extFencePosts[i];
    const fy = getBattlefieldGroundHeight(fx, fz);
    fenceDummy.position.set(fx, fy + 0.78, fz);
    fenceDummy.rotation.set(0.06, 0.14, 0.03);
    fenceDummy.scale.set(1, 1, 1);
    fenceDummy.updateMatrix();
    extPostInst.setMatrixAt(i, fenceDummy.matrix);
  }
  extPostInst.instanceMatrix.needsUpdate = true;
  root.add(extPostInst);

  // Extended wire strands & defensive trench berms on left/right flanks
  const extGeosToDispose: THREE.BufferGeometry[] = [extPostGeo];
  for (const [xStart, xEnd] of [
    [-91, -28],
    [28, 91],
  ] as const) {
    for (const wh of [0.42, 0.85, 1.28]) {
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 12; s++) {
        const px = THREE.MathUtils.lerp(xStart, xEnd, s / 12);
        const pz = fenceZ(px);
        pts.push(new THREE.Vector3(px, getBattlefieldGroundHeight(px, pz) + wh, pz));
      }
      const wGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.02, 4, false);
      extGeosToDispose.push(wGeo);
      root.add(new THREE.Mesh(wGeo, rustMat));
    }
    // Trench parapet berm behind extended wire
    const bermGeo = new THREE.BoxGeometry(62, 0.85, 1.45);
    extGeosToDispose.push(bermGeo);
    const bx = (xStart + xEnd) * 0.5;
    const bz = fenceZ(bx) + 3.2;
    const berm = new THREE.Mesh(bermGeo, extSandbagMat);
    berm.position.set(bx, getBattlefieldGroundHeight(bx, bz) + 0.35, bz);
    berm.rotation.y = 0.14;
    berm.receiveShadow = true;
    root.add(berm);
  }

  // Two additional border flank watchtowers
  const flankTowerLegGeo = new THREE.BoxGeometry(0.14, 5.6, 0.14);
  const flankTowerDeckGeo = new THREE.BoxGeometry(2.3, 0.2, 2.3);
  const flankTowerCabGeo = new THREE.BoxGeometry(2.05, 0.9, 2.05);
  const flankTowerRoofGeo = new THREE.BoxGeometry(2.6, 0.12, 2.6);
  extGeosToDispose.push(flankTowerLegGeo, flankTowerDeckGeo, flankTowerCabGeo, flankTowerRoofGeo);
  for (const [wx, wz] of [
    [-38.0, -7.2],
    [36.0, -17.5],
  ] as const) {
    const wy = getBattlefieldGroundHeight(wx, wz);
    const tGrp = new THREE.Group();
    tGrp.position.set(wx, wy, wz);
    tGrp.rotation.y = 0.18;
    for (const sx of [-0.85, 0.85]) {
      for (const sz of [-0.85, 0.85]) {
        const leg = new THREE.Mesh(flankTowerLegGeo, rustMat);
        leg.position.set(sx, 2.75, sz);
        tGrp.add(leg);
      }
    }
    const deck = new THREE.Mesh(flankTowerDeckGeo, extConcreteMat);
    deck.position.y = 5.4;
    const cab = new THREE.Mesh(flankTowerCabGeo, extSandbagMat);
    cab.position.y = 5.95;
    const roof = new THREE.Mesh(flankTowerRoofGeo, rustMat);
    roof.position.y = 7.35;
    tGrp.add(deck, cab, roof);
    root.add(tGrp);
  }

  // Expanded Camp Perimeter Fence around the 10,406-soldier parade ground
  const campFenceGroup = new THREE.Group();
  campFenceGroup.name = "ExpandedCampPerimeter";
  root.add(campFenceGroup);
  const postGeo = new THREE.BoxGeometry(0.14, 2.2, 0.14);
  const railGeo = new THREE.BoxGeometry(1, 0.07, 0.07);
  const campSteelMat = new THREE.MeshStandardMaterial({ color: "#3A332A", roughness: 0.78, metalness: 0.55 });
  const padX = Math.ceil(plan.layoutWidth * 0.5 + 4.5);
  const backZ = Math.ceil(plan.maxZ + 4.5);

  const perimeterPosts: Array<[number, number]> = [];
  for (let x = -padX; x <= padX; x += 9.0) perimeterPosts.push([x, backZ]);
  for (let z = -2; z <= backZ; z += 9.0) {
    perimeterPosts.push([-padX, z]);
    perimeterPosts.push([padX, z]);
  }
  const postInst = new THREE.InstancedMesh(postGeo, campSteelMat, perimeterPosts.length);
  const postDummy = new THREE.Object3D();
  for (let i = 0; i < perimeterPosts.length; i++) {
    const [px, pz] = perimeterPosts[i];
    const py = getBattlefieldGroundHeight(px, pz);
    postDummy.position.set(px, py + 1.05, pz);
    postDummy.rotation.set(0, 0, 0);
    postDummy.scale.set(1, 1, 1);
    postDummy.updateMatrix();
    postInst.setMatrixAt(i, postDummy.matrix);
  }
  postInst.instanceMatrix.needsUpdate = true;
  campFenceGroup.add(postInst);

  const backRail = new THREE.Mesh(railGeo, campSteelMat);
  backRail.position.set(0, 1.5, backZ);
  backRail.scale.set(padX * 2, 1, 1);
  campFenceGroup.add(backRail);

  // 3. Defence Wall Blinking Red Warning Beacons
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF2A2A" });
  const beaconPoleMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.6, metalness: 0.6 });
  const beaconBulbGeo = new THREE.SphereGeometry(0.18, 12, 10);
  const beaconMastGeo = new THREE.CylinderGeometry(0.05, 0.07, 1.75, 8);
  const beaconMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 15; i++) {
    const bx = -28 + i * 4.0;
    const bz = fenceZ(bx) + 0.45;
    const by = getBattlefieldGroundHeight(bx, bz);
    const mast = new THREE.Mesh(beaconMastGeo, beaconPoleMat);
    mast.position.set(bx, by + 0.85, bz);
    root.add(mast);

    const bulb = new THREE.Mesh(beaconBulbGeo, beaconMat);
    bulb.position.set(bx, by + 1.78, bz);
    root.add(bulb);
    beaconMeshes.push(bulb);
  }

  // 4. Expanded Enemy Force: Flagpoles + 280 Instanced Infantry + 6 Heavy Tanks + 5 Fighter Jets
  const chinaFlagTex = makeEnemyFlagTexture("china");
  const pakFlagTex = makeEnemyFlagTexture("pakistan");
  const poleMat = new THREE.MeshStandardMaterial({ color: "#2D3136", roughness: 0.65, metalness: 0.5 });
  const poleGeo = new THREE.CylinderGeometry(0.045, 0.065, 5.4, 8);
  const flagGeoTemplate = new THREE.PlaneGeometry(2.1, 1.32, 12, 4);
  flagGeoTemplate.translate(1.05, 0, 0);
  const enemyFlagMeshes: Array<{ mesh: THREE.Mesh; phaseOffset: number }> = [];

  for (const [i, spec] of [
    { kind: "pakistan" as const, x: -20.5, z: -21.5 },
    { kind: "pakistan" as const, x: -8.5, z: -20.5 },
    { kind: "pakistan" as const, x: -2.2, z: -21.2 },
    { kind: "china" as const, x: 2.2, z: -21.2 },
    { kind: "china" as const, x: 8.5, z: -20.5 },
    { kind: "china" as const, x: 20.5, z: -21.5 },
  ].entries()) {
    const fy = getBattlefieldGroundHeight(spec.x, spec.z);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.position.set(spec.x, fy + 2.7, spec.z);
    root.add(pole);

    const fGeo = flagGeoTemplate.clone();
    const fMat = new THREE.MeshStandardMaterial({
      map: spec.kind === "china" ? chinaFlagTex : pakFlagTex,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const fMesh = new THREE.Mesh(fGeo, fMat);
    fMesh.position.set(spec.x, fy + 4.7, spec.z);
    fMesh.rotation.y = 0.22;
    root.add(fMesh);
    enemyFlagMeshes.push({ mesh: fMesh, phaseOffset: i * 1.1 });
  }

  // 280 Enemy Soldiers (7 rows x 40 cols spanning x=-56..+56, z=-25..-43)
  const enemyCrowdGeo = new THREE.PlaneGeometry(1.6, 2.0);
  enemyCrowdGeo.translate(0, 1.0, 0);
  const enemyTemplates = [
    renderSoldier(new THREE.Group(), { faction: "pakistan", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
    renderSoldier(new THREE.Group(), { faction: "china", loadout: "rifle", pose: "ready", brow: "angry", mouth: "closed" }),
  ];
  const enemyCrowdMats = enemyTemplates.map(
    (h) =>
      new THREE.MeshBasicMaterial({
        map: h.texture,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
      })
  );
  const pakPositions: Array<[number, number, number, number]> = [];
  const chinaPositions: Array<[number, number, number, number]> = [];
  for (let row = 0; row < 7; row++) {
    const zBase = -25.0 - row * 2.85;
    const cols = 40;
    const spanX = 112;
    for (let c = 0; c < cols; c++) {
      const idx = row * cols + c;
      const x = -spanX * 0.5 + (c / (cols - 1)) * spanX + (seeded(idx, 5) - 0.5) * 0.45;
      const z = zBase + (seeded(idx, 7) - 0.5) * 0.35;
      const y = getBattlefieldGroundHeight(x, z);
      const sc = 0.95 + seeded(idx, 9) * 0.08;
      if (x < 0) pakPositions.push([x, y, z, sc]);
      else chinaPositions.push([x, y, z, sc]);
    }
  }
  const pakInst = new THREE.InstancedMesh(enemyCrowdGeo, enemyCrowdMats[0], pakPositions.length);
  const chinaInst = new THREE.InstancedMesh(enemyCrowdGeo, enemyCrowdMats[1], chinaPositions.length);
  pakInst.frustumCulled = false;
  chinaInst.frustumCulled = false;
  root.add(pakInst);
  root.add(chinaInst);

  // 6 Enemy Heavy Battle Tanks (3 Pakistan + 3 China)
  const enemyTanks: Array<{
    handle: TankHandle;
    spec: (typeof ENEMY_TANK_POSITIONS)[number];
    dustVec: THREE.Vector3;
  }> = ENEMY_TANK_POSITIONS.map((spec) => {
    const handle = createIndianTank({
      unitNumber: spec.unitNumber,
      baNumber: `HOSTILE-${spec.unitNumber}`,
      showTiranga: false,
      camoColors:
        spec.kind === "pakistan"
          ? ["#3A4034", "#272C24", "#4D5446"]
          : ["#484F45", "#2E342D", "#5F685B"],
      headlightsOn: true,
      position: [spec.x, getBattlefieldGroundHeight(spec.x, spec.zStart), spec.zStart],
      rotationY: Math.PI + (spec.x < 0 ? -0.12 : 0.12),
      scale: 0.92,
    });
    root.add(handle.group);
    return { handle, spec, dustVec: new THREE.Vector3() };
  });

  // 5 Enemy Fighter Jets (V/Echelon formation sweeping across distant enemy sky)
  const enemyJetOffsets: ReadonlyArray<[number, number, number]> = [
    [0, 0, 0],
    [-6.5, 0.8, -4.5],
    [6.5, 0.9, -4.8],
    [-12.5, 1.6, -9.2],
    [12.5, 1.7, -9.5],
  ];
  const enemyJets: FighterJetHandle[] = enemyJetOffsets.map((_, idx) => {
    const jet = createFighterJet({
      unitCode: `HOSTILE-0${idx + 1}`,
      camoColors: ["#23272D", "#15181C", "#383E46", "#0D0F12"],
      scale: 0.68,
      afterburner: 1.35,
    });
    root.add(jet.group);
    return jet;
  });

  const makeEnemyJetPosFn =
    (idx: number) =>
    (f: number): THREE.Vector3 | null => {
      const off = enemyJetOffsets[idx];
      // Scene 01 & Scene 02 (0..275): Enemy jet threat sweeping over border
      if (f >= 0 && f <= 275) {
        const u = clamp(f / 275, 0, 1);
        return new THREE.Vector3(-24 + u * 48 + off[0], 11.4 + off[1] - Math.sin(u * Math.PI) * 1.2, -38 + u * 12 + off[2]);
      }
      // Scene 05 (570..720): Tense distant patrol during KALI 5000 reveal
      if (f >= 570 && f <= 720) {
        const u = clamp((f - 570) / 150, 0, 1);
        return new THREE.Vector3(24 - u * 48 + off[0], 11.8 + off[1] - Math.sin(u * Math.PI) * 1.0, -39 + u * 12 + off[2]);
      }
      return null;
    };
  const enemyJetPosFns = enemyJetOffsets.map((_, i) => makeEnemyJetPosFn(i));

  // 5. Indian Base Tank + Hero (@indiakifauj) + Featured Followers + 10,406 Indian Army
  const indiaTank: TankHandle = createIndianTank({
    unitNumber: "02",
    baNumber: "↑ 04B 21902X",
    showTiranga: true,
    headlightsOn: true,
    position: [TANK_INDIA_POS[0], getBattlefieldGroundHeight(TANK_INDIA_POS[0], TANK_INDIA_POS[1]), TANK_INDIA_POS[1]],
    rotationY: 0.22,
    scale: 0.92,
  });
  root.add(indiaTank.group);

  const heroY = getBattlefieldGroundHeight(HERO_POS[0], HERO_POS[1]);
  const hero = renderSoldier(root, {
    faction: "india",
    loadout: "rifle",
    pose: "ready",
    brow: "proud",
    mouth: "closed",
    username: "@indiakifauj",
    chestNameplate: true,
    position: [HERO_POS[0], heroY, HERO_POS[1]],
  });

  // Pick two distinct real usernames from followers.json outside the 10,406 grid to avoid duplicate visible names
  const gridNames = new Set<string>();
  for (const s of plan.slots) gridNames.add(s.username);
  for (const s of plan.bgSlots) gridNames.add(s.username);
  const featNames: string[] = [];
  for (const u of followers) {
    if (!gridNames.has(u) && u !== "indiakifauj") {
      featNames.push(u);
      if (featNames.length === 2) break;
    }
  }
  const feat1Handle = `@${featNames[0] ?? npcs[0]?.username ?? "jawan_alpha"}`;
  const feat2Handle = `@${featNames[1] ?? npcs[14]?.username ?? "jawan_bravo"}`;

  const feat1Pos: [number, number] = [HERO_POS[0] + 2.05, HERO_POS[1] + 0.35];
  const feat2Pos: [number, number] = [HERO_POS[0] - 2.05, HERO_POS[1] + 0.45];
  const feat1Y = getBattlefieldGroundHeight(feat1Pos[0], feat1Pos[1]);
  const feat2Y = getBattlefieldGroundHeight(feat2Pos[0], feat2Pos[1]);
  const featured1 = renderSoldier(root, {
    faction: "india",
    loadout: "flag",
    pose: "salute",
    brow: "proud",
    mouth: "grin",
    username: feat1Handle,
    chestNameplate: true,
    position: [feat1Pos[0], feat1Y, feat1Pos[1]],
  });
  const featured2 = renderSoldier(root, {
    faction: "india",
    loadout: "shield_grenade",
    pose: "ready",
    brow: "proud",
    mouth: "grin",
    username: feat2Handle,
    chestNameplate: true,
    position: [feat2Pos[0], feat2Y, feat2Pos[1]],
  });

  const glowDiscGeo = new THREE.RingGeometry(0.6, 2.9, 40);
  glowDiscGeo.rotateX(-Math.PI / 2);
  const glowDiscMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
  });
  const glowDisc = new THREE.Mesh(glowDiscGeo, glowDiscMat);
  glowDisc.position.set(HERO_POS[0], heroY + 0.06, HERO_POS[1]);
  glowDisc.visible = false;
  root.add(glowDisc);

  // Front 342 detailed jawans + pure-WHITE rectangular chest nameplates & Rear 10,064 army
  const frontCrowd = createFrontCrowdWithChestNameplates(plan);
  root.add(frontCrowd.group);
  const bgArmy = createBackgroundArmy10k(plan);
  root.add(bgArmy.group);
  void CHEST_PLATE_Y;

  // Golden JASOOS 3D Metallic Badge above Hero Jawan (Scene 9D)
  const jasoosBadgeGroup = new THREE.Group();
  jasoosBadgeGroup.position.set(HERO_POS[0], heroY + 2.95, HERO_POS[1]);
  jasoosBadgeGroup.visible = false;
  root.add(jasoosBadgeGroup);

  const jasoosTex = makeGoldenJasoosTexture();
  const badgeRimGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.12, 32);
  badgeRimGeo.rotateX(Math.PI / 2);
  const badgeRimMat = new THREE.MeshStandardMaterial({ color: "#FACC15", metalness: 0.85, roughness: 0.22 });
  const badgeRim = new THREE.Mesh(badgeRimGeo, badgeRimMat);
  jasoosBadgeGroup.add(badgeRim);

  const badgeFaceGeo = new THREE.PlaneGeometry(1.52, 0.76);
  const badgeFaceMat = new THREE.MeshBasicMaterial({ map: jasoosTex });
  const badgeFront = new THREE.Mesh(badgeFaceGeo, badgeFaceMat);
  badgeFront.position.z = 0.07;
  const badgeBack = new THREE.Mesh(badgeFaceGeo, badgeFaceMat);
  badgeBack.position.z = -0.07;
  badgeBack.rotation.y = Math.PI;
  jasoosBadgeGroup.add(badgeFront, badgeBack);

  const badgeHaloGeo = new THREE.TorusGeometry(1.12, 0.045, 10, 48);
  const badgeHaloMat = new THREE.MeshBasicMaterial({ color: "#FDE047" });
  const badgeHalo = new THREE.Mesh(badgeHaloGeo, badgeHaloMat);
  jasoosBadgeGroup.add(badgeHalo);

  // 6. Command Launchpad: BrahMos (missile.ts) + S-400 Sudarshan Chakra Radar & Shield
  const launchpad = new THREE.Group();
  launchpad.name = "UnlockedCommandLaunchpad";
  const lpy = getBattlefieldGroundHeight(LAUNCHPAD_POS[0], LAUNCHPAD_POS[1]);
  launchpad.position.set(LAUNCHPAD_POS[0], lpy, LAUNCHPAD_POS[1]);
  root.add(launchpad);

  const padMat = new THREE.MeshStandardMaterial({ color: "#4B5563", roughness: 0.85, metalness: 0.2 });
  const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 0.36, 18), padMat);
  padMesh.position.y = 0.18;
  padMesh.receiveShadow = true;
  launchpad.add(padMesh);

  const gantryMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.65, metalness: 0.65 });
  const gantryRail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.1, 0.42), gantryMat);
  gantryRail.position.set(-0.9, 1.6, -0.3);
  gantryRail.rotation.z = -0.18;
  launchpad.add(gantryRail);

  const brahmos: MissileHandle = createMissile({
    serial: "BRAHMOS-PJ10",
    isFiring: false,
    position: [-0.25, 1.85, 0.0],
    rotation: [0.35, 0, -0.22],
    scale: 1.5,
  });
  launchpad.add(brahmos.group);

  // S-400 4-Tube Vertical Canister TELAR + Rotating Big Bird Radar Dish
  const s400Mat = new THREE.MeshStandardMaterial({ color: "#3F4A36", roughness: 0.72, metalness: 0.38 });
  const canisterGeo = new THREE.CylinderGeometry(0.19, 0.19, 2.7, 14);
  for (const cx of [1.05, 1.48]) {
    for (const cz of [-0.95, -0.52]) {
      const tube = new THREE.Mesh(canisterGeo, s400Mat);
      tube.position.set(cx, 1.65, cz);
      tube.castShadow = true;
      launchpad.add(tube);
    }
  }
  const radarHead = new THREE.Group();
  radarHead.position.set(1.26, 3.35, -0.74);
  const radarDishMat = new THREE.MeshStandardMaterial({ color: "#94A3B8", roughness: 0.45, metalness: 0.72 });
  const dishGeo = new THREE.BoxGeometry(1.15, 0.62, 0.14);
  const dish = new THREE.Mesh(dishGeo, radarDishMat);
  const dishFrameGeo = new THREE.BoxGeometry(1.24, 0.7, 0.08);
  const dishFrame = new THREE.Mesh(dishFrameGeo, gantryMat);
  radarHead.add(dish, dishFrame);
  launchpad.add(radarHead);

  const lockRingMat = new THREE.MeshBasicMaterial({
    color: "#22C55E",
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  });
  const lockRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.4, 0.075, 10, 48), lockRingMat);
  lockRing1.position.y = 1.8;
  lockRing1.rotation.x = Math.PI / 2;
  launchpad.add(lockRing1);

  const lockRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.06, 10, 48), lockRingMat);
  lockRing2.position.y = 2.65;
  launchpad.add(lockRing2);

  // Golden Sudarshan Chakra Defence Shield Ring + Translucent Dome (Scene 4 & 5)
  const shieldRingMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    transparent: true,
    opacity: 0.8,
    side: THREE.DoubleSide,
  });
  const shieldRing = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.08, 10, 64), shieldRingMat);
  shieldRing.position.y = 1.1;
  shieldRing.rotation.x = Math.PI / 2;
  launchpad.add(shieldRing);

  const shieldDomeMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });
  const shieldDomeGeo = new THREE.SphereGeometry(3.2, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5);
  const shieldDome = new THREE.Mesh(shieldDomeGeo, shieldDomeMat);
  shieldDome.position.y = 0.2;
  launchpad.add(shieldDome);

  const signTex = makeLaunchpadSignTexture();
  const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.28), signMat);
  signMesh.position.set(0, 4.35, 0.1);
  launchpad.add(signMesh);

  // 7. Towering Agni-5 ICBM Display (Scene 7B & 7C)
  const agniStand = new THREE.Group();
  const agniY = getBattlefieldGroundHeight(AGNI5_POS[0], AGNI5_POS[1]);
  agniStand.position.set(AGNI5_POS[0], agniY, AGNI5_POS[1]);
  root.add(agniStand);

  const agniBaseGeo = new THREE.CylinderGeometry(1.75, 2.05, 0.55, 16);
  const agniBase = new THREE.Mesh(agniBaseGeo, padMat);
  agniBase.position.y = 0.27;
  agniBase.receiveShadow = true;
  agniStand.add(agniBase);

  const agniTowerGeo = new THREE.BoxGeometry(0.45, 5.4, 0.45);
  const agniTower = new THREE.Mesh(agniTowerGeo, gantryMat);
  agniTower.position.set(-0.95, 2.75, -0.35);
  agniStand.add(agniTower);

  // Vertical upright nose-up: +PI/2 around X puts seeker (-Z) pointing straight +Y
  const agni5: MissileHandle = createMissile({
    serial: "AGNI-5",
    isFiring: false,
    position: [0, 3.85, 0],
    rotation: [Math.PI / 2, 0, 0],
    scale: 2.35,
  });
  agniStand.add(agni5.group);

  // 8. Twin Indian Air Force Rafale Fighter Jets (rafaleJet.ts)
  const rafale1 = createRafaleJet({ scale: 1.15, afterburner: 1.35, tricolorSmoke: true });
  const rafale2 = createRafaleJet({ scale: 1.15, afterburner: 1.35, tricolorSmoke: true });
  const rafale1Ctrl = rafale1.userData.rafaleController as RafaleJetController;
  const rafale2Ctrl = rafale2.userData.rafaleController as RafaleJetController;
  root.add(rafale1, rafale2);

  // 9. B-2 Spirit Stealth Bomber (b2Bomber.ts) + Dark Storm Cloud Layers (Scene 6)
  const b2Bomber = createB2Bomber({
    scale: 1.55,
    flying: true,
    showContrails: true,
    attachRimLight: true,
  });
  const b2Ctrl = b2Bomber.userData.b2Controller as B2BomberController;
  root.add(b2Bomber);

  const stormTex = makeStormCloudTexture();
  const stormGroup = new THREE.Group();
  stormGroup.visible = false;
  root.add(stormGroup);
  const stormCloudGeo = new THREE.PlaneGeometry(24, 9);
  const stormCloudMat = new THREE.MeshBasicMaterial({
    map: stormTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let c = 0; c < 14; c++) {
    const cloud = new THREE.Mesh(stormCloudGeo, stormCloudMat);
    cloud.position.set(-42 + c * 6.5, 11.5 + (c % 3) * 2.8, -32 - (c % 4) * 5.5);
    stormGroup.add(cloud);
  }

  // 10. Procedural VFX (6 enemy tank dust emitters + 5 enemy jet contrails)
  const fx: Day3FxHandle = createDay3Fx(enemyTanks.length, enemyJets.length);
  root.add(fx.group);

  const enemyDummy = new THREE.Object3D();
  const jetLookVec = new THREE.Vector3();
  const rafaleLookVec = new THREE.Vector3();
  const b2LookVec = new THREE.Vector3();

  const update = (frame: number, camera: THREE.PerspectiveCamera) => {
    const t = frame / 30;
    const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;

    // Atmosphere & Scene Lighting synced to 10-scene 48.2s timeline
    const inStorm = frame >= CUTS.S5_START && frame < CUTS.S6_START;
    const inWhisper = frame >= CUTS.S8_START && frame < 1095;
    const inGoldenSweep = frame >= 1372;

    if (inStorm) {
      sceneFog.color.copy(stormFogColor);
      sceneFog.near = 65;
      sceneFog.far = 260;
      sun.intensity = 0.62;
      hemi.intensity = 0.56;
      rimLight.intensity = 1.05;
      expandedSkyMat.color.set("#445063");
      jasoosSpot.intensity = 0;
      stormGroup.visible = true;
      stormGroup.position.x = Math.sin(t * 0.4) * 2.5;
    } else if (inWhisper) {
      sceneFog.color.copy(whisperFogColor);
      sceneFog.near = 30;
      sceneFog.far = 140;
      sun.intensity = 0.55;
      hemi.intensity = 0.48;
      rimLight.intensity = 1.25;
      expandedSkyMat.color.set("#4A252B");
      jasoosSpot.intensity = 3.6 + Math.sin(frame * 0.35) * 0.8;
      stormGroup.visible = false;
    } else {
      sceneFog.color.copy(defaultFogColor);
      sceneFog.near = plan.fogNear;
      sceneFog.far = plan.fogFar;
      sun.intensity = inGoldenSweep ? 2.25 : 1.85;
      hemi.intensity = inGoldenSweep ? 1.15 : 0.98;
      rimLight.intensity = inGoldenSweep ? 1.65 : frame >= CUTS.S9_START ? 1.2 : 0.72;
      expandedSkyMat.color.set(inGoldenSweep ? "#FFEAC2" : "#FFFFFF");
      jasoosSpot.intensity = 0;
      stormGroup.visible = false;
    }

    battlefield.setAtmosphere({
      windPhase: t * 2.4,
      dustIntensity: frame < CUTS.S3_START || inStorm ? 0.68 : 0.48,
    });

    // Blinking red border beacons (Scenes 1, 2, 3, 5, 8)
    const blinkOn = frame < CUTS.S4_START || inStorm || (frame >= CUTS.S8_START && frame < CUTS.S9_START);
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.55));
    beaconMat.color.setRGB(blinkOn ? 1.0 * pulse : 0.25, blinkOn ? 0.12 : 0.05, 0.08);
    for (const b of beaconMeshes) {
      b.scale.setScalar(blinkOn ? 0.9 + pulse * 0.35 : 0.75);
    }

    // Waving enemy flags
    for (const ef of enemyFlagMeshes) {
      const posAttr = ef.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        posAttr.setZ(i, Math.sin(vx * 3.1 - t * 4.4 + ef.phaseOffset + vy * 0.8) * 0.14 * (vx / 2.1));
      }
      posAttr.needsUpdate = true;
    }

    // 280 Instanced enemy ranks billboarded to camera
    const camX = camera.position.x;
    const camZ = camera.position.z;
    for (let i = 0; i < pakPositions.length; i++) {
      const [x, y, z, sc] = pakPositions[i];
      enemyDummy.position.set(x, y, z);
      enemyDummy.lookAt(camX, y, camZ);
      enemyDummy.scale.setScalar(sc);
      enemyDummy.updateMatrix();
      pakInst.setMatrixAt(i, enemyDummy.matrix);
    }
    pakInst.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < chinaPositions.length; i++) {
      const [x, y, z, sc] = chinaPositions[i];
      enemyDummy.position.set(x, y, z);
      enemyDummy.lookAt(camX, y, camZ);
      enemyDummy.scale.setScalar(sc);
      enemyDummy.updateMatrix();
      chinaInst.setMatrixAt(i, enemyDummy.matrix);
    }
    chinaInst.instanceMatrix.needsUpdate = true;

    // 6 Enemy tanks advancing toward zero-line across Scenes 1-5
    const tankAdv = smooth(frame / CUTS.S6_START);
    const tankDustVecs: THREE.Vector3[] = [];
    for (const et of enemyTanks) {
      const tz = THREE.MathUtils.lerp(et.spec.zStart, et.spec.zEnd, tankAdv);
      const ty = getBattlefieldGroundHeight(et.spec.x, tz);
      et.handle.group.position.set(et.spec.x, ty, tz);
      et.handle.setPose({
        trackPhase: tankAdv * 20,
        turretYaw: et.spec.x < 0 ? 0.08 : -0.08,
        gunElevation: 0.03,
      });
      et.dustVec.set(et.spec.x, ty, tz);
      tankDustVecs.push(et.dustVec);
    }

    // 5 Enemy fighter jets sweeping across distant sky
    for (let j = 0; j < enemyJets.length; j++) {
      const jet = enemyJets[j];
      const posFn = enemyJetPosFns[j];
      const cur = posFn(frame);
      const prev = posFn(frame - 2);
      if (cur && prev) {
        jet.group.visible = true;
        jet.group.position.copy(cur);
        const dir = cur.clone().sub(prev).normalize();
        jetLookVec.copy(cur).sub(dir);
        jet.group.lookAt(jetLookVec);
        jet.group.rotateZ(0.12);
        jet.setFlightState({ throttle: 1.0, afterburner: 1.35, canardDeflection: 0.1, time: t });
      } else {
        jet.group.visible = false;
      }
    }

    // Twin IAF Rafale fighter jets (Scene 5B & Scene 10)
    const rLeadCur = rafaleLeadPosAt(frame);
    const rLeadPrev = rafaleLeadPosAt(frame - 2);
    if (rLeadCur && rLeadPrev) {
      const curV = new THREE.Vector3(...rLeadCur);
      const prevV = new THREE.Vector3(...rLeadPrev);
      const dir = curV.clone().sub(prevV).normalize();

      rafale1.visible = true;
      rafale1.position.copy(curV);
      rafaleLookVec.copy(curV).add(dir);
      rafale1.lookAt(rafaleLookVec);
      updateRafaleJet(rafale1, t, { afterburner: 1.4, tricolorSmoke: true, bank: -0.22 });

      const wingPos = curV.clone().add(new THREE.Vector3(-3.8, 1.1, -3.2));
      rafale2.visible = true;
      rafale2.position.copy(wingPos);
      rafaleLookVec.copy(wingPos).add(dir);
      rafale2.lookAt(rafaleLookVec);
      updateRafaleJet(rafale2, t, { afterburner: 1.35, tricolorSmoke: true, bank: -0.24 });
    } else {
      rafale1.visible = false;
      rafale2.visible = false;
    }

    // B-2 Spirit Stealth Bomber (Scene 6B & 6C, mysterious stealth glide, no combat)
    const b2Cur = b2BomberPosAt(frame);
    const b2Prev = b2BomberPosAt(frame - 2);
    if (b2Cur && b2Prev) {
      const curV = new THREE.Vector3(...b2Cur);
      const prevV = new THREE.Vector3(...b2Prev);
      const dir = curV.clone().sub(prevV).normalize();
      b2Bomber.visible = true;
      b2Bomber.position.copy(curV);
      b2LookVec.copy(curV).add(dir);
      b2Bomber.lookAt(b2LookVec);
      updateB2Bomber(b2Bomber, t, { flying: true, bank: 0.14 });
    } else {
      b2Bomber.visible = false;
    }

    // Indian Arjun Tank guard turret sweep
    indiaTank.setPose({
      trackPhase: 0,
      turretYaw: Math.sin(t * 0.45) * 0.12,
      gunElevation: 0.06,
    });

    // Hero Jawan (@indiakifauj) pose, brow & VO_RMS lip-sync across all 10 scenes
    let heroPose: SoldierPose = "ready";
    let heroLoadout: SoldierLoadout = "rifle";
    let heroBrow: SoldierBrowMood = "proud";
    let heroBob = 0;

    if (frame < CUTS.S2_START) {
      heroPose = "ready";
      heroLoadout = "rifle";
      heroBrow = "shocked";
    } else if (frame < CUTS.S3_START) {
      heroPose = "ready";
      heroLoadout = "rifle";
      heroBrow = "angry";
    } else if (frame < CUTS.S5_START) {
      heroPose = "salute";
      heroLoadout = "none";
      heroBrow = "proud";
    } else if (frame < CUTS.S6_START) {
      heroPose = "point";
      heroLoadout = "none";
      heroBrow = "proud";
    } else if (frame < CUTS.S7_START) {
      // Scene 6 close-up: unobstructed uniform chest nameplate!
      heroPose = "salute";
      heroLoadout = "none";
      heroBrow = "proud";
    } else if (frame < CUTS.S9_START) {
      heroPose = "point";
      heroLoadout = "none";
      heroBrow = "proud";
    } else if (frame < 1372) {
      heroPose = "march";
      heroLoadout = "none";
      heroBrow = "proud";
      heroBob = Math.abs(Math.sin(frame * 0.32)) * 0.08;
    } else {
      heroPose = "salute";
      heroLoadout = "none";
      heroBrow = "proud";
    }

    hero.group.position.y = heroY + heroBob;
    hero.group.lookAt(camX, heroY + heroBob, camZ);
    hero.update({
      faction: "india",
      loadout: heroLoadout,
      pose: heroPose,
      brow: heroBrow,
      mouth: talk(rms),
      blink: periodicBlink(frame, 30, 7),
      frame,
      windPhase: t * 2.4,
      username: "@indiakifauj",
      chestNameplate: true,
    });

    // Featured followers beside Hero (highlighted in Scene 6 close-up & Scene 9 engagement)
    const inS9Share = frame >= CUTS.S9_START && frame < CUTS.S10_START;
    glowDisc.visible = inS9Share;
    if (inS9Share) {
      glowDiscMat.opacity = 0.35 + 0.22 * Math.sin(frame * 0.35);
    }
    const hop1 = inS9Share ? Math.abs(Math.sin(frame * 0.28 + 0.8)) * 0.12 : 0;
    const hop2 = inS9Share ? Math.abs(Math.sin(frame * 0.28 + 2.1)) * 0.11 : 0;
    const isEndSalute = frame >= 1372 || (frame >= CUTS.S6_START && frame < CUTS.S7_START);

    featured1.group.position.y = feat1Y + hop1;
    featured1.group.lookAt(camX, feat1Y + hop1, camZ);
    featured1.update({
      faction: "india",
      loadout: isEndSalute || inS9Share ? "none" : "flag",
      pose: isEndSalute || inS9Share ? "salute" : "ready",
      brow: "proud",
      mouth: inS9Share ? "grin" : "closed",
      blink: periodicBlink(frame, 30, 19),
      frame,
      windPhase: t * 2.4,
      username: feat1Handle,
      chestNameplate: true,
    });

    featured2.group.position.y = feat2Y + hop2;
    featured2.group.lookAt(camX, feat2Y + hop2, camZ);
    featured2.update({
      faction: "india",
      loadout: isEndSalute || inS9Share ? "none" : "shield_grenade",
      pose: isEndSalute ? "salute" : "ready",
      brow: "proud",
      mouth: inS9Share ? "grin" : "closed",
      blink: periodicBlink(frame, 30, 31),
      frame,
      windPhase: t * 2.4,
      username: feat2Handle,
      chestNameplate: true,
    });

    // Golden JASOOS 3D Rotating Metallic Badge above Hero (Scene 9B & Scene 10)
    const showBadge = frame >= 1245;
    jasoosBadgeGroup.visible = showBadge;
    if (showBadge) {
      jasoosBadgeGroup.position.y = heroY + 3.05 + Math.sin(frame * 0.18) * 0.08;
      jasoosBadgeGroup.rotation.y = (frame - 1245) * 0.085;
      badgeHalo.rotation.z = frame * 0.06;
    }

    // Update all 10,406 Indian Army Soldiers (342 front + 10,064 background) + attached chest plates & staggered banners
    const isCrowdSaluting = (frame >= 960 && frame < CUTS.S8_START) || frame >= 1372;
    frontCrowd.update(camera, isCrowdSaluting, frame);
    bgArmy.update(camera, isCrowdSaluting, frame);

    // Command Launchpad (S-400 + BrahMos) & Agni-5 missile launch sequence (Scene 4: 420..570)
    const s400Active = frame >= CUTS.S3_START && frame < CUTS.S5_START;
    const inMissileAction = frame >= CUTS.S4_START && frame < CUTS.S5_START;
    radarHead.rotation.y = t * (s400Active ? 2.6 : 1.65);
    lockRing1.rotation.z = t * 1.6;
    lockRing2.rotation.y = -t * 1.25;
    lockRing2.rotation.x = Math.sin(t * 0.8) * 0.35;
    lockRingMat.opacity = s400Active ? 0.55 + 0.3 * Math.abs(Math.sin(t * 4.2)) : 0.35;
    shieldRing.visible = s400Active;
    shieldDome.visible = s400Active;
    if (s400Active) {
      const shPulse = 0.5 + 0.5 * Math.sin(t * 5.0);
      shieldRingMat.opacity = 0.55 + 0.35 * shPulse;
      shieldDomeMat.opacity = 0.14 + 0.12 * shPulse;
      shieldDome.rotation.y = t * 0.65;
    }
    signMesh.lookAt(camX, lpy + 4.35, camZ);

    let brahmosExhaust: THREE.Vector3 | null = null;
    let agniExhaust: THREE.Vector3 | null = null;
    if (inMissileAction) {
      const mU = clamp((frame - CUTS.S4_START) / (CUTS.S5_START - CUTS.S4_START), 0, 1);
      const bRise = Math.pow(mU, 1.55) * 18.0;
      const bDriftZ = -Math.pow(mU, 1.45) * 12.0;
      brahmos.group.position.set(-0.25, 1.85 + bRise, bDriftZ);
      brahmos.setState({ isFiring: true, dropPhase: 0, plumeIntensity: 1.35, plumePhase: t * 2.4 });
      brahmosExhaust = new THREE.Vector3(LAUNCHPAD_POS[0] - 0.25, lpy + 1.85 + bRise, LAUNCHPAD_POS[1] + bDriftZ);

      const aU = clamp((frame - (CUTS.S4_START + 25)) / 120, 0, 1);
      const aRise = Math.pow(aU, 1.65) * 20.0;
      agni5.group.position.set(0, 3.85 + aRise, 0);
      agni5.setState({ isFiring: aU > 0.02, dropPhase: 0, plumeIntensity: aU > 0.02 ? 1.4 : 0, plumePhase: t * 2.6 });
      if (aU > 0.02) {
        agniExhaust = new THREE.Vector3(AGNI5_POS[0], agniY + 3.85 + aRise, AGNI5_POS[1]);
      }
    } else {
      brahmos.group.position.set(-0.25, 1.85, 0.0);
      brahmos.setState({ isFiring: false, dropPhase: 0, plumeIntensity: 0, plumePhase: t });
      agni5.group.position.set(0, 3.85, 0);
      agni5.setState({ isFiring: false, dropPhase: 0, plumeIntensity: 0, plumePhase: t });
    }

    fx.update(frame, enemyJetPosFns, tankDustVecs, [brahmosExhaust, agniExhaust]);
  };

  const dispose = () => {
    scene.remove(root);
    scene.fog = null;
    extGeo.dispose();
    extGroundMat.dispose();
    expandedSkyGeo.dispose();
    expandedSkyMat.dispose();
    rustMat.dispose();
    extConcreteMat.dispose();
    extSandbagMat.dispose();
    for (const g of extGeosToDispose) g.dispose();
    postGeo.dispose();
    railGeo.dispose();
    campSteelMat.dispose();
    beaconBulbGeo.dispose();
    beaconMastGeo.dispose();
    beaconMat.dispose();
    beaconPoleMat.dispose();
    poleGeo.dispose();
    poleMat.dispose();
    flagGeoTemplate.dispose();
    chinaFlagTex.dispose();
    pakFlagTex.dispose();
    for (const ef of enemyFlagMeshes) {
      ef.mesh.geometry.dispose();
      (ef.mesh.material as THREE.Material).dispose();
    }
    enemyCrowdGeo.dispose();
    for (const m of enemyCrowdMats) m.dispose();
    glowDiscGeo.dispose();
    glowDiscMat.dispose();
    jasoosTex.dispose();
    badgeRimGeo.dispose();
    badgeRimMat.dispose();
    badgeFaceGeo.dispose();
    badgeFaceMat.dispose();
    badgeHaloGeo.dispose();
    badgeHaloMat.dispose();
    padMat.dispose();
    gantryMat.dispose();
    s400Mat.dispose();
    canisterGeo.dispose();
    radarDishMat.dispose();
    dishGeo.dispose();
    dishFrameGeo.dispose();
    lockRingMat.dispose();
    shieldRingMat.dispose();
    shieldDomeGeo.dispose();
    shieldDomeMat.dispose();
    signTex.dispose();
    signMat.dispose();
    agniBaseGeo.dispose();
    agniTowerGeo.dispose();
    stormTex.dispose();
    stormCloudGeo.dispose();
    stormCloudMat.dispose();
    rafale1Ctrl.dispose();
    rafale2Ctrl.dispose();
    b2Ctrl.dispose();
    frontCrowd.dispose();
    bgArmy.dispose();
    fx.dispose();
  };

  return {
    root,
    plan,
    enemyTankCount: enemyTanks.length,
    enemyJetCount: enemyJets.length,
    enemyInfantryCount: pakPositions.length + chinaPositions.length,
    update,
    dispose,
  };
}
