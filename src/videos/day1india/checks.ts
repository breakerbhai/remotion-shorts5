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

// Check Scene 2 Hero + Tiranga mast framing
const s2Cam = day1Camera(260);
const heroNdc = projectNDC(s2Cam, [HERO_POS[0], 1.2, HERO_POS[1]]);
const flagNdc = projectNDC(s2Cam, [-7.8, 5.5, -9.4]);
assert(Math.abs(heroNdc.x) < 0.7 && Math.abs(heroNdc.y) < 0.7, `Hero out of frame in S2: ${JSON.stringify(heroNdc)}`);
assert(flagNdc.z > -1 && flagNdc.z < 1 && Math.abs(flagNdc.x) < 0.95, `Tiranga flag out of frame in S2: ${JSON.stringify(flagNdc)}`);

// Check Scene 3 Pakistan close-up framing
const s3Cam = day1Camera(420);
const pak1 = projectNDC(s3Cam, [-0.58, 1.3, -15.4]);
const pak2 = projectNDC(s3Cam, [0.62, 1.3, -15.9]);
assert(Math.abs(pak1.x) < 0.85 && Math.abs(pak2.x) < 0.85, `Pakistan duo out of frame in S3: ${JSON.stringify({ pak1, pak2 })}`);

// Check Scene 4 Impact framing (hero + impact point both visible)
const s4Cam = day1Camera(635);
const s4Hero = projectNDC(s4Cam, [HERO_POS[0], 1.2, HERO_POS[1]]);
const s4Imp = projectNDC(s4Cam, [IMPACT_POS[0], 0.5, IMPACT_POS[1]]);
assert(Math.abs(s4Hero.x) < 0.9 && Math.abs(s4Imp.x) < 0.9, `Impact framing off in S4: ${JSON.stringify({ s4Hero, s4Imp })}`);

// Check Scene 5 Hero push-in + burning crater behind shoulder
const s5Cam = day1Camera(860);
const s5Hero = projectNDC(s5Cam, [HERO_POS[0], 1.5, HERO_POS[1]]);
const s5Fire = projectNDC(s5Cam, [IMPACT_POS[0], 1.5, IMPACT_POS[1]]);
assert(Math.abs(s5Hero.x) < 0.7 && Math.abs(s5Fire.x) < 0.8 && s5Fire.z > -1 && s5Fire.z < 1, `S5 framing off: ${JSON.stringify({ s5Hero, s5Fire })}`);

// Check Scene 6 CTA framing
const s6Cam = day1Camera(1050);
const s6Hero = projectNDC(s6Cam, [HERO_POS[0], 1.3, HERO_POS[1]]);
assert(Math.abs(s6Hero.x) < 0.4, `S6 hero off-center: ${JSON.stringify(s6Hero)}`);

// Check Scene 7 Squad + Tank framing
const s7Cam = day1Camera(1360);
const s7Tank = projectNDC(s7Cam, [2.85, 1.1, 0.35]);
assert(Math.abs(s7Tank.x) < 0.9 && Math.abs(s7Tank.y) < 0.8, `S7 tank out of frame: ${JSON.stringify(s7Tank)}`);
for (const sp of SQUAD_SPAWNS) {
  const ndc = projectNDC(s7Cam, [sp.x, 1.2, sp.z]);
  assert(Math.abs(ndc.x) < 1.0 && ndc.z > -1 && ndc.z < 1, `Squad spawn ${sp.username} out of frame: ${JSON.stringify(ndc)}`);
}

console.log("ALL DAY1_INDIA_KI_FAUJ CHECKS PASSED!", { heroNdc, flagNdc, pak1, pak2, s4Hero, s4Imp, s5Hero, s5Fire, s7Tank });
