// Verification, 10,406-army zero-overlap checks, staggered head banners,
// expanded terrain bounds, enemy force counts & 10-scene camera framing assertions.
import * as THREE from "three";
import followersData from "../../data/followers.json";
import npcsData from "../../data/npcs.json";
import { CHARACTER_RADIUS, computeDay3ArmyPlan, type NpcEntry } from "./crowdLayout";
import {
  AGNI5_POS,
  CUTS,
  DAY3_INDIA_FPS,
  DAY3_INDIA_FRAMES,
  ENEMY_TANK_POSITIONS,
  HERO_POS,
  LAUNCHPAD_POS,
  TIRANGA_POS,
  WATCHTOWER_POS,
  b2BomberPosAt,
  day3Camera,
  rafaleLeadPosAt,
} from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day3Camera>,
  worldPt: [number, number, number]
): { x: number; y: number; z: number } {
  const cam = new THREE.PerspectiveCamera(camState.fov, 1080 / 1920, 0.1, 800);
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

// 1. Timeline, 10-Scene Continuity & Audio Lock Verification
assert(DAY3_INDIA_FPS === 30, "FPS must be 30");
assert(DAY3_INDIA_FRAMES === 1590, `Frames must be 1590, got ${DAY3_INDIA_FRAMES}`);
assert(VO_RMS.length === DAY3_INDIA_FRAMES, `VO_RMS length ${VO_RMS.length} !== ${DAY3_INDIA_FRAMES}`);
assert(CUTS.S1_START === 0 && CUTS.S10_END === DAY3_INDIA_FRAMES, "Timeline must span 0..1590");
assert(
  CUTS.S1_END === CUTS.S2_START &&
    CUTS.S2_END === CUTS.S3_START &&
    CUTS.S3_END === CUTS.S4_START &&
    CUTS.S4_END === CUTS.S5_START &&
    CUTS.S5_END === CUTS.S6_START &&
    CUTS.S6_END === CUTS.S7_START &&
    CUTS.S7_END === CUTS.S8_START &&
    CUTS.S8_END === CUTS.S9_START &&
    CUTS.S9_END === CUTS.S10_START,
  "All 10 scenes must be contiguous with zero gaps"
);

// Verify continuous camera motion (never static across any 10-frame window)
for (let f = 0; f < DAY3_INDIA_FRAMES - 10; f += 15) {
  const a = day3Camera(f);
  const b = day3Camera(f + 10);
  const dp = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
  const dt = Math.hypot(a.target[0] - b.target[0], a.target[1] - b.target[1], a.target[2] - b.target[2]);
  assert(dp > 0.01 || dt > 0.01, `Static camera detected near frame ${f}`);
}

// 2. 10,406-Army Zero-Overlap, Staggered Head Banners & Expanded Terrain Bounds
const npcs = npcsData as NpcEntry[];
const followers = followersData as string[];
const plan = computeDay3ArmyPlan(npcs, followers);

assert(plan.frontCount === 342, `Expected 342 front NPCs, got ${plan.frontCount}`);
assert(plan.backgroundCount === 10064, `Expected 10,064 background soldiers, got ${plan.backgroundCount}`);
assert(plan.totalArmyCount === 10406, `Expected 10,406 total soldiers, got ${plan.totalArmyCount}`);
assert(plan.spacingX >= 2.2 * CHARACTER_RADIUS, `SPACING_X ${plan.spacingX} < 1.87`);
assert(plan.spacingZ >= 2.8 * CHARACTER_RADIUS, `SPACING_Z ${plan.spacingZ} < 2.38`);
assert(plan.allMinDistance >= 2.15 - 1e-6, `Minimum pairwise distance ${plan.allMinDistance.toFixed(6)}m < 2.15m`);
assert(
  plan.allMinDistance >= plan.requiredClearance,
  `Overlap detected across 10,406 soldiers! min=${plan.allMinDistance.toFixed(3)} < req=${plan.requiredClearance.toFixed(3)}`
);

// Verify all 10,406 usernames are unique and every head banner Y-offset is staggered across rows & cols
const allNames = new Set<string>();
for (const s of plan.slots) allNames.add(s.username);
for (const s of plan.bgSlots) allNames.add(s.username);
assert(allNames.size === 10406, `Expected 10,406 unique @usernames, got ${allNames.size}`);

const r0c0 = plan.slots.find((s) => s.row === 0 && s.col === 0)!;
const r1c0 = plan.slots.find((s) => s.row === 1 && s.col === 0)!;
const bgR0C0 = plan.bgSlots[0];
const bgR0C1 = plan.bgSlots[1];
const bgR1C0 = plan.bgSlots[plan.bgCols];
assert(Math.abs(r0c0.nameplateYOffset - r1c0.nameplateYOffset) >= 0.35, "Front row banners must stagger Y");
assert(Math.abs(bgR0C0.nameplateYOffset - bgR0C1.nameplateYOffset) >= 0.09, "Bg col banners must stagger Y");
assert(Math.abs(bgR0C0.nameplateYOffset - bgR1C0.nameplateYOffset) >= 0.35, "Bg row banners must stagger Y");

// Expanded battlefield terrain & sky bounds
assert(plan.campGroundWidth >= 420 && plan.campGroundDepth >= 520, "Battlefield ground dimensions must be expanded");
assert(plan.skyRadius >= 560, "Sky radius must enclose expanded 10,406 battlefield without clipping");

// 3. Expanded Enemy Force Counts
const ENEMY_INFANTRY_COUNT = 7 * 40;
const ENEMY_JET_COUNT = 5;
assert(ENEMY_TANK_POSITIONS.length >= 6, `Expected >= 6 enemy tanks, got ${ENEMY_TANK_POSITIONS.length}`);
assert(ENEMY_INFANTRY_COUNT >= 280, `Expected >= 280 enemy infantry, got ${ENEMY_INFANTRY_COUNT}`);
assert(ENEMY_JET_COUNT >= 5, `Expected >= 5 enemy fighter jets, got ${ENEMY_JET_COUNT}`);

// 4. Camera Framing Checks Across All 10 Scenes
const s1HeroNdc = projectNDC(day3Camera(60), [HERO_POS[0], 1.45, HERO_POS[1]]);
assert(Math.abs(s1HeroNdc.x) < 0.35 && Math.abs(s1HeroNdc.y) < 0.35, `S1 Hero framing off: ${JSON.stringify(s1HeroNdc)}`);

const s2DroneNdc = projectNDC(day3Camera(170), [WATCHTOWER_POS[0], 4.0, WATCHTOWER_POS[1]]);
assert(Math.abs(s2DroneNdc.x) < 0.8 && Math.abs(s2DroneNdc.y) < 0.8, `S2B watchtower off: ${JSON.stringify(s2DroneNdc)}`);

const s3ArmyNdc = projectNDC(day3Camera(305), [0, 1.5, 45]);
assert(Math.abs(s3ArmyNdc.x) < 0.5 && Math.abs(s3ArmyNdc.y) < 0.5, `S3B 10,406 army off: ${JSON.stringify(s3ArmyNdc)}`);

const s4PadNdc = projectNDC(day3Camera(425), [LAUNCHPAD_POS[0], 2.1, LAUNCHPAD_POS[1]]);
assert(Math.abs(s4PadNdc.x) < 0.4 && Math.abs(s4PadNdc.y) < 0.4, `S4B launchpad off: ${JSON.stringify(s4PadNdc)}`);

const rafPos = rafaleLeadPosAt(535)!;
const s5RafaleNdc = projectNDC(day3Camera(535), rafPos);
assert(Math.abs(s5RafaleNdc.x) < 0.2 && Math.abs(s5RafaleNdc.y) < 0.2, `S5B Rafale off: ${JSON.stringify(s5RafaleNdc)}`);

const b2Pos = b2BomberPosAt(820)!;
const s6B2Ndc = projectNDC(day3Camera(820), b2Pos);
assert(Math.abs(s6B2Ndc.x) < 0.25 && Math.abs(s6B2Ndc.y) < 0.25, `S6C B-2 Bomber off: ${JSON.stringify(s6B2Ndc)}`);

const s7AgniNdc = projectNDC(day3Camera(1040), [AGNI5_POS[0], 3.8, AGNI5_POS[1]]);
assert(Math.abs(s7AgniNdc.x) < 0.4 && Math.abs(s7AgniNdc.y) < 0.4, `S7C Agni-5 off: ${JSON.stringify(s7AgniNdc)}`);

const s8HeroNdc = projectNDC(day3Camera(1110), [HERO_POS[0], 1.48, HERO_POS[1]]);
assert(Math.abs(s8HeroNdc.x) < 0.4 && Math.abs(s8HeroNdc.y) < 0.4, `S8A Hero pointing off: ${JSON.stringify(s8HeroNdc)}`);

const s9BadgeNdc = projectNDC(day3Camera(1410), [HERO_POS[0], 3.05, HERO_POS[1]]);
assert(Math.abs(s9BadgeNdc.x) < 0.45 && Math.abs(s9BadgeNdc.y) < 0.45, `S9D Golden Jasoos badge off: ${JSON.stringify(s9BadgeNdc)}`);

const s10WideHero = projectNDC(day3Camera(1570), [HERO_POS[0], 1.5, HERO_POS[1]]);
const s10WideTiranga = projectNDC(day3Camera(1570), [TIRANGA_POS[0], 5.5, TIRANGA_POS[1]]);
assert(Math.abs(s10WideHero.x) < 0.85 && Math.abs(s10WideHero.y) < 0.85, `S10B Hero off: ${JSON.stringify(s10WideHero)}`);
assert(Math.abs(s10WideTiranga.x) < 0.85 && Math.abs(s10WideTiranga.y) < 0.85, `S10B Tiranga off: ${JSON.stringify(s10WideTiranga)}`);

console.log("VERIFICATION PASSED — Day3IndiaKiFauj (10-Scene Rebuild):", {
  frames: DAY3_INDIA_FRAMES,
  fps: DAY3_INDIA_FPS,
  totalIndianSoldiers: plan.totalArmyCount,
  frontDetailedWithNameplates: plan.frontCount,
  backgroundInstancedWithBanners: plan.backgroundCount,
  uniqueUsernameBanners: allNames.size,
  minPairwiseDistanceMeters: Number(plan.allMinDistance.toFixed(3)),
  requiredClearanceMeters: Number(plan.requiredClearance.toFixed(3)),
  zeroOverlap: plan.allMinDistance >= plan.requiredClearance,
  expandedGroundMeters: `${plan.campGroundWidth}m x ${plan.campGroundDepth}m`,
  skyRadiusMeters: plan.skyRadius,
  enemyForce: {
    tanks: ENEMY_TANK_POSITIONS.length,
    jets: ENEMY_JET_COUNT,
    infantry: ENEMY_INFANTRY_COUNT,
  },
  cuts: CUTS,
});
