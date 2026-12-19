// Zero-overlap military parade crowd layout, dynamic camp bounds & lossless InstancedMesh builders
// for Day2IndiaKiFauj ("India Ki Fauj"). Keeps 100% full texture & geometry detail for every NPC.
import * as THREE from "three";
import {
  getBattlefieldGroundHeight,
  renderSoldier2D,
  type SoldierBrowMood,
  type SoldierLoadout,
} from "../../kit/military";

export interface NpcEntry {
  username: string;
  name: string;
}

export interface CrowdSlot {
  index: number;
  username: string;
  name: string;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  baseScale: number;
  nameplateYOffset: number;
  loadout: SoldierLoadout;
  brow: SoldierBrowMood;
  variantKey: number; // 0..2 for ready variants; salute uses separate instanced batch
}

export interface CrowdLayoutPlan {
  slots: CrowdSlot[];
  totalCount: number;
  rows: number;
  cols: number;
  characterRadius: number;
  spacingX: number;
  spacingZ: number;
  requiredClearance: number;
  minDistance: number;
  layoutWidth: number;
  layoutDepth: number;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  campGroundWidth: number;
  campGroundDepth: number;
  campCenterZ: number;
  skyRadius: number;
  fogNear: number;
  fogFar: number;
  shadowHalfExtent: number;
}

export const CHARACTER_RADIUS = 0.85; // Full bounding radius including rifle/flag/shield silhouette
export const SPACING_X = 2.15; // >= 2.2 * 0.85 = 1.87m strict side-to-side clearance
export const SPACING_Z = 2.65; // >= 2.8 * 0.85 = 2.38m strict front-to-back clearance

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Computes deterministic, strictly non-overlapping staggered parade-ground coordinates
 * and dynamically sizes the expanded camp ground, sky dome, fog, and shadow frustum.
 */
export function computeCrowdLayout(npcs: readonly NpcEntry[]): CrowdLayoutPlan {
  const totalCount = npcs.length;
  const cols = Math.max(10, Math.ceil(Math.sqrt(totalCount * 1.06)));
  const rows = Math.ceil(totalCount / cols);

  const requiredClearance = Math.min(2.2 * CHARACTER_RADIUS, 2.8 * CHARACTER_RADIUS);
  const zFront = 2.8; // Leaves z = -12..+2.8 clear for Hero, bunkers & Command Centre launchpad
  const slots: CrowdSlot[] = [];

  for (let i = 0; i < totalCount; i++) {
    const row = Math.floor(i / cols);
    const col = i % cols;
    const rowItems = row === rows - 1 ? totalCount - row * cols : cols;
    const rowSpan = (rowItems - 1) * SPACING_X;
    // Stagger odd rows by half-column for clean sightlines & diagonal clearance
    const stagger = row % 2 === 1 ? SPACING_X * 0.5 : 0;
    const x = -rowSpan * 0.5 + col * SPACING_X + stagger - (row % 2 === 1 ? SPACING_X * 0.25 : 0);
    const z = zFront + row * SPACING_Z;
    const y = getBattlefieldGroundHeight(x, z);

    const variantKey = i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0;
    const loadout: SoldierLoadout =
      variantKey === 1 ? "flag" : variantKey === 2 ? "shield_grenade" : "rifle";
    const brow: SoldierBrowMood = i % 4 === 0 ? "angry" : "proud";

    // Alternating nameplate height offsets on adjacent rows/cols prevent 2D label overlap
    const nameplateYOffset = 2.12 + (row % 2) * 0.36 + (col % 2) * 0.10;
    const baseScale = 0.96 + seeded(i, 19) * 0.06;

    slots.push({
      index: i,
      username: npcs[i].username,
      name: npcs[i].name,
      row,
      col,
      x,
      y,
      z,
      baseScale,
      nameplateYOffset,
      loadout,
      brow,
      variantKey,
    });
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const s of slots) {
    if (s.x < minX) minX = s.x;
    if (s.x > maxX) maxX = s.x;
    if (s.z < minZ) minZ = s.z;
    if (s.z > maxZ) maxZ = s.z;
  }

  // Exact O(N^2) verification of minimum pairwise planar distance across all NPCs
  let minDistance = Infinity;
  for (let i = 0; i < slots.length; i++) {
    for (let j = i + 1; j < slots.length; j++) {
      const dx = slots[i].x - slots[j].x;
      const dz = slots[i].z - slots[j].z;
      const d = Math.hypot(dx, dz);
      if (d < minDistance) minDistance = d;
    }
  }
  if (!Number.isFinite(minDistance)) minDistance = 0;

  const layoutWidth = slots.length > 0 ? maxX - minX + CHARACTER_RADIUS * 2 : 0;
  const layoutDepth = slots.length > 0 ? maxZ - minZ + CHARACTER_RADIUS * 2 : 0;

  // Dynamic ground, sky, fog & shadow bounds scaled to crowd dimensions
  const campGroundWidth = Math.max(160, Math.ceil(layoutWidth + 110));
  const campGroundDepth = Math.max(160, Math.ceil(layoutDepth + 125));
  const campCenterZ = (maxZ - 95) * 0.5;
  const skyRadius = Math.max(240, Math.ceil(Math.max(campGroundWidth, campGroundDepth) * 1.45));
  const fogNear = Math.max(48, Math.round(layoutDepth * 1.15));
  const fogFar = Math.max(175, Math.round(skyRadius * 0.92));
  const shadowHalfExtent = Math.max(28, Math.ceil(Math.max(layoutWidth, layoutDepth) * 0.65));

  return {
    slots,
    totalCount,
    rows,
    cols,
    characterRadius: CHARACTER_RADIUS,
    spacingX: SPACING_X,
    spacingZ: SPACING_Z,
    requiredClearance,
    minDistance,
    layoutWidth,
    layoutDepth,
    minX,
    maxX,
    minZ,
    maxZ,
    campGroundWidth,
    campGroundDepth,
    campCenterZ,
    skyRadius,
    fogNear,
    fogFar,
    shadowHalfExtent,
  };
}

export interface InstancedCrowdHandle {
  group: THREE.Group;
  update: (camera: THREE.PerspectiveCamera, isSaluting: boolean, frame: number) => void;
  dispose: () => void;
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

/**
 * Builds cached high-res soldier variant textures (512x640 full detail) and cached
 * high-res nameplate texture atlases (512x128 per NPC badge -> 64 badges per 2048x2048 atlas),
 * rendered via shared InstancedMesh batches with zero LOD downgrade.
 */
export function createInstancedIndianCrowd(plan: CrowdLayoutPlan): InstancedCrowdHandle {
  const group = new THREE.Group();
  group.name = "InstancedIndianArmy342";

  // 1. Full-Detail 512x640 Soldier Canvas Textures (3 ready variants + 1 salute variant)
  const variantConfigs: Array<{ loadout: SoldierLoadout; pose: "ready" | "salute"; brow: SoldierBrowMood }> = [
    { loadout: "rifle", pose: "ready", brow: "proud" },
    { loadout: "flag", pose: "ready", brow: "proud" },
    { loadout: "shield_grenade", pose: "ready", brow: "angry" },
    { loadout: "none", pose: "salute", brow: "proud" },
  ];

  const soldierGeo = new THREE.PlaneGeometry(1.6, 2.0);
  soldierGeo.translate(0, 1.0, 0);

  const soldierTextures: THREE.CanvasTexture[] = [];
  const soldierMaterials: THREE.MeshBasicMaterial[] = [];

  for (const cfg of variantConfigs) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 640;
    const ctx = c.getContext("2d")!;
    renderSoldier2D(ctx, {
      faction: "india",
      loadout: cfg.loadout,
      pose: cfg.pose,
      brow: cfg.brow,
      mouth: "closed",
      blink: 0,
      windPhase: 0.8,
      canvas2D: { x: 256, y: 588, scale: 1.12 },
    });
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    soldierTextures.push(tex);
    soldierMaterials.push(
      new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.06,
        side: THREE.DoubleSide,
      })
    );
  }

  // Group slot indices by ready variant (0..2), plus a full-count salute InstancedMesh for Scene 7
  const variantBuckets: number[][] = [[], [], []];
  for (let i = 0; i < plan.slots.length; i++) {
    variantBuckets[plan.slots[i].variantKey].push(i);
  }

  const readyMeshes: Array<{ mesh: THREE.InstancedMesh; slotIndices: number[] }> = [];
  for (let v = 0; v < 3; v++) {
    const bucket = variantBuckets[v];
    const im = new THREE.InstancedMesh(soldierGeo, soldierMaterials[v], Math.max(1, bucket.length));
    im.count = bucket.length;
    im.frustumCulled = false;
    group.add(im);
    readyMeshes.push({ mesh: im, slotIndices: bucket });
  }

  const saluteMesh = new THREE.InstancedMesh(
    soldierGeo,
    soldierMaterials[3],
    Math.max(1, plan.slots.length)
  );
  saluteMesh.count = plan.slots.length;
  saluteMesh.frustumCulled = false;
  saluteMesh.visible = false;
  group.add(saluteMesh);

  // 2. Cached High-Resolution Nameplate Texture Atlases (512x128 per NPC -> 4x16 = 64 per 2048x2048 atlas)
  const ATLAS_COLS = 4;
  const ATLAS_ROWS = 16;
  const CELL_W = 512;
  const CELL_H = 128;
  const PER_ATLAS = ATLAS_COLS * ATLAS_ROWS; // 64
  const ATLAS_W = ATLAS_COLS * CELL_W; // 2048
  const ATLAS_H = ATLAS_ROWS * CELL_H; // 2048

  const numAtlases = Math.ceil(plan.slots.length / PER_ATLAS);
  const nameplateGeoBase = new THREE.PlaneGeometry(1.72, 0.43);
  const atlasGeos: THREE.BufferGeometry[] = [];
  const atlasTextures: THREE.CanvasTexture[] = [];
  const atlasMaterials: THREE.MeshBasicMaterial[] = [];
  const atlasMeshes: Array<{ mesh: THREE.InstancedMesh; slotIndices: number[] }> = [];

  for (let a = 0; a < numAtlases; a++) {
    const startIdx = a * PER_ATLAS;
    const endIdx = Math.min(plan.slots.length, startIdx + PER_ATLAS);
    const count = endIdx - startIdx;
    const slotIndices: number[] = [];

    const canvas = document.createElement("canvas");
    canvas.width = ATLAS_W;
    canvas.height = ATLAS_H;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);

    const uvRects = new Float32Array(count * 4);

    for (let k = 0; k < count; k++) {
      const slot = plan.slots[startIdx + k];
      slotIndices.push(slot.index);
      const col = k % ATLAS_COLS;
      const row = Math.floor(k / ATLAS_COLS);
      const px = col * CELL_W;
      const py = row * CELL_H;

      // Crisp high-res badge pill with tricolor accent bar & dark ink outline
      const pad = 10;
      const bw = CELL_W - pad * 2;
      const bh = CELL_H - pad * 2;
      ctx.fillStyle = "rgba(17, 17, 17, 0.42)";
      drawRoundedPill(ctx, px + pad + 4, py + pad + 5, bw, bh, 26);
      ctx.fill();

      ctx.fillStyle = "#FFFDF5";
      ctx.strokeStyle = "#111111";
      ctx.lineWidth = 6;
      drawRoundedPill(ctx, px + pad, py + pad, bw, bh, 26);
      ctx.fill();
      ctx.stroke();

      // Left Tiranga accent dot
      ctx.fillStyle = "#FF9933";
      ctx.beginPath();
      ctx.arc(px + pad + 26, py + pad + bh * 0.5 - 12, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#138808";
      ctx.beginPath();
      ctx.arc(px + pad + 26, py + pad + bh * 0.5 + 12, 7, 0, Math.PI * 2);
      ctx.fill();

      const handleLabel = `@${slot.username}`;
      const subLabel = slot.name && slot.name !== slot.username ? slot.name : "INDIAN FAUJI";
      ctx.fillStyle = "#111111";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 32px Arial, sans-serif";
      ctx.fillText(handleLabel.slice(0, 22), px + CELL_W * 0.5 + 8, py + CELL_H * 0.39, bw - 68);

      ctx.fillStyle = "#B45309";
      ctx.font = "bold 22px Arial, sans-serif";
      ctx.fillText(subLabel.slice(0, 26), px + CELL_W * 0.5 + 8, py + CELL_H * 0.72, bw - 68);

      // WebGL Texture UV origin is bottom-left (flipY = true by default)
      const u0 = col / ATLAS_COLS;
      const v0 = 1 - (row + 1) / ATLAS_ROWS;
      uvRects[k * 4 + 0] = u0;
      uvRects[k * 4 + 1] = v0;
      uvRects[k * 4 + 2] = 1 / ATLAS_COLS;
      uvRects[k * 4 + 3] = 1 / ATLAS_ROWS;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    atlasTextures.push(tex);

    const geo = nameplateGeoBase.clone();
    geo.setAttribute("aUvRect", new THREE.InstancedBufferAttribute(uvRects, 4));
    atlasGeos.push(geo);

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
    mat.customProgramCacheKey = () => "day2-nameplate-atlas-v1";
    atlasMaterials.push(mat);

    const im = new THREE.InstancedMesh(geo, mat, count);
    im.count = count;
    im.frustumCulled = false;
    group.add(im);
    atlasMeshes.push({ mesh: im, slotIndices });
  }

  // Reusable pre-allocated transform helpers (zero per-frame allocations)
  const dummyObj = new THREE.Object3D();
  const labelObj = new THREE.Object3D();

  const update = (camera: THREE.PerspectiveCamera, isSaluting: boolean, frame: number) => {
    for (const rm of readyMeshes) rm.mesh.visible = !isSaluting;
    saluteMesh.visible = isSaluting;

    const camX = camera.position.x;
    const camZ = camera.position.z;

    if (!isSaluting) {
      for (const rm of readyMeshes) {
        for (let k = 0; k < rm.slotIndices.length; k++) {
          const s = plan.slots[rm.slotIndices[k]];
          const breath = 1 + Math.sin(frame * 0.09 + s.index * 0.7) * 0.012;
          dummyObj.position.set(s.x, s.y, s.z);
          dummyObj.lookAt(camX, s.y, camZ);
          dummyObj.scale.set(s.baseScale, s.baseScale * breath, s.baseScale);
          dummyObj.updateMatrix();
          rm.mesh.setMatrixAt(k, dummyObj.matrix);
        }
        rm.mesh.instanceMatrix.needsUpdate = true;
      }
    } else {
      for (let i = 0; i < plan.slots.length; i++) {
        const s = plan.slots[i];
        const hop = Math.abs(Math.sin(frame * 0.16 + s.index * 0.45)) * 0.035;
        dummyObj.position.set(s.x, s.y + hop, s.z);
        dummyObj.lookAt(camX, s.y + hop, camZ);
        dummyObj.scale.setScalar(s.baseScale);
        dummyObj.updateMatrix();
        saluteMesh.setMatrixAt(i, dummyObj.matrix);
      }
      saluteMesh.instanceMatrix.needsUpdate = true;
    }

    // Update all 342 high-res nameplate instances (face camera cleanly with alternating row Y offsets)
    for (const am of atlasMeshes) {
      for (let k = 0; k < am.slotIndices.length; k++) {
        const s = plan.slots[am.slotIndices[k]];
        labelObj.position.set(s.x, s.y + s.nameplateYOffset * s.baseScale, s.z);
        labelObj.lookAt(camX, s.y + s.nameplateYOffset * s.baseScale, camZ);
        labelObj.scale.setScalar(1.0);
        labelObj.updateMatrix();
        am.mesh.setMatrixAt(k, labelObj.matrix);
      }
      am.mesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    soldierGeo.dispose();
    nameplateGeoBase.dispose();
    for (const t of soldierTextures) t.dispose();
    for (const m of soldierMaterials) m.dispose();
    for (const g of atlasGeos) g.dispose();
    for (const t of atlasTextures) t.dispose();
    for (const m of atlasMaterials) m.dispose();
  };

  return { group, update, dispose };
}
