// Day11Short · CHECKERS (no render needed): validates camera framing, cuts, planted feet,
// hand-to-surface contacts, and character/prop clearance across all 1200 frames.
import * as THREE from "three";
import { checkCamera } from "../../checkers/camera_check";
import { checkContacts, capsuleAir, plane, type P3, type Surface } from "../../checkers/contacts";
import { solvePose, DIM, type Pose3, type V3 } from "../../kit/character/skeleton";
import {
  BENCH,
  CRATE,
  CUT_EVENING_TAPRI,
  D_SCALE,
  DECLARED_CUTS,
  FRAMES,
  HEIGHT,
  TAPRI_COUNTER,
  day11Cam,
} from "./layout";
import { HAND_R, WALK_END, rajuPose, sharmaPose } from "./acting";
import { RAJU, SHARMA } from "./cast";

const m = (p: V3 | THREE.Vector3): P3 =>
  Array.isArray(p) ? [p[0] * D_SCALE, p[1] * D_SCALE, p[2] * D_SCALE] : [p.x * D_SCALE, p.y * D_SCALE, p.z * D_SCALE];

const joints = (pose: Pose3, F: number) => {
  const c = day11Cam(F).pos.map((v) => v / D_SCALE);
  return solvePose(pose, new THREE.Vector3(c[0] - pose.hips[0], c[1] - pose.hips[1] - 1.5, c[2] - pose.hips[2]).normalize());
};

/** Axis-aligned box signed distance (metres) */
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

const airCaps = (A: Cap | Cap[], B: Cap | Cap[]) => {
  let w = Infinity;
  for (const a of [A].flat()) for (const b of [B].flat()) w = Math.min(w, capsuleAir(a, b));
  return w;
};

const boxAir = (caps: Cap[], cx: number, cz: number, hw: number, hd: number, maxY: number) => {
  let w = Infinity;
  for (const c of caps) {
    if (c.y0 > maxY) continue;
    const dx = Math.max(0, Math.abs(c.x - cx) - hw);
    const dz = Math.max(0, Math.abs(c.z - cz) - hd);
    w = Math.min(w, Math.hypot(dx, dz) - c.r);
  }
  return w;
};

const ANKLE_M = 0.034 * D_SCALE;
const benchSurf = boxSurface(BENCH.at[0], BENCH.h / 2, BENCH.at[1], BENCH.w / 2 + 0.04, BENCH.h / 2, BENCH.d / 2 + 0.04);
const crateSurf = boxSurface(CRATE.at[0], CRATE.h / 2, CRATE.at[1], CRATE.w / 2, CRATE.h / 2, CRATE.d / 2);

const cam = checkCamera({
  frames: FRAMES,
  height: HEIGHT,
  shot: day11Cam,
  cuts: DECLARED_CUTS,
  limits: { maxCuts: 12, maxStillPct: 8, maxRoll: 18, maxFov: 112 },
});

const con = checkContacts({
  frames: FRAMES,
  touches: [
    {
      name: "Raju left hand on steel workbench (Place 1)",
      from: 0,
      to: CUT_EVENING_TAPRI - 1,
      point: (F) => m(joints(rajuPose(F), F).handL),
      radius: HAND_R,
      surface: benchSurf,
    },
    {
      name: "Raju right toe resting on workshop floor (Place 1)",
      from: 0,
      to: CUT_EVENING_TAPRI - 1,
      point: (F) => m(joints(rajuPose(F), F).toeL),
      surface: plane(ANKLE_M),
      maxGap: 0.01,
    },
    {
      name: "Sharma left hand on wooden crate (Place 1 after walk)",
      from: WALK_END + 22,
      to: CUT_EVENING_TAPRI - 1,
      point: (F) => m(joints(sharmaPose(F), F).handL),
      radius: HAND_R,
      surface: crateSurf,
    },
    {
      name: "Raju right toe resting on tapri ground (Place 2)",
      from: CUT_EVENING_TAPRI,
      to: FRAMES - 1,
      point: (F) => m(joints(rajuPose(F), F).toeR),
      surface: plane(ANKLE_M),
      maxGap: 0.01,
    },
    {
      name: "Sharma left toe resting on tapri ground (Place 2)",
      from: CUT_EVENING_TAPRI,
      to: FRAMES - 1,
      point: (F) => m(joints(sharmaPose(F), F).toeL),
      surface: plane(ANKLE_M),
      maxGap: 0.01,
    },
  ],
  feet: [
    { name: "Raju right foot (planted, Place 1)", from: 0, to: CUT_EVENING_TAPRI - 1, foot: (F) => m(rajuPose(F).footR.p), ground: ANKLE_M },
    { name: "Sharma right foot (standing, Place 1)", from: 0, to: 389, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
    { name: "Sharma left foot (standing, Place 1)", from: 0, to: 389, foot: (F) => m(sharmaPose(F).footL.p), ground: ANKLE_M },
    { name: "Sharma right foot (walking, Place 1)", from: 390, to: WALK_END, minOnGround: 0.45, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
    { name: "Sharma left foot (walking, Place 1)", from: 390, to: WALK_END, minOnGround: 0.45, foot: (F) => m(sharmaPose(F).footL.p), ground: ANKLE_M },
    { name: "Sharma right foot (planted after walk, Place 1)", from: WALK_END + 1, to: CUT_EVENING_TAPRI - 1, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
    { name: "Sharma left foot (planted after walk, Place 1)", from: WALK_END + 1, to: CUT_EVENING_TAPRI - 1, foot: (F) => m(sharmaPose(F).footL.p), ground: ANKLE_M },
    { name: "Raju left foot (planted, Place 2)", from: CUT_EVENING_TAPRI, to: FRAMES - 1, foot: (F) => m(rajuPose(F).footL.p), ground: ANKLE_M },
    { name: "Sharma right foot (planted, Place 2)", from: CUT_EVENING_TAPRI, to: FRAMES - 1, foot: (F) => m(sharmaPose(F).footR.p), ground: ANKLE_M },
  ],
  clear: [
    {
      name: "Raju <-> Sharma (Place 1)",
      from: 0,
      to: CUT_EVENING_TAPRI - 1,
      air: (F) => airCaps(bodyCaps(rajuPose(F), RAJU.style.width), bodyCaps(sharmaPose(F), SHARMA.style.width)),
      minAir: 0.1,
    },
    {
      name: "Raju <-> Workbench (Place 1)",
      from: 0,
      to: CUT_EVENING_TAPRI - 1,
      air: (F) => boxAir(bodyCaps(rajuPose(F), RAJU.style.width), BENCH.at[0], BENCH.at[1], BENCH.w / 2 + 0.04, BENCH.d / 2 + 0.04, BENCH.h),
    },
    {
      name: "Sharma <-> Crate (Place 1)",
      from: 0,
      to: CUT_EVENING_TAPRI - 1,
      air: (F) => boxAir(bodyCaps(sharmaPose(F), SHARMA.style.width), CRATE.at[0], CRATE.at[1], CRATE.w / 2, CRATE.d / 2, CRATE.h),
    },
    {
      name: "Raju <-> Sharma (Place 2)",
      from: CUT_EVENING_TAPRI,
      to: FRAMES - 1,
      air: (F) => airCaps(bodyCaps(rajuPose(F), RAJU.style.width), bodyCaps(sharmaPose(F), SHARMA.style.width)),
      minAir: 0.1,
    },
    {
      name: "Raju <-> Tapri Counter (Place 2)",
      from: CUT_EVENING_TAPRI,
      to: FRAMES - 1,
      air: (F) =>
        boxAir(
          bodyCaps(rajuPose(F), RAJU.style.width),
          TAPRI_COUNTER.at[0],
          TAPRI_COUNTER.at[1],
          TAPRI_COUNTER.w / 2,
          TAPRI_COUNTER.d / 2,
          TAPRI_COUNTER.h
        ),
    },
  ],
});

console.log(["CAMERA", ...cam.lines, "", "CONTACTS", ...con.lines, "", `RESULT: ${cam.pass && con.pass ? "PASS" : "FAIL"}`].join("\n"));
process.exit(cam.pass && con.pass ? 0 : 1);
