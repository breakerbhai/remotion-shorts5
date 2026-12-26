// DAY 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s") 3D PROPS, 16K+ ARMY & FX
// Zero blur anywhere; Day 2 crisp #111111 ink-outlined toon aesthetic.
// Reuses existing kit/military & day7india/fx modules where identical.

import * as THREE from "three";
import {
  createIndianTank,
  createMissile,
  renderSoldier2D,
  type SoldierBrowMood,
  type SoldierMouthShape,
  type SoldierPose,
  type TankHandle,
} from "../../kit/military";
import {
  createAmmoCrateStack,
  createBrahMosLauncher,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDesertDustParticles,
  createEnemyHeavyMissileLauncher,
  createEnemyRidgeSmokeClouds,
  createMilitarySupplyTruck,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type BrahMosHandle,
  type DesertDustFxHandle,
  type EnemySmokeCloudsHandle,
  type RadarDishHandle,
  type S400SystemHandle,
} from "../day7india/fx";
import {
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
  COMMANDER_HANDLE,
  ENEMY_INSTANCED_SOLDIERS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  getDay8GroundHeight,
  type Day8Country,
} from "./crowdLayout";

export {
  createAmmoCrateStack,
  createBrahMosLauncher,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDesertDustParticles,
  createEnemyHeavyMissileLauncher,
  createEnemyRidgeSmokeClouds,
  createMilitarySupplyTruck,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type BrahMosHandle,
  type DesertDustFxHandle,
  type EnemySmokeCloudsHandle,
  type RadarDishHandle,
  type S400SystemHandle,
};

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points: number,
  fillColor: string
): void {
  const innerR = outerR * 0.42;
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = -Math.PI / 2 + (i * Math.PI) / points;
    const px = cx + Math.cos(a) * r;
    const py = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fillColor;
  ctx.fill();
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
// 1. WAVING NATIONAL FLAGS (INDIA, RUSSIA, PAKISTAN, CHINA, USA)
// ============================================================================
export function createDay8FlagTexture(country: Day8Country): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext("2d")!;
  const w = canvas.width;
  const h = canvas.height;

  if (country === "india") {
    const sh = h / 3;
    ctx.fillStyle = "#FF9933";
    ctx.fillRect(0, 0, w, sh);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, sh, w, sh);
    ctx.fillStyle = "#138808";
    ctx.fillRect(0, sh * 2, w, sh);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const cr = sh * 0.42;
    ctx.strokeStyle = "#000080";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 2.2;
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * cr, cy + Math.sin(a) * cr);
      ctx.stroke();
    }
  } else if (country === "russia") {
    const sh = h / 3;
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w, sh);
    ctx.fillStyle = "#0039A6";
    ctx.fillRect(0, sh, w, sh);
    ctx.fillStyle = "#D52B1E";
    ctx.fillRect(0, sh * 2, w, sh);
  } else if (country === "china") {
    ctx.fillStyle = "#DE2910";
    ctx.fillRect(0, 0, w, h);
    drawStar(ctx, w * 0.16, h * 0.26, 40, 5, "#FFDE00");
    for (const [sx, sy] of [
      [0.3, 0.12],
      [0.35, 0.22],
      [0.35, 0.35],
      [0.3, 0.46],
    ] as const) {
      drawStar(ctx, w * sx, h * sy, 14, 5, "#FFDE00");
    }
  } else if (country === "pakistan") {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, w * 0.26, h);
    ctx.fillStyle = "#0E6B38";
    ctx.fillRect(w * 0.26, 0, w * 0.74, h);
    const cx = w * 0.63;
    const cy = h * 0.5;
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(cx, cy, 62, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0E6B38";
    ctx.beginPath();
    ctx.arc(cx + 20, cy - 12, 52, 0, Math.PI * 2);
    ctx.fill();
    drawStar(ctx, cx + 38, cy - 22, 22, 5, "#FFFFFF");
  } else {
    const stripeH = h / 13;
    for (let i = 0; i < 13; i++) {
      ctx.fillStyle = i % 2 === 0 ? "#B22234" : "#FFFFFF";
      ctx.fillRect(0, i * stripeH, w, stripeH + 1);
    }
    const cw = w * 0.42;
    const ch = stripeH * 7;
    ctx.fillStyle = "#0A3161";
    ctx.fillRect(0, 0, cw, ch);
    for (let row = 0; row < 9; row++) {
      const cols = row % 2 === 0 ? 6 : 5;
      const y = (row + 0.8) * (ch / 9.8);
      for (let col = 0; col < cols; col++) {
        const xOff = row % 2 === 0 ? 0.55 : 1.05;
        const x = (col + xOff) * (cw / 6.1);
        drawStar(ctx, x, y, 7.2, 5, "#FFFFFF");
      }
    }
  }

  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export interface WavingFlagHandle {
  group: THREE.Group;
  updateWind: (phase: number) => void;
}

export function createDay8WavingFlag(
  country: Day8Country,
  poleHeight: number,
  flagWidth = 4.5,
  flagHeight = 2.8
): WavingFlagHandle {
  const group = new THREE.Group();
  group.name = `Day8Flag_${country}`;

  const poleMat = new THREE.MeshStandardMaterial({ color: "#383D42", roughness: 0.55, metalness: 0.72 });
  const baseMat = new THREE.MeshStandardMaterial({ color: "#4E493F", roughness: 0.9, metalness: 0.1 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.35, metalness: 0.85 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 0.52, 10), baseMat);
  base.position.y = 0.26;
  base.castShadow = true;
  base.receiveShadow = true;

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, poleHeight, 10), poleMat);
  pole.position.y = poleHeight * 0.5;
  pole.castShadow = true;

  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.5, 8), goldMat);
  finial.position.y = poleHeight + 0.25;

  const clothGeo = new THREE.PlaneGeometry(flagWidth, flagHeight, 18, 6);
  clothGeo.translate(flagWidth * 0.5, 0, 0);
  const clothMat = new THREE.MeshStandardMaterial({
    map: createDay8FlagTexture(country),
    roughness: 0.78,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const cloth = new THREE.Mesh(clothGeo, clothMat);
  cloth.position.set(0.08, poleHeight - flagHeight * 0.5 - 0.16, 0);
  cloth.castShadow = true;

  group.add(base, pole, finial, cloth);

  const updateWind = (phase: number) => {
    const pos = clothGeo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const t = clamp(px / flagWidth, 0, 1);
      pos.setZ(i, Math.sin(px * 1.4 - phase * 4.2 + py * 0.4) * 0.42 * t);
    }
    pos.needsUpdate = true;
    clothGeo.computeVertexNormals();
  };

  return { group, updateWind };
}

// ============================================================================
// 2. MASSIVE 16,000+ DIGITAL ARMY (CRISP INK-OUTLINED INSTANCED FORMATIONS)
// ============================================================================
export interface MassiveArmyHandle {
  group: THREE.Group;
  update: (camPos: [number, number, number]) => void;
  dispose: () => void;
}

function makeSingleSoldierAtlas(
  faction: "india" | "pakistan" | "china" | "usa",
  loadout: "rifle" | "flag" | "shield_grenade" | "none",
  pose: "ready" | "salute" | "cheer",
  facing: "front" | "back" = "front"
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 192;
  c.height = 240;
  const ctx = c.getContext("2d")!;
  renderSoldier2D(ctx, {
    faction,
    loadout,
    pose,
    facing,
    brow: faction === "india" ? "proud" : "angry",
    mouth: pose === "cheer" ? "wide" : "closed",
    blink: 0,
    canvas2D: { x: 96, y: 220, scale: 0.42 },
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function makeSixSoldierRankAtlas(
  variant: number,
  facing: "front" | "back" = "back"
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 176;
  const ctx = c.getContext("2d")!;
  const loadouts: Array<"rifle" | "flag" | "shield_grenade" | "none"> = [
    "rifle",
    "rifle",
    "flag",
    "shield_grenade",
    "rifle",
    "none",
  ];
  const poses: Array<"ready" | "salute" | "cheer"> = ["ready", "salute", "ready", "cheer"];
  for (let i = 0; i < 6; i++) {
    const px = 44 + i * 84;
    const py = 160 + ((i + variant) % 2) * 3;
    renderSoldier2D(ctx, {
      faction: "india",
      loadout: loadouts[(i + variant) % loadouts.length],
      pose: poses[(i + variant) % poses.length],
      facing,
      brow: "proud",
      mouth: "closed",
      blink: 0,
      canvas2D: { x: px, y: py, scale: 0.27 },
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export function createMassiveIndiaArmy16k(): MassiveArmyHandle {
  const group = new THREE.Group();
  group.name = "MassiveDigitalArmy_16K";

  const singleGeo = new THREE.PlaneGeometry(1.48, 1.85);
  singleGeo.translate(0, 0.925, 0);

  const singleSpecs: Array<["rifle" | "flag" | "shield_grenade" | "none", "ready" | "salute" | "cheer"]> = [
    ["rifle", "ready"],
    ["flag", "ready"],
    ["shield_grenade", "ready"],
    ["none", "salute"],
  ];
  // Oriented toward enemy border (-Z) when viewed from behind (+Z)
  const singleTextures = singleSpecs.map(([l, p]) =>
    makeSingleSoldierAtlas("india", l, p, "back")
  );

  const singleBuckets: Array<{
    mesh: THREE.InstancedMesh;
    mat: THREE.MeshBasicMaterial;
    slots: typeof INDIA_INSTANCED_SOLDIERS[number][];
  }> = [];

  for (let v = 0; v < 4; v++) {
    const slots = INDIA_INSTANCED_SOLDIERS.filter((s) => s.variant === v);
    const mat = new THREE.MeshBasicMaterial({
      map: singleTextures[v],
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(singleGeo, mat, Math.max(1, slots.length));
    mesh.frustumCulled = false;
    group.add(mesh);
    singleBuckets.push({ mesh, mat, slots });
  }

  // Layer B: 2,400 x 6-soldier ink-outlined squad ranks (= 14,400 soldiers) facing enemy border (-Z)
  const rankGeo = new THREE.PlaneGeometry(4.2, 1.44);
  rankGeo.translate(0, 0.72, 0);
  const rankTextures = [0, 1, 2, 3].map((v) => makeSixSoldierRankAtlas(v, "back"));

  const rankBuckets: Array<{
    mesh: THREE.InstancedMesh;
    mat: THREE.MeshBasicMaterial;
    slots: typeof INDIA_SQUAD_RANKS[number][];
  }> = [];

  for (let v = 0; v < 4; v++) {
    const slots = INDIA_SQUAD_RANKS.filter((s) => s.variant === v);
    const mat = new THREE.MeshBasicMaterial({
      map: rankTextures[v],
      transparent: true,
      alphaTest: 0.25,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(rankGeo, mat, Math.max(1, slots.length));
    mesh.frustumCulled = false;
    group.add(mesh);
    rankBuckets.push({ mesh, mat, slots });
  }

  const dummy = new THREE.Object3D();

  const update = (camPos: [number, number, number]) => {
    for (const b of singleBuckets) {
      for (let i = 0; i < b.slots.length; i++) {
        const s = b.slots[i];
        const yaw = Math.atan2(camPos[0] - s.x, camPos[2] - s.z);
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        b.mesh.setMatrixAt(i, dummy.matrix);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }

    for (const b of rankBuckets) {
      for (let i = 0; i < b.slots.length; i++) {
        const s = b.slots[i];
        const yaw = Math.atan2(camPos[0] - s.x, camPos[2] - s.z);
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        b.mesh.setMatrixAt(i, dummy.matrix);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    singleGeo.dispose();
    rankGeo.dispose();
    singleTextures.forEach((t) => t.dispose());
    rankTextures.forEach((t) => t.dispose());
    singleBuckets.forEach((b) => b.mat.dispose());
    rankBuckets.forEach((b) => b.mat.dispose());
  };

  return { group, update, dispose };
}

export interface EnemyInstancedCrowdHandle {
  group: THREE.Group;
  update: (camPos: [number, number, number], visible: boolean) => void;
  dispose: () => void;
}

export function createEnemyRidgeInstancedCrowd(): EnemyInstancedCrowdHandle {
  const group = new THREE.Group();
  group.name = "EnemyRidgeInstancedCrowd_540";

  const geo = new THREE.PlaneGeometry(1.48, 1.85);
  geo.translate(0, 0.925, 0);

  const factions: Array<"pakistan" | "china" | "usa"> = ["pakistan", "china", "usa"];
  const specs: Array<["rifle" | "flag" | "shield_grenade" | "none", "ready" | "salute"]> = [
    ["rifle", "ready"],
    ["flag", "ready"],
    ["shield_grenade", "ready"],
    ["rifle", "ready"],
  ];

  const buckets: Array<{
    mesh: THREE.InstancedMesh;
    mat: THREE.MeshBasicMaterial;
    tex: THREE.CanvasTexture;
    slots: typeof ENEMY_INSTANCED_SOLDIERS[number][];
  }> = [];

  for (const faction of factions) {
    for (let v = 0; v < 4; v++) {
      const slots = ENEMY_INSTANCED_SOLDIERS.filter(
        (s) => s.faction === faction && s.variant === v
      );
      if (slots.length === 0) continue;
      const [l, p] = specs[v];
      const tex = makeSingleSoldierAtlas(faction, l, p);
      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.InstancedMesh(geo, mat, slots.length);
      mesh.frustumCulled = false;
      group.add(mesh);
      buckets.push({ mesh, mat, tex, slots });
    }
  }

  const dummy = new THREE.Object3D();
  const update = (camPos: [number, number, number], visible: boolean) => {
    group.visible = visible;
    if (!visible) return;
    for (const b of buckets) {
      for (let i = 0; i < b.slots.length; i++) {
        const s = b.slots[i];
        const yaw = Math.atan2(camPos[0] - s.x, camPos[2] - s.z);
        dummy.position.set(s.x, s.y, s.z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        b.mesh.setMatrixAt(i, dummy.matrix);
      }
      b.mesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    geo.dispose();
    buckets.forEach((b) => {
      b.mat.dispose();
      b.tex.dispose();
    });
  };

  return { group, update, dispose };
}

// ============================================================================
// 3. RUSSIA ALLY ENTRY CONVOY + DRAMATIC TOON DUST/SMOKE PLUME (FRAME 150)
// ============================================================================
export interface RussiaConvoyHandle {
  group: THREE.Group;
  update: (frame: number, visible: boolean, convoySlide: number, dustIntensity: number) => void;
  dispose: () => void;
}

export function createRussiaEntryConvoy(): RussiaConvoyHandle {
  const group = new THREE.Group();
  group.name = "RussiaAllyConvoyAndPlume";

  const convoyGroup = new THREE.Group();
  group.add(convoyGroup);

  // Russian T-90 Allied Tank + S-400 TELAR + Armored Support Truck
  const russiaTank: TankHandle = createIndianTank({
    position: [11.5, 0, -1.5],
    rotationY: 0.42,
    turretYaw: -0.25,
    showTiranga: false,
    camoColors: ["#3F4B32", "#26301D", "#606B49"],
    unitNumber: "RUS-T90",
    baNumber: "ALLY-01",
    inkOutlines: true,
    scale: 0.92,
  });
  convoyGroup.add(russiaTank.group);

  const russiaS400 = createS400System();
  russiaS400.group.position.set(14.8, 0, -6.2);
  russiaS400.group.rotation.y = -0.35;
  russiaS400.group.scale.setScalar(0.84);
  convoyGroup.add(russiaS400.group);

  const russiaTruck = createMilitarySupplyTruck();
  russiaTruck.position.set(10.5, 0, -7.8);
  russiaTruck.rotation.y = 0.25;
  convoyGroup.add(russiaTruck);

  // Dramatic Toon Dust/Smoke Plume erupting on right flank during entry
  const plumeGroup = new THREE.Group();
  group.add(plumeGroup);
  const puffGeo = new THREE.IcosahedronGeometry(0.95, 1);
  const puffMatA = new THREE.MeshToonMaterial({ color: "#D6C4A4" });
  const puffMatB = new THREE.MeshToonMaterial({ color: "#B8A284" });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.45 });

  const puffs = Array.from({ length: 18 }, (_, i) => {
    const m = new THREE.Mesh(puffGeo, i % 2 === 0 ? puffMatA : puffMatB);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(puffGeo, 35), inkLine));
    plumeGroup.add(m);
    return {
      mesh: m,
      x0: 7.2 + seeded(i, 41) * 8.5,
      z0: -5.5 + seeded(i, 42) * 6.5,
      phase: i / 18,
      scale: 0.8 + seeded(i, 43) * 0.9,
    };
  });

  const update = (
    frame: number,
    visible: boolean,
    convoySlide: number,
    dustIntensity: number
  ) => {
    group.visible = visible;
    if (!visible) return;

    // Slide in smoothly from right (+16m -> 0m)
    convoyGroup.position.x = (1 - convoySlide) * 16.0;
    russiaTank.setPose({
      trackPhase: convoySlide * 5.0,
      turretYaw: -0.25 + Math.sin(frame * 0.04) * 0.06,
    });
    russiaS400.update(frame, true);

    plumeGroup.visible = dustIntensity > 0.04;
    if (plumeGroup.visible) {
      const t = frame / 30;
      for (let i = 0; i < puffs.length; i++) {
        const p = puffs[i];
        const cyc = (t * 0.45 + p.phase) % 1;
        const s = p.scale * dustIntensity * (0.6 + Math.sin(cyc * Math.PI) * 1.15);
        p.mesh.position.set(p.x0 + cyc * 1.8, 0.65 + cyc * 3.8, p.z0 - cyc * 0.9);
        p.mesh.rotation.set(t * 0.8 + i, t * 0.6, 0);
        p.mesh.scale.setScalar(Math.max(0.01, s));
      }
    }
  };

  const dispose = () => {
    puffGeo.dispose();
    puffMatA.dispose();
    puffMatB.dispose();
    inkLine.dispose();
  };

  return { group, update, dispose };
}

// ============================================================================
// 4. TANK COMMANDER @asifrider.12 HATCH RIG + TANK ROLL DUST CLOUDS
// ============================================================================
export interface HatchCommanderHandle {
  group: THREE.Group;
  update: (opts: {
    frame: number;
    hatchOpen: number;
    popAmount: number;
    brow: SoldierBrowMood;
    mouth: SoldierMouthShape;
    pose: SoldierPose;
    blink: number;
    camWorldPos: THREE.Vector3;
  }) => void;
  dispose: () => void;
}

export function createTankHatchCommander(): HatchCommanderHandle {
  const group = new THREE.Group();
  group.name = "TankHatchCommander_asifrider12";
  // Mounts directly at cupola top in tank.turret space: [0.56, 0.96, 0.18]
  group.position.set(0.56, 0.96, 0.18);

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.9 });
  const lidMat = new THREE.MeshStandardMaterial({ color: "#3A3E22", roughness: 0.82, metalness: 0.3 });

  // Hinged Armored Commander Hatch Lid
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.04, 0.3);
  const lidMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.07, 16), lidMat);
  lidMesh.position.set(0, 0.02, -0.3);
  lidMesh.castShadow = true;
  lidMesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(lidMesh.geometry, 30), inkLine));
  lidPivot.add(lidMesh);
  group.add(lidPivot);

  // Waist-up + upper-thigh articulated Soldier cutout raised +0.85m above tank roof
  // so full torso, clear face, helmet, saluting arm & @asifrider.12 pill stand completely unobstructed!
  const tmpCanvas = document.createElement("canvas");
  tmpCanvas.width = 512;
  tmpCanvas.height = 640;
  const tmpCtx = tmpCanvas.getContext("2d")!;

  const CROP_H = 530;
  const cropCanvas = document.createElement("canvas");
  cropCanvas.width = 512;
  cropCanvas.height = CROP_H;
  const cropCtx = cropCanvas.getContext("2d")!;

  const tex = new THREE.CanvasTexture(cropCanvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.08,
    side: THREE.DoubleSide,
  });

  const planeW = 1.94;
  const planeH = (planeW * CROP_H) / 512; // 2.008m
  const geo = new THREE.PlaneGeometry(planeW, planeH);
  geo.translate(0, planeH * 0.5, 0); // bottom thigh edge at y = 0
  const commanderMesh = new THREE.Mesh(geo, mat);
  group.add(commanderMesh);

  const worldPos = new THREE.Vector3();

  const update: HatchCommanderHandle["update"] = ({
    frame,
    hatchOpen,
    popAmount,
    brow,
    mouth,
    pose,
    blink,
    camWorldPos,
  }) => {
    lidPivot.rotation.x = clamp(hatchOpen, 0, 1.15) * 1.95; // swings lid wide open backward

    const visible = popAmount > 0.04;
    commanderMesh.visible = visible;
    if (!visible) return;

    // Pop up smoothly from inside turret (-1.12m hidden -> +0.03m inside cupola collar,
    // raising upper torso, face, helmet & @asifrider.12 pill ~0.85m above tank roof)
    commanderMesh.position.y = -1.12 + popAmount * 1.15;

    // Orient plane toward camera around Y axis without tilting
    group.getWorldPosition(worldPos);
    const dx = camWorldPos.x - worldPos.x;
    const dz = camWorldPos.z - worldPos.z;
    const worldYaw = Math.atan2(dx, dz);
    const parentQuat = new THREE.Quaternion();
    if (group.parent) group.parent.getWorldQuaternion(parentQuat);
    const parentEuler = new THREE.Euler().setFromQuaternion(parentQuat, "YXZ");
    commanderMesh.rotation.y = worldYaw - parentEuler.y;

    tmpCtx.clearRect(0, 0, 512, 640);
    renderSoldier2D(tmpCtx, {
      faction: "india",
      loadout: "none",
      pose,
      facing: "front",
      brow,
      mouth,
      blink,
      frame,
      fps: 30,
      blinkSeed: 19,
      username: COMMANDER_HANDLE,
      canvas2D: { x: 256, y: 588, scale: 1.12 },
    });
    cropCtx.clearRect(0, 0, 512, CROP_H);
    cropCtx.drawImage(tmpCanvas, 0, 0, 512, CROP_H, 0, 0, 512, CROP_H);
    tex.needsUpdate = true;
  };

  const dispose = () => {
    geo.dispose();
    mat.dispose();
    tex.dispose();
    lidMesh.geometry.dispose();
    lidMat.dispose();
    inkLine.dispose();
  };

  return { group, update, dispose };
}

export interface TankDustHandle {
  group: THREE.Group;
  update: (frame: number, tankX: number, tankZ: number, tankRotY: number, intensity: number) => void;
  dispose: () => void;
}

export function createTankRollingDust(): TankDustHandle {
  const group = new THREE.Group();
  group.name = "TankRollingToonDust";

  // Small low ground puffs strictly behind rear treads (y <= 1.2m, never obstructing hull/hatch)
  const geo = new THREE.IcosahedronGeometry(0.24, 1);
  const matA = new THREE.MeshToonMaterial({ color: "#DFC89F" });
  const matB = new THREE.MeshToonMaterial({ color: "#C5AD82" });
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.44 });

  const puffs = Array.from({ length: 14 }, (_, i) => {
    const m = new THREE.Mesh(geo, i % 2 === 0 ? matA : matB);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 35), inkLine));
    group.add(m);
    return {
      mesh: m,
      side: i % 2 === 0 ? -1.42 : 1.42,
      phase: i / 14,
      jitterX: (seeded(i, 51) - 0.5) * 0.36,
      jitterZ: (seeded(i, 52) - 0.5) * 0.7,
      baseScale: 0.48 + seeded(i, 53) * 0.38,
    };
  });

  const update = (
    frame: number,
    tankX: number,
    tankZ: number,
    tankRotY: number,
    intensity: number
  ) => {
    group.visible = intensity > 0.04;
    if (!group.visible) return;
    const t = frame / 30;
    const cosY = Math.cos(tankRotY);
    const sinY = Math.sin(tankRotY);
    for (let i = 0; i < puffs.length; i++) {
      const p = puffs[i];
      const cyc = (t * 0.95 + p.phase) % 1;
      const s = p.baseScale * intensity * (0.45 + Math.sin(cyc * Math.PI) * 0.85);
      // Local behind-rear-sprocket coords (localZ > 2.4m strictly behind turret & rear deck)
      const lx = p.side + p.jitterX + cyc * (p.side > 0 ? 0.35 : -0.35);
      const lz = 2.55 + p.jitterZ + cyc * 1.55;
      const wx = tankX + lx * cosY + lz * sinY;
      const wz = tankZ - lx * sinY + lz * cosY;
      const wy = Math.min(1.05, 0.16 + cyc * 0.68);
      p.mesh.position.set(wx, wy, wz);
      p.mesh.rotation.set(t * 1.3 + i, t * 0.9, 0);
      p.mesh.scale.setScalar(Math.max(0.01, s));
    }
  };

  const dispose = () => {
    geo.dispose();
    matA.dispose();
    matB.dispose();
    inkLine.dispose();
  };

  return { group, update, dispose };
}

// ============================================================================
// 4B. NO MAN'S LAND BORDER BARRICADES & FENCING (z = -25.5 & z = -48.5)
// ============================================================================
export function createNoMansLandBarricades(): THREE.Group {
  const group = new THREE.Group();
  group.name = "NoMansLandBorderBarricades";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.88 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#363C42", roughness: 0.72, metalness: 0.55 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: "#EAB308", roughness: 0.65, metalness: 0.25 });
  const wireMat = new THREE.MeshStandardMaterial({ color: "#94A3B8", roughness: 0.5, metalness: 0.7 });

  const postGeo = new THREE.BoxGeometry(0.18, 1.55, 0.18);
  const beamGeo = new THREE.BoxGeometry(1.65, 0.1, 0.08);
  const railGeo = new THREE.BoxGeometry(6.2, 0.06, 0.06);

  for (const fenceZ of [BORDER_FENCE_INDIA_Z, BORDER_FENCE_ENEMY_Z]) {
    for (let x = -42; x <= 42; x += 6) {
      const gy = getDay8GroundHeight(x, fenceZ);
      addInkMesh(group, postGeo, steelMat, inkLine, [x, gy + 0.75, fenceZ]);
      if (x % 12 === 0) {
        addInkMesh(group, new THREE.BoxGeometry(0.75, 0.42, 0.12), hazardMat, inkLine, [
          x,
          gy + 1.25,
          fenceZ,
        ]);
      }
      if (x < 42) {
        const midY = getDay8GroundHeight(x + 3, fenceZ);
        addInkMesh(group, railGeo, wireMat, inkLine, [x + 3, midY + 0.55, fenceZ]);
        addInkMesh(group, railGeo, wireMat, inkLine, [x + 3, midY + 1.05, fenceZ]);
      }
      // Steel Czech hedgehog anti-tank trap every 6m
      const hx = x + 3;
      const hz = fenceZ + (fenceZ === BORDER_FENCE_INDIA_Z ? -1.4 : 1.4);
      const hy = getDay8GroundHeight(hx, hz) + 0.55;
      addInkMesh(group, beamGeo, steelMat, inkLine, [hx, hy, hz], [0.55, 0.35, 0.7]);
      addInkMesh(group, beamGeo, steelMat, inkLine, [hx, hy, hz], [-0.55, -0.35, -0.7]);
    }
  }

  return group;
}

// ============================================================================
// 4C. DISTANT HORIZON MOUNTAIN RANGES PUSHED BACK TO z <= -102m
// ============================================================================
export function createDistantMountainHorizon(): THREE.Group {
  const group = new THREE.Group();
  group.name = "DistantHorizonMountains";

  const makeRidge = (
    width: number,
    depth: number,
    maxHeight: number,
    seed: number,
    colorHex: string,
    posZ: number
  ) => {
    const geo = new THREE.PlaneGeometry(width, depth, 72, 12);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.getAttribute("position");
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const pz = pos.getZ(i);
      const zEnv = Math.cos(clamp(pz / (depth * 0.5), -1, 1) * Math.PI * 0.5);
      const n1 = Math.abs(Math.sin(px * 0.032 + seed * 1.7));
      const n2 = Math.abs(Math.cos(px * 0.075 - seed * 2.3)) * 0.45;
      pos.setY(i, Math.max(0, zEnv * (0.28 + n1 * 0.55 + n2 * 0.35) * maxHeight));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(colorHex),
      roughness: 0.97,
      metalness: 0.01,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(0, -0.8, posZ);
    m.receiveShadow = false;
    group.add(m);
  };

  // Strictly pushed back to z <= -102m so z = -48..-60m Enemy Ridge has pure sky behind it!
  makeRidge(280, 22, 13.5, 11, "#6C6D77", -104);
  makeRidge(340, 28, 19.5, 29, "#898E99", -136);

  return group;
}

// ============================================================================
// 5. AGNI-5 HAZARD-STRIPED PAD + RED GLOWING LOCK ICON & LOCKED STAMP
// ============================================================================
export interface Agni5LockedPadHandle {
  group: THREE.Group;
  update: (frame: number, highlight: boolean) => void;
  dispose: () => void;
}

function makeHazardStripeTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#FACC15";
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = "#111111";
  for (let i = -512; i < 1024; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 32, 0);
    ctx.lineTo(i + 32 - 512, 512);
    ctx.lineTo(i - 512, 512);
    ctx.closePath();
    ctx.fill();
  }
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, 498, 498);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function makeRedLockStampTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);

  // Shackle
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 44;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(256, 175, 76, Math.PI, 0);
  ctx.stroke();

  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(256, 175, 76, Math.PI, 0);
  ctx.stroke();

  // Lock body
  ctx.fillStyle = "#DC2626";
  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(154, 185);
  ctx.lineTo(358, 185);
  ctx.quadraticCurveTo(386, 185, 386, 213);
  ctx.lineTo(386, 352);
  ctx.quadraticCurveTo(386, 380, 358, 380);
  ctx.lineTo(154, 380);
  ctx.quadraticCurveTo(126, 380, 126, 352);
  ctx.lineTo(126, 213);
  ctx.quadraticCurveTo(126, 185, 154, 185);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Keyhole
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(256, 262, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(244, 272, 24, 48);

  // Bold LOCKED stamp bar across bottom
  ctx.save();
  ctx.translate(256, 430);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#111111";
  ctx.fillRect(-195, -46, 390, 92);
  ctx.fillStyle = "#EF4444";
  ctx.fillRect(-187, -38, 374, 76);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 58px Impact, Arial Black, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LOCKED 🔒", 0, 2);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function createAgni5HazardLockedPad(): Agni5LockedPadHandle {
  const group = new THREE.Group();
  group.name = "Agni5_HazardLockedPad";

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111", transparent: true, opacity: 0.9 });
  const hazardTex = makeHazardStripeTexture();
  const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.72, metalness: 0.15 });
  const padMat = new THREE.MeshStandardMaterial({ color: "#2D333B", roughness: 0.8, metalness: 0.35 });
  const chassisMat = new THREE.MeshStandardMaterial({ color: "#3C462B", roughness: 0.8, metalness: 0.38 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#1F2429", roughness: 0.65, metalness: 0.68 });
  const wheelMat = new THREE.MeshStandardMaterial({ color: "#15171A", roughness: 0.92 });

  // Hazard-striped blast base apron + inner launch pad
  addInkMesh(group, new THREE.BoxGeometry(7.2, 0.24, 7.2), hazardMat, inkLine, [0, 0.12, 0]);
  addInkMesh(group, new THREE.CylinderGeometry(2.7, 3.0, 0.42, 18), padMat, inkLine, [0, 0.34, 0]);

  // 4 Hazard Bollard Posts around pad corners
  for (const bx of [-3.15, 3.15]) {
    for (const bz of [-3.15, 3.15]) {
      addInkMesh(group, new THREE.CylinderGeometry(0.18, 0.22, 1.35, 10), hazardMat, inkLine, [bx, 0.85, bz]);
    }
  }

  // TEL Launch Vehicle
  addInkMesh(group, new THREE.BoxGeometry(3.1, 0.82, 4.9), chassisMat, inkLine, [0, 0.92, 0]);
  const wheelGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.38, 14);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wx of [-1.62, 1.62]) {
    for (const wz of [-1.75, -0.58, 0.58, 1.75]) {
      addInkMesh(group, wheelGeo, wheelMat, inkLine, [wx, 0.58, wz]);
    }
  }

  addInkMesh(group, new THREE.CylinderGeometry(1.1, 1.25, 0.95, 16), steelMat, inkLine, [0, 1.6, 0]);
  addInkMesh(group, new THREE.BoxGeometry(0.55, 6.4, 0.55), steelMat, inkLine, [-1.25, 4.1, -0.5]);

  // Massive Agni-5 ICBM
  const missile = createMissile({
    serial: "AGNI-5",
    isFiring: false,
    inkOutlines: true,
    scale: 3.15,
  });
  missile.group.rotation.x = Math.PI / 2;
  missile.group.position.set(0, 5.35, 0);
  group.add(missile.group);

  // Red glowing containment rings (ink-outlined / crisp, zero blur)
  const redRingMat = new THREE.MeshBasicMaterial({
    color: "#EF4444",
    transparent: true,
    opacity: 0.85,
    side: THREE.DoubleSide,
  });
  const ringLow = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.09, 10, 48), redRingMat);
  ringLow.rotation.x = Math.PI / 2;
  ringLow.position.y = 2.1;
  group.add(ringLow);

  const ringMid = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.085, 10, 48), redRingMat);
  ringMid.rotation.x = Math.PI / 2;
  ringMid.position.y = 4.9;
  group.add(ringMid);

  // Giant Red Glowing LOCK Icon + LOCKED Stamp in front of the missile
  const lockTex = makeRedLockStampTexture();
  const lockMat = new THREE.MeshBasicMaterial({
    map: lockTex,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
  });
  const lockSign = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), lockMat);
  lockSign.position.set(0, 4.85, 1.95);
  group.add(lockSign);

  const update = (frame: number, highlight: boolean) => {
    const t = frame / 30;
    const pulse = 0.5 + 0.5 * Math.sin(frame * 0.28);
    redRingMat.opacity = highlight ? 0.65 + pulse * 0.35 : 0.42;
    ringMid.position.y = 4.9 + Math.sin(t * 2.4) * 0.35;
    lockSign.scale.setScalar(highlight ? 1.0 + pulse * 0.07 : 0.92);
    missile.setState({ isFiring: false, plumeIntensity: 0, plumePhase: t });
  };

  const dispose = () => {
    hazardTex.dispose();
    lockTex.dispose();
    hazardMat.dispose();
    lockMat.dispose();
    redRingMat.dispose();
    inkLine.dispose();
  };

  return { group, update, dispose };
}
