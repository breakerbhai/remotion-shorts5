// Verification suite for Day 4 Clean Rebuild ("INDIA KI FAUJ - DAY 4")
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import {
  DAY4_INDIA_WIDTH,
  DAY4_INDIA_HEIGHT,
  DAY4_INDIA_FPS,
  DAY4_INDIA_FRAMES,
  DAY4_SCENES,
  DAY4_SHOTS,
  day4Camera,
} from "./timeline";
import {
  MIN_SOLDIER_SPACING,
  ALL_DETAILED_SOLDIERS,
  INDIA_DETAILED_SOLDIERS,
  ENEMY_FRONT_SOLDIERS,
  ENEMY_TANKS,
  ENEMY_MISSILES,
  ENEMY_FLAGS,
} from "./crowdLayout";
import { DAY4_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

function runChecks(): void {
  // 1. Resolution, FPS & Frame Count
  assert.equal(DAY4_INDIA_WIDTH, 1080, "Width must be 1080");
  assert.equal(DAY4_INDIA_HEIGHT, 1920, "Height must be 1920");
  assert.equal(DAY4_INDIA_FPS, 30, "FPS must be 30");
  assert.equal(DAY4_INDIA_FRAMES, 2160, "Total frames must be 2160");
  assert.equal(DAY4_VO_RMS.length, 2160, "VO RMS array must match 2160 frames");

  // 2. Zero Blur Rule in Overlays.tsx and Day4IndiaKiFauj.tsx
  for (const rel of ["src/videos/day4india/Overlays.tsx", "src/videos/day4india/Day4IndiaKiFauj.tsx"]) {
    const raw = fs.readFileSync(path.resolve(rel), "utf8");
    const code = stripComments(raw);
    assert.equal(/backdropFilter|backdrop-filter/i.test(code), false, `${rel} must contain ZERO backdropFilter`);
    assert.equal(/\bblur\s*\(/i.test(code), false, `${rel} must contain ZERO blur() filters`);
  }

  // 3. Enemy jawans strictly in front of enemy missiles, tanks, and flags at border
  assert.ok(ENEMY_FRONT_SOLDIERS.length >= 20, "Must have detailed enemy frontline jawans");
  assert.equal(ENEMY_TANKS.length, 6, "Must have 6 enemy tanks");
  assert.deepEqual(
    ENEMY_FLAGS.map((f) => f.id).sort(),
    ["china", "pakistan", "usa"],
    "Must have China, Pakistan, USA flags"
  );

  const minFrontJawanZ = Math.min(...ENEMY_FRONT_SOLDIERS.map((s) => s.z));
  const maxEnemyTankZ = Math.max(...ENEMY_TANKS.map((t) => t.z));
  const maxEnemyMissileZ = Math.max(...ENEMY_MISSILES.map((m) => m.z));
  const maxEnemyFlagZ = Math.max(...ENEMY_FLAGS.map((f) => f.z));

  assert.ok(
    minFrontJawanZ > maxEnemyTankZ + 4.0,
    `Enemy jawans (minZ=${minFrontJawanZ}) must be strictly in front of enemy tanks (maxZ=${maxEnemyTankZ})`
  );
  assert.ok(
    minFrontJawanZ > maxEnemyMissileZ + 12.0,
    `Enemy jawans (minZ=${minFrontJawanZ}) must be strictly in front of enemy missiles (maxZ=${maxEnemyMissileZ})`
  );
  assert.ok(
    minFrontJawanZ > maxEnemyFlagZ + 18.0,
    `Enemy jawans (minZ=${minFrontJawanZ}) must be strictly in front of enemy flags (maxZ=${maxEnemyFlagZ})`
  );

  // 4. Zero character overlap (>= 2.15m)
  let minPairDist = Infinity;
  let minPair = "";
  for (let i = 0; i < ALL_DETAILED_SOLDIERS.length; i++) {
    for (let j = i + 1; j < ALL_DETAILED_SOLDIERS.length; j++) {
      const a = ALL_DETAILED_SOLDIERS[i];
      const b = ALL_DETAILED_SOLDIERS[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      if (dist < minPairDist) {
        minPairDist = dist;
        minPair = `${a.id} <-> ${b.id}`;
      }
      assert.ok(
        dist >= MIN_SOLDIER_SPACING,
        `Character overlap detected: ${a.id} and ${b.id} are ${dist.toFixed(2)}m apart (< ${MIN_SOLDIER_SPACING}m)`
      );
    }
  }
  assert.ok(
    INDIA_DETAILED_SOLDIERS.some((s) => s.username === "indiakifauj"),
    "India side must include @indiakifauj"
  );
  assert.ok(
    INDIA_DETAILED_SOLDIERS.some((s) => s.username === "gumnaam_a_333"),
    "India side must include @gumnaam_a_333"
  );

  // 5. Dynamic Camera Tracking (2.5s - 3.5s cuts across all 7 scenes)
  assert.equal(DAY4_SCENES.length, 7, "Must have 7 scenes");
  assert.equal(DAY4_SHOTS[0].startFrame, 0, "First shot must start at frame 0");
  assert.equal(DAY4_SHOTS[DAY4_SHOTS.length - 1].endFrame, DAY4_INDIA_FRAMES, "Last shot must end at 2160");

  for (let i = 0; i < DAY4_SHOTS.length; i++) {
    const sh = DAY4_SHOTS[i];
    const durSec = (sh.endFrame - sh.startFrame) / DAY4_INDIA_FPS;
    assert.ok(
      durSec >= 2.5 && durSec <= 3.5,
      `Shot ${sh.id} duration ${durSec.toFixed(2)}s outside 2.5s..3.5s window`
    );
    if (i > 0) {
      const prev = DAY4_SHOTS[i - 1];
      assert.equal(sh.startFrame, prev.endFrame, `Shot gap/overlap between ${prev.id} and ${sh.id}`);
      const cPrev = day4Camera(prev.endFrame - 1);
      const cCurr = day4Camera(sh.startFrame);
      const delta =
        Math.hypot(
          cCurr.position[0] - cPrev.position[0],
          cCurr.position[1] - cPrev.position[1],
          cCurr.position[2] - cPrev.position[2]
        ) +
        Math.hypot(
          cCurr.lookAt[0] - cPrev.lookAt[0],
          cCurr.lookAt[1] - cPrev.lookAt[1],
          cCurr.lookAt[2] - cPrev.lookAt[2]
        );
      assert.ok(delta > 0.5, `Shot ${sh.id} angle did not change cleanly from ${prev.id}`);
    }
  }

  // 6. Workflow 10-chunk config + Day 4 audio presence
  assert.ok(fs.existsSync(path.resolve("public/audio/day4_india_ki_fauj.mp3")), "Missing day4_india_ki_fauj.mp3");
  const wf = fs.readFileSync(path.resolve(".github/workflows/render-video.yml"), "utf8");
  assert.ok(wf.includes("chunk: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]"), "Workflow must use 10 parallel chunks");
  assert.ok(wf.includes("timeout-minutes: 360"), "Workflow timeout must be 360 minutes");
  assert.ok(wf.includes("fail-fast: false"), "Workflow fail-fast must be false");

  console.log(
    `DAY4_CHECKS_PASSED | frames=${DAY4_INDIA_FRAMES} (${DAY4_INDIA_WIDTH}x${DAY4_INDIA_HEIGHT}@${DAY4_INDIA_FPS}fps) | shots=${DAY4_SHOTS.length} | minSpacing=${minPairDist.toFixed(2)}m (${minPair}) | enemyFrontMinZ=${minFrontJawanZ.toFixed(2)} > maxTankZ=${maxEnemyTankZ.toFixed(2)} > maxMissileZ=${maxEnemyMissileZ.toFixed(2)} > maxFlagZ=${maxEnemyFlagZ.toFixed(2)} | zeroBlur=OK`
  );
}

runChecks();
