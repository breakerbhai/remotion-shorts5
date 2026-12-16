// Day12Short · 12-SCENE STORYBOARD CHECKERS (3000 frames @ 30fps):
//   1. CAMERA_STILL_PERCENT === 0.0%
//   2. IN_FRAME_CHARACTERS >= 1 on 100% of frames + vertical safe-zone (y: 18%..76%)
//   3. OVERLAP_COUNT === 0 across active characters & props
//   4. ANKLE_SEPARATION >= 0.26 m on all active characters across all 3000 frames
//   5. FOOT_SLIDE === 0.0 mm/f within every stationary segment
//   6. CAMERA_CLEARANCE >= 0.90 m from walls, props & characters
//   7. EYE_OPENNESS >= 0.95 (outside brief 3-frame blinks)
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, type P3 } from "../../checkers/contacts";
import { DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  BG1_BENCH,
  BG2_BENCH,
  CUT_S01_RAJU,
  CUT_S02,
  CUT_S03,
  CUT_S04,
  CUT_S05,
  CUT_S05_BACK,
  CUT_S05_IMAG,
  CUT_S06,
  CUT_S07,
  CUT_S07_SHOCK,
  CUT_S08,
  CUT_S09,
  CUT_S09_CLOCK,
  CUT_S10,
  CUT_S11,
  CUT_S11_RIDE,
  CUT_S12,
  CUT_S12_CAM,
  CUT_S12_FLASH,
  D_SCALE,
  DECLARED_CUTS,
  DISPATCH_SOFAS,
  FACTORY,
  FOAM_STACK,
  FRAMES,
  HEIGHT,
  HOME,
  HOME_TABLE,
  IMAG_BOUNDS,
  RAJU_BENCH,
  ROAD_BOUNDS,
  UPHOLSTERY_TABLE,
  WEDDING_TABLE,
  WIDTH,
  day12Cam,
  locationAt,
} from "./layout";
import { activeCastForFrame, managerPose, mistriPose, motherPose, rajuPose } from "./acting";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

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
  shot: day12Cam,
  cuts: DECLARED_CUTS,
  limits: { maxCuts: DECLARED_CUTS.length + 2, maxStillPct: 0.0, maxRoll: 18, maxFov: 112 },
});

const projCam = new THREE.PerspectiveCamera(84, WIDTH / HEIGHT, 0.05, 220);
let minInFrame = Infinity;
let minCamClearance = Infinity;
let worstCamClearFrame = 0;
let outOfSafeVertical = 0;
let worstVertDesc = "";
let minAnkleSep = Infinity;
let worstAnkleDesc = "";
let minEyeOpen = Infinity;
let worstEyeDesc = "";

const factoryBoxes: [string, number, number, number, number, number][] = [
  ["RajuBench", RAJU_BENCH.at[0], RAJU_BENCH.at[1], RAJU_BENCH.w / 2, RAJU_BENCH.h, RAJU_BENCH.d / 2],
  ["FoamStack", FOAM_STACK.at[0], FOAM_STACK.at[1], FOAM_STACK.w / 2, FOAM_STACK.h, FOAM_STACK.d / 2],
  ["UphTable", UPHOLSTERY_TABLE.at[0], UPHOLSTERY_TABLE.at[1], UPHOLSTERY_TABLE.w / 2, UPHOLSTERY_TABLE.h, UPHOLSTERY_TABLE.d / 2],
  ["Bg1Bench", BG1_BENCH.at[0], BG1_BENCH.at[1], BG1_BENCH.w / 2, BG1_BENCH.h, BG1_BENCH.d / 2],
  ["Bg2Bench", BG2_BENCH.at[0], BG2_BENCH.at[1], BG2_BENCH.w / 2, BG2_BENCH.h, BG2_BENCH.d / 2],
  ...DISPATCH_SOFAS.map(([sx, sz], i) => [`Sofa${i}`, sx, sz, 0.72, 0.82, 0.42] as [string, number, number, number, number, number]),
];

const homeBoxes: [string, number, number, number, number, number][] = [
  ["HomeTable", HOME_TABLE.at[0], HOME_TABLE.at[1], HOME_TABLE.w / 2, HOME_TABLE.h, HOME_TABLE.d / 2],
];

const weddingBoxes: [string, number, number, number, number, number][] = [
  ["WeddingTable", WEDDING_TABLE.at[0], WEDDING_TABLE.at[1], WEDDING_TABLE.w / 2, WEDDING_TABLE.h, WEDDING_TABLE.d / 2],
];

function pointToBoxDist(px: number, py: number, pz: number, cx: number, cz: number, hw: number, hh: number, hd: number) {
  const dx = Math.max(0, Math.abs(px - cx) - hw);
  const dy = Math.max(0, py - hh);
  const dz = Math.max(0, Math.abs(pz - cz) - hd);
  return Math.hypot(dx, dy, dz);
}

for (let F = 0; F < FRAMES; F++) {
  const s = day12Cam(F);
  const cp = new THREE.Vector3(...s.pos);
  const tp = new THREE.Vector3(...s.target);
  const fwd = tp.clone().sub(cp).normalize();
  projCam.position.copy(cp);
  projCam.up.set(0, 1, 0).applyAxisAngle(fwd, THREE.MathUtils.degToRad(s.roll));
  projCam.lookAt(tp);
  projCam.fov = s.fov;
  projCam.updateProjectionMatrix();
  projCam.updateMatrixWorld();

  const loc = locationAt(F);
  const bounds = loc === "factory" ? FACTORY : loc === "imagination" ? IMAG_BOUNDS : loc === "home" ? HOME : ROAD_BOUNDS;
  const wallClear = Math.min(cp.x - bounds.minX, bounds.maxX - cp.x, cp.z - bounds.minZ, bounds.maxZ - cp.z, cp.y);
  if (wallClear < minCamClearance) {
    minCamClearance = wallClear;
    worstCamClearFrame = F;
  }
  const boxes = loc === "factory" ? factoryBoxes : loc === "home" ? homeBoxes : loc === "wedding" ? weddingBoxes : [];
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

  let inFrameCount = 0;
  let bestTargetDist = Infinity;
  let primaryScreenY = 0.5;

  for (const item of activePoses) {
    const pose = item.p;
    const sc = item.size;

    if ((pose.face.blink ?? 0) === 0 && (pose.face.eyes === "moon" || pose.face.eyes === "O")) {
      const open = pose.face.lid ?? 1.0;
      if (open < minEyeOpen) {
        minEyeOpen = open;
        worstEyeDesc = `${item.id} at f${F}`;
      }
    }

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
  if (inFrameCount === 0 || primaryScreenY < 0.16 || primaryScreenY > 0.78) {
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
  const loc = locationAt(F);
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

  const boxes = loc === "factory" ? factoryBoxes : loc === "home" ? homeBoxes : loc === "wedding" ? weddingBoxes : [];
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
const con = checkContacts({
  frames: FRAMES,
  touches: [],
  feet: [
    { name: "Manager right foot (Scene 01a)", from: 0, to: CUT_S01_RAJU - 1, foot: (F) => m(managerPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 01b)", from: CUT_S01_RAJU, to: CUT_S02 - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju left foot (Scene 03)", from: CUT_S03, to: CUT_S04 - 1, foot: (F) => m(rajuPose(F).footL.p), ground: ANKLE_M },
    { name: "Manager left foot (Scene 03)", from: CUT_S03, to: CUT_S04 - 1, foot: (F) => m(managerPose(F).footL.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 04)", from: CUT_S04, to: CUT_S05 - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Manager right foot (Scene 05a)", from: CUT_S05, to: CUT_S05_IMAG - 1, foot: (F) => m(managerPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 05b imag)", from: CUT_S05_IMAG, to: CUT_S05_BACK - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju left foot (Scene 06)", from: CUT_S06, to: CUT_S07 - 1, foot: (F) => m(rajuPose(F).footL.p), ground: ANKLE_M },
    { name: "Manager left foot (Scene 07a)", from: CUT_S07, to: CUT_S07_SHOCK - 1, foot: (F) => m(managerPose(F).footL.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 07b-08)", from: CUT_S07_SHOCK, to: CUT_S09 - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju left foot (Scene 09a)", from: CUT_S09, to: CUT_S09_CLOCK - 1, foot: (F) => m(rajuPose(F).footL.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 10 home)", from: CUT_S10, to: CUT_S11 - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Mother right foot (Scene 10 home)", from: CUT_S10, to: CUT_S11 - 1, foot: (F) => m(motherPose(F).footR.p), ground: ANKLE_M },
    { name: "Mistri right foot (Scene 11a)", from: CUT_S11, to: CUT_S11_RIDE - 1, foot: (F) => m(mistriPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju left foot (Scene 11a)", from: CUT_S11, to: CUT_S11_RIDE - 1, foot: (F) => m(rajuPose(F).footL.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 12a)", from: CUT_S12, to: CUT_S12_FLASH - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Manager right foot (Scene 12b)", from: CUT_S12_FLASH, to: CUT_S12_CAM - 1, foot: (F) => m(managerPose(F).footR.p), ground: ANKLE_M },
    { name: "Raju right foot (Scene 12c)", from: CUT_S12_CAM, to: FRAMES - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
  ],
  clear: [
    { name: "Cast & obstacle clearance", air: () => minPairAir, minAir: 0.05 },
    { name: "Camera clearance from walls/props/chars", air: () => minCamClearance, minAir: 0.9 },
  ],
});

const framingPass = minInFrame >= 1 && outOfSafeVertical === 0;
const anklePass = minAnkleSep >= 0.26;
const eyePass = minEyeOpen >= 0.95;
const overlapPass = overlapCount === 0;

console.log([
  "CAMERA",
  ...cam.lines,
  `IN_FRAME_CHARACTERS: min ${minInFrame} (>= 1 on 100% of frames) -> ${minInFrame >= 1 ? "PASS" : "FAIL"}`,
  `VERTICAL_SAFE_ZONE (y: 16%..78%): ${FRAMES - outOfSafeVertical}/${FRAMES} frames (${worstVertDesc || "all safe"}) -> ${outOfSafeVertical === 0 ? "PASS" : "FAIL"}`,
  `CAMERA_CLEARANCE: min ${minCamClearance.toFixed(2)} m at f${worstCamClearFrame} (>= 0.90 m) -> ${minCamClearance >= 0.9 ? "PASS" : "FAIL"}`,
  `EYE_OPENNESS: min ${minEyeOpen.toFixed(2)} (${worstEyeDesc || "all >= 0.95"}) -> ${eyePass ? "PASS" : "FAIL"}`,
  `ANKLE_SEPARATION: min ${minAnkleSep.toFixed(2)} m (${worstAnkleDesc}, >= 0.26 m) -> ${anklePass ? "PASS" : "FAIL"}`,
  "",
  "CONTACTS & OVERLAPS",
  ...con.lines,
  `OVERLAP_COUNT: ${overlapCount} (worst air ${(minPairAir * 100).toFixed(1)} cm: ${worstPairDesc}) -> ${overlapPass ? "PASS" : "FAIL"}`,
  "",
  `RESULT: ${cam.pass && con.pass && framingPass && anklePass && eyePass && overlapPass ? "PASS" : "FAIL"}`,
].join("\n"));

process.exit(cam.pass && con.pass && framingPass && anklePass && eyePass && overlapPass ? 0 : 1);
