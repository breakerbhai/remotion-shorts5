// Smoke & NDC headroom checks for Day14ViewsShort (runs in Node via esbuild, zero Chromium)
import * as THREE from "three";
import { AT, CUTS, DAY14_FPS, DAY14_FRAMES, day14Cameras, type CamPose } from "./timeline";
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
  maxTopY = 0.78,
  minFeetY = -0.96
) {
  const top = projectNDC(pose, ASPECT, [at[0], at[1] + 1.88, at[2]]);
  const feet = projectNDC(pose, ASPECT, [at[0], at[1], at[2]]);
  const sideR = projectNDC(pose, ASPECT, [at[0] + 0.45, at[1] + 1.4, at[2]]);
  const sideL = projectNDC(pose, ASPECT, [at[0] - 0.45, at[1] + 1.4, at[2]]);
  assert(
    top.y < maxTopY && feet.y > minFeetY && Math.abs(sideR.x) < 0.9 && Math.abs(sideL.x) < 0.9,
    `${label} clipped: ${JSON.stringify({ top, feet, sideR, sideL })}`
  );
  return { top, feet };
}

// Scene 1: Studio Hook (initial + zoomed)
checkFraming("S1_start", day14Cameras(30), AT.HERO_STUDIO, 0.78);
checkFraming("S1_zoom", day14Cameras(210), AT.HERO_STUDIO, 0.82);

// Scene 2: Milestone Flex (jump peak y + 0.35m below milestone card)
checkFraming("S2_flex", day14Cameras(300), AT.HERO_STUDIO, 0.78);
checkFraming("S2_jump_peak", day14Cameras(383), [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1] + 0.35, AT.HERO_STUDIO[2]], 0.78);

// Scene 3: Bedroom (Night & Morning)
checkFraming("S3_night", day14Cameras(560), AT.HERO_BEDROOM, 0.78);
checkFraming("S3_morning", day14Cameras(730), AT.HERO_BEDROOM, 0.78);

// Scene 4: Karkhana 10:00 AM
checkFraming("S4_karkhana", day14Cameras(880), AT.HERO_KARKHANA, 0.78);

// Scene 5: Punchline 3:00 PM -> 7:00 PM
checkFraming("S5_start", day14Cameras(1010), AT.HERO_KARKHANA, 0.78);
checkFraming("S5_pullback", day14Cameras(1140), AT.HERO_KARKHANA, 0.78);

// Scene 6: CTA Ending — feet above bottom CTA buttons (bottom: 148 -> y_ndc ~ -0.78)
const s6 = checkFraming("S6_cta", day14Cameras(1320), AT.HERO_CTA, 0.78, -0.72);
console.log("Day14ViewsShort checks PASSED! S6 feet.y =", s6.feet.y);
