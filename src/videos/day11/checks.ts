// Day11Short · REFERENCE KARKHANA CHECKERS (2160 frames, 4 front-facing characters):
//   1. CAMERA_STILL_PERCENT === 0.0% (continuous L<->R sweeping orbits)
//   2. IN_FRAME_CHARACTERS >= 1 on 100% of frames (0..2159) + vertical safe-zone (y: 22%..74%)
//   3. FRONT_FACING_CHECK: active lead/character head & face within ±28° of camera azimuth
//   4. ANKLE_SEPARATION >= 0.20 m on all 4 characters across all 2160 frames (zero leg crossing!)
//   5. OVERLAP_COUNT === 0 across all 4 characters, benches, desk, foam stack, table, sofas & walls
//   6. FOOT_SLIDE === 0.0 mm/f + CAMERA_CLEARANCE >= 0.90 m
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3, type Surface } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  BG_KARIGAR_BENCH,
  CABIN,
  CUT_SHOT2,
  CUT_SHOT3,
  CUT_SHOT4,
  CUT_SHOT5,
  CUT_SHOT6,
  CUT_SHOT7,
  D_SCALE,
  DECLARED_CUTS,
  DISPATCH_SOFAS,
  FACTORY,
  FOAM_STACK,
  FRAMES,
  HEIGHT,
  RAJU_BENCH,
  SETH_DESK,
  SETH_WALK_TIMING,
  UPHOLSTERY_TABLE,
  WIDTH,
  day11Cam,
} from "./layout";
import {
  HAND_R,
  SETH_CURVE_END_FRAME,
  bgKarigarPose,
  mistriPose,
  rajuPose,
  sethPose,
} from "./acting";
import { BG_KARIGAR, MISTRI, RAJU, SETH } from "./cast";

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
const bodyCaps = (pose: Pose3, width = 1): Cap[] => {
  const x = pose.hips[0] * D_SCALE;
  const z = pose.hips[2] * D_SCALE;
  const y = pose.hips[1];
  const hr = DIM.headR + DIM.inkHead;
  return [
    { x, z, y0: y * D_SCALE, y1: (y + 1.3) * D_SCALE, r: 0.365 * width * D_SCALE },
    { x, z, y0: (y + 1.5) * D_SCALE, y1: (y + 2.2 - hr) * D_SCALE, r: hr * D_SCALE },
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
let rajuCenterWorstX = 0;
let minAnkleSep = Infinity;
let worstAnkleDesc = "";
let maxFrontErrDeg = 0;
let worstFrontDesc = "";

const propBoxes: [number, number, number, number, number][] = [
  [RAJU_BENCH.at[0], RAJU_BENCH.at[1], RAJU_BENCH.w / 2, RAJU_BENCH.h, RAJU_BENCH.d / 2],
  [SETH_DESK.at[0], SETH_DESK.at[1], SETH_DESK.w / 2, SETH_DESK.h, SETH_DESK.d / 2],
  [FOAM_STACK.at[0], FOAM_STACK.at[1], FOAM_STACK.w / 2, FOAM_STACK.h, FOAM_STACK.d / 2],
  [UPHOLSTERY_TABLE.at[0], UPHOLSTERY_TABLE.at[1], UPHOLSTERY_TABLE.w / 2, UPHOLSTERY_TABLE.h, UPHOLSTERY_TABLE.d / 2],
  [BG_KARIGAR_BENCH.at[0], BG_KARIGAR_BENCH.at[1], BG_KARIGAR_BENCH.w / 2, BG_KARIGAR_BENCH.h, BG_KARIGAR_BENCH.d / 2],
  ...DISPATCH_SOFAS.map(([sx, sz]) => [sx, sz, 0.72, 0.82, 0.42] as [number, number, number, number, number]),
  // Right-side office glass partition walls
  [6.18, CABIN.z1, 1.22, 1.95, 0.08],
  [CABIN.x0, -4.42, 0.08, 1.95, 1.68],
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

  const wallClear = Math.min(
    cp.x - FACTORY.minX,
    FACTORY.maxX - cp.x,
    cp.z - FACTORY.minZ,
    FACTORY.maxZ - cp.z,
    cp.y
  );
  if (wallClear < minCamClearance) {
    minCamClearance = wallClear;
    worstCamClearFrame = F;
  }
  for (const [bx, bz, hw, hh, hd] of propBoxes) {
    const d = pointToBoxDist(cp.x, cp.y, cp.z, bx, bz, hw, hh, hd);
    if (d < minCamClearance) {
      minCamClearance = d;
      worstCamClearFrame = F;
    }
  }

  const rp = rajuPose(F);
  const sp = sethPose(F);
  const mp = mistriPose(F);
  const bp = bgKarigarPose(F);
  const allPoses = [
    { name: "Raju", p: rp },
    { name: "Seth", p: sp },
    { name: "Mistri", p: mp },
    { name: "BG_Karigar", p: bp },
  ];

  // Check active subject front-facing eyeline (<= 28° of camera azimuth)
  const active =
    F < CUT_SHOT2 ? sp
    : F < CUT_SHOT4 ? rp
    : F < CUT_SHOT5 ? mp
    : F < CUT_SHOT6 ? sp
    : F < CUT_SHOT7 ? (F > SETH_CURVE_END_FRAME + 24 ? sp : null)
    : rp;
  if (active) {
    const ax = active.hips[0] * D_SCALE;
    const az = active.hips[2] * D_SCALE;
    const camAz = Math.atan2(cp.x - ax, cp.z - az);
    const headYaw = active.head?.turn ?? active.turn;
    const errDeg = Math.abs(Math.atan2(Math.sin(headYaw - camAz), Math.cos(headYaw - camAz))) * (180 / Math.PI);
    if (errDeg > maxFrontErrDeg) {
      maxFrontErrDeg = errDeg;
      worstFrontDesc = `f${F} (${errDeg.toFixed(1)}°)`;
    }
  }

  let inFrameCount = 0;
  let bestTargetDist = Infinity;
  let primaryScreenY = 0.5;

  for (let i = 0; i < allPoses.length; i++) {
    const pose = allPoses[i].p;
    // Check ankle separation >= 0.20 m
    const fR = pose.footR.p;
    const fL = pose.footL.p;
    const sepM = Math.hypot((fR[0] - fL[0]) * D_SCALE, (fR[2] - fL[2]) * D_SCALE);
    if (sepM < minAnkleSep) {
      minAnkleSep = sepM;
      worstAnkleDesc = `${allPoses[i].name} at f${F}`;
    }

    const cx = pose.hips[0] * D_SCALE;
    const cy = (pose.hips[1] + 0.72) * D_SCALE;
    const cz = pose.hips[2] * D_SCALE;
    const dCam = Math.hypot(cp.x - cx, cp.y - cy, cp.z - cz);
    if (dCam < minCamClearance) {
      minCamClearance = dCam;
      worstCamClearFrame = F;
    }

    const p = new THREE.Vector3(cx, cy, cz).project(projCam);
    if (i === 0 && F >= CUT_SHOT7) {
      rajuCenterWorstX = Math.max(rajuCenterWorstX, Math.abs(p.x));
    }
    if (p.z > -1 && p.z < 1 && Math.abs(p.x) <= 0.85 && Math.abs(p.y) <= 0.76) {
      inFrameCount++;
      const dToTarget = Math.hypot(cx - tp.x, cz - tp.z);
      if (dToTarget < bestTargetDist) {
        bestTargetDist = dToTarget;
        primaryScreenY = (1 - p.y) * 0.5;
      }
    }
  }

  if (inFrameCount < minInFrame) minInFrame = inFrameCount;
  if (inFrameCount === 0 || primaryScreenY < 0.22 || primaryScreenY > 0.74) {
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
  const all = [
    { name: "Raju", caps: bodyCaps(rajuPose(F), RAJU.style.width) },
    { name: "Seth", caps: bodyCaps(sethPose(F), SETH.style.width) },
    { name: "Mistri", caps: bodyCaps(mistriPose(F), MISTRI.style.width) },
    { name: "BG_Karigar", caps: bodyCaps(bgKarigarPose(F), BG_KARIGAR.style.width) },
  ];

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

  // Check Seth Ji against Desk, Cabin Partition, Foam Stack, Upholstery Table & Sofas
  const sx = all[1].caps[0].x;
  const sz = all[1].caps[0].z;
  const sr = all[1].caps[1].r;
  const obstacles: [string, number][] = [
    ["Desk", pointToBoxDist(sx, 0.8, sz, SETH_DESK.at[0], SETH_DESK.at[1], SETH_DESK.w / 2, SETH_DESK.h, SETH_DESK.d / 2) - sr],
    ["CabinLeft", pointToBoxDist(sx, 0.8, sz, CABIN.x0, -4.42, 0.08, 1.95, 1.68) - sr],
    ["CabinFront", pointToBoxDist(sx, 0.8, sz, 6.18, CABIN.z1, 1.22, 1.95, 0.08) - sr],
    ["FoamStack", pointToBoxDist(sx, 0.8, sz, FOAM_STACK.at[0], FOAM_STACK.at[1], FOAM_STACK.w / 2, FOAM_STACK.h, FOAM_STACK.d / 2) - sr],
    ["UphTable", pointToBoxDist(sx, 0.8, sz, UPHOLSTERY_TABLE.at[0], UPHOLSTERY_TABLE.at[1], UPHOLSTERY_TABLE.w / 2, UPHOLSTERY_TABLE.h, UPHOLSTERY_TABLE.d / 2) - sr],
    ...DISPATCH_SOFAS.map(([bx, bz], idx) => [`Sofa${idx}`, pointToBoxDist(sx, 0.8, sz, bx, bz, 0.72, 0.82, 0.42) - sr] as [string, number]),
  ];
  for (const [label, air] of obstacles) {
    if (air < 0.03) {
      overlapCount++;
      if (air < minPairAir) {
        minPairAir = air;
        worstPairDesc = `Seth <-> ${label} at f${F}`;
      }
    }
  }
}

const ANKLE_M = 0.034 * D_SCALE;
const rajuBenchSurf = boxSurface(RAJU_BENCH.at[0], RAJU_BENCH.h / 2, RAJU_BENCH.at[1], RAJU_BENCH.w / 2 + 0.03, RAJU_BENCH.h / 2, RAJU_BENCH.d / 2 + 0.03);
const sethDeskSurf = boxSurface(SETH_DESK.at[0], SETH_DESK.h / 2, SETH_DESK.at[1], SETH_DESK.w / 2 + 0.04, SETH_DESK.h / 2, SETH_DESK.d / 2 + 0.04);

const con = checkContacts({
  frames: FRAMES,
  touches: [
    {
      name: "Raju left hand on open-slat sofa frame",
      from: 0,
      to: FRAMES - 1,
      point: (F) => m(joints(rajuPose(F), F).handL),
      radius: HAND_R,
      surface: rajuBenchSurf,
    },
    {
      name: "Seth left hand on wooden desk (seated)",
      from: 0,
      to: SETH_WALK_TIMING.standStart - 1,
      point: (F) => m(joints(sethPose(F), F).handL),
      radius: HAND_R,
      surface: sethDeskSurf,
    },
  ],
  feet: [
    { name: "Raju right foot (planted)", from: 0, to: FRAMES - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Mistri left foot (planted)", from: 0, to: FRAMES - 1, foot: (F) => m(mistriPose(F).footL.p), ground: ANKLE_M },
    { name: "BG Karigar right foot (planted)", from: 0, to: FRAMES - 1, foot: (F) => m(bgKarigarPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth right foot (seated in chair)", from: 0, to: SETH_WALK_TIMING.standStart - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth right foot (curved walk to shutter)", from: SETH_WALK_TIMING.walkStart, to: SETH_CURVE_END_FRAME, minOnGround: 0.45, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth left foot (curved walk to shutter)", from: SETH_WALK_TIMING.walkStart, to: SETH_CURVE_END_FRAME, minOnGround: 0.45, foot: (F) => m(sethPose(F).footL.p), ground: ANKLE_M },
    { name: "Seth right foot (front-facing at left shutter)", from: SETH_CURVE_END_FRAME + 1, to: FRAMES - 1, foot: (F) => m(sethPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth left foot (front-facing at left shutter)", from: SETH_CURVE_END_FRAME + 1, to: FRAMES - 1, foot: (F) => m(sethPose(F).footL.p), ground: ANKLE_M },
  ],
  clear: [
    { name: "4-Character & obstacle clearance", air: () => minPairAir, minAir: 0.15 },
    { name: "Camera clearance from walls/props/chars", air: () => minCamClearance, minAir: 0.9 },
  ],
});

const framingPass = minInFrame >= 1 && outOfSafeVertical === 0 && rajuCenterWorstX <= 0.45;
const anklePass = minAnkleSep >= 0.2;
const frontPass = maxFrontErrDeg <= 28;
const overlapPass = overlapCount === 0;

console.log([
  "CAMERA",
  ...cam.lines,
  `IN_FRAME_CHARACTERS: min ${minInFrame} (>= 1 on 100% of frames) -> ${minInFrame >= 1 ? "PASS" : "FAIL"}`,
  `VERTICAL_SAFE_ZONE (y: 22%..74%): ${FRAMES - outOfSafeVertical}/${FRAMES} frames (${worstVertDesc || "all safe"}) -> ${outOfSafeVertical === 0 ? "PASS" : "FAIL"}`,
  `SHOT7_RAJU_CENTERED: max |ndcX| ${rajuCenterWorstX.toFixed(2)} (<= 0.45) -> ${rajuCenterWorstX <= 0.45 ? "PASS" : "FAIL"}`,
  `CAMERA_CLEARANCE: min ${minCamClearance.toFixed(2)} m at f${worstCamClearFrame} (>= 0.90 m) -> ${minCamClearance >= 0.9 ? "PASS" : "FAIL"}`,
  `FRONT_FACING_EYELINE: max angle from camera ${maxFrontErrDeg.toFixed(1)}° (${worstFrontDesc || "0°"}, <= 28°) -> ${frontPass ? "PASS" : "FAIL"}`,
  `ANKLE_SEPARATION: min ${minAnkleSep.toFixed(2)} m (${worstAnkleDesc}, >= 0.20 m) -> ${anklePass ? "PASS" : "FAIL"}`,
  "",
  "CONTACTS & 4-CHARACTER OVERLAPS",
  ...con.lines,
  `OVERLAP_COUNT: ${overlapCount} (worst air ${(minPairAir * 100).toFixed(1)} cm: ${worstPairDesc}) -> ${overlapPass ? "PASS" : "FAIL"}`,
  "",
  `RESULT: ${cam.pass && con.pass && framingPass && anklePass && frontPass && overlapPass ? "PASS" : "FAIL"}`,
].join("\n"));

process.exit(cam.pass && con.pass && framingPass && anklePass && frontPass && overlapPass ? 0 : 1);
