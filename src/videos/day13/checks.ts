// Smoke & framing checks for Day13KarkhanaShort (runs in Node via esbuild, zero Chromium)
import * as THREE from "three";
import { AT, CUTS, DAY13_FPS, DAY13_FRAMES, day13Cameras, type CamPose } from "./timeline";
import { VO_RMS } from "./voRms";

function projectNDC(pose: CamPose, aspect: number, worldPt: readonly [number, number, number]) {
  const cam = new THREE.PerspectiveCamera(pose.fov, aspect, 0.08, 220);
  cam.position.set(...pose.pos);
  cam.lookAt(...pose.target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(worldPt[0], worldPt[1], worldPt[2]).project(cam);
  return { x: Number(v.x.toFixed(3)), y: Number(v.y.toFixed(3)), z: Number(v.z.toFixed(3)) };
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`CHECK FAILED: ${msg}`);
}

assert(DAY13_FPS === 30, "FPS must be 30");
assert(DAY13_FRAMES === 2340, "Frames must be 2340");
assert(VO_RMS.length === 2340, `VO_RMS length ${VO_RMS.length} !== 2340`);
assert(CUTS.S10_END === 2340, "Scene 10 must end at 2340");

// Check Scene 1 Hero centered
const s1 = day13Cameras(60);
assert(!s1.split, "S1 not split");
if (!s1.split) {
  const ndc = projectNDC(s1.main, 1080 / 1920, [AT.HERO_WORKSHOP[0], 1.1, AT.HERO_WORKSHOP[2]]);
  assert(Math.abs(ndc.x) < 0.3 && Math.abs(ndc.y) < 0.4, `S1 hero off: ${JSON.stringify(ndc)}`);
}

// Check Scene 3 split screen (aspect = 540 / 1920)
const s3 = day13Cameras(400);
assert(s3.split, "S3 must be split");
if (s3.split) {
  const l = projectNDC(s3.left, 540 / 1920, [AT.HERO_WORKSHOP[0], 1.15, AT.HERO_WORKSHOP[2]]);
  const r = projectNDC(s3.right, 540 / 1920, [AT.FRIEND_YARD[0], 1.15, AT.FRIEND_YARD[2]]);
  assert(Math.abs(l.x) < 0.4 && Math.abs(r.x) < 0.4, `S3 split off: ${JSON.stringify({ l, r })}`);
}

// Check Scene 5 Night Yard (Hero + BIG BULL e-rickshaw)
const s5 = day13Cameras(880);
if (!s5.split) {
  const h = projectNDC(s5.main, 1080 / 1920, [AT.HERO_YARD[0], 1.0, AT.HERO_YARD[2]]);
  const rick = projectNDC(s5.main, 1080 / 1920, [-2.75, 0.9, 8.9]);
  assert(Math.abs(h.x) < 0.6 && Math.abs(rick.x) < 0.95, `S5 night yard off: ${JSON.stringify({ h, rick })}`);
}

// Check Scene 7 split screen (Hero cabin + Friend other site)
const s7 = day13Cameras(1400);
assert(s7.split, "S7 must be split");
if (s7.split) {
  const l = projectNDC(s7.left, 540 / 1920, [AT.HERO_CABIN[0], 1.15, AT.HERO_CABIN[2]]);
  const r = projectNDC(s7.right, 540 / 1920, [AT.FRIEND_SITE[0], 1.15, AT.FRIEND_SITE[2]]);
  assert(Math.abs(l.x) < 0.4 && Math.abs(r.x) < 0.4, `S7 split off: ${JSON.stringify({ l, r })}`);
}

// Check Scene 10 Finale 360 hold
const s10 = day13Cameras(2200);
if (!s10.split) {
  const h = projectNDC(s10.main, 1080 / 1920, [AT.HERO_FRONT[0], 1.0, AT.HERO_FRONT[2]]);
  assert(Math.abs(h.x) < 0.7 && h.z > -1 && h.z < 1, `S10 finale hero off: ${JSON.stringify(h)}`);
}

console.log("ALL DAY13_KARKHANA_SHORT CHECKS PASSED!");
