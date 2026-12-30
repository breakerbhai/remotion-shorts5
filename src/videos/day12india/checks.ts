// Automated Verification Suite for Day 12 (Day12IndiaKiFauj)
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import followersRaw from "../../data/followers_day10.json";
import {
  DAY12_ALL_FEATURED_COMMANDERS,
  ENEMY_COALITION_CROWD,
  ENEMY_COALITION_FLAGS,
  HYPERSONIC_MISSILES_5,
  INDIA_FLAGS,
  TOTAL_INDIA_ARMY_COUNT,
} from "./crowdLayout";
import {
  BEAT6_END,
  DAY12_INDIA_FPS,
  DAY12_INDIA_FRAMES,
  DAY12_INDIA_HEIGHT,
  DAY12_INDIA_WIDTH,
  day12Camera,
} from "./timeline";
import { DAY12_EXACT_FRAMES, DAY12_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function run(): void {
  assert.equal(DAY12_INDIA_WIDTH, 1080);
  assert.equal(DAY12_INDIA_HEIGHT, 1920);
  assert.equal(DAY12_INDIA_FPS, 30);

  const mp3Path = path.resolve("public/day12-audio.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/day12-audio.mp3");
  const probeSec = parseFloat(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3Path],
      { encoding: "utf8" }
    ).trim()
  );
  const expectedFrames = Math.ceil(probeSec * DAY12_INDIA_FPS);
  assert.equal(DAY12_EXACT_FRAMES, expectedFrames, `Expected ${expectedFrames} frames from audio ${probeSec}s`);
  assert.equal(DAY12_INDIA_FRAMES, expectedFrames);
  assert.equal(DAY12_VO_RMS.length, expectedFrames);

  // Zero Blur & dustIntensity = 0 & forward missile invariant checks
  for (const rel of [
    "src/videos/day12india/Overlays.tsx",
    "src/videos/day12india/Day12IndiaKiFauj.tsx",
    "src/videos/day12india/fx.ts",
    "src/videos/day12india/world.ts",
  ]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(/backdropFilter|backdrop-filter|\bblur\s*\(/i.test(code), false, `${rel} contains blur!`);
  }

  const worldCode = stripComments(fs.readFileSync(path.resolve("src/videos/day12india/world.ts"), "utf8"));
  assert.ok(worldCode.includes("dustIntensity: 0"), "world.ts must set dustIntensity: 0 everywhere!");

  const fxCode = stripComments(fs.readFileSync(path.resolve("src/videos/day12india/fx.ts"), "utf8"));
  assert.ok(
    fxCode.includes("inner.group.rotation.y = Math.PI") &&
      fxCode.includes("inner.plumeGroup.visible = false") &&
      fxCode.includes("inner.smokeGroup.visible = false") &&
      fxCode.includes("outerGeo.rotateX(-Math.PI / 2)") &&
      fxCode.includes("innerGeo.rotateX(-Math.PI / 2)"),
    "fx.ts createForwardMissile must orient +Z nosecone forward and single -Z tail flame!"
  );

  // Exactly 5 hypersonic missiles staggered 4-6 frames apart
  assert.equal(HYPERSONIC_MISSILES_5.length, 5);
  for (let i = 1; i < HYPERSONIC_MISSILES_5.length; i++) {
    const delta = HYPERSONIC_MISSILES_5[i].impactFrame - HYPERSONIC_MISSILES_5[i - 1].impactFrame;
    assert.ok(delta >= 4 && delta <= 6, `Missile impact stagger must be 4-6 frames, got ${delta}`);
  }

  // Zero Static Freeze in Beat 7: every consecutive 5-frame step must move camera!
  for (let f = BEAT6_END; f < DAY12_INDIA_FRAMES - 5; f += 5) {
    const a = day12Camera(f).position;
    const b = day12Camera(f + 5).position;
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    assert.ok(dist > 0.05, `Beat 7 static freeze detected around frame ${f} (dist=${dist.toFixed(4)})`);
  }

  // Finite camera values on every frame
  for (let f = 0; f < DAY12_INDIA_FRAMES; f += 10) {
    const c = day12Camera(f);
    assert.ok(c.position.every(Number.isFinite) && c.lookAt.every(Number.isFinite) && Number.isFinite(c.fov));
  }

  // Army, flags, unique followers
  assert.ok(TOTAL_INDIA_ARMY_COUNT >= 20000);
  assert.ok(ENEMY_COALITION_CROWD.length >= 600);
  assert.equal(ENEMY_COALITION_FLAGS.length, 3);
  assert.equal(INDIA_FLAGS.length, 3);
  const pool = new Set((followersRaw as string[]).map((u) => u.trim()));
  const seen = new Set<string>();
  for (const f of DAY12_ALL_FEATURED_COMMANDERS) {
    assert.ok(pool.has(f.username), `Unknown follower handle: ${f.username}`);
    assert.ok(!seen.has(f.username), `Duplicate follower handle: ${f.username}`);
    seen.add(f.username);
  }

  console.log(`ALL DAY 12 CHECKS PASSED (${DAY12_INDIA_FRAMES}f @ 30fps, audio=${probeSec.toFixed(3)}s)`);
}

run();
