import * as THREE from "three";
import {
  createSoldier,
  getBattlefieldGroundHeight,
  periodicBlink,
  renderSoldier2D,
  type SoldierFaction,
  type SoldierHandle,
  type SoldierLoadout,
} from "../../src/kit/military";
import followersRaw from "./data/followers.json";
import npcsRaw from "./data/npcs.json";
import type { BattlefieldFX } from "./fx";

export interface NpcEntry {
  username: string;
  name: string;
}

export type SoldierState = "patrol" | "guard" | "fire" | "salute" | "tank";

export type RoleLabel = "Commander" | "Golden Jasoos" | "Rifleman" | "Flag Bearer" | "Shield Unit";

export interface SoldierAgent {
  id: number;
  slotNumber: number; // 1-based Jawan #
  username: string;
  displayName: string;
  normalizedUser: string;
  normalizedName: string;
  faction: SoldierFaction;
  loadout: SoldierLoadout;
  role: RoleLabel;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  baseScale: number;
  nameplateYOffset: number;
  variantKey: 0 | 1 | 2;
  bucketIndex: number;
  state: SoldierState;
  blinkSeed: number;
}

export interface ExpandedWorldMetrics {
  totalNpcCount: number;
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
  panMinX: number;
  panMaxX: number;
  panMinZ: number;
  panMaxZ: number;
  overviewDist: number;
  maxZoomOut: number;
}

export const CHARACTER_RADIUS = 0.85;
export const SPACING_X = 2.15; // >= 2.2 * 0.85 = 1.87m
export const SPACING_Z = 2.65; // >= 2.8 * 0.85 = 2.38m
export const MAX_VISIBLE_NAMEPLATES = 36;
const ATLAS_COLS = 4;
const ATLAS_ROWS = 16;
const ATLAS_CAPACITY = ATLAS_COLS * ATLAS_ROWS; // 64 cached cells in a single 2048x2048 texture

export const fenceZ = (x: number): number => -12.5 - x * 0.14;

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export function activityTextForState(state: SoldierState, slotNumber?: number): string {
  const prefix = slotNumber ? `Jawan #${slotNumber} · ` : "";
  switch (state) {
    case "salute":
      return `${prefix}🎖️ Saluting & Highlighted for Screenshot`;
    case "fire":
      return `${prefix}🔥 Defending Border Zero-Line`;
    case "guard":
      return `${prefix}🛡️ Holding Parade Frontline`;
    case "tank":
      return `${prefix}🚜 Armored Support Escort`;
    case "patrol":
    default:
      return `${prefix}🟢 Deployed at Border Base`;
  }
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

export class BorderPopulation {
  public readonly group = new THREE.Group();
  public readonly indianAgents: SoldierAgent[] = [];
  public readonly metrics: ExpandedWorldMetrics;

  private readonly gridRows: number;
  private readonly gridCols: number;
  private readonly zFront = 4.2;

  private soldierGeo: THREE.PlaneGeometry;
  private soldierTextures: THREE.CanvasTexture[] = [];
  private soldierMaterials: THREE.MeshBasicMaterial[] = [];
  private readyMeshes: Array<{ mesh: THREE.InstancedMesh; agents: SoldierAgent[] }> = [];
  private camPosUniform = { value: new THREE.Vector3(0, 12, 30) };

  // Single pooled 2048x2048 (64-cell) nameplate atlas rendered dynamically for nearby soldiers
  private nameplateGeo: THREE.PlaneGeometry;
  private nameplateUvAttr: THREE.InstancedBufferAttribute;
  private nameplateUvArray: Float32Array;
  private nameplateMesh: THREE.InstancedMesh;
  private atlasCanvas: HTMLCanvasElement;
  private atlasCtx: CanvasRenderingContext2D;
  private atlasTexture: THREE.CanvasTexture;
  private atlasMaterial: THREE.MeshBasicMaterial;
  private cellToAgent = new Int32Array(ATLAS_CAPACITY).fill(-1);
  private cellLastUsed = new Int32Array(ATLAS_CAPACITY).fill(0);
  private agentToCell = new Map<number, number>();
  private lruTick = 0;

  // Enemy instanced patrols behind border fence
  private enemyTextures: THREE.CanvasTexture[] = [];
  private enemyMaterials: THREE.MeshBasicMaterial[] = [];
  private pakInst!: THREE.InstancedMesh;
  private chinaInst!: THREE.InstancedMesh;
  private pakPositions: Array<[number, number, number, number]> = [];
  private chinaPositions: Array<[number, number, number, number]> = [];

  // Single dedicated full-detail hero handle for focused/searched soldier jump+salute
  private focusHero: SoldierHandle;
  private focusHeroTex!: THREE.CanvasTexture;
  private lastFocusedId = -1;
  private hiddenAgentRef: SoldierAgent | null = null;

  // Reusable pre-allocated transform helpers (zero per-frame allocations)
  private dummyObj = new THREE.Object3D();
  private labelObj = new THREE.Object3D();
  private nearbyPool: Array<{ agent: SoldierAgent; distSq: number }> = [];
  private fireTimer = 1.4;
  private lastCamBucketKey = "";
  private lastEnemyCamX = Infinity;
  private lastEnemyCamZ = Infinity;

  constructor() {
    this.group.name = "BorderPopulation10K";

    const displayNameMap = new Map<string, string>();
    for (const entry of npcsRaw as NpcEntry[]) {
      if (entry.username && entry.name) {
        displayNameMap.set(entry.username.toLowerCase(), entry.name.trim());
      }
    }

    const usernames = followersRaw as string[];
    const totalCount = usernames.length;

    const cols = Math.max(10, Math.ceil(Math.sqrt(totalCount * 1.06)));
    const rows = Math.ceil(totalCount / cols);
    this.gridCols = cols;
    this.gridRows = rows;

    const requiredClearance = Math.min(2.2 * CHARACTER_RADIUS, 2.8 * CHARACTER_RADIUS);
    const zFront = this.zFront; // Keeps z = -12.5..+4.2 clear for patrolling Arjun tank & launchpad

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (let i = 0; i < totalCount; i++) {
      const rawUser = usernames[i];
      const row = Math.floor(i / cols);
      const col = i % cols;
      const rowItems = row === rows - 1 ? totalCount - row * cols : cols;
      const rowSpan = (rowItems - 1) * SPACING_X;
      const stagger = row % 2 === 1 ? SPACING_X * 0.5 : 0;
      const x = -rowSpan * 0.5 + col * SPACING_X + stagger - (row % 2 === 1 ? SPACING_X * 0.25 : 0);
      const z = zFront + row * SPACING_Z;
      const y = getBattlefieldGroundHeight(x, z);

      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (z < minZ) minZ = z;
      if (z > maxZ) maxZ = z;

      const variantKey: 0 | 1 | 2 = i % 5 === 0 ? 1 : i % 3 === 0 ? 2 : 0;
      const loadout: SoldierLoadout =
        variantKey === 1 ? "flag" : variantKey === 2 ? "shield_grenade" : "rifle";
      const role: RoleLabel =
        i === 0
          ? "Commander"
          : i < 25
            ? "Golden Jasoos"
            : loadout === "flag"
              ? "Flag Bearer"
              : loadout === "shield_grenade"
                ? "Shield Unit"
                : "Rifleman";

      const displayName = displayNameMap.get(rawUser.toLowerCase()) || rawUser;

      this.indianAgents.push({
        id: i,
        slotNumber: i + 1,
        username: rawUser,
        displayName,
        normalizedUser: rawUser.toLowerCase(),
        normalizedName: displayName.toLowerCase(),
        faction: "india",
        loadout,
        role,
        row,
        col,
        x,
        y,
        z,
        baseScale: 0.96 + seeded(i, 19) * 0.06,
        nameplateYOffset: 2.12 + (row % 2) * 0.36 + (col % 2) * 0.1,
        variantKey,
        bucketIndex: 0,
        state: i % 4 === 0 ? "guard" : "patrol",
        blinkSeed: (i * 17) % 97,
      });
    }

    // Fast O(N) exact neighbor-cell pairwise clearance verification (3x3 neighborhood)
    let minDistance = Infinity;
    for (let i = 0; i < this.indianAgents.length; i++) {
      const a = this.indianAgents[i];
      for (let dr = 0; dr <= 1; dr++) {
        const nr = a.row + dr;
        if (nr >= rows) continue;
        for (let dc = -1; dc <= 1; dc++) {
          if (dr === 0 && dc <= 0) continue;
          const nc = a.col + dc;
          if (nc < 0 || nc >= cols) continue;
          const ni = nr * cols + nc;
          if (ni >= totalCount) continue;
          const b = this.indianAgents[ni];
          const d = Math.hypot(a.x - b.x, a.z - b.z);
          if (d < minDistance) minDistance = d;
        }
      }
    }
    if (!Number.isFinite(minDistance)) minDistance = 0;

    const layoutWidth = totalCount > 0 ? maxX - minX + CHARACTER_RADIUS * 2 : 0;
    const layoutDepth = totalCount > 0 ? maxZ - minZ + CHARACTER_RADIUS * 2 : 0;

    const campGroundWidth = Math.max(240, Math.ceil(layoutWidth + 140));
    const campGroundDepth = Math.max(260, Math.ceil(layoutDepth + 160));
    const campCenterZ = (maxZ - 95) * 0.5;
    const skyRadius = Math.max(420, Math.ceil(Math.max(campGroundWidth, campGroundDepth) * 1.4));
    const fogNear = Math.max(95, Math.round(layoutDepth * 0.52));
    const fogFar = Math.max(360, Math.round(skyRadius * 0.92));

    this.metrics = {
      totalNpcCount: totalCount,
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
      panMinX: Math.floor(minX - 18),
      panMaxX: Math.ceil(maxX + 18),
      panMinZ: -24,
      panMaxZ: Math.ceil(maxZ + 18),
      overviewDist: 34,
      maxZoomOut: Math.max(160, Math.round(Math.max(layoutWidth, layoutDepth) * 1.15)),
    };

    // 1. Shared Full-Detail 512x640 Soldier InstancedMeshes with GPU Y-axis billboarding (3 draw calls for all 10,406 jawans!)
    this.soldierGeo = new THREE.PlaneGeometry(1.6, 2.0);
    this.soldierGeo.translate(0, 1.0, 0);

    const variants: Array<{ loadout: SoldierLoadout; brow: "proud" | "angry" }> = [
      { loadout: "rifle", brow: "proud" },
      { loadout: "flag", brow: "proud" },
      { loadout: "shield_grenade", brow: "angry" },
    ];
    for (const v of variants) {
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 640;
      const ctx = c.getContext("2d")!;
      renderSoldier2D(ctx, {
        faction: "india",
        loadout: v.loadout,
        pose: "ready",
        brow: v.brow,
        mouth: "closed",
        blink: 0,
        windPhase: 0.7,
        canvas2D: { x: 256, y: 588, scale: 1.12 },
      });
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      this.soldierTextures.push(tex);

      const mat = new THREE.MeshBasicMaterial({
        map: tex,
        transparent: true,
        alphaTest: 0.06,
        side: THREE.DoubleSide,
      });
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.uCamPos = this.camPosUniform;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nuniform vec3 uCamPos;")
          .replace(
            "#include <begin_vertex>",
            `#include <begin_vertex>
            #ifdef USE_INSTANCING
              vec3 instOrigin = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
              vec2 toCam = normalize(vec2(uCamPos.x - instOrigin.x, uCamPos.z - instOrigin.z) + vec2(0.0001));
              transformed = vec3(
                transformed.x * toCam.y + transformed.z * toCam.x,
                transformed.y,
                -transformed.x * toCam.x + transformed.z * toCam.y
              );
            #endif`
          );
      };
      mat.customProgramCacheKey = () => "web-border-soldier-billboard-v1";
      this.soldierMaterials.push(mat);
    }

    const buckets: SoldierAgent[][] = [[], [], []];
    for (const agent of this.indianAgents) {
      agent.bucketIndex = buckets[agent.variantKey].length;
      buckets[agent.variantKey].push(agent);
    }
    for (let v = 0; v < 3; v++) {
      const list = buckets[v];
      const im = new THREE.InstancedMesh(this.soldierGeo, this.soldierMaterials[v], Math.max(1, list.length));
      im.count = list.length;
      im.frustumCulled = false;
      for (let k = 0; k < list.length; k++) {
        const ag = list[k];
        this.dummyObj.position.set(ag.x, ag.y, ag.z);
        this.dummyObj.rotation.set(0, 0, 0);
        this.dummyObj.scale.setScalar(ag.baseScale);
        this.dummyObj.updateMatrix();
        im.setMatrixAt(k, this.dummyObj.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
      this.group.add(im);
      this.readyMeshes.push({ mesh: im, agents: list });
    }

    // 2. Single Pooled 2048x2048 Nameplate Atlas (64 LRU cells) rendered for up to MAX_VISIBLE_NAMEPLATES nearby soldiers
    this.atlasCanvas = document.createElement("canvas");
    this.atlasCanvas.width = 2048;
    this.atlasCanvas.height = 2048;
    this.atlasCtx = this.atlasCanvas.getContext("2d")!;
    this.atlasCtx.clearRect(0, 0, 2048, 2048);

    this.atlasTexture = new THREE.CanvasTexture(this.atlasCanvas);
    this.atlasTexture.colorSpace = THREE.SRGBColorSpace;
    this.atlasTexture.anisotropy = 4;
    this.atlasTexture.minFilter = THREE.LinearMipmapLinearFilter;
    this.atlasTexture.magFilter = THREE.LinearFilter;

    this.nameplateGeo = new THREE.PlaneGeometry(1.72, 0.43);
    this.nameplateUvArray = new Float32Array(MAX_VISIBLE_NAMEPLATES * 4);
    this.nameplateUvAttr = new THREE.InstancedBufferAttribute(this.nameplateUvArray, 4);
    this.nameplateUvAttr.setUsage(THREE.DynamicDrawUsage);
    this.nameplateGeo.setAttribute("aUvRect", this.nameplateUvAttr);

    this.atlasMaterial = new THREE.MeshBasicMaterial({
      map: this.atlasTexture,
      transparent: true,
      alphaTest: 0.08,
      side: THREE.DoubleSide,
    });
    this.atlasMaterial.onBeforeCompile = (shader) => {
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nattribute vec4 aUvRect;")
        .replace(
          "#include <uv_vertex>",
          "#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = aUvRect.xy + vMapUv * aUvRect.zw;\n#endif"
        );
    };
    this.atlasMaterial.customProgramCacheKey = () => "web-border-nameplate-atlas-v1";

    this.nameplateMesh = new THREE.InstancedMesh(this.nameplateGeo, this.atlasMaterial, MAX_VISIBLE_NAMEPLATES);
    this.nameplateMesh.count = 0;
    this.nameplateMesh.frustumCulled = false;
    this.group.add(this.nameplateMesh);

    // 3. Instanced Enemy Patrols behind border fence
    const enemyConfigs: Array<{ faction: "pakistan" | "china" }> = [
      { faction: "pakistan" },
      { faction: "china" },
    ];
    for (const ec of enemyConfigs) {
      const c = document.createElement("canvas");
      c.width = 384;
      c.height = 480;
      const ctx = c.getContext("2d")!;
      renderSoldier2D(ctx, {
        faction: ec.faction,
        loadout: "rifle",
        pose: "ready",
        brow: "angry",
        mouth: "closed",
        blink: 0,
        canvas2D: { x: 192, y: 441, scale: 0.84 },
      });
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      this.enemyTextures.push(tex);
      this.enemyMaterials.push(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.08,
          side: THREE.DoubleSide,
        })
      );
    }

    const enemySpanX = Math.min(84, Math.max(44, Math.ceil(layoutWidth * 0.45)));
    for (let row = 0; row < 3; row++) {
      const zBase = -20 - row * 3.2;
      const rowCols = 18;
      for (let c = 0; c < rowCols; c++) {
        const idx = row * rowCols + c;
        const x = -enemySpanX * 0.5 + (c / (rowCols - 1)) * enemySpanX + (seeded(idx, 3) - 0.5) * 0.6;
        const z = zBase + (seeded(idx, 5) - 0.5) * 0.5;
        const y = getBattlefieldGroundHeight(x, z);
        const sc = 0.95 + seeded(idx, 7) * 0.08;
        if (x < 0) this.pakPositions.push([x, y, z, sc]);
        else this.chinaPositions.push([x, y, z, sc]);
      }
    }
    this.pakInst = new THREE.InstancedMesh(this.soldierGeo, this.enemyMaterials[0], Math.max(1, this.pakPositions.length));
    this.chinaInst = new THREE.InstancedMesh(this.soldierGeo, this.enemyMaterials[1], Math.max(1, this.chinaPositions.length));
    this.pakInst.frustumCulled = false;
    this.chinaInst.frustumCulled = false;
    this.group.add(this.pakInst);
    this.group.add(this.chinaInst);

    // 4. Dedicated Full-Detail Focus Hero (for highlighted search/tap salute + jump)
    this.focusHero = createSoldier({
      faction: "india",
      loadout: "none",
      pose: "salute",
      brow: "proud",
      mouth: "grin",
    });
    this.focusHeroTex = this.focusHero.texture;
    this.focusHero.group.visible = false;
    this.group.add(this.focusHero.group);
  }

  private drawNameplateCell(agent: SoldierAgent, cellIndex: number): void {
    const CELL_W = 512;
    const CELL_H = 128;
    const col = cellIndex % ATLAS_COLS;
    const row = Math.floor(cellIndex / ATLAS_COLS);
    const px = col * CELL_W;
    const py = row * CELL_H;
    const ctx = this.atlasCtx;

    ctx.clearRect(px, py, CELL_W, CELL_H);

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

    ctx.fillStyle = "#FF9933";
    ctx.beginPath();
    ctx.arc(px + pad + 26, py + pad + bh * 0.5 - 12, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#138808";
    ctx.beginPath();
    ctx.arc(px + pad + 26, py + pad + bh * 0.5 + 12, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#111111";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 30px Arial, sans-serif";
    ctx.fillText(`@${agent.username}`.slice(0, 22), px + CELL_W * 0.5 + 8, py + CELL_H * 0.39, bw - 68);

    ctx.fillStyle = "#B45309";
    ctx.font = "bold 21px Arial, sans-serif";
    ctx.fillText(
      `#${agent.slotNumber} · ${agent.role}`.slice(0, 28),
      px + CELL_W * 0.5 + 8,
      py + CELL_H * 0.72,
      bw - 68
    );
  }

  private acquireAtlasCell(agent: SoldierAgent): { cell: number; updated: boolean } {
    this.lruTick++;
    const existing = this.agentToCell.get(agent.id);
    if (existing !== undefined) {
      this.cellLastUsed[existing] = this.lruTick;
      return { cell: existing, updated: false };
    }

    let chosen = -1;
    let oldestTick = Infinity;
    for (let c = 0; c < ATLAS_CAPACITY; c++) {
      if (this.cellToAgent[c] === -1) {
        chosen = c;
        break;
      }
      if (this.cellLastUsed[c] < oldestTick) {
        oldestTick = this.cellLastUsed[c];
        chosen = c;
      }
    }

    const evicted = this.cellToAgent[chosen];
    if (evicted !== -1) {
      this.agentToCell.delete(evicted);
    }
    this.cellToAgent[chosen] = agent.id;
    this.cellLastUsed[chosen] = this.lruTick;
    this.agentToCell.set(agent.id, chosen);
    this.drawNameplateCell(agent, chosen);
    return { cell: chosen, updated: true };
  }

  public findFollower(query: string): SoldierAgent | undefined {
    const q = query.trim().replace(/^@/, "").toLowerCase();
    if (!q) return undefined;
    return (
      this.indianAgents.find((a) => a.normalizedUser === q) ??
      this.indianAgents.find((a) => a.normalizedName === q) ??
      this.indianAgents.find((a) => a.normalizedUser.includes(q) || a.normalizedName.includes(q))
    );
  }

  public suggestFollowers(query: string, limit = 6): SoldierAgent[] {
    const q = query.trim().replace(/^@/, "").toLowerCase();
    if (!q) return this.indianAgents.slice(0, limit);
    const starts: SoldierAgent[] = [];
    const contains: SoldierAgent[] = [];
    for (const a of this.indianAgents) {
      if (a.normalizedUser.startsWith(q) || a.normalizedName.startsWith(q)) {
        starts.push(a);
        if (starts.length >= limit) break;
      } else if (contains.length < limit && (a.normalizedUser.includes(q) || a.normalizedName.includes(q))) {
        contains.push(a);
      }
    }
    return [...starts, ...contains].slice(0, limit);
  }

  /**
   * Fast O(1) spatial grid pick using ray-to-ground intersection + 5x5 cell radius test.
   */
  public pickAgent(raycaster: THREE.Raycaster): SoldierAgent | null {
    const ray = raycaster.ray;
    if (Math.abs(ray.direction.y) < 1e-4) return null;
    const tPlane = (1.0 - ray.origin.y) / ray.direction.y;
    if (tPlane <= 0) return null;

    const hitX = ray.origin.x + ray.direction.x * tPlane;
    const hitZ = ray.origin.z + ray.direction.z * tPlane;

    const approxRow = Math.round((hitZ - this.zFront) / SPACING_Z);
    let best: SoldierAgent | null = null;
    let bestDistSq = 1.35 * 1.35;

    const pt = new THREE.Vector3();
    for (let r = Math.max(0, approxRow - 2); r <= Math.min(this.gridRows - 1, approxRow + 2); r++) {
      const rowStart = r * this.gridCols;
      const rowEnd = Math.min(this.indianAgents.length, rowStart + this.gridCols);
      for (let idx = rowStart; idx < rowEnd; idx++) {
        const ag = this.indianAgents[idx];
        if (Math.abs(ag.x - hitX) > 6.5) continue;
        pt.set(ag.x, ag.y + 1.0, ag.z);
        const dSq = ray.distanceSqToPoint(pt);
        if (dSq < bestDistSq) {
          bestDistSq = dSq;
          best = ag;
        }
      }
    }
    return best;
  }

  private setAgentInstanceVisible(ag: SoldierAgent, visible: boolean): void {
    const rm = this.readyMeshes[ag.variantKey];
    if (!rm) return;
    if (visible) {
      this.dummyObj.position.set(ag.x, ag.y, ag.z);
      this.dummyObj.rotation.set(0, 0, 0);
      this.dummyObj.scale.setScalar(ag.baseScale);
    } else {
      this.dummyObj.position.set(ag.x, ag.y - 10, ag.z);
      this.dummyObj.rotation.set(0, 0, 0);
      this.dummyObj.scale.setScalar(0.0001);
    }
    this.dummyObj.updateMatrix();
    rm.mesh.setMatrixAt(ag.bucketIndex, this.dummyObj.matrix);
    rm.mesh.instanceMatrix.needsUpdate = true;
  }

  public update(
    dt: number,
    elapsed: number,
    camera: THREE.PerspectiveCamera,
    camTarget: THREE.Vector3,
    fx: BattlefieldFX,
    focusedAgent: SoldierAgent | null
  ): void {
    const camX = camera.position.x;
    const camZ = camera.position.z;
    const frame = Math.floor(elapsed * 30);

    // Update GPU billboard camera position uniform (0 CPU matrix work for 10,406 soldiers!)
    this.camPosUniform.value.copy(camera.position);

    // Toggle hidden instance only when focused agent changes
    if (this.hiddenAgentRef !== focusedAgent) {
      if (this.hiddenAgentRef) {
        this.setAgentInstanceVisible(this.hiddenAgentRef, true);
      }
      if (focusedAgent) {
        this.setAgentInstanceVisible(focusedAgent, false);
      }
      this.hiddenAgentRef = focusedAgent;
    }

    // Periodic ambient tracer fire from front rows
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireTimer = 1.6 + Math.random() * 1.4;
      const frontRow = Math.min(20, this.indianAgents.length);
      const shooter = this.indianAgents[Math.floor(Math.random() * frontRow)];
      if (shooter) {
        const from = new THREE.Vector3(shooter.x, shooter.y + 1.15, shooter.z - 0.6);
        const tx = shooter.x + (Math.random() - 0.5) * 14;
        const tz = -22 - Math.random() * 8;
        const to = new THREE.Vector3(tx, getBattlefieldGroundHeight(tx, tz) + 1.1, tz);
        fx.spawnTracer(from, to, true, 2.8);
      }
    }

    // Dynamic O(1) nearby nameplate window (max 36 nameplates around camera target + focused soldier)
    const centerRow = THREE.MathUtils.clamp(Math.round((camTarget.z - this.zFront) / SPACING_Z), 0, this.gridRows - 1);
    const centerCol = THREE.MathUtils.clamp(
      Math.round((camTarget.x - this.metrics.minX) / SPACING_X),
      0,
      this.gridCols - 1
    );
    const bucketKey = `${centerRow}:${centerCol}:${focusedAgent ? focusedAgent.id : -1}`;
    const distToTarget = camera.position.distanceTo(camTarget);

    if (bucketKey !== this.lastCamBucketKey) {
      this.lastCamBucketKey = bucketKey;
      this.nearbyPool.length = 0;

      if (distToTarget < 120 || focusedAgent) {
        for (let r = Math.max(0, centerRow - 4); r <= Math.min(this.gridRows - 1, centerRow + 4); r++) {
          const rowStart = r * this.gridCols;
          const rowEnd = Math.min(this.indianAgents.length, rowStart + this.gridCols);
          for (let idx = rowStart; idx < rowEnd; idx++) {
            const ag = this.indianAgents[idx];
            if (Math.abs(ag.x - camTarget.x) > 13.5) continue;
            const dx = ag.x - camTarget.x;
            const dz = ag.z - camTarget.z;
            this.nearbyPool.push({ agent: ag, distSq: dx * dx + dz * dz });
          }
        }
        this.nearbyPool.sort((a, b) => a.distSq - b.distSq);
      }

      const selected: SoldierAgent[] = [];
      if (focusedAgent) selected.push(focusedAgent);
      for (let i = 0; i < this.nearbyPool.length && selected.length < MAX_VISIBLE_NAMEPLATES; i++) {
        const ag = this.nearbyPool[i].agent;
        if (focusedAgent && ag.id === focusedAgent.id) continue;
        selected.push(ag);
      }

      let atlasDirty = false;
      for (let i = 0; i < selected.length; i++) {
        const ag = selected[i];
        const { cell, updated } = this.acquireAtlasCell(ag);
        if (updated) atlasDirty = true;
        const col = cell % ATLAS_COLS;
        const row = Math.floor(cell / ATLAS_COLS);
        this.nameplateUvArray[i * 4 + 0] = col / ATLAS_COLS;
        this.nameplateUvArray[i * 4 + 1] = 1 - (row + 1) / ATLAS_ROWS;
        this.nameplateUvArray[i * 4 + 2] = 1 / ATLAS_COLS;
        this.nameplateUvArray[i * 4 + 3] = 1 / ATLAS_ROWS;
      }
      if (atlasDirty) {
        this.atlasTexture.needsUpdate = true;
      }
      this.nameplateUvAttr.needsUpdate = true;
      this.nameplateMesh.count = selected.length;
      (this.nameplateMesh as unknown as { _selected?: SoldierAgent[] })._selected = selected;
    }

    const selectedLabels =
      (this.nameplateMesh as unknown as { _selected?: SoldierAgent[] })._selected ?? [];
    for (let i = 0; i < selectedLabels.length; i++) {
      const ag = selectedLabels[i];
      const jumpLift =
        focusedAgent && focusedAgent.id === ag.id ? Math.abs(Math.sin(elapsed * 6.5)) * 0.24 : 0;
      const py = ag.y + ag.nameplateYOffset * ag.baseScale + jumpLift;
      this.labelObj.position.set(ag.x, py, ag.z);
      this.labelObj.lookAt(camX, py, camZ);
      this.labelObj.scale.setScalar(focusedAgent && focusedAgent.id === ag.id ? 1.18 : 1.0);
      this.labelObj.updateMatrix();
      this.nameplateMesh.setMatrixAt(i, this.labelObj.matrix);
    }
    if (selectedLabels.length > 0) {
      this.nameplateMesh.instanceMatrix.needsUpdate = true;
    }

    // Update enemy instanced ranks only when camera moves meaningfully
    if (Math.abs(camX - this.lastEnemyCamX) > 0.25 || Math.abs(camZ - this.lastEnemyCamZ) > 0.25) {
      this.lastEnemyCamX = camX;
      this.lastEnemyCamZ = camZ;
      for (let i = 0; i < this.pakPositions.length; i++) {
        const [x, y, z, sc] = this.pakPositions[i];
        this.dummyObj.position.set(x, y, z);
        this.dummyObj.lookAt(camX, y, camZ);
        this.dummyObj.scale.setScalar(sc);
        this.dummyObj.updateMatrix();
        this.pakInst.setMatrixAt(i, this.dummyObj.matrix);
      }
      this.pakInst.instanceMatrix.needsUpdate = true;

      for (let i = 0; i < this.chinaPositions.length; i++) {
        const [x, y, z, sc] = this.chinaPositions[i];
        this.dummyObj.position.set(x, y, z);
        this.dummyObj.lookAt(camX, y, camZ);
        this.dummyObj.scale.setScalar(sc);
        this.dummyObj.updateMatrix();
        this.chinaInst.setMatrixAt(i, this.dummyObj.matrix);
      }
      this.chinaInst.instanceMatrix.needsUpdate = true;
    }

    // Animate dedicated focused soldier (jump + salute + blink!)
    if (focusedAgent) {
      this.focusHero.group.visible = true;
      const hop = Math.abs(Math.sin(elapsed * 6.5)) * 0.24;
      this.focusHero.group.position.set(focusedAgent.x, focusedAgent.y + hop, focusedAgent.z);
      this.focusHero.group.scale.setScalar(focusedAgent.baseScale * 1.06);
      this.focusHero.group.lookAt(camX, focusedAgent.y + hop, camZ);

      const blink = periodicBlink(frame, 30, focusedAgent.blinkSeed);
      if (this.lastFocusedId !== focusedAgent.id || frame % 4 === 0) {
        this.lastFocusedId = focusedAgent.id;
        this.focusHero.update({
          faction: "india",
          loadout: "none",
          pose: "salute",
          brow: "proud",
          mouth: "grin",
          blink,
          windPhase: elapsed * 2.4,
        });
      }
    } else {
      this.focusHero.group.visible = false;
      this.lastFocusedId = -1;
    }
  }

  public dispose(): void {
    this.soldierGeo.dispose();
    this.nameplateGeo.dispose();
    for (const t of this.soldierTextures) t.dispose();
    for (const m of this.soldierMaterials) m.dispose();
    this.atlasTexture.dispose();
    this.atlasMaterial.dispose();
    for (const t of this.enemyTextures) t.dispose();
    for (const m of this.enemyMaterials) m.dispose();
    this.focusHeroTex.dispose();
    this.focusHero.mesh.geometry.dispose();
    (this.focusHero.mesh.material as THREE.Material).dispose();
  }
}
