// Verification suite for Day 4 Clean Rebuild ("INDIA KI FAUJ - DAY 4")
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import * as THREE from "three";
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
  HERO_POS,
  JASOOS_POS,
  AGNI5_SITE,
  getBorderLineZ,
  ALL_DETAILED_SOLDIERS,
  INDIA_DETAILED_SOLDIERS,
  ENEMY_FRONT_SOLDIERS,
  ENEMY_TANKS,
  ENEMY_MISSILES,
  ENEMY_FLAGS,
  ENEMY_ARMY_SILHOUETTES,
} from "./crowdLayout";
import { DAY4_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\/\/.*$/gm, "");
}

function projectAt(worldPos: [number, number, number], frame: number): { x: number; y: number; z: number } {
  const c = day4Camera(frame);
  const cam = new THREE.PerspectiveCamera(c.fov, DAY4_INDIA_WIDTH / DAY4_INDIA_HEIGHT, 0.1, 300);
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...worldPos).project(cam);
  return {
    x: (v.x * 0.5 + 0.5) * DAY4_INDIA_WIDTH,
    y: (-v.y * 0.5 + 0.5) * DAY4_INDIA_HEIGHT,
    z: v.z,
  };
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

  // 3. Hero strictly in front of ALL India followers (z <= heroZ - 4.0)
  const hero = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "hero");
  assert.ok(hero, "Must have Hero @indiakifauj");
  const followers = INDIA_DETAILED_SOLDIERS.filter((s) => s.role === "follower");
  assert.ok(followers.length >= 20, "Must have >= 20 India followers");
  for (const f of followers) {
    assert.ok(
      f.z <= hero.z - 4.0,
      `Follower ${f.id} (z=${f.z}) must be strictly behind Hero (z=${hero.z} - 4.0)`
    );
  }

  // 4. Enemy jawans strictly in front of enemy missiles, tanks, flags, and InstancedMesh silhouettes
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
  const maxEnemySilhouetteZ = Math.max(...ENEMY_ARMY_SILHOUETTES.map((s) => s.z));

  assert.ok(minFrontJawanZ > maxEnemyTankZ + 4.0, "Enemy jawans must be strictly ahead of tanks");
  assert.ok(minFrontJawanZ > maxEnemyMissileZ + 12.0, "Enemy jawans must be strictly ahead of missiles");
  assert.ok(minFrontJawanZ > maxEnemyFlagZ + 18.0, "Enemy jawans must be strictly ahead of flags");
  assert.ok(
    maxEnemySilhouetteZ < maxEnemyFlagZ,
    `Enemy InstancedMesh silhouettes (maxZ=${maxEnemySilhouetteZ.toFixed(2)}) must stay behind flags/missiles/tanks`
  );

  // 5. Zero character overlap (>= 2.15m)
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
        `Character overlap: ${a.id} & ${b.id} (${dist.toFixed(2)}m < ${MIN_SOLDIER_SPACING}m)`
      );
    }
  }

  // 6. Scene 2A/2B fence clearance + Scene 3 Jasoos safe zone + Scene 5 Agni-5 full body + Scene 7 Hero safe zone
  for (let f = 180; f < 275; f += 5) {
    const c = day4Camera(f);
    assert.ok(
      c.position[2] < getBorderLineZ(c.position[0]) - 0.3,
      `Scene 2A camera at f=${f} collides with or stays behind border fence`
    );
  }
  for (let f = 275; f < 365; f += 5) {
    const c = day4Camera(f);
    assert.ok(c.position[1] >= 3.0, `Scene 2B camera at f=${f} must stay high above fence posts`);
  }

  // Scene 3 Jasoos centered in safe zone (frames 450..755)
  for (let f = 450; f <= 755; f += 15) {
    const p = projectAt([JASOOS_POS.x, 1.4, JASOOS_POS.z], f);
    assert.ok(
      p.x >= 240 && p.x <= 840,
      `Jasoos @gumnaam_a_333 horizontal center x=${p.x.toFixed(1)} outside safe zone at f=${f}`
    );
  }

  // Scene 5C Agni-5 entire missile (y=0..12.2m) fits inside frame
  for (const f of [1297, 1340, 1385]) {
    const pBase = projectAt([AGNI5_SITE.x, 0.2, AGNI5_SITE.z], f);
    const pTip = projectAt([AGNI5_SITE.x, 12.1, AGNI5_SITE.z], f);
    assert.ok(pTip.y > 120 && pBase.y < 1780, `Agni-5 clipped vertically at f=${f} (tip=${pTip.y.toFixed(0)}, base=${pBase.y.toFixed(0)})`);
    assert.ok(pTip.x > 120 && pTip.x < 960, `Agni-5 clipped horizontally at f=${f} (x=${pTip.x.toFixed(0)})`);
  }

  // Scene 7 Hero @indiakifauj inside horizontal & vertical safe zone
  for (const f of [1770, 1850, 1900, 1980, 2050, 2100, 2150]) {
    const pHead = projectAt([HERO_POS.x, 1.95, HERO_POS.z], f);
    const pFeet = projectAt([HERO_POS.x, 0.1, HERO_POS.z], f);
    assert.ok(pHead.x >= 220 && pHead.x <= 860, `Hero cropped horizontally at f=${f} (x=${pHead.x.toFixed(0)})`);
    assert.ok(pHead.y >= 160 && pFeet.y <= 1760, `Hero cropped vertically at f=${f} (head=${pHead.y.toFixed(0)}, feet=${pFeet.y.toFixed(0)})`);
  }

  // 7. Dynamic Camera Tracking (2.5s - 3.5s cuts across all 7 scenes)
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

  // 8. Workflow 10-chunk config + Day 4 audio presence
  assert.ok(fs.existsSync(path.resolve("public/audio/day4_india_ki_fauj.mp3")), "Missing day4_india_ki_fauj.mp3");
  const wf = fs.readFileSync(path.resolve(".github/workflows/render-video.yml"), "utf8");
  assert.ok(wf.includes("chunk: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]"), "Workflow must use 10 parallel chunks");
  assert.ok(wf.includes("timeout-minutes: 360"), "Workflow timeout must be 360 minutes");
  assert.ok(wf.includes("fail-fast: false"), "Workflow fail-fast must be false");

  console.log(
    `DAY4_CHECKS_PASSED | frames=${DAY4_INDIA_FRAMES} (${DAY4_INDIA_WIDTH}x${DAY4_INDIA_HEIGHT}@${DAY4_INDIA_FPS}fps) | shots=${DAY4_SHOTS.length} | minSpacing=${minPairDist.toFixed(2)}m (${minPair}) | heroZ=${hero.z} > maxFollowerZ=${Math.max(...followers.map((f) => f.z))} | enemyFrontMinZ=${minFrontJawanZ.toFixed(2)} > maxTankZ=${maxEnemyTankZ.toFixed(2)} > maxMissileZ=${maxEnemyMissileZ.toFixed(2)} > maxFlagZ=${maxEnemyFlagZ.toFixed(2)} > maxSilZ=${maxEnemySilhouetteZ.toFixed(2)} | zeroBlur=OK`
  );
}

runChecks();
