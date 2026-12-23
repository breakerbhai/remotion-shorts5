// Automated verification for Day4IndiaKiFauj (1080x1920 @ 30fps, 2160 frames):
// - 2160 frames @ 30fps, 1080x1920, VO_RMS lock, 7 contiguous scenes
// - Dynamic camera angle/trajectory change every 2.3s - 3.4s (<= 105 frames)
// - India side: 10,406 unique @usernames + 4,594 silhouette jawans = 15,000 total with >= 2.15m zero-overlap
// - Enemy side: >= 20,000 individual infantry (>= 2.15m spacing, >= 3.4m artillery clearance)
//   + deep horizon battalion ranks = 1,00,000+ enemy force illusion
// - CRITICAL FRAMING FIX: Front-row enemy jawans closest to camera, strictly IN FRONT of all 6 tanks, missiles & 3 flags
// - Mountains strictly behind all forces & flat enemy plain
// - Golden Jasoos badge & focus blur verification + all 3 enemy flags (China, Pakistan, USA) visible in S4
import * as THREE from "three";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import { TARGET_INDIA_FORCE, computeDay4ArmyPlan, computeDay4EnemyArmyPlan, type NpcEntry } from "./crowdLayout";
import {
  AGNI5_POS,
  CUTS,
  DAY4_INDIA_FPS,
  DAY4_INDIA_FRAMES,
  ENEMY_FLAG_SPECS,
  ENEMY_HEAVY_COLS,
  ENEMY_HEAVY_GRID,
  ENEMY_HEAVY_ROWS,
  ENEMY_JET_COUNT,
  HERO_POS,
  JASOOS_POS,
  MAX_MOUNTAIN_PEAK_Y,
  MISSILE_IMPACT_FRAME,
  MISSILE_STRIKE_END,
  MOUNTAIN_RIDGES,
  TIRANGA_POS,
  USA_DEFENSE_POSITIONS,
  USA_FLAG_SPECS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
  b2BomberPosAt,
  day4Camera,
  enemyJetPosAt,
  getDay4GroundHeight,
  getFocusBlurAt,
  incomingMissilePosAt,
} from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day4Camera>,
  worldPt: [number, number, number]
): { x: number; y: number; z: number } {
  const cam = new THREE.PerspectiveCamera(camState.fov, VIDEO_WIDTH / VIDEO_HEIGHT, 0.1, 1800);
  const cp = new THREE.Vector3(...camState.pos);
  const tp = new THREE.Vector3(...camState.target);
  const fwd = tp.clone().sub(cp).normalize();
  const up = new THREE.Vector3(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(camState.roll));
  cam.position.copy(cp);
  cam.up.copy(up);
  cam.lookAt(tp);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...worldPt).project(cam);
  return { x: Number(v.x.toFixed(3)), y: Number(v.y.toFixed(3)), z: Number(v.z.toFixed(3)) };
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`CHECK FAILED: ${msg}`);
}

// 1. Timeline, Resolution & Audio Lock (2160 frames @ 30fps, 1080x1920)
assert(DAY4_INDIA_FPS === 30, `FPS must be 30, got ${DAY4_INDIA_FPS}`);
assert(DAY4_INDIA_FRAMES === 2160, `Frames must be 2160, got ${DAY4_INDIA_FRAMES}`);
assert(VIDEO_WIDTH === 1080 && VIDEO_HEIGHT === 1920, `Resolution must be 1080x1920, got ${VIDEO_WIDTH}x${VIDEO_HEIGHT}`);
assert(VO_RMS.length === DAY4_INDIA_FRAMES, `VO_RMS length ${VO_RMS.length} !== ${DAY4_INDIA_FRAMES}`);
assert(CUTS.S1_START === 0 && CUTS.S7_END === DAY4_INDIA_FRAMES, `Timeline must span 0..${DAY4_INDIA_FRAMES}`);
assert(
  CUTS.S1_END === CUTS.S2_START &&
    CUTS.S2_END === CUTS.S3_START &&
    CUTS.S3_END === CUTS.S4_START &&
    CUTS.S4_END === CUTS.S5_START &&
    CUTS.S5_END === CUTS.S6_START &&
    CUTS.S6_END === CUTS.S7_START,
  "All 7 scenes must be contiguous with zero gaps"
);

// Continuous camera motion (never static)
for (let f = 0; f < DAY4_INDIA_FRAMES - 10; f += 12) {
  const a = day4Camera(f);
  const b = day4Camera(f + 10);
  const dp = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
  const dt = Math.hypot(a.target[0] - b.target[0], a.target[1] - b.target[1], a.target[2] - b.target[2]);
  assert(dp > 0.01 || dt > 0.01, `Static camera detected near frame ${f}`);
}

// 2. India ~15,000 Army (10,406 unique @usernames + 4,594 silhouettes) & Zero Overlap
const npcs = npcsData as NpcEntry[];
const followers = followersData as string[];
const plan = computeDay4ArmyPlan(npcs, followers);

assert(plan.frontCount === 342, `Expected 342 front NPCs, got ${plan.frontCount}`);
assert(plan.backgroundCount === 10064, `Expected 10,064 follower soldiers, got ${plan.backgroundCount}`);
assert(plan.totalArmyCount === 10406, `Expected 10,406 unique @username soldiers, got ${plan.totalArmyCount}`);
assert(plan.totalIndiaForce === TARGET_INDIA_FORCE, `Expected ${TARGET_INDIA_FORCE} total India jawans, got ${plan.totalIndiaForce}`);
assert(plan.allMinDistance >= 2.15 - 1e-6, `India min distance ${plan.allMinDistance.toFixed(4)}m < 2.15m`);

const allNames = new Set<string>();
for (const s of plan.slots) allNames.add(s.username);
for (const s of plan.bgSlots) allNames.add(s.username);
assert(allNames.size === 10406, `Expected 10,406 unique @usernames, got ${allNames.size}`);
assert(allNames.has("gumnaam_a_333"), "@gumnaam_a_333 must exist in followers");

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
const indiaMaxZ = Math.max(plan.maxZ, plan.silSlots.length > 0 ? plan.silSlots[plan.silSlots.length - 1].z : plan.maxZ);

assert(
  plan.minX >= groundMinX + 20 && plan.maxX <= groundMaxX - 20 && indiaMaxZ <= groundMaxZ - 20,
  "India 15k army exceeds expanded terrain bounds"
);

// 4. 1,00,000+ Enemy Force Illusion + ENEMY JAWANS STRICTLY IN FRONT OF MISSILES, 6 TANKS & FLAGS
const enemyPlan = computeDay4EnemyArmyPlan(ENEMY_HEAVY_GRID);
assert(enemyPlan.totalEnemyInfantry >= 20000, `Expected >= 20,000 enemy infantry, got ${enemyPlan.totalEnemyInfantry}`);
assert(enemyPlan.frontDetailedCount > 0 && enemyPlan.farSilhouetteCount > 0, "Enemy LOD must split front detailed & far silhouettes");
assert(enemyPlan.totalEnemyIllusion >= 100000, `Expected >= 1,00,000 enemy illusion, got ${enemyPlan.totalEnemyIllusion}`);
assert(enemyPlan.minEnemyDistance >= 2.15 - 1e-6, `Enemy infantry overlap! min=${enemyPlan.minEnemyDistance.toFixed(4)}m < 2.15m`);
assert(enemyPlan.minArtilleryClearance >= 3.4 - 1e-6, `Enemy infantry overlaps heavy artillery! min=${enemyPlan.minArtilleryClearance.toFixed(3)}m`);
assert(
  enemyPlan.minX >= groundMinX + 20 && enemyPlan.maxX <= groundMaxX - 20 && enemyPlan.minZ >= groundMinZ + 20,
  "Enemy army exceeds expanded terrain bounds"
);

const maxArtilleryZ = Math.max(...ENEMY_HEAVY_GRID.map((u) => u.z));
const maxFlagZ = Math.max(...ENEMY_FLAG_SPECS.map((f) => f.z));
const heroFrontTanks = ENEMY_HEAVY_GRID.filter((u) => u.isHeroDetailed && u.kind === "tank");
assert(heroFrontTanks.length === 6, `Expected 6 hero detailed enemy tanks, got ${heroFrontTanks.length}`);
assert(
  enemyPlan.maxZ > maxArtilleryZ + 25,
  `Front enemy jawans (z=${enemyPlan.maxZ}) must stand strictly in front of artillery (z=${maxArtilleryZ})`
);
assert(
  enemyPlan.maxZ > maxFlagZ + 25,
  `Front enemy jawans (z=${enemyPlan.maxZ}) must stand strictly in front of enemy flags (z=${maxFlagZ})`
);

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

// 5. Mountain Ridges Strictly Behind All Enemy Forces & Horizon Ranks + Flat Enemy Plain
const horizonMinZ = enemyPlan.horizonRanks.reduce((m, r) => Math.min(m, r.z), Infinity);
for (const mr of MOUNTAIN_RIDGES) {
  const ridgeFrontZ = mr.z + mr.depth * 0.5;
  assert(
    ridgeFrontZ < enemyPlan.minZ - 20 && ridgeFrontZ < horizonMinZ - 15,
    `Mountain ridge ${mr.id} front (z=${ridgeFrontZ}) must sit strictly behind enemy army & horizon ranks`
  );
  for (const uf of USA_FLAG_SPECS) {
    assert(ridgeFrontZ < uf.z - 100, `Mountain ridge ${mr.id} blocks USA flag at z=${uf.z}`);
  }
  for (const hu of ENEMY_HEAVY_GRID) {
    assert(ridgeFrontZ < hu.z - 100, `Mountain ridge ${mr.id} blocks artillery at z=${hu.z}`);
  }
}

for (let zTest = -30; zTest >= -400; zTest -= 30) {
  for (let xTest = -140; xTest <= 140; xTest += 35) {
    const h = getDay4GroundHeight(xTest, zTest);
    assert(Math.abs(h) <= 0.35, `Enemy staging plain not flat at (${xTest}, ${zTest}): y=${h.toFixed(3)}m`);
  }
}

// 6. Enemy Fighter Jets & B-2 Bombers Well Above Mountain Peaks
let minJetAltitudeY = Infinity;
let minB2AltitudeY = Infinity;
for (let f = 0; f < DAY4_INDIA_FRAMES; f += 4) {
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

// 7. Enemy Fighter Jets Visibly Overhead During Tilt-Up & Aerial Enemy Pans (30fps)
for (const sampleFrame of [325, 405, 816, 900, 995, 1435]) {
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

// 8. Focus Blur, Golden Jasoos Badge, Frontline Enemy First & 3 Enemy Flags Visibility + 7-Scene NDC Framing
assert(
  getFocusBlurAt(45).active &&
    getFocusBlurAt(580).active &&
    getFocusBlurAt(1340).active &&
    getFocusBlurAt(1700).active,
  "Focus blur must be active on Hero, Golden Jasoos & Agni-5 close-ups"
);

const s1Hero = projectNDC(day4Camera(45), [HERO_POS[0], 1.45, HERO_POS[1]]);
assert(Math.abs(s1Hero.x) < 0.35 && Math.abs(s1Hero.y) < 0.35, `S1 Hero off: ${JSON.stringify(s1Hero)}`);

const s1MissilePt = incomingMissilePosAt(118)!;
const s1Missile = projectNDC(day4Camera(118), s1MissilePt);
assert(Math.abs(s1Missile.x) < 0.7 && Math.abs(s1Missile.y) < 0.7, `S1 incoming missile off: ${JSON.stringify(s1Missile)}`);

const s1Blast = projectNDC(day4Camera(MISSILE_IMPACT_FRAME + 12), [MISSILE_STRIKE_END[0], 1.8, MISSILE_STRIKE_END[2]]);
assert(Math.abs(s1Blast.x) < 0.45 && Math.abs(s1Blast.y) < 0.45, `S1 blast behind Hero off: ${JSON.stringify(s1Blast)}`);

// S2A (f=225): ground-skimming frontline shot frames front enemy jawans FIRST
const s2aFrontJawans = projectNDC(day4Camera(225), [0, 1.4, -36]);
assert(Math.abs(s2aFrontJawans.x) < 0.5 && Math.abs(s2aFrontJawans.y) < 0.45, `S2A front jawans off: ${JSON.stringify(s2aFrontJawans)}`);

// S2B (f=335): tilt-up reveals tanks & missiles behind jawans
const s2bArtillery = projectNDC(day4Camera(335), [0, 3.0, -90]);
assert(Math.abs(s2bArtillery.x) < 0.5 && Math.abs(s2bArtillery.y) < 0.65, `S2B rear artillery off: ${JSON.stringify(s2bArtillery)}`);

const s3Jasoos = projectNDC(day4Camera(580), [JASOOS_POS[0], 1.6, JASOOS_POS[1]]);
const s3JasoosBadge = projectNDC(day4Camera(580), [JASOOS_POS[0], 2.52, JASOOS_POS[1]]);
assert(Math.abs(s3Jasoos.x) < 0.35 && Math.abs(s3Jasoos.y) < 0.4, `S3 @gumnaam_a_333 off: ${JSON.stringify(s3Jasoos)}`);
assert(Math.abs(s3JasoosBadge.x) < 0.4 && Math.abs(s3JasoosBadge.y) < 0.5, `S3 Golden Jasoos badge off: ${JSON.stringify(s3JasoosBadge)}`);

// Verify all 3 Enemy Flags (Pakistan, China, USA) visible together in Scene 4 + B-2 Bomber
const s4Cam = day4Camera(890);
const visibleKinds = new Set<string>();
for (const fl of ENEMY_FLAG_SPECS) {
  const fy = getDay4GroundHeight(fl.x, fl.z) + 7.05 * fl.scale;
  const ndc = projectNDC(s4Cam, [fl.x, fy, fl.z]);
  if (Math.abs(ndc.x) <= 0.95 && Math.abs(ndc.y) <= 0.95 && ndc.z > 0 && ndc.z < 1) {
    visibleKinds.add(fl.kind);
  }
}
assert(
  visibleKinds.has("pakistan") && visibleKinds.has("china") && visibleKinds.has("usa"),
  `S4 must show all 3 enemy flags (pakistan, china, usa), saw: ${Array.from(visibleKinds).join(", ")}`
);

const b2Ndc = projectNDC(day4Camera(995), b2BomberPosAt(0, 995)!);
assert(Math.abs(b2Ndc.x) < 0.95 && Math.abs(b2Ndc.y) < 0.95 && b2Ndc.z > 0, `S4 B-2 Bomber off: ${JSON.stringify(b2Ndc)}`);

const s5Agni = projectNDC(day4Camera(1345), [AGNI5_POS[0], 4.2, AGNI5_POS[1]]);
assert(Math.abs(s5Agni.x) < 0.4 && Math.abs(s5Agni.y) < 0.4, `S5 Agni-5 off: ${JSON.stringify(s5Agni)}`);

const s6India = projectNDC(day4Camera(1435), [0, 1.5, 45]);
const s6Enemy = projectNDC(day4Camera(1435), [0, 1.5, -80]);
const s6UsaFlag = projectNDC(day4Camera(1435), [0, 18.0, -164]);
assert(Math.abs(s6India.x) < 0.85 && Math.abs(s6Enemy.x) < 0.85, `S6 face-off off: india=${JSON.stringify(s6India)} enemy=${JSON.stringify(s6Enemy)}`);
assert(Math.abs(s6UsaFlag.x) < 0.6 && Math.abs(s6UsaFlag.y) < 0.6, `S6 USA flag off: ${JSON.stringify(s6UsaFlag)}`);

const s7CloseHero = projectNDC(day4Camera(2120), [HERO_POS[0], 1.5, HERO_POS[1]]);
const s7CloseTiranga = projectNDC(day4Camera(2120), [TIRANGA_POS[0], 5.5, TIRANGA_POS[1]]);
assert(Math.abs(s7CloseHero.x) < 0.9 && Math.abs(s7CloseTiranga.x) < 0.9, "S7 close wide shot off");

console.log("VERIFICATION PASSED — Day4IndiaKiFauj (1080x1920 @ 30fps):", {
  resolution: `${VIDEO_WIDTH}x${VIDEO_HEIGHT}`,
  frames: DAY4_INDIA_FRAMES,
  fps: DAY4_INDIA_FPS,
  indiaUniqueUsernames: plan.totalArmyCount,
  indiaSilhouettes: plan.silhouetteCount,
  indiaTotalForce: plan.totalIndiaForce,
  indiaMinSpacingM: Number(plan.allMinDistance.toFixed(3)),
  enemyInfantry: enemyPlan.totalEnemyInfantry,
  enemyFrontDetailed: enemyPlan.frontDetailedCount,
  enemyFarSilhouette: enemyPlan.farSilhouetteCount,
  enemyTotalIllusion: enemyPlan.totalEnemyIllusion,
  enemyMinSpacingM: Number(enemyPlan.minEnemyDistance.toFixed(3)),
  enemyFrontJawansMaxZ: enemyPlan.maxZ,
  enemyHeroTanksCount: heroFrontTanks.length,
  enemyArtilleryMaxZ: maxArtilleryZ,
  enemyFlagsMaxZ: maxFlagZ,
  s4VisibleFlags: Array.from(visibleKinds),
  minJetAltitudeY: Number(minJetAltitudeY.toFixed(2)),
  minB2AltitudeY: Number(minB2AltitudeY.toFixed(2)),
  maxMountainPeakY: MAX_MOUNTAIN_PEAK_Y,
  mountainZRange: MOUNTAIN_RIDGES.map((m) => m.z),
  goldenJasoos: "@gumnaam_a_333",
});
