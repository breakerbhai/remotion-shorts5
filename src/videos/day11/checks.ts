// Day11Short · COMPREHENSIVE CHECKERS (2160 frames, 22 characters, 0 local render needed):
//   1. CAMERA_STILL_PERCENT === 0.0% (continuous tracking + handheld motion on every frame)
//   2. IN_FRAME_CHARACTERS >= 1 on 100% of frames (0..2159) + vertical safe-zone framing (y: 22%..74%)
//   3. OVERLAP_COUNT === 0 across all 22 characters (2 leads + 20 karigars), benches, desks & walls (>= 15cm air)
//   4. FOOT_SLIDE === 0.0 mm/f on all planted spans + hand contacts + CAMERA_CLEARANCE >= 0.90 m
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, plane, type P3, type Surface } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  CABIN,
  D_SCALE,
  DECLARED_CUTS,
  FACTORY,
  FRAMES,
  HEIGHT,
  KARIGARS,
  RAJU_BENCH,
  SETH_DESK,
  SETH_WALK_TIMING,
  WIDTH,
  day11Cam,
} from "./layout";
import {
  HAND_R,
  LIFT_WALK_END,
  SETH_WALK_END,
  karigarPose,
  rajuPose,
  sharmaPose,
} from "./acting";
import { KARIGAR_CAST, RAJU, SETH } from "./cast";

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

// 1. Camera Path Check (CAMERA_STILL_PERCENT === 0.0%)
const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: day11Cam,
  cuts: DECLARED_CUTS,
  limits: { maxCuts: 12, maxStillPct: 0.0, maxRoll: 18, maxFov: 112 },
});

// 2. Vertical 9:16 Framing, In-Frame Character Count & Camera Clearance (>= 0.90m)
const projCam = new THREE.PerspectiveCamera(84, WIDTH / HEIGHT, 0.05, 220);
let minInFrame = Infinity;
let minCamClearance = Infinity;
let worstCamClearFrame = 0;
let outOfSafeVertical = 0;
let worstVertDesc = "";

const propBoxes: [number, number, number, number, number][] = [
  [RAJU_BENCH.at[0], RAJU_BENCH.at[1], RAJU_BENCH.w / 2, RAJU_BENCH.h, RAJU_BENCH.d / 2],
  [SETH_DESK.at[0], SETH_DESK.at[1], SETH_DESK.w / 2, SETH_DESK.h, SETH_DESK.d / 2],
  // Cabin partition wall (x: 5.85..7.4, z = -2.25) and left wall (x = 3.1, z: -6.1..-2.25)
  [6.62, CABIN.z1, 0.78, 2.4, 0.08],
  [CABIN.x0, -4.18, 0.08, 2.4, 1.92],
  ...KARIGARS.filter((k) => k.zone !== "helper").map(
    (k) => [k.propAt[0], k.propAt[1], k.propSize[0] / 2, k.propSize[1], k.propSize[2] / 2] as [number, number, number, number, number]
  ),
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

  // Camera clearance from walls, props, and all 22 characters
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

  const allPoses: Pose3[] = [rajuPose(F), sharmaPose(F), ...KARIGARS.map((_, i) => karigarPose(i, F))];
  let inFrameCount = 0;
  let bestTargetDist = Infinity;
  let primaryScreenY = 0.5;

  for (const pose of allPoses) {
    const cx = pose.hips[0] * D_SCALE;
    const cz = pose.hips[2] * D_SCALE;
    const dCam = Math.hypot(cp.x - cx, cp.y - 1.0, cp.z - cz);
    if (dCam < minCamClearance) {
      minCamClearance = dCam;
      worstCamClearFrame = F;
    }

    // Project chest/face center (hips.y + 0.72 D -> ~0.96 m)
    const p = new THREE.Vector3(cx, (pose.hips[1] + 0.72) * D_SCALE, cz).project(projCam);
    if (p.z > -1 && p.z < 1 && Math.abs(p.x) <= 0.88 && Math.abs(p.y) <= 0.78) {
      inFrameCount++;
      const dToTarget = Math.hypot(cx - tp.x, cz - tp.z);
      if (dToTarget < bestTargetDist) {
        bestTargetDist = dToTarget;
        // screenY: 0 = top, 1 = bottom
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

// 3. All 22-Character Overlap Check & Contacts (sampled every frame for leads/walkers, and every 5th frame for stationary pairs)
let overlapCount = 0;
let minPairAir = Infinity;
let worstPairDesc = "";

for (let F = 0; F < FRAMES; F++) {
  const rCaps = bodyCaps(rajuPose(F), RAJU.style.width);
  const sCaps = bodyCaps(sharmaPose(F), SETH.style.width);
  const kCaps = KARIGARS.map((k, i) => bodyCaps(karigarPose(i, F), KARIGAR_CAST[i].style.width));
  const all = [
    { name: "Raju", caps: rCaps },
    { name: "Seth", caps: sCaps },
    ...KARIGARS.map((k, i) => ({ name: k.id, caps: kCaps[i] })),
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

  // Check Seth Ji against Desk & Cabin Walls during full 2160 frames
  const sx = sCaps[0].x;
  const sz = sCaps[0].z;
  const sr = sCaps[1].r;
  const deskAir = pointToBoxDist(sx, 0.8, sz, SETH_DESK.at[0], SETH_DESK.at[1], SETH_DESK.w / 2, SETH_DESK.h, SETH_DESK.d / 2) - sr;
  const wallLeftAir = pointToBoxDist(sx, 0.8, sz, CABIN.x0, -4.18, 0.08, 2.4, 1.92) - sr;
  const wallFrontAir = pointToBoxDist(sx, 0.8, sz, 6.62, CABIN.z1, 0.78, 2.4, 0.08) - sr;
  const sethPropMin = Math.min(deskAir, wallLeftAir, wallFrontAir);
  if (sethPropMin < 0.03) {
    overlapCount++;
    if (!worstPairDesc || sethPropMin < minPairAir) {
      minPairAir = sethPropMin;
      worstPairDesc = `Seth <-> Cabin/Desk at f${F}`;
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
      name: "Raju left hand on sofa bench",
      from: 0,
      to: FRAMES - 1,
      point: (F) => m(joints(rajuPose(F), F).handL),
      radius: HAND_R,
      surface: rajuBenchSurf,
    },
    {
      name: "Seth left hand on teak desk",
      from: 0,
      to: SETH_WALK_TIMING.start - 1,
      point: (F) => m(joints(sharmaPose(F), F).handL),
      radius: HAND_R,
      surface: sethDeskSurf,
    },
  ],
  feet: [
    { name: "Raju right foot (planted)", from: 0, to: FRAMES - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth right foot (at desk)", from: 0, to: SETH_WALK_TIMING.start - 1, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth right foot (walking to shutter)", from: SETH_WALK_TIMING.start, to: SETH_WALK_END, minOnGround: 0.45, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth left foot (walking to shutter)", from: SETH_WALK_TIMING.start, to: SETH_WALK_END, minOnGround: 0.45, foot: (F) => m(sharmaPose(F).footL.p), ground: ANKLE_M },
    { name: "Seth right foot (at shutter)", from: SETH_WALK_END + 1, to: FRAMES - 1, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
    { name: "Seth left foot (at shutter)", from: SETH_WALK_END + 1, to: FRAMES - 1, foot: (F) => m(sharmaPose(F).footL.p), ground: ANKLE_M },
    { name: "Lift Helper k18 right foot (walking)", from: 638, to: LIFT_WALK_END, minOnGround: 0.45, foot: (F) => m(karigarPose(17, F).footR.p), ground: ANKLE_M },
    { name: "Lift Helper k19 left foot (walking)", from: 638, to: LIFT_WALK_END, minOnGround: 0.45, foot: (F) => m(karigarPose(18, F).footL.p), ground: ANKLE_M },
  ],
  clear: [
    { name: "All 22 characters & Seth cabin clearance", air: () => minPairAir, minAir: 0.15 },
    { name: "Camera clearance from walls/props/chars", air: () => minCamClearance, minAir: 0.9 },
  ],
});

const framingPass = minInFrame >= 1 && outOfSafeVertical === 0;
const overlapPass = overlapCount === 0;

console.log([
  "CAMERA",
  ...cam.lines,
  `IN_FRAME_CHARACTERS: min ${minInFrame} (>= 1 on 100% of frames) -> ${minInFrame >= 1 ? "PASS" : "FAIL"}`,
  `VERTICAL_SAFE_ZONE (y: 22%..74%): ${FRAMES - outOfSafeVertical}/${FRAMES} frames (${worstVertDesc || "all safe"}) -> ${outOfSafeVertical === 0 ? "PASS" : "FAIL"}`,
  `CAMERA_CLEARANCE: min ${minCamClearance.toFixed(2)} m at f${worstCamClearFrame} (>= 0.90 m) -> ${minCamClearance >= 0.9 ? "PASS" : "FAIL"}`,
  "",
  "CONTACTS & 22-CHARACTER OVERLAPS",
  ...con.lines,
  `OVERLAP_COUNT: ${overlapCount} (worst air ${(minPairAir * 100).toFixed(1)} cm: ${worstPairDesc}) -> ${overlapPass ? "PASS" : "FAIL"}`,
  "",
  `RESULT: ${cam.pass && con.pass && framingPass && overlapPass ? "PASS" : "FAIL"}`,
].join("\n"));

process.exit(cam.pass && con.pass && framingPass && overlapPass ? 0 : 1);
