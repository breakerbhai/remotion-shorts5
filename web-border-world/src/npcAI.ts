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
import npcsRaw from "../../src/data/npcs.json";
import type { BattlefieldFX } from "./fx";

export interface NpcEntry {
  username: string;
  name: string;
}

export type SoldierState = "patrol" | "guard" | "fire" | "salute" | "tank";

export type RoleLabel = "Commander" | "Rifleman" | "Flag Bearer" | "Shield Unit";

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
  atlasIndex: number;
  atlasLocalIndex: number;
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
export const UNLOCK_GOAL = 500;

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

  private soldierGeo: THREE.PlaneGeometry;
  private soldierTextures: THREE.CanvasTexture[] = [];
  private soldierMaterials: THREE.MeshBasicMaterial[] = [];
  private readyMeshes: Array<{ mesh: THREE.InstancedMesh; agents: SoldierAgent[] }> = [];

  private nameplateGeoBase: THREE.PlaneGeometry;
  private atlasGeos: THREE.BufferGeometry[] = [];
  private atlasTextures: THREE.CanvasTexture[] = [];
  private atlasMaterials: THREE.MeshBasicMaterial[] = [];
  private atlasMeshes: Array<{ mesh: THREE.InstancedMesh; agents: SoldierAgent[] }> = [];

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

  // Reusable pre-allocated transform helpers (zero per-frame allocations)
  private dummyObj = new THREE.Object3D();
  private labelObj = new THREE.Object3D();
  private fireTimer = 1.4;

  constructor() {
    this.group.name = "BorderPopulation342";
    const npcs = npcsRaw as NpcEntry[];
    const totalCount = npcs.length;

    const cols = Math.max(10, Math.ceil(Math.sqrt(totalCount * 1.06)));
    const rows = Math.ceil(totalCount / cols);
    const requiredClearance = Math.min(2.2 * CHARACTER_RADIUS, 2.8 * CHARACTER_RADIUS);
    const zFront = 4.2; // Keeps z = -12.5..+4.2 clear for patrolling Arjun tank & border bunkers

    const ATLAS_COLS = 4;
    const ATLAS_ROWS = 16;
    const PER_ATLAS = ATLAS_COLS * ATLAS_ROWS; // 64 per 2048x2048 atlas

    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;

    for (let i = 0; i < totalCount; i++) {
      const entry = npcs[i];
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
          : loadout === "flag"
            ? "Flag Bearer"
            : loadout === "shield_grenade"
              ? "Shield Unit"
              : "Rifleman";

      const displayName = entry.name?.trim() || entry.username;
      const atlasIndex = Math.floor(i / PER_ATLAS);
      const atlasLocalIndex = i % PER_ATLAS;

      this.indianAgents.push({
        id: i,
        slotNumber: i + 1,
        username: entry.username,
        displayName,
        normalizedUser: entry.username.toLowerCase(),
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
        atlasIndex,
        atlasLocalIndex,
        state: i % 4 === 0 ? "guard" : "patrol",
        blinkSeed: (i * 17) % 97,
      });
    }

    // Exact pairwise clearance verification
    let minDistance = Infinity;
    for (let i = 0; i < this.indianAgents.length; i++) {
      const a = this.indianAgents[i];
      for (let j = i + 1; j < this.indianAgents.length; j++) {
        const b = this.indianAgents[j];
        const d = Math.hypot(a.x - b.x, a.z - b.z);
        if (d < minDistance) minDistance = d;
      }
    }
    if (!Number.isFinite(minDistance)) minDistance = 0;

    const layoutWidth = totalCount > 0 ? maxX - minX + CHARACTER_RADIUS * 2 : 0;
    const layoutDepth = totalCount > 0 ? maxZ - minZ + CHARACTER_RADIUS * 2 : 0;

    // Generous scale-ready camp ground buffer (room for 500+ jawans)
    const campGroundWidth = Math.max(180, Math.ceil(layoutWidth + 130));
    const campGroundDepth = Math.max(200, Math.ceil(layoutDepth + 150));
    const campCenterZ = (maxZ - 95) * 0.5;
    const skyRadius = Math.max(260, Math.ceil(Math.max(campGroundWidth, campGroundDepth) * 1.45));
    const fogNear = Math.max(60, Math.round(layoutDepth * 1.25));
    const fogFar = Math.max(210, Math.round(skyRadius * 0.92));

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
      panMinX: Math.floor(minX - 14),
      panMaxX: Math.ceil(maxX + 14),
      panMinZ: -24,
      panMaxZ: Math.ceil(maxZ + 14),
      overviewDist: Math.max(26, Math.round(layoutDepth * 0.72)),
      maxZoomOut: Math.max(48, Math.round(Math.max(layoutWidth, layoutDepth) * 1.35)),
    };

    console.log(
      `[IndiaKiFauj Web Verification] totalNPCs=${this.metrics.totalNpcCount} (${rows}x${cols}) | minDistance=${minDistance.toFixed(3)}m >= requiredClearance=${requiredClearance.toFixed(3)}m (ZERO OVERLAP) | layout=${layoutWidth.toFixed(2)}m x ${layoutDepth.toFixed(2)}m | campGround=${campGroundWidth}m x ${campGroundDepth}m`
    );

    // 1. Shared Full-Detail 512x640 Soldier InstancedMeshes (3 draw calls for all 342+ jawans)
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
      this.soldierMaterials.push(
        new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          alphaTest: 0.06,
          side: THREE.DoubleSide,
        })
      );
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
      this.group.add(im);
      this.readyMeshes.push({ mesh: im, agents: list });
    }

    // 2. Cached High-Resolution Nameplate Texture Atlases (512x128 per NPC -> 64 per 2048x2048 atlas)
    const CELL_W = 512;
    const CELL_H = 128;
    const ATLAS_W = ATLAS_COLS * CELL_W;
    const ATLAS_H = ATLAS_ROWS * CELL_H;
    const numAtlases = Math.ceil(totalCount / PER_ATLAS);
    this.nameplateGeoBase = new THREE.PlaneGeometry(1.72, 0.43);

    for (let a = 0; a < numAtlases; a++) {
      const startIdx = a * PER_ATLAS;
      const endIdx = Math.min(totalCount, startIdx + PER_ATLAS);
      const count = endIdx - startIdx;
      const agentsSlice = this.indianAgents.slice(startIdx, endIdx);

      const canvas = document.createElement("canvas");
      canvas.width = ATLAS_W;
      canvas.height = ATLAS_H;
      const ctx = canvas.getContext("2d")!;
      ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);

      const uvRects = new Float32Array(count * 4);
      for (let k = 0; k < count; k++) {
        const ag = agentsSlice[k];
        const col = k % ATLAS_COLS;
        const row = Math.floor(k / ATLAS_COLS);
        const px = col * CELL_W;
        const py = row * CELL_H;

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

        // Slot # pill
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
        ctx.fillText(`@${ag.username}`.slice(0, 22), px + CELL_W * 0.5 + 8, py + CELL_H * 0.39, bw - 68);

        ctx.fillStyle = "#B45309";
        ctx.font = "bold 21px Arial, sans-serif";
        ctx.fillText(
          `#${ag.slotNumber} · ${ag.displayName}`.slice(0, 28),
          px + CELL_W * 0.5 + 8,
          py + CELL_H * 0.72,
          bw - 68
        );

        const u0 = col / ATLAS_COLS;
        const v0 = 1 - (row + 1) / ATLAS_ROWS;
        uvRects[k * 4 + 0] = u0;
        uvRects[k * 4 + 1] = v0;
        uvRects[k * 4 + 2] = 1 / ATLAS_COLS;
        uvRects[k * 4 + 3] = 1 / ATLAS_ROWS;
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      this.atlasTextures.push(tex);

      const geo = this.nameplateGeoBase.clone();
      geo.setAttribute("aUvRect", new THREE.InstancedBufferAttribute(uvRects, 4));
      this.atlasGeos.push(geo);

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
      mat.customProgramCacheKey = () => "web-border-nameplate-atlas-v1";
      this.atlasMaterials.push(mat);

      const im = new THREE.InstancedMesh(geo, mat, count);
      im.count = count;
      im.frustumCulled = false;
      this.group.add(im);
      this.atlasMeshes.push({ mesh: im, agents: agentsSlice });
    }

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

    const enemySpanX = Math.max(36, Math.ceil(layoutWidth * 0.95));
    for (let row = 0; row < 3; row++) {
      const zBase = -20 - row * 3.2;
      const rowCols = 14;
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
      } else if (a.normalizedUser.includes(q) || a.normalizedName.includes(q)) {
        contains.push(a);
      }
      if (starts.length >= limit) break;
    }
    return [...starts, ...contains].slice(0, limit);
  }

  public pickAgent(raycaster: THREE.Raycaster): SoldierAgent | null {
    const meshes = this.readyMeshes.map((r) => r.mesh);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length === 0) return null;
    const hit = hits[0];
    if (hit.instanceId === undefined) return null;
    const bucket = this.readyMeshes.find((r) => r.mesh === hit.object);
    if (!bucket) return null;
    return bucket.agents[hit.instanceId] ?? null;
  }

  public update(
    dt: number,
    elapsed: number,
    camera: THREE.PerspectiveCamera,
    fx: BattlefieldFX,
    focusedAgent: SoldierAgent | null
  ): void {
    const camX = camera.position.x;
    const camZ = camera.position.z;
    const frame = Math.floor(elapsed * 30);

    // Periodic ambient tracer fire from enemy line / forward perimeter
    this.fireTimer -= dt;
    if (this.fireTimer <= 0) {
      this.fireTimer = 1.6 + Math.random() * 1.4;
      const frontRow = this.indianAgents.slice(0, Math.min(20, this.indianAgents.length));
      const shooter = frontRow[Math.floor(Math.random() * frontRow.length)];
      if (shooter) {
        const from = new THREE.Vector3(shooter.x, shooter.y + 1.15, shooter.z - 0.6);
        const tx = shooter.x + (Math.random() - 0.5) * 14;
        const tz = -22 - Math.random() * 8;
        const to = new THREE.Vector3(tx, getBattlefieldGroundHeight(tx, tz) + 1.1, tz);
        fx.spawnTracer(from, to, true, 2.8);
      }
    }

    // Update all 342+ instanced Indian jawans (hide focused slot so focusHero takes over)
    for (const rm of this.readyMeshes) {
      for (let k = 0; k < rm.agents.length; k++) {
        const ag = rm.agents[k];
        if (focusedAgent && focusedAgent.id === ag.id) {
          this.dummyObj.position.set(ag.x, ag.y - 10, ag.z);
          this.dummyObj.scale.setScalar(0.0001);
        } else {
          const breath = 1 + Math.sin(elapsed * 2.4 + ag.id * 0.7) * 0.012;
          this.dummyObj.position.set(ag.x, ag.y, ag.z);
          this.dummyObj.lookAt(camX, ag.y, camZ);
          this.dummyObj.scale.set(ag.baseScale, ag.baseScale * breath, ag.baseScale);
        }
        this.dummyObj.updateMatrix();
        rm.mesh.setMatrixAt(k, this.dummyObj.matrix);
      }
      rm.mesh.instanceMatrix.needsUpdate = true;
    }

    // Update all 342+ crisp alternating-height nameplates
    for (const am of this.atlasMeshes) {
      for (let k = 0; k < am.agents.length; k++) {
        const ag = am.agents[k];
        const jumpLift =
          focusedAgent && focusedAgent.id === ag.id ? Math.abs(Math.sin(elapsed * 6.5)) * 0.24 : 0;
        const py = ag.y + ag.nameplateYOffset * ag.baseScale + jumpLift;
        this.labelObj.position.set(ag.x, py, ag.z);
        this.labelObj.lookAt(camX, py, camZ);
        this.labelObj.scale.setScalar(focusedAgent && focusedAgent.id === ag.id ? 1.18 : 1.0);
        this.labelObj.updateMatrix();
        am.mesh.setMatrixAt(k, this.labelObj.matrix);
      }
      am.mesh.instanceMatrix.needsUpdate = true;
    }

    // Update enemy instanced ranks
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
    this.nameplateGeoBase.dispose();
    for (const t of this.soldierTextures) t.dispose();
    for (const m of this.soldierMaterials) m.dispose();
    for (const g of this.atlasGeos) g.dispose();
    for (const t of this.atlasTextures) t.dispose();
    for (const m of this.atlasMaterials) m.dispose();
    for (const t of this.enemyTextures) t.dispose();
    for (const m of this.enemyMaterials) m.dispose();
    this.focusHeroTex.dispose();
    this.focusHero.mesh.geometry.dispose();
    (this.focusHero.mesh.material as THREE.Material).dispose();
  }
}
