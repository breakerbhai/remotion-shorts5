// Smoke, pacing & NDC headroom checks for Day14ViewsShort (runs in Node via esbuild, zero Chromium)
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

function checkFocusInFrame(label: string, pose: CamPose, focusPt: readonly [number, number, number]) {
  const p = projectNDC(pose, ASPECT, focusPt);
  assert(
    Math.abs(p.x) < 0.85 && Math.abs(p.y) < 0.85 && p.z < 1,
    `${label} focus out of frame: ${JSON.stringify(p)}`
  );
}

// Verify handheld drift & dynamic motion across every 15-frame window
for (let f = 0; f < DAY14_FRAMES - 15; f += 15) {
  const a = day14Cameras(f);
  const b = day14Cameras(f + 15);
  const delta = Math.hypot(
    a.pos[0] - b.pos[0],
    a.pos[1] - b.pos[1],
    a.pos[2] - b.pos[2]
  );
  assert(delta > 0.008, `Camera froze between frame ${f} and ${f + 15} (delta=${delta})`);
}

// Scene 1: Dynamic Intro (phone close-up -> pull-back reveal -> low-angle -> MCU zoom)
checkFocusInFrame("S1_intro_phone", day14Cameras(20), [AT.HERO_STUDIO[0] + 0.15, AT.HERO_STUDIO[1] + 1.15, AT.HERO_STUDIO[2] + 0.35]);
checkFraming("S1_reveal", day14Cameras(82), AT.HERO_STUDIO, 0.84);
checkFraming("S1_lowAngle", day14Cameras(125), AT.HERO_STUDIO, 0.84);
checkFraming("S1_mcuZoom", day14Cameras(210), AT.HERO_STUDIO, 0.88, -1.15);

// Scene 2: OTS -> Low-Angle Jump -> Side Tracking
checkFocusInFrame("S2_ots", day14Cameras(280), [AT.HERO_STUDIO[0] + 0.25, AT.HERO_STUDIO[1] + 1.18, AT.HERO_STUDIO[2] + 0.4]);
checkFraming("S2_jumpPrep", day14Cameras(350), AT.HERO_STUDIO, 0.82);
checkFraming("S2_jumpPeak", day14Cameras(383), [AT.HERO_STUDIO[0], AT.HERO_STUDIO[1] + 0.38, AT.HERO_STUDIO[2]], 0.82);
checkFraming("S2_sideTrack", day14Cameras(440), AT.HERO_STUDIO, 0.82);

// Scene 3: Bedroom (MCU -> OTS -> Low-Angle -> Side Tracking)
checkFocusInFrame("S3_nightMCU", day14Cameras(525), [AT.HERO_BEDROOM[0], AT.HERO_BEDROOM[1] + 1.25, AT.HERO_BEDROOM[2]]);
checkFocusInFrame("S3_nightOTS", day14Cameras(605), [AT.HERO_BEDROOM[0] + 0.12, AT.HERO_BEDROOM[1] + 1.0, AT.HERO_BEDROOM[2] + 0.45]);
checkFraming("S3_morningLow", day14Cameras(695), AT.HERO_BEDROOM, 0.85, -1.1);
checkFraming("S3_morningTrack", day14Cameras(750), AT.HERO_BEDROOM, 0.85, -1.1);

// Scene 4: Karkhana (Side Tracking -> OTS -> Low-Angle)
checkFraming("S4_sideTrack", day14Cameras(815), AT.HERO_KARKHANA, 0.82);
checkFocusInFrame("S4_ots", day14Cameras(890), [AT.HERO_KARKHANA[0] - 0.1, AT.HERO_KARKHANA[1] + 1.15, AT.HERO_KARKHANA[2] + 0.45]);
checkFraming("S4_lowAngle", day14Cameras(955), AT.HERO_KARKHANA, 0.82);

// Scene 5: Punchline (MCU cushion carry -> Wide Pullback)
checkFraming("S5_mcuCarry", day14Cameras(1030), AT.HERO_KARKHANA, 0.85, -1.12);
checkFraming("S5_pullback", day14Cameras(1140), AT.HERO_KARKHANA, 0.82);

// Scene 6: CTA Ending — feet above bottom CTA buttons
checkFraming("S6_walk", day14Cameras(1210), AT.HERO_CTA, 0.82, -0.78);
checkFraming("S6_followLow", day14Cameras(1300), AT.HERO_CTA, 0.82, -0.76);
const s6 = checkFraming("S6_shareMCU", day14Cameras(1400), AT.HERO_CTA, 0.82, -0.76);

// Verify actor props & locomotion states exist as expected
assert(activeActorsForFrame(10)[0].phoneHand === "R", "Intro must show glowing phone in R hand");
assert(activeActorsForFrame(1010)[0].cushionHeld === true, "Scene 5a must attach cushion to hands");
assert(activeActorsForFrame(383)[0].squash !== undefined, "Jump must apply squash & stretch");

console.log("Day14ViewsShort checks PASSED! S6 feet.y =", s6.feet.y);
