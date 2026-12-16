// Day11Short · 12-SCENE STORYBOARD CHECKERS (2160 frames @ 30fps):
//   1. CAMERA_STILL_PERCENT === 0.0% (11 declared cuts across 12 scenes)
//   2. IN_FRAME_CHARACTERS >= 1 on 100% of frames + vertical safe-zone (y: 18%..76%)
//   3. OVERLAP_COUNT === 0 across active characters & props (Factory + Kitchen)
//   4. ANKLE_SEPARATION >= 0.24 m on all active characters across all 2160 frames
//   5. FOOT_SLIDE === 0.0 mm/f within every scene + hand contact checks
//   6. CAMERA_CLEARANCE >= 0.90 m from walls, props & characters
//   7. EYE_OPENNESS >= 0.85 (outside brief 4-frame blinks)
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3, type Surface } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  BG1_BENCH,
  BG2_BENCH,
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S05,
  CUT_S06,
  CUT_S07,
  CUT_S08,
  CUT_S09,
  CUT_S10,
  CUT_S11,
  CUT_S12,
  D_SCALE,
  DECLARED_CUTS,
  DISPATCH_SOFAS,
  FACTORY,
  FOAM_STACK,
  FRAMES,
  HEIGHT,
  KITCHEN,
  KITCHEN_COUNTER,
  KITCHEN_TABLE,
  RAJU_BENCH,
  SETH_DESK,
  UPHOLSTERY_TABLE,
  WIDTH,
  day11Cam,
  isKitchenFrame,
} from "./layout";
import {
  HAND_R,
  activeCastForFrame,
  bg1Pose,
  bg2Pose,
  childPose,
  motherPose,
  rajuPose,
  sethPose,
} from "./acting";
import { CHILD, MOTHER, RAJU, SETH } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

const joints = (pose: Pose3, F: number) => {
  const c = day11Cam(F).pos.map((v) => v / D_SCALE);
  return solvePose(
    pose,
    new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize()
  );
};

const boxSurface = (cx: number, cy: number, cz: number, hw: number, hh: number, hd: number): Surface => (p) => {
  const dx = Math.abs(p[0] - cx) - hw;
  const dy = Math.abs(p[1] - cy) - hh;
  const dz = Math.abs(p[2] - cz) - hd;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0), Math.max(dz, 0)) + Math.min(Math.max(dx, dy, dz), 0);
};

type Cap = { x: number; z: number; y0: number; y1: number; r: number };
const bodyCaps = (pose: Pose3, width = 1, size = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE;
  const z = pose.hips[2] * D_SCALE;
  const y = pose.hips[1];
  const hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE * size, y1: (y + 1.3) * D_SCALE * size, r: 0.365 * width * D_SCALE * size },
    { x, z, y0: (y + 1.5) * D_SCALE * size, y1: (y + 2.2 - hr) * D_SCALE * size, r: hr * D_SCALE * size },
  ];
};

const airCaps = (A: Cap[], B: Cap[]) => {
  let w = Infinity;
  for (const a of A) for (const b of B) w = Math.min(w, capsuleAir(a, b));
  return w;
};

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: day11Cam,
  cuts: DECLARED_CUTS,
  limits: { maxCuts: 12, maxStillPct: 0.0, maxRoll: 18, maxFov: 112 },
});

const projCam = new THREE.PerspectiveCamera(84, WIDTH / HEIGHT, 0.05, 220);
let minInFrame = Infinity;
let minCamClearance = Infinity;
let worstCamClearFrame = 0;
let outOfSafeVertical = 0;
let worstVertDesc = "";
let minAnkleSep = Infinity;
let worstAnkleDesc = "";
let maxFrontErrDeg = 0;
let worstFrontDesc = "";
let minEyeOpen = Infinity;
let worstEyeDesc = "";

const factoryBoxes: [string, number, number, number, number, number][] = [
  ["RajuBench", RAJU_BENCH.at[0], RAJU_BENCH.at[1], RAJU_BENCH.w / 2, RAJU_BENCH.h, RAJU_BENCH.d / 2],
  ["SethDesk", SETH_DESK.at[0], SETH_DESK.at[1], SETH_DESK.w / 2, SETH_DESK.h, SETH_DESK.d / 2],
  ["FoamStack", FOAM_STACK.at[0], FOAM_STACK.at[1], FOAM_STACK.w / 2, FOAM_STACK.h, FOAM_STACK.d / 2],
  ["UphTable", UPHOLSTERY_TABLE.at[0], UPHOLSTERY_TABLE.at[1], UPHOLSTERY_TABLE.w / 2, UPHOLSTERY_TABLE.h, UPHOLSTERY_TABLE.d / 2],
  ["Bg1Bench", BG1_BENCH.at[0], BG1_BENCH.at[1], BG1_BENCH.w / 2, BG1_BENCH.h, BG1_BENCH.d / 2],
  ["Bg2Bench", BG2_BENCH.at[0], BG2_BENCH.at[1], BG2_BENCH.w / 2, BG2_BENCH.h, BG2_BENCH.d / 2],
  ...DISPATCH_SOFAS.map(([sx, sz], i) => [`Sofa${i}`, sx, sz, 0.72, 0.82, 0.42] as [string, number, number, number, number, number]),
];

const kitchenBoxes: [string, number, number, number, number, number][] = [
  ["KitchenCounter", KITCHEN_COUNTER.at[0], KITCHEN_COUNTER.at[1], KITCHEN_COUNTER.w / 2, KITCHEN_COUNTER.h, KITCHEN_COUNTER.d / 2],
  ["KitchenTable", KITCHEN_TABLE.at[0], KITCHEN_TABLE.at[1], KITCHEN_TABLE.w / 2, KITCHEN_TABLE.h, KITCHEN_TABLE.d / 2],
];

function pointToBoxDist(px: number, py: number, pz: number, cx: number, cz: number, hw: number, hh: number, hd: number) {
  const dx = Math.max(0, Math.abs(px - cx) - hw);
  const dy = Math.max(0, py - hh);
  const dz = Math.max(0, Math.abs(pz - cz) - hd);
  return Math.hypot(dx, dy, dz);
}

for (let F = 0; F < FRAMES; F++) {
  const s = day11Cam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  projCam.position.copy(cp);
  projCam.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  projCam.lookAt(tp);
  projCam.fov = s.fov;
  projCam.updateProjectionMatrix();
  projCam.updateMatrixWorld();

  const kitch = isKitchenFrame(F);
  const bounds = kitch ? KITCHEN : FACTORY;
  const wallClear = Math.min(
    cp.x - bounds.minX,
    bounds.maxX - cp.x,
    cp.z - bounds.minZ,
    bounds.maxZ - cp.z,
    cp.y
  );
  if (wallClear < minCamClearance) {
    minCamClearance = wallClear;
    worstCamClearFrame = F;
  }
  const boxes = kitch ? kitchenBoxes : factoryBoxes;
  for (const [, bx, bz, hw, hh, hd] of boxes) {
    const d = pointToBoxDist(cp.x, cp.y, cp.z, bx, bz, hw, hh, hd);
    if (d < minCamClearance) {
      minCamClearance = d;
      worstCamClearFrame = F;
    }
  }

  const cast = activeCastForFrame(F);
  const activePoses = cast.map((c) => ({
    id: c.id,
    p: c.pose(F),
    width: c.style.width ?? 1,
    size: c.style.size ?? 1,
  }));

  // Active subject eyeline check (3/4 front-facing <= 32° from camera azimuth)
  const lead = kitch
    ? activePoses.find((a) => a.id === (F < CUT_S06 + 75 ? "mother" : "child"))
    : activePoses.find((a) =>
        a.id === (F >= CUT_S02 && F < CUT_S03 ? "raju" : "seth")
      );
  if (lead) {
    const ax = lead.p.hips[0] * D_SCALE;
    const az = lead.p.hips[2] * D_SCALE;
    const camAz = Math.atan2(cp.x - ax, cp.z - az);
    const headYaw = lead.p.head?.turn ?? lead.p.turn;
    const errDeg = Math.abs(Math.atan2(Math.sin(headYaw - camAz), Math.cos(headYaw - camAz))) * (180 / Math.PI);
    if (errDeg > maxFrontErrDeg) {
      maxFrontErrDeg = errDeg;
      worstFrontDesc = `${lead.id} at f${F} (${errDeg.toFixed(1)}°)`;
    }
  }

  let inFrameCount = 0;
  let bestTargetDist = Infinity;
  let primaryScreenY = 0.5;

  for (const item of activePoses) {
    const pose = item.p;
    const sc = item.size;

    // Eye openness check (outside brief 4-frame blinks)
    if ((pose.face.blink ?? 0) === 0 && pose.face.eyes === "moon") {
      const open = pose.face.lid ?? 0.75;
      if (open < minEyeOpen) {
        minEyeOpen = open;
        worstEyeDesc = `${item.id} at f${F}`;
      }
    }

    // Ankle separation >= 0.24 m in true world metres
    const fR = pose.footR.p;
    const fL = pose.footL.p;
    const sepM = Math.hypot((fR[0] - fL[0]) * D_SCALE * sc, (fR[2] - fL[2]) * D_SCALE * sc);
    if (sepM < minAnkleSep) {
      minAnkleSep = sepM;
      worstAnkleDesc = `${item.id} at f${F}`;
    }

    const cx = pose.hips[0] * D_SCALE;
    const cy = (pose.hips[1] + 0.72) * D_SCALE * sc;
    const cz = pose.hips[2] * D_SCALE;
    const dCam = Math.hypot(cp.x - cx, cp.y - cy, cp.z - cz);
    if (dCam < minCamClearance) {
      minCamClearance = dCam;
      worstCamClearFrame = F;
    }

    const p = new THREE.Vector3(cx, cy, cz).project(projCam);
    if (p.z > -1 && p.z < 1 && Math.abs(p.x) <= 0.88 && Math.abs(p.y) <= 0.78) {
      inFrameCount++;
      const dToTarget = Math.hypot(cx - tp.x, cz - tp.z);
      if (dToTarget < bestTargetDist) {
        bestTargetDist = dToTarget;
        primaryScreenY = (1 - p.y) * 0.5;
      }
    }
  }

  if (inFrameCount < minInFrame) minInFrame = inFrameCount;
  if (inFrameCount === 0 || primaryScreenY < 0.18 || primaryScreenY > 0.76) {
    outOfSafeVertical++;
    if (!worstVertDesc) {
      worstVertDesc = `f${F}: y=${(primaryScreenY * 100).toFixed(1)}%, inFrame=${inFrameCount}`;
    }
  }
}

let overlapCount = 0;
let minPairAir = Infinity;
let worstPairDesc = "";

for (let F = 0; F < FRAMES; F++) {
  const kitch = isKitchenFrame(F);
  const cast = activeCastForFrame(F);
  const all = cast.map((c) => ({
    name: c.id,
    caps: bodyCaps(c.pose(F), c.style.width ?? 1, c.style.size ?? 1),
  }));

  for (let i = 0; i < all.length; i++) {
    for (let j = i + 1; j < all.length; j++) {
      const d = airCaps(all[i].caps, all[j].caps);
      if (d < minPairAir) {
        minPairAir = d;
        worstPairDesc = `${all[i].name} <-> ${all[j].name} at f${F}`;
      }
      if (d < 0.15) overlapCount++;
    }
  }

  const boxes = kitch ? kitchenBoxes : factoryBoxes;
  for (const ch of all) {
    const cx = ch.caps[0].x;
    const cz = ch.caps[0].z;
    const cr = ch.caps[1].r;
    for (const [label, bx, bz, hw, hh, hd] of boxes) {
      const air = pointToBoxDist(cx, 0.8, cz, bx, bz, hw, hh, hd) - cr;
      if (air < 0.02) {
        overlapCount++;
        if (air < minPairAir) {
          minPairAir = air;
          worstPairDesc = `${ch.name} <-> ${label} at f${F}`;
        }
      }
    }
  }
}

const ANKLE_M = 0.034 * D_SCALE;
const rajuBenchSurf = boxSurface(
  RAJU_BENCH.at[0],
  RAJU_BENCH.h / 2,
  RAJU_BENCH.at[1],
  RAJU_BENCH.w / 2 + 0.03,
  RAJU_BENCH.h / 2,
  RAJU_BENCH.d / 2 + 0.03
);
const sethDeskSurf = boxSurface(
  SETH_DESK.at[0],
  SETH_DESK.h / 2,
  SETH_DESK.at[1],
  SETH_DESK.w / 2 + 0.04,
  SETH_DESK.h / 2,
  SETH_DESK.d / 2 + 0.04
);

const con = checkContacts({
  frames: FRAMES,
  touches: [
    {
      name: "Raju left hand on open-slat sofa frame (factory scenes)",
      from: 0,
      to: CUT_S03 - 1,
      point: (F) => m(joints(rajuPose(F), F).handL),
      radius: HAND_R,
      surface: rajuBenchSurf,
    },
    {
      name: "Seth left hand on wooden desk (Scene 01)",
      from: 0,
      to: CUT_S02 - 1,
      point: (F) => m(joints(sethPose(F), F).handL),
      radius: HAND_R,
      surface: sethDeskSurf,
    },
  ],
  feet: [
    { name: "Raju right foot (planted)", from: 0, to: CUT_S06 - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju right foot (post-kitchen planted)", from: CUT_S07, to: FRAMES - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "BG1 right foot (planted)", from: 0, to: CUT_S02 - 1, foot: (F) => m(bg1Pose(F).footR.p), ground: ANKLE_M },
    { name: "BG2 left foot (planted)", from: 0, to: CUT_S02 - 1, foot: (F) => m(bg2Pose(F).footL.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 01-03 chair)", from: 0, to: CUT_S04 - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 04 dispatch)", from: CUT_S04, to: CUT_S05 - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 05 desk)", from: CUT_S05, to: CUT_S06 - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Mother feet (Scene 06 kitchen)", from: CUT_S06, to: CUT_S07 - 1, foot: (F) => m(motherPose(F).footR.p), ground: ANKLE_M },
    { name: "Child feet (Scene 06 kitchen)", from: CUT_S06, to: CUT_S07 - 1, foot: (F) => m(childPose(F).footL.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 07-09 desk)", from: CUT_S07, to: CUT_S10 - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 10 left entrance)", from: CUT_S10, to: CUT_S11 - 1, foot: (F) => m(sethPose(F).footL.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 11 chair)", from: CUT_S11, to: CUT_S12 - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth feet (Scene 12 finale)", from: CUT_S12, to: FRAMES - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
  ],
  clear: [
    { name: "Cast & obstacle clearance", air: () => minPairAir, minAir: 0.05 },
    { name: "Camera clearance from walls/props/chars", air: () => minCamClearance, minAir: 0.9 },
  ],
});

const framingPass = minInFrame >= 1 && outOfSafeVertical === 0;
const anklePass = minAnkleSep >= 0.24;
const frontPass = maxFrontErrDeg <= 32;
const eyePass = minEyeOpen >= 0.85;
const overlapPass = overlapCount === 0;

console.log([
  "CAMERA",
  ...cam.lines,
  `IN_FRAME_CHARACTERS: min ${minInFrame} (>= 1 on 100% of frames) -> ${minInFrame >= 1 ? "PASS" : "FAIL"}`,
  `VERTICAL_SAFE_ZONE (y: 18%..76%): ${FRAMES - outOfSafeVertical}/${FRAMES} frames (${worstVertDesc || "all safe"}) -> ${outOfSafeVertical === 0 ? "PASS" : "FAIL"}`,
  `CAMERA_CLEARANCE: min ${minCamClearance.toFixed(2)} m at f${worstCamClearFrame} (>= 0.90 m) -> ${minCamClearance >= 0.9 ? "PASS" : "FAIL"}`,
  `FRONT_FACING_EYELINE: max angle from camera ${maxFrontErrDeg.toFixed(1)}° (${worstFrontDesc || "0°"}, <= 32°) -> ${frontPass ? "PASS" : "FAIL"}`,
  `EYE_OPENNESS: min ${minEyeOpen.toFixed(2)} (${worstEyeDesc || "all >= 0.85"}) -> ${eyePass ? "PASS" : "FAIL"}`,
  `ANKLE_SEPARATION: min ${minAnkleSep.toFixed(2)} m (${worstAnkleDesc}, >= 0.24 m) -> ${anklePass ? "PASS" : "FAIL"}`,
  "",
  "CONTACTS & OVERLAPS",
  ...con.lines,
  `OVERLAP_COUNT: ${overlapCount} (worst air ${(minPairAir * 100).toFixed(1)} cm: ${worstPairDesc}) -> ${overlapPass ? "PASS" : "FAIL"}`,
  "",
  `RESULT: ${cam.pass && con.pass && framingPass && anklePass && frontPass && eyePass && overlapPass ? "PASS" : "FAIL"}`,
].join("\n"));

// Keep references for unused imports lint cleanliness
export { CHILD, MOTHER, RAJU, SETH };

process.exit(cam.pass && con.pass && framingPass && anklePass && frontPass && eyePass && overlapPass ? 0 : 1);
