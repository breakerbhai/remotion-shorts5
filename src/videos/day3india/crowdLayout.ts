// High-performance InstancedMesh formation builder & Dynamic LOD nameplates for Day3IndiaKiFauj
// Maps EVERY entry in src/data/followers.json (10,406 followers) to an individual 3D soldier unit
// on our side, plus 9,000 dark-themed opponent soldiers across a 54-unit No-Man's-Land.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export interface SoldierSlot {
  index: number;
  username: string;
  row: number;
  col: number;
  x: number;
  y: number;
  z: number;
  scale: number;
  yaw: number;
  nameplateYOffset: number;
}

export interface BattlefieldArmyPlan {
  friendlySlots: SoldierSlot[];
  enemySlots: Array<{ x: number; y: number; z: number; scale: number; yaw: number }>;
  totalFollowers: number;
  totalEnemies: number;
  friendlyRows: number;
  friendlyCols: number;
  enemyRows: number;
  enemyCols: number;
  spacingX: number;
  spacingZ: number;
  minFriendlyDistance: number;
  noMansLandDepth: number;
  friendlyMinX: number;
  friendlyMaxX: number;
  friendlyMinZ: number;
  friendlyMaxZ: number;
  enemyMinX: number;
  enemyMaxX: number;
  enemyMinZ: number;
  enemyMaxZ: number;
  groundWidth: number;
  groundDepth: number;
  groundCenterZ: number;
}

export const FRIENDLY_SPACING_X = 2.6;
export const FRIENDLY_SPACING_Z = 2.6;
export const ENEMY_SPACING_X = 2.65;
export const ENEMY_SPACING_Z = 2.65;
export const FRIENDLY_FRONT_Z = 26.0;
export const ENEMY_FRONT_Z = -28.0; // 54-unit No-Man's-Land (40..60 range)
export const ENEMY_ARMY_COUNT = 9000;

function seeded(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Deterministic terrain elevation: flat disciplined parade zone inside both army grids
 * with rugged dunes/ridges in No-Man's-Land and outer flanks.
 */
export function getDay3GroundHeight(x: number, z: number): number {
  // Smooth ridge rise on far flanks beyond |x| > 142
  const flankDist = Math.max(0, Math.abs(x) - 142);
  const flankRise = Math.min(18, flankDist * 0.14) + Math.sin(x * 0.05) * Math.cos(z * 0.04) * (flankDist > 0 ? 1.8 : 0);

  // Subtle trench depression inside No-Man's-Land (-22 < z < 20)
  const inNoMans = z > -22 && z < 20;
  let trenchOffset = 0;
  if (inNoMans) {
    const centerBell = Math.exp(-Math.pow((z + 1) / 8.5, 2));
    trenchOffset = -0.65 * centerBell + Math.sin(x * 0.25 + z * 0.35) * 0.18;
  }

  return flankRise + trenchOffset;
}

/**
 * Computes non-overlapping 100+ x 100+ grid for all followers in followers.json
 * and an equally massive 9,000-unit opponent army across No-Man's-Land.
 */
export function computeBattlefieldArmyPlan(usernames: readonly string[]): BattlefieldArmyPlan {
  const totalFollowers = usernames.length;
  const friendlyCols = Math.max(100, Math.ceil(Math.sqrt(totalFollowers)));
  const friendlyRows = Math.ceil(totalFollowers / friendlyCols);

  const friendlySlots: SoldierSlot[] = new Array(totalFollowers);

  for (let i = 0; i < totalFollowers; i++) {
    const row = Math.floor(i / friendlyCols);
    const col = i % friendlyCols;
    const rowItems = row === friendlyRows - 1 ? totalFollowers - row * friendlyCols : friendlyCols;
    const rowSpan = (rowItems - 1) * FRIENDLY_SPACING_X;
    const stagger = row % 2 === 1 ? FRIENDLY_SPACING_X * 0.35 : -FRIENDLY_SPACING_X * 0.175;
    const x = -rowSpan * 0.5 + col * FRIENDLY_SPACING_X + stagger;
    const z = FRIENDLY_FRONT_Z + row * FRIENDLY_SPACING_Z;
    const y = getDay3GroundHeight(x, z);

    friendlySlots[i] = {
      index: i,
      username: usernames[i],
      row,
      col,
      x,
      y,
      z,
      scale: 0.96 + seeded(i, 11) * 0.08,
      yaw: (seeded(i, 23) - 0.5) * 0.12, // Facing -Z (toward enemy) with tiny natural variance
      nameplateYOffset: 2.28 + (row % 2) * 0.34 + (col % 2) * 0.1,
    };
  }

  const enemyCols = 100;
  const enemyRows = Math.ceil(ENEMY_ARMY_COUNT / enemyCols);
  const enemySlots: Array<{ x: number; y: number; z: number; scale: number; yaw: number }> = new Array(ENEMY_ARMY_COUNT);

  for (let i = 0; i < ENEMY_ARMY_COUNT; i++) {
    const row = Math.floor(i / enemyCols);
    const col = i % enemyCols;
    const rowSpan = (enemyCols - 1) * ENEMY_SPACING_X;
    const stagger = row % 2 === 1 ? ENEMY_SPACING_X * 0.35 : -ENEMY_SPACING_X * 0.175;
    const x = -rowSpan * 0.5 + col * ENEMY_SPACING_X + stagger;
    const z = ENEMY_FRONT_Z - row * ENEMY_SPACING_Z;
    const y = getDay3GroundHeight(x, z);

    enemySlots[i] = {
      x,
      y,
      z,
      scale: 0.97 + seeded(i, 41) * 0.08,
      yaw: Math.PI + (seeded(i, 53) - 0.5) * 0.12, // Facing +Z (toward Indian Army)
    };
  }

  let friendlyMinX = Infinity, friendlyMaxX = -Infinity, friendlyMinZ = Infinity, friendlyMaxZ = -Infinity;
  for (const s of friendlySlots) {
    if (s.x < friendlyMinX) friendlyMinX = s.x;
    if (s.x > friendlyMaxX) friendlyMaxX = s.x;
    if (s.z < friendlyMinZ) friendlyMinZ = s.z;
    if (s.z > friendlyMaxZ) friendlyMaxZ = s.z;
  }

  let enemyMinX = Infinity, enemyMaxX = -Infinity, enemyMinZ = Infinity, enemyMaxZ = -Infinity;
  for (const e of enemySlots) {
    if (e.x < enemyMinX) enemyMinX = e.x;
    if (e.x > enemyMaxX) enemyMaxX = e.x;
    if (e.z < enemyMinZ) enemyMinZ = e.z;
    if (e.z > enemyMaxZ) enemyMaxZ = e.z;
  }

  // Verify minimum pairwise distance on the front 300 friendly slots (deterministic grid guarantees all rows match)
  let minFriendlyDistance = Infinity;
  const checkLimit = Math.min(friendlySlots.length, friendlyCols * 3);
  for (let i = 0; i < checkLimit; i++) {
    for (let j = i + 1; j < checkLimit; j++) {
      const d = Math.hypot(friendlySlots[i].x - friendlySlots[j].x, friendlySlots[i].z - friendlySlots[j].z);
      if (d < minFriendlyDistance) minFriendlyDistance = d;
    }
  }

  const totalSpanX = Math.max(friendlyMaxX - friendlyMinX, enemyMaxX - enemyMinX);
  const totalSpanZ = friendlyMaxZ - enemyMinZ;
  const groundWidth = Math.max(540, Math.ceil(totalSpanX + 340));
  const groundDepth = Math.max(840, Math.ceil(totalSpanZ + 320));
  const groundCenterZ = (friendlyMaxZ + enemyMinZ) * 0.5;

  return {
    friendlySlots,
    enemySlots,
    totalFollowers,
    totalEnemies: ENEMY_ARMY_COUNT,
    friendlyRows,
    friendlyCols,
    enemyRows,
    enemyCols,
    spacingX: FRIENDLY_SPACING_X,
    spacingZ: FRIENDLY_SPACING_Z,
    minFriendlyDistance,
    noMansLandDepth: FRIENDLY_FRONT_Z - ENEMY_FRONT_Z,
    friendlyMinX,
    friendlyMaxX,
    friendlyMinZ,
    friendlyMaxZ,
    enemyMinX,
    enemyMaxX,
    enemyMinZ,
    enemyMaxZ,
    groundWidth,
    groundDepth,
    groundCenterZ,
  };
}

function paintGeo(geo: THREE.BufferGeometry, hexColor: string): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const count = g.getAttribute("position").count;
  const col = new THREE.Color(hexColor);
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    colors[i * 3 + 0] = col.r;
    colors[i * 3 + 1] = col.g;
    colors[i * 3 + 2] = col.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  return g;
}

function makePart(
  geo: THREE.BufferGeometry,
  colorHex: string,
  tx: number,
  ty: number,
  tz: number,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.BufferGeometry {
  if (rx !== 0) geo.rotateX(rx);
  if (ry !== 0) geo.rotateY(ry);
  if (rz !== 0) geo.rotateZ(rz);
  geo.translate(tx, ty, tz);
  return paintGeo(geo, colorHex);
}

interface SoldierGeometrySet {
  bodyGeo: THREE.BufferGeometry;
  helmetGeo: THREE.BufferGeometry;
  weaponGeo: THREE.BufferGeometry;
}

/**
 * Builds 3 efficient merged tactical 3D geometries (body, helmet/head, assault rifle)
 * facing -Z at origin y=0. Only ~130 tris total per soldier for ultra-fast InstancedMesh rendering.
 */
function buildTacticalSoldierGeometries(palette: {
  uniform: string;
  vest: string;
  boots: string;
  skin: string;
  helmet: string;
  visor: string;
  rifleMetal: string;
  rifleStock: string;
}): SoldierGeometrySet {
  const bodyParts: THREE.BufferGeometry[] = [
    // Boots
    makePart(new THREE.BoxGeometry(0.16, 0.16, 0.28), palette.boots, -0.14, 0.08, -0.02),
    makePart(new THREE.BoxGeometry(0.16, 0.16, 0.28), palette.boots, 0.14, 0.08, -0.02),
    // Legs (combat trousers)
    makePart(new THREE.BoxGeometry(0.17, 0.72, 0.20), palette.uniform, -0.14, 0.50, 0),
    makePart(new THREE.BoxGeometry(0.17, 0.72, 0.20), palette.uniform, 0.14, 0.50, 0),
    // Lower torso / belt
    makePart(new THREE.BoxGeometry(0.42, 0.16, 0.24), palette.boots, 0, 0.90, 0),
    // Upper torso + tactical plate-carrier vest
    makePart(new THREE.BoxGeometry(0.46, 0.48, 0.28), palette.uniform, 0, 1.20, 0),
    makePart(new THREE.BoxGeometry(0.40, 0.40, 0.31), palette.vest, 0, 1.22, -0.01),
    // Backpack / gear rig
    makePart(new THREE.BoxGeometry(0.32, 0.38, 0.14), palette.vest, 0, 1.22, 0.19),
    // Arms angled forward holding rifle
    makePart(new THREE.BoxGeometry(0.14, 0.42, 0.15), palette.uniform, -0.29, 1.22, -0.08, 0.55, 0, -0.15),
    makePart(new THREE.BoxGeometry(0.14, 0.42, 0.15), palette.uniform, 0.28, 1.20, -0.10, 0.68, 0, 0.22),
    // Gloved hands
    makePart(new THREE.BoxGeometry(0.10, 0.10, 0.10), palette.skin, -0.12, 1.12, -0.26),
    makePart(new THREE.BoxGeometry(0.10, 0.10, 0.10), palette.skin, 0.10, 1.10, -0.24),
  ];

  const helmetParts: THREE.BufferGeometry[] = [
    // Neck + head
    makePart(new THREE.BoxGeometry(0.22, 0.24, 0.22), palette.skin, 0, 1.56, -0.01),
    // Ballistic helmet dome & rim
    makePart(new THREE.BoxGeometry(0.29, 0.18, 0.31), palette.helmet, 0, 1.69, 0.01),
    makePart(new THREE.BoxGeometry(0.25, 0.08, 0.27), palette.helmet, 0, 1.79, 0.01),
    // Tactical visor / NVG brow bar
    makePart(new THREE.BoxGeometry(0.24, 0.06, 0.08), palette.visor, 0, 1.66, -0.15),
  ];

  const weaponParts: THREE.BufferGeometry[] = [
    // Rifle receiver + handguard angled across chest pointing forward-left
    makePart(new THREE.BoxGeometry(0.06, 0.09, 0.56), palette.rifleMetal, 0.0, 1.13, -0.27, 0.18, 0.48, 0),
    // Stock
    makePart(new THREE.BoxGeometry(0.05, 0.10, 0.22), palette.rifleStock, 0.16, 1.16, -0.14, 0.18, 0.48, 0),
    // Barrel
    makePart(new THREE.BoxGeometry(0.03, 0.03, 0.38), palette.rifleMetal, -0.20, 1.07, -0.58, 0.18, 0.48, 0),
    // Magazine
    makePart(new THREE.BoxGeometry(0.04, 0.16, 0.07), palette.rifleStock, -0.02, 1.02, -0.32, 0.32, 0.48, 0),
  ];

  const bodyGeo = mergeGeometries(bodyParts, false);
  const helmetGeo = mergeGeometries(helmetParts, false);
  const weaponGeo = mergeGeometries(weaponParts, false);

  for (const p of bodyParts) p.dispose();
  for (const p of helmetParts) p.dispose();
  for (const p of weaponParts) p.dispose();

  return { bodyGeo, helmetGeo, weaponGeo };
}

function createBreathingMaterial(
  timeUniform: { value: number },
  roughness: number,
  metalness: number,
  cacheKey: string
): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness,
    metalness,
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uBreathTime = timeUniform;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uBreathTime;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        float bPhase = instanceMatrix[3][0] * 0.65 + instanceMatrix[3][2] * 0.45;
        float upperWeight = clamp((position.y - 0.85) * 1.1, 0.0, 1.0);
        transformed.y += sin(uBreathTime * 2.5 + bPhase) * 0.018 * upperWeight;`
      );
  };
  mat.customProgramCacheKey = () => cacheKey;
  return mat;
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

export interface Day3ArmiesHandle {
  group: THREE.Group;
  update: (camera: THREE.PerspectiveCamera, frame: number) => void;
  dispose: () => void;
}

/**
 * Instantiates 10,406 Indian Army soldiers + 9,000 Opponent Army soldiers using 6 InstancedMesh
 * draw calls + Dynamic LOD floating nameplates for front rows & camera-nearest soldiers.
 */
export function createInstancedArmies(plan: BattlefieldArmyPlan): Day3ArmiesHandle {
  const group = new THREE.Group();
  group.name = "Day3InstancedArmies";

  const breathTime = { value: 0 };

  const indianSet = buildTacticalSoldierGeometries({
    uniform: "#4B5320",
    vest: "#363D17",
    boots: "#1D1B18",
    skin: "#B98560",
    helmet: "#3E451E",
    visor: "#121416",
    rifleMetal: "#24282E",
    rifleStock: "#141619",
  });

  const enemySet = buildTacticalSoldierGeometries({
    uniform: "#232830",
    vest: "#14171D",
    boots: "#0D0F12",
    skin: "#7A6A60",
    helmet: "#16191F",
    visor: "#991B1B",
    rifleMetal: "#1A1D22",
    rifleStock: "#0F1114",
  });

  const indianMat = createBreathingMaterial(breathTime, 0.84, 0.14, "day3-indian-soldier-v1");
  const enemyMat = createBreathingMaterial(breathTime, 0.78, 0.24, "day3-enemy-soldier-v1");

  const makeArmyBatches = (
    set: SoldierGeometrySet,
    mat: THREE.MeshStandardMaterial,
    slots: ReadonlyArray<{ x: number; y: number; z: number; scale: number; yaw: number }>,
    castShadow: boolean
  ) => {
    const count = slots.length;
    const body = new THREE.InstancedMesh(set.bodyGeo, mat, count);
    const helmet = new THREE.InstancedMesh(set.helmetGeo, mat, count);
    const weapon = new THREE.InstancedMesh(set.weaponGeo, mat, count);

    body.castShadow = castShadow;
    body.receiveShadow = true;
    helmet.castShadow = castShadow;
    weapon.castShadow = false;
    body.frustumCulled = false;
    helmet.frustumCulled = false;
    weapon.frustumCulled = false;

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const s = slots[i];
      dummy.position.set(s.x, s.y, s.z);
      dummy.rotation.set(0, s.yaw, 0);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);
      helmet.setMatrixAt(i, dummy.matrix);
      weapon.setMatrixAt(i, dummy.matrix);
    }
    body.instanceMatrix.needsUpdate = true;
    helmet.instanceMatrix.needsUpdate = true;
    weapon.instanceMatrix.needsUpdate = true;

    group.add(body, helmet, weapon);
    return [body, helmet, weapon] as const;
  };

  makeArmyBatches(indianSet, indianMat, plan.friendlySlots, true);
  makeArmyBatches(enemySet, enemyMat, plan.enemySlots, false);

  // Dynamic LOD Nameplates: crisp 512x128 pills packed into 2048x2048 atlases ONLY for the front 3 rows
  // (closest to camera in Scene 1 close-up & Scene 2 start), hidden cleanly beyond 54m or altitude > 36m.
  const frontRowSlots = plan.friendlySlots.filter((s) => s.row < 3);
  const ATLAS_COLS = 4;
  const ATLAS_ROWS = 16;
  const CELL_W = 512;
  const CELL_H = 128;
  const PER_ATLAS = ATLAS_COLS * ATLAS_ROWS; // 64
  const ATLAS_W = ATLAS_COLS * CELL_W;
  const ATLAS_H = ATLAS_ROWS * CELL_H;

  const nameplateGeoBase = new THREE.PlaneGeometry(1.88, 0.47);
  const atlasGeos: THREE.BufferGeometry[] = [];
  const atlasTextures: THREE.CanvasTexture[] = [];
  const atlasMaterials: THREE.MeshBasicMaterial[] = [];
  const atlasMeshes: Array<{ mesh: THREE.InstancedMesh; slots: SoldierSlot[] }> = [];

  const numAtlases = Math.ceil(frontRowSlots.length / PER_ATLAS);
  for (let a = 0; a < numAtlases; a++) {
    const startIdx = a * PER_ATLAS;
    const endIdx = Math.min(frontRowSlots.length, startIdx + PER_ATLAS);
    const slice = frontRowSlots.slice(startIdx, endIdx);
    const count = slice.length;

    const canvas = document.createElement("canvas");
    canvas.width = ATLAS_W;
    canvas.height = ATLAS_H;
    const ctx = canvas.getContext("2d")!;
    ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);

    const uvRects = new Float32Array(count * 4);
    for (let k = 0; k < count; k++) {
      const slot = slice[k];
      const col = k % ATLAS_COLS;
      const row = Math.floor(k / ATLAS_COLS);
      const px = col * CELL_W;
      const py = row * CELL_H;

      const pad = 10;
      const bw = CELL_W - pad * 2;
      const bh = CELL_H - pad * 2;

      ctx.fillStyle = "rgba(10, 12, 16, 0.86)";
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 4;
      drawRoundedPill(ctx, px + pad, py + pad, bw, bh, 18);
      ctx.fill();
      ctx.stroke();

      // Tricolor tactical stripe on left edge
      ctx.fillStyle = "#FF9933";
      ctx.fillRect(px + pad + 16, py + pad + 18, 8, (bh - 36) / 3);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(px + pad + 16, py + pad + 18 + (bh - 36) / 3, 8, (bh - 36) / 3);
      ctx.fillStyle = "#138808";
      ctx.fillRect(px + pad + 16, py + pad + 18 + ((bh - 36) * 2) / 3, 8, (bh - 36) / 3);

      ctx.fillStyle = "#F8FAFC";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "900 32px Arial, sans-serif";
      ctx.fillText(`@${slot.username}`.slice(0, 22), px + CELL_W * 0.5 + 10, py + CELL_H * 0.41, bw - 56);

      ctx.fillStyle = "#FACC15";
      ctx.font = "700 20px Arial, sans-serif";
      ctx.fillText(`FAUJI #${slot.index + 1}`, px + CELL_W * 0.5 + 10, py + CELL_H * 0.72, bw - 56);

      uvRects[k * 4 + 0] = col / ATLAS_COLS;
      uvRects[k * 4 + 1] = 1 - (row + 1) / ATLAS_ROWS;
      uvRects[k * 4 + 2] = 1 / ATLAS_COLS;
      uvRects[k * 4 + 3] = 1 / ATLAS_ROWS;
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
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
    mat.customProgramCacheKey = () => "day3-nameplate-atlas-v1";
    atlasMaterials.push(mat);

    const im = new THREE.InstancedMesh(geo, mat, count);
    im.count = count;
    im.frustumCulled = false;
    group.add(im);
    atlasMeshes.push({ mesh: im, slots: slice });
  }

  const labelObj = new THREE.Object3D();

  const update = (camera: THREE.PerspectiveCamera, frame: number) => {
    breathTime.value = frame / 30;

    // Dynamic LOD: display crisp floating nameplates ONLY in low-altitude / frontline shots
    const camX = camera.position.x;
    const camY = camera.position.y;
    const camZ = camera.position.z;
    const showLabels = camY < 36.0;

    for (const am of atlasMeshes) {
      am.mesh.visible = showLabels;
      if (!showLabels) continue;

      for (let k = 0; k < am.slots.length; k++) {
        const s = am.slots[k];
        const dist = Math.hypot(s.x - camX, s.z - camZ);
        if (dist > 54.0) {
          labelObj.position.set(s.x, -100, s.z);
          labelObj.scale.setScalar(0.0001);
        } else {
          const fade = dist < 36 ? 1.0 : Math.max(0.001, 1 - (dist - 36) / 18);
          labelObj.position.set(s.x, s.y + s.nameplateYOffset * s.scale, s.z);
          labelObj.lookAt(camX, s.y + s.nameplateYOffset * s.scale, camZ);
          labelObj.scale.setScalar(fade);
        }
        labelObj.updateMatrix();
        am.mesh.setMatrixAt(k, labelObj.matrix);
      }
      am.mesh.instanceMatrix.needsUpdate = true;
    }
  };

  const dispose = () => {
    indianSet.bodyGeo.dispose();
    indianSet.helmetGeo.dispose();
    indianSet.weaponGeo.dispose();
    enemySet.bodyGeo.dispose();
    enemySet.helmetGeo.dispose();
    enemySet.weaponGeo.dispose();
    indianMat.dispose();
    enemyMat.dispose();
    nameplateGeoBase.dispose();
    for (const g of atlasGeos) g.dispose();
    for (const t of atlasTextures) t.dispose();
    for (const m of atlasMaterials) m.dispose();
  };

  return { group, update, dispose };
}
