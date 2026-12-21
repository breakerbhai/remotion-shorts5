// Verification, zero-overlap crowd checks & camera framing assertions for Day3IndiaKiFauj
// Reuses Day 2's exact check suite adapted to Day 3's 1590-frame timeline.
import * as THREE from "three";
import npcsData from "../../data/npcs.json";
import { CHARACTER_RADIUS, computeCrowdLayout, type NpcEntry } from "../day2india/crowdLayout";
import {
  CUTS,
  DAY3_INDIA_FPS,
  DAY3_INDIA_FRAMES,
  ENEMY_CHINA_TANK_POS,
  ENEMY_PAK_TANK_POS,
  LAUNCHPAD_POS,
  day3Camera,
} from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day3Camera>,
  worldPt: [number, number, number]
): { x: number; y: number; z: number } {
  const cam = new THREE.PerspectiveCamera(camState.fov, 1080 / 1920, 0.1, 450);
  cam.position.set(...camState.pos);
  cam.lookAt(...camState.target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...worldPt).project(cam);
  return { x: Number(v.x.toFixed(3)), y: Number(v.y.toFixed(3)), z: Number(v.z.toFixed(3)) };
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`CHECK FAILED: ${msg}`);
}

// 1. Timeline & Audio Lock Verification
assert(DAY3_INDIA_FPS === 30, "FPS must be 30");
assert(DAY3_INDIA_FRAMES === 1590, `Frames must be 1590, got ${DAY3_INDIA_FRAMES}`);
assert(VO_RMS.length === DAY3_INDIA_FRAMES, `VO_RMS length ${VO_RMS.length} !== ${DAY3_INDIA_FRAMES}`);
assert(CUTS.S7_END === DAY3_INDIA_FRAMES, "Scene 7 must end at 1590");

// 2. Crowd Layout, Zero-Overlap & Dynamic Expansion Verification (exact Day 2 layout)
const npcs = npcsData as NpcEntry[];
const plan = computeCrowdLayout(npcs);

assert(plan.totalCount === 342, `Expected 342 NPCs from npcs.json, got ${plan.totalCount}`);
assert(plan.spacingX >= 2.2 * CHARACTER_RADIUS, `SPACING_X ${plan.spacingX} < 2.2 * CHARACTER_RADIUS`);
assert(plan.spacingZ >= 2.8 * CHARACTER_RADIUS, `SPACING_Z ${plan.spacingZ} < 2.8 * CHARACTER_RADIUS`);
assert(
  plan.minDistance >= plan.requiredClearance,
  `Overlap detected! minDistance=${plan.minDistance.toFixed(3)} < requiredClearance=${plan.requiredClearance.toFixed(3)}`
);

// 3. Camera Framing Checks across Scenes
const s2Cam = day3Camera(270);
const frontRowCenter = projectNDC(s2Cam, [0, 1.5, plan.minZ]);
assert(Math.abs(frontRowCenter.x) < 0.8 && Math.abs(frontRowCenter.y) < 0.9, `S2 crowd framing off: ${JSON.stringify(frontRowCenter)}`);

const s3Cam = day3Camera(450);
const padNdc = projectNDC(s3Cam, [LAUNCHPAD_POS[0], 2.1, LAUNCHPAD_POS[1]]);
assert(Math.abs(padNdc.x) < 0.5 && Math.abs(padNdc.y) < 0.5, `S3 launchpad off-center: ${JSON.stringify(padNdc)}`);

const s4PakCam = day3Camera(580);
const pakTankNdc = projectNDC(s4PakCam, [ENEMY_PAK_TANK_POS[0], 1.2, ENEMY_PAK_TANK_POS[1]]);
const s4ChinaCam = day3Camera(720);
const chinaTankNdc = projectNDC(s4ChinaCam, [ENEMY_CHINA_TANK_POS[0], 1.2, ENEMY_CHINA_TANK_POS[1]]);
assert(
  Math.abs(pakTankNdc.x) < 0.75 && Math.abs(chinaTankNdc.x) < 0.75,
  `S4 must frame enemy tanks cleanly: ${JSON.stringify({ pakTankNdc, chinaTankNdc })}`
);

console.log("VERIFICATION PASSED — Day3IndiaKiFauj (Day 1/Day 2 layout):", {
  totalNPCs: plan.totalCount,
  minDistanceMeters: Number(plan.minDistance.toFixed(3)),
  frontRowCenter,
  padNdc,
  pakTankNdc,
  chinaTankNdc,
});
