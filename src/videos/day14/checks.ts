// Smoke, front-camera lock, headroom & badge separation checks for Day14ViewsShort (Node via esbuild)
import * as THREE from "three";
import { AT, CUTS, DAY14_FPS, DAY14_FRAMES, day14Cameras, type CamPose } from "./timeline";
import { activeActorsForFrame } from "./acting";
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

assert(DAY14_FPS === 30, "FPS must be 30");
assert(DAY14_FRAMES === 1440, "Frames must be 1440");
assert(VO_RMS.length === 1440, `VO_RMS length ${VO_RMS.length} !== 1440`);
assert(CUTS.S6_END === 1440, "Scene 6 must end at 1440");

const ASPECT = 1080 / 1920;

function checkFraming(
  label: string,
  pose: CamPose,
  at: readonly [number, number, number],
  maxTopY = 0.85,
  minFeetY = -0.98
) {
  const top = projectNDC(pose, ASPECT, [at[0], at[1] + 1.88, at[2]]);
  const feet = projectNDC(pose, ASPECT, [at[0], at[1], at[2]]);
  const sideR = projectNDC(pose, ASPECT, [at[0] + 0.45, at[1] + 1.4, at[2]]);
  const sideL = projectNDC(pose, ASPECT, [at[0] - 0.45, at[1] + 1.4, at[2]]);
  assert(
    top.y < maxTopY && feet.y > minFeetY && Math.abs(sideR.x) < 0.94 && Math.abs(sideL.x) < 0.94,
    `${label} clipped: ${JSON.stringify({ top, feet, sideR, sideL })}`
  );
  return { top, feet };
}

// 1. Verify handheld drift AND strict front-of-character camera lock across ALL frames
for (let f = 0; f < DAY14_FRAMES; f += 5) {
  const pose = day14Cameras(f);
  const act = activeActorsForFrame(f)[0];
  assert(
    pose.pos[2] > act.at[2] + 1.8,
    `Back-of-head / close clip risk at frame ${f}: cam.z=${pose.pos[2]}, actor.z=${act.at[2]}`
  );
  if (f + 15 < DAY14_FRAMES) {
    const b = day14Cameras(f + 15);
    const delta = Math.hypot(pose.pos[0] - b.pos[0], pose.pos[1] - b.pos[1], pose.pos[2] - b.pos[2]);
    assert(delta > 0.008, `Camera froze between frame ${f} and ${f + 15} (delta=${delta})`);
  }
}

// 2. Scene 1: Opening hook centered at frame 0 + cuts cleanly framed
checkFraming("S1_frame0", day14Cameras(0), AT.HERO_STUDIO, 0.82);
checkFraming("S1_frame15", day14Cameras(15), AT.HERO_STUDIO, 0.82);
checkFraming("S1_lowAngle", day14Cameras(125), AT.HERO_STUDIO, 0.84);
checkFraming("S1_mcuZoom", day14Cameras(210), AT.HERO_STUDIO, 0.84);

// 3. Scene 2: Front-locked Milestone Flex (z >= 4.4) + Jump
assert(day14Cameras(270).pos[2] >= 4.4, "Scene 2a must keep camera z >= 4.4");
checkFraming("S2_flex", day14Cameras(270), AT.HERO_STUDIO, 0.82);
checkFraming("S2_jumpPrep", day14Cameras(350), AT.HERO_STUDIO, 0.82);
checkFraming("S2_jumpPeak", day14Cameras(383), [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1] + 0.38, AT.HERO_STUDIO[2]], 0.82);
checkFraming("S2_sideTrack", day14Cameras(440), AT.HERO_STUDIO, 0.82);

// 4. Scene 3: Bedroom front-side views (never behind character)
checkFraming("S3_nightA", day14Cameras(525), AT.HERO_BEDROOM, 0.82);
checkFraming("S3_nightB", day14Cameras(605), AT.HERO_BEDROOM, 0.82);
checkFraming("S3_morningLow", day14Cameras(695), AT.HERO_BEDROOM, 0.82);
checkFraming("S3_morningTrack", day14Cameras(750), AT.HERO_BEDROOM, 0.82);

// 5. Scene 4: Karkhana front-side 3/4 views facing brick wall
checkFraming("S4_sideTrack", day14Cameras(815), AT.HERO_KARKHANA, 0.82);
checkFraming("S4_front34", day14Cameras(890), AT.HERO_KARKHANA, 0.82);
checkFraming("S4_lowAngle", day14Cameras(955), AT.HERO_KARKHANA, 0.82);

// 6. Scene 5: Punchline cushion carry -> seated at 0:35 (1050f) -> evening wipe
checkFraming("S5_carry", day14Cameras(1020), AT.HERO_KARKHANA, 0.82);
checkFraming("S5_pullback", day14Cameras(1140), AT.HERO_KARKHANA, 0.82);
assert(activeActorsForFrame(1020)[0].cushionHeld === true, "Scene 5a must hold cushion before 1050f");
assert(activeActorsForFrame(1050)[0].cushionHeld === false, "Scene 5a must release cushion at 1050f (0:35)");

// 7. Scene 6: CTA Ending — feet above bottom CTA buttons & IG/YT badges clear of head
checkFraming("S6_walk", day14Cameras(1210), AT.HERO_CTA, 0.82, -0.76);
checkFraming("S6_followLow", day14Cameras(1290), AT.HERO_CTA, 0.82, -0.74);
const s6 = checkFraming("S6_shareMCU", day14Cameras(1400), AT.HERO_CTA, 0.82, -0.74);

const igNdc = projectNDC(day14Cameras(1190), ASPECT, [-1.65, 2.18, -2.45]);
const headNdc = projectNDC(day14Cameras(1190), ASPECT, [AT.HERO_CTA[0], AT.HERO_CTA[1] + 1.5, AT.HERO_CTA[2]]);
assert(Math.abs(igNdc.x - headNdc.x) > 0.25, `IG icon too close to head in NDC: ig=${igNdc.x}, head=${headNdc.x}`);

console.log("Day14ViewsShort checks PASSED! S6 feet.y =", s6.feet.y, "IG separation =", Math.abs(igNdc.x - headNdc.x).toFixed(3));
