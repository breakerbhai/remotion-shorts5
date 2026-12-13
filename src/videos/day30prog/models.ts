// Deterministic CC0 Kenney GLB Asset Loader for Day30Progression
// Uses Remotion delayRender/continueRender so all GLBs + Textures/colormap.png load before frame 0.
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { staticFile } from "remotion";

export const MODEL_PATHS = {
  // Trains & tracks
  locoA: "models/train/train-locomotive-a.glb",
  locoPass: "models/train/train-locomotive-passenger-a.glb",
  coalCar: "models/train/train-carriage-coal.glb",
  boxCar: "models/train/train-carriage-box.glb",
  trackDetailed: "models/train/track-detailed.glb",
  railStraight: "models/train/railroad-rail-straight.glb",
  // Nature & autumn
  treeFall: "models/nature/tree_default_fall.glb",
  treeFatFall: "models/nature/tree_fat_fall.glb",
  treePine: "models/nature/tree_pineDefaultA.glb",
  rockLarge: "models/nature/rock_largeA.glb",
  fencePlanks: "models/nature/fence_planks.glb",
  cliffCave: "models/nature/cliff_cave_rock.glb",
  // Winter / snow / lanterns / benches
  treeSnowA: "models/holiday/tree-snow-a.glb",
  treeSnowB: "models/holiday/tree-snow-b.glb",
  snowFlatLarge: "models/holiday/snow-flat-large.glb",
  snowPile: "models/holiday/snow-pile.glb",
  holidayLantern: "models/holiday/lantern.glb",
  bench: "models/holiday/bench.glb",
  // Station / lamps / platform
  lightpostSingle: "models/graveyard/lightpost-single.glb",
  lightpostDouble: "models/graveyard/lightpost-double.glb",
  stationFloor: "models/coaster/station.glb",
  stationFence: "models/coaster/station-fence.glb",
  // Military / vehicles
  truck: "models/car/truck.glb",
  turret: "models/tower-defense/weapon-turret.glb",
  cannon: "models/tower-defense/weapon-cannon.glb",
} as const;

export type ModelKey = keyof typeof MODEL_PATHS;
export type LoadedModels = Record<ModelKey, THREE.Group>;

const cache = new Map<ModelKey, THREE.Group>();

export async function preloadAllModels(): Promise<LoadedModels> {
  const loader = new GLTFLoader();
  const entries = Object.entries(MODEL_PATHS) as [ModelKey, string][];

  await Promise.all(
    entries.map(async ([key, relPath]) => {
      if (cache.has(key)) return;
      const gltf = await loader.loadAsync(staticFile(relPath));
      gltf.scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (mat && "roughness" in mat) {
              const std = mat as THREE.MeshStandardMaterial;
              std.roughness = Math.max(0.45, std.roughness ?? 0.7);
              if (std.map) {
                std.map.colorSpace = THREE.SRGBColorSpace;
                std.map.needsUpdate = true;
              }
            }
          }
        }
      });
      cache.set(key, gltf.scene);
    }),
  );

  const out = {} as LoadedModels;
  for (const [k] of entries) {
    out[k] = cache.get(k)!;
  }
  return out;
}

export interface PlaceOpts {
  x?: number;
  y?: number;
  z?: number;
  rx?: number;
  ry?: number;
  rz?: number;
  scale?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  groundY?: number;
}

/**
 * Clones a preloaded CC0 model and grounds its bounding box bottom cleanly at groundY (default 0).
 */
export function spawnModel(models: LoadedModels, key: ModelKey, opts: PlaceOpts = {}): THREE.Group {
  const src = models[key];
  const clone = src.clone(true);
  const wrap = new THREE.Group();
  wrap.add(clone);

  const sc = opts.scale ?? 1;
  clone.scale.set(opts.sx ?? sc, opts.sy ?? sc, opts.sz ?? sc);
  clone.rotation.set(opts.rx ?? 0, opts.ry ?? 0, opts.rz ?? 0);

  // Measure world box after scale/rotation to ground min.y flush onto groundY
  wrap.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const baseY = opts.groundY ?? 0;
  if (Number.isFinite(box.min.y)) {
    clone.position.y += baseY - box.min.y;
  }
  if (opts.y !== undefined) {
    clone.position.y += opts.y;
  }

  wrap.position.set(opts.x ?? 0, 0, opts.z ?? 0);
  wrap.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });
  return wrap;
}
