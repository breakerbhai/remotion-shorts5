// DAY 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s") PROCEDURAL 3D NIGHT VFX & PROPS
// Zero external VFX/videos, zero blur; crisp #111111 ink-outlined toon + Three.js procedural explosions:
// - 8 simultaneous Pakistan TEL missile launches (orange-red emissive cones, toon smoke trails, ground flash)
// - 8 S-400 blue-white interceptors colliding directly mid-air with incoming enemy missiles
// - Starburst cores, expanding torus shockwave rings, dark smoke puffs, and glowing flying ember sparks
// - Dissipating mid-air smoke clouds that the drone dives through in Beat 3
// - Rafale afterburner vapor trails + BrahMos tilted launcher with red laser targeting beam
// - Night sky dome (stars + crescent moon), sweeping searchlight cones, 16,900+ illuminated army

import * as THREE from "three";
import { createMissile, type MissileHandle } from "../../kit/military";
import {
  createAmmoCrateStack,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createEnemyHeavyMissileLauncher,
  createMilitarySupplyTruck,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type RadarDishHandle,
  type S400SystemHandle,
} from "../day7india/fx";
import {
  createAgni5HazardLockedPad,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createNoMansLandBarricades,
  createTankHatchCommander,
  createTankRollingDust,
  type Agni5LockedPadHandle,
  type HatchCommanderHandle,
  type TankDustHandle,
  type WavingFlagHandle,
} from "../day8india/fx";
import {
  ENEMY_INSTANCED_SOLDIERS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  PAK_LAUNCHERS,
  S400_POS,
} from "./crowdLayout";

export {
  createAgni5HazardLockedPad,
  createAmmoCrateStack,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createEnemyHeavyMissileLauncher,
  createMilitarySupplyTruck,
  createNoMansLandBarricades,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  createTankHatchCommander,
  createTankRollingDust,
  type Agni5LockedPadHandle,
  type HatchCommanderHandle,
  type RadarDishHandle,
  type S400SystemHandle,
  type TankDustHandle,
  type WavingFlagHandle,
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function addInkMesh(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  inkLine: THREE.LineBasicMaterial,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0]
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.castShadow = true;
  m.receiveShadow = true;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 28), inkLine));
  parent.add(m);
  return m;
}

// ============================================================================
// 1. MOONLIT NIGHT SKY DOME (STARS + CRESCENT MOON + CRISP HORIZON GLOW)
// ============================================================================
export function createNightSkyDome(): { mesh: THREE.Mesh; dispose: () => void } {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#040814");
  grad.addColorStop(0.38, "#0A1428");
  grad.addColorStop(0.62, "#132444");
  grad.addColorStop(0.84, "#1F3558");
  grad.addColorStop(1.0, "#24314A");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Crisp toon stars (upper hemisphere)
  for (let i = 0; i < 420; i++) {
    const sx = seeded(i, 1) * 1024;
    const sy = seeded(i, 2) * 245;
    const sr = 0.7 + seeded(i, 3) * 1.6;
    const alpha = 0.4 + seeded(i, 4) * 0.6;
    ctx.fillStyle = i % 9 === 0 ? `rgba(186,230,253,${alpha})` : `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp Crescent Moon
  const mx = 740;
  const my = 112;
  ctx.fillStyle = "#FEF3C7";
  ctx.beginPath();
  ctx.arc(mx, my, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#081020";
  ctx.beginPath();
  ctx.arc(mx + 10, my - 5, 21, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(340, 32, 20);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  const mesh = new THREE.Mesh(geo, mat);

  return {
    mesh,
    dispose: () => {
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}

// ============================================================================
// 2. SWEEPING BATTLEFIELD SEARCHLIGHT BEAMS (BEATS 3 & 6)
// ============================================================================
export interface NightSearchlightsHandle {
  group: THREE.Group;
  update: (frame: number, intensity: number) => void;
  dispose: () => void;
}

export function createNightSearchlights(): NightSearchlightsHandle {
  const group = new THREE.Group();
  group.name = "NightSearchlights";

  const geo = new THREE.ConeGeometry(4.2, 46, 16, 1, true);
  geo.translate(0, 23, 0);

  const mat = new THREE.MeshBasicMaterial({
    color: "#FEF08A",
    transparent: true,
    opacity: 0.14,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const baseMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.65, metalness: 0.6 });
  const spots: Array<{ pivot: THREE.Group; phase: number; speed: number; baseAz: number }> = [];
  const positions: Array<[number, number, number, number]> = [
    [-16, -20, 0.25, 0.9],
    [-8, -22, 0.12, 1.15],
    [0, -23, 0.0, 1.0],
    [8, -22, -0.12, 1.2],
    [16, -20, -0.25, 0.85],
    [-12, 12, 0.2, 1.05],
    [12, 12, -0.2, 1.05],
  ];

  for (let i = 0; i < positions.length; i++) {
    const [x, z, baseAz, speed] = positions[i];
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.6, 10), baseMat);
    pod.position.set(x, 0.3, z);
    group.add(pod);

    const pivot = new THREE.Group();
    pivot.position.set(x, 0.55, z);
    const beam = new THREE.Mesh(geo, mat);
    beam.rotation.x = 0.22;
    pivot.add(beam);
    group.add(pivot);
    spots.push({ pivot, phase: i * 1.15, speed, baseAz });
  }

  return {
    group,
    update: (frame, intensity) => {
      group.visible = intensity > 0.02;
      if (!group.visible) return;
      mat.opacity = 0.15 * clamp(intensity, 0, 1.2);
      const t = frame / 30;
      for (const s of spots) {
        s.pivot.rotation.y = s.baseAz + Math.sin(t * s.speed + s.phase) * 0.42;
        s.pivot.rotation.z = Math.cos(t * s.speed * 0.7 + s.phase) * 0.18;
      }
    },
    dispose: () => {
      geo.dispose();
      mat.dispose();
      baseMat.dispose();
    },
  };
}

// ============================================================================
// 3. MASSIVE 16,900+ NIGHT DIGITAL ARMY + PAKISTAN-ONLY RIDGE CROWD
// ============================================================================
function createInstancedSoldierGeometry(): THREE.BufferGeometry {
  const geo = new THREE.PlaneGeometry(0.9, 1.85);
  geo.translate(0, 0.925, 0);
  return geo;
}

function createSoldierRowTexture(faction: "india"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 256);
  const cols = ["#4C5A37", "#5A6B41", "#3D492C", "#65754A", "#465432", "#55643D"];
  const berets = ["#2F3E1E", "#384A24", "#263318", "#3F5129", "#2E3C1D", "#364622"];

  for (let s = 0; s < 6; s++) {
    const cx = 42 + s * 84;
    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.roundRect(cx - 19, 88, 38, 92, 10);
    ctx.fill();
    ctx.fillStyle = cols[s];
    ctx.beginPath();
    ctx.roundRect(cx - 15, 92, 30, 84, 8);
    ctx.fill();

    // Warm rim highlight on helmet & shoulders so night searchlights catch crisp silhouettes
    ctx.fillStyle = "#D4A373";
    ctx.fillRect(cx - 12, 178, 9, 44);
    ctx.fillRect(cx + 3, 178, 9, 44);
    ctx.fillStyle = "#1E221A";
    ctx.fillRect(cx - 14, 218, 12, 22);
    ctx.fillRect(cx + 2, 218, 12, 22);

    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.arc(cx, 56, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#C88A5B";
    ctx.beginPath();
    ctx.arc(cx, 56, 17, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111111";
    ctx.beginPath();
    ctx.ellipse(cx + 2, 41, 22, 12, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = berets[s];
    ctx.beginPath();
    ctx.ellipse(cx + 2, 41, 18, 9, -0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FF9933";
    ctx.fillRect(cx - 10, 102, 20, 4);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(cx - 10, 106, 20, 4);
    ctx.fillStyle = "#138808";
    ctx.fillRect(cx - 10, 110, 20, 4);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSingleSoldierBillboardTexture(faction: "india" | "pakistan"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 128, 256);

  const uniform = faction === "india" ? "#5A6B41" : "#3E4A39";
  const vest = faction === "india" ? "#3B4728" : "#283024";
  const helm = faction === "india" ? "#374824" : "#384134";

  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(38, 88, 52, 92, 12);
  ctx.fill();
  ctx.fillStyle = uniform;
  ctx.beginPath();
  ctx.roundRect(43, 93, 42, 82, 10);
  ctx.fill();
  ctx.fillStyle = vest;
  ctx.fillRect(48, 98, 32, 54);

  ctx.fillStyle = "#111111";
  ctx.fillRect(44, 178, 17, 56);
  ctx.fillRect(67, 178, 17, 56);
  ctx.fillStyle = uniform;
  ctx.fillRect(47, 180, 11, 38);
  ctx.fillRect(70, 180, 11, 38);
  ctx.fillStyle = "#1B1E18";
  ctx.fillRect(46, 218, 13, 18);
  ctx.fillRect(69, 218, 13, 18);

  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(64, 58, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#C88A5B";
  ctx.beginPath();
  ctx.arc(64, 58, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.ellipse(66, 40, 24, 12, -0.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = helm;
  ctx.beginPath();
  ctx.ellipse(66, 40, 20, 9, -0.1, 0, Math.PI * 2);
  ctx.fill();

  if (faction === "india") {
    ctx.fillStyle = "#FF9933";
    ctx.fillRect(52, 104, 24, 4);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(52, 108, 24, 4);
    ctx.fillStyle = "#138808";
    ctx.fillRect(52, 112, 24, 4);
  } else {
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(52, 104, 24, 12);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(52, 104, 7, 12);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export interface MassiveArmyHandle {
  group: THREE.Group;
  update: (camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createMassiveIndiaArmyNight(): MassiveArmyHandle {
  const group = new THREE.Group();
  group.name = "MassiveDigitalArmy16kNight";

  const geoSingle = createInstancedSoldierGeometry();
  const texSingle = createSingleSoldierBillboardTexture("india");
  const matSingle = new THREE.MeshStandardMaterial({
    map: texSingle,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.85,
    emissive: new THREE.Color("#2D3A22"),
    emissiveIntensity: 0.25,
  });

  const singleMesh = new THREE.InstancedMesh(geoSingle, matSingle, INDIA_INSTANCED_SOLDIERS.length);
  singleMesh.frustumCulled = false;

  const geoSquad = new THREE.PlaneGeometry(4.8, 1.85);
  geoSquad.translate(0, 0.925, 0);
  const texSquad = createSoldierRowTexture("india");
  const matSquad = new THREE.MeshStandardMaterial({
    map: texSquad,
    alphaTest: 0.32,
    side: THREE.DoubleSide,
    roughness: 0.88,
    emissive: new THREE.Color("#2D3A22"),
    emissiveIntensity: 0.28,
  });

  const squadMesh = new THREE.InstancedMesh(geoSquad, matSquad, INDIA_SQUAD_RANKS.length);
  squadMesh.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const update = (camPos: [number, number, number]) => {
    for (let i = 0; i < INDIA_INSTANCED_SOLDIERS.length; i++) {
      const s = INDIA_INSTANCED_SOLDIERS[i];
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      singleMesh.setMatrixAt(i, dummy.matrix);
    }
    singleMesh.instanceMatrix.needsUpdate = true;

    for (let i = 0; i < INDIA_SQUAD_RANKS.length; i++) {
      const s = INDIA_SQUAD_RANKS[i];
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      squadMesh.setMatrixAt(i, dummy.matrix);
    }
    squadMesh.instanceMatrix.needsUpdate = true;
  };

  group.add(singleMesh, squadMesh);
  return {
    group,
    update,
    dispose: () => {
      geoSingle.dispose();
      texSingle.dispose();
      matSingle.dispose();
      geoSquad.dispose();
      texSquad.dispose();
      matSquad.dispose();
    },
  };
}

export interface EnemyInstancedCrowdHandle {
  group: THREE.Group;
  update: (camPos: [number, number, number], visible: boolean) => void;
  dispose: () => void;
}

export function createPakistanRidgeInstancedCrowd(): EnemyInstancedCrowdHandle {
  const group = new THREE.Group();
  group.name = "PakistanRidgeInstancedCrowd";

  const geo = createInstancedSoldierGeometry();
  const tex = createSingleSoldierBillboardTexture("pakistan");
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    alphaTest: 0.35,
    side: THREE.DoubleSide,
    roughness: 0.88,
  });

  const mesh = new THREE.InstancedMesh(geo, mat, ENEMY_INSTANCED_SOLDIERS.length);
  mesh.frustumCulled = false;
  group.add(mesh);

  const dummy = new THREE.Object3D();
  const update = (camPos: [number, number, number], visible: boolean) => {
    group.visible = visible;
    if (!visible) return;
    for (let i = 0; i < ENEMY_INSTANCED_SOLDIERS.length; i++) {
      const s = ENEMY_INSTANCED_SOLDIERS[i];
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };

  return {
    group,
    update,
    dispose: () => {
      geo.dispose();
      tex.dispose();
      mat.dispose();
    },
  };
}

// ============================================================================
// 4. PROCEDURAL NIGHT MISSILE RAID, S-400 INTERCEPT & MID-AIR EXPLOSION CODE-VFX
// ============================================================================
function evalBezier3(
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  t: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const u = 1 - t;
  out.set(
    u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
    u * u * p0.z + 2 * u * t * p1.z + t * t * p2.z
  );
  return out;
}

export interface MissileBattleVfxHandle {
  group: THREE.Group;
  update: (frame: number) => void;
  getDynamicFlash: (frame: number) => {
    launchFlashPos: [number, number, number];
    launchFlashIntensity: number;
    interceptFlashPos: [number, number, number];
    interceptFlashIntensity: number;
  };
  dispose: () => void;
}

export function createMissileBattleVfx(): MissileBattleVfxHandle {
  const group = new THREE.Group();
  group.name = "ProceduralNightMissileVFX";

  // Shared geometries & toon materials (zero external textures/videos!)
  const smokeGeo = new THREE.IcosahedronGeometry(0.45, 1);
  const enemyConeGeo = new THREE.ConeGeometry(0.48, 2.4, 10);
  enemyConeGeo.rotateX(Math.PI / 2);
  const s400ConeGeo = new THREE.ConeGeometry(0.36, 2.2, 10);
  s400ConeGeo.rotateX(Math.PI / 2);
  const shockTorusGeo = new THREE.TorusGeometry(1.0, 0.14, 10, 32);
  const coreStarGeo = new THREE.IcosahedronGeometry(1.0, 0);
  const emberGeo = new THREE.OctahedronGeometry(0.18, 0);
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.85 });

  const matEnemyFlare = new THREE.MeshBasicMaterial({ color: "#FF5500" });
  const matEnemyCore = new THREE.MeshBasicMaterial({ color: "#FEF08A" });
  const matEnemySmoke = new THREE.MeshToonMaterial({ color: "#94A3B8" });
  const matLaunchSmoke = new THREE.MeshToonMaterial({ color: "#E2E8F0" });
  const matS400Flare = new THREE.MeshBasicMaterial({ color: "#38BDF8" });
  const matS400Core = new THREE.MeshBasicMaterial({ color: "#F0F9FF" });
  const matStarYellow = new THREE.MeshBasicMaterial({ color: "#FACC15", transparent: true, opacity: 0.95 });
  const matStarWhite = new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.95 });
  const matRingCyan = new THREE.MeshBasicMaterial({
    color: "#E0F2FE",
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
  });
  const matRingOrange = new THREE.MeshBasicMaterial({
    color: "#FB923C",
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const matDarkSmoke = new THREE.MeshToonMaterial({ color: "#334155" });
  const matMidSmoke = new THREE.MeshToonMaterial({ color: "#475569" });
  const matEmber = new THREE.MeshBasicMaterial({ color: "#FDE047" });
  const matEmberHot = new THREE.MeshBasicMaterial({ color: "#FF6B1A" });

  interface PairObjects {
    slot: (typeof PAK_LAUNCHERS)[number];
    enemyP0: THREE.Vector3;
    enemyP1: THREE.Vector3;
    enemyP2: THREE.Vector3;
    s400P0: THREE.Vector3;
    s400P1: THREE.Vector3;
    s400P2: THREE.Vector3;
    enemyMissile: MissileHandle;
    enemyFlareCone: THREE.Mesh;
    enemyCoreCone: THREE.Mesh;
    padLaunchCone: THREE.Mesh;
    padSmokePuffs: THREE.Mesh[];
    enemyTrailPuffs: THREE.Mesh[];
    s400Missile: MissileHandle;
    s400FlareCone: THREE.Mesh;
    s400CoreCone: THREE.Mesh;
    s400TrailPuffs: THREE.Mesh[];
    blastGroup: THREE.Group;
    starCoreWhite: THREE.Mesh;
    starCoreYellow: THREE.Mesh;
    ringA: THREE.Mesh;
    ringB: THREE.Mesh;
    smokePuffs: THREE.Mesh[];
    embers: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; speed: number }>;
  }

  // Drifting downwind smoke wisps around z = 4..9m so Beat 3 drone dives straight through dissipating toon smoke!
  const diveSmokePuffs: Array<{ mesh: THREE.Mesh; basePos: [number, number, number]; seed: number }> = [];
  for (let d = 0; d < 12; d++) {
    const sm = new THREE.Mesh(smokeGeo, d % 2 === 0 ? matDarkSmoke : matMidSmoke);
    sm.add(new THREE.LineSegments(new THREE.EdgesGeometry(smokeGeo, 35), inkLine));
    group.add(sm);
    diveSmokePuffs.push({
      mesh: sm,
      basePos: [
        1.2 + Math.sin(d * 1.9) * 3.8,
        5.5 + (d % 5) * 1.75,
        4.2 + (d % 4) * 1.45,
      ],
      seed: d,
    });
  }

  const pairs: PairObjects[] = [];

  for (let k = 0; k < PAK_LAUNCHERS.length; k++) {
    const slot = PAK_LAUNCHERS[k];
    const enemyP0 = new THREE.Vector3(slot.x, slot.y + 3.2, slot.z + 0.6);
    const enemyP2 = new THREE.Vector3(...slot.interceptPoint);
    const enemyP1 = new THREE.Vector3(
      (enemyP0.x + enemyP2.x) * 0.5,
      Math.max(enemyP0.y, enemyP2.y) + 9.5,
      (enemyP0.z + enemyP2.z) * 0.5
    );

    const tubeX = S400_POS.x + (k % 2 === 0 ? -0.62 : 0.62);
    const tubeZ = S400_POS.z + (k % 4 < 2 ? -1.25 : -0.35);
    const s400P0 = new THREE.Vector3(tubeX, 4.95, tubeZ);
    const s400P2 = new THREE.Vector3(...slot.interceptPoint);
    const s400P1 = new THREE.Vector3(
      S400_POS.x + (s400P2.x - S400_POS.x) * 0.35,
      Math.max(16.0, s400P2.y + 4.0),
      S400_POS.z + (s400P2.z - S400_POS.z) * 0.25
    );

    const enemyMissile = createMissile({
      serial: `PAK-${k + 1}`,
      isFiring: true,
      inkOutlines: true,
      scale: 1.45,
    });
    const enemyFlareCone = new THREE.Mesh(enemyConeGeo, matEnemyFlare);
    enemyFlareCone.position.set(0, 0, -1.6);
    const enemyCoreCone = new THREE.Mesh(enemyConeGeo, matEnemyCore);
    enemyCoreCone.scale.setScalar(0.58);
    enemyCoreCone.position.set(0, 0, -1.3);
    enemyMissile.group.add(enemyFlareCone, enemyCoreCone);
    group.add(enemyMissile.group);

    const padLaunchCone = new THREE.Mesh(new THREE.ConeGeometry(1.15, 3.8, 12), matEnemyFlare);
    padLaunchCone.position.set(slot.x, slot.y + 2.0, slot.z + 0.4);
    padLaunchCone.rotation.x = Math.PI;
    group.add(padLaunchCone);

    const padSmokePuffs: THREE.Mesh[] = [];
    for (let p = 0; p < 10; p++) {
      const puff = new THREE.Mesh(smokeGeo, p % 2 === 0 ? matLaunchSmoke : matEnemySmoke);
      group.add(puff);
      padSmokePuffs.push(puff);
    }

    const enemyTrailPuffs: THREE.Mesh[] = [];
    for (let p = 0; p < 14; p++) {
      const puff = new THREE.Mesh(smokeGeo, p % 3 === 0 ? matLaunchSmoke : matEnemySmoke);
      group.add(puff);
      enemyTrailPuffs.push(puff);
    }

    const s400Missile = createMissile({
      serial: `S400-${k + 1}`,
      isFiring: true,
      inkOutlines: true,
      scale: 1.25,
    });
    const s400FlareCone = new THREE.Mesh(s400ConeGeo, matS400Flare);
    s400FlareCone.position.set(0, 0, -1.4);
    const s400CoreCone = new THREE.Mesh(s400ConeGeo, matS400Core);
    s400CoreCone.scale.setScalar(0.58);
    s400CoreCone.position.set(0, 0, -1.15);
    s400Missile.group.add(s400FlareCone, s400CoreCone);
    group.add(s400Missile.group);

    const s400TrailPuffs: THREE.Mesh[] = [];
    for (let p = 0; p < 12; p++) {
      const puff = new THREE.Mesh(smokeGeo, p % 2 === 0 ? matS400Core : matS400Flare);
      group.add(puff);
      s400TrailPuffs.push(puff);
    }

    // Explosion cluster positioned at intercept point
    const blastGroup = new THREE.Group();
    blastGroup.position.copy(enemyP2);
    const starCoreWhite = new THREE.Mesh(coreStarGeo, matStarWhite);
    const starCoreYellow = new THREE.Mesh(coreStarGeo, matStarYellow);
    starCoreYellow.rotation.set(0.4, 0.7, 0.2);
    const ringA = new THREE.Mesh(shockTorusGeo, matRingCyan);
    ringA.rotation.set(Math.PI * 0.38, k * 0.4, 0.2);
    const ringB = new THREE.Mesh(shockTorusGeo, matRingOrange);
    ringB.rotation.set(-Math.PI * 0.25, k * 0.6, 0.5);
    blastGroup.add(starCoreWhite, starCoreYellow, ringA, ringB);

    const smokePuffs: THREE.Mesh[] = [];
    for (let p = 0; p < 10; p++) {
      const sm = new THREE.Mesh(smokeGeo, p % 2 === 0 ? matDarkSmoke : matMidSmoke);
      sm.add(new THREE.LineSegments(new THREE.EdgesGeometry(smokeGeo, 35), inkLine));
      blastGroup.add(sm);
      smokePuffs.push(sm);
    }

    const embers: PairObjects["embers"] = [];
    for (let e = 0; e < 22; e++) {
      const em = new THREE.Mesh(emberGeo, e % 2 === 0 ? matEmber : matEmberHot);
      const theta = seeded(k * 31 + e, 5) * Math.PI * 2;
      const phi = (seeded(k * 31 + e, 6) - 0.35) * Math.PI * 0.85;
      const dir = new THREE.Vector3(
        Math.cos(theta) * Math.cos(phi),
        Math.sin(phi),
        Math.sin(theta) * Math.cos(phi)
      ).normalize();
      blastGroup.add(em);
      embers.push({ mesh: em, dir, speed: 0.42 + seeded(k * 31 + e, 7) * 0.55 });
    }

    group.add(blastGroup);
    pairs.push({
      slot,
      enemyP0,
      enemyP1,
      enemyP2,
      s400P0,
      s400P1,
      s400P2,
      enemyMissile,
      enemyFlareCone,
      enemyCoreCone,
      padLaunchCone,
      padSmokePuffs,
      enemyTrailPuffs,
      s400Missile,
      s400FlareCone,
      s400CoreCone,
      s400TrailPuffs,
      blastGroup,
      starCoreWhite,
      starCoreYellow,
      ringA,
      ringB,
      smokePuffs,
      embers,
    });
  }

  const tmpPos = new THREE.Vector3();
  const tmpAhead = new THREE.Vector3();

  const update = (frame: number) => {
    for (let k = 0; k < pairs.length; k++) {
      const p = pairs[k];
      const { launchFrame, s400LaunchFrame, interceptFrame } = p.slot;

      // 1. Enemy Launch Pad Plume & Smoke (active ~45 frames after launch)
      const launchAge = frame - launchFrame;
      const padFlareActive = launchAge >= 0 && launchAge < 34;
      p.padLaunchCone.visible = padFlareActive;
      if (padFlareActive) {
        const flicker = 0.85 + 0.35 * Math.sin(frame * 1.4 + k);
        const fade = 1 - launchAge / 34;
        p.padLaunchCone.scale.set(fade * flicker, (0.6 + fade) * flicker, fade * flicker);
      }
      for (let s = 0; s < p.padSmokePuffs.length; s++) {
        const puff = p.padSmokePuffs[s];
        const age = launchAge - s * 1.4;
        if (age >= 0 && age < 110) {
          puff.visible = true;
          const u = age / 110;
          const spread = 0.6 + u * 3.8;
          const ang = s * 0.9 + k;
          puff.position.set(
            p.slot.x + Math.cos(ang) * spread * 0.55,
            p.slot.y + 1.1 + u * 5.2,
            p.slot.z + Math.sin(ang) * spread * 0.55
          );
          puff.scale.setScalar((0.75 + u * 2.2) * (1 - u * 0.65));
        } else {
          puff.visible = false;
        }
      }

      // 2. Incoming Pakistan Missile Flight (launchFrame .. interceptFrame)
      const enemyInFlight = frame >= launchFrame && frame < interceptFrame;
      p.enemyMissile.group.visible = enemyInFlight;
      if (enemyInFlight) {
        const u = clamp((frame - launchFrame) / (interceptFrame - launchFrame), 0, 1);
        evalBezier3(p.enemyP0, p.enemyP1, p.enemyP2, u, tmpPos);
        evalBezier3(p.enemyP0, p.enemyP1, p.enemyP2, Math.min(1, u + 0.02), tmpAhead);
        p.enemyMissile.group.position.copy(tmpPos);
        p.enemyMissile.group.lookAt(tmpAhead);
        p.enemyMissile.setState({ isFiring: true, plumeIntensity: 1.4, plumePhase: frame * 0.2 });
        const flick = 0.85 + 0.28 * Math.sin(frame * 1.6 + k);
        p.enemyFlareCone.scale.setScalar(flick);
      }

      for (let tIdx = 0; tIdx < p.enemyTrailPuffs.length; tIdx++) {
        const puff = p.enemyTrailPuffs[tIdx];
        const fTrail = frame - tIdx * 3.2;
        if (fTrail >= launchFrame && frame < interceptFrame + 35) {
          const uTrail = clamp(
            (Math.min(fTrail, interceptFrame - 1) - launchFrame) / (interceptFrame - launchFrame),
            0,
            1
          );
          const age = Math.max(0, frame - fTrail);
          evalBezier3(p.enemyP0, p.enemyP1, p.enemyP2, uTrail, tmpPos);
          puff.visible = age < 46;
          puff.position.set(
            tmpPos.x + Math.sin(tIdx * 1.7 + k) * 0.25,
            tmpPos.y + age * 0.03,
            tmpPos.z + Math.cos(tIdx * 1.3 + k) * 0.25
          );
          puff.scale.setScalar((0.55 + (tIdx / 14) * 0.85) * (1 - age / 46));
        } else {
          puff.visible = false;
        }
      }

      // 3. S-400 Interceptor Flight (s400LaunchFrame .. interceptFrame)
      const s400InFlight = frame >= s400LaunchFrame && frame < interceptFrame;
      p.s400Missile.group.visible = s400InFlight;
      if (s400InFlight) {
        const u = clamp((frame - s400LaunchFrame) / (interceptFrame - s400LaunchFrame), 0, 1);
        evalBezier3(p.s400P0, p.s400P1, p.s400P2, u, tmpPos);
        evalBezier3(p.s400P0, p.s400P1, p.s400P2, Math.min(1, u + 0.025), tmpAhead);
        p.s400Missile.group.position.copy(tmpPos);
        p.s400Missile.group.lookAt(tmpAhead);
        p.s400Missile.setState({ isFiring: true, plumeIntensity: 1.5, plumePhase: frame * 0.25 });
      }

      for (let tIdx = 0; tIdx < p.s400TrailPuffs.length; tIdx++) {
        const puff = p.s400TrailPuffs[tIdx];
        const fTrail = frame - tIdx * 2.2;
        if (fTrail >= s400LaunchFrame && frame < interceptFrame + 30) {
          const uTrail = clamp(
            (Math.min(fTrail, interceptFrame - 1) - s400LaunchFrame) /
              (interceptFrame - s400LaunchFrame),
            0,
            1
          );
          const age = Math.max(0, frame - fTrail);
          evalBezier3(p.s400P0, p.s400P1, p.s400P2, uTrail, tmpPos);
          puff.visible = age < 32;
          puff.position.copy(tmpPos);
          puff.scale.setScalar((0.4 + (tIdx / 12) * 0.5) * (1 - age / 32));
        } else {
          puff.visible = false;
        }
      }

      // 4. Mid-Air Interception Explosion + Dissipating Beat 3 Smoke Clouds
      const hitAge = frame - interceptFrame;
      const blastVisible = hitAge >= 0 && hitAge < 220;
      p.blastGroup.visible = blastVisible;
      if (!blastVisible) continue;

      // Starburst Core (0..22 frames)
      const starActive = hitAge < 22;
      p.starCoreWhite.visible = starActive;
      p.starCoreYellow.visible = starActive;
      if (starActive) {
        const u = hitAge / 22;
        const sW = 0.9 + Math.sin(u * Math.PI) * 3.8;
        const sY = 1.2 + Math.sin(u * Math.PI) * 4.8;
        p.starCoreWhite.scale.setScalar(sW * (1 - u * 0.5));
        p.starCoreYellow.scale.setScalar(sY * (1 - u * 0.3));
        p.starCoreYellow.rotation.y = hitAge * 0.25;
      }

      // Torus Shockwave Rings (0..32 frames)
      const ringActive = hitAge < 34;
      p.ringA.visible = ringActive;
      p.ringB.visible = ringActive;
      if (ringActive) {
        const ru = hitAge / 34;
        const radiusA = 0.8 + ru * 7.8;
        const radiusB = 0.6 + ru * 6.2;
        p.ringA.scale.set(radiusA, radiusA, Math.max(0.2, 1 - ru));
        p.ringB.scale.set(radiusB, radiusB, Math.max(0.2, 1 - ru));
      }

      // Flying Embers (0..45 frames)
      const emberActive = hitAge < 48;
      for (let e = 0; e < p.embers.length; e++) {
        const em = p.embers[e];
        em.mesh.visible = emberActive;
        if (emberActive) {
          const dist = em.speed * hitAge;
          const grav = 0.008 * hitAge * hitAge;
          em.mesh.position.set(
            em.dir.x * dist,
            em.dir.y * dist - grav,
            em.dir.z * dist
          );
          em.mesh.scale.setScalar(Math.max(0.05, 1.25 * (1 - hitAge / 48)));
        }
      }

      // Toon Smoke Puffs lingering through early Beat 3 (0..220 frames) so drone dives through them!
      for (let s = 0; s < p.smokePuffs.length; s++) {
        const sm = p.smokePuffs[s];
        const su = hitAge / 220;
        const ang = (s / p.smokePuffs.length) * Math.PI * 2 + k * 0.7;
        const radial = 0.8 + Math.min(1, hitAge / 36) * 4.2 + su * 2.5;
        const rise = su * 4.5;
        const fade = hitAge < 120 ? 1.0 : Math.max(0, 1 - (hitAge - 120) / 100);
        sm.visible = fade > 0.04;
        sm.position.set(
          Math.cos(ang) * radial,
          Math.sin(s * 1.3 + k) * 1.8 + rise,
          Math.sin(ang) * radial
        );
        sm.scale.setScalar((1.6 + (s % 3) * 0.65) * (0.6 + Math.min(1, hitAge / 14) * 0.85) * fade);
      }
    }

    // Dissipating Beat 3 dive-through smoke wisps (f = 455..590)
    const diveActive = frame >= 455 && frame < 592;
    for (let d = 0; d < diveSmokePuffs.length; d++) {
      const ds = diveSmokePuffs[d];
      ds.mesh.visible = diveActive;
      if (!diveActive) continue;
      const inU = clamp((frame - 455) / 35, 0, 1);
      const outU = clamp((frame - 525) / 67, 0, 1);
      const sc = inU * (1 - outU) * (1.8 + (d % 3) * 0.65);
      ds.mesh.visible = sc > 0.05;
      ds.mesh.position.set(
        ds.basePos[0] + outU * (d % 2 === 0 ? -2.2 : 2.2),
        ds.basePos[1] + outU * 1.8,
        ds.basePos[2]
      );
      ds.mesh.scale.setScalar(sc);
    }
  };

  const getDynamicFlash: MissileBattleVfxHandle["getDynamicFlash"] = (frame) => {
    let launchFlashIntensity = 0;
    let launchFlashPos: [number, number, number] = [0, 6, -55];
    let interceptFlashIntensity = 0;
    let interceptFlashPos: [number, number, number] = [0, 20, -22];

    for (let k = 0; k < PAK_LAUNCHERS.length; k++) {
      const s = PAK_LAUNCHERS[k];
      const lAge = frame - s.launchFrame;
      if (lAge >= 0 && lAge < 30) {
        const w = (1 - lAge / 30) * 32;
        if (w > launchFlashIntensity) {
          launchFlashIntensity = w;
          launchFlashPos = [s.x, 6.2, s.z + 1.0];
        }
      }
      const hAge = frame - s.interceptFrame;
      if (hAge >= 0 && hAge < 18) {
        const w = (1 - hAge / 18) * 58;
        if (w > interceptFlashIntensity) {
          interceptFlashIntensity = w;
          interceptFlashPos = s.interceptPoint;
        }
      }
    }
    return {
      launchFlashPos,
      launchFlashIntensity,
      interceptFlashPos,
      interceptFlashIntensity,
    };
  };

  return {
    group,
    update,
    getDynamicFlash,
    dispose: () => {
      smokeGeo.dispose();
      enemyConeGeo.dispose();
      s400ConeGeo.dispose();
      shockTorusGeo.dispose();
      coreStarGeo.dispose();
      emberGeo.dispose();
      inkLine.dispose();
      matEnemyFlare.dispose();
      matEnemyCore.dispose();
      matEnemySmoke.dispose();
      matLaunchSmoke.dispose();
      matS400Flare.dispose();
      matS400Core.dispose();
      matStarYellow.dispose();
      matStarWhite.dispose();
      matRingCyan.dispose();
      matRingOrange.dispose();
      matDarkSmoke.dispose();
      matMidSmoke.dispose();
      matEmber.dispose();
      matEmberHot.dispose();
    },
  };
}

// ============================================================================
// 5. BEAT 4 RAFALE VAPOR TRAILS + BRAHMOS LASER-LOCK LAUNCHER PAD
// ============================================================================
export interface RafaleTrailHandle {
  group: THREE.Group;
  update: (frame: number, jetPos: [number, number, number], jetLook: [number, number, number], visible: boolean) => void;
  dispose: () => void;
}

export function createRafaleVaporTrails(): RafaleTrailHandle {
  const group = new THREE.Group();
  group.name = "RafaleVaporTrails";
  const puffGeo = new THREE.IcosahedronGeometry(0.28, 1);
  const matVapor = new THREE.MeshBasicMaterial({ color: "#E0F2FE", transparent: true, opacity: 0.72 });
  const matFlame = new THREE.MeshBasicMaterial({ color: "#FB923C", transparent: true, opacity: 0.9 });

  const leftTrail: THREE.Mesh[] = [];
  const rightTrail: THREE.Mesh[] = [];
  const centerPlume: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const l = new THREE.Mesh(puffGeo, matVapor);
    const r = new THREE.Mesh(puffGeo, matVapor);
    const c = new THREE.Mesh(puffGeo, matFlame);
    group.add(l, r, c);
    leftTrail.push(l);
    rightTrail.push(r);
    centerPlume.push(c);
  }

  const fwd = new THREE.Vector3();
  const right = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);

  return {
    group,
    update: (frame, jetPos, jetLook, visible) => {
      group.visible = visible;
      if (!visible) return;
      fwd.set(jetLook[0] - jetPos[0], jetLook[1] - jetPos[1], jetLook[2] - jetPos[2]).normalize();
      right.crossVectors(fwd, up).normalize();

      for (let i = 0; i < 16; i++) {
        const backDist = 3.2 + i * 1.45;
        const scale = Math.max(0.15, 1.0 - i / 16);
        const jitter = Math.sin(frame * 0.4 + i) * 0.08;
        leftTrail[i].position.set(
          jetPos[0] - fwd.x * backDist - right.x * 3.1,
          jetPos[1] - fwd.y * backDist + jitter,
          jetPos[2] - fwd.z * backDist - right.z * 3.1
        );
        leftTrail[i].scale.setScalar(scale * 0.85);

        rightTrail[i].position.set(
          jetPos[0] - fwd.x * backDist + right.x * 3.1,
          jetPos[1] - fwd.y * backDist - jitter,
          jetPos[2] - fwd.z * backDist + right.z * 3.1
        );
        rightTrail[i].scale.setScalar(scale * 0.85);

        centerPlume[i].position.set(
          jetPos[0] - fwd.x * (2.6 + i * 0.85),
          jetPos[1] - fwd.y * (2.6 + i * 0.85),
          jetPos[2] - fwd.z * (2.6 + i * 0.85)
        );
        centerPlume[i].scale.setScalar(Math.max(0.1, (1 - i / 16) * 1.15));
      }
    },
    dispose: () => {
      puffGeo.dispose();
      matVapor.dispose();
      matFlame.dispose();
    },
  };
}

export interface BrahMosLaserHandle {
  group: THREE.Group;
  update: (frame: number, laserActive: boolean, tiltProgress: number) => void;
  dispose: () => void;
}

export function createBrahMosLaserPad(): BrahMosLaserHandle {
  const group = new THREE.Group();
  group.name = "BrahMosLaserLockPad";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.85 });
  const padMat = new THREE.MeshStandardMaterial({ color: "#3A4038", roughness: 0.82, metalness: 0.25 });
  const truckMat = new THREE.MeshStandardMaterial({ color: "#4A5638", roughness: 0.78, metalness: 0.32 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#23282D", roughness: 0.65, metalness: 0.68 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#16181A", roughness: 0.92 });
  const canisterMat = new THREE.MeshStandardMaterial({ color: "#586342", roughness: 0.72, metalness: 0.38 });

  addInkMesh(group, new THREE.BoxGeometry(3.8, 0.3, 5.2), padMat, inkLine, [0, 0.15, 0]);
  addInkMesh(group, new THREE.BoxGeometry(2.3, 0.65, 4.3), truckMat, inkLine, [0, 0.88, 0]);
  addInkMesh(group, new THREE.BoxGeometry(2.2, 1.15, 1.3), truckMat, inkLine, [0, 1.48, 1.45]);

  const wheelGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.34, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.22, 1.22]) {
    for (const wz of [-1.6, -0.55, 0.55, 1.55]) {
      addInkMesh(group, wheelGeo, wheelMat, inkLine, [wx, 0.45, wz]);
    }
  }

  const armGroup = new THREE.Group();
  armGroup.position.set(0, 1.35, -0.8);
  armGroup.rotation.x = -0.35;
  addInkMesh(armGroup, new THREE.BoxGeometry(1.5, 0.55, 3.3), steelMat, inkLine, [0, 0.35, 1.45]);
  addInkMesh(armGroup, new THREE.CylinderGeometry(0.42, 0.44, 3.2, 14), canisterMat, inkLine, [-0.52, 0.92, 1.5], [Math.PI / 2, 0, 0]);
  addInkMesh(armGroup, new THREE.CylinderGeometry(0.42, 0.44, 3.2, 14), canisterMat, inkLine, [0.52, 0.92, 1.5], [Math.PI / 2, 0, 0]);

  const missile = createMissile({
    serial: "BRAHMOS",
    isFiring: false,
    inkOutlines: true,
    scale: 1.9,
  });
  missile.group.position.set(0, 1.32, 1.85);
  missile.group.rotation.x = Math.PI;
  armGroup.add(missile.group);

  // Red Laser Lock Beam projecting straight ahead toward distant enemy horizon
  const laserGeo = new THREE.CylinderGeometry(0.055, 0.055, 54, 8);
  laserGeo.rotateX(Math.PI / 2);
  laserGeo.translate(0, 0, -27);
  const laserMat = new THREE.MeshBasicMaterial({
    color: "#EF4444",
    transparent: true,
    opacity: 0.92,
  });
  const laserBeam = new THREE.Mesh(laserGeo, laserMat);
  laserBeam.position.set(0, 1.35, -0.6);
  armGroup.add(laserBeam);

  const coreLaserGeo = new THREE.CylinderGeometry(0.022, 0.022, 54, 6);
  coreLaserGeo.rotateX(Math.PI / 2);
  coreLaserGeo.translate(0, 0, -27);
  const coreLaserMat = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const coreLaser = new THREE.Mesh(coreLaserGeo, coreLaserMat);
  coreLaser.position.set(0, 1.35, -0.6);
  armGroup.add(coreLaser);

  group.add(armGroup);

  const haloMat = new THREE.MeshBasicMaterial({
    color: "#EF4444",
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.07, 10, 40), haloMat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.42;
  group.add(halo);

  return {
    group,
    update: (frame, laserActive, tiltProgress) => {
      // Tilts upward smoothly toward target elevation as BrahMos Chief beat plays
      armGroup.rotation.x = -0.35 - clamp(tiltProgress, 0, 1) * 0.42;
      laserBeam.visible = laserActive;
      coreLaser.visible = laserActive;
      const p = 0.5 + 0.5 * Math.sin(frame * 0.45);
      laserMat.opacity = 0.65 + p * 0.35;
      haloMat.opacity = laserActive ? 0.55 + p * 0.4 : 0.25;
      halo.scale.setScalar(laserActive ? 1.0 + p * 0.08 : 1.0);
      missile.setState({ isFiring: false, plumeIntensity: 0, plumePhase: frame / 30 });
    },
    dispose: () => {
      laserGeo.dispose();
      laserMat.dispose();
      coreLaserGeo.dispose();
      coreLaserMat.dispose();
      haloMat.dispose();
      inkLine.dispose();
      padMat.dispose();
      truckMat.dispose();
      steelMat.dispose();
      wheelMat.dispose();
      canisterMat.dispose();
    },
  };
}
