// Verification, zero-overlap crowd checks & 9:16 camera framing assertions for Day3IndiaKiFauj
// Runs in Node via esbuild (zero Chromium).
import * as THREE from "three";
import followersData from "../../data/followers.json";
import { computeBattlefieldArmyPlan } from "./crowdLayout";
import { CUTS, DAY3_INDIA_FPS, DAY3_INDIA_FRAMES, day3Camera } from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day3Camera>,
  worldPt: [number, number, number]
): { x: number; y: number; z: number } {
  const cam = new THREE.PerspectiveCamera(camState.fov, 1080 / 1920, 0.8, 2200);
  cam.position.set(...camState.pos);
  cam.lookAt(...camState.target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...worldPt).project(cam);
  return { x: Number(v.x.toFixed(3)), y: Number(v.y.toFixed(3)), z: v.z };
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`CHECK FAILED: ${msg}`);
}

// 1. Timeline & Audio Lock
assert(DAY3_INDIA_FPS === 30, "FPS must be 30");
assert(DAY3_INDIA_FRAMES === 1590, `Frames must be 1590, got ${DAY3_INDIA_FRAMES}`);
assert(VO_RMS.length === DAY3_INDIA_FRAMES, `VO_RMS length ${VO_RMS.length} !== ${DAY3_INDIA_FRAMES}`);
assert(CUTS.S5_END === DAY3_INDIA_FRAMES, "S5_END must equal 1590");

// 2. Dynamic followers.json Mapping & Ground Scale
const usernames = followersData as string[];
const plan = computeBattlefieldArmyPlan(usernames);

assert(plan.totalFollowers === usernames.length, "Every single follower must be mapped");
assert(plan.totalFollowers >= 10000, `Expected 10,000+ followers, got ${plan.totalFollowers}`);
assert(plan.friendlyCols >= 100 && plan.friendlyRows >= 100, `Expected 100+ x 100+ grid, got ${plan.friendlyRows}x${plan.friendlyCols}`);
assert(plan.minFriendlyDistance >= 2.2, `Friendly overlap detected: minDist=${plan.minFriendlyDistance.toFixed(3)}`);
assert(plan.noMansLandDepth >= 40 && plan.noMansLandDepth <= 60, `No-Man's-Land depth ${plan.noMansLandDepth} outside 40..60`);
assert(plan.totalEnemies >= 8000 && plan.totalEnemies <= 10000, `Enemy count ${plan.totalEnemies} outside 8000..10000`);
assert(plan.groundWidth >= 500 && plan.groundDepth >= 800, `Ground ${plan.groundWidth}x${plan.groundDepth} below 500x800`);

// 3. 9:16 Camera Framing Assertions
const s1Cam = day3Camera(90);
const frontMid = projectNDC(s1Cam, [0, 1.5, plan.friendlyMinZ]);
assert(Math.abs(frontMid.x) < 0.75 && Math.abs(frontMid.y) < 0.75, `S1 frontline framing off: ${JSON.stringify(frontMid)}`);

const climaxCam = day3Camera(1589);
const corners: Array<[string, [number, number, number]]> = [
  ["friendlyNearLeft", [plan.friendlyMinX, 0, plan.friendlyMinZ]],
  ["friendlyNearRight", [plan.friendlyMaxX, 0, plan.friendlyMinZ]],
  ["friendlyBackLeft", [plan.friendlyMinX, 0, plan.friendlyMaxZ]],
  ["friendlyBackRight", [plan.friendlyMaxX, 0, plan.friendlyMaxZ]],
  ["enemyFrontLeft", [plan.enemyMinX, 0, plan.enemyMaxZ]],
  ["enemyFrontRight", [plan.enemyMaxX, 0, plan.enemyMaxZ]],
  ["enemyBackLeft", [plan.enemyMinX, 0, plan.enemyMinZ]],
  ["enemyBackRight", [plan.enemyMaxX, 0, plan.enemyMinZ]],
];

const cornerNdc: Record<string, { x: number; y: number; z: number }> = {};
for (const [label, pt] of corners) {
  const ndc = projectNDC(climaxCam, pt);
  cornerNdc[label] = ndc;
  assert(
    Math.abs(ndc.x) <= 0.94 && Math.abs(ndc.y) <= 0.94 && ndc.z < 1.0,
    `Climax wide shot clipped ${label} in 9:16 frame: ${JSON.stringify(ndc)}`
  );
}

console.log("VERIFICATION PASSED — Day3IndiaKiFauj:", {
  totalFollowers: plan.totalFollowers,
  friendlyGrid: `${plan.friendlyRows} rows x ${plan.friendlyCols} cols`,
  minFriendlyDistanceMeters: Number(plan.minFriendlyDistance.toFixed(3)),
  noMansLandDepthMeters: plan.noMansLandDepth,
  totalEnemies: plan.totalEnemies,
  enemyGrid: `${plan.enemyRows} rows x ${plan.enemyCols} cols`,
  groundSizeMeters: `${plan.groundWidth} x ${plan.groundDepth}`,
  climaxCornerNDC: cornerNdc,
});
