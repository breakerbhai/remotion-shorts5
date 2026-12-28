// Automated Verification Suite for Rebuilt Day 10 Border Face-Off (Day10IndiaKiFauj)
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import followersRaw from "../../data/followers_day10.json";
import {
  AGNI5_POS,
  ALL_FEATURED_FOLLOWERS,
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
  BRAHMOS_CREW,
  BRAHMOS_POS,
  ENEMY_COALITION_CROWD,
  ENEMY_COALITION_FLAGS,
  ENEMY_IMPACT_POINT,
  ENEMY_JET_RAID,
  HERO_COMMANDER_SLOT,
  INDIA_FLAGS,
  RADAR_OPERATORS,
  RAFALE_PILOTS,
  RESERVE_SQUAD_SLOTS,
  S400_POS,
  TICKER_FOLLOWERS,
  TOTAL_INDIA_ARMY_COUNT,
  type FeaturedFollowerSlot,
} from "./crowdLayout";
import {
  AGNI5_BASSDROP_FRAME,
  BRAHMOS_IMPACT_FRAME,
  DAY10_INDIA_FPS,
  DAY10_INDIA_FRAMES,
  DAY10_INDIA_HEIGHT,
  DAY10_INDIA_WIDTH,
  RAFALE_START,
  day10Camera,
  getAgni5UnlockProgress,
  getBrahMosMissilePose,
  getRafalePairPose,
} from "./timeline";
import { DAY10_EXACT_FRAMES, DAY10_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectPoint(worldPos: [number, number, number], frame: number) {
  const c = day10Camera(frame);
  const cam = new THREE.PerspectiveCamera(c.fov, DAY10_INDIA_WIDTH / DAY10_INDIA_HEIGHT, 0.1, 650);
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.rotateZ(c.roll);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...worldPos).project(cam);
  return { nx: v.x * 0.5 + 0.5, ny: -v.y * 0.5 + 0.5, z: v.z };
}

interface Box2D { id: string; x0: number; x1: number; y0: number; y1: number; }

function projectTagBox(slot: { id: string; tagWidth: number }, anchorPos: [number, number, number], frame: number): Box2D {
  const c = day10Camera(frame);
  const cam = new THREE.PerspectiveCamera(c.fov, DAY10_INDIA_WIDTH / DAY10_INDIA_HEIGHT, 0.1, 650);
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
      b.x0 >= 0.08 && b.x1 <= 0.92 && b.y0 >= 0.16 && b.y1 <= 0.79,
      `${label} tag ${b.id} escapes HUD-clear band [0.16..0.79] at f=${frame}: x=[${b.x0.toFixed(3)},${b.x1.toFixed(3)}] y=[${b.y0.toFixed(3)},${b.y1.toFixed(3)}]`
    );
  }
  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
      const oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      assert.ok(!(ox > 0.004 && oy > 0.004), `${label} OVERLAP at f=${frame}: ${a.id} vs ${b.id} (ox=${ox.toFixed(3)}, oy=${oy.toFixed(3)})`);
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
  assert.equal(DAY10_INDIA_WIDTH, 1080);
  assert.equal(DAY10_INDIA_HEIGHT, 1920);
  assert.equal(DAY10_INDIA_FPS, 30);
  assert.equal(DAY10_EXACT_FRAMES, 1405);
  assert.equal(DAY10_INDIA_FRAMES, 1405);
  assert.equal(DAY10_VO_RMS.length, 1405);

  const mp3Path = path.resolve("public/day10-audio.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/day10-audio.mp3");
  const probeSec = parseFloat(
    execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3Path], { encoding: "utf8" }).trim()
  );
  assert.ok(Math.abs(probeSec - DAY10_INDIA_FRAMES / DAY10_INDIA_FPS) < 0.08, `Audio mismatch: ${probeSec}s`);

  // Zero Blur Guard + Confirm NO cheap grid floor / wireframe hemisphere dome!
  for (const rel of ["src/videos/day10india/Overlays.tsx", "src/videos/day10india/Day10IndiaKiFauj.tsx", "src/videos/day10india/dogTags.ts", "src/videos/day10india/fx.ts", "src/videos/day10india/world.ts"]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(/backdropFilter|backdrop-filter|\bblur\s*\(/i.test(code), false, `${rel} contains blur!`);
    assert.equal(/HolographicRadarDome|wireframe:\s*true/i.test(code), false, `${rel} still contains wireframe radar dome!`);
  }

  // Confirm red inner padlock hidden inside silo wrapper & no chunky box debris
  const fxCode = stripComments(fs.readFileSync(path.resolve("src/videos/day10india/fx.ts"), "utf8"));
  assert.ok(fxCode.includes("child.geometry instanceof THREE.PlaneGeometry"), "Must hide inner red padlock sign inside Agni-5 silo!");
  assert.ok(fxCode.includes("TetrahedronGeometry"), "Debris must use sharp shrapnel fragments, not chunky boxes!");
  // Border Face-Off Composition Checks: 20,000+ India army vs Pak/China/USA Coalition across LOC gap!
  assert.ok(TOTAL_INDIA_ARMY_COUNT >= 20000, `Expected >=20,000 Indian soldiers, got ${TOTAL_INDIA_ARMY_COUNT}`);
  const enemyCountries = new Set(ENEMY_COALITION_FLAGS.map((f) => f.country));
  assert.ok(enemyCountries.has("pakistan") && enemyCountries.has("china") && enemyCountries.has("usa"), "Enemy coalition must include Pakistan, China & USA!");
  assert.ok(ENEMY_COALITION_CROWD.length >= 500);
  assert.ok(BORDER_FENCE_INDIA_Z - BORDER_FENCE_ENEMY_Z >= 18.0, "LOC gap must be >= 18m");
  assert.ok(ENEMY_JET_RAID.length >= 6);
  assert.ok(INDIA_FLAGS.length >= 3);

  // Followers uniqueness
  const pool = new Set((followersRaw as string[]).map((u) => u.trim()));
  assert.equal(ALL_FEATURED_FOLLOWERS.length, 16);
  assert.ok(TICKER_FOLLOWERS.length >= 40);
  const seen = new Set<string>();
  for (const f of ALL_FEATURED_FOLLOWERS) {
    assert.ok(pool.has(f.username), `Unknown follower handle: ${f.username}`);
    assert.ok(!seen.has(f.username), `Duplicate follower handle: ${f.username}`);
    seen.add(f.username);
  }

  // Camera continuity sanity & Safe Zones
  for (let f = 0; f < DAY10_INDIA_FRAMES; f += 5) {
    const c = day10Camera(f);
    assert.ok(c.position.every(Number.isFinite) && c.lookAt.every(Number.isFinite) && Number.isFinite(c.fov));
  }

  // Scene 1: Face-off center visible on Frame 0 (India Tiranga + Coalition China/Pak/USA ridge!)
  assertInSafeZone("S1_CenterLOC", [0.0, 2.0, -36.0], 10);
  assertInSafeZone("S1_ChinaFlag", [0.0, 10.6, -58.5], 10);
  assertInSafeZone("S1_S400MidAirIntercept", [-1.5, 22.8, -32.0], 354);
  const rp = getRafalePairPose(RAFALE_START + 25);
  assertInSafeZone("S2_Rafale1", rp.jet1Pos, RAFALE_START + 25);
  assertInSafeZone("S2_Rafale2", rp.jet2Pos, RAFALE_START + 25);
  assertInSafeZone("S2_BrahMosPad", [BRAHMOS_POS.x, 2.5, BRAHMOS_POS.z], 450);
  const mpMid = getBrahMosMissilePose(528);
  assertInSafeZone("S2_BrahMosInFlight", mpMid.pos, 528);
  assertInSafeZone("S2_EnemyImpact", ENEMY_IMPACT_POINT, BRAHMOS_IMPACT_FRAME + 20);
  assertInSafeZone("S3_Agni5Mid", [AGNI5_POS.x, 5.5, AGNI5_POS.z], AGNI5_BASSDROP_FRAME + 5);
  assertInSafeZone("S4_HeroTirangaTop", [0.0, 11.2, -18.5], 1220);

  // Zero Dog-Tag Overlap checks across all 4 scenes!
  const tagBox = (s: FeaturedFollowerSlot, f: number) => projectTagBox(s, [s.x, s.y + s.tagOffsetY, s.z + 0.15], f);
  assertNoOverlapAndSafe("S1_RadarOps", RADAR_OPERATORS.map((s) => tagBox(s, 285)), 285);
  const rpMid = getRafalePairPose(RAFALE_START + 25);
  assertNoOverlapAndSafe("S2_RafalePilots", [
    projectTagBox(RAFALE_PILOTS[0], [rpMid.jet1Pos[0], rpMid.jet1Pos[1] + RAFALE_PILOTS[0].tagOffsetY, rpMid.jet1Pos[2]], RAFALE_START + 25),
    projectTagBox(RAFALE_PILOTS[1], [rpMid.jet2Pos[0], rpMid.jet2Pos[1] + RAFALE_PILOTS[1].tagOffsetY, rpMid.jet2Pos[2]], RAFALE_START + 25),
  ], RAFALE_START + 25);
  assertNoOverlapAndSafe("S2_BrahMosCrew", BRAHMOS_CREW.map((s) => tagBox(s, 448)), 448);
  assertNoOverlapAndSafe("S4_ReserveSquad", [HERO_COMMANDER_SLOT, ...RESERVE_SQUAD_SLOTS].map((s) => tagBox(s, 1220)), 1220);

  assert.equal(getAgni5UnlockProgress(969).count, 20000);
  assert.equal(getAgni5UnlockProgress(1160).count, 25000);
  void S400_POS;

  console.log(
    `ALL DAY 10 BORDER FACE-OFF CHECKS PASSED! (${DAY10_INDIA_FRAMES}f @ ${DAY10_INDIA_FPS}fps, ` +
      `indiaArmy=${TOTAL_INDIA_ARMY_COUNT}, enemyCoalition=${ENEMY_COALITION_CROWD.length}, ` +
      `audio=${probeSec.toFixed(3)}s, featuredTags=${ALL_FEATURED_FOLLOWERS.length}, jets=${ENEMY_JET_RAID.length})`
  );
}

run();
