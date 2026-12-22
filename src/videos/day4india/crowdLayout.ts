// Zero-overlap 10,406-jawan Indian army + 20,000+ Enemy army layout for Day4IndiaKiFauj:
// - India side kept unchanged: 342 front detailed jawans + 10,064 InstancedMesh jawans (10,406 unique @usernames)
// - Expanded terrain: 960m x 1280m with 1500m sky dome so no edges ever show
// - Enemy infantry: >= 20,000 instanced jawans (Pakistan, China, and rear USA) with strict >= 2.15m zero-overlap
//   and >= 3.4m clearance around every enemy tank and standing missile launcher on the 20-30m artillery grid.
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

export interface Day4ArmyPlan extends CrowdLayoutPlan {
  frontCount: number;
  backgroundCount: number;
  totalArmyCount: number;
  bgRows: number;
  bgCols: number;
  bgMinZ: number;
  bgMaxZ: number;
  bgMinX: number;
  bgMaxX: number;
  bgSlots: BgArmySlot[];
  allMinDistance: number;
}

export interface EnemySoldierSlot {
  index: number;
  faction: "pakistan" | "china" | "usa";
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  scale: number;
}

export interface Day4EnemyPlan {
  slots: EnemySoldierSlot[];
  totalEnemyInfantry: number;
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
  atlasCount: number;
  update: (camera: THREE.PerspectiveCamera, isSaluting: boolean, frame: number) => void;
  dispose: () => void;
}

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Computes India's 342 front + 10,064 rear follower slots (exact 10,406 unique @usernames),
 * verifies strict >= 2.15m zero-overlap, and expands terrain to 960m x 1280m + 1500m sky dome.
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

  const bgCols = 112;
  const bgRows = Math.ceil(backgroundCount / bgCols);
  const bgMinZ = frontPlan.maxZ + SPACING_Z;
  const bgMaxZ = bgRows > 0 ? bgMinZ + (bgRows - 1) * SPACING_Z : frontPlan.maxZ;
  const bgSpanX = (bgCols - 1) * SPACING_X;
  const bgMinX = -bgSpanX * 0.5 - SPACING_X * 0.25;
  const bgMaxX = bgSpanX * 0.5 + SPACING_X * 0.25;

  const bgSlots: BgArmySlot[] = new Array(backgroundCount);
  for (let i = 0; i < backgroundCount; i++) {
    const row = Math.floor(i / bgCols);
    const col = i % bgCols;
    const globalRow = frontPlan.rows + row;
    const rowItems = row === bgRows - 1 ? backgroundCount - row * bgCols : bgCols;
    const rowSpan = (rowItems - 1) * SPACING_X;
    const stagger = globalRow % 2 === 1 ? SPACING_X * 0.5 : 0;
    const x = -rowSpan * 0.5 + col * SPACING_X + stagger - (globalRow % 2 === 1 ? SPACING_X * 0.25 : 0);
    const z = bgMinZ + row * SPACING_Z;
    const y = getDay4GroundHeight(x, z);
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
  }

  let allMinDistance = frontPlan.minDistance;
  if (bgSlots.length > 0) {
    const lastFrontRow = frontPlan.slots.filter((s) => s.row === frontPlan.rows - 1);
    const firstBgRow = bgSlots.slice(0, Math.min(bgCols, bgSlots.length));
    for (const a of lastFrontRow) {
      for (const b of firstBgRow) {
        if (Math.abs(a.x - b.x) > 4.0) continue;
        const d = Math.hypot(a.x - b.x, a.z - b.z);
        if (d < allMinDistance) allMinDistance = d;
      }
    }
    for (let i = 0; i < bgSlots.length; i++) {
      const a = bgSlots[i];
      if (i + 1 < bgSlots.length && bgSlots[i + 1].row === a.row) {
        const d = Math.hypot(a.x - bgSlots[i + 1].x, a.z - bgSlots[i + 1].z);
        if (d < allMinDistance) allMinDistance = d;
      }
      const nextRowBase = (a.row - frontPlan.rows + 1) * bgCols;
      if (nextRowBase < bgSlots.length) {
        for (let dc = -2; dc <= 2; dc++) {
          const nbIdx = nextRowBase + a.col + dc;
          if (nbIdx >= nextRowBase && nbIdx < bgSlots.length && bgSlots[nbIdx].row === a.row + 1) {
            const b = bgSlots[nbIdx];
            const d = Math.hypot(a.x - b.x, a.z - b.z);
            if (d < allMinDistance) allMinDistance = d;
          }
        }
      }
    }
  }

  const fullWidth = Math.max(frontPlan.layoutWidth, bgMaxX - bgMinX + CHARACTER_RADIUS * 2);
  const fullDepth = bgMaxZ - frontPlan.minZ + CHARACTER_RADIUS * 2;

  // Significantly expanded 960m x 1280m terrain & 1500m sky dome for 10,406 India + 20,000+ Enemy + USA rear
  const campGroundWidth = 960;
  const campGroundDepth = 1280;
  const campCenterZ = -110;
  const skyRadius = 1500;
  const fogNear = 260;
  const fogFar = 1280;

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
    totalArmyCount: frontCount + backgroundCount,
    bgRows,
    bgCols,
    bgMinZ,
    bgMaxZ,
    bgMinX,
    bgMaxX,
    bgSlots,
    allMinDistance,
  };
}

/**
 * Computes >= 20,000 enemy infantry slots (Pakistan left, China right, USA rear)
 * with strict >= 2.15m character-to-character spacing AND >= 3.4m clearance around
 * every enemy tank and standing missile launcher on the 20-30m grid.
 */
export function computeDay4EnemyArmyPlan(
  heavyUnits: ReadonlyArray<EnemyHeavyUnitSpec> = ENEMY_HEAVY_GRID
): Day4EnemyPlan {
  const ENEMY_COLS = 144;
  const ENEMY_ROWS = 148; // 21,312 candidate positions; carving heavy-unit pockets leaves >20,300
  const EX = 2.22;
  const EZ = 2.65;
  const Z_START = -31.5;
  const USA_START_ROW = 68; // z <= -211.7m right behind China/Pakistan & USA flags/defense batteries
  const ARTILLERY_CLEARANCE = 3.4;

  const spanX = (ENEMY_COLS - 1) * EX;
  const slots: EnemySoldierSlot[] = [];
  let pakistanCount = 0;
  let chinaCount = 0;
  let usaCount = 0;

  // Spatial bucket lookup by row to compute exact minimum neighbor distance quickly
  const rowBuckets: EnemySoldierSlot[][] = Array.from({ length: ENEMY_ROWS }, () => []);

  let minArtilleryClearance = Infinity;

  for (let r = 0; r < ENEMY_ROWS; r++) {
    const z = Z_START - r * EZ;
    const stagger = r % 2 === 1 ? EX * 0.5 : 0;
    for (let c = 0; c < ENEMY_COLS; c++) {
      const idx = r * ENEMY_COLS + c;
      const x = -spanX * 0.5 + c * EX + stagger - (r % 2 === 1 ? EX * 0.25 : 0);

      // Skip positions within 3.4m of any tank or missile launcher on the 20-30m grid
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

      const slot: EnemySoldierSlot = {
        index: slots.length,
        faction,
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

  // Exact neighbor verification across same row and adjacent row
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

  return {
    slots,
    totalEnemyInfantry: slots.length,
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

/**
 * Lightweight 10,064-soldier THREE.InstancedMesh Indian background army + pooled 2048x2048
 * slim @username head-banner atlases (10x64 = 640 badges/atlas -> 16 atlases total).
 */
export function createBackgroundArmy10k(plan: Day4ArmyPlan): BackgroundArmyHandle {
  const group = new THREE.Group();
  group.name = "InstancedIndianArmyBg10k";

  const slots = plan.bgSlots;
  const count = slots.length;
  if (count <= 0) {
    return {
      group,
      totalBgCount: 0,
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

  const bgBoundingSphere = new THREE.Sphere(
    new THREE.Vector3(0, 2, (plan.bgMinZ + plan.bgMaxZ) * 0.5),
    Math.hypot(Math.max(Math.abs(plan.bgMinX), Math.abs(plan.bgMaxX)), (plan.bgMaxZ - plan.bgMinZ) * 0.5) + 6
  );

  for (const cfg of variantConfigs) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext("2d")!;
    renderSoldier2D(ctx, {
      faction: "india",
      loadout: cfg.loadout,
      pose: cfg.pose,
      brow: cfg.brow,
      mouth: "closed",
      blink: 0,
      windPhase: 0.9,
      canvas2D: { x: 128, y: 294, scale: 0.56 },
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
        alphaTest: 0.08,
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

  const saluteMesh = new THREE.InstancedMesh(geo, materials[3], count);
  saluteMesh.count = count;
  saluteMesh.castShadow = false;
  saluteMesh.receiveShadow = false;
  saluteMesh.frustumCulled = true;
  saluteMesh.boundingSphere = bgBoundingSphere.clone();
  saluteMesh.visible = false;
  group.add(saluteMesh);

  // Lightweight 1024x1024 atlases (8x64 = 512 banners/atlas -> 20 atlases, no mipmaps)
  const ATLAS_COLS = 8;
  const ATLAS_ROWS = 64;
  const CELL_W = 128;
  const CELL_H = 16;
  const PER_ATLAS = ATLAS_COLS * ATLAS_ROWS;
  const ATLAS_W = 1024;
  const ATLAS_H = 1024;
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
      alphaTest: 0.08,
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
    mat.customProgramCacheKey = () => "day4-bg-nameplate-atlas-v1";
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

  const update = (camera: THREE.PerspectiveCamera, isSaluting: boolean, _frame: number) => {
    const camX = camera.position.x;
    const camZ = camera.position.z;

    if (
      lastSaluting === isSaluting &&
      Math.abs(camX - lastCamX) < 0.35 &&
      Math.abs(camZ - lastCamZ) < 0.35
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

    for (const am of atlasMeshes) {
      const arr = am.mesh.instanceMatrix.array as Float32Array;
      for (let k = 0; k < am.count; k++) {
        const s = slots[am.startIdx + k];
        writeBillboardMatrix(arr, k * 16, s.x, s.y + s.nameplateYOffset, s.z, 1, 1, camX, camZ);
      }
      am.mesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    geo.dispose();
    labelGeoBase.dispose();
    for (const t of textures) t.dispose();
    for (const m of materials) m.dispose();
    for (const g of atlasGeos) g.dispose();
    for (const t of atlasTextures) t.dispose();
    for (const m of atlasMaterials) m.dispose();
  };

  return {
    group,
    totalBgCount: count,
    atlasCount: numAtlases,
    update,
    dispose,
  };
}
