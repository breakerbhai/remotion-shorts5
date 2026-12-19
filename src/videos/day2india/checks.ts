// Verification, zero-overlap crowd checks & camera framing assertions for Day2IndiaKiFauj
// Runs in Node via esbuild (zero Chromium).
import * as THREE from "three";
import npcsData from "../../data/npcs.json";
import { CHARACTER_RADIUS, computeCrowdLayout, type NpcEntry } from "./crowdLayout";
import {
  CUTS,
  DAY2_INDIA_FPS,
  DAY2_INDIA_FRAMES,
  ENEMY_CHINA_TANK_POS,
  ENEMY_PAK_TANK_POS,
  HERO_POS,
  LAUNCHPAD_POS,
  day2Camera,
} from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day2Camera>,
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
assert(DAY2_INDIA_FPS === 30, "FPS must be 30");
assert(DAY2_INDIA_FRAMES === 1696, `Frames must be 1696, got ${DAY2_INDIA_FRAMES}`);
assert(VO_RMS.length === DAY2_INDIA_FRAMES, `VO_RMS length ${VO_RMS.length} !== ${DAY2_INDIA_FRAMES}`);
assert(CUTS.S7_END === DAY2_INDIA_FRAMES, "Scene 7 must end at 1696");

// 2. Crowd Layout, Zero-Overlap & Dynamic Expansion Verification
const npcs = npcsData as NpcEntry[];
const plan = computeCrowdLayout(npcs);

assert(plan.totalCount === 342, `Expected 342 NPCs from npcs.json, got ${plan.totalCount}`);
assert(plan.spacingX >= 2.2 * CHARACTER_RADIUS, `SPACING_X ${plan.spacingX} < 2.2 * CHARACTER_RADIUS`);
assert(plan.spacingZ >= 2.8 * CHARACTER_RADIUS, `SPACING_Z ${plan.spacingZ} < 2.8 * CHARACTER_RADIUS`);
assert(
  plan.minDistance >= plan.requiredClearance,
  `Overlap detected! minDistance=${plan.minDistance.toFixed(3)} < requiredClearance=${plan.requiredClearance.toFixed(3)}`
);
assert(plan.campGroundWidth > plan.layoutWidth + 80, "Camp ground width must expand beyond crowd width");
assert(plan.campGroundDepth > plan.layoutDepth + 80, "Camp ground depth must expand beyond crowd depth");

// Verify alternating row nameplate Y offsets prevent 2D label collisions
const row0 = plan.slots.find((s) => s.row === 0 && s.col === 0)!;
const row1 = plan.slots.find((s) => s.row === 1 && s.col === 0)!;
assert(
  Math.abs(row0.nameplateYOffset - row1.nameplateYOffset) >= 0.3,
  "Adjacent rows must have alternating nameplate vertical offsets"
);

// 3. Camera Framing Checks across all 7 Scenes
const s2PakCam = day2Camera(290);
const pakTankNdc = projectNDC(s2PakCam, [ENEMY_PAK_TANK_POS[0], 1.2, ENEMY_PAK_TANK_POS[1]]);
const s2ChinaCam = day2Camera(400);
const chinaTankNdc = projectNDC(s2ChinaCam, [ENEMY_CHINA_TANK_POS[0], 1.2, ENEMY_CHINA_TANK_POS[1]]);
assert(
  Math.abs(pakTankNdc.x) < 0.75 && Math.abs(chinaTankNdc.x) < 0.75,
  `S2 must frame enemy tanks cleanly: ${JSON.stringify({ pakTankNdc, chinaTankNdc })}`
);

const s3Cam = day2Camera(550);
const frontRowCenter = projectNDC(s3Cam, [0, 1.5, plan.minZ]);
assert(Math.abs(frontRowCenter.x) < 0.8 && Math.abs(frontRowCenter.y) < 0.9, `S3 crowd framing off: ${JSON.stringify(frontRowCenter)}`);

const s5Cam = day2Camera(1080);
const padNdc = projectNDC(s5Cam, [LAUNCHPAD_POS[0], 2.1, LAUNCHPAD_POS[1]]);
assert(Math.abs(padNdc.x) < 0.5 && Math.abs(padNdc.y) < 0.5, `S5 launchpad off-center: ${JSON.stringify(padNdc)}`);

const s6Cam = day2Camera(1410);
const heroNdc = projectNDC(s6Cam, [HERO_POS[0], 1.5, HERO_POS[1]]);
assert(Math.abs(heroNdc.x) < 0.7 && Math.abs(heroNdc.y) < 0.7, `S6 hero framing off: ${JSON.stringify(heroNdc)}`);

// Verify loop continuity (Scene 7 ending matches frame 0 angle)
const startCam = day2Camera(0);
const endCam = day2Camera(DAY2_INDIA_FRAMES - 1);
const loopPosDelta = Math.hypot(
  startCam.pos[0] - endCam.pos[0],
  startCam.pos[1] - endCam.pos[1],
  startCam.pos[2] - endCam.pos[2]
);
assert(loopPosDelta < 0.8, `Loop end delta too large: ${loopPosDelta.toFixed(3)}`);

console.log("VERIFICATION PASSED — Day2IndiaKiFauj (Red Alert at the Border):", {
  totalNpcCount: plan.totalCount,
  formationGrid: `${plan.rows} rows x ${plan.cols} cols`,
  minDistanceMeters: Number(plan.minDistance.toFixed(3)),
  requiredClearanceMeters: Number(plan.requiredClearance.toFixed(3)),
  zeroOverlap: plan.minDistance >= plan.requiredClearance,
  expandedLayoutDimensionsMeters: `${plan.layoutWidth.toFixed(2)}m x ${plan.layoutDepth.toFixed(2)}m`,
  expandedCampGroundMeters: `${plan.campGroundWidth}m x ${plan.campGroundDepth}m`,
  fogRangeMeters: `${plan.fogNear}m..${plan.fogFar}m`,
  loopPosDeltaMeters: Number(loopPosDelta.toFixed(3)),
});
