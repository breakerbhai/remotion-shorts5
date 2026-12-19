// 3D World builder for Day2IndiaKiFauj ("Day 2: Red Alert at the Border")
// Uses strictly locked src/kit/military modules + dynamic zero-overlap InstancedMesh crowd layout.
import * as THREE from "three";
import npcsData from "../../data/npcs.json";
import {
  createBattlefield,
  createFighterJet,
  createIndianTank,
  createMissile,
  getBattlefieldGroundHeight,
  periodicBlink,
  renderSoldier,
  talk,
  type FighterJetHandle,
  type MissileHandle,
  type SoldierHandle,
  type TankHandle,
} from "../../kit/military";
import {
  computeCrowdLayout,
  createInstancedIndianCrowd,
  type CrowdLayoutPlan,
  type NpcEntry,
} from "./crowdLayout";
import { createDay2Fx, type Day2FxHandle } from "./fx";
import {
  CUTS,
  ENEMY_CHINA_TANK_POS,
  ENEMY_PAK_TANK_POS,
  HERO_POS,
  LAUNCHPAD_POS,
  TANK_INDIA_POS,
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

function makeLockSignTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#18181B";
  ctx.fillRect(0, 0, 512, 192);
  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = "#EF4444";
  ctx.font = "900 36px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("🔒 COMMAND LOCK ACTIVE", 256, 66);

  ctx.fillStyle = "#FACC15";
  ctx.font = "900 30px Arial Black, Impact, sans-serif";
  ctx.fillText("BRAHMOS + RAFALE", 256, 118);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 24px Arial, sans-serif";
  ctx.fillText("UNLOCK AT 500 FOLLOWERS", 256, 160);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Day2WorldHandle {
  root: THREE.Group;
  plan: CrowdLayoutPlan;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

let loggedVerification = false;

export function createDay2World(scene: THREE.Scene): Day2WorldHandle {
  const npcs = npcsData as NpcEntry[];
  const plan = computeCrowdLayout(npcs);

  if (!loggedVerification) {
    loggedVerification = true;
    console.log(
      `[Day2IndiaKiFauj Verification] totalNPCs=${plan.totalCount} (${plan.rows}x${plan.cols}) | minDistance=${plan.minDistance.toFixed(3)}m >= requiredClearance=${plan.requiredClearance.toFixed(3)}m (ZERO OVERLAP) | layout=${plan.layoutWidth.toFixed(2)}m x ${plan.layoutDepth.toFixed(2)}m | campGround=${plan.campGroundWidth}m x ${plan.campGroundDepth}m`
    );
  }

  const root = new THREE.Group();
  root.name = "Day2RedAlertWorld";
  scene.add(root);

  // Proportional atmospheric fog & lighting distances for expanded parade camp
  scene.fog = new THREE.Fog("#C9B491", plan.fogNear, plan.fogFar);

  const hemi = new THREE.HemisphereLight("#FFF3D6", "#6D5B42", 0.98);
  root.add(hemi);

  const sun = new THREE.DirectionalLight("#FFE7BA", 1.85);
  sun.position.set(22, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = plan.fogFar;
  sun.shadow.camera.left = -plan.shadowHalfExtent;
  sun.shadow.camera.right = plan.shadowHalfExtent;
  sun.shadow.camera.top = plan.shadowHalfExtent;
  sun.shadow.camera.bottom = -plan.shadowHalfExtent;
  root.add(sun);

  const rimLight = new THREE.DirectionalLight("#FFB74D", 0.72);
  rimLight.position.set(8, 7, -14);
  root.add(rimLight);

  // 1. Locked Arid Border Battlefield (Tiranga at x=-7.8, z=-9.4 + Watchtower + Bunkers + Fence)
  const battlefield = createBattlefield({
    showWatchtower: true,
    showTiranga: true,
    showOutpostTents: true,
    dustIntensity: 0.55,
    inkOutlines: true,
  });
  root.add(battlefield.group);

  // 2. Dynamic Ground & Sky Dome Expansion matched to 342-NPC Parade Ground
  const extGeo = new THREE.PlaneGeometry(plan.campGroundWidth, plan.campGroundDepth, 96, 96);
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
    map: battlefield.textures.skyMap,
    side: THREE.BackSide,
    fog: false,
  });
  const expandedSky = new THREE.Mesh(expandedSkyGeo, expandedSkyMat);
  root.add(expandedSky);

  // Dynamic perimeter camp fence & floodlight poles enclosing the expanded 342-jawan base
  const campFenceGroup = new THREE.Group();
  campFenceGroup.name = "ExpandedCampPerimeter";
  root.add(campFenceGroup);
  const postGeo = new THREE.BoxGeometry(0.14, 2.2, 0.14);
  const railGeo = new THREE.BoxGeometry(1, 0.07, 0.07);
  const campSteelMat = new THREE.MeshStandardMaterial({ color: "#3A332A", roughness: 0.78, metalness: 0.55 });
  const padX = Math.ceil(plan.layoutWidth * 0.5 + 3.5);
  const backZ = Math.ceil(plan.maxZ + 3.5);

  const perimeterPosts: Array<[number, number]> = [];
  for (let x = -padX; x <= padX; x += 4.5) perimeterPosts.push([x, backZ]);
  for (let z = -2; z <= backZ; z += 4.5) {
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

  // 3. Defence Wall Blinking Red Warning Beacons (Scene 1 & Scene 4)
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF2A2A" });
  const beaconPoleMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.6, metalness: 0.6 });
  const beaconBulbGeo = new THREE.SphereGeometry(0.18, 12, 10);
  const beaconMastGeo = new THREE.CylinderGeometry(0.05, 0.07, 1.75, 8);
  const beaconMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 9; i++) {
    const bx = -12 + i * 3.0;
    const bz = -12.5 - bx * 0.14 + 0.45;
    const by = getBattlefieldGroundHeight(bx, bz);
    const mast = new THREE.Mesh(beaconMastGeo, beaconPoleMat);
    mast.position.set(bx, by + 0.85, bz);
    root.add(mast);

    const bulb = new THREE.Mesh(beaconBulbGeo, beaconMat);
    bulb.position.set(bx, by + 1.78, bz);
    root.add(bulb);
    beaconMeshes.push(bulb);
  }

  // 4. Enemy Flagpoles (Pakistan Left, China Right) + Instanced Enemy Ranks
  const chinaFlagTex = makeEnemyFlagTexture("china");
  const pakFlagTex = makeEnemyFlagTexture("pakistan");
  const poleMat = new THREE.MeshStandardMaterial({ color: "#2D3136", roughness: 0.65, metalness: 0.5 });
  const poleGeo = new THREE.CylinderGeometry(0.045, 0.065, 5.4, 8);
  const flagGeoTemplate = new THREE.PlaneGeometry(2.1, 1.32, 12, 4);
  flagGeoTemplate.translate(1.05, 0, 0);
  const enemyFlagMeshes: Array<{ mesh: THREE.Mesh; phaseOffset: number }> = [];

  for (const [i, spec] of [
    { kind: "pakistan" as const, x: -7.5, z: -20.5 },
    { kind: "pakistan" as const, x: -2.2, z: -21.2 },
    { kind: "china" as const, x: 2.2, z: -21.2 },
    { kind: "china" as const, x: 7.5, z: -20.5 },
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

  // Instanced Enemy Ranks behind the border (Pakistan x < 0, China x > 0)
  const enemyCrowdGeo = new THREE.PlaneGeometry(1.6, 2.0);
  enemyCrowdGeo.translate(0, 1.0, 0);
  const enemyTemplates: SoldierHandle[] = [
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
  for (let row = 0; row < 5; row++) {
    const zBase = -25.0 - row * 2.7;
    const cols = 16;
    const spanX = 32;
    for (let c = 0; c < cols; c++) {
      const idx = row * cols + c;
      const x = -spanX * 0.5 + (c / (cols - 1)) * spanX + (seeded(idx, 5) - 0.5) * 0.5;
      const z = zBase + (seeded(idx, 7) - 0.5) * 0.4;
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

  // 5. Enemy Heavy Tanks & Enemy Fighter Jets (Scene 1 & Scene 2 Threat)
  const pakTank: TankHandle = createIndianTank({
    unitNumber: "PK-01",
    baNumber: "HOSTILE-01",
    showTiranga: false,
    camoColors: ["#3A4034", "#272C24", "#4D5446"],
    headlightsOn: true,
    position: [ENEMY_PAK_TANK_POS[0], getBattlefieldGroundHeight(ENEMY_PAK_TANK_POS[0], -27), -27],
    rotationY: Math.PI - 0.14,
    scale: 0.92,
  });
  root.add(pakTank.group);

  const chinaTank: TankHandle = createIndianTank({
    unitNumber: "CN-02",
    baNumber: "HOSTILE-02",
    showTiranga: false,
    camoColors: ["#484F45", "#2E342D", "#5F685B"],
    headlightsOn: true,
    position: [ENEMY_CHINA_TANK_POS[0], getBattlefieldGroundHeight(ENEMY_CHINA_TANK_POS[0], -27.5), -27.5],
    rotationY: Math.PI + 0.12,
    scale: 0.92,
  });
  root.add(chinaTank.group);

  const enemyJet1: FighterJetHandle = createFighterJet({
    unitCode: "ENEMY-01",
    camoColors: ["#33383E", "#1F2327", "#484E56", "#141619"],
    scale: 0.65,
    afterburner: 1.4,
  });
  const enemyJet2: FighterJetHandle = createFighterJet({
    unitCode: "ENEMY-02",
    camoColors: ["#33383E", "#1F2327", "#484E56", "#141619"],
    scale: 0.65,
    afterburner: 1.4,
  });
  root.add(enemyJet1.group);
  root.add(enemyJet2.group);

  // 6. Indian Base Tank + Hero (@indiakifauj) + 2 Featured Jumping/Saluting Followers + 342-NPC Instanced Crowd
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
    position: [HERO_POS[0], heroY, HERO_POS[1]],
  });

  // Two featured follower characters beside Hero for Scene 6 ("bio ki website par live character!")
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
    username: `@${npcs[0]?.username ?? "himanshumathur807"}`,
    position: [feat1Pos[0], feat1Y, feat1Pos[1]],
  });
  const featured2 = renderSoldier(root, {
    faction: "india",
    loadout: "shield_grenade",
    pose: "ready",
    brow: "proud",
    mouth: "grin",
    username: `@${npcs[14]?.username ?? "bhavesh_sonalaki_2023"}`,
    position: [feat2Pos[0], feat2Y, feat2Pos[1]],
  });

  // Scene 6 Highlight Glow Disc under Hero + Featured Followers
  const glowDiscGeo = new THREE.RingGeometry(0.6, 2.9, 40);
  glowDiscGeo.rotateX(-Math.PI / 2);
  const glowDiscMat = new THREE.MeshBasicMaterial({
    color: "#FF9933",
    transparent: true,
    opacity: 0.42,
    side: THREE.DoubleSide,
  });
  const glowDisc = new THREE.Mesh(glowDiscGeo, glowDiscMat);
  glowDisc.position.set(HERO_POS[0] + 0.5, heroY + 0.06, HERO_POS[1] + 0.25);
  glowDisc.visible = false;
  root.add(glowDisc);

  // Full 342-NPC Zero-Overlap Instanced Crowd
  const crowd = createInstancedIndianCrowd(plan);
  root.add(crowd.group);

  // 7. Scene 5 Locked Command Centre Launchpad (BrahMos Missile + Emergency Lock Rings + Rafale Hologram)
  const launchpad = new THREE.Group();
  launchpad.name = "LockedCommandLaunchpad";
  const lpy = getBattlefieldGroundHeight(LAUNCHPAD_POS[0], LAUNCHPAD_POS[1]);
  launchpad.position.set(LAUNCHPAD_POS[0], lpy, LAUNCHPAD_POS[1]);
  root.add(launchpad);

  const padMat = new THREE.MeshStandardMaterial({ color: "#4B5563", roughness: 0.85, metalness: 0.2 });
  const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.36, 16), padMat);
  padMesh.position.y = 0.18;
  padMesh.receiveShadow = true;
  launchpad.add(padMesh);

  const gantryMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.65, metalness: 0.65 });
  const gantryRail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.1, 0.42), gantryMat);
  gantryRail.position.set(-0.8, 1.6, -0.3);
  gantryRail.rotation.z = -0.18;
  launchpad.add(gantryRail);

  const brahmos: MissileHandle = createMissile({
    serial: "BRAHMOS-II",
    isFiring: false,
    position: [0.0, 1.85, 0.0],
    rotation: [0.35, 0, -0.22],
    scale: 1.55,
  });
  launchpad.add(brahmos.group);

  const lockRingMat = new THREE.MeshBasicMaterial({
    color: "#EF4444",
    transparent: true,
    opacity: 0.65,
    side: THREE.DoubleSide,
  });
  const lockRing1 = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.07, 10, 48), lockRingMat);
  lockRing1.position.y = 1.8;
  lockRing1.rotation.x = Math.PI / 2;
  launchpad.add(lockRing1);

  const lockRing2 = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.06, 10, 48), lockRingMat);
  lockRing2.position.y = 2.6;
  launchpad.add(lockRing2);

  const signTex = makeLockSignTexture();
  const signMat = new THREE.MeshBasicMaterial({ map: signTex, side: THREE.DoubleSide });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.28), signMat);
  signMesh.position.set(0, 4.15, 0.1);
  launchpad.add(signMesh);

  // 8. Procedural VFX
  const fx: Day2FxHandle = createDay2Fx();
  root.add(fx.group);

  const jet1PosAt = (f: number): THREE.Vector3 | null => {
    if (f < 90 || f > 460) return null;
    const u = clamp((f - 90) / 370, 0, 1);
    return new THREE.Vector3(-12 + u * 16, 8.2 - Math.sin(u * Math.PI) * 1.4, -34 + u * 18);
  };
  const jet2PosAt = (f: number): THREE.Vector3 | null => {
    if (f < 120 || f > 460) return null;
    const u = clamp((f - 120) / 340, 0, 1);
    return new THREE.Vector3(14 - u * 18, 9.0 - Math.sin(u * Math.PI) * 1.2, -36 + u * 19);
  };

  const enemyDummy = new THREE.Object3D();
  const pakDustVec = new THREE.Vector3();
  const chinaDustVec = new THREE.Vector3();
  const jetLookVec = new THREE.Vector3();

  const update = (frame: number, camera: THREE.PerspectiveCamera) => {
    const t = frame / 30;
    const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;

    battlefield.setAtmosphere({
      windPhase: t * 2.4,
      dustIntensity: frame < CUTS.S3_START ? 0.65 : 0.48,
    });
    rimLight.intensity = frame >= CUTS.S6_START ? 1.3 : 0.72;

    // Blinking red warning beacons in Scene 1 & Scene 4
    const blinkOn = frame < CUTS.S2_START || (frame >= CUTS.S4_START && frame < CUTS.S5_START);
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

    // Instanced enemy ranks billboarded to camera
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

    // Enemy heavy tanks rolling toward zero-line during Scene 1 & Scene 2
    const tankAdv = smooth(frame / CUTS.S3_START);
    const pTz = THREE.MathUtils.lerp(-27.0, ENEMY_PAK_TANK_POS[1], tankAdv);
    const pTy = getBattlefieldGroundHeight(ENEMY_PAK_TANK_POS[0], pTz);
    pakTank.group.position.set(ENEMY_PAK_TANK_POS[0], pTy, pTz);
    pakTank.setPose({ trackPhase: tankAdv * 18, turretYaw: 0.08, gunElevation: 0.03 });
    pakDustVec.set(ENEMY_PAK_TANK_POS[0], pTy, pTz);

    const cTz = THREE.MathUtils.lerp(-27.5, ENEMY_CHINA_TANK_POS[1], tankAdv);
    const cTy = getBattlefieldGroundHeight(ENEMY_CHINA_TANK_POS[0], cTz);
    chinaTank.group.position.set(ENEMY_CHINA_TANK_POS[0], cTy, cTz);
    chinaTank.setPose({ trackPhase: tankAdv * 18, turretYaw: -0.08, gunElevation: 0.03 });
    chinaDustVec.set(ENEMY_CHINA_TANK_POS[0], cTy, cTz);

    // Enemy fighter jets streaking across enemy sky
    const updateJet = (jet: FighterJetHandle, posFn: (f: number) => THREE.Vector3 | null) => {
      const cur = posFn(frame);
      const prev = posFn(frame - 2);
      if (cur && prev) {
        jet.group.visible = true;
        jet.group.position.copy(cur);
        const dir = cur.clone().sub(prev).normalize();
        jetLookVec.copy(cur).sub(dir);
        jet.group.lookAt(jetLookVec);
        jet.group.rotateZ(0.14);
        jet.setFlightState({ throttle: 1.0, afterburner: 1.4, canardDeflection: 0.1, time: t });
      } else {
        jet.group.visible = false;
      }
    };
    updateJet(enemyJet1, jet1PosAt);
    updateJet(enemyJet2, jet2PosAt);

    // Indian Tank subtle guard turret sweep
    indiaTank.setPose({
      trackPhase: 0,
      turretYaw: Math.sin(t * 0.45) * 0.12,
      gunElevation: 0.06,
    });

    // Hero (@indiakifauj) lip-sync & salute in Scene 6 & 7
    const isHeroSaluting = frame >= CUTS.S6_START;
    const hopHero = frame >= CUTS.S6_START && frame < CUTS.S7_START ? Math.abs(Math.sin(frame * 0.25)) * 0.12 : 0;
    hero.group.position.y = heroY + hopHero;
    hero.group.lookAt(camX, heroY + hopHero, camZ);
    hero.update({
      faction: "india",
      loadout: isHeroSaluting ? "none" : "rifle",
      pose: isHeroSaluting ? "salute" : "ready",
      brow: "proud",
      mouth: talk(rms),
      blink: periodicBlink(frame, 30, 7),
      frame,
      windPhase: t * 2.4,
      username: "@indiakifauj",
    });

    // Featured followers beside Hero (jumping/saluting in highlight glow during Scene 6)
    const isS6 = frame >= CUTS.S6_START && frame < CUTS.S7_START;
    glowDisc.visible = isS6;
    if (isS6) {
      glowDiscMat.opacity = 0.35 + 0.22 * Math.sin(frame * 0.35);
    }
    const hop1 = isS6 ? Math.abs(Math.sin(frame * 0.28 + 0.8)) * 0.18 : 0;
    const hop2 = isS6 ? Math.abs(Math.sin(frame * 0.28 + 2.1)) * 0.16 : 0;
    featured1.group.position.y = feat1Y + hop1;
    featured1.group.lookAt(camX, feat1Y + hop1, camZ);
    featured1.update({
      faction: "india",
      loadout: frame >= CUTS.S6_START ? "none" : "flag",
      pose: frame >= CUTS.S6_START ? "salute" : "ready",
      brow: "proud",
      mouth: isS6 ? "grin" : "closed",
      blink: periodicBlink(frame, 30, 19),
      frame,
      windPhase: t * 2.4,
      username: `@${npcs[0]?.username ?? "himanshumathur807"}`,
    });

    featured2.group.position.y = feat2Y + hop2;
    featured2.group.lookAt(camX, feat2Y + hop2, camZ);
    featured2.update({
      faction: "india",
      loadout: frame >= CUTS.S7_START ? "none" : "shield_grenade",
      pose: frame >= CUTS.S7_START ? "salute" : "ready",
      brow: "proud",
      mouth: isS6 ? "grin" : "closed",
      blink: periodicBlink(frame, 30, 31),
      frame,
      windPhase: t * 2.4,
      username: `@${npcs[14]?.username ?? "bhavesh_sonalaki_2023"}`,
    });

    // Update all 342 full-detail instanced Indian jawans + crisp nameplates (Saluting in Scene 7!)
    const isCrowdSaluting = frame >= CUTS.S7_START;
    crowd.update(camera, isCrowdSaluting, frame);

    // Locked Command Centre Launchpad animation (Scene 5)
    lockRing1.rotation.z = t * 1.4;
    lockRing2.rotation.y = -t * 1.1;
    lockRing2.rotation.x = Math.sin(t * 0.8) * 0.35;
    lockRingMat.opacity = 0.48 + 0.3 * Math.abs(Math.sin(t * 4.2));
    signMesh.lookAt(camX, lpy + 4.15, camZ);
    brahmos.setState({ isFiring: false, dropPhase: 0, plumeIntensity: 0, plumePhase: t });

    fx.update(frame, jet1PosAt, jet2PosAt, [pakDustVec, chinaDustVec]);
  };

  const dispose = () => {
    scene.remove(root);
    scene.fog = null;
    extGeo.dispose();
    extGroundMat.dispose();
    expandedSkyGeo.dispose();
    expandedSkyMat.dispose();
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
    padMat.dispose();
    gantryMat.dispose();
    lockRingMat.dispose();
    signTex.dispose();
    signMat.dispose();
    crowd.dispose();
    fx.dispose();
  };

  return { root, plan, update, dispose };
}
