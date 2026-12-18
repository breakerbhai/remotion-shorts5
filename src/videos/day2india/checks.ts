// Smoke & framing checks for Day2IndiaKiFauj (runs in Node via esbuild, zero Chromium)
import * as THREE from "three";
import followersData from "../../data/followers.json";
import {
  CHINA_TAUNT_POS,
  CUTS,
  DAY2_INDIA_FPS,
  DAY2_INDIA_FRAMES,
  HERO_POS,
  PAK_TAUNT_POS,
  SQUAD_SPAWNS,
  TANK_REST_POS,
  day2Camera,
} from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day2Camera>,
  worldPt: [number, number, number]
): { x: number; y: number; z: number } {
  const cam = new THREE.PerspectiveCamera(camState.fov, 1080 / 1920, 0.1, 300);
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

assert(DAY2_INDIA_FPS === 30, "FPS must be 30");
assert(DAY2_INDIA_FRAMES === 1800, "Frames must be 1800");
assert(VO_RMS.length === 1800, `VO_RMS length ${VO_RMS.length} !== 1800`);
assert(CUTS.S5_END === 1800, "Scene 5 must end at 1800");
assert(Array.isArray(followersData) && followersData.length === 93, `followers.json must have 93 entries, got ${followersData.length}`);
assert(followersData.includes("jeet_rider_"), "followers.json must include jeet_rider_");
assert(SQUAD_SPAWNS.length === 11, "Must have 11 named squadmates in Scene 4 Phase A");

// Verify zero camera shake anywhere and continuous L-to-R drift within every scene
for (let f = 0; f < DAY2_INDIA_FRAMES; f += 3) {
  assert(day2Camera(f).roll === 0, `Unexpected roll shake at frame ${f}`);
}

for (const [label, f0, f1] of [
  ["S1", 0, 317],
  ["S2", 355, 581],
  ["S3_hero", 610, 734],
  ["S3_tank", 735, 923],
  ["S4_A", 924, 1199],
  ["S5", 1392, 1799],
] as const) {
  const c0 = day2Camera(f0);
  const c1 = day2Camera(f1);
  assert(c1.pos[0] > c0.pos[0], `${label} camera must drift left-to-right (${c0.pos[0]} -> ${c1.pos[0]})`);
}

// Scene 1: Unobstructed Pakistan Taunt past fence + headroom
const s1Cam = day2Camera(160);
assert(s1Cam.pos[2] < -12.8 && s1Cam.pos[1] > 1.8, "S1 camera must be past fence and elevated");
const s1Pak = projectNDC(s1Cam, [PAK_TAUNT_POS[0], 1.5, PAK_TAUNT_POS[1]]);
const s1PakHead = projectNDC(s1Cam, [PAK_TAUNT_POS[0], 2.1, PAK_TAUNT_POS[1]]);
assert(Math.abs(s1Pak.x) < 0.4 && s1PakHead.y < 0.65, `S1 Pak framing off: ${JSON.stringify({ s1Pak, s1PakHead })}`);

// Scene 2: Unobstructed China Taunt past fence + headroom
const s2Cam = day2Camera(460);
assert(s2Cam.pos[2] < -12.8 && s2Cam.pos[1] > 1.8, "S2 camera must be past fence and elevated");
const s2China = projectNDC(s2Cam, [CHINA_TAUNT_POS[0], 1.5, CHINA_TAUNT_POS[1]]);
const s2ChinaHead = projectNDC(s2Cam, [CHINA_TAUNT_POS[0], 2.1, CHINA_TAUNT_POS[1]]);
assert(Math.abs(s2China.x) < 0.4 && s2ChinaHead.y < 0.65, `S2 China framing off: ${JSON.stringify({ s2China, s2ChinaHead })}`);

// Scene 3: Hero emotional -> proud + @indiakifauj headroom + Tiranga + Tank arrival
const s3CamHero = day2Camera(650);
const s3Hero = projectNDC(s3CamHero, [HERO_POS[0], 1.5, HERO_POS[1]]);
const s3Badge = projectNDC(s3CamHero, [HERO_POS[0], 2.25, HERO_POS[1]]);
assert(Math.abs(s3Hero.x) < 0.45 && s3Badge.y < 0.72, `S3 Hero/badge off: ${JSON.stringify({ s3Hero, s3Badge })}`);

const s3CamTank = day2Camera(910);
const s3HeroEnd = projectNDC(s3CamTank, [HERO_POS[0], 1.5, HERO_POS[1]]);
const s3TankEnd = projectNDC(s3CamTank, [TANK_REST_POS[0], 1.1, TANK_REST_POS[1]]);
assert(Math.abs(s3HeroEnd.x) < 0.85 && Math.abs(s3TankEnd.x) < 0.85, `S3 Hero+Tank off: ${JSON.stringify({ s3HeroEnd, s3TankEnd })}`);

// Scene 4 Phase A: All 11 named squadmates framed cleanly on both sides of Hero
const s4ACam = day2Camera(1185);
for (const sp of SQUAD_SPAWNS) {
  const ndc = projectNDC(s4ACam, [sp.x, 1.4, sp.z]);
  assert(Math.abs(ndc.x) < 0.94 && Math.abs(ndc.y) < 0.88, `S4A spawn ${sp.username} off: ${JSON.stringify(ndc)}`);
}

// Scene 4 Phase B: Bird's-eye rise
const s4BCam = day2Camera(1385);
assert(s4BCam.pos[1] > 7.5, `S4B camera must elevate high (${s4BCam.pos[1]})`);

// Scene 5 Finale: FULL Tank silhouette + Hero/Squad + Fighter Jet in sky inside 9:16 frame
const s5Cam = day2Camera(1600);
const s5TankLeft = projectNDC(s5Cam, [TANK_REST_POS[0] - 1.5, 1.0, TANK_REST_POS[1]]);
const s5TankRight = projectNDC(s5Cam, [TANK_REST_POS[0] + 1.5, 1.0, TANK_REST_POS[1]]);
const s5Jet = projectNDC(s5Cam, [0.5, 8.9, -10.4]);
assert(Math.abs(s5TankLeft.x) < 0.88 && Math.abs(s5TankRight.x) < 0.88, `S5 Tank clipped: ${JSON.stringify({ s5TankLeft, s5TankRight })}`);
assert(Math.abs(s5Jet.x) < 0.85 && s5Jet.y < 0.92 && s5Jet.y > 0.05, `S5 Jet off: ${JSON.stringify(s5Jet)}`);

console.log("ALL DAY2_INDIA_KI_FAUJ CHECKS PASSED!", {
  s1Pak,
  s2China,
  s3Hero,
  s3TankEnd,
  s5TankLeft,
  s5TankRight,
  s5Jet,
});
