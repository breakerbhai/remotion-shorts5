// Verification suite for Day 8 ("RUSSIA ALLY + TANK COMMANDER @asifrider.12 — 51.00s")
// Executed in GitHub Actions CI only — NEVER run locally on mobile hardware.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import followersRaw from "../../data/followers.json";
import {
  DAY8_INDIA_FPS,
  DAY8_INDIA_FRAMES,
  DAY8_INDIA_HEIGHT,
  DAY8_INDIA_WIDTH,
  DAY8_SHOTS,
  day8Camera,
  getRussiaEntryProgress,
  getTankCommanderState,
} from "./timeline";
import {
  AGNI5_POS,
  ALL_DETAILED_SOLDIERS,
  BRAHMOS_POS,
  COMMANDER_ENDING_POS,
  COMMANDER_HANDLE,
  ENEMY_DETAILED_SOLDIERS,
  ENEMY_INSTANCED_SOLDIERS,
  ENEMY_RIDGE_FLAGS,
  ENEMY_ZONES,
  HERO_ENDING_POS,
  HERO_POS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_FLAGS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  MIN_SOLDIER_SPACING,
  RUSSIA_ALLY_SOLDIERS,
  RUSSIA_FLAG,
  S400_POS,
  TOTAL_VISUAL_ARMY_COUNT,
} from "./crowdLayout";
import { DAY8_AUDIO_DURATION_SEC, DAY8_EXACT_FRAMES, DAY8_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectNormAt(
  worldPos: [number, number, number],
  frame: number
): { nx: number; ny: number; x: number; y: number; z: number } {
  const c = day8Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    c.fov,
    DAY8_INDIA_WIDTH / DAY8_INDIA_HEIGHT,
    0.1,
    650
  );
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...worldPos).project(cam);
  const nx = v.x * 0.5 + 0.5;
  const ny = -v.y * 0.5 + 0.5;
  return {
    nx,
    ny,
    x: nx * DAY8_INDIA_WIDTH,
    y: ny * DAY8_INDIA_HEIGHT,
    z: v.z,
  };
}

function isPointVisibleInFrame(worldPos: [number, number, number], frame: number): boolean {
  const p = projectNormAt(worldPos, frame);
  return p.z > -1 && p.z < 1 && p.nx >= -0.05 && p.nx <= 1.05 && p.ny >= -0.05 && p.ny <= 1.05;
}

function assertInSafeBounds(
  label: string,
  worldPoints: Array<[number, number, number]>,
  frames: number[]
): void {
  for (const f of frames) {
    for (const pt of worldPoints) {
      const p = projectNormAt(pt, f);
      assert.ok(p.z > -1 && p.z < 1, `${label} behind/beyond clip plane at f=${f}`);
      assert.ok(
        p.nx >= 0.08 && p.nx <= 0.92 && p.ny >= 0.08 && p.ny <= 0.92,
        `${label} [${pt.join(",")}] clipped outside [0.08..0.92] safe zone at f=${f}: nx=${p.nx.toFixed(3)}, ny=${p.ny.toFixed(3)} (${p.x.toFixed(0)}x${p.y.toFixed(0)})`
      );
    }
  }
}

function runChecks(): void {
  // 1. Resolution, FPS & Exact 51.00s (1530 frames) Audio Sync
  assert.equal(DAY8_INDIA_WIDTH, 1080);
  assert.equal(DAY8_INDIA_HEIGHT, 1920);
  assert.equal(DAY8_INDIA_FPS, 30);
  assert.equal(DAY8_EXACT_FRAMES, 1530);
  assert.equal(DAY8_INDIA_FRAMES, 1530);
  assert.equal(DAY8_VO_RMS.length, 1530);
  assert.equal(DAY8_AUDIO_DURATION_SEC, 51.0);

  const mp3Path = path.resolve("public/audio/day8_digital_army.mp3");
  const sfxPath = path.resolve("public/audio/day8_digital_army_sfx.wav");
  assert.ok(fs.existsSync(mp3Path), "Missing public/audio/day8_digital_army.mp3");
  assert.ok(fs.existsSync(sfxPath), "Missing public/audio/day8_digital_army_sfx.wav");

  const probeSec = parseFloat(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "default=noprint_wrappers=1:nokey=1",
        mp3Path,
      ],
      { encoding: "utf8" }
    ).trim()
  );
  assert.ok(
    probeSec >= 50.85 && probeSec <= 51.15,
    `Audio duration (${probeSec}s) must match 51.00s`
  );

  // 2. Zero Blur Rule everywhere
  for (const rel of [
    "src/videos/day8india/Overlays.tsx",
    "src/videos/day8india/Day8IndiaKiFauj.tsx",
    "src/videos/day8india/fx.ts",
  ]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(
      /backdropFilter|backdrop-filter|\bblur\s*\(/i.test(code),
      false,
      `${rel} must contain ZERO blur() or backdropFilter`
    );
  }

  // 3. White/Black Pill Nameplate & @asifrider.12 Tank Commander verified
  const soldierSrc = fs.readFileSync(path.resolve("src/kit/military/soldier.ts"), "utf8");
  assert.ok(
    soldierSrc.includes('ctx.fillStyle = "#FFFFFF"') &&
      soldierSrc.includes('ctx.strokeStyle = "#111111"') &&
      soldierSrc.includes('ctx.fillStyle = "#111111"'),
    "soldier.ts drawUsernameBadge must render white pill (#FFFFFF), #111111 border, bold black text"
  );
  assert.equal(COMMANDER_HANDLE, "asifrider.12");

  // 4. 48 Foreground Named Indian Followers (unique followers.json handles) + 16,000+ Massive Army
  const followerSet = new Set((followersRaw as string[]).map((u) => u.trim()));
  const followers = INDIA_DETAILED_SOLDIERS.filter((s) => s.role === "follower");
  assert.equal(followers.length, 48, `Expected 48 foreground named soldiers, got ${followers.length}`);
  const seen = new Set<string>();
  for (const f of followers) {
    assert.ok(f.username && followerSet.has(f.username), `Unknown handle '${f.username}'`);
    assert.ok(!seen.has(f.username), `Duplicate handle '${f.username}'`);
    assert.notEqual(f.username, COMMANDER_HANDLE);
    seen.add(f.username);
  }
  assert.ok(
    TOTAL_VISUAL_ARMY_COUNT >= 16000,
    `Total visual army (${TOTAL_VISUAL_ARMY_COUNT}) must be >= 16,000`
  );
  assert.ok(INDIA_INSTANCED_SOLDIERS.length >= 2500);
  assert.ok(INDIA_SQUAD_RANKS.length >= 2300);

  // Foreground spacing >= 2.3m among all detailed soldiers within same side
  assert.ok(MIN_SOLDIER_SPACING >= 2.3);
  for (let i = 0; i < ALL_DETAILED_SOLDIERS.length; i++) {
    for (let j = i + 1; j < ALL_DETAILED_SOLDIERS.length; j++) {
      const a = ALL_DETAILED_SOLDIERS[i];
      const b = ALL_DETAILED_SOLDIERS[j];
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      assert.ok(d >= 2.3, `Detailed soldier overlap: ${a.id} & ${b.id} (${d.toFixed(2)}m)`);
    }
  }

  // 5. Russia Entry at Frame 150
  assert.equal(getRussiaEntryProgress(149).visible, false);
  assert.equal(getRussiaEntryProgress(150).visible, true);
  assert.ok(RUSSIA_ALLY_SOLDIERS.length >= 6);

  // 6. Heavy 3-Nation Enemy Ridge (Pakistan, China, USA)
  assert.deepEqual(
    ENEMY_RIDGE_FLAGS.map((f) => f.country),
    ["pakistan", "china", "usa"]
  );
  assert.equal(ENEMY_ZONES.length, 3);
  for (const ez of ENEMY_ZONES) {
    assert.ok(ez.tanks.length >= 3, `${ez.country} needs >= 3 heavy tanks`);
    assert.ok(ez.launchers.length >= 2, `${ez.country} needs >= 2 raised TELs`);
  }
  assert.ok(ENEMY_DETAILED_SOLDIERS.length >= 18);
  assert.ok(ENEMY_INSTANCED_SOLDIERS.length >= 540);

  // 7. Tank Commander Hatch Reveal Timing (510..810)
  assert.equal(getTankCommanderState(554).hatchOpen, 0);
  assert.ok(getTankCommanderState(580).hatchOpen > 0.7);
  assert.ok(getTankCommanderState(600).commanderPop > 0.85);

  // 8. Weapon Isolation (BrahMos vs S-400)
  assert.ok(Math.abs(S400_POS.x - BRAHMOS_POS.x) >= 52);
  for (let f = 810; f < 880; f += 5) {
    assert.equal(isPointVisibleInFrame([S400_POS.x, 2.5, S400_POS.z], f), false, `S-400 leaked at f=${f}`);
  }
  for (let f = 880; f < 945; f += 5) {
    assert.equal(isPointVisibleInFrame([BRAHMOS_POS.x, 2.5, BRAHMOS_POS.z], f), false, `BrahMos leaked at f=${f}`);
  }

  // 9. Camera Motion Continuous (no static holds)
  for (const sh of DAY8_SHOTS) {
    const cA = day8Camera(sh.startFrame);
    const cB = day8Camera(sh.endFrame - 1);
    const dist = Math.hypot(
      cB.position[0] - cA.position[0],
      cB.position[1] - cA.position[1],
      cB.position[2] - cA.position[2]
    );
    assert.ok(dist > 0.3, `Camera nearly static in ${sh.id}: dist=${dist.toFixed(3)}`);
  }

  // 10. Safe Framing [0.08..0.92] across ALL 5 Beats
  // Beat 1: Hero @indiakifauj cover (0..150) + India/Russia flags (185..265)
  assertInSafeBounds(
    "Beat1_Hero",
    [
      [HERO_POS.x - 0.55, 0.1, HERO_POS.z],
      [HERO_POS.x + 0.55, 2.1, HERO_POS.z],
    ],
    [0, 45, 90, 120, 145]
  );
  assertInSafeBounds(
    "Beat1_IndiaAndRussiaFlags",
    [
      [INDIA_FLAGS[0].x, 6.4, INDIA_FLAGS[0].z],
      [RUSSIA_FLAG.x, 6.4, RUSSIA_FLAG.z],
    ],
    [195, 230, 265]
  );

  // Beat 2: 3-Nation Enemy Ridge flags & units
  assertInSafeBounds("Beat2_Pakistan", [[-19.0, 0.5, -36.5], [-19.0, 7.6, -45.5]], [290, 320, 345]);
  assertInSafeBounds("Beat2_China", [[0.0, 0.5, -36.5], [0.0, 7.8, -45.5]], [360, 390, 415]);
  assertInSafeBounds("Beat2_USA", [[19.0, 0.5, -36.5], [19.0, 7.6, -45.5]], [430, 455]);
  assertInSafeBounds(
    "Beat2_WideAll3Nations",
    [
      [-22.0, 2.0, -40.0],
      [0.0, 7.8, -45.5],
      [22.0, 2.0, -40.0],
    ],
    [505]
  );

  // Beat 3: Tank Commander @asifrider.12 (head & white/black pill above cupola) + dual flags
  for (const f of [580, 640, 700, 760, 805]) {
    const ts = getTankCommanderState(f);
    assertInSafeBounds(
      "Beat3_TankCommander_asifrider12",
      [
        [ts.posX, 0.6, ts.posZ],
        [ts.posX + 0.5, 3.65, ts.posZ],
      ],
      [f]
    );
  }
  assertInSafeBounds(
    "Beat3_DualFlagsBehindTank",
    [
      [INDIA_FLAGS[0].x, 6.4, INDIA_FLAGS[0].z],
      [RUSSIA_FLAG.x, 6.4, RUSSIA_FLAG.z],
    ],
    [620, 700, 780]
  );

  // Beat 4: BrahMos & S-400 isolated
  assertInSafeBounds(
    "Beat4_BrahMos",
    [[BRAHMOS_POS.x, 0.5, BRAHMOS_POS.z], [BRAHMOS_POS.x, 4.8, BRAHMOS_POS.z]],
    [815, 845, 875]
  );
  assertInSafeBounds(
    "Beat4_S400",
    [[S400_POS.x, 0.5, S400_POS.z], [S400_POS.x, 5.6, S400_POS.z]],
    [885, 915, 940]
  );

  // Beat 5a: Agni-5 Locked Pad tip & base
  assertInSafeBounds(
    "Beat5_Agni5Locked",
    [[AGNI5_POS.x, 0.4, AGNI5_POS.z], [AGNI5_POS.x, 8.8, AGNI5_POS.z]],
    [1145, 1245, 1345]
  );

  // Beat 5b: Dual Ending Pose (@indiakifauj & @asifrider.12 side-by-side)
  assertInSafeBounds(
    "Beat5_EndingDualHeroes",
    [
      [HERO_ENDING_POS.x - 0.55, 0.1, HERO_ENDING_POS.z],
      [HERO_ENDING_POS.x, 2.15, HERO_ENDING_POS.z],
      [COMMANDER_ENDING_POS.x + 0.55, 0.1, COMMANDER_ENDING_POS.z],
      [COMMANDER_ENDING_POS.x, 2.15, COMMANDER_ENDING_POS.z],
    ],
    [1355, 1440, 1525]
  );

  console.log(
    `ALL DAY 8 CHECKS PASSED (${DAY8_INDIA_FRAMES} frames @ ${DAY8_INDIA_FPS}fps, ` +
      `totalArmy=${TOTAL_VISUAL_ARMY_COUNT}, foregroundFollowers=${followers.length}, audio=${probeSec.toFixed(3)}s)`
  );
}

runChecks();
