// Smoke & framing checks for Day1IndiaKiFauj (runs in Node via esbuild, zero Chromium)
import * as THREE from "three";
import { CUTS, DAY1_INDIA_FPS, DAY1_INDIA_FRAMES, HERO_POS, IMPACT_POS, SQUAD_SPAWNS, day1Camera } from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(
  camState: ReturnType<typeof day1Camera>,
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

assert(DAY1_INDIA_FPS === 30, "FPS must be 30");
assert(DAY1_INDIA_FRAMES === 1590, "Frames must be 1590");
assert(VO_RMS.length === 1590, `VO_RMS length ${VO_RMS.length} !== 1590`);
assert(CUTS.S8_END === 1590, "Scene 8 must end at 1590");

// Verify continuous L-to-R lateral camera drift across scenes
for (const [label, f0, f1] of [
  ["S1", 0, 179],
  ["S2", 195, 329],
  ["S3", 330, 539],
  ["S5", 750, 959],
  ["S6", 960, 1169],
  ["S7", 1170, 1409],
  ["S8", 1410, 1589],
] as const) {
  const c0 = day1Camera(f0);
  const c1 = day1Camera(f1);
  assert(c1.pos[0] > c0.pos[0], `${label} camera must pan left-to-right (${c0.pos[0]} -> ${c1.pos[0]})`);
}

// Scene 2 Hero + @indiakifauj headroom + Tiranga mast framing
const s2Cam = day1Camera(260);
const heroNdc = projectNDC(s2Cam, [HERO_POS[0], 1.5, HERO_POS[1]]);
const badgeNdc = projectNDC(s2Cam, [HERO_POS[0], 2.25, HERO_POS[1]]);
const flagNdc = projectNDC(s2Cam, [-7.8, 5.5, -9.4]);
assert(Math.abs(heroNdc.x) < 0.5 && Math.abs(badgeNdc.y) < 0.85, `S2 hero/badge off: ${JSON.stringify({ heroNdc, badgeNdc })}`);
assert(flagNdc.z > -1 && flagNdc.z < 1 && Math.abs(flagNdc.x) < 0.95, `S2 Tiranga off: ${JSON.stringify(flagNdc)}`);

// Scene 3 Unobstructed Pakistan close-up framing (no shake!)
const s3Cam = day1Camera(420);
assert(s3Cam.roll === 0 && s3Cam.pos[2] < -12.6, "S3 camera must be past fence (-12.5) with zero shake roll");
const pak1 = projectNDC(s3Cam, [-0.55, 1.4, -16.2]);
const pak2 = projectNDC(s3Cam, [0.68, 1.4, -16.5]);
assert(Math.abs(pak1.x) < 0.8 && Math.abs(pak2.x) < 0.8, `S3 duo out of frame: ${JSON.stringify({ pak1, pak2 })}`);

// Scene 4 Impact framing (hero + impact behind him both visible)
const s4Cam = day1Camera(635);
const s4Hero = projectNDC(s4Cam, [HERO_POS[0], 1.4, HERO_POS[1]]);
const s4Imp = projectNDC(s4Cam, [IMPACT_POS[0], 0.8, IMPACT_POS[1]]);
assert(Math.abs(s4Hero.x) < 0.8 && Math.abs(s4Imp.x) < 0.8, `S4 framing off: ${JSON.stringify({ s4Hero, s4Imp })}`);

// Scene 5 Hero push-in + @indiakifauj generous headroom + fire behind him
const s5Cam = day1Camera(860);
const s5Hero = projectNDC(s5Cam, [HERO_POS[0], 1.5, HERO_POS[1]]);
const s5Badge = projectNDC(s5Cam, [HERO_POS[0], 2.25, HERO_POS[1]]);
const s5Fire = projectNDC(s5Cam, [IMPACT_POS[0], 1.5, IMPACT_POS[1]]);
assert(Math.abs(s5Hero.x) < 0.5 && s5Badge.y < 0.8 && Math.abs(s5Fire.x) < 0.85, `S5 framing off: ${JSON.stringify({ s5Hero, s5Badge, s5Fire })}`);

// Scene 7 & 8 Elevated wide framing: FULL Tank + ALL spawned squadmates + Fighter Jet in sky!
const s7Cam = day1Camera(1380);
const s7TankRear = projectNDC(s7Cam, [3.6, 1.0, 2.2]);
const s7TankFront = projectNDC(s7Cam, [1.2, 1.0, -0.4]);
assert(Math.abs(s7TankRear.x) < 0.9 && Math.abs(s7TankFront.x) < 0.9, `S7 tank clipped: ${JSON.stringify({ s7TankRear, s7TankFront })}`);
for (const sp of SQUAD_SPAWNS) {
  const ndc = projectNDC(s7Cam, [sp.x, 1.2, sp.z]);
  assert(Math.abs(ndc.x) < 0.92 && Math.abs(ndc.y) < 0.85, `S7 spawn ${sp.username} off: ${JSON.stringify(ndc)}`);
  // Must stand cleanly on clear ground in front of burning crater
  assert(sp.z > IMPACT_POS[1] + 2.5, `${sp.username} too close to fire!`);
}

const s8Cam = day1Camera(1520);
const s8Tank = projectNDC(s8Cam, [2.25, 1.1, 0.95]);
const s8Jet = projectNDC(s8Cam, [2.5, 8.2, -12.5]);
assert(Math.abs(s8Tank.x) < 0.85 && Math.abs(s8Jet.x) < 0.85 && s8Jet.y < 0.9 && s8Jet.y > -0.2, `S8 Tank+Jet framing off: ${JSON.stringify({ s8Tank, s8Jet })}`);

console.log("ALL DAY1_INDIA_KI_FAUJ UPGRADE CHECKS PASSED!", {
  heroNdc,
  badgeNdc,
  pak1,
  pak2,
  s4Hero,
  s4Imp,
  s5Hero,
  s5Badge,
  s5Fire,
  s7TankRear,
  s7TankFront,
  s8Tank,
  s8Jet,
});
