// Verification suite for Day 9 ("NIGHT MISSILE RAID, S-400 CODE-VFX & DRONE SHOTS — 61.00s")
// Executed in GitHub Actions CI only — NEVER run locally on mobile hardware.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import followersRaw from "../../data/followers.json";
import {
  DAY9_INDIA_FPS,
  DAY9_INDIA_FRAMES,
  DAY9_INDIA_HEIGHT,
  DAY9_INDIA_WIDTH,
  DAY9_SHOTS,
  day9Camera,
  getDay9Shot,
  getRafalePose,
  getTankCommanderState,
} from "./timeline";
import {
  AGNI5_POS,
  ALL_DETAILED_SOLDIERS,
  BORDER_FENCE_ENEMY_Z,
  BORDER_FENCE_INDIA_Z,
  BRAHMOS_POS,
  COMMANDER_ENDING_POS,
  COMMANDER_HANDLE,
  ENEMY_DETAILED_SOLDIERS,
  ENEMY_INSTANCED_SOLDIERS,
  ENEMY_RIDGE_FLAGS,
  HERO_ENDING_POS,
  HERO_POS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_FLAGS,
  INDIA_INSTANCED_SOLDIERS,
  INDIA_SQUAD_RANKS,
  MIN_SOLDIER_SPACING,
  PAK_LAUNCHERS,
  PAK_TANKS,
  RUSSIA_ALLY_SOLDIERS,
  RUSSIA_FLAG,
  S400_POS,
  TOTAL_VISUAL_ARMY_COUNT,
} from "./crowdLayout";
import { DAY9_AUDIO_DURATION_SEC, DAY9_EXACT_FRAMES, DAY9_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectNormAt(
  worldPos: [number, number, number],
  frame: number
): { nx: number; ny: number; x: number; y: number; z: number } {
  const c = day9Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    c.fov,
    DAY9_INDIA_WIDTH / DAY9_INDIA_HEIGHT,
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
    x: nx * DAY9_INDIA_WIDTH,
    y: ny * DAY9_INDIA_HEIGHT,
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
  // 1. Resolution, FPS & Exact 61.00s (1830 frames) Audio Sync
  assert.equal(DAY9_INDIA_WIDTH, 1080);
  assert.equal(DAY9_INDIA_HEIGHT, 1920);
  assert.equal(DAY9_INDIA_FPS, 30);
  assert.equal(DAY9_EXACT_FRAMES, 1830);
  assert.equal(DAY9_INDIA_FRAMES, 1830);
  assert.equal(DAY9_VO_RMS.length, 1830);
  assert.equal(DAY9_AUDIO_DURATION_SEC, 61.0);

  const mp3Path = path.resolve("public/audio/day9_india_ki_fauj.mp3");
  const sfxPath = path.resolve("public/audio/day9_india_ki_fauj_sfx.wav");
  assert.ok(fs.existsSync(mp3Path), "Missing public/audio/day9_india_ki_fauj.mp3");
  assert.ok(fs.existsSync(sfxPath), "Missing public/audio/day9_india_ki_fauj_sfx.wav");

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
    probeSec >= 60.85 && probeSec <= 61.15,
    `Audio duration (${probeSec}s) must match 61.00s`
  );

  // 2. Zero Blur Rule everywhere
  for (const rel of [
    "src/videos/day9india/Overlays.tsx",
    "src/videos/day9india/Day9IndiaKiFauj.tsx",
    "src/videos/day9india/fx.ts",
    "src/videos/day9india/world.ts",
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

  // 4. Pakistan-Only Ridge (NO China/USA) & Wide No Man's Land Buffer
  assert.ok(
    ENEMY_RIDGE_FLAGS.every((f) => f.country === "pakistan"),
    "Day 9 enemy ridge must be Pakistan-only (NO China/USA)"
  );
  assert.equal(PAK_LAUNCHERS.length, 8);
  assert.ok(PAK_TANKS.length >= 4);
  const crowdCode = stripComments(
    fs.readFileSync(path.resolve("src/videos/day9india/crowdLayout.ts"), "utf8")
  );
  assert.equal(/\bchina\b|\busa\b/i.test(crowdCode), false, "No China/USA in Day 9 crowdLayout");

  const maxIndiaSoldierZMin = Math.min(...INDIA_INSTANCED_SOLDIERS.map((s) => s.z));
  const minEnemySoldierZMax = Math.max(...ENEMY_DETAILED_SOLDIERS.map((s) => s.z));
  const noMansLandGap = maxIndiaSoldierZMin - minEnemySoldierZMax;
  assert.ok(
    noMansLandGap >= 26.0,
    `No Man's Land buffer (${noMansLandGap.toFixed(1)}m) must be >= 26m`
  );
  assert.ok(BORDER_FENCE_INDIA_Z < maxIndiaSoldierZMin);
  assert.ok(BORDER_FENCE_ENEMY_Z > minEnemySoldierZMax);

  // 5. 48 Foreground Named Indian Followers + 16,900+ Massive Army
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
  assert.ok(TOTAL_VISUAL_ARMY_COUNT >= 16000);
  assert.ok(INDIA_INSTANCED_SOLDIERS.length >= 2500);
  assert.ok(INDIA_SQUAD_RANKS.length >= 2300);

  assert.ok(MIN_SOLDIER_SPACING >= 2.3);
  for (let i = 0; i < ALL_DETAILED_SOLDIERS.length; i++) {
    for (let j = i + 1; j < ALL_DETAILED_SOLDIERS.length; j++) {
      const a = ALL_DETAILED_SOLDIERS[i];
      const b = ALL_DETAILED_SOLDIERS[j];
      const d = Math.hypot(a.x - b.x, a.z - b.z);
      assert.ok(d >= 2.3, `Detailed soldier overlap: ${a.id} & ${b.id} (${d.toFixed(2)}m)`);
    }
  }

  // 6. Continuous Seamless Drone Camera Checks (No choppy jump cuts!)
  assert.equal(DAY9_SHOTS[0].startFrame, 0);
  assert.equal(DAY9_SHOTS[DAY9_SHOTS.length - 1].endFrame, DAY9_INDIA_FRAMES);
  for (let i = 0; i < DAY9_SHOTS.length; i++) {
    const sh = DAY9_SHOTS[i];
    const cA = day9Camera(sh.startFrame);
    const cB = day9Camera(sh.endFrame - 1);
    const dist = Math.hypot(
      cB.position[0] - cA.position[0],
      cB.position[1] - cA.position[1],
      cB.position[2] - cA.position[2]
    );
    assert.ok(dist > 0.3, `Camera static in ${sh.id}: dist=${dist.toFixed(3)}`);

    if (i + 1 < DAY9_SHOTS.length) {
      const next = DAY9_SHOTS[i + 1];
      assert.equal(sh.endFrame, next.startFrame, `Frame gap between ${sh.id} and ${next.id}`);
      assert.deepEqual(sh.posEnd, next.posStart, `Position jump between ${sh.id} and ${next.id}`);
      assert.deepEqual(sh.lookEnd, next.lookStart, `LookAt jump between ${sh.id} and ${next.id}`);
      assert.equal(sh.fovEnd, next.fovStart, `FOV jump between ${sh.id} and ${next.id}`);
    }
  }

  // 7. Beat Sync, Agni-5 Isolation & Beat 3 Horizon Pitch
  assert.ok(AGNI5_POS.z >= 18.0 && AGNI5_POS.z <= 22.0);
  for (const nf of [INDIA_FLAGS[0], RUSSIA_FLAG]) {
    assert.ok(nf.z < AGNI5_POS.z - 20.0);
  }
  assert.ok(
    getTankCommanderState(589).commanderPop >= 0.95,
    "@asifrider.12 must be standing in salute BEFORE 'Tank Commander' at f=591"
  );
  for (let f = 588; f < 735; f += 5) {
    const c = day9Camera(f);
    assert.ok(
      c.position[1] > c.lookAt[1] + 1.0,
      `Beat 3 camera tilted upward at f=${f}: camY=${c.position[1].toFixed(2)}, lookY=${c.lookAt[1].toFixed(2)}`
    );
  }
  assert.equal(getDay9Shot(300).beat, "beat2_s400_shield");
  assert.equal(getDay9Shot(1050).beat, "beat4_rafale_pilot");
  assert.equal(getDay9Shot(1170).beat, "beat4_brahmos_chief");
  assert.equal(getDay9Shot(1480).beat, "beat5_agni5_youtube");
  assert.equal(getDay9Shot(1700).beat, "beat6_jai_hind_cta");

  // S-400 never leaks into Beat 4 BrahMos shot
  for (let f = 1166; f < 1245; f += 5) {
    assert.equal(isPointVisibleInFrame([S400_POS.x, 2.5, S400_POS.z], f), false, `S-400 leaked at f=${f}`);
  }

  // 8. Safe Framing [0.08..0.92] across ALL 6 Beats
  assertInSafeBounds(
    "Beat1_PakistanRidge",
    [
      [0.0, 12.0, -59.5],
      [-10.0, 5.5, -55.4],
      [10.0, 5.5, -55.4],
    ],
    [10, 90, 145]
  );
  assertInSafeBounds(
    "Beat2_S400",
    [[S400_POS.x, 0.5, S400_POS.z], [S400_POS.x, 5.6, S400_POS.z]],
    [350]
  );
  assertInSafeBounds(
    "Beat2_MidAirIntercepts",
    [[-2.0, 17.5, -25.0], [5.0, 19.2, -23.5]],
    [450, 480]
  );
  for (const f of [595, 650, 725]) {
    const ts = getTankCommanderState(f);
    assertInSafeBounds(
      "Beat3_TankCommander_asifrider12",
      [
        [ts.posX, 0.6, ts.posZ],
        [ts.posX + 0.5, 4.1, ts.posZ],
      ],
      [f]
    );
  }
  assertInSafeBounds(
    "Beat3_DualFlags",
    [
      [INDIA_FLAGS[0].x, 7.2, INDIA_FLAGS[0].z],
      [RUSSIA_FLAG.x, 7.2, RUSSIA_FLAG.z],
    ],
    [820]
  );
  for (const f of [1050, 1085, 1110]) {
    const rp = getRafalePose(f);
    assert.ok(rp.visible);
    assertInSafeBounds("Beat4_Rafale", [rp.pos], [f]);
  }
  assertInSafeBounds(
    "Beat4_BrahMos",
    [[BRAHMOS_POS.x, 0.5, BRAHMOS_POS.z], [BRAHMOS_POS.x, 4.8, BRAHMOS_POS.z]],
    [1170, 1210, 1240]
  );
  assertInSafeBounds(
    "Beat5_Agni5Locked",
    [[AGNI5_POS.x, 0.4, AGNI5_POS.z], [AGNI5_POS.x, 8.8, AGNI5_POS.z]],
    [1475, 1530, 1580]
  );
  assertInSafeBounds(
    "Beat6_DualHeroes",
    [
      [HERO_ENDING_POS.x - 0.55, 0.1, HERO_ENDING_POS.z],
      [HERO_ENDING_POS.x, 2.15, HERO_ENDING_POS.z],
      [COMMANDER_ENDING_POS.x + 0.55, 0.1, COMMANDER_ENDING_POS.z],
      [COMMANDER_ENDING_POS.x, 2.15, COMMANDER_ENDING_POS.z],
    ],
    [1640, 1730, 1820]
  );

  // Unused import guard check
  assert.ok(HERO_POS.z === 6.4);

  console.log(
    `ALL DAY 9 CHECKS PASSED (${DAY9_INDIA_FRAMES} frames @ ${DAY9_INDIA_FPS}fps, ` +
      `totalArmy=${TOTAL_VISUAL_ARMY_COUNT}, noMansLand=${noMansLandGap.toFixed(1)}m, pakLaunchers=${PAK_LAUNCHERS.length}, audio=${probeSec.toFixed(3)}s)`
  );
}

runChecks();
