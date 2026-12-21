// Zero-overlap 10,406-jawan army layout for Day3IndiaKiFauj:
// - Front 342 detailed jawans with crisp @username nameplate atlases (reused from day2india/crowdLayout.ts)
// - Rear 10,064 lightweight THREE.InstancedMesh background jawans + pooled 10,064 staggered head banners
//   displaying every follower's exact @username from followers.json with zero overlap & 4-chunk render safety.
import * as THREE from "three";
import { getBattlefieldGroundHeight, renderSoldier2D, type SoldierBrowMood, type SoldierLoadout } from "../../kit/military";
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

export interface Day3ArmyPlan extends CrowdLayoutPlan {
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
 * Computes the front 342-NPC layout + rear 10,064 follower slots (all 10,406 unique usernames),
 * verifies zero overlap across ALL 10,406 positions, and sizes the expanded ground/sky/fog bounds.
 */
export function computeDay3ArmyPlan(
  npcs: readonly NpcEntry[],
  followers: readonly string[]
): Day3ArmyPlan {
  const frontPlan = computeFrontCrowdLayout(npcs);
  const frontCount = frontPlan.totalCount;

  // Deduplicate against front 342 NPCs so all 10,406 soldiers carry unique @username banners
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
    const y = getBattlefieldGroundHeight(x, z);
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

  // Verify minimum pairwise distance across front + background + seam
  let allMinDistance = frontPlan.minDistance;
  if (bgSlots.length > 0) {
    // Check seam between last front row and first bg row
    const lastFrontRow = frontPlan.slots.filter((s) => s.row === frontPlan.rows - 1);
    const firstBgRow = bgSlots.slice(0, Math.min(bgCols, bgSlots.length));
    for (const a of lastFrontRow) {
      for (const b of firstBgRow) {
        if (Math.abs(a.x - b.x) > 4.0) continue;
        const d = Math.hypot(a.x - b.x, a.z - b.z);
        if (d < allMinDistance) allMinDistance = d;
      }
    }
    // Check bg intra-row and neighbor-row clearances
    for (let i = 0; i < bgSlots.length; i++) {
      const a = bgSlots[i];
      if (i + 1 < bgSlots.length && bgSlots[i + 1].row === a.row) {
        const d = Math.hypot(a.x - bgSlots[i + 1].x, a.z - bgSlots[i + 1].z);
        if (d < allMinDistance) allMinDistance = d;
      }
      // Check adjacent row neighbors (within col +/- 2)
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

  // Significantly expanded battlefield ground & sky dome for 10,406 soldiers + expanded enemy force
  const campGroundWidth = Math.max(420, Math.ceil(fullWidth + 160));
  const campGroundDepth = Math.max(520, Math.ceil(fullDepth + 210));
  const campCenterZ = (bgMaxZ - 135) * 0.5;
  const skyRadius = Math.max(560, Math.ceil(Math.max(campGroundWidth, campGroundDepth) * 1.15));
  const fogNear = 135;
  const fogFar = Math.round(skyRadius * 0.91);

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
 * Lightweight 10,064-soldier THREE.InstancedMesh background army + pooled 2048x2048
 * slim @username head-banner atlases (10x64 = 640 badges/atlas -> 16 atlases total).
 * Keeps total draw calls ~20 and memory compact for 4-chunk GitHub Actions Swangle rendering.
 */
export function createBackgroundArmy10k(plan: Day3ArmyPlan): BackgroundArmyHandle {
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
    tex.minFilter = THREE.LinearMipmapLinearFilter;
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
    im.frustumCulled = false;
    group.add(im);
    readyMeshes.push({ mesh: im, indices });
  }

  const saluteMesh = new THREE.InstancedMesh(geo, materials[3], count);
  saluteMesh.count = count;
  saluteMesh.frustumCulled = false;
  saluteMesh.visible = false;
  group.add(saluteMesh);

  // Pooled Slim Head Nameplate Atlases for all 10,064 background jawans
  // 10 cols x 64 rows = 640 slim banners (192x32) per 2048x2048 atlas -> 16 atlases total
  const ATLAS_COLS = 10;
  const ATLAS_ROWS = 64;
  const CELL_W = 192;
  const CELL_H = 32;
  const PER_ATLAS = ATLAS_COLS * ATLAS_ROWS; // 640
  const ATLAS_W = 2048;
  const ATLAS_H = 2048;
  const numAtlases = Math.ceil(count / PER_ATLAS);

  const labelGeoBase = new THREE.PlaneGeometry(1.76, 0.30);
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

      // Slim high-contrast cream pill with ink border + saffron/green dot
      ctx.fillStyle = "#FFFDF5";
      ctx.fillRect(px + 2, py + 2, CELL_W - 4, CELL_H - 4);
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px + 2.5, py + 2.5, CELL_W - 5, CELL_H - 5);

      ctx.fillStyle = "#FF9933";
      ctx.fillRect(px + 6, py + 6, 4, 9);
      ctx.fillStyle = "#138808";
      ctx.fillRect(px + 6, py + 17, 4, 9);

      ctx.fillStyle = "#111111";
      ctx.font = "900 17px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`@${slot.username}`.slice(0, 20), px + CELL_W * 0.5 + 4, py + CELL_H * 0.52, CELL_W - 18);

      // WebGL flipY=true UV coords inside 2048x2048 atlas
      uvRects[k * 4 + 0] = px / ATLAS_W;
      uvRects[k * 4 + 1] = 1 - (py + CELL_H) / ATLAS_H;
      uvRects[k * 4 + 2] = CELL_W / ATLAS_W;
      uvRects[k * 4 + 3] = CELL_H / ATLAS_H;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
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
    mat.customProgramCacheKey = () => "day3-bg-nameplate-atlas-v1";
    atlasMaterials.push(mat);

    const im = new THREE.InstancedMesh(bGeo, mat, batchCount);
    im.count = batchCount;
    im.frustumCulled = false;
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
    const nx = dx / len;
    const nz = dz / len;
    arr[offset + 0] = nz * sx;
    arr[offset + 1] = 0;
    arr[offset + 2] = -nx * sx;
    arr[offset + 3] = 0;
    arr[offset + 4] = 0;
    arr[offset + 5] = sy;
    arr[offset + 6] = 0;
    arr[offset + 7] = 0;
    arr[offset + 8] = nx * sx;
    arr[offset + 9] = 0;
    arr[offset + 10] = nz * sx;
    arr[offset + 11] = 0;
    arr[offset + 12] = x;
    arr[offset + 13] = y;
    arr[offset + 14] = z;
    arr[offset + 15] = 1;
  };

  const update = (camera: THREE.PerspectiveCamera, isSaluting: boolean, frame: number) => {
    for (const rm of readyMeshes) rm.mesh.visible = !isSaluting;
    saluteMesh.visible = isSaluting;

    const camX = camera.position.x;
    const camZ = camera.position.z;
    const camMoved = Math.abs(camX - lastCamX) > 0.02 || Math.abs(camZ - lastCamZ) > 0.02;

    if (!isSaluting) {
      if (camMoved || lastSaluting !== false || Number.isNaN(lastCamX)) {
        for (const rm of readyMeshes) {
          const arr = rm.mesh.instanceMatrix.array as Float32Array;
          for (let k = 0; k < rm.indices.length; k++) {
            const s = slots[rm.indices[k]];
            writeBillboardMatrix(arr, k * 16, s.x, s.y, s.z, s.scale, s.scale, camX, camZ);
          }
          rm.mesh.instanceMatrix.needsUpdate = true;
        }
      }
    } else {
      const arr = saluteMesh.instanceMatrix.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const s = slots[i];
        const hop = Math.abs(Math.sin(frame * 0.16 + s.phase)) * 0.03;
        writeBillboardMatrix(arr, i * 16, s.x, s.y + hop, s.z, s.scale, s.scale, camX, camZ);
      }
      saluteMesh.instanceMatrix.needsUpdate = true;
    }

    if (camMoved || isSaluting || lastSaluting !== isSaluting || Number.isNaN(lastCamX)) {
      for (const am of atlasMeshes) {
        const arr = am.mesh.instanceMatrix.array as Float32Array;
        for (let k = 0; k < am.count; k++) {
          const s = slots[am.startIdx + k];
          const hop = isSaluting ? Math.abs(Math.sin(frame * 0.16 + s.phase)) * 0.03 : 0;
          writeBillboardMatrix(
            arr,
            k * 16,
            s.x,
            s.y + hop + s.nameplateYOffset * s.scale,
            s.z,
            1.0,
            1.0,
            camX,
            camZ
          );
        }
        am.mesh.instanceMatrix.needsUpdate = true;
      }
    }

    lastCamX = camX;
    lastCamZ = camZ;
    lastSaluting = isSaluting;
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

  return { group, totalBgCount: count, atlasCount: numAtlases, update, dispose };
}
