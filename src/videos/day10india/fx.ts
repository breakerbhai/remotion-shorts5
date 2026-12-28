// DAY 10 ("BORDER FACE-OFF: 20K INDIA VS PAK/CHINA/USA, S-400 INTERCEPT, RAFALE & BRAHMOS")
// Composes DIRECTLY from existing kit/military + day7india/fx + day8india/fx + day9india/fx assets!
// - NO grid floor, NO wireframe hemisphere dome, NO flat orange sphere explosions, NO white torus clouds.
// - Night-to-dawn dramatic sky gradient dome + volumetric haze fog + searchlights.
// - 20,300+ Indian soldiers + Pakistan/China/USA coalition ridge crowd.
// - 6 real createFighterJet() diving enemy jets + red targeting reticles + S-400 createMissile() intercepts.
// - Soft layered atmospheric clouds + gradient flame cone & fading smoke exhaust trails.
// - Multi-layered fireball + dark smoke plumes + glowing sparks/embers explosions.
// - Reinforced concrete blast collar + sweeping red beacons + golden padlock wrapping real Agni-5 pad.

import * as THREE from "three";
import {
  createFighterJet,
  createMissile,
  renderSoldier2D,
  type FighterJetHandle,
  type MissileHandle,
} from "../../kit/military";
import {
  createAmmoCrateStack,
  createBrahMosLaserPad,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createEnemyHeavyMissileLauncher,
  createMilitarySupplyTruck,
  createNightSearchlights,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type Agni5LockedPadHandle,
  type BrahMosLaserHandle,
  type NightSearchlightsHandle,
  type RadarDishHandle,
  type S400SystemHandle,
  type WavingFlagHandle,
} from "../day9india/fx";
import {
  createAgni5HazardLockedPad,
  createNoMansLandBarricades,
} from "../day8india/fx";
import {
  AGNI5_POS,
  BRAHMOS_POS,
  ENEMY_COALITION_CROWD,
  ENEMY_IMPACT_POINT,
  ENEMY_JET_RAID,
  ENEMY_LAUNCHPAD_POS,
  ENEMY_TOWER_POS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  LOC_CENTER_Z,
  S400_POS,
  getDay10GroundHeight,
} from "./crowdLayout";
import {
  AGNI5_BASSDROP_FRAME,
  BRAHMOS_IMPACT_FRAME,
  BRAHMOS_LAUNCH_FRAME,
  RAFALE_START,
  SCENE1_END,
} from "./timeline";

export {
  createAgni5HazardLockedPad,
  createAmmoCrateStack,
  createBrahMosLaserPad,
  createCamoCampTent,
  createCampGroundDetails,
  createCampWatchtower,
  createDay8WavingFlag,
  createDistantMountainHorizon,
  createEnemyHeavyMissileLauncher,
  createMilitarySupplyTruck,
  createNightSearchlights,
  createNoMansLandBarricades,
  createS400System,
  createSandbagAndWirePost,
  createTacticalRadarDish,
  type Agni5LockedPadHandle,
  type BrahMosLaserHandle,
  type NightSearchlightsHandle,
  type RadarDishHandle,
  type S400SystemHandle,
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
// 1. DRAMATIC NIGHT-TO-DAWN SKY GRADIENT DOME + VOLUMETRIC HAZE
// ============================================================================
export function createNightToDawnSkyDome(): { mesh: THREE.Mesh; dispose: () => void } {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 512;
  const ctx = c.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0.0, "#040712");
  grad.addColorStop(0.28, "#0A142C");
  grad.addColorStop(0.48, "#162A4C");
  grad.addColorStop(0.64, "#2B3C5E");
  grad.addColorStop(0.76, "#5B464F");
  grad.addColorStop(0.86, "#A6633C");
  grad.addColorStop(0.95, "#D98E4A");
  grad.addColorStop(1.0, "#4A3A35");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle stars in the upper night band
  for (let i = 0; i < 320; i++) {
    const sx = seeded(i, 1) * 1024;
    const sy = seeded(i, 2) * 200;
    const sr = 0.6 + seeded(i, 3) * 1.4;
    const alpha = (1 - sy / 210) * (0.4 + seeded(i, 4) * 0.6);
    ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft distant dawn atmospheric glow across horizon
  const dawnGlow = ctx.createRadialGradient(512, 435, 30, 512, 435, 420);
  dawnGlow.addColorStop(0.0, "rgba(255, 190, 110, 0.36)");
  dawnGlow.addColorStop(0.5, "rgba(235, 115, 58, 0.16)");
  dawnGlow.addColorStop(1.0, "rgba(20, 30, 50, 0.0)");
  ctx.fillStyle = dawnGlow;
  ctx.fillRect(0, 220, 1024, 292);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.SphereGeometry(330, 32, 20);
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false });
  return {
    mesh: new THREE.Mesh(geo, mat),
    dispose: () => {
      geo.dispose();
      mat.dispose();
      tex.dispose();
    },
  };
}

// ============================================================================
// 2. GLOWING LOC BORDER MARKER LINE (CENTER GAP DIVIDER)
// ============================================================================
export function createLocBorderBeacons(): { group: THREE.Group; update: (f: number) => void; dispose: () => void } {
  const group = new THREE.Group();
  group.name = "LocBorderBeacons";
  const postMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.7, metalness: 0.6 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF4500" });
  const stripMat = new THREE.MeshBasicMaterial({ color: "#FF6B1A", transparent: true, opacity: 0.65 });
  const postGeo = new THREE.CylinderGeometry(0.1, 0.14, 1.1, 8);
  const bulbGeo = new THREE.SphereGeometry(0.24, 10, 10);

  const stripGeo = new THREE.PlaneGeometry(88, 0.38);
  stripGeo.rotateX(-Math.PI / 2);
  const strip = new THREE.Mesh(stripGeo, stripMat);
  strip.position.set(0, getDay10GroundHeight(0, LOC_CENTER_Z) + 0.08, LOC_CENTER_Z);
  group.add(strip);

  const bulbs: THREE.Mesh[] = [];
  for (let x = -40; x <= 40; x += 5) {
    const gy = getDay10GroundHeight(x, LOC_CENTER_Z);
    const p = new THREE.Mesh(postGeo, postMat);
    p.position.set(x, gy + 0.55, LOC_CENTER_Z);
    const b = new THREE.Mesh(bulbGeo, beaconMat);
    b.position.set(x, gy + 1.15, LOC_CENTER_Z);
    group.add(p, b);
    bulbs.push(b);
  }

  return {
    group,
    update: (f) => {
      const pulse = 0.5 + 0.5 * Math.sin(f * 0.34);
      stripMat.opacity = 0.45 + pulse * 0.35;
      bulbs.forEach((b, i) => b.scale.setScalar(0.85 + 0.4 * (0.5 + 0.5 * Math.sin(f * 0.34 + i * 0.6))));
    },
    dispose: () => {
      postGeo.dispose();
      bulbGeo.dispose();
      stripGeo.dispose();
      postMat.dispose();
      beaconMat.dispose();
      stripMat.dispose();
    },
  };
}

// ============================================================================
// 3. MASSIVE 20,300+ INDIAN ARMY & PAK/CHINA/USA COALITION RIDGE CROWD
//    (Renders directly using existing renderSoldier2D from kit/military/soldier.ts!)
// ============================================================================
function makeSoldierAtlas(
  faction: "india" | "pakistan" | "china" | "usa",
  loadout: "rifle" | "flag" | "shield_grenade" | "none",
  pose: "ready" | "salute" | "cheer",
  facing: "front" | "back"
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
  return tex;
}

function makeSixRankAtlas(variant: number): THREE.CanvasTexture {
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
    renderSoldier2D(ctx, {
      faction: "india",
      loadout: loadouts[(i + variant) % loadouts.length],
      pose: poses[(i + variant) % poses.length],
      facing: "back",
      brow: "proud",
      mouth: "closed",
      blink: 0,
      canvas2D: { x: 44 + i * 84, y: 160 + ((i + variant) % 2) * 3, scale: 0.27 },
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export interface InstancedArmyHandle {
  group: THREE.Group;
  update: (camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createMassiveIndiaArmy20k(): InstancedArmyHandle {
  const group = new THREE.Group();
  group.name = "MassiveIndiaArmy_20K";

  const singleGeo = new THREE.PlaneGeometry(1.48, 1.85);
  singleGeo.translate(0, 0.925, 0);
  const singleSpecs: Array<["rifle" | "flag" | "shield_grenade" | "none", "ready" | "salute" | "cheer"]> = [
    ["rifle", "ready"],
    ["flag", "ready"],
    ["shield_grenade", "ready"],
    ["none", "salute"],
  ];
  const singleTex = singleSpecs.map(([l, p]) => makeSoldierAtlas("india", l, p, "back"));
  const singleBuckets = [0, 1, 2, 3].map((v) => {
    const slots = INDIA_INSTANCED_SOLDIERS.filter((s) => s.variant === v);
    const mat = new THREE.MeshBasicMaterial({ map: singleTex[v], transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(singleGeo, mat, Math.max(1, slots.length));
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, mat, slots };
  });

  const rankGeo = new THREE.PlaneGeometry(4.2, 1.44);
  rankGeo.translate(0, 0.72, 0);
  const rankTex = [0, 1, 2, 3].map((v) => makeSixRankAtlas(v));
  const rankBuckets = [0, 1, 2, 3].map((v) => {
    const slots = INDIA_SQUAD_RANKS.filter((s) => s.variant === v);
    const mat = new THREE.MeshBasicMaterial({ map: rankTex[v], transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
    const mesh = new THREE.InstancedMesh(rankGeo, mat, Math.max(1, slots.length));
    mesh.frustumCulled = false;
    group.add(mesh);
    return { mesh, mat, slots };
  });

  const dummy = new THREE.Object3D();
  return {
    group,
    update: (camPos) => {
      for (const b of singleBuckets) {
        for (let i = 0; i < b.slots.length; i++) {
          const s = b.slots[i];
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
          dummy.scale.setScalar(s.scale);
          dummy.updateMatrix();
          b.mesh.setMatrixAt(i, dummy.matrix);
        }
        b.mesh.instanceMatrix.needsUpdate = true;
      }
      for (const b of rankBuckets) {
        for (let i = 0; i < b.slots.length; i++) {
          const s = b.slots[i];
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
          dummy.scale.setScalar(s.scale);
          dummy.updateMatrix();
          b.mesh.setMatrixAt(i, dummy.matrix);
        }
        b.mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose: () => {
      singleGeo.dispose();
      rankGeo.dispose();
      singleTex.forEach((t) => t.dispose());
      rankTex.forEach((t) => t.dispose());
      singleBuckets.forEach((b) => b.mat.dispose());
      rankBuckets.forEach((b) => b.mat.dispose());
    },
  };
}

export function createEnemyCoalitionCrowd(): InstancedArmyHandle {
  const group = new THREE.Group();
  group.name = "EnemyCoalitionCrowd_PakChinaUSA";

  const geo = new THREE.PlaneGeometry(1.48, 1.85);
  geo.translate(0, 0.925, 0);
  const factions: Array<"pakistan" | "china" | "usa"> = ["pakistan", "china", "usa"];
  const specs: Array<["rifle" | "flag" | "shield_grenade", "ready"]> = [
    ["rifle", "ready"],
    ["flag", "ready"],
    ["shield_grenade", "ready"],
    ["rifle", "ready"],
  ];

  const buckets: Array<{
    mesh: THREE.InstancedMesh;
    mat: THREE.MeshBasicMaterial;
    tex: THREE.CanvasTexture;
    slots: typeof ENEMY_COALITION_CROWD[number][];
  }> = [];

  for (const faction of factions) {
    for (let v = 0; v < 4; v++) {
      const slots = ENEMY_COALITION_CROWD.filter((s) => s.faction === faction && s.variant === v);
      if (slots.length === 0) continue;
      const [l, p] = specs[v];
      const tex = makeSoldierAtlas(faction, l, p, "front");
      const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.25, side: THREE.DoubleSide });
      const mesh = new THREE.InstancedMesh(geo, mat, slots.length);
      mesh.frustumCulled = false;
      group.add(mesh);
      buckets.push({ mesh, mat, tex, slots });
    }
  }

  const dummy = new THREE.Object3D();
  return {
    group,
    update: (camPos) => {
      for (const b of buckets) {
        for (let i = 0; i < b.slots.length; i++) {
          const s = b.slots[i];
          dummy.position.set(s.x, s.y, s.z);
          dummy.rotation.set(0, Math.atan2(camPos[0] - s.x, camPos[2] - s.z), 0);
          dummy.scale.setScalar(s.scale);
          dummy.updateMatrix();
          b.mesh.setMatrixAt(i, dummy.matrix);
        }
        b.mesh.instanceMatrix.needsUpdate = true;
      }
    },
    dispose: () => {
      geo.dispose();
      buckets.forEach((b) => {
        b.mat.dispose();
        b.tex.dispose();
      });
    },
  };
}

// ============================================================================
// 4. SHARED PROCEDURAL SOFT TEXTURES (GRADIENT EXHAUST, TARGET RETICLE, CLOUD PUFF)
// ============================================================================
function makeSoftCloudPuffTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 12, 128, 128, 120);
  g.addColorStop(0.0, "rgba(226, 232, 240, 0.78)");
  g.addColorStop(0.5, "rgba(186, 200, 220, 0.44)");
  g.addColorStop(1.0, "rgba(148, 163, 184, 0.0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeSmokePlumeTexture(dark = true): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 122);
  if (dark) {
    g.addColorStop(0.0, "rgba(51, 56, 64, 0.92)");
    g.addColorStop(0.55, "rgba(30, 35, 42, 0.65)");
    g.addColorStop(1.0, "rgba(15, 18, 22, 0.0)");
  } else {
    g.addColorStop(0.0, "rgba(255, 240, 175, 0.95)");
    g.addColorStop(0.4, "rgba(255, 118, 26, 0.78)");
    g.addColorStop(0.75, "rgba(190, 36, 12, 0.35)");
    g.addColorStop(1.0, "rgba(60, 12, 6, 0.0)");
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeReticleTexture(country: "pakistan" | "china"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);

  ctx.strokeStyle = "#EF4444";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 128, 92, 0, Math.PI * 2);
  ctx.stroke();

  // Corner lock brackets
  const b = 52;
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(28, 28 + b); ctx.lineTo(28, 28); ctx.lineTo(28 + b, 28);
  ctx.moveTo(228 - b, 28); ctx.lineTo(228, 28); ctx.lineTo(228, 28 + b);
  ctx.moveTo(28, 228 - b); ctx.lineTo(28, 228); ctx.lineTo(28 + b, 228);
  ctx.moveTo(228 - b, 228); ctx.lineTo(228, 228); ctx.lineTo(228, 228 - b);
  ctx.stroke();

  // Tiny flag label badge on top
  ctx.fillStyle = "#111111";
  ctx.fillRect(68, 4, 120, 42);
  ctx.fillStyle = country === "pakistan" ? "#16A34A" : "#DC2626";
  ctx.fillRect(72, 8, 112, 34);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 22px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(country === "pakistan" ? "PAK JET" : "CHN JET", 128, 26);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function makeExhaustFlameCone(radius: number, length: number, innerHex: string, outerHex: string): THREE.Group {
  const g = new THREE.Group();
  const outerGeo = new THREE.ConeGeometry(radius, length, 12, 1, true);
  outerGeo.rotateX(Math.PI / 2);
  outerGeo.translate(0, 0, -length * 0.5);
  const outerMat = new THREE.MeshBasicMaterial({
    color: outerHex,
    transparent: true,
    opacity: 0.78,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const innerGeo = new THREE.ConeGeometry(radius * 0.52, length * 0.65, 10);
  innerGeo.rotateX(Math.PI / 2);
  innerGeo.translate(0, 0, -length * 0.32);
  const innerMat = new THREE.MeshBasicMaterial({
    color: innerHex,
    transparent: true,
    opacity: 0.94,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  g.add(new THREE.Mesh(outerGeo, outerMat), new THREE.Mesh(innerGeo, innerMat));
  return g;
}

// Soft layered atmospheric cloud puffs + gradient Rafale exhaust trails (ZERO flat white torus rings!)
export interface RafaleTrailFxHandle {
  group: THREE.Group;
  update: (frame: number, j1Pos: [number, number, number], j2Pos: [number, number, number], camPos: [number, number, number], visible: boolean) => void;
  dispose: () => void;
}

export function createRafaleTrailAndClouds(): RafaleTrailFxHandle {
  const group = new THREE.Group();
  group.name = "RafaleCloudsAndTrails";

  const cloudTex = makeSoftCloudPuffTexture();
  const smokeTex = makeSmokePlumeTexture(true);
  const cloudMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide });
  const vaporMat = new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide });
  const flameTexMat = new THREE.MeshBasicMaterial({ map: makeSmokePlumeTexture(false), transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const cloudGeo = new THREE.PlaneGeometry(7.5, 4.2);
  const puffGeo = new THREE.PlaneGeometry(1.4, 1.4);

  const cloudSprites: THREE.Mesh[] = [];
  for (let i = 0; i < 16; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const m = new THREE.Mesh(cloudGeo, cloudMat);
    m.position.set(side * (7.2 + seeded(i, 1) * 9.5), 18.0 + seeded(i, 2) * 12.0, 12.0 - i * 4.5);
    m.scale.setScalar(0.85 + seeded(i, 3) * 0.85);
    group.add(m);
    cloudSprites.push(m);
  }

  const trail1: THREE.Mesh[] = [];
  const trail2: THREE.Mesh[] = [];
  for (let i = 0; i < 14; i++) {
    const mat = i < 3 ? flameTexMat : vaporMat;
    const m1 = new THREE.Mesh(puffGeo, mat);
    const m2 = new THREE.Mesh(puffGeo, mat);
    group.add(m1, m2);
    trail1.push(m1);
    trail2.push(m2);
  }

  const f1 = makeExhaustFlameCone(0.45, 3.2, "#FFF7C2", "#FF6A00");
  const f2 = makeExhaustFlameCone(0.45, 3.2, "#FFF7C2", "#FF6A00");
  group.add(f1, f2);

  return {
    group,
    update: (frame, j1Pos, j2Pos, camPos, visible) => {
      cloudSprites.forEach((c) => c.lookAt(camPos[0], camPos[1], camPos[2]));
      trail1.forEach((t) => { t.visible = visible; });
      trail2.forEach((t) => { t.visible = visible; });
      f1.visible = visible;
      f2.visible = visible;
      if (!visible) return;

      const flick = 0.85 + 0.25 * Math.sin(frame * 1.9);
      f1.position.set(j1Pos[0], j1Pos[1], j1Pos[2] + 2.3);
      f1.scale.set(1, 1, flick);
      f2.position.set(j2Pos[0], j2Pos[1], j2Pos[2] + 2.3);
      f2.scale.set(1, 1, flick);

      for (let i = 0; i < 14; i++) {
        const back = 2.8 + i * 1.35;
        const sc = 0.65 + (i / 14) * 1.85;
        trail1[i].position.set(j1Pos[0] + Math.sin(frame * 0.2 + i) * 0.08, j1Pos[1] + 0.06 * i, j1Pos[2] + back);
        trail1[i].scale.setScalar(sc);
        trail1[i].lookAt(camPos[0], camPos[1], camPos[2]);

        trail2[i].position.set(j2Pos[0] + Math.cos(frame * 0.2 + i) * 0.08, j2Pos[1] + 0.06 * i, j2Pos[2] + back);
        trail2[i].scale.setScalar(sc);
        trail2[i].lookAt(camPos[0], camPos[1], camPos[2]);
      }
      void smokeTex;
      void RAFALE_START;
    },
    dispose: () => {
      cloudTex.dispose();
      smokeTex.dispose();
      cloudMat.dispose();
      vaporMat.dispose();
      flameTexMat.dispose();
      cloudGeo.dispose();
      puffGeo.dispose();
    },
  };
}

// ============================================================================
// 5. MULTI-LAYERED EXPLOSION CLUSTER HELPER (NO UGLY SINGLE ORANGE SPHERE!)
// ============================================================================
interface LayeredExplosionCluster {
  group: THREE.Group;
  corePuffs: THREE.Mesh[];
  firePuffs: THREE.Mesh[];
  smokePuffs: THREE.Mesh[];
  embers: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; speed: number }>;
  debris: Array<{ mesh: THREE.Mesh; dir: THREE.Vector3; speed: number }>;
  shockRing: THREE.Mesh;
}

function createLayeredExplosionCluster(
  parent: THREE.Object3D,
  pos: [number, number, number],
  scaleMul: number,
  fireTex: THREE.CanvasTexture,
  smokeTex: THREE.CanvasTexture,
  inkLine: THREE.LineBasicMaterial
): LayeredExplosionCluster {
  const group = new THREE.Group();
  group.position.set(...pos);

  const billGeo = new THREE.PlaneGeometry(3.2 * scaleMul, 3.2 * scaleMul);
  const coreMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.96, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const fireMat = new THREE.MeshBasicMaterial({ map: fireTex, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide });
  const smokeMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.92, depthWrite: false, side: THREE.DoubleSide });

  const corePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(billGeo, coreMat);
    group.add(m);
    corePuffs.push(m);
  }
  const firePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(billGeo, fireMat);
    group.add(m);
    firePuffs.push(m);
  }
  const smokePuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(billGeo, smokeMat);
    group.add(m);
    smokePuffs.push(m);
  }

  const emberGeo = new THREE.OctahedronGeometry(0.14 * scaleMul, 0);
  emberGeo.scale(0.55, 2.1, 0.55); // sharp bright spark streaks
  const emberMatA = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const emberMatB = new THREE.MeshBasicMaterial({ color: "#FEF08A" });
  const emberMatC = new THREE.MeshBasicMaterial({ color: "#FF6B1A" });
  const embers = Array.from({ length: 42 }, (_, i) => {
    const m = new THREE.Mesh(emberGeo, i % 5 === 0 ? emberMatA : i % 2 === 0 ? emberMatB : emberMatC);
    const th = seeded(i, 3) * Math.PI * 2;
    const ph = (seeded(i, 4) - 0.15) * Math.PI * 0.78;
    const dir = new THREE.Vector3(Math.cos(th) * Math.cos(ph), Math.sin(ph), Math.sin(th) * Math.cos(ph)).normalize();
    group.add(m);
    return { mesh: m, dir, speed: (0.58 + seeded(i, 5) * 0.78) * scaleMul };
  });

  // Small, sharp charred shrapnel shards (no chunky red-orange cubes!)
  const debGeo = new THREE.TetrahedronGeometry(0.2 * scaleMul, 0);
  debGeo.scale(0.5, 1.55, 0.38);
  const debMat = new THREE.MeshStandardMaterial({ color: "#1E2228", roughness: 0.75, metalness: 0.65 });
  const debris = Array.from({ length: 18 }, (_, i) => {
    const m = new THREE.Mesh(debGeo, debMat);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(debGeo, 35), inkLine));
    const th = seeded(i, 9) * Math.PI * 2;
    const dir = new THREE.Vector3(Math.cos(th), 0.42 + seeded(i, 10) * 0.9, Math.sin(th)).normalize();
    group.add(m);
    return { mesh: m, dir, speed: (0.48 + seeded(i, 11) * 0.56) * scaleMul };
  });

  const shockGeo = new THREE.RingGeometry(0.75 * scaleMul, 1.0 * scaleMul, 32);
  const shockMat = new THREE.MeshBasicMaterial({ color: "#FDE68A", transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false });
  const shockRing = new THREE.Mesh(shockGeo, shockMat);
  shockRing.rotation.x = Math.PI * 0.5;
  group.add(shockRing);

  parent.add(group);
  return { group, corePuffs, firePuffs, smokePuffs, embers, debris, shockRing };
}

function updateLayeredExplosion(
  ex: LayeredExplosionCluster,
  age: number,
  maxSmokeAge: number,
  camPos: [number, number, number]
): void {
  ex.group.visible = age >= 0 && age < maxSmokeAge;
  if (!ex.group.visible) return;

  const u = clamp(age / 45, 0, 1);
  // White-yellow hot core flashes rapidly then fades into dark billowing smoke
  const coreFade = clamp(1 - age / 18, 0, 1);
  ex.corePuffs.forEach((m, i) => {
    m.visible = coreFade > 0.04;
    if (!m.visible) return;
    const ang = (i / ex.corePuffs.length) * Math.PI * 2;
    m.position.set(Math.cos(ang) * u * 1.1, Math.sin(ang) * u * 0.8, 0);
    m.scale.setScalar((0.75 + u * 2.1) * coreFade + 0.35);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  const fireFade = clamp(1 - age / 42, 0, 1);
  ex.firePuffs.forEach((m, i) => {
    m.visible = fireFade > 0.04;
    if (!m.visible) return;
    const ang = (i / ex.firePuffs.length) * Math.PI * 2 + 0.4;
    const rad = u * 2.6;
    m.position.set(Math.cos(ang) * rad, u * 1.9 + (i % 3) * 0.45, Math.sin(ang) * rad);
    m.scale.setScalar((0.8 + Math.sin(clamp(age / 24, 0, 1) * Math.PI) * 1.45) * fireFade + 0.25);
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  const smokeU = clamp(age / maxSmokeAge, 0, 1);
  ex.smokePuffs.forEach((m, i) => {
    const ang = (i / ex.smokePuffs.length) * Math.PI * 2 + i * 0.25;
    const rad = 0.55 + Math.min(1, age / 30) * 3.8 + smokeU * 2.1;
    m.position.set(Math.cos(ang) * rad, 0.4 + smokeU * 9.2 + (i % 4) * 0.95, Math.sin(ang) * rad);
    m.scale.setScalar((1.05 + Math.min(1, age / 18) * 1.9 + smokeU * 1.15) * (1 - Math.max(0, smokeU - 0.68) / 0.32));
    m.lookAt(camPos[0], camPos[1], camPos[2]);
  });

  ex.shockRing.visible = age < 32;
  if (ex.shockRing.visible) {
    const ru = age / 32;
    ex.shockRing.scale.setScalar(1.0 + ru * 7.8);
    (ex.shockRing.material as THREE.MeshBasicMaterial).opacity = 0.72 * (1 - ru);
  }

  ex.embers.forEach((e) => {
    e.mesh.visible = age < 56;
    if (!e.mesh.visible) return;
    e.mesh.position.set(
      e.dir.x * e.speed * age,
      e.dir.y * e.speed * age - 0.008 * age * age,
      e.dir.z * e.speed * age
    );
    e.mesh.lookAt(
      e.mesh.position.x + e.dir.x,
      e.mesh.position.y + e.dir.y - 0.016 * age,
      e.mesh.position.z + e.dir.z
    );
    e.mesh.scale.setScalar(Math.max(0.05, 1.35 * (1 - age / 56)));
  });

  ex.debris.forEach((d) => {
    d.mesh.visible = age < 86;
    if (!d.mesh.visible) return;
    d.mesh.position.set(
      d.dir.x * d.speed * age,
      d.dir.y * d.speed * age - 0.012 * age * age,
      d.dir.z * d.speed * age
    );
    d.mesh.rotation.set(age * 0.28, age * 0.35, age * 0.22);
    d.mesh.scale.setScalar(Math.max(0.05, 0.92 * (1 - age / 86)));
  });
}

// ============================================================================
// 6. SCENE 1 & 2a: 6 REAL ENEMY STEALTH JETS + RED RETICLES + S-400 INTERCEPTS
// ============================================================================
export interface S400JetInterceptHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createS400JetInterceptFx(): S400JetInterceptHandle {
  const group = new THREE.Group();
  group.name = "S400AirDefenseIntercepts";

  const fireTex = makeSmokePlumeTexture(false);
  const smokeTex = makeSmokePlumeTexture(true);
  const retPakTex = makeReticleTexture("pakistan");
  const retChnTex = makeReticleTexture("china");
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const retGeo = new THREE.PlaneGeometry(5.2, 5.2);
  const trailGeo = new THREE.PlaneGeometry(1.1, 1.1);
  const s400TrailMat = new THREE.MeshBasicMaterial({ map: makeSoftCloudPuffTexture(), transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide });

  const entries = ENEMY_JET_RAID.map((slot, k) => {
    const jet: FighterJetHandle = createFighterJet({
      scale: 0.44,
      afterburner: 1.35,
      camoColors:
        slot.country === "pakistan"
          ? ["#374151", "#1F2937", "#4B5563", "#111827"]
          : ["#525C4F", "#343B32", "#6F786B", "#262B24"],
      inkOutlines: true,
    });
    jet.group.add(makeExhaustFlameCone(0.75, 4.6, "#FFF3B0", "#FF5500"));
    group.add(jet.group);

    const reticle = new THREE.Mesh(
      retGeo,
      new THREE.MeshBasicMaterial({
        map: slot.country === "pakistan" ? retPakTex : retChnTex,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      })
    );
    reticle.renderOrder = 15;
    group.add(reticle);

    const interceptor: MissileHandle = createMissile({
      serial: `S400-${k + 1}`,
      isFiring: true,
      inkOutlines: true,
      scale: 1.3,
    });
    interceptor.group.add(makeExhaustFlameCone(0.36, 3.0, "#F0F9FF", "#38BDF8"));
    group.add(interceptor.group);

    const s400Trail = Array.from({ length: 10 }, () => {
      const m = new THREE.Mesh(trailGeo, s400TrailMat);
      group.add(m);
      return m;
    });

    const explosion = createLayeredExplosionCluster(group, slot.interceptPos, 1.35, fireTex, smokeTex, inkLine);

    return { slot, jet, reticle, interceptor, s400Trail, explosion };
  });

  const evalJetPos = (slot: (typeof ENEMY_JET_RAID)[number], frame: number, out: THREE.Vector3) => {
    const u = clamp(frame / slot.interceptFrame, 0, 1);
    out.set(
      slot.startPos[0] + (slot.interceptPos[0] - slot.startPos[0]) * u,
      slot.startPos[1] + (slot.interceptPos[1] - slot.startPos[1]) * u,
      slot.startPos[2] + (slot.interceptPos[2] - slot.startPos[2]) * u
    );
  };

  const pCur = new THREE.Vector3();
  const pAhead = new THREE.Vector3();
  const mP0 = new THREE.Vector3();
  const mP1 = new THREE.Vector3();
  const mP2 = new THREE.Vector3();
  const mCur = new THREE.Vector3();
  const mAhead = new THREE.Vector3();

  return {
    group,
    update: (frame, camPos) => {
      for (const e of entries) {
        const alive = frame < e.slot.interceptFrame;
        e.jet.group.visible = alive;
        e.reticle.visible = alive && frame < SCENE1_END + 65;

        if (alive) {
          evalJetPos(e.slot, frame, pCur);
          evalJetPos(e.slot, frame + 2, pAhead);
          e.jet.group.position.copy(pCur);
          e.jet.group.lookAt(pAhead);
          // Fighter jet mesh faces -Z; rotateY(PI) flips nose forward along lookAt direction
          e.jet.group.rotateY(Math.PI);
          e.jet.setFlightState({ afterburner: 1.4, time: frame / 30 });

          e.reticle.position.copy(pCur);
          e.reticle.lookAt(camPos[0], camPos[1], camPos[2]);
          const pulse = 0.92 + 0.14 * Math.sin(frame * 0.45 + e.slot.id);
          e.reticle.scale.setScalar(pulse);
        }

        // S-400 Interceptor flight
        const intActive = frame >= e.slot.s400LaunchFrame && frame < e.slot.interceptFrame;
        e.interceptor.group.visible = intActive;
        mP0.set(S400_POS.x + (e.slot.id % 2 === 0 ? -0.55 : 0.55), 5.0, S400_POS.z);
        mP2.set(...e.slot.interceptPos);
        mP1.set((mP0.x + mP2.x) * 0.5, Math.max(mP0.y, mP2.y) + 7.5, (mP0.z + mP2.z) * 0.5);

        if (intActive) {
          const u = clamp((frame - e.slot.s400LaunchFrame) / (e.slot.interceptFrame - e.slot.s400LaunchFrame), 0, 1);
          const inv = 1 - u;
          mCur.set(
            inv * inv * mP0.x + 2 * inv * u * mP1.x + u * u * mP2.x,
            inv * inv * mP0.y + 2 * inv * u * mP1.y + u * u * mP2.y,
            inv * inv * mP0.z + 2 * inv * u * mP1.z + u * u * mP2.z
          );
          const u2 = Math.min(1, u + 0.04);
          const inv2 = 1 - u2;
          mAhead.set(
            inv2 * inv2 * mP0.x + 2 * inv2 * u2 * mP1.x + u2 * u2 * mP2.x,
            inv2 * inv2 * mP0.y + 2 * inv2 * u2 * mP1.y + u2 * u2 * mP2.y,
            inv2 * inv2 * mP0.z + 2 * inv2 * u2 * mP1.z + u2 * u2 * mP2.z
          );
          e.interceptor.group.position.copy(mCur);
          e.interceptor.group.lookAt(mAhead);
        }

        e.s400Trail.forEach((tr, ti) => {
          const ft = frame - ti * 1.8;
          const show = ft >= e.slot.s400LaunchFrame && frame < e.slot.interceptFrame + 28;
          tr.visible = show;
          if (!show) return;
          const u = clamp((Math.min(ft, e.slot.interceptFrame) - e.slot.s400LaunchFrame) / (e.slot.interceptFrame - e.slot.s400LaunchFrame), 0, 1);
          const inv = 1 - u;
          tr.position.set(
            inv * inv * mP0.x + 2 * inv * u * mP1.x + u * u * mP2.x,
            inv * inv * mP0.y + 2 * inv * u * mP1.y + u * u * mP2.y,
            inv * inv * mP0.z + 2 * inv * u * mP1.z + u * u * mP2.z
          );
          tr.scale.setScalar(0.55 + (ti / 10) * 1.15);
          tr.lookAt(camPos[0], camPos[1], camPos[2]);
        });

        updateLayeredExplosion(e.explosion, frame - e.slot.interceptFrame, 125, camPos);
      }
    },
    dispose: () => {
      fireTex.dispose();
      smokeTex.dispose();
      retPakTex.dispose();
      retChnTex.dispose();
      inkLine.dispose();
      retGeo.dispose();
      trailGeo.dispose();
      s400TrailMat.dispose();
    },
  };
}

// ============================================================================
// 7. SCENE 2b: BRAHMOS STRIKE ON ENEMY FORWARD RADAR TOWER & LAUNCH PAD
// ============================================================================
export interface BrahMosStrikeFxHandle {
  group: THREE.Group;
  update: (frame: number, mPos: [number, number, number], mAhead: [number, number, number], inFlight: boolean, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createBrahMosTowerStrikeFx(): BrahMosStrikeFxHandle {
  const group = new THREE.Group();
  group.name = "BrahMosTowerStrikeFX";

  const fireTex = makeSmokePlumeTexture(false);
  const smokeTex = makeSmokePlumeTexture(true);
  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#3F3F46", roughness: 0.65, metalness: 0.55 });
  const darkBaseMat = new THREE.MeshStandardMaterial({ color: "#27272A", roughness: 0.85 });
  const enemyAccentMat = new THREE.MeshStandardMaterial({ color: "#B91C1C", roughness: 0.6 });

  // Enemy Forward Radar Tower sitting on elevated coalition plateau
  const towerGy = getDay10GroundHeight(ENEMY_TOWER_POS.x, ENEMY_TOWER_POS.z);
  const towerPivot = new THREE.Group();
  towerPivot.position.set(ENEMY_TOWER_POS.x, towerGy, ENEMY_TOWER_POS.z);
  addInkMesh(towerPivot, new THREE.BoxGeometry(3.6, 1.4, 3.6), darkBaseMat, inkLine, [0, 0.7, 0]);
  addInkMesh(towerPivot, new THREE.CylinderGeometry(0.42, 1.25, 8.8, 6), steelMat, inkLine, [0, 5.6, 0]);
  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 10.2, 0);
  addInkMesh(dishPivot, new THREE.BoxGeometry(4.0, 1.7, 0.45), enemyAccentMat, inkLine, [0, 0.35, 0]);
  towerPivot.add(dishPivot);
  group.add(towerPivot);

  // Enemy Forward Launch Pad right beside Radar Tower
  const padGy = getDay10GroundHeight(ENEMY_LAUNCHPAD_POS.x, ENEMY_LAUNCHPAD_POS.z);
  const padGroup = new THREE.Group();
  padGroup.position.set(ENEMY_LAUNCHPAD_POS.x, padGy, ENEMY_LAUNCHPAD_POS.z);
  addInkMesh(padGroup, new THREE.BoxGeometry(4.6, 0.9, 4.6), darkBaseMat, inkLine, [0, 0.45, 0]);
  addInkMesh(padGroup, new THREE.BoxGeometry(1.3, 3.5, 1.3), steelMat, inkLine, [-1.05, 2.2, -0.5], [0.22, 0, 0]);
  addInkMesh(padGroup, new THREE.BoxGeometry(1.3, 3.5, 1.3), enemyAccentMat, inkLine, [1.05, 2.2, 0.5], [0.22, 0, 0]);
  group.add(padGroup);

  // Blazing Flying BrahMos Missile + tapering gradient flame cone + fading smoke trail
  const missile = createMissile({ serial: "BRAHMOS", isFiring: true, inkOutlines: true, scale: 1.85 });
  missile.group.add(makeExhaustFlameCone(0.68, 4.8, "#FFF3B0", "#FF5500"));
  group.add(missile.group);

  const puffGeo = new THREE.PlaneGeometry(2.6, 2.6);
  const smokeMat = new THREE.MeshBasicMaterial({ map: smokeTex, transparent: true, opacity: 0.78, depthWrite: false, side: THREE.DoubleSide });
  const trailPuffs = Array.from({ length: 16 }, () => {
    const m = new THREE.Mesh(puffGeo, smokeMat);
    group.add(m);
    return m;
  });

  // Massive Multi-Layered Explosion at Enemy Forward Radar Tower & Pad
  const towerBlast = createLayeredExplosionCluster(group, ENEMY_IMPACT_POINT, 2.25, fireTex, smokeTex, inkLine);

  return {
    group,
    update: (frame, mPos, mAhead, inFlight, camPos) => {
      dishPivot.rotation.y = frame * 0.09;

      missile.group.visible = inFlight;
      if (inFlight) {
        missile.group.position.set(...mPos);
        missile.group.lookAt(...mAhead);
      }

      const launchAge = frame - BRAHMOS_LAUNCH_FRAME;
      trailPuffs.forEach((p, i) => {
        const show = inFlight && launchAge > i * 2.5;
        p.visible = show;
        if (!show) return;
        const back = clamp(i / 15, 0, 1);
        p.position.set(
          mPos[0] + (BRAHMOS_POS.x - mPos[0]) * back * 0.65,
          Math.max(0.8, mPos[1] - back * 3.0),
          mPos[2] + (BRAHMOS_POS.z - mPos[2]) * back * 0.65
        );
        p.scale.setScalar(0.55 + back * 1.45);
        p.lookAt(camPos[0], camPos[1], camPos[2]);
      });

      const hitAge = frame - BRAHMOS_IMPACT_FRAME;
      const toppleU = clamp(hitAge / 52, 0, 1);
      towerPivot.rotation.z = toppleU * toppleU * 1.32;
      padGroup.position.y = padGy - toppleU * 0.65;
      padGroup.rotation.x = toppleU * 0.28;

      updateLayeredExplosion(towerBlast, hitAge, 210, camPos);
    },
    dispose: () => {
      fireTex.dispose();
      smokeTex.dispose();
      inkLine.dispose();
      steelMat.dispose();
      darkBaseMat.dispose();
      enemyAccentMat.dispose();
      puffGeo.dispose();
      smokeMat.dispose();
    },
  };
}

// ============================================================================
// 8. SCENE 3: REINFORCED AGNI-5 SILO COLLAR + GOLDEN "LOCKED — 25K" PADLOCK
//    Wraps existing createAgni5HazardLockedPad() directly at (0, 0, +21.5)!
// ============================================================================
function createGoldenPadlock25kTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 512);

  ctx.strokeStyle = "rgba(250, 204, 21, 0.36)";
  ctx.lineWidth = 22;
  ctx.beginPath();
  ctx.arc(256, 256, 218, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "#111111";
  ctx.lineWidth = 52;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(256, 178, 76, Math.PI, 0);
  ctx.stroke();
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 32;
  ctx.stroke();

  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(130, 198, 252, 200, 28);
  ctx.fill();
  const gold = ctx.createLinearGradient(142, 208, 370, 390);
  gold.addColorStop(0, "#FEF08A");
  gold.addColorStop(0.5, "#F59E0B");
  gold.addColorStop(1, "#B45309");
  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.roundRect(144, 212, 224, 172, 20);
  ctx.fill();

  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(256, 282, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(242, 292, 28, 52);

  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.roundRect(56, 404, 400, 74, 16);
  ctx.fill();
  ctx.strokeStyle = "#FACC15";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#FACC15";
  ctx.font = "900 44px Arial Black, Impact, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("LOCKED — 25K", 256, 443);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export interface Agni5SiloHandle {
  group: THREE.Group;
  update: (frame: number, camPos: [number, number, number]) => void;
  dispose: () => void;
}

export function createAgni5SiloAssembly(): Agni5SiloHandle {
  const group = new THREE.Group();
  group.name = "Agni5ReinforcedSilo";
  group.position.set(AGNI5_POS.x, 0, AGNI5_POS.z);

  const inkLine = new THREE.LineBasicMaterial({ color: "#111111" });
  const concMat = new THREE.MeshStandardMaterial({ color: "#1E293B", roughness: 0.88, metalness: 0.25 });
  const steelMat = new THREE.MeshStandardMaterial({ color: "#334155", roughness: 0.6, metalness: 0.72 });
  const beaconMat = new THREE.MeshBasicMaterial({ color: "#FF2E2E" });

  // Reinforced concrete silo rim wall framing existing Agni-5 TEL pad
  const ringWall = new THREE.Mesh(new THREE.TorusGeometry(6.8, 0.85, 10, 32), concMat);
  ringWall.rotation.x = Math.PI / 2;
  ringWall.position.y = 0.65;
  group.add(ringWall);

  // Heavy parting steel blast door halves
  const doorL = addInkMesh(group, new THREE.BoxGeometry(6.2, 0.55, 11.2), steelMat, inkLine, [-7.2, 0.35, 0]);
  const doorR = addInkMesh(group, new THREE.BoxGeometry(6.2, 0.55, 11.2), steelMat, inkLine, [7.2, 0.35, 0]);

  // Real Agni-5 Hazard Locked Pad asset from day8india/fx.ts
  // Hide its inner red LOCKED plane sign so ONLY our single golden "LOCKED — 25K" badge appears!
  const agniPad = createAgni5HazardLockedPad();
  agniPad.group.traverse((child) => {
    if (child instanceof THREE.Mesh && child.geometry instanceof THREE.PlaneGeometry) {
      child.visible = false;
    }
  });
  group.add(agniPad.group);

  // Soft radial glow halo texture for sleek red beacon lights (no oversized flat red balls!)
  const haloCanvas = document.createElement("canvas");
  haloCanvas.width = 128;
  haloCanvas.height = 128;
  const hctx = haloCanvas.getContext("2d")!;
  const hg = hctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  hg.addColorStop(0.0, "rgba(255, 220, 200, 0.95)");
  hg.addColorStop(0.25, "rgba(239, 68, 68, 0.78)");
  hg.addColorStop(0.65, "rgba(220, 38, 38, 0.25)");
  hg.addColorStop(1.0, "rgba(220, 38, 38, 0.0)");
  hctx.fillStyle = hg;
  hctx.fillRect(0, 0, 128, 128);
  const haloTex = new THREE.CanvasTexture(haloCanvas);
  haloTex.colorSpace = THREE.SRGBColorSpace;
  const haloMat = new THREE.MeshBasicMaterial({
    map: haloTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
  const haloGeo = new THREE.PlaneGeometry(1.35, 1.35);

  // 4 Sleek Sweeping Red Beacon Poles (small emissive core + soft glow halo — never blocks Agni-5!)
  const beacons: Array<{ core: THREE.Mesh; halo: THREE.Mesh }> = [];
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2 + Math.PI / 4;
    const bx = Math.cos(a) * 6.9;
    const bz = Math.sin(a) * 6.9;
    addInkMesh(group, new THREE.CylinderGeometry(0.11, 0.16, 9.2, 8), steelMat, inkLine, [bx, 4.6, bz]);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), beaconMat);
    core.position.set(bx, 9.3, bz);
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.position.set(bx, 9.3, bz);
    group.add(core, halo);
    beacons.push({ core, halo });
  }

  // Single crisp Golden LOCKED — 25K padlock icon hovering cleanly on Agni-5 reveal
  const lockTex = createGoldenPadlock25kTexture();
  const lockMat = new THREE.MeshBasicMaterial({ map: lockTex, transparent: true, alphaTest: 0.08, side: THREE.DoubleSide, depthTest: false });
  const lockBadge = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.4), lockMat);
  lockBadge.renderOrder = 25;
  group.add(lockBadge);

  return {
    group,
    update: (frame, camPos) => {
      agniPad.update(frame, frame >= AGNI5_BASSDROP_FRAME - 10);
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.45);
      beacons.forEach((b, i) => {
        const bp = 0.5 + 0.5 * Math.sin(frame * 0.45 + i * 1.57);
        b.core.scale.setScalar(0.85 + bp * 0.4);
        b.halo.scale.setScalar(0.8 + bp * 0.85);
        b.halo.lookAt(camPos[0], camPos[1], camPos[2]);
      });
      const open = clamp((frame - 735) / 140, 0, 1) * 2.2;
      doorL.position.x = -7.2 - open;
      doorR.position.x = 7.2 + open;

      const dx = camPos[0] - AGNI5_POS.x;
      const dz = camPos[2] - AGNI5_POS.z;
      const len = Math.max(0.001, Math.hypot(dx, dz));
      lockBadge.position.set((dx / len) * 2.8, 5.8 + Math.sin(frame * 0.14) * 0.14, (dz / len) * 2.8);
      lockBadge.lookAt(camPos[0], camPos[1], camPos[2]);
      lockBadge.scale.setScalar(frame >= AGNI5_BASSDROP_FRAME - 4 ? 1.12 + pulse * 0.08 : 0.85);
    },
    dispose: () => {
      agniPad.dispose();
      inkLine.dispose();
      concMat.dispose();
      steelMat.dispose();
      beaconMat.dispose();
      haloTex.dispose();
      haloMat.dispose();
      haloGeo.dispose();
      lockTex.dispose();
      lockMat.dispose();
    },
  };
}
