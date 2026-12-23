// 3D World builder for Day4IndiaKiFauj:
// - Expanded 960m x 1280m arid border battlefield + 1500m sky dome
// - Hero Jawan (@indiakifauj) with VO_RMS lip-sync + Scene 1 enemy missile strike behind Hero
// - 10,406 Indian Army unchanged (342 detailed front + 10,064 instanced bg, all unique @usernames)
// - Golden Jasoos (@gumnaam_a_333) returning across border with secret intel dossier + 3D Golden Badge
// - 20,000+ Enemy Infantry (Pakistan, China, rear USA) with strict >= 2.15m spacing
// - 72 Enemy Tanks & Large Standing Missile Launchers spaced every 25m x 26m (20-30m grid)
// - 10 Enemy Fighter Jets + 3 B-2 Stealth Bombers + USA Rear Defense Systems (THAAD/Patriot + Radars)
import * as THREE from "three";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import {
  BATTLEFIELD_PALETTE,
  buildMountainRidgeGeometry,
  createB2Bomber,
  createBattlefield,
  createFighterJet,
  createIndianTank,
  createMissile,
  createRafaleJet,
  periodicBlink,
  renderSoldier,
  renderSoldier2D,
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
  computeDay4ArmyPlan,
  computeDay4EnemyArmyPlan,
  createBackgroundArmy10k,
  createInstancedIndianCrowd,
  makeHorizonBattalionTexture,
  makeSoftSoldierSilhouetteTexture,
  type Day4ArmyPlan,
  type Day4EnemyPlan,
  type NpcEntry,
} from "./crowdLayout";
import { createDay4Fx, type Day4FxHandle } from "./fx";
import {
  AGNI5_POS,
  CUTS,
  DAY4_INDIA_FPS,
  ENEMY_FLAG_SPECS,
  ENEMY_HEAVY_GRID,
  ENEMY_JET_COUNT,
  HERO_POS,
  LAUNCHPAD_POS,
  MISSILE_IMPACT_FRAME,
  MOUNTAIN_RIDGES,
  TANK_INDIA_POS,
  USA_DEFENSE_POSITIONS,
  b2BomberPosAt,
  enemyJetPosAt,
  getDay4GroundHeight,
  getFocusBlurAt,
  incomingMissilePosAt,
  jasoosPosAt,
  rafaleLeadPosAt,
} from "./timeline";
import { VO_RMS } from "./voRms";

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function makeFlagTexture(kind: "china" | "pakistan" | "usa"): THREE.CanvasTexture {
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
  } else if (kind === "china") {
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
  } else {
    // USA flag
    for (let s = 0; s < 13; s++) {
      ctx.fillStyle = s % 2 === 0 ? "#B22234" : "#FFFFFF";
      ctx.fillRect(0, (s * 160) / 13, 256, 160 / 13 + 1);
    }
    ctx.fillStyle = "#1E3A8A";
    ctx.fillRect(0, 0, 112, 86);
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 5; col++) {
        drawStar(14 + col * 21, 13 + r * 20, 4.2, "#FFFFFF");
      }
    }
  }

  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 252, 156);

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
  ctx.font = "900 50px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("GOLDEN JASOOS", 256, 102);

  ctx.fillStyle = "#7F1D1D";
  ctx.font = "900 32px Arial Black, sans-serif";
  ctx.fillText("@gumnaam_a_333", 256, 174);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSecretFileTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#E7C98B";
  ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 310);

  ctx.save();
  ctx.translate(128, 130);
  ctx.rotate(-0.22);
  ctx.strokeStyle = "#DC2626";
  ctx.lineWidth = 7;
  ctx.strokeRect(-92, -32, 184, 64);
  ctx.fillStyle = "#DC2626";
  ctx.font = "900 28px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TOP SECRET", 0, 2);
  ctx.restore();

  ctx.fillStyle = "#111111";
  ctx.font = "900 22px Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("DAY 5 INTEL", 128, 248);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeUsaSilhouetteSoldierTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 320;
  const ctx = c.getContext("2d")!;
  renderSoldier2D(ctx, {
    faction: "russia",
    loadout: "rifle",
    pose: "ready",
    brow: "angry",
    mouth: "closed",
    blink: 0,
    windPhase: 0.7,
    inkColor: "#0B0A0C",
    canvas2D: { x: 128, y: 294, scale: 0.56 },
  });
  // Darken into menacing US tactical coalition silhouette while preserving crisp comic ink silhouette
  ctx.globalCompositeOperation = "source-atop";
  ctx.fillStyle = "rgba(18, 26, 44, 0.52)";
  ctx.fillRect(0, 0, 256, 320);
  ctx.globalCompositeOperation = "source-over";
  // US shoulder/chest star badge
  ctx.fillStyle = "#3B82F6";
  ctx.fillRect(114, 152, 28, 16);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(118, 156, 6, 6);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  return t;
}

function makeStormSkyTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#040812");
  grad.addColorStop(0.28, "#070D18");
  grad.addColorStop(0.54, "#0E1728");
  grad.addColorStop(0.72, "#141F30");
  grad.addColorStop(0.86, "#1E1826");
  grad.addColorStop(1.0, "#090D16");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Volumetric storm cloud bands & dramatic cyan/crimson rim glow near horizon
  for (let i = 0; i < 24; i++) {
    const cx = ((i * 173) % 1024);
    const cy = 175 + ((i * 47) % 160);
    const rx = 140 + (i % 4) * 55;
    const ry = 18 + (i % 3) * 12;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    if (i % 3 === 0) {
      g.addColorStop(0, "rgba(56, 189, 248, 0.08)");
    } else if (i % 3 === 1) {
      g.addColorStop(0, "rgba(220, 38, 38, 0.09)");
    } else {
      g.addColorStop(0, "rgba(10, 18, 32, 0.45)");
    }
    g.addColorStop(1, "rgba(7, 13, 24, 0)");
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeVolumetricFogBandTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(256, 64, 16, 256, 64, 248);
  g.addColorStop(0, inner);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 128);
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
  g.addColorStop(0, "rgba(22, 28, 40, 0.92)");
  g.addColorStop(0.55, "rgba(38, 48, 66, 0.65)");
  g.addColorStop(1, "rgba(38, 48, 66, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function writeBillboardMatrix(
  arr: Float32Array,
  offset: number,
  x: number,
  y: number,
  z: number,
  sx: number,
  sy: number,
  camX: number,
  camZ: number
) {
  const dx = camX - x;
  const dz = camZ - z;
  const len = Math.hypot(dx, dz) || 1;
  const fx = dx / len;
  const fz = dz / len;
  const rx = fz;
  const rz = -fx;

  arr[offset + 0] = rx * sx;
  arr[offset + 1] = 0;
  arr[offset + 2] = rz * sx;
  arr[offset + 3] = 0;
  arr[offset + 4] = 0;
  arr[offset + 5] = sy;
  arr[offset + 6] = 0;
  arr[offset + 7] = 0;
  arr[offset + 8] = fx;
  arr[offset + 9] = 0;
  arr[offset + 10] = fz;
  arr[offset + 11] = 0;
  arr[offset + 12] = x;
  arr[offset + 13] = y;
  arr[offset + 14] = z;
  arr[offset + 15] = 1;
}

export interface Day4WorldHandle {
  root: THREE.Group;
  plan: Day4ArmyPlan;
  enemyPlan: Day4EnemyPlan;
  enemyTankCount: number;
  enemyMissileLauncherCount: number;
  enemyJetCount: number;
  enemyInfantryCount: number;
  update: (frame: number, camera: THREE.PerspectiveCamera) => void;
  dispose: () => void;
}

export function createDay4World(scene: THREE.Scene): Day4WorldHandle {
  const npcs = npcsData as NpcEntry[];
  const followers = followersData as string[];
  const plan = computeDay4ArmyPlan(npcs, followers);
  const enemyPlan = computeDay4EnemyArmyPlan(ENEMY_HEAVY_GRID);

  const root = new THREE.Group();
  root.name = "Day4IndiaKiFaujWorld";
  scene.add(root);

  const defaultFogColor = new THREE.Color("#0B1422");
  const enemyCrimsonFogColor = new THREE.Color("#1E0C14");
  const cliffhangerFogColor = new THREE.Color("#14070D");
  const goldenFogColor = new THREE.Color("#101B2E");
  const sceneFog = new THREE.Fog("#0B1422", plan.fogNear, plan.fogFar);
  scene.fog = sceneFog;

  // Dual-color cinematic war-room lighting:
  // - Cool cyan-blue key light + warm saffron/gold rim light for India Hero, Jasoos & Agni-5
  // - Harsh crimson red atmospheric glow over Enemy plain + dark steel shadows
  const hemi = new THREE.HemisphereLight("#38BDF8", "#090E18", 0.58);
  root.add(hemi);

  const sun = new THREE.DirectionalLight("#67E8F9", 1.72);
  sun.position.set(22, 34, 24);
  sun.castShadow = true;
  sun.shadow.mapSize.set(512, 512);
  sun.shadow.camera.near = 1;
  sun.shadow.camera.far = 120;
  sun.shadow.camera.left = -24;
  sun.shadow.camera.right = 24;
  sun.shadow.camera.top = 24;
  sun.shadow.camera.bottom = -24;
  root.add(sun);

  const rimLight = new THREE.DirectionalLight("#FF9933", 1.52);
  rimLight.position.set(-14, 11, -18);
  root.add(rimLight);

  const enemyCrimsonDir = new THREE.DirectionalLight("#EF4444", 1.48);
  enemyCrimsonDir.position.set(16, 20, -90);
  root.add(enemyCrimsonDir);

  const enemyCrimsonGlowW = new THREE.PointLight("#DC2626", 9.0, 175, 1.05);
  enemyCrimsonGlowW.position.set(-34, 18, -82);
  root.add(enemyCrimsonGlowW);

  const enemyCrimsonGlowE = new THREE.PointLight("#DC2626", 9.0, 175, 1.05);
  enemyCrimsonGlowE.position.set(34, 18, -112);
  root.add(enemyCrimsonGlowE);

  const enemyCrimsonGlowDeep = new THREE.PointLight("#B91C1C", 11.0, 210, 1.0);
  enemyCrimsonGlowDeep.position.set(0, 26, -168);
  root.add(enemyCrimsonGlowDeep);

  const heroCyanSpot = new THREE.PointLight("#22D3EE", 3.6, 18, 1.35);
  heroCyanSpot.position.set(HERO_POS[0] - 1.4, 3.2, HERO_POS[1] + 2.6);
  root.add(heroCyanSpot);

  const agniRimSpot = new THREE.PointLight("#FF9933", 4.5, 22, 1.3);
  agniRimSpot.position.set(AGNI5_POS[0] + 2.5, 5.2, AGNI5_POS[1] - 3.5);
  root.add(agniRimSpot);

  const jasoosSpot = new THREE.PointLight("#FACC15", 0, 16, 1.45);
  jasoosSpot.position.set(2.25, 3.6, 2.4);
  root.add(jasoosSpot);

  // 1. Base Arid Border Battlefield + Expanded 960m x 1280m Flat Enemy Terrain & Far Mountain Ridges
  const battlefield = createBattlefield({
    showWatchtower: true,
    showTiranga: true,
    showOutpostTents: true,
    showTerrain: false,
    showMountains: false,
    dustIntensity: 0.55,
    inkOutlines: true,
  });
  battlefield.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry instanceof THREE.SphereGeometry) {
      obj.visible = false;
    }
  });
  for (const veil of battlefield.dustVeils) {
    veil.position.z -= 410;
    const mat = veil.material as THREE.MeshBasicMaterial;
    if (mat && mat.color) mat.color.set("#475569");
  }
  root.add(battlefield.group);

  const extGeo = new THREE.PlaneGeometry(plan.campGroundWidth, plan.campGroundDepth, 64, 80);
  extGeo.rotateX(-Math.PI / 2);
  extGeo.translate(0, -0.02, plan.campCenterZ);
  const extPos = extGeo.getAttribute("position");
  for (let i = 0; i < extPos.count; i++) {
    const px = extPos.getX(i);
    const pz = extPos.getZ(i);
    extPos.setY(i, getDay4GroundHeight(px, pz) - 0.015);
  }
  extPos.needsUpdate = true;
  extGeo.computeVertexNormals();

  // Far background mountain ridges placed strictly BEHIND all enemy infantry (-421m), artillery & USA flags
  const ridgeMaterials = [
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#182233"), roughness: 0.95, metalness: 0.05 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#111927"), roughness: 0.97, metalness: 0.02 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#0B121D"), roughness: 0.99, metalness: 0.0 }),
  ];
  const ridgeGeos: THREE.BufferGeometry[] = [];
  MOUNTAIN_RIDGES.forEach((mr, idx) => {
    const rGeo = buildMountainRidgeGeometry(mr.width, mr.baseHeight, mr.peakVariance, mr.depth, mr.seed);
    ridgeGeos.push(rGeo);
    const rMesh = new THREE.Mesh(rGeo, ridgeMaterials[idx]);
    rMesh.position.set(mr.x, mr.y, mr.z);
    rMesh.castShadow = false;
    rMesh.receiveShadow = false;
    root.add(rMesh);
  });

  const extGroundMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color("#687382"),
    map: battlefield.textures.groundMap,
    bumpMap: battlefield.textures.groundBump,
    bumpScale: 0.07,
    roughnessMap: battlefield.textures.groundRoughness,
    roughness: 0.88,
    metalness: 0.08,
  });
  const extGround = new THREE.Mesh(extGeo, extGroundMat);
  extGround.receiveShadow = true;
  root.add(extGround);

  const stormSkyTex = makeStormSkyTexture();
  const expandedSkyGeo = new THREE.SphereGeometry(plan.skyRadius, 20, 12);
  const expandedSkyMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color("#FFFFFF"),
    map: stormSkyTex,
    side: THREE.BackSide,
    fog: false,
  });
  const expandedSky = new THREE.Mesh(expandedSkyGeo, expandedSkyMat);
  root.add(expandedSky);

  // Extended border fence across x = -168..+168
  const fenceZ = (x: number) => -12.5 - x * 0.08;
  const rustMat = new THREE.MeshStandardMaterial({ color: "#4A3B2C", roughness: 0.78, metalness: 0.62 });
  const extFencePosts: Array<[number, number]> = [];
  for (let x = -168; x <= -31.5; x += 4.5) extFencePosts.push([x, fenceZ(x)]);
  for (let x = 31.5; x <= 168; x += 4.5) extFencePosts.push([x, fenceZ(x)]);
  const extPostGeo = new THREE.BoxGeometry(0.11, 1.65, 0.11);
  const extPostInst = new THREE.InstancedMesh(extPostGeo, rustMat, extFencePosts.length);
  extPostInst.castShadow = false;
  extPostInst.receiveShadow = false;
  extPostInst.frustumCulled = true;
  extPostInst.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, -12.5), 175);
  const fenceDummy = new THREE.Object3D();
  for (let i = 0; i < extFencePosts.length; i++) {
    const [fx, fz] = extFencePosts[i];
    const fy = getDay4GroundHeight(fx, fz);
    fenceDummy.position.set(fx, fy + 0.8, fz);
    fenceDummy.rotation.set(0.05, 0.08, 0.02);
    fenceDummy.updateMatrix();
    extPostInst.setMatrixAt(i, fenceDummy.matrix);
  }
  extPostInst.instanceMatrix.needsUpdate = true;
  root.add(extPostInst);

  // Blinking red warning beacons along border line
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF2A2A" });
  const beaconPoleMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.6, metalness: 0.6 });
  const beaconBulbGeo = new THREE.SphereGeometry(0.2, 10, 8);
  const beaconMastGeo = new THREE.CylinderGeometry(0.05, 0.07, 1.8, 8);
  const beaconMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < 21; i++) {
    const bx = -60 + i * 6.0;
    const bz = fenceZ(bx) + 0.45;
    const by = getDay4GroundHeight(bx, bz);
    const mast = new THREE.Mesh(beaconMastGeo, beaconPoleMat);
    mast.position.set(bx, by + 0.85, bz);
    root.add(mast);
    const bulb = new THREE.Mesh(beaconBulbGeo, beaconMat);
    bulb.position.set(bx, by + 1.8, bz);
    root.add(bulb);
    beaconMeshes.push(bulb);
  }

  // 2. Enemy Flags (Pakistan, China, and prominent center-rear USA flags)
  const chinaFlagTex = makeFlagTexture("china");
  const pakFlagTex = makeFlagTexture("pakistan");
  const usaFlagTex = makeFlagTexture("usa");
  const poleMat = new THREE.MeshStandardMaterial({ color: "#2D3136", roughness: 0.65, metalness: 0.5 });
  const poleGeo = new THREE.CylinderGeometry(0.06, 0.09, 8.2, 8);
  const flagGeoTemplate = new THREE.PlaneGeometry(3.6, 2.2, 12, 4);
  flagGeoTemplate.translate(1.8, 0, 0);
  const enemyFlagMeshes: Array<{ mesh: THREE.Mesh; phaseOffset: number; scale: number }> = [];

  const flagSpecs = ENEMY_FLAG_SPECS;

  for (const [i, spec] of flagSpecs.entries()) {
    const fy = getDay4GroundHeight(spec.x, spec.z);
    const pole = new THREE.Mesh(poleGeo, poleMat);
    pole.scale.set(spec.kind === "usa" ? 1.6 : 1, spec.scale, spec.kind === "usa" ? 1.6 : 1);
    pole.position.set(spec.x, fy + 4.1 * spec.scale, spec.z);
    root.add(pole);

    const fGeo = flagGeoTemplate.clone();
    const fMat = new THREE.MeshStandardMaterial({
      map: spec.kind === "china" ? chinaFlagTex : spec.kind === "pakistan" ? pakFlagTex : usaFlagTex,
      roughness: 0.78,
      emissive: spec.kind === "usa" ? "#1E293B" : "#000000",
      emissiveIntensity: spec.kind === "usa" ? 0.16 : 0,
      side: THREE.DoubleSide,
    });
    const fMesh = new THREE.Mesh(fGeo, fMat);
    fMesh.scale.setScalar(spec.scale);
    fMesh.position.set(spec.x, fy + 7.05 * spec.scale, spec.z);
    fMesh.rotation.y = spec.kind === "usa" ? 0.14 : 0.22;
    root.add(fMesh);
    enemyFlagMeshes.push({ mesh: fMesh, phaseOffset: i * 1.1, scale: spec.scale });
  }

  // 3. 1,00,000+ Enemy Army Smart LOD:
  //    - Front 24 rows (pakFrontMeshes[0..2], chinaFrontMeshes[0..2]): varied realistic soldier.ts models
  //    - Mid/far rows (pakFarInst, chinaFarInst, usaInst): dark storm silhouette LOD
  //    - Deep horizon ranks (horizonInst): 1,120 wide battalion strips (~84,000 distant silhouettes)
  const enemyCrowdGeo = new THREE.PlaneGeometry(1.6, 2.0);
  enemyCrowdGeo.translate(0, 1.0, 0);

  const frontVariantConfigs: Array<{ loadout: SoldierLoadout; pose: SoldierPose; brow: SoldierBrowMood }> = [
    { loadout: "rifle", pose: "ready", brow: "angry" },
    { loadout: "rifle", pose: "march", brow: "angry" },
    { loadout: "shield_grenade", pose: "ready", brow: "angry" },
  ];
  const makeFrontSoldierTex = (faction: "pakistan" | "china", cfg: (typeof frontVariantConfigs)[number]) => {
    const c = document.createElement("canvas");
    c.width = 192;
    c.height = 240;
    const ctx = c.getContext("2d")!;
    renderSoldier2D(ctx, {
      faction,
      loadout: cfg.loadout,
      pose: cfg.pose,
      brow: cfg.brow,
      mouth: "closed",
      blink: 0,
      windPhase: 0.9,
      inkColor: "#0B0A0C",
      canvas2D: { x: 96, y: 220, scale: 0.42 },
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    return tex;
  };

  const pakFrontTextures = frontVariantConfigs.map((cfg) => makeFrontSoldierTex("pakistan", cfg));
  const chinaFrontTextures = frontVariantConfigs.map((cfg) => makeFrontSoldierTex("china", cfg));
  const usaSilhouetteTex = makeUsaSilhouetteSoldierTexture();
  usaSilhouetteTex.generateMipmaps = false;
  usaSilhouetteTex.minFilter = THREE.LinearFilter;

  const pakFarSilTex = makeSoftSoldierSilhouetteTexture("#1E151B", "#0D090D");
  const chinaFarSilTex = makeSoftSoldierSilhouetteTexture("#22171D", "#0E0A0E");
  const horizonTex = makeHorizonBattalionTexture();

  const pakFrontMats = pakFrontTextures.map(
    (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
  );
  const chinaFrontMats = chinaFrontTextures.map(
    (tex) => new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide })
  );
  const enemyCrowdMats = [
    new THREE.MeshBasicMaterial({ map: usaSilhouetteTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ map: pakFarSilTex, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ map: chinaFarSilTex, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide }),
    new THREE.MeshBasicMaterial({ map: horizonTex, transparent: true, alphaTest: 0.1, side: THREE.DoubleSide }),
  ];

  const pakFrontBuckets = [0, 1, 2].map((vk) =>
    enemyPlan.slots.filter((s) => s.faction === "pakistan" && s.lodTier === "front" && s.variantKey === vk)
  );
  const chinaFrontBuckets = [0, 1, 2].map((vk) =>
    enemyPlan.slots.filter((s) => s.faction === "china" && s.lodTier === "front" && s.variantKey === vk)
  );
  const pakFarSlots = enemyPlan.slots.filter((s) => s.faction === "pakistan" && s.lodTier === "far");
  const chinaFarSlots = enemyPlan.slots.filter((s) => s.faction === "china" && s.lodTier === "far");
  const usaSlots = enemyPlan.slots.filter((s) => s.faction === "usa");
  const horizonRanks = enemyPlan.horizonRanks;

  const pakFrontMeshes = pakFrontBuckets.map((list, idx) => {
    const im = new THREE.InstancedMesh(enemyCrowdGeo, pakFrontMats[idx], Math.max(1, list.length));
    im.count = list.length;
    return im;
  });
  const chinaFrontMeshes = chinaFrontBuckets.map((list, idx) => {
    const im = new THREE.InstancedMesh(enemyCrowdGeo, chinaFrontMats[idx], Math.max(1, list.length));
    im.count = list.length;
    return im;
  });
  const usaInst = new THREE.InstancedMesh(enemyCrowdGeo, enemyCrowdMats[0], Math.max(1, usaSlots.length));
  const pakFarInst = new THREE.InstancedMesh(enemyCrowdGeo, enemyCrowdMats[1], Math.max(1, pakFarSlots.length));
  const chinaFarInst = new THREE.InstancedMesh(enemyCrowdGeo, enemyCrowdMats[2], Math.max(1, chinaFarSlots.length));

  const horizonGeo = new THREE.PlaneGeometry(1.0, 1.0);
  horizonGeo.translate(0, 0.5, 0);
  const horizonInst = new THREE.InstancedMesh(horizonGeo, enemyCrowdMats[3], Math.max(1, horizonRanks.length));

  usaInst.count = usaSlots.length;
  pakFarInst.count = pakFarSlots.length;
  chinaFarInst.count = chinaFarSlots.length;
  horizonInst.count = horizonRanks.length;

  const computeBatchSphere = (list: ReadonlyArray<{ x: number; z: number }>) => {
    if (list.length === 0) return new THREE.Sphere(new THREE.Vector3(0, 1.5, -100), 10);
    let mnX = Infinity, mxX = -Infinity, mnZ = Infinity, mxZ = -Infinity;
    for (const s of list) {
      if (s.x < mnX) mnX = s.x;
      if (s.x > mxX) mxX = s.x;
      if (s.z < mnZ) mnZ = s.z;
      if (s.z > mxZ) mxZ = s.z;
    }
    const cx = (mnX + mxX) * 0.5;
    const cz = (mnZ + mxZ) * 0.5;
    return new THREE.Sphere(new THREE.Vector3(cx, 1.5, cz), Math.hypot((mxX - mnX) * 0.5, (mxZ - mnZ) * 0.5) + 8);
  };

  for (let i = 0; i < 3; i++) {
    pakFrontMeshes[i].castShadow = false;
    pakFrontMeshes[i].receiveShadow = false;
    pakFrontMeshes[i].frustumCulled = true;
    pakFrontMeshes[i].boundingSphere = computeBatchSphere(pakFrontBuckets[i]);

    chinaFrontMeshes[i].castShadow = false;
    chinaFrontMeshes[i].receiveShadow = false;
    chinaFrontMeshes[i].frustumCulled = true;
    chinaFrontMeshes[i].boundingSphere = computeBatchSphere(chinaFrontBuckets[i]);
  }

  for (const [inst, src] of [
    [usaInst, usaSlots],
    [pakFarInst, pakFarSlots],
    [chinaFarInst, chinaFarSlots],
    [horizonInst, horizonRanks],
  ] as const) {
    inst.castShadow = false;
    inst.receiveShadow = false;
    inst.frustumCulled = true;
    inst.boundingSphere = computeBatchSphere(src);
  }

  // Static orientation for deep horizon battalion ranks facing +Z camera
  const hDummy = new THREE.Object3D();
  for (let i = 0; i < horizonRanks.length; i++) {
    const hr = horizonRanks[i];
    hDummy.position.set(hr.x, hr.y, hr.z);
    hDummy.rotation.set(0, 0, 0);
    hDummy.scale.set(hr.scaleX, hr.scaleY, 1);
    hDummy.updateMatrix();
    horizonInst.setMatrixAt(i, hDummy.matrix);
  }
  horizonInst.instanceMatrix.needsUpdate = true;

  root.add(...pakFrontMeshes, ...chinaFrontMeshes, pakFarInst, chinaFarInst, usaInst, horizonInst);

  // 4. Enemy Heavy Artillery Grid (72 units every 25m x 26m: 36 Tanks + 36 Standing Missile Launchers)
  const heroEnemyTanks: Array<{ handle: TankHandle; spec: (typeof ENEMY_HEAVY_GRID)[number]; dustVec: THREE.Vector3 }> = [];
  const heroEnemyMissiles: MissileHandle[] = [];
  const instTankSpecs: Array<(typeof ENEMY_HEAVY_GRID)[number]> = [];
  const instMissileSpecs: Array<(typeof ENEMY_HEAVY_GRID)[number]> = [];

  const instPadMat = new THREE.MeshStandardMaterial({ color: "#3F454E", roughness: 0.85, metalness: 0.25 });
  const instGantryMat = new THREE.MeshStandardMaterial({ color: "#1E2229", roughness: 0.65, metalness: 0.6 });
  const instMissileBodyMat = new THREE.MeshStandardMaterial({ color: "#CBD5E1", roughness: 0.45, metalness: 0.35 });
  const instMissileTipMat = new THREE.MeshStandardMaterial({ color: "#DC2626", roughness: 0.4, metalness: 0.3 });

  for (const spec of ENEMY_HEAVY_GRID) {
    const gy = getDay4GroundHeight(spec.x, spec.z);
    if (spec.isHeroDetailed) {
      if (spec.kind === "tank") {
        const handle = createIndianTank({
          unitNumber: `${spec.faction === "pakistan" ? "PK" : "CN"}-${spec.col}`,
          baNumber: `HOSTILE-${spec.row}${spec.col}`,
          showTiranga: false,
          camoColors:
            spec.faction === "pakistan"
              ? ["#3A4034", "#272C24", "#4D5446"]
              : ["#484F45", "#2E342D", "#5F685B"],
          headlightsOn: true,
          castShadow: false,
          receiveShadow: false,
          position: [spec.x, gy, spec.z],
          rotationY: Math.PI + (spec.x < 0 ? -0.08 : 0.08),
          scale: 0.96,
        });
        root.add(handle.group);
        heroEnemyTanks.push({ handle, spec, dustVec: new THREE.Vector3(spec.x, gy, spec.z) });
      } else {
        const stand = new THREE.Group();
        stand.position.set(spec.x, gy, spec.z);
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 2.0, 0.5, 10), instPadMat);
        pad.position.y = 0.25;
        const gantry = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), instGantryMat);
        gantry.position.set(-0.9, 2.6, -0.35);
        stand.add(pad, gantry);
        const mHandle = createMissile({
          serial: `ENM-${spec.row}${spec.col}`,
          isFiring: false,
          castShadow: false,
          receiveShadow: false,
          position: [0, 3.6, 0],
          rotation: [Math.PI / 2, 0, 0],
          scale: 2.3,
        });
        stand.add(mHandle.group);
        heroEnemyMissiles.push(mHandle);
        root.add(stand);
      }
    } else {
      if (spec.kind === "tank") instTankSpecs.push(spec);
      else instMissileSpecs.push(spec);
    }
  }

  // Lightweight InstancedMesh composite for deep/flank tanks (hull + turret + barrel)
  const instHullGeo = new THREE.BoxGeometry(3.1, 1.05, 5.4);
  const instTurretGeo = new THREE.BoxGeometry(2.1, 0.72, 2.5);
  const instBarrelGeo = new THREE.CylinderGeometry(0.11, 0.13, 3.8, 6);
  instBarrelGeo.rotateX(Math.PI / 2);
  const instTankMat = new THREE.MeshStandardMaterial({ color: "#3D4439", roughness: 0.78, metalness: 0.3 });

  const instTankHulls = new THREE.InstancedMesh(instHullGeo, instTankMat, Math.max(1, instTankSpecs.length));
  const instTankTurrets = new THREE.InstancedMesh(instTurretGeo, instTankMat, Math.max(1, instTankSpecs.length));
  const instTankBarrels = new THREE.InstancedMesh(instBarrelGeo, instGantryMat, Math.max(1, instTankSpecs.length));
  instTankHulls.count = instTankSpecs.length;
  instTankTurrets.count = instTankSpecs.length;
  instTankBarrels.count = instTankSpecs.length;
  const enemyArtillerySphere = new THREE.Sphere(new THREE.Vector3(0, 3, -90), 175);
  instTankHulls.boundingSphere = enemyArtillerySphere;
  instTankTurrets.boundingSphere = enemyArtillerySphere;
  instTankBarrels.boundingSphere = enemyArtillerySphere;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < instTankSpecs.length; i++) {
    const sp = instTankSpecs[i];
    const ty = getDay4GroundHeight(sp.x, sp.z);
    dummy.position.set(sp.x, ty + 0.62, sp.z);
    dummy.rotation.set(0, Math.PI, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instTankHulls.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sp.x, ty + 1.48, sp.z - 0.1);
    dummy.updateMatrix();
    instTankTurrets.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sp.x, ty + 1.52, sp.z + 2.2);
    dummy.updateMatrix();
    instTankBarrels.setMatrixAt(i, dummy.matrix);
  }
  instTankHulls.instanceMatrix.needsUpdate = true;
  instTankTurrets.instanceMatrix.needsUpdate = true;
  instTankBarrels.instanceMatrix.needsUpdate = true;
  root.add(instTankHulls, instTankTurrets, instTankBarrels);

  // Lightweight InstancedMesh composite for deep/flank standing missiles (pad + gantry + body + warhead cone)
  const instPadGeo = new THREE.CylinderGeometry(1.7, 2.0, 0.5, 8);
  const instGantryGeo = new THREE.BoxGeometry(0.45, 5.4, 0.45);
  const instBodyGeo = new THREE.CylinderGeometry(0.48, 0.56, 6.2, 8);
  const instConeGeo = new THREE.ConeGeometry(0.48, 1.85, 8);

  const instPads = new THREE.InstancedMesh(instPadGeo, instPadMat, Math.max(1, instMissileSpecs.length));
  const instGantries = new THREE.InstancedMesh(instGantryGeo, instGantryMat, Math.max(1, instMissileSpecs.length));
  const instBodies = new THREE.InstancedMesh(instBodyGeo, instMissileBodyMat, Math.max(1, instMissileSpecs.length));
  const instCones = new THREE.InstancedMesh(instConeGeo, instMissileTipMat, Math.max(1, instMissileSpecs.length));
  instPads.count = instMissileSpecs.length;
  instGantries.count = instMissileSpecs.length;
  instBodies.count = instMissileSpecs.length;
  instCones.count = instMissileSpecs.length;
  instPads.boundingSphere = enemyArtillerySphere;
  instGantries.boundingSphere = enemyArtillerySphere;
  instBodies.boundingSphere = enemyArtillerySphere;
  instCones.boundingSphere = enemyArtillerySphere;

  for (let i = 0; i < instMissileSpecs.length; i++) {
    const sp = instMissileSpecs[i];
    const my = getDay4GroundHeight(sp.x, sp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);

    dummy.position.set(sp.x, my + 0.25, sp.z);
    dummy.updateMatrix();
    instPads.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sp.x - 0.9, my + 2.7, sp.z - 0.3);
    dummy.updateMatrix();
    instGantries.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sp.x, my + 3.4, sp.z);
    dummy.updateMatrix();
    instBodies.setMatrixAt(i, dummy.matrix);

    dummy.position.set(sp.x, my + 7.42, sp.z);
    dummy.updateMatrix();
    instCones.setMatrixAt(i, dummy.matrix);
  }
  instPads.instanceMatrix.needsUpdate = true;
  instGantries.instanceMatrix.needsUpdate = true;
  instBodies.instanceMatrix.needsUpdate = true;
  instCones.instanceMatrix.needsUpdate = true;
  root.add(instPads, instGantries, instBodies, instCones);

  // 5. USA Rear Heavy Defense Systems (THAAD / Patriot Multi-Tube Launchers & Phased-Array Radars)
  const usaSteelMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.65, metalness: 0.55 });
  const usaRadarMat = new THREE.MeshStandardMaterial({ color: "#38BDF8", emissive: "#0284C7", emissiveIntensity: 0.4, roughness: 0.4 });
  const usaBaseGeo = new THREE.BoxGeometry(5.5, 1.4, 8.5);
  const usaTubeGeo = new THREE.CylinderGeometry(0.45, 0.45, 8.2, 6);
  const usaRadarPanelGeo = new THREE.BoxGeometry(7.2, 5.2, 1.2);
  const usaRadarHeads: THREE.Group[] = [];

  for (const uSpec of USA_DEFENSE_POSITIONS) {
    const uy = getDay4GroundHeight(uSpec.x, uSpec.z);
    const grp = new THREE.Group();
    grp.position.set(uSpec.x, uy, uSpec.z);
    const base = new THREE.Mesh(usaBaseGeo, usaSteelMat);
    base.position.y = 0.7;
    grp.add(base);

    if (uSpec.kind === "launcher") {
      // Angled 6-tube heavy defense missile battery pointing forward (+Z)
      const pod = new THREE.Group();
      pod.position.set(0, 3.4, 0);
      pod.rotation.x = 0.68;
      for (const tx of [-1.2, 0, 1.2]) {
        for (const ty of [-0.55, 0.55]) {
          const tube = new THREE.Mesh(usaTubeGeo, instGantryMat);
          tube.position.set(tx, ty, 0);
          pod.add(tube);
        }
      }
      grp.add(pod);
    } else {
      const rHead = new THREE.Group();
      rHead.position.set(0, 5.0, 0);
      const dish = new THREE.Mesh(usaRadarPanelGeo, usaSteelMat);
      const face = new THREE.Mesh(new THREE.BoxGeometry(6.4, 4.4, 0.2), usaRadarMat);
      face.position.z = 0.62;
      rHead.add(dish, face);
      grp.add(rHead);
      usaRadarHeads.push(rHead);
    }
    root.add(grp);
  }

  // 6. Enemy Air Force: 10 Fighter Jets (2 shared templates cloned -> 2 texture bundles instead of 10)
  const cloneFighterFromTemplate = (tpl: FighterJetHandle): FighterJetHandle => {
    tpl.canards.forEach((c, i) => {
      c.name = `__canard_${i}`;
    });
    tpl.afterburners.forEach((ab, i) => {
      ab.name = `__ab_${i}`;
    });
    const clonedGroup = tpl.group.clone();
    const canards = tpl.canards.map((_, i) => clonedGroup.getObjectByName(`__canard_${i}`)!).filter(Boolean);
    const afterburners = tpl.afterburners
      .map((_, i) => clonedGroup.getObjectByName(`__ab_${i}`) as THREE.Group)
      .filter(Boolean);
    return {
      group: clonedGroup,
      airframe: clonedGroup,
      canards,
      missileMounts: [],
      afterburners,
      textures: tpl.textures,
      setFlightState: (st) => {
        const ab = clamp(st.afterburner ?? st.throttle ?? 0.85, 0, 1.6);
        const time = st.time ?? 0;
        const defl = st.canardDeflection ?? 0;
        for (const c of canards) c.rotation.x = defl;
        for (let i = 0; i < afterburners.length; i++) {
          const g = afterburners[i];
          g.visible = ab > 0.04;
          if (g.visible) {
            const flicker = 0.93 + Math.sin(time * 32 + i * 1.4) * 0.07;
            g.scale.set(0.85 + ab * 0.18, 0.85 + ab * 0.18, ab * flicker);
          }
        }
      },
    };
  };

  const hostileJetTemplate = createFighterJet({
    unitCode: "HOSTILE-01",
    camoColors: ["#23272D", "#15181C", "#383E46", "#0D0F12"],
    scale: 1.55,
    afterburner: 1.4,
    castShadow: false,
    receiveShadow: false,
  });
  const usaJetTemplate = createFighterJet({
    unitCode: "USA-01",
    camoColors: ["#1E293B", "#0F172A", "#334155", "#020617"],
    scale: 1.55,
    afterburner: 1.4,
    castShadow: false,
    receiveShadow: false,
  });

  const enemyJets: FighterJetHandle[] = Array.from({ length: ENEMY_JET_COUNT }, (_, idx) => {
    const jet =
      idx === 0
        ? hostileJetTemplate
        : idx === 6
          ? usaJetTemplate
          : cloneFighterFromTemplate(idx >= 6 ? usaJetTemplate : hostileJetTemplate);
    root.add(jet.group);
    return jet;
  });
  const enemyJetPosFns = enemyJets.map(
    (_, idx) => (f: number) => {
      const p = enemyJetPosAt(idx, f);
      return p ? new THREE.Vector3(...p) : null;
    }
  );

  const b2Template = createB2Bomber({
    scale: 2.75,
    flying: true,
    showContrails: true,
    attachRimLight: true,
    castShadow: false,
    receiveShadow: false,
  });
  root.add(b2Template);
  const b2Bombers: Array<{ mesh: THREE.Group; ctrl: B2BomberController | null }> = [0, 1, 2].map((idx) => {
    if (idx === 0) {
      return { mesh: b2Template, ctrl: b2Template.userData.b2Controller as B2BomberController };
    }
    const wing = b2Template.clone();
    wing.scale.setScalar(2.3);
    root.add(wing);
    return { mesh: wing, ctrl: null };
  });

  // 7. Scene 1 Incoming Enemy Missile Strike (frames 88..133)
  const strikeMissile = createMissile({
    serial: "STRIKE-01",
    isFiring: true,
    scale: 1.85,
  });
  strikeMissile.group.visible = false;
  root.add(strikeMissile.group);

  // 8. India Side: Arjun Tank, Hero (@indiakifauj), Golden Jasoos (@gumnaam_a_333), 10,406 Army, S-400/BrahMos, Agni-5, Twin Rafales
  const indiaTank: TankHandle = createIndianTank({
    unitNumber: "02",
    baNumber: "↑ 04B 21902X",
    showTiranga: true,
    headlightsOn: true,
    position: [TANK_INDIA_POS[0], getDay4GroundHeight(TANK_INDIA_POS[0], TANK_INDIA_POS[1]), TANK_INDIA_POS[1]],
    rotationY: 0.22,
    scale: 0.92,
  });
  root.add(indiaTank.group);

  const heroY = getDay4GroundHeight(HERO_POS[0], HERO_POS[1]);
  const hero = renderSoldier(root, {
    faction: "india",
    loadout: "rifle",
    pose: "ready",
    brow: "proud",
    mouth: "closed",
    username: "@indiakifauj",
    position: [HERO_POS[0], heroY, HERO_POS[1]],
  });

  // Golden Jasoos (@gumnaam_a_333) returning with Secret Intel Dossier
  const jasoosSoldier = renderSoldier(root, {
    faction: "india",
    loadout: "none",
    pose: "march",
    brow: "proud",
    mouth: "closed",
    username: "@gumnaam_a_333",
    position: [2.25, getDay4GroundHeight(2.25, 0.25), 0.25],
  });
  jasoosSoldier.group.visible = false;

  const secretFileTex = makeSecretFileTexture();
  const dossierGeo = new THREE.BoxGeometry(0.42, 0.56, 0.06);
  const dossierMat = new THREE.MeshBasicMaterial({ map: secretFileTex });
  const dossierMesh = new THREE.Mesh(dossierGeo, dossierMat);
  dossierMesh.position.set(0.46, 0.95, 0.26);
  dossierMesh.rotation.set(0.15, -0.25, -0.18);
  jasoosSoldier.group.add(dossierMesh);

  // Golden Jasoos Ground Halo + 3D Rotating Metallic Badge above @gumnaam_a_333
  const glowDiscGeo = new THREE.RingGeometry(0.65, 2.2, 36);
  glowDiscGeo.rotateX(-Math.PI / 2);
  const glowDiscMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
  });
  const glowDisc = new THREE.Mesh(glowDiscGeo, glowDiscMat);
  glowDisc.visible = false;
  root.add(glowDisc);

  const jasoosBadgeGroup = new THREE.Group();
  jasoosBadgeGroup.visible = false;
  root.add(jasoosBadgeGroup);

  const jasoosTex = makeGoldenJasoosTexture();
  const badgeRimGeo = new THREE.CylinderGeometry(0.92, 0.92, 0.12, 32);
  badgeRimGeo.rotateX(Math.PI / 2);
  const badgeRimMat = new THREE.MeshStandardMaterial({ color: "#FACC15", metalness: 0.85, roughness: 0.22 });
  jasoosBadgeGroup.add(new THREE.Mesh(badgeRimGeo, badgeRimMat));

  const badgeFaceGeo = new THREE.PlaneGeometry(1.48, 0.74);
  const badgeFaceMat = new THREE.MeshBasicMaterial({ map: jasoosTex });
  const badgeFront = new THREE.Mesh(badgeFaceGeo, badgeFaceMat);
  badgeFront.position.z = 0.07;
  const badgeBack = new THREE.Mesh(badgeFaceGeo, badgeFaceMat);
  badgeBack.position.z = -0.07;
  badgeBack.rotation.y = Math.PI;
  jasoosBadgeGroup.add(badgeFront, badgeBack);

  const badgeHaloGeo = new THREE.TorusGeometry(1.08, 0.045, 10, 48);
  const badgeHaloMat = new THREE.MeshBasicMaterial({ color: "#FDE047" });
  const badgeHalo = new THREE.Mesh(badgeHaloGeo, badgeHaloMat);
  jasoosBadgeGroup.add(badgeHalo);

  // India's exact 10,406 unique @username army (342 front + 10,064 instanced bg)
  const frontCrowd = createInstancedIndianCrowd(plan);
  root.add(frontCrowd.group);
  const bgArmy = createBackgroundArmy10k(plan);
  root.add(bgArmy.group);

  // S-400 + BrahMos Launchpad
  const launchpad = new THREE.Group();
  const lpy = getDay4GroundHeight(LAUNCHPAD_POS[0], LAUNCHPAD_POS[1]);
  launchpad.position.set(LAUNCHPAD_POS[0], lpy, LAUNCHPAD_POS[1]);
  root.add(launchpad);

  const padMat = new THREE.MeshStandardMaterial({ color: "#4B5563", roughness: 0.85, metalness: 0.2 });
  const gantryMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.65, metalness: 0.65 });
  const padMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 3.0, 0.36, 18), padMat);
  padMesh.position.y = 0.18;
  launchpad.add(padMesh);
  const gantryRail = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.1, 0.42), gantryMat);
  gantryRail.position.set(-0.9, 1.6, -0.3);
  gantryRail.rotation.z = -0.18;
  launchpad.add(gantryRail);
  const brahmos = createMissile({
    serial: "BRAHMOS-PJ10",
    isFiring: false,
    position: [-0.25, 1.85, 0.0],
    rotation: [0.35, 0, -0.22],
    scale: 1.5,
  });
  launchpad.add(brahmos.group);

  // Towering Agni-5 ICBM Display + Silhouette Unlock Preview Ring (Scene 5)
  const agniStand = new THREE.Group();
  const agniY = getDay4GroundHeight(AGNI5_POS[0], AGNI5_POS[1]);
  agniStand.position.set(AGNI5_POS[0], agniY, AGNI5_POS[1]);
  root.add(agniStand);

  const agniBaseGeo = new THREE.CylinderGeometry(1.85, 2.2, 0.58, 16);
  const agniBase = new THREE.Mesh(agniBaseGeo, padMat);
  agniBase.position.y = 0.29;
  agniStand.add(agniBase);

  const agniTowerGeo = new THREE.BoxGeometry(0.48, 5.8, 0.48);
  const agniTower = new THREE.Mesh(agniTowerGeo, gantryMat);
  agniTower.position.set(-1.05, 2.9, -0.35);
  agniStand.add(agniTower);

  const agni5 = createMissile({
    serial: "AGNI-5",
    isFiring: false,
    position: [0, 4.1, 0],
    rotation: [Math.PI / 2, 0, 0],
    scale: 2.5,
  });
  agniStand.add(agni5.group);

  const agniUnlockRingMat = new THREE.MeshBasicMaterial({
    color: "#FACC15",
    transparent: true,
    opacity: 0.75,
    side: THREE.DoubleSide,
  });
  const agniUnlockRing = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.08, 10, 48), agniUnlockRingMat);
  agniUnlockRing.rotation.x = Math.PI / 2;
  agniUnlockRing.position.y = 1.6;
  agniStand.add(agniUnlockRing);

  // Twin IAF Rafale Fighter Jets
  const rafale1 = createRafaleJet({ scale: 1.15, afterburner: 1.35, tricolorSmoke: true });
  const rafale2 = createRafaleJet({ scale: 1.15, afterburner: 1.35, tricolorSmoke: true });
  const rafale1Ctrl = rafale1.userData.rafaleController as RafaleJetController;
  const rafale2Ctrl = rafale2.userData.rafaleController as RafaleJetController;
  root.add(rafale1, rafale2);

  // Storm cloud layer + Volumetric-style atmospheric fog bands (crimson enemy mist + cool India tactical mist)
  const stormTex = makeStormCloudTexture();
  const stormGroup = new THREE.Group();
  stormGroup.visible = false;
  root.add(stormGroup);
  const stormCloudGeo = new THREE.PlaneGeometry(54, 18);
  const stormCloudMat = new THREE.MeshBasicMaterial({
    map: stormTex,
    transparent: true,
    opacity: 0.86,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  for (let c = 0; c < 14; c++) {
    const cloud = new THREE.Mesh(stormCloudGeo, stormCloudMat);
    cloud.position.set(-115 + c * 18, 56 + (c % 3) * 5.0, -180 - (c % 4) * 20);
    stormGroup.add(cloud);
  }

  const crimsonFogTex = makeVolumetricFogBandTexture(
    "rgba(185, 28, 28, 0.30)",
    "rgba(127, 29, 29, 0.16)",
    "rgba(20, 10, 16, 0)"
  );
  const cyanFogTex = makeVolumetricFogBandTexture(
    "rgba(56, 189, 248, 0.18)",
    "rgba(15, 36, 58, 0.10)",
    "rgba(7, 13, 24, 0)"
  );
  const fogBandGeo = new THREE.PlaneGeometry(140, 18);
  const crimsonFogMat = new THREE.MeshBasicMaterial({
    map: crimsonFogTex,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  const cyanFogMat = new THREE.MeshBasicMaterial({
    map: cyanFogTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false,
  });
  const fogBandGroup = new THREE.Group();
  root.add(fogBandGroup);
  for (let i = 0; i < 8; i++) {
    const band = new THREE.Mesh(fogBandGeo, crimsonFogMat);
    band.position.set(-70 + (i % 3) * 70, 5.2 + (i % 2) * 3.8, -58 - i * 19);
    fogBandGroup.add(band);
  }
  for (let i = 0; i < 4; i++) {
    const band = new THREE.Mesh(fogBandGeo, cyanFogMat);
    band.position.set(-45 + i * 30, 4.5 + (i % 2) * 2.5, -6 + i * 7);
    fogBandGroup.add(band);
  }

  // VFX
  const fx: Day4FxHandle = createDay4Fx(heroEnemyTanks.length, enemyJets.length);
  root.add(fx.group);

  const jetLookVec = new THREE.Vector3();
  const rafaleLookVec = new THREE.Vector3();
  const b2LookVec = new THREE.Vector3();
  let lastEnemyCamX = Number.NaN;
  let lastEnemyCamZ = Number.NaN;

  const update = (frame: number, camera: THREE.PerspectiveCamera) => {
    const t = frame / DAY4_INDIA_FPS;
    const rms = VO_RMS[clamp(frame, 0, VO_RMS.length - 1)] ?? 0;

    // Dark Storm & Dual-Color Atmospheric Transitions (30fps)
    const inEnemyScan = frame >= CUTS.S2_START && frame < CUTS.S3_START;
    const inStorm = frame >= CUTS.S4_START && frame < CUTS.S5_START;
    const inCliffhanger = frame >= 1578 && frame < CUTS.S7_START;
    const inGoldenSweep = frame >= 1980;
    const focus = getFocusBlurAt(frame);

    fogBandGroup.position.x = Math.sin(t * 0.28) * 5.5;

    if (inStorm) {
      sceneFog.color.copy(enemyCrimsonFogColor);
      sceneFog.near = 90;
      sceneFog.far = 520;
      sun.intensity = 1.05;
      hemi.intensity = 0.52;
      rimLight.intensity = 1.25;
      enemyCrimsonDir.intensity = 1.95;
      expandedSkyMat.color.set("#C9C0D8");
      jasoosSpot.intensity = 0;
      stormGroup.visible = true;
      stormGroup.position.x = Math.sin(t * 0.35) * 6.0;
      stormGroup.position.y = Math.cos(t * 0.5) * 1.1;
    } else if (inEnemyScan) {
      sceneFog.color.copy(enemyCrimsonFogColor);
      sceneFog.near = 80;
      sceneFog.far = 480;
      sun.intensity = 1.18;
      hemi.intensity = 0.55;
      rimLight.intensity = 1.15;
      enemyCrimsonDir.intensity = 1.85;
      expandedSkyMat.color.set("#DFC4CC");
      jasoosSpot.intensity = 0;
      stormGroup.visible = false;
    } else if (inCliffhanger) {
      sceneFog.color.copy(cliffhangerFogColor);
      sceneFog.near = focus.fogNear;
      sceneFog.far = focus.fogFar;
      sun.intensity = 1.15;
      hemi.intensity = 0.42;
      rimLight.intensity = 1.75;
      enemyCrimsonDir.intensity = 1.4;
      expandedSkyMat.color.set("#947488");
      jasoosSpot.intensity = 5.4 + Math.sin(frame * 0.3) * 0.85;
      stormGroup.visible = false;
    } else {
      sceneFog.color.copy(inGoldenSweep ? goldenFogColor : defaultFogColor);
      sceneFog.near = focus.active ? focus.fogNear : plan.fogNear;
      sceneFog.far = focus.active ? focus.fogFar : plan.fogFar;
      sun.intensity = inGoldenSweep ? 1.92 : 1.72;
      hemi.intensity = inGoldenSweep ? 0.76 : 0.58;
      rimLight.intensity = inGoldenSweep ? 2.15 : 1.52;
      enemyCrimsonDir.intensity = 1.35;
      expandedSkyMat.color.set(inGoldenSweep ? "#FFE6BE" : "#FFFFFF");
      jasoosSpot.intensity = frame >= 520 && frame < CUTS.S4_START ? 4.4 : 0;
      stormGroup.visible = false;
    }

    battlefield.setAtmosphere({
      windPhase: t * 2.4,
      dustIntensity: frame < CUTS.S3_START || inStorm ? 0.65 : 0.46,
    });

    // Blinking border beacons
    const blinkOn = frame < CUTS.S3_START || (frame >= CUTS.S4_START && frame < CUTS.S5_START);
    const pulse = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(frame * 0.55));
    beaconMat.color.setRGB(blinkOn ? 1.0 * pulse : 0.25, blinkOn ? 0.12 : 0.05, 0.08);
    for (const b of beaconMeshes) b.scale.setScalar(blinkOn ? 0.9 + pulse * 0.35 : 0.75);

    // Smooth multi-harmonic anime waving for enemy + USA flags
    for (const ef of enemyFlagMeshes) {
      const posAttr = ef.mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vy = posAttr.getY(i);
        const wave =
          Math.sin(vx * 2.1 - t * 3.8 + ef.phaseOffset + vy * 0.55) * 0.2 +
          Math.sin(vx * 4.3 - t * 6.2 + ef.phaseOffset) * 0.06;
        posAttr.setZ(i, wave * (vx / 3.6));
      }
      posAttr.needsUpdate = true;
    }

    // Scene-aware visibility & billboard LOD culling for fast CPU Swangle rendering
    const camX = camera.position.x;
    const camZ = camera.position.z;
    const enemyFacingVisible =
      (frame >= CUTS.S2_START && frame < CUTS.S3_START) ||
      (frame >= CUTS.S4_START && frame < CUTS.S5_START) ||
      (frame >= CUTS.S6_START && frame < 1484);

    for (let i = 0; i < 3; i++) {
      pakFrontMeshes[i].visible = enemyFacingVisible;
      chinaFrontMeshes[i].visible = enemyFacingVisible;
    }
    pakFarInst.visible = enemyFacingVisible;
    chinaFarInst.visible = enemyFacingVisible;
    usaInst.visible = enemyFacingVisible;
    horizonInst.visible = enemyFacingVisible;

    if (enemyFacingVisible && (Math.abs(camX - lastEnemyCamX) > 0.55 || Math.abs(camZ - lastEnemyCamZ) > 0.55)) {
      lastEnemyCamX = camX;
      lastEnemyCamZ = camZ;

      const writeBatch = (im: THREE.InstancedMesh, list: typeof pakFarSlots) => {
        const arr = im.instanceMatrix.array as Float32Array;
        for (let i = 0; i < list.length; i++) {
          const s = list[i];
          writeBillboardMatrix(arr, i * 16, s.x, s.y, s.z, s.scale, s.scale, camX, camZ);
        }
        im.instanceMatrix.needsUpdate = true;
      };
      for (let i = 0; i < 3; i++) {
        writeBatch(pakFrontMeshes[i], pakFrontBuckets[i]);
        writeBatch(chinaFrontMeshes[i], chinaFrontBuckets[i]);
      }
      writeBatch(pakFarInst, pakFarSlots);
      writeBatch(chinaFarInst, chinaFarSlots);
      writeBatch(usaInst, usaSlots);
    }

    // Enemy hero tanks & USA radar rotation
    const tankDustVecs: THREE.Vector3[] = [];
    for (const et of heroEnemyTanks) {
      et.handle.setPose({
        trackPhase: t * 3.5,
        turretYaw: Math.sin(t * 0.5 + et.spec.col) * 0.08,
        gunElevation: 0.04,
      });
      tankDustVecs.push(et.dustVec);
    }
    for (const m of heroEnemyMissiles) {
      m.setState({ isFiring: false, dropPhase: 0, plumeIntensity: 0, plumePhase: t });
    }
    for (const ur of usaRadarHeads) {
      ur.rotation.y = Math.sin(t * 0.85) * 0.65;
    }

    // 10 Enemy Fighter Jets continuous smooth patrols
    for (let j = 0; j < enemyJets.length; j++) {
      const jet = enemyJets[j];
      const cur = enemyJetPosFns[j](frame);
      const prev = enemyJetPosFns[j](frame - 2);
      if (cur && prev) {
        jet.group.visible = true;
        jet.group.position.copy(cur);
        const dir = cur.clone().sub(prev).normalize();
        jetLookVec.copy(cur).sub(dir);
        jet.group.lookAt(jetLookVec);
        jet.group.rotateZ(0.14 + Math.sin(t * 1.4 + j * 0.7) * 0.09);
        jet.setFlightState({ throttle: 1.0, afterburner: 1.45, canardDeflection: 0.1, time: t });
      } else {
        jet.group.visible = false;
      }
    }

    // 3 B-2 Stealth Bombers (S4 & S6)
    for (let i = 0; i < b2Bombers.length; i++) {
      const b2Pos = b2BomberPosAt(i, frame);
      const b2Prev = b2BomberPosAt(i, frame - 2);
      if (b2Pos && b2Prev) {
        const curV = new THREE.Vector3(...b2Pos);
        const prevV = new THREE.Vector3(...b2Prev);
        const dir = curV.clone().sub(prevV).normalize();
        b2Bombers[i].mesh.visible = true;
        b2Bombers[i].mesh.position.copy(curV);
        b2LookVec.copy(curV).add(dir);
        b2Bombers[i].mesh.lookAt(b2LookVec);
        if (b2Bombers[i].ctrl) {
          updateB2Bomber(b2Bombers[i].mesh, t, { flying: true, bank: 0.14 });
        } else {
          b2Bombers[i].mesh.rotateZ(0.14);
        }
      } else {
        b2Bombers[i].mesh.visible = false;
      }
    }

    // Scene 1 Incoming Enemy Missile Strike (frames 88..132)
    const mCur = incomingMissilePosAt(frame);
    const mPrev = incomingMissilePosAt(frame - 2);
    if (mCur && mPrev && frame <= MISSILE_IMPACT_FRAME) {
      const curV = new THREE.Vector3(...mCur);
      const prevV = new THREE.Vector3(...mPrev);
      const dir = curV.clone().sub(prevV).normalize();
      strikeMissile.group.visible = true;
      strikeMissile.group.position.copy(curV);
      // Missile nose is -Z, so lookAt(cur - dir) points -Z along +dir
      strikeMissile.group.lookAt(curV.clone().sub(dir));
      strikeMissile.setState({ isFiring: true, dropPhase: 1, plumeIntensity: 1.4, plumePhase: t * 4 });
    } else {
      strikeMissile.group.visible = false;
    }

    // Twin IAF Rafales (S6B & S7B)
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
      updateRafaleJet(rafale1, t, { afterburner: 1.4, tricolorSmoke: true, bank: -0.2 });

      const wingPos = curV.clone().add(new THREE.Vector3(-4.2, 1.2, -3.5));
      rafale2.visible = true;
      rafale2.position.copy(wingPos);
      rafaleLookVec.copy(wingPos).add(dir);
      rafale2.lookAt(rafaleLookVec);
      updateRafaleJet(rafale2, t, { afterburner: 1.35, tricolorSmoke: true, bank: -0.22 });
    } else {
      rafale1.visible = false;
      rafale2.visible = false;
    }

    // Indian Arjun Tank
    indiaTank.setPose({ trackPhase: 0, turretYaw: Math.sin(t * 0.45) * 0.12, gunElevation: 0.06 });

    // Hero (@indiakifauj) pose & VO_RMS lip-sync
    let heroPose: SoldierPose = "ready";
    let heroLoadout: SoldierLoadout = "rifle";
    let heroBrow: SoldierBrowMood = "proud";
    let heroBob = 0;

    if (frame < CUTS.S2_START) {
      heroPose = "ready";
      heroLoadout = "rifle";
      heroBrow = frame >= MISSILE_IMPACT_FRAME ? "shocked" : "angry";
    } else if (frame < CUTS.S4_START) {
      heroPose = "salute";
      heroLoadout = "none";
      heroBrow = "proud";
    } else if (frame < CUTS.S5_START) {
      heroPose = "ready";
      heroLoadout = "rifle";
      heroBrow = "angry";
    } else if (frame < CUTS.S6_START) {
      heroPose = "point";
      heroLoadout = "none";
      heroBrow = "proud";
    } else if (frame < CUTS.S7_START) {
      heroPose = "ready";
      heroLoadout = "rifle";
      heroBrow = "proud";
    } else if (frame < 1863) {
      heroPose = "point";
      heroLoadout = "none";
      heroBrow = "proud";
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
      blink: periodicBlink(frame, DAY4_INDIA_FPS, 7),
      frame,
      windPhase: t * 2.4,
      username: "@indiakifauj",
    });

    // Golden Jasoos (@gumnaam_a_333) Entry + Secret Intel Dossier + Golden Badge
    const jp = jasoosPosAt(frame);
    if (jp) {
      const jy = getDay4GroundHeight(jp[0], jp[1]);
      const running = frame < 532;
      const jBob = running ? Math.abs(Math.sin(frame * 0.42)) * 0.14 : 0;
      jasoosSoldier.group.visible = true;
      jasoosSoldier.group.position.set(jp[0], jy + jBob, jp[1]);
      jasoosSoldier.group.lookAt(camX, jy + jBob, camZ);
      jasoosSoldier.update({
        faction: "india",
        loadout: "none",
        pose: running ? "march" : frame >= 1980 ? "salute" : "ready",
        brow: "proud",
        mouth: frame >= 532 && frame < CUTS.S4_START ? talk(rms * 0.5) : "closed",
        blink: periodicBlink(frame, DAY4_INDIA_FPS, 23),
        frame,
        windPhase: t * 2.6,
        username: "@gumnaam_a_333",
      });
      dossierMesh.visible = !inGoldenSweep;

      const showJasoosBadge = (frame >= 522 && frame < CUTS.S4_START) || (frame >= 1578 && frame < CUTS.S7_START);
      jasoosBadgeGroup.visible = showJasoosBadge;
      glowDisc.visible = showJasoosBadge;
      if (showJasoosBadge) {
        glowDisc.position.set(jp[0], jy + 0.06, jp[1]);
        glowDiscMat.opacity = 0.42 + 0.24 * Math.sin(frame * 0.3);
        jasoosBadgeGroup.position.set(jp[0], jy + 2.86 + Math.sin(frame * 0.18) * 0.06, jp[1]);
        jasoosBadgeGroup.rotation.y = (frame - 522) * 0.06;
        badgeHalo.rotation.z = frame * 0.06;
      }
    } else {
      jasoosSoldier.group.visible = false;
      jasoosBadgeGroup.visible = false;
      glowDisc.visible = false;
    }

    // Update all 15,000 Indian Army Soldiers (hide nameplates during pure enemy scans for fast render)
    const isCrowdSaluting = (frame >= 650 && frame < CUTS.S4_START) || frame >= 1980;
    const showIndiaCrowd = !enemyFacingVisible || frame >= CUTS.S6_START;
    frontCrowd.group.visible = showIndiaCrowd;
    bgArmy.group.visible = showIndiaCrowd;
    if (showIndiaCrowd) {
      frontCrowd.update(camera, isCrowdSaluting, frame);
      bgArmy.update(camera, isCrowdSaluting, frame, !focus.active || frame >= CUTS.S5_START);
    }

    // Agni-5 silhouette unlock ring pulse (Scene 5)
    const inS5 = frame >= CUTS.S5_START && frame < CUTS.S6_START;
    agniUnlockRing.visible = inS5;
    if (inS5) {
      agniUnlockRing.position.y = 1.2 + Math.abs(Math.sin(t * 2.2)) * 5.2;
      agniUnlockRingMat.opacity = 0.45 + 0.4 * Math.sin(t * 6.0);
    }
    brahmos.setState({ isFiring: false, dropPhase: 0, plumeIntensity: 0, plumePhase: t });
    agni5.setState({ isFiring: false, dropPhase: 0, plumeIntensity: 0, plumePhase: t });

    fx.update(frame, enemyJetPosFns, tankDustVecs);
  };

  const dispose = () => {
    scene.remove(root);
    scene.fog = null;
    for (const rg of ridgeGeos) rg.dispose();
    for (const rm of ridgeMaterials) rm.dispose();
    extGeo.dispose();
    extGroundMat.dispose();
    stormSkyTex.dispose();
    expandedSkyGeo.dispose();
    expandedSkyMat.dispose();
    crimsonFogTex.dispose();
    cyanFogTex.dispose();
    fogBandGeo.dispose();
    crimsonFogMat.dispose();
    cyanFogMat.dispose();
    rustMat.dispose();
    extPostGeo.dispose();
    beaconBulbGeo.dispose();
    beaconMastGeo.dispose();
    beaconMat.dispose();
    beaconPoleMat.dispose();
    poleGeo.dispose();
    poleMat.dispose();
    flagGeoTemplate.dispose();
    chinaFlagTex.dispose();
    pakFlagTex.dispose();
    usaFlagTex.dispose();
    for (const ef of enemyFlagMeshes) {
      ef.mesh.geometry.dispose();
      (ef.mesh.material as THREE.Material).dispose();
    }
    enemyCrowdGeo.dispose();
    horizonGeo.dispose();
    for (const tex of pakFrontTextures) tex.dispose();
    for (const tex of chinaFrontTextures) tex.dispose();
    for (const mat of pakFrontMats) mat.dispose();
    for (const mat of chinaFrontMats) mat.dispose();
    usaSilhouetteTex.dispose();
    pakFarSilTex.dispose();
    chinaFarSilTex.dispose();
    horizonTex.dispose();
    for (const m of enemyCrowdMats) m.dispose();
    instPadMat.dispose();
    instGantryMat.dispose();
    instMissileBodyMat.dispose();
    instMissileTipMat.dispose();
    instHullGeo.dispose();
    instTurretGeo.dispose();
    instBarrelGeo.dispose();
    instTankMat.dispose();
    instPadGeo.dispose();
    instGantryGeo.dispose();
    instBodyGeo.dispose();
    instConeGeo.dispose();
    usaSteelMat.dispose();
    usaRadarMat.dispose();
    usaBaseGeo.dispose();
    usaTubeGeo.dispose();
    usaRadarPanelGeo.dispose();
    secretFileTex.dispose();
    dossierGeo.dispose();
    dossierMat.dispose();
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
    agniBaseGeo.dispose();
    agniTowerGeo.dispose();
    agniUnlockRingMat.dispose();
    stormTex.dispose();
    stormCloudGeo.dispose();
    stormCloudMat.dispose();
    rafale1Ctrl.dispose();
    rafale2Ctrl.dispose();
    for (const b of b2Bombers) b.ctrl?.dispose();
    frontCrowd.dispose();
    bgArmy.dispose();
    fx.dispose();
  };

  return {
    root,
    plan,
    enemyPlan,
    enemyTankCount: ENEMY_HEAVY_GRID.filter((u) => u.kind === "tank").length,
    enemyMissileLauncherCount: ENEMY_HEAVY_GRID.filter((u) => u.kind === "missile").length,
    enemyJetCount: enemyJets.length,
    enemyInfantryCount: enemyPlan.totalEnemyInfantry,
    update,
    dispose,
  };
}
