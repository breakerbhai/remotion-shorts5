// Smoke & NDC headroom checks for Day13KarkhanaShort (runs in Node via esbuild, zero Chromium)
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

// Character hair top is ~1.88m, shoulders ~0.48m wide
function checkFullBodyHeadroom(
  label: string,
  pose: CamPose,
  aspect: number,
  at: readonly [number, number, number],
  maxTopY = 0.78
) {
  const top = projectNDC(pose, aspect, [at[0], at[1] + 1.88, at[2]]);
  const feet = projectNDC(pose, aspect, [at[0], at[1], at[2]]);
  const sideR = projectNDC(pose, aspect, [at[0] + 0.45, at[1] + 1.4, at[2]]);
  const sideL = projectNDC(pose, aspect, [at[0] - 0.45, at[1] + 1.4, at[2]]);
  assert(
    top.y < maxTopY && feet.y > -0.95 && Math.abs(sideR.x) < 0.88 && Math.abs(sideL.x) < 0.88,
    `${label} clipped: ${JSON.stringify({ top, feet, sideR, sideL })}`
  );
  return { top, feet };
}

// Scene 1
const s1 = day13Cameras(60);
if (!s1.split) checkFullBodyHeadroom("S1", s1.main, 1080 / 1920, AT.HERO_WORKSHOP, 0.72);

// Scene 2: separated Hero & Manager
const s2 = day13Cameras(220);
if (!s2.split) {
  checkFullBodyHeadroom("S2_hero", s2.main, 1080 / 1920, AT.HERO_CABIN);
  checkFullBodyHeadroom("S2_mgr", s2.main, 1080 / 1920, AT.MANAGER_DOOR);
}

// Scene 3: split screen (540x1920)
const s3 = day13Cameras(400);
assert(s3.split, "S3 must be split");
if (s3.split) {
  checkFullBodyHeadroom("S3_left", s3.left, 540 / 1920, AT.HERO_WORKSHOP);
  checkFullBodyHeadroom("S3_right", s3.right, 540 / 1920, AT.FRIEND_YARD);
}

// Scene 4: PAKKA WADA badge headroom (top: 64 -> y_ndc ~0.78, so character top < 0.58!)
const s4a = day13Cameras(580);
if (!s4a.split) checkFullBodyHeadroom("S4a_friend", s4a.main, 1080 / 1920, AT.FRIEND_YARD, 0.58);
const s4b = day13Cameras(720);
if (!s4b.split) checkFullBodyHeadroom("S4b_hero", s4b.main, 1080 / 1920, AT.HERO_WORKSHOP, 0.58);

// Scene 5: Night Yard (Hero + uncropped BIG BULL e-rickshaw)
const s5 = day13Cameras(880);
if (!s5.split) {
  checkFullBodyHeadroom("S5_hero", s5.main, 1080 / 1920, AT.HERO_YARD);
  const rickLeft = projectNDC(s5.main, 1080 / 1920, [-3.3, 1.0, 9.2]);
  assert(rickLeft.x > -0.92, `S5 BIG BULL cropped on left: ${JSON.stringify(rickLeft)}`);
}

// Scene 6: Cabin reach & worry
const s6 = day13Cameras(1150);
if (!s6.split) checkFullBodyHeadroom("S6_hero", s6.main, 1080 / 1920, AT.HERO_CABIN);

// Scene 7: split screen (Hero cabin + Friend other site)
const s7 = day13Cameras(1400);
assert(s7.split, "S7 must be split");
if (s7.split) {
  checkFullBodyHeadroom("S7_left", s7.left, 540 / 1920, AT.HERO_CABIN);
  checkFullBodyHeadroom("S7_right", s7.right, 540 / 1920, AT.FRIEND_SITE);
}

// Scene 8: Angry Hero + Office Cabin zoom-out
const s8 = day13Cameras(1580);
if (!s8.split) checkFullBodyHeadroom("S8_hero", s8.main, 1080 / 1920, AT.HERO_WORKSHOP);

// Scene 9: Hero feet above lower DOUBLE VERIFY FIRST! banner (bottom: 135 -> y_ndc ~ -0.68)
const s9 = day13Cameras(1930);
if (!s9.split) {
  const { feet } = checkFullBodyHeadroom("S9_hero", s9.main, 1080 / 1920, AT.HERO_FRONT);
  assert(feet.y > -0.56, `S9 feet overlap banner: ${JSON.stringify(feet)}`);
}

// Scene 10: Centered Hero from frame 2040 onward, above lower CTA pills
const s10start = day13Cameras(2040);
if (!s10start.split) {
  const h0 = projectNDC(s10start.main, 1080 / 1920, [AT.HERO_FRONT[0], 1.1, AT.HERO_FRONT[2]]);
  const { feet } = checkFullBodyHeadroom("S10_start", s10start.main, 1080 / 1920, AT.HERO_FRONT);
  assert(Math.abs(h0.x) < 0.2 && feet.y > -0.46, `S10 start off-center or overlapping CTAs: ${JSON.stringify({ h0, feet })}`);
}

console.log("ALL DAY13_KARKHANA_SHORT HEADROOM & FRAMING CHECKS PASSED!");
