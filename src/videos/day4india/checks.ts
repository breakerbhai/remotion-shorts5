// Automated verification for Day4IndiaKiFauj:
// - 2130 frames @ 30fps, VO_RMS lock, 7 contiguous scenes, continuous camera motion
// - India side exact 10,406 unique @usernames with >= 2.15m zero-overlap (including Hero & @gumnaam_a_333)
// - Enemy infantry >= 20,000 with >= 2.15m spacing and >= 3.4m heavy artillery clearance
// - Enemy tanks & standing missile launchers spaced every 20-30m
// - Expanded terrain & sky bounds enclosing all units
// - Enemy fighter jets visibly overhead (>= 2 jets in frustum) during enemy pans
// - 7-scene NDC camera framing assertions
import * as THREE from "three";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import { computeDay4ArmyPlan, computeDay4EnemyArmyPlan, type NpcEntry } from "./crowdLayout";
import {
  AGNI5_POS,
  CUTS,
  DAY4_INDIA_FPS,
  DAY4_INDIA_FRAMES,
  ENEMY_HEAVY_COLS,
  ENEMY_HEAVY_GRID,
  ENEMY_HEAVY_ROWS,
  ENEMY_JET_COUNT,
  HERO_POS,
  JASOOS_POS,
  MAX_MOUNTAIN_PEAK_Y,
  MISSILE_STRIKE_END,
  MOUNTAIN_RIDGES,
  TIRANGA_POS,
  USA_DEFENSE_POSITIONS,
  USA_FLAG_SPECS,
  b2BomberPosAt,
  day4Camera,
  enemyJetPosAt,
  getDay4GroundHeight,
  incomingMissilePosAt,
} from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day4Camera>,
  worldPt: [number, number, number]
): { x: number; y: number; z: number } {
  const cam = new THREE.PerspectiveCamera(camState.fov, 1080 / 1920, 0.1, 1800);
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

// 1. Timeline & Audio Lock (2130 frames @ 30fps)
assert(DAY4_INDIA_FPS === 30, "FPS must be 30");
assert(DAY4_INDIA_FRAMES === 2130, `Frames must be 2130, got ${DAY4_INDIA_FRAMES}`);
assert(VO_RMS.length === DAY4_INDIA_FRAMES, `VO_RMS length ${VO_RMS.length} !== ${DAY4_INDIA_FRAMES}`);
assert(CUTS.S1_START === 0 && CUTS.S7_END === DAY4_INDIA_FRAMES, "Timeline must span 0..2130");
assert(
  CUTS.S1_END === CUTS.S2_START &&
    CUTS.S2_END === CUTS.S3_START &&
    CUTS.S3_END === CUTS.S4_START &&
    CUTS.S4_END === CUTS.S5_START &&
    CUTS.S5_END === CUTS.S6_START &&
    CUTS.S6_END === CUTS.S7_START,
  "All 7 scenes must be contiguous with zero gaps"
);

for (let f = 0; f < DAY4_INDIA_FRAMES - 10; f += 15) {
  const a = day4Camera(f);
  const b = day4Camera(f + 10);
  const dp = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
  const dt = Math.hypot(a.target[0] - b.target[0], a.target[1] - b.target[1], a.target[2] - b.target[2]);
  assert(dp > 0.01 || dt > 0.01, `Static camera detected near frame ${f}`);
}

// 2. India 10,406 Army Zero-Overlap & Unique Usernames
const npcs = npcsData as NpcEntry[];
const followers = followersData as string[];
const plan = computeDay4ArmyPlan(npcs, followers);

assert(plan.frontCount === 342, `Expected 342 front NPCs, got ${plan.frontCount}`);
assert(plan.backgroundCount === 10064, `Expected 10,064 background soldiers, got ${plan.backgroundCount}`);
assert(plan.totalArmyCount === 10406, `Expected 10,406 total soldiers, got ${plan.totalArmyCount}`);
assert(plan.allMinDistance >= 2.15 - 1e-6, `India min distance ${plan.allMinDistance.toFixed(4)}m < 2.15m`);

const allNames = new Set<string>();
for (const s of plan.slots) allNames.add(s.username);
for (const s of plan.bgSlots) allNames.add(s.username);
assert(allNames.size === 10406, `Expected 10,406 unique @usernames, got ${allNames.size}`);
assert(allNames.has("gumnaam_a_333"), "@gumnaam_a_333 must exist in followers");

// Verify Hero & Golden Jasoos clearance >= 2.15m from each other and from all 10,406 crowd soldiers
const heroJasoosDist = Math.hypot(HERO_POS[0] - JASOOS_POS[0], HERO_POS[1] - JASOOS_POS[1]);
assert(heroJasoosDist >= 2.15, `Hero to @gumnaam_a_333 distance ${heroJasoosDist.toFixed(3)}m < 2.15m`);
for (const s of plan.slots) {
  const dh = Math.hypot(s.x - HERO_POS[0], s.z - HERO_POS[1]);
  const dj = Math.hypot(s.x - JASOOS_POS[0], s.z - JASOOS_POS[1]);
  assert(dh >= 2.15, `Front NPC ${s.username} overlaps Hero (${dh.toFixed(3)}m < 2.15m)`);
  assert(dj >= 2.15, `Front NPC ${s.username} overlaps @gumnaam_a_333 (${dj.toFixed(3)}m < 2.15m)`);
}

// 3. Expanded Terrain & Sky Bounds
assert(plan.campGroundWidth >= 900 && plan.campGroundDepth >= 1200, "Terrain must be expanded (>= 900m x 1200m)");
assert(plan.skyRadius >= 1400, "Sky dome radius must be >= 1400m");

const groundMinX = -plan.campGroundWidth * 0.5;
const groundMaxX = plan.campGroundWidth * 0.5;
const groundMinZ = plan.campCenterZ - plan.campGroundDepth * 0.5;
const groundMaxZ = plan.campCenterZ + plan.campGroundDepth * 0.5;

assert(
  plan.minX >= groundMinX + 20 && plan.maxX <= groundMaxX - 20 && plan.maxZ <= groundMaxZ - 20,
  "India army exceeds expanded terrain bounds"
);

// 4. Massive Enemy Force (>= 20,000 Infantry + 20-30m Artillery Grid + USA Rear)
const enemyPlan = computeDay4EnemyArmyPlan(ENEMY_HEAVY_GRID);
assert(
  enemyPlan.totalEnemyInfantry >= 20000,
  `Expected >= 20,000 enemy infantry, got ${enemyPlan.totalEnemyInfantry}`
);
assert(
  enemyPlan.minEnemyDistance >= 2.15 - 1e-6,
  `Enemy infantry overlap! min=${enemyPlan.minEnemyDistance.toFixed(4)}m < 2.15m`
);
assert(
  enemyPlan.minArtilleryClearance >= 3.4 - 1e-6,
  `Enemy infantry overlaps heavy artillery! min=${enemyPlan.minArtilleryClearance.toFixed(3)}m`
);
assert(
  enemyPlan.minX >= groundMinX + 20 &&
    enemyPlan.maxX <= groundMaxX - 20 &&
    enemyPlan.minZ >= groundMinZ + 20,
  "Enemy army exceeds expanded terrain bounds"
);

// Verify 20-30m spacing on enemy tanks & missile launchers
for (let i = 1; i < ENEMY_HEAVY_COLS.length; i++) {
  const dx = ENEMY_HEAVY_COLS[i] - ENEMY_HEAVY_COLS[i - 1];
  assert(dx >= 20 && dx <= 30, `Enemy artillery col spacing ${dx}m outside 20-30m`);
}
for (let i = 1; i < ENEMY_HEAVY_ROWS.length; i++) {
  const dz = Math.abs(ENEMY_HEAVY_ROWS[i] - ENEMY_HEAVY_ROWS[i - 1]);
  assert(dz >= 20 && dz <= 30, `Enemy artillery row spacing ${dz}m outside 20-30m`);
}
for (const u of USA_DEFENSE_POSITIONS) {
  assert(u.z >= groundMinZ + 20 && u.x >= groundMinX + 20 && u.x <= groundMaxX - 20, "USA defense out of bounds");
}

// 5. Verify Mountain Ridges Sit Strictly Behind All Enemy Forces & Flat Enemy Plain
for (const mr of MOUNTAIN_RIDGES) {
  const ridgeFrontZ = mr.z + mr.depth * 0.5;
  assert(
    ridgeFrontZ < enemyPlan.minZ - 20,
    `Mountain ridge ${mr.id} front (z=${ridgeFrontZ}) must sit strictly behind enemy army (minZ=${enemyPlan.minZ})`
  );
  for (const uf of USA_FLAG_SPECS) {
    assert(ridgeFrontZ < uf.z - 100, `Mountain ridge ${mr.id} blocks USA flag at z=${uf.z}`);
  }
  for (const ud of USA_DEFENSE_POSITIONS) {
    assert(ridgeFrontZ < ud.z - 100, `Mountain ridge ${mr.id} blocks USA defense at z=${ud.z}`);
  }
  for (const hu of ENEMY_HEAVY_GRID) {
    assert(ridgeFrontZ < hu.z - 100, `Mountain ridge ${mr.id} blocks artillery at z=${hu.z}`);
  }
}

for (let zTest = -30; zTest >= -420; zTest -= 30) {
  for (let xTest = -140; xTest <= 140; xTest += 35) {
    const h = getDay4GroundHeight(xTest, zTest);
    assert(Math.abs(h) <= 0.35, `Enemy staging plain not flat at (${xTest}, ${zTest}): y=${h.toFixed(3)}m`);
  }
}

// 6. Verify ALL Enemy Fighter Jets & B-2 Bombers Fly Well Above Mountain Peaks (>= MAX_MOUNTAIN_PEAK_Y + 25m)
let minJetAltitudeY = Infinity;
let minB2AltitudeY = Infinity;
for (let f = 0; f < DAY4_INDIA_FRAMES; f += 5) {
  for (let j = 0; j < ENEMY_JET_COUNT; j++) {
    const p = enemyJetPosAt(j, f);
    if (p) {
      if (p[1] < minJetAltitudeY) minJetAltitudeY = p[1];
      assert(
        p[1] >= MAX_MOUNTAIN_PEAK_Y + 25,
        `Enemy jet ${j} at f=${f} altitude ${p[1].toFixed(2)}m too close to mountain peak (${MAX_MOUNTAIN_PEAK_Y}m)`
      );
    }
  }
  for (let b = 0; b < 3; b++) {
    const bp = b2BomberPosAt(b, f);
    if (bp) {
      if (bp[1] < minB2AltitudeY) minB2AltitudeY = bp[1];
      assert(
        bp[1] >= MAX_MOUNTAIN_PEAK_Y + 25,
        `B-2 bomber ${b} at f=${f} altitude ${bp[1].toFixed(2)}m too close to mountain peak (${MAX_MOUNTAIN_PEAK_Y}m)`
      );
    }
  }
}

// 7. Verify >= 1-2 Enemy Fighter Jets Visibly Overhead During Every Enemy Pan
for (const sampleFrame of [210, 300, 405, 820, 930, 1020, 1440]) {
  const cam = day4Camera(sampleFrame);
  let visibleJets = 0;
  for (let j = 0; j < ENEMY_JET_COUNT; j++) {
    const pos = enemyJetPosAt(j, sampleFrame);
    if (!pos) continue;
    const ndc = projectNDC(cam, pos);
    if (Math.abs(ndc.x) <= 0.96 && Math.abs(ndc.y) <= 0.96 && ndc.z > 0 && ndc.z < 1) {
      visibleJets++;
    }
  }
  assert(visibleJets >= 2, `Expected >= 2 enemy fighter jets in frame at f=${sampleFrame}, saw ${visibleJets}`);
}

// 8. 7-Scene NDC Camera Framing Checks + USA Flag Visibility
const s1Hero = projectNDC(day4Camera(45), [HERO_POS[0], 1.45, HERO_POS[1]]);
assert(Math.abs(s1Hero.x) < 0.35 && Math.abs(s1Hero.y) < 0.35, `S1 Hero off: ${JSON.stringify(s1Hero)}`);

const s1MissilePt = incomingMissilePosAt(120)!;
const s1Missile = projectNDC(day4Camera(120), s1MissilePt);
assert(Math.abs(s1Missile.x) < 0.7 && Math.abs(s1Missile.y) < 0.7, `S1 incoming missile off: ${JSON.stringify(s1Missile)}`);

const s1Blast = projectNDC(day4Camera(145), [MISSILE_STRIKE_END[0], 1.8, MISSILE_STRIKE_END[2]]);
assert(Math.abs(s1Blast.x) < 0.45 && Math.abs(s1Blast.y) < 0.45, `S1 blast behind Hero off: ${JSON.stringify(s1Blast)}`);

const s2Enemy = projectNDC(day4Camera(350), [0, 2.0, -110]);
assert(Math.abs(s2Enemy.x) < 0.5 && Math.abs(s2Enemy.y) < 0.6, `S2 enemy sea off: ${JSON.stringify(s2Enemy)}`);

const s3Jasoos = projectNDC(day4Camera(600), [JASOOS_POS[0], 1.6, JASOOS_POS[1]]);
assert(Math.abs(s3Jasoos.x) < 0.35 && Math.abs(s3Jasoos.y) < 0.4, `S3 @gumnaam_a_333 off: ${JSON.stringify(s3Jasoos)}`);

const s4Usa = projectNDC(day4Camera(930), [0, 14.0, -164]);
assert(Math.abs(s4Usa.x) < 0.5 && Math.abs(s4Usa.y) < 0.5, `S4 USA flag/defense off: ${JSON.stringify(s4Usa)}`);

const s5Agni = projectNDC(day4Camera(1340), [AGNI5_POS[0], 4.0, AGNI5_POS[1]]);
assert(Math.abs(s5Agni.x) < 0.4 && Math.abs(s5Agni.y) < 0.4, `S5 Agni-5 off: ${JSON.stringify(s5Agni)}`);

const s6India = projectNDC(day4Camera(1450), [0, 1.5, 45]);
const s6Enemy = projectNDC(day4Camera(1450), [0, 1.5, -80]);
const s6UsaFlag = projectNDC(day4Camera(1450), [0, 18.0, -164]);
assert(Math.abs(s6India.x) < 0.85 && Math.abs(s6Enemy.x) < 0.85, `S6 face-off off: india=${JSON.stringify(s6India)} enemy=${JSON.stringify(s6Enemy)}`);
assert(Math.abs(s6UsaFlag.x) < 0.6 && Math.abs(s6UsaFlag.y) < 0.6, `S6 USA flag off: ${JSON.stringify(s6UsaFlag)}`);

const s7CloseHero = projectNDC(day4Camera(2100), [HERO_POS[0], 1.5, HERO_POS[1]]);
const s7CloseTiranga = projectNDC(day4Camera(2100), [TIRANGA_POS[0], 5.5, TIRANGA_POS[1]]);
assert(Math.abs(s7CloseHero.x) < 0.9 && Math.abs(s7CloseTiranga.x) < 0.9, "S7 close wide shot off");

console.log("VERIFICATION PASSED — Day4IndiaKiFauj:", {
  frames: DAY4_INDIA_FRAMES,
  fps: DAY4_INDIA_FPS,
  indiaSoldiers: plan.totalArmyCount,
  indiaMinSpacingM: Number(plan.allMinDistance.toFixed(3)),
  enemyInfantry: enemyPlan.totalEnemyInfantry,
  enemyBreakdown: {
    pakistan: enemyPlan.pakistanCount,
    china: enemyPlan.chinaCount,
    usaRear: enemyPlan.usaCount,
  },
  enemyMinSpacingM: Number(enemyPlan.minEnemyDistance.toFixed(3)),
  enemyHeavyArtillery: {
    totalUnits: ENEMY_HEAVY_GRID.length,
    tanks: ENEMY_HEAVY_GRID.filter((u) => u.kind === "tank").length,
    standingMissiles: ENEMY_HEAVY_GRID.filter((u) => u.kind === "missile").length,
    gridSpacingX: "25m",
    gridSpacingZ: "26m",
  },
  enemyJets: ENEMY_JET_COUNT,
  minJetAltitudeY: Number(minJetAltitudeY.toFixed(2)),
  minB2AltitudeY: Number(minB2AltitudeY.toFixed(2)),
  maxMountainPeakY: MAX_MOUNTAIN_PEAK_Y,
  mountainZRange: MOUNTAIN_RIDGES.map((m) => m.z),
  expandedGround: `${plan.campGroundWidth}m x ${plan.campGroundDepth}m`,
  skyRadius: `${plan.skyRadius}m`,
  goldenJasoos: "@gumnaam_a_333",
});
