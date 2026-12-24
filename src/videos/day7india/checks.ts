// Verification suite for Day 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK")
// Executed in GitHub Actions CI only.
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import followersRaw from "../../data/followers.json";
import {
  DAY7_INDIA_FPS,
  DAY7_INDIA_FRAMES,
  DAY7_INDIA_HEIGHT,
  DAY7_INDIA_WIDTH,
  DAY7_SCENES,
  DAY7_SHOTS,
  day7Camera,
  getEmergencyShakeOffset,
  getRafalePose,
} from "./timeline";
import {
  AGNI5_POS,
  ARJUN_TANK_POS,
  BRAHMOS_POS,
  CAMP_CRATE_STACKS,
  CAMP_RADARS,
  CAMP_SANDBAG_POSTS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  HERO_POS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_WATCHTOWER_POS,
  JASOOS_POS,
  MAX_FLAGPOLE_TOP_Y,
  MILESTONE_BOARD_POS,
  MIN_FLAG_Z,
  MIN_SOLDIER_SPACING,
  NATIONAL_FLAGS,
  S400_POS,
} from "./crowdLayout";
import { DAY7_AUDIO_DURATION_SEC, DAY7_EXACT_FRAMES, DAY7_VO_RMS } from "./voRms";
import { GOLDEN_JASOOS_PALETTE } from "./fx";
import { computeEmergencyFlashOpacity, computeJasoosBadgeLayout } from "./Overlays";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectNormAt(
  worldPos: [number, number, number],
  frame: number
): { nx: number; ny: number; x: number; y: number; z: number } {
  const c = day7Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    c.fov,
    DAY7_INDIA_WIDTH / DAY7_INDIA_HEIGHT,
    0.1,
    300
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
    x: nx * DAY7_INDIA_WIDTH,
    y: ny * DAY7_INDIA_HEIGHT,
    z: v.z,
  };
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
  // 1. Resolution, FPS & Exact 64.00s (1920 frames) Audio Sync
  assert.equal(DAY7_INDIA_WIDTH, 1080, "Width must be 1080");
  assert.equal(DAY7_INDIA_HEIGHT, 1920, "Height must be 1920");
  assert.equal(DAY7_INDIA_FPS, 30, "FPS must be 30");
  assert.equal(DAY7_EXACT_FRAMES, 1920, "DAY7_EXACT_FRAMES must be 1920");
  assert.equal(DAY7_INDIA_FRAMES, 1920, "DAY7_INDIA_FRAMES must be 1920 (64.00s)");
  assert.equal(DAY7_VO_RMS.length, 1920, "VO RMS array length must match 1920 frames");
  assert.equal(DAY7_AUDIO_DURATION_SEC, 64.0, "DAY7_AUDIO_DURATION_SEC must be 64.00s");

  const mp3Path = path.resolve("public/audio/day7_digital_army.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/audio/day7_digital_army.mp3");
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
    probeSec >= 63.8 && probeSec <= 64.5,
    `Audio duration (${probeSec}s) must match 64.00s composition`
  );

  // 2. Zero Blur Rule in Overlays.tsx and Day7IndiaKiFauj.tsx
  for (const rel of [
    "src/videos/day7india/Overlays.tsx",
    "src/videos/day7india/Day7IndiaKiFauj.tsx",
  ]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(
      /backdropFilter|backdrop-filter/i.test(code),
      false,
      `${rel} must contain ZERO backdropFilter`
    );
    assert.equal(/\bblur\s*\(/i.test(code), false, `${rel} must contain ZERO blur() filters`);
  }

  // 3. ZERO dark silhouette cutouts / InstancedMesh crowd clones
  for (const rel of [
    "src/videos/day7india/fx.ts",
    "src/videos/day7india/world.ts",
    "src/videos/day7india/crowdLayout.ts",
  ]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(
      /InstancedMesh|createCrowdSilhouette/i.test(code),
      false,
      `${rel} must contain ZERO dark silhouette cutouts or InstancedMesh crowd clones`
    );
  }

  // 4. Unique @username from followers.json on EVERY Indian follower soldier (26+)
  const followerSet = new Set((followersRaw as string[]).map((u) => u.trim()));
  const hero = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "hero");
  const jasoos = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "jasoos");
  assert.ok(hero && hero.username === "indiakifauj", "Hero must be @indiakifauj");
  assert.ok(jasoos && jasoos.username === "gumnaam_a_333", "Golden Jasoos must be @gumnaam_a_333");

  const followers = INDIA_DETAILED_SOLDIERS.filter((s) => s.role === "follower");
  assert.ok(followers.length >= 26, `Must have >= 26 Indian follower soldiers (found ${followers.length})`);
  const seenUsernames = new Set<string>();
  for (const f of followers) {
    assert.ok(followerSet.has(f.username), `Username '${f.username}' not in src/data/followers.json`);
    assert.ok(!seenUsernames.has(f.username), `Duplicate username '${f.username}' on ${f.id}`);
    seenUsernames.add(f.username);
  }

  // 5. Minimum character spacing >= 2.20m across all detailed soldiers
  let minPairDist = Infinity;
  for (let i = 0; i < INDIA_DETAILED_SOLDIERS.length; i++) {
    for (let j = i + 1; j < INDIA_DETAILED_SOLDIERS.length; j++) {
      const a = INDIA_DETAILED_SOLDIERS[i];
      const b = INDIA_DETAILED_SOLDIERS[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      if (dist < minPairDist) minPairDist = dist;
      assert.ok(
        dist >= MIN_SOLDIER_SPACING,
        `Soldier overlap: ${a.id} & ${b.id} (${dist.toFixed(2)}m < ${MIN_SOLDIER_SPACING}m)`
      );
    }
  }

  // 6. Camp tactical props, watchtower away from center, NO enemy flags, flagpoles >= 5.0m apart
  assert.ok(CAMP_TENTS.length >= 4, "Must have camp tents");
  assert.ok(CAMP_TRUCKS.length >= 2, "Must have supply trucks");
  assert.ok(CAMP_RADARS.length >= 2, "Must have radar dishes");
  assert.ok(CAMP_CRATE_STACKS.length >= 4, "Must have ammo crate stacks");
  assert.ok(CAMP_SANDBAG_POSTS.length >= 4, "Must have sandbag & wire posts");
  assert.ok(
    Math.abs(INDIA_WATCHTOWER_POS.x) >= 12.0,
    `Watchtower x=${INDIA_WATCHTOWER_POS.x} must be away from center framing`
  );

  assert.ok(NATIONAL_FLAGS.length >= 2, "Must have separated Indian Tiranga flagpoles");
  for (const f of NATIONAL_FLAGS) {
    assert.equal(f.country, "india", "Only Indian Tiranga flags allowed (no enemy flags)");
  }
  for (let i = 0; i < NATIONAL_FLAGS.length; i++) {
    for (let j = i + 1; j < NATIONAL_FLAGS.length; j++) {
      const dx = Math.abs(NATIONAL_FLAGS[i].x - NATIONAL_FLAGS[j].x);
      assert.ok(
        dx >= 5.0,
        `Flagpoles ${NATIONAL_FLAGS[i].id} & ${NATIONAL_FLAGS[j].id} too close (${dx.toFixed(2)}m < 5.0m)`
      );
    }
  }

  // 7. Fighter jet clearance >= 6.5m above every flagpole top and separated in Z
  let minJetClearY = Infinity;
  for (let f = 0; f < DAY7_INDIA_FRAMES; f++) {
    for (const idx of [0, 1]) {
      const rp = getRafalePose(f, idx);
      if (rp.visible) {
        const clearY = rp.pos[1] - MAX_FLAGPOLE_TOP_Y;
        if (clearY < minJetClearY) minJetClearY = clearY;
        assert.ok(
          clearY >= 6.5,
          `Rafale ${idx} at f=${f} clears flagpole tops by only ${clearY.toFixed(2)}m (< 6.5m)`
        );
        assert.ok(
          rp.pos[2] <= MIN_FLAG_Z - 8.0,
          `Rafale ${idx} at f=${f} Z=${rp.pos[2].toFixed(2)} too close to flags (MIN_FLAG_Z=${MIN_FLAG_Z})`
        );
      }
    }
  }

  // 8. Emergency Shake & Red Flash active for frames 0..89
  let maxFlash = 0;
  let activeShakeCount = 0;
  for (let f = 0; f < 90; f++) {
    const op = computeEmergencyFlashOpacity(f);
    if (op > maxFlash) maxFlash = op;
    const sh = getEmergencyShakeOffset(f);
    if (sh.active && Math.hypot(sh.x, sh.y) > 0.004) activeShakeCount++;
  }
  assert.ok(maxFlash >= 0.34, `Emergency red flash peak (${maxFlash}) must reach >= 0.34`);
  assert.equal(computeEmergencyFlashOpacity(90), 0, "Emergency flash must stop at frame 90");
  assert.ok(activeShakeCount >= 76, `Emergency shake active frames (${activeShakeCount}) must span 0..89`);
  assert.equal(getEmergencyShakeOffset(90).active, false, "Emergency shake must stop at frame 90");

  // 9. Golden Jasoos styling & badge safe zone
  assert.equal(GOLDEN_JASOOS_PALETTE.goldBright, "#FFD700", "Golden Jasoos must use #FFD700 gold");
  for (let f = 0; f < DAY7_INDIA_FRAMES; f += 5) {
    const b = computeJasoosBadgeLayout(f);
    if (b.show) {
      assert.ok(
        b.x >= 200 && b.x <= 880 && b.y >= 240 && b.y <= 1520,
        `GOLDEN JASOOS badge out of safe zone at f=${f}: (${b.x.toFixed(0)}, ${b.y.toFixed(0)})`
      );
    }
  }

  // 10. Programmatic Safe-Bounds / Frustum-Projection Assertions ([0.08..0.92] X & Y)
  // Hero @indiakifauj (feet to @username badge top) across solo & dual shots
  assertInSafeBounds(
    "Hero @indiakifauj",
    [
      [HERO_POS.x - 0.55, 0.08, HERO_POS.z],
      [HERO_POS.x + 0.55, 2.35, HERO_POS.z],
    ],
    [0, 45, 89, 185, 225, 269, 635, 690, 745, 1115, 1155, 1195, 1385, 1440, 1495, 1685, 1725, 1765]
  );

  // Golden Jasoos @gumnaam_a_333 across dual shots (Scene 2C/D & Scene 4D/E)
  assertInSafeBounds(
    "Golden Jasoos @gumnaam_a_333",
    [
      [JASOOS_POS.x - 0.55, 0.08, JASOOS_POS.z],
      [JASOOS_POS.x + 0.55, 2.35, JASOOS_POS.z],
    ],
    [635, 690, 745, 1385, 1440, 1495]
  );

  // BrahMos Launcher in Scene 2A (450..540) & Scene 5B (1590..1680)
  assertInSafeBounds(
    "BrahMos Launcher",
    [
      [BRAHMOS_POS.x - 1.2, 0.2, BRAHMOS_POS.z],
      [BRAHMOS_POS.x + 1.2, 4.7, BRAHMOS_POS.z],
    ],
    [455, 495, 535, 1595, 1635, 1675]
  );

  // S-400 System in Scene 2B (540..630) & Scene 5B (1590..1680)
  assertInSafeBounds(
    "S-400 Air Defence",
    [
      [S400_POS.x - 1.3, 0.2, S400_POS.z],
      [S400_POS.x + 1.3, 5.8, S400_POS.z],
    ],
    [545, 585, 625, 1595, 1635, 1675]
  );

  // Agni-5 ICBM + Golden Hologram in Scene 3B/C (840..1020) & Scene 5B (1590..1680)
  assertInSafeBounds(
    "Agni-5 ICBM",
    [
      [AGNI5_POS.x - 1.5, 0.2, AGNI5_POS.z],
      [AGNI5_POS.x + 1.5, 9.8, AGNI5_POS.z],
    ],
    [845, 885, 925, 1595, 1635, 1675]
  );
  assertInSafeBounds(
    "Agni-5 Nosecone & Gauge Orbit",
    [
      [AGNI5_POS.x, 9.4, AGNI5_POS.z],
      [AGNI5_POS.x + 1.65, 2.75, AGNI5_POS.z + 0.45],
    ],
    [935, 975, 1015]
  );

  // Milestone Board in Scene 3A (750..840) & Arjun Tank in Scene 4C (1290..1380)
  assertInSafeBounds(
    "Milestone Board",
    [
      [MILESTONE_BOARD_POS.x - 1.4, 0.2, MILESTONE_BOARD_POS.z],
      [MILESTONE_BOARD_POS.x + 1.4, 4.0, MILESTONE_BOARD_POS.z],
    ],
    [755, 795, 835]
  );
  assertInSafeBounds(
    "Arjun Battle Tank",
    [
      [ARJUN_TANK_POS.x, 0.3, ARJUN_TANK_POS.z],
      [ARJUN_TANK_POS.x, 2.5, ARJUN_TANK_POS.z],
    ],
    [1295, 1335, 1375]
  );

  // 11. Required HUD markers, Root.tsx registration, and Cloud Workflow config
  const overlaysSrc = fs.readFileSync(path.resolve("src/videos/day7india/Overlays.tsx"), "utf8");
  for (const marker of [
    "EMERGENCY! • 25,000 TARGET",
    "BRAHMOS: UNLOCKED ✅",
    "S-400: UNLOCKED ✅",
    "NEXT TARGET: 25,000 JAWAN",
    "25K = AGNI-5 LOCK 🔒",
    "JOIN THE DIGITAL ARMY",
    "FOLLOW + COMMENT NAME + SHARE",
    "25,000 JAWAN KA LAKSHYA!",
    "JAI HIND! JAI BHARAT!",
    "Fictional Digital Army &amp; follower-milestone campaign",
  ]) {
    assert.ok(overlaysSrc.includes(marker), `Overlays missing required HUD: ${marker}`);
  }

  const rootSrc = fs.readFileSync(path.resolve("src/Root.tsx"), "utf8");
  assert.ok(rootSrc.includes("Day7IndiaKiFauj"), "src/Root.tsx must register Day7IndiaKiFauj");

  const ymlSrc = fs.readFileSync(path.resolve(".github/workflows/render-video.yml"), "utf8");
  assert.ok(ymlSrc.includes("--crf=18"), "render-video.yml must encode with --crf=18");
  assert.ok(ymlSrc.includes("Day7IndiaKiFauj"), "render-video.yml must render Day7IndiaKiFauj");
  assert.ok(ymlSrc.includes("npx esbuild"), "render-video.yml must invoke esbuild via npx esbuild");
  assert.equal(
    ymlSrc.includes("node_modules/esbuild/bin/esbuild"),
    false,
    "render-video.yml must NEVER invoke node node_modules/esbuild/bin/esbuild"
  );

  // 12. Scene & Shot continuity + HARD RULE: <= 90 frames (3.0s) per shot & continuous camera motion
  assert.equal(DAY7_SCENES.length, 5, "Must have 5 exact scenes");
  assert.ok(
    DAY7_SHOTS.length >= 22 && DAY7_SHOTS.length <= 24,
    `Must have 22-24 dynamic shots (found ${DAY7_SHOTS.length})`
  );
  assert.equal(DAY7_SHOTS[0].startFrame, 0, "First shot must start at frame 0");
  assert.equal(
    DAY7_SHOTS[DAY7_SHOTS.length - 1].endFrame,
    DAY7_INDIA_FRAMES,
    "Last shot must end at DAY7_INDIA_FRAMES"
  );
  for (let i = 0; i < DAY7_SHOTS.length; i++) {
    const sh = DAY7_SHOTS[i];
    const durFrames = sh.endFrame - sh.startFrame;
    assert.ok(
      durFrames > 0 && durFrames <= 90,
      `Shot ${sh.id} duration ${durFrames} frames exceeds hard max 90 frames (3.0s)`
    );
    const posTravel = Math.hypot(
      sh.posEnd[0] - sh.posStart[0],
      sh.posEnd[1] - sh.posStart[1],
      sh.posEnd[2] - sh.posStart[2]
    );
    assert.ok(
      posTravel >= 0.5,
      `Shot ${sh.id} camera pos must move continuously (travel=${posTravel.toFixed(2)}m < 0.5m)`
    );
    const cStart = day7Camera(sh.startFrame);
    const cMid = day7Camera(Math.floor((sh.startFrame + sh.endFrame) / 2));
    const cEnd = day7Camera(sh.endFrame - 1);
    const d1 = Math.hypot(
      cMid.position[0] - cStart.position[0],
      cMid.position[1] - cStart.position[1],
      cMid.position[2] - cStart.position[2]
    );
    const d2 = Math.hypot(
      cEnd.position[0] - cMid.position[0],
      cEnd.position[1] - cMid.position[1],
      cEnd.position[2] - cMid.position[2]
    );
    assert.ok(
      d1 > 0.1 && d2 > 0.1,
      `Shot ${sh.id} camera stalled mid-shot (d1=${d1.toFixed(2)}, d2=${d2.toFixed(2)})`
    );
    if (i > 0) {
      assert.equal(
        sh.startFrame,
        DAY7_SHOTS[i - 1].endFrame,
        `Shot gap/overlap between ${DAY7_SHOTS[i - 1].id} and ${sh.id}`
      );
    }
  }

  console.log(
    `DAY7_CHECKS_PASSED | frames=${DAY7_INDIA_FRAMES} (${probeSec.toFixed(3)}s @ ${DAY7_INDIA_FPS}fps) | shots=${DAY7_SHOTS.length} | soldiers=${INDIA_DETAILED_SOLDIERS.length} | followers=${followers.length} | minSpacing=${minPairDist.toFixed(2)}m | minJetClearY=${minJetClearY.toFixed(2)}m | safeBounds=OK | zeroBlur=OK | zeroSilhouettes=OK | crf=18`
  );
}

runChecks();
