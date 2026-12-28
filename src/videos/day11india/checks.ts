// Automated Verification Suite for Day 11 (Day11IndiaKiFauj)
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import followersRaw from "../../data/followers_day10.json";
import {
  ASIF_POST_POS,
  DAY11_ALL_FEATURED_COMMANDERS,
  ENEMY_COALITION_CROWD,
  ENEMY_COALITION_FLAGS,
  HERO_COMMANDER_SLOT,
  INDIA_FLAGS,
  RADAR_OPERATORS,
  RESERVE_SQUAD_SLOTS,
  RUSSIA_FLAG_POS,
  SPY_BUNKER_POS,
  TOTAL_INDIA_ARMY_COUNT,
  US_MISSILES_10,
  type FeaturedFollowerSlot,
} from "./crowdLayout";
import {
  DAY11_INDIA_FPS,
  DAY11_INDIA_FRAMES,
  DAY11_INDIA_HEIGHT,
  DAY11_INDIA_WIDTH,
  day11Camera,
  getS400KillCount,
} from "./timeline";
import { DAY11_EXACT_FRAMES, DAY11_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectPoint(worldPos: [number, number, number], frame: number) {
  const c = day11Camera(frame);
  const cam = new THREE.PerspectiveCamera(c.fov, DAY11_INDIA_WIDTH / DAY11_INDIA_HEIGHT, 0.1, 650);
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.rotateZ(c.roll);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...worldPos).project(cam);
  return { nx: v.x * 0.5 + 0.5, ny: -v.y * 0.5 + 0.5, z: v.z };
}

interface Box2D { id: string; x0: number; x1: number; y0: number; y1: number; }

function projectTagBox(slot: { id: string; tagWidth: number }, anchorPos: [number, number, number], frame: number): Box2D {
  const c = day11Camera(frame);
  const cam = new THREE.PerspectiveCamera(c.fov, DAY11_INDIA_WIDTH / DAY11_INDIA_HEIGHT, 0.1, 650);
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.updateMatrixWorld();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  const halfW = slot.tagWidth * 0.5;
  const h = slot.tagWidth * (304 / 1024);
  const center = new THREE.Vector3(...anchorPos);
  const pL = center.clone().addScaledVector(right, -halfW).project(cam);
  const pR = center.clone().addScaledVector(right, halfW).project(cam);
  const pB = center.clone().project(cam);
  const pT = center.clone().addScaledVector(up, h).project(cam);
  return {
    id: slot.id,
    x0: Math.min(pL.x, pR.x) * 0.5 + 0.5,
    x1: Math.max(pL.x, pR.x) * 0.5 + 0.5,
    y0: -Math.max(pB.y, pT.y) * 0.5 + 0.5,
    y1: -Math.min(pB.y, pT.y) * 0.5 + 0.5,
  };
}

function assertNoOverlapAndSafe(label: string, boxes: Box2D[], frame: number): void {
  for (const b of boxes) {
    assert.ok(
      b.x0 >= 0.08 && b.x1 <= 0.92 && b.y0 >= 0.16 && b.y1 <= 0.80,
      `${label} tag ${b.id} escapes HUD-clear band [0.16..0.80] at f=${frame}: x=[${b.x0.toFixed(3)},${b.x1.toFixed(3)}] y=[${b.y0.toFixed(3)},${b.y1.toFixed(3)}]`
    );
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      assert.ok(!(ox > 0.004 && oy > 0.004), `${label} OVERLAP at f=${frame}: ${a.id} vs ${b.id}`);
    }
  }
}

function assertInSafeZone(label: string, pt: [number, number, number], frame: number): void {
  const p = projectPoint(pt, frame);
  assert.ok(p.z > -1 && p.z < 1, `${label} clipped behind camera at f=${frame}`);
  assert.ok(
    p.nx >= 0.09 && p.nx <= 0.91 && p.ny >= 0.09 && p.ny <= 0.91,
    `${label} outside safe zone at f=${frame}: nx=${p.nx.toFixed(3)}, ny=${p.ny.toFixed(3)}`
  );
}

function run(): void {
  assert.equal(DAY11_INDIA_WIDTH, 1080);
  assert.equal(DAY11_INDIA_HEIGHT, 1920);
  assert.equal(DAY11_INDIA_FPS, 30);
  assert.equal(DAY11_EXACT_FRAMES, 2025);
  assert.equal(DAY11_INDIA_FRAMES, 2025);
  assert.equal(DAY11_VO_RMS.length, 2025);

  const mp3Path = path.resolve("public/day11-audio.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/day11-audio.mp3");
  const probeSec = parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3Path], { encoding: "utf8" }).trim()
  );
  assert.ok(Math.abs(probeSec - DAY11_INDIA_FRAMES / DAY11_INDIA_FPS) < 0.1, `Audio mismatch: ${probeSec}s`);

  // Zero Blur & Zero Cheap Primitives guard
  for (const rel of ["src/videos/day11india/Overlays.tsx", "src/videos/day11india/Day11IndiaKiFauj.tsx", "src/videos/day11india/fx.ts", "src/videos/day11india/world.ts"]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(/backdropFilter|backdrop-filter|\bblur\s*\(/i.test(code), false, `${rel} contains blur!`);
    assert.equal(/HolographicRadarDome|wireframe:\s*true/i.test(code), false, `${rel} contains wireframe dome!`);
  }
  const fxCode = stripComments(fs.readFileSync(path.resolve("src/videos/day11india/fx.ts"), "utf8"));
  assert.ok(fxCode.includes("TetrahedronGeometry"), "Must use sharp shrapnel shards, not boxy cubes!");
  assert.ok(
    fxCode.includes("inner.group.rotation.y = Math.PI") &&
      fxCode.includes("inner.plumeGroup.visible = false") &&
      fxCode.includes("inner.smokeGroup.visible = false") &&
      fxCode.includes("outerGeo.rotateX(-Math.PI / 2)"),
    "Must orient missile nosecone strictly +Z and render single -Z tail thrust only!"
  );
  assert.ok(
    fxCode.includes("convoy.update(frame, true, easeSlide, 0)"),
    "Russia convoy must pass dustIntensity=0 to suppress giant opaque cream spheres!"
  );

  // Beat 2 camera never clips wall (elevated >= 5.0m during f=180..260)
  for (let f = 180; f <= 260; f += 10) {
    assert.ok(day11Camera(f).position[1] >= 5.0, `Beat 2 camera too low at f=${f}`);
  }
  // Beat 8 & 9 continuous cinematic motion (NO 22-second static freeze!)
  const camDist = (fA: number, fB: number) => {
    const a = day11Camera(fA).position;
    const b = day11Camera(fB).position;
    return Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
  };
  assert.ok(camDist(1342, 1646) > 8.0, "Beat 8 camera must continuously orbit/pull back!");
  assert.ok(camDist(1646, 2024) > 8.0, "Beat 9 camera must continuously orbit/pull back through Jai Hind!");

  // 10 US missiles (exactly 8 intercepted by S-400 + 2 hitting Asif Rider command post)
  assert.equal(US_MISSILES_10.length, 10);
  assert.equal(US_MISSILES_10.filter((m) => m.interceptedByS400).length, 8);
  assert.equal(US_MISSILES_10.filter((m) => !m.interceptedByS400).length, 2);
  assert.equal(getS400KillCount(540), 0);
  assert.equal(getS400KillCount(660), 8);

  // Border continuity & followers check
  assert.ok(TOTAL_INDIA_ARMY_COUNT >= 20000);
  assert.ok(ENEMY_COALITION_CROWD.length >= 600);
  assert.equal(ENEMY_COALITION_FLAGS.length, 3);
  assert.equal(INDIA_FLAGS.length, 3);
  const pool = new Set((followersRaw as string[]).map((u) => u.trim()));
  const seen = new Set<string>();
  for (const f of DAY11_ALL_FEATURED_COMMANDERS) {
    assert.ok(pool.has(f.username), `Unknown follower handle: ${f.username}`);
    assert.ok(!seen.has(f.username), `Duplicate follower handle: ${f.username}`);
    seen.add(f.username);
  }

  // Camera finiteness & key beat safe zones
  for (let f = 0; f < DAY11_INDIA_FRAMES; f += 10) {
    const c = day11Camera(f);
    assert.ok(c.position.every(Number.isFinite) && c.lookAt.every(Number.isFinite) && Number.isFinite(c.fov));
  }
  assertInSafeZone("B1_US_Launch", [18.4, 7.5, -54.8], 20);
  assertInSafeZone("B2_AsifPost", [ASIF_POST_POS.x, 2.2, ASIF_POST_POS.z], 180);
  assertInSafeZone("B3_FaceOffCenter", [0.0, 2.5, -36.0], 340);
  assertInSafeZone("B4_S400Kill", [2.5, 20.6, -26.0], 608);
  assertInSafeZone("B5_SpySilhouette", [SPY_BUNKER_POS.x, 1.4, SPY_BUNKER_POS.z], 880);
  assertInSafeZone("B6_USAFlagTop", [18.0, 10.6, -58.5], 1030);
  assertInSafeZone("B7_RussiaFlagMid", [RUSSIA_FLAG_POS.x, 9.0, RUSSIA_FLAG_POS.z], 1260);

  // Zero dog-tag overlap & HUD clearance in Beats 3 & 8
  const tagBox = (s: FeaturedFollowerSlot, f: number) => projectTagBox(s, [s.x, s.y + s.tagOffsetY, s.z + 0.15], f);
  assertNoOverlapAndSafe("B3_Commanders", RADAR_OPERATORS.map((s) => tagBox(s, 540)), 540);
  assertNoOverlapAndSafe("B8_RallyCommanders", [HERO_COMMANDER_SLOT, ...RESERVE_SQUAD_SLOTS].map((s) => tagBox(s, 1600)), 1600);

  console.log(
    `ALL DAY 11 CHECKS PASSED! (${DAY11_INDIA_FRAMES}f @ ${DAY11_INDIA_FPS}fps, ` +
      `audio=${probeSec.toFixed(3)}s, indiaArmy=${TOTAL_INDIA_ARMY_COUNT}, ` +
      `usMissiles=10 (8 intercepted, 2 post hits), featuredTags=${DAY11_ALL_FEATURED_COMMANDERS.length})`
  );
}

run();
