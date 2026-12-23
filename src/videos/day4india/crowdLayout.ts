// Zero-overlap ~15,000 Indian army + 1,00,000+ Enemy army illusion (Smart LOD) for Day4IndiaKiFauj:
// - India side: 342 front detailed jawans + 10,064 InstancedMesh follower jawans (10,406 unique @usernames)
//   + 4,594 rear lightweight silhouette jawans = 15,000 total Indian jawans with strict >= 2.15m spacing
// - Enemy side: 20,935 individual soldiers (front 24 rows full detail, rear rows lightweight silhouettes,
//   strict >= 2.15m spacing & >= 3.4m artillery clearance) + 1,100 deep battalion silhouette ranks (~82,500
//   distant silhouettes) = 1,03,435+ enemy force illusion with fast Swangle CPU rendering.
import * as THREE from "three";
import { renderSoldier2D, type SoldierBrowMood, type SoldierLoadout } from "../../kit/military";
import {
  CHARACTER_RADIUS,
  SPACING_X,
  SPACING_Z,
  computeCrowdLayout as computeFrontCrowdLayout,
  createInstancedIndianCrowd,
  type CrowdLayoutPlan,
  type CrowdSlot,
  type InstancedCrowdHandle,
  type NpcEntry,
} from "../day2india/crowdLayout";
import { ENEMY_HEAVY_GRID, getDay4GroundHeight, type EnemyHeavyUnitSpec } from "./timeline";

export {
  CHARACTER_RADIUS,
  SPACING_X,
  SPACING_Z,
  createInstancedIndianCrowd,
  type CrowdLayoutPlan,
  type CrowdSlot,
  type InstancedCrowdHandle,
  type NpcEntry,
};

export interface BgArmySlot {
  index: number;
  username: string;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  nameplateYOffset: number;
  variantKey: 0 | 1 | 2;
  phase: number;
}

export interface SilhouetteSlot {
  index: number;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface Day4ArmyPlan extends CrowdLayoutPlan {
  frontCount: number;
  backgroundCount: number;
  silhouetteCount: number;
  totalArmyCount: number;
  totalIndiaForce: number;
  bgRows: number;
  bgCols: number;
  bgMinZ: number;
  bgMaxZ: number;
  bgMinX: number;
  bgMaxX: number;
  bgSlots: BgArmySlot[];
  silSlots: SilhouetteSlot[];
  allMinDistance: number;
}

export interface EnemySoldierSlot {
  index: number;
  faction: "pakistan" | "china" | "usa";
  lodTier: "front" | "far";
  variantKey: 0 | 1 | 2;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface EnemyHorizonRankSlot {
  x: number;
  y: number;
  z: number;
  scaleX: number;
  scaleY: number;
  soldiersRepresented: number;
}

export interface Day4EnemyPlan {
  slots: EnemySoldierSlot[];
  horizonRanks: EnemyHorizonRankSlot[];
  totalEnemyInfantry: number;
  frontDetailedCount: number;
  farSilhouetteCount: number;
  horizonIllusionCount: number;
  totalEnemyIllusion: number;
  pakistanCount: number;
  chinaCount: number;
  usaCount: number;
  minEnemyDistance: number;
  minArtilleryClearance: number;
  minZ: number;
  maxZ: number;
  minX: number;
  maxX: number;
}

export interface BackgroundArmyHandle {
  group: THREE.Group;
  totalBgCount: number;
  totalSilCount: number;
  atlasCount: number;
  update: (camera: THREE.PerspectiveCamera, isSaluting: boolean, frame: number, showNameplates?: boolean) => void;
  dispose: () => void;
}

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const TARGET_INDIA_FORCE = 15000;
export const ENEMY_FRONT_DETAIL_ROWS = 24;

/**
 * Computes India's 342 front + 10,064 follower slots (10,406 unique @usernames)
 * plus 4,594 rear silhouette jawans (= 15,000 total Indian jawans), verifying strict >= 2.15m spacing.
 */
export function computeDay4ArmyPlan(
  npcs: readonly NpcEntry[],
  followers: readonly string[]
): Day4ArmyPlan {
  const frontPlan = computeFrontCrowdLayout(npcs);
  const frontCount = frontPlan.totalCount;

  const frontSet = new Set(npcs.map((n) => n.username));
  const bgUsernames: string[] = [];
  for (const u of followers) {
    if (!frontSet.has(u)) {
      bgUsernames.push(u);
      if (frontCount + bgUsernames.length >= followers.length) break;
    }
  }
  const backgroundCount = bgUsernames.length;
  const silhouetteCount = Math.max(0, TARGET_INDIA_FORCE - (frontCount + backgroundCount));
  const totalRearCount = backgroundCount + silhouetteCount;

  const bgCols = 112;
  const bgRows = Math.ceil(totalRearCount / bgCols);
  const bgMinZ = frontPlan.maxZ + SPACING_Z;
  const bgMaxZ = bgRows > 0 ? bgMinZ + (bgRows - 1) * SPACING_Z : frontPlan.maxZ;
  const bgSpanX = (bgCols - 1) * SPACING_X;
  const bgMinX = -bgSpanX * 0.5 - SPACING_X * 0.25;
  const bgMaxX = bgSpanX * 0.5 + SPACING_X * 0.25;

  const bgSlots: BgArmySlot[] = new Array(backgroundCount);
  const silSlots: SilhouetteSlot[] = new Array(silhouetteCount);
  const allRearSlots: Array<{ row: number; col: number; x: number; z: number }> = new Array(totalRearCount);

  for (let i = 0; i < totalRearCount; i++) {
    const row = Math.floor(i / bgCols);
    const col = i % bgCols;
    const globalRow = frontPlan.rows + row;
    const rowItems = row === bgRows - 1 ? totalRearCount - row * bgCols : bgCols;
    const rowSpan = (rowItems - 1) * SPACING_X;
    const stagger = globalRow % 2 === 1 ? SPACING_X * 0.5 : 0;
    const x = -rowSpan * 0.5 + col * SPACING_X + stagger - (globalRow % 2 === 1 ? SPACING_X * 0.25 : 0);
    const z = bgMinZ + row * SPACING_Z;
    const y = getDay4GroundHeight(x, z);

    allRearSlots[i] = { row: globalRow, col, x, z };

    if (i < backgroundCount) {
      const variantKey: 0 | 1 | 2 = i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0;
      const nameplateYOffset = 2.12 + (globalRow % 2) * 0.36 + (col % 2) * 0.1;
      bgSlots[i] = {
        index: frontCount + i,
        username: bgUsernames[i],
        row: globalRow,
        col,
        x,
        y,
        z,
        scale: 0.96 + seeded(i, 41) * 0.06,
        nameplateYOffset,
        variantKey,
        phase: (i * 0.73) % (Math.PI * 2),
      };
    } else {
      const si = i - backgroundCount;
      silSlots[si] = {
        index: frontCount + i,
        row: globalRow,
        col,
        x,
        y,
        z,
        scale: 0.96 + seeded(i, 53) * 0.06,
      };
    }
  }

  let allMinDistance = frontPlan.minDistance;
  if (allRearSlots.length > 0) {
    const lastFrontRow = frontPlan.slots.filter((s) => s.row === frontPlan.rows - 1);
    const firstBgRow = allRearSlots.slice(0, Math.min(bgCols, allRearSlots.length));
    for (const a of lastFrontRow) {
      for (const b of firstBgRow) {
        if (Math.abs(a.x - b.x) > 4.0) continue;
        const d = Math.hypot(a.x - b.x, a.z - b.z);
        if (d < allMinDistance) allMinDistance = d;
      }
    }
    for (let i = 0; i < allRearSlots.length; i++) {
      const a = allRearSlots[i];
      if (i + 1 < allRearSlots.length && allRearSlots[i + 1].row === a.row) {
        const d = Math.hypot(a.x - allRearSlots[i + 1].x, a.z - allRearSlots[i + 1].z);
        if (d < allMinDistance) allMinDistance = d;
      }
      const nextRowBase = (a.row - frontPlan.rows + 1) * bgCols;
      if (nextRowBase < allRearSlots.length) {
        for (let dc = -2; dc <= 2; dc++) {
          const nbIdx = nextRowBase + a.col + dc;
          if (nbIdx >= nextRowBase && nbIdx < allRearSlots.length && allRearSlots[nbIdx].row === a.row + 1) {
            const b = allRearSlots[nbIdx];
            const d = Math.hypot(a.x - b.x, a.z - b.z);
            if (d < allMinDistance) allMinDistance = d;
          }
        }
      }
    }
  }

  const fullWidth = Math.max(frontPlan.layoutWidth, bgMaxX - bgMinX + CHARACTER_RADIUS * 2);
  const fullDepth = bgMaxZ - frontPlan.minZ + CHARACTER_RADIUS * 2;

  const campGroundWidth = 960;
  const campGroundDepth = 1280;
  const campCenterZ = -110;
  const skyRadius = 1500;
  const fogNear = 150;
  const fogFar = 920;

  return {
    ...frontPlan,
    minX: Math.min(frontPlan.minX, bgMinX),
    maxX: Math.max(frontPlan.maxX, bgMaxX),
    maxZ: bgMaxZ,
    layoutWidth: fullWidth,
    layoutDepth: fullDepth,
    campGroundWidth,
    campGroundDepth,
    campCenterZ,
    skyRadius,
    fogNear,
    fogFar,
    frontCount,
    backgroundCount,
    silhouetteCount,
    totalArmyCount: frontCount + backgroundCount,
    totalIndiaForce: frontCount + backgroundCount + silhouetteCount,
    bgRows,
    bgCols,
    bgMinZ,
    bgMaxZ,
    bgMinX,
    bgMaxX,
    bgSlots,
    silSlots,
    allMinDistance,
  };
}

/**
 * Computes >= 20,000 individual enemy infantry slots (front 24 rows detailed, rear rows lightweight silhouettes)
 * with strict >= 2.15m spacing and >= 3.4m artillery clearance, plus 1,100 deep battalion silhouette ranks
 * creating the visual scale of 1,00,000+ enemy soldiers across the open plain.
 */
export function computeDay4EnemyArmyPlan(
  heavyUnits: ReadonlyArray<EnemyHeavyUnitSpec> = ENEMY_HEAVY_GRID
): Day4EnemyPlan {
  const ENEMY_COLS = 144;
  const ENEMY_ROWS = 148;
  const EX = 2.22;
  const EZ = 2.55;
  const Z_START = -28.0; // Strictly closest to camera/frontline, in front of all tanks, missiles & flags (z <= -64)
  const USA_START_ROW = 68;
  const ARTILLERY_CLEARANCE = 3.4;

  const spanX = (ENEMY_COLS - 1) * EX;
  const slots: EnemySoldierSlot[] = [];
  let pakistanCount = 0;
  let chinaCount = 0;
  let usaCount = 0;
  let frontDetailedCount = 0;
  let farSilhouetteCount = 0;

  const rowBuckets: EnemySoldierSlot[][] = Array.from({ length: ENEMY_ROWS }, () => []);
  let minArtilleryClearance = Infinity;

  for (let r = 0; r < ENEMY_ROWS; r++) {
    const z = Z_START - r * EZ;
    const stagger = r % 2 === 1 ? EX * 0.5 : 0;
    const lodTier: "front" | "far" = r < ENEMY_FRONT_DETAIL_ROWS ? "front" : "far";

    for (let c = 0; c < ENEMY_COLS; c++) {
      const idx = r * ENEMY_COLS + c;
      const x = -spanX * 0.5 + c * EX + stagger - (r % 2 === 1 ? EX * 0.25 : 0);

      let blocked = false;
      let nearestArt = Infinity;
      for (let h = 0; h < heavyUnits.length; h++) {
        const hu = heavyUnits[h];
        const dx = x - hu.x;
        const dz = z - hu.z;
        if (Math.abs(dx) > 4.0 || Math.abs(dz) > 4.0) continue;
        const d = Math.hypot(dx, dz);
        if (d < ARTILLERY_CLEARANCE) {
          blocked = true;
          break;
        }
        if (d < nearestArt) nearestArt = d;
      }
      if (blocked) continue;
      if (nearestArt < minArtilleryClearance) minArtilleryClearance = nearestArt;

      const faction: "pakistan" | "china" | "usa" =
        r >= USA_START_ROW ? "usa" : x < 0 ? "pakistan" : "china";

      if (faction === "pakistan") pakistanCount++;
      else if (faction === "china") chinaCount++;
      else usaCount++;

      if (lodTier === "front") frontDetailedCount++;
      else farSilhouetteCount++;

      const variantKey: 0 | 1 | 2 = (r + c) % 5 === 0 ? 1 : (r + c) % 3 === 0 ? 2 : 0;

      const slot: EnemySoldierSlot = {
        index: slots.length,
        faction,
        lodTier,
        variantKey,
        row: r,
        col: c,
        x,
        y: getDay4GroundHeight(x, z),
        z,
        scale: 0.96 + seeded(idx, 17) * 0.06,
      };
      slots.push(slot);
      rowBuckets[r].push(slot);
    }
  }

  let minEnemyDistance = Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;

  for (let r = 0; r < ENEMY_ROWS; r++) {
    const curRow = rowBuckets[r];
    for (let i = 0; i < curRow.length; i++) {
      const a = curRow[i];
      if (a.x < minX) minX = a.x;
      if (a.x > maxX) maxX = a.x;
      if (a.z < minZ) minZ = a.z;
      if (a.z > maxZ) maxZ = a.z;

      if (i + 1 < curRow.length) {
        const d = Math.hypot(a.x - curRow[i + 1].x, a.z - curRow[i + 1].z);
        if (d < minEnemyDistance) minEnemyDistance = d;
      }
      if (r + 1 < ENEMY_ROWS) {
        const nextRow = rowBuckets[r + 1];
        for (let j = 0; j < nextRow.length; j++) {
          const b = nextRow[j];
          if (Math.abs(a.x - b.x) > 3.5) continue;
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d < minEnemyDistance) minEnemyDistance = d;
        }
      }
    }
  }

  // Deep Horizon 1,00,000+ Enemy Battalion Rank Silhouettes (strictly behind z <= -285 & in front of mountains z=-470)
  const horizonRanks: EnemyHorizonRankSlot[] = [];
  const RANK_ROWS = 28;
  const RANK_COLS = 40; // 1,120 wide battalion strips x 75 silhouettes each = 84,000 deep silhouettes
  for (let rr = 0; rr < RANK_ROWS; rr++) {
    const z = -286 - rr * 5.2;
    const xStagger = rr % 2 === 1 ? 5.2 : 0;
    for (let rc = 0; rc < RANK_COLS; rc++) {
      const x = -225 + rc * 11.4 + xStagger;
      const y = getDay4GroundHeight(x, z);
      horizonRanks.push({
        x,
        y,
        z,
        scaleX: 11.2,
        scaleY: 2.05,
        soldiersRepresented: 75,
      });
    }
  }
  const horizonIllusionCount = horizonRanks.reduce((acc, r) => acc + r.soldiersRepresented, 0);

  return {
    slots,
    horizonRanks,
    totalEnemyInfantry: slots.length,
    frontDetailedCount,
    farSilhouetteCount,
    horizonIllusionCount,
    totalEnemyIllusion: slots.length + horizonIllusionCount,
    pakistanCount,
    chinaCount,
    usaCount,
    minEnemyDistance,
    minArtilleryClearance,
    minZ,
    maxZ,
    minX,
    maxX,
  };
}

/** Creates a lightweight blurred silhouette texture for distant LOD jawans / enemy soldiers. */
export function makeSoftSoldierSilhouetteTexture(
  bodyColor: string,
  accentColor: string
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 96;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 64, 96);

  ctx.filter = "blur(1.2px)";
  ctx.fillStyle = bodyColor;
  // Helmet + head
  ctx.beginPath();
  ctx.arc(32, 18, 8.5, 0, Math.PI * 2);
  ctx.fill();
  // Torso
  ctx.beginPath();
  ctx.roundRect(21, 27, 22, 30, 5);
  ctx.fill();
  // Legs
  ctx.fillRect(22, 56, 8, 32);
  ctx.fillRect(34, 56, 8, 32);
  // Diagonal rifle silhouette
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, 48);
  ctx.lineTo(48, 20);
  ctx.stroke();
  ctx.filter = "none";

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/** Creates a wide multi-soldier blurred horizon battalion texture (75 silhouettes per strip). */
export function makeHorizonBattalionTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const ctx = c.getContext("2d")!;
  ctx.clearRect(0, 0, 512, 64);

  ctx.filter = "blur(0.9px)";
  const count = 42;
  for (let i = 0; i < count; i++) {
    const x = 6 + (i / count) * 500 + (seeded(i, 91) - 0.5) * 3;
    const hScale = 0.85 + seeded(i, 93) * 0.28;
    const topY = 64 - 50 * hScale;
    ctx.fillStyle = i % 3 === 0 ? "#111827" : "#1B2432";
    ctx.beginPath();
    ctx.arc(x, topY + 6, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x - 4.2, topY + 10, 8.4, 24 * hScale);
    ctx.fillRect(x - 3.6, topY + 32 * hScale, 2.8, 22 * hScale);
    ctx.fillRect(x + 0.8, topY + 32 * hScale, 2.8, 22 * hScale);
  }
  ctx.filter = "none";

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Optimized 10,064-follower + 4,594-silhouette Indian rear army (= 15,000 total with 342 front NPCs).
 * Uses 5 packed 2048x2048 nameplate atlases (4x fewer draw calls) and pre-softened silhouette LOD.
 */
export function createBackgroundArmy10k(plan: Day4ArmyPlan): BackgroundArmyHandle {
  const group = new THREE.Group();
  group.name = "InstancedIndianArmy15k";

  const slots = plan.bgSlots;
  const silSlots = plan.silSlots;
  const count = slots.length;
  const silCount = silSlots.length;
  if (count <= 0 && silCount <= 0) {
    return {
      group,
      totalBgCount: 0,
      totalSilCount: 0,
      atlasCount: 0,
      update: () => {},
      dispose: () => {},
    };
  }

  const buckets: number[][] = [[], [], []];
  for (let i = 0; i < count; i++) {
    buckets[slots[i].variantKey].push(i);
  }

  const variantConfigs: Array<{ loadout: SoldierLoadout; pose: "ready" | "salute"; brow: SoldierBrowMood }> = [
    { loadout: "rifle", pose: "ready", brow: "proud" },
    { loadout: "flag", pose: "ready", brow: "proud" },
    { loadout: "shield_grenade", pose: "ready", brow: "angry" },
    { loadout: "none", pose: "salute", brow: "proud" },
  ];

  const geo = new THREE.PlaneGeometry(1.6, 2.0);
  geo.translate(0, 1.0, 0);

  const textures: THREE.CanvasTexture[] = [];
  const materials: THREE.MeshBasicMaterial[] = [];

  const maxZAll = Math.max(plan.bgMaxZ, silSlots.length > 0 ? silSlots[silSlots.length - 1].z : plan.bgMaxZ);
  const bgBoundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 2, (plan.bgMinZ + maxZAll) * 0.5),
    Math.hypot(Math.max(Math.abs(plan.bgMinX), Math.abs(plan.bgMaxX)), (maxZAll - plan.bgMinZ) * 0.5) + 8
  );

  for (const cfg of variantConfigs) {
    const c = document.createElement("canvas");
    c.width = 192;
    c.height = 240;
    const ctx = c.getContext("2d")!;
    renderSoldier2D(ctx, {
      faction: "india",
      loadout: cfg.loadout,
      pose: cfg.pose,
      brow: cfg.brow,
      mouth: "closed",
      blink: 0,
      windPhase: 0.9,
      canvas2D: { x: 96, y: 220, scale: 0.42 },
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    textures.push(tex);
    materials.push(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.1,
        side: THREE.DoubleSide,
      })
    );
  }

  const readyMeshes: Array<{ mesh: THREE.InstancedMesh; indices: number[] }> = [];
  for (let v = 0; v < 3; v++) {
    const indices = buckets[v];
    const im = new THREE.InstancedMesh(geo, materials[v], Math.max(1, indices.length));
    im.count = indices.length;
    im.castShadow = false;
    im.receiveShadow = false;
    im.frustumCulled = true;
    im.boundingSphere = bgBoundingSphere.clone();
    group.add(im);
    readyMeshes.push({ mesh: im, indices });
  }

  const saluteMesh = new THREE.InstancedMesh(geo, materials[3], Math.max(1, count));
  saluteMesh.count = count;
  saluteMesh.castShadow = false;
  saluteMesh.receiveShadow = false;
  saluteMesh.frustumCulled = true;
  saluteMesh.boundingSphere = bgBoundingSphere.clone();
  saluteMesh.visible = false;
  group.add(saluteMesh);

  // Rear 4,594 lightweight blurred silhouette jawans (single draw call blending into deep storm fog)
  const indiaSilTex = makeSoftSoldierSilhouetteTexture("#1E293B", "#0F172A");
  const indiaSilMat = new THREE.MeshBasicMaterial({
    map: indiaSilTex,
    transparent: true,
    alphaTest: 0.12,
    side: THREE.DoubleSide,
  });
  const silMesh = new THREE.InstancedMesh(geo, indiaSilMat, Math.max(1, silCount));
  silMesh.count = silCount;
  silMesh.castShadow = false;
  silMesh.receiveShadow = false;
  silMesh.frustumCulled = true;
  silMesh.boundingSphere = bgBoundingSphere.clone();
  silMesh.visible = silCount > 0;
  group.add(silMesh);

  // Dense 2048x2048 nameplate atlases (16x128 = 2,048 badges/atlas -> only 5 atlases total)
  const ATLAS_COLS = 16;
  const ATLAS_ROWS = 128;
  const CELL_W = 128;
  const CELL_H = 16;
  const PER_ATLAS = ATLAS_COLS * ATLAS_ROWS;
  const ATLAS_W = 2048;
  const ATLAS_H = 2048;
  const numAtlases = Math.ceil(count / PER_ATLAS);

  const labelGeoBase = new THREE.PlaneGeometry(1.76, 0.3);
  const atlasGeos: THREE.BufferGeometry[] = [];
  const atlasTextures: THREE.CanvasTexture[] = [];
  const atlasMaterials: THREE.MeshBasicMaterial[] = [];
  const atlasMeshes: Array<{ mesh: THREE.InstancedMesh; startIdx: number; count: number }> = [];

  for (let a = 0; a < numAtlases; a++) {
    const startIdx = a * PER_ATLAS;
    const batchCount = Math.min(PER_ATLAS, count - startIdx);

    const canvas = document.createElement("canvas");
    canvas.width = ATLAS_W;
    canvas.height = ATLAS_H;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);

    const uvRects = new Float32Array(batchCount * 4);

    for (let k = 0; k < batchCount; k++) {
      const slot = slots[startIdx + k];
      const col = k % ATLAS_COLS;
      const row = Math.floor(k / ATLAS_COLS);
      const px = col * CELL_W;
      const py = row * CELL_H;

      ctx.fillStyle = "#FFFDF5";
      ctx.fillRect(px + 1, py + 1, CELL_W - 2, CELL_H - 2);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px + 1.5, py + 1.5, CELL_W - 3, CELL_H - 3);

      ctx.fillStyle = "#FF9933";
      ctx.fillRect(px + 3, py + 3, 3, 5);
      ctx.fillStyle = "#138808";
      ctx.fillRect(px + 3, py + 8, 3, 5);

      ctx.fillStyle = "#111111";
      ctx.font = "900 10px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`@${slot.username}`.slice(0, 18), px + CELL_W * 0.5 + 3, py + CELL_H * 0.53, CELL_W - 12);

      uvRects[k * 4 + 0] = px / ATLAS_W;
      uvRects[k * 4 + 1] = 1 - (py + CELL_H) / ATLAS_H;
      uvRects[k * 4 + 2] = CELL_W / ATLAS_W;
      uvRects[k * 4 + 3] = CELL_H / ATLAS_H;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.generateMipmaps = false;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    atlasTextures.push(tex);

    const bGeo = labelGeoBase.clone();
    bGeo.setAttribute("aUvRect", new THREE.InstancedBufferAttribute(uvRects, 4));
    atlasGeos.push(bGeo);

    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
    });
    mat.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 aUvRect;")
        .replace(
          "#include <uv_vertex>",
          "#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = aUvRect.xy + vMapUv * aUvRect.zw;\n#endif"
        );
    };
    mat.customProgramCacheKey = () => "day4-bg-nameplate-atlas-v2";
    atlasMaterials.push(mat);

    const im = new THREE.InstancedMesh(bGeo, mat, batchCount);
    im.count = batchCount;
    im.castShadow = false;
    im.receiveShadow = false;
    im.frustumCulled = true;
    im.boundingSphere = bgBoundingSphere.clone();
    group.add(im);
    atlasMeshes.push({ mesh: im, startIdx, count: batchCount });
  }

  let lastCamX = Number.NaN;
  let lastCamZ = Number.NaN;
  let lastSaluting = false;

  const writeBillboardMatrix = (
    arr: Float32Array,
    offset: number,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    camX: number,
    camZ: number
  ) => {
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
  };

  const update = (
    camera: THREE.PerspectiveCamera,
    isSaluting: boolean,
    _frame: number,
    showNameplates = true
  ) => {
    for (const am of atlasMeshes) {
      am.mesh.visible = showNameplates;
    }

    const camX = camera.position.x;
    const camZ = camera.position.z;

    if (
      lastSaluting === isSaluting &&
      Math.abs(camX - lastCamX) < 0.45 &&
      Math.abs(camZ - lastCamZ) < 0.45
    ) {
      return;
    }
    lastCamX = camX;
    lastCamZ = camZ;
    lastSaluting = isSaluting;

    for (const rb of readyMeshes) rb.mesh.visible = !isSaluting;
    saluteMesh.visible = isSaluting;

    if (isSaluting) {
      const arr = saluteMesh.instanceMatrix.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const s = slots[i];
        writeBillboardMatrix(arr, i * 16, s.x, s.y, s.z, s.scale, s.scale, camX, camZ);
      }
      saluteMesh.instanceMatrix.needsUpdate = true;
    } else {
      for (const rb of readyMeshes) {
        const arr = rb.mesh.instanceMatrix.array as Float32Array;
        const idxList = rb.indices;
        for (let k = 0; k < idxList.length; k++) {
          const s = slots[idxList[k]];
          writeBillboardMatrix(arr, k * 16, s.x, s.y, s.z, s.scale, s.scale, camX, camZ);
        }
        rb.mesh.instanceMatrix.needsUpdate = true;
      }
    }

    if (silCount > 0) {
      const sArr = silMesh.instanceMatrix.array as Float32Array;
      for (let i = 0; i < silCount; i++) {
        const s = silSlots[i];
        writeBillboardMatrix(sArr, i * 16, s.x, s.y, s.z, s.scale, s.scale, camX, camZ);
      }
      silMesh.instanceMatrix.needsUpdate = true;
    }

    if (showNameplates) {
      for (const am of atlasMeshes) {
        const arr = am.mesh.instanceMatrix.array as Float32Array;
        for (let k = 0; k < am.count; k++) {
          const s = slots[am.startIdx + k];
          writeBillboardMatrix(arr, k * 16, s.x, s.y + s.nameplateYOffset, s.z, 1, 1, camX, camZ);
        }
        am.mesh.instanceMatrix.needsUpdate = true;
      }
    }
  };

  const dispose = () => {
    geo.dispose();
    labelGeoBase.dispose();
    indiaSilTex.dispose();
    indiaSilMat.dispose();
    for (const t of textures) t.dispose();
    for (const m of materials) m.dispose();
    for (const g of atlasGeos) g.dispose();
    for (const t of atlasTextures) t.dispose();
    for (const m of atlasMaterials) m.dispose();
  };

  return {
    group,
    totalBgCount: count,
    totalSilCount: silCount,
    atlasCount: numAtlases,
    update,
    dispose,
  };
}
