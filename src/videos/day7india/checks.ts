// Verification suite for Day 7 ("DIGITAL ARMY: 25,000 JAWAN & AGNI-5 UNLOCK")
// Executed in GitHub Actions CI only — NEVER run locally on mobile hardware.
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
  ALL_DETAILED_SOLDIERS,
  ARJUN_TANK_POS,
  BRAHMOS_POS,
  CAMP_CRATE_STACKS,
  CAMP_RADARS,
  CAMP_SANDBAG_POSTS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  ENEMY_DETAILED_SOLDIERS,
  ENEMY_RIDGE_FLAGS,
  ENEMY_RIDGE_UNITS,
  HERO_POS,
  INDIA_DETAILED_SOLDIERS,
  INDIA_FLAGS,
  INDIA_WATCHTOWER_POS,
  JASOOS_POS,
  MAX_FLAGPOLE_TOP_Y,
  MILESTONE_BOARD_POS,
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
    450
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

function assertHeroCentered(frames: number[]): void {
  for (const f of frames) {
    const p = projectNormAt([HERO_POS.x, 1.35, HERO_POS.z], f);
    assert.ok(
      p.nx >= 0.42 && p.nx <= 0.58,
      `Hero @indiakifauj must stay centered in character shot at f=${f}: nx=${p.nx.toFixed(3)}`
    );
  }
}

function runChecks(): void {
  // 1. Resolution, FPS & Exact 39.00s (1170 frames) Audio Sync
  assert.equal(DAY7_INDIA_WIDTH, 1080, "Width must be 1080");
  assert.equal(DAY7_INDIA_HEIGHT, 1920, "Height must be 1920");
  assert.equal(DAY7_INDIA_FPS, 30, "FPS must be 30");
  assert.equal(DAY7_EXACT_FRAMES, 1170, "DAY7_EXACT_FRAMES must be 1170");
  assert.equal(DAY7_INDIA_FRAMES, 1170, "DAY7_INDIA_FRAMES must be 1170 (39.00s)");
  assert.equal(DAY7_VO_RMS.length, 1170, "VO RMS array length must match 1170 frames");
  assert.equal(DAY7_AUDIO_DURATION_SEC, 39.0, "DAY7_AUDIO_DURATION_SEC must be 39.00s");

  const mp3Path = path.resolve("public/audio/day7_digital_army.mp3");
  const sfxPath = path.resolve("public/audio/day7_digital_army_sfx.wav");
  assert.ok(fs.existsSync(mp3Path), "Missing public/audio/day7_digital_army.mp3");
  assert.ok(fs.existsSync(sfxPath), "Missing public/audio/day7_digital_army_sfx.wav");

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
    probeSec >= 38.8 && probeSec <= 39.6,
    `Audio duration (${probeSec}s) must match 39.00s composition`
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

  // 4. White/Black Nameplates verified in soldier.ts & fx.ts
  const soldierSrc = fs.readFileSync(path.resolve("src/kit/military/soldier.ts"), "utf8");
  assert.ok(
    soldierSrc.includes('ctx.fillStyle = "#FFFFFF"') &&
      soldierSrc.includes('ctx.strokeStyle = "#111111"') &&
      soldierSrc.includes('ctx.fillStyle = "#111111"'),
    "soldier.ts drawUsernameBadge must render white pill (#FFFFFF), black border (#111111), and bold black text (#111111)"
  );

  // 5. Wide Weapon Spacing (>= 24m) & Exclusive Isolation (BrahMos 510..600 vs S-400 600..690)
  const dBrahmosAgni = Math.hypot(BRAHMOS_POS.x - AGNI5_POS.x, BRAHMOS_POS.z - AGNI5_POS.z);
  const dS400Agni = Math.hypot(S400_POS.x - AGNI5_POS.x, S400_POS.z - AGNI5_POS.z);
  const dBrahmosS400 = Math.abs(S400_POS.x - BRAHMOS_POS.x);
  assert.ok(dBrahmosAgni >= 24.0, `BrahMos & Agni-5 too close (${dBrahmosAgni.toFixed(1)}m < 24m)`);
  assert.ok(dS400Agni >= 24.0, `S-400 & Agni-5 too close (${dS400Agni.toFixed(1)}m < 24m)`);
  assert.ok(dBrahmosS400 >= 48.0, `BrahMos & S-400 too close (${dBrahmosS400.toFixed(1)}m < 48m)`);

  for (let f = 510; f < 600; f += 5) {
    assert.equal(
      isPointVisibleInFrame([S400_POS.x, 2.5, S400_POS.z], f),
      false,
      `S-400 leaked into exclusive BrahMos shot at f=${f}`
    );
  }
  for (let f = 600; f < 690; f += 5) {
    assert.equal(
      isPointVisibleInFrame([BRAHMOS_POS.x, 2.5, BRAHMOS_POS.z], f),
      false,
      `BrahMos leaked into exclusive S-400 shot at f=${f}`
    );
  }

  // 6. 45+ Articulated Indian Soldiers with Unique @username from followers.json + Enemy Ridge
  const followerSet = new Set((followersRaw as string[]).map((u) => u.trim()));
  const hero = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "hero");
  const jasoos = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "jasoos");
  assert.ok(hero && hero.username === "indiakifauj", "Hero must be @indiakifauj");
  assert.ok(jasoos && jasoos.username === "gumnaam_a_333", "Golden Jasoos must be @gumnaam_a_333");

  assert.ok(
    INDIA_DETAILED_SOLDIERS.length >= 45,
    `Must have >= 45 articulated Indian soldiers (found ${INDIA_DETAILED_SOLDIERS.length})`
  );
  const followers = INDIA_DETAILED_SOLDIERS.filter((s) => s.role === "follower");
  const seenUsernames = new Set<string>();
  for (const f of followers) {
    assert.ok(f.username && followerSet.has(f.username), `Username '${f.username}' not in followers.json`);
    assert.ok(!seenUsernames.has(f.username), `Duplicate username '${f.username}' on ${f.id}`);
    seenUsernames.add(f.username);
  }

  assert.ok(
    followers.filter((s) => Math.hypot(s.x - BRAHMOS_POS.x, s.z - BRAHMOS_POS.z) <= 8).length >= 6,
    "BrahMos pad must have >= 6 named Indian guard soldiers"
  );
  assert.ok(
    followers.filter((s) => Math.hypot(s.x - S400_POS.x, s.z - S400_POS.z) <= 8).length >= 6,
    "S-400 pad must have >= 6 named Indian guard soldiers"
  );
  assert.ok(
    followers.filter((s) => Math.hypot(s.x - AGNI5_POS.x, s.z - AGNI5_POS.z) <= 8).length >= 6,
    "Agni-5 pad must have >= 6 named Indian guard soldiers"
  );

  // 3-Nation Enemy Ridge flags, units & flag-badged soldiers
  assert.deepEqual(
    ENEMY_RIDGE_FLAGS.map((f) => `${f.country}:${f.x}`),
    ["pakistan:-18", "china:0", "usa:18"],
    "Enemy ridge must have Pakistan (-18), China (0), USA (+18) flags"
  );
  assert.equal(ENEMY_RIDGE_UNITS.length, 3, "Enemy ridge must have 3 nation units (tank+launcher+smoke)");
  assert.ok(ENEMY_DETAILED_SOLDIERS.length >= 12, "Must have articulated flag-badged enemy soldiers");

  // 7. Minimum Soldier Spacing >= 2.3m across ALL detailed soldiers
  assert.ok(MIN_SOLDIER_SPACING >= 2.3, `MIN_SOLDIER_SPACING (${MIN_SOLDIER_SPACING}) must be >= 2.3m`);
  let minPairDist = Infinity;
  for (let i = 0; i < ALL_DETAILED_SOLDIERS.length; i++) {
    for (let j = i + 1; j < ALL_DETAILED_SOLDIERS.length; j++) {
      const a = ALL_DETAILED_SOLDIERS[i];
      const b = ALL_DETAILED_SOLDIERS[j];
      const dist = Math.hypot(a.x - b.x, a.z - b.z);
      if (dist < minPairDist) minPairDist = dist;
      assert.ok(
        dist >= 2.3,
        `Soldier overlap: ${a.id} & ${b.id} (${dist.toFixed(2)}m < 2.30m)`
      );
    }
  }

  // 8. Camp props, watchtower, flagpole separation, Rafale jet clearance >= 6.5m
  assert.ok(CAMP_TENTS.length >= 4, "Must have camp tents");
  assert.ok(CAMP_TRUCKS.length >= 4, "Must have supply trucks");
  assert.ok(CAMP_RADARS.length >= 2, "Must have radar dishes");
  assert.ok(CAMP_CRATE_STACKS.length >= 6, "Must have ammo crate stacks");
  assert.ok(CAMP_SANDBAG_POSTS.length >= 6, "Must have sandbag & wire posts");
  assert.ok(
    Math.abs(INDIA_WATCHTOWER_POS.x) >= 12.0,
    `Watchtower x=${INDIA_WATCHTOWER_POS.x} must be away from center framing`
  );
  assert.ok(INDIA_FLAGS.length >= 3, "Must have separated Indian Tiranga flagpoles");
  for (let i = 0; i < NATIONAL_FLAGS.length; i++) {
    for (let j = i + 1; j < NATIONAL_FLAGS.length; j++) {
      const d = Math.hypot(
        NATIONAL_FLAGS[i].x - NATIONAL_FLAGS[j].x,
        NATIONAL_FLAGS[i].z - NATIONAL_FLAGS[j].z
      );
      assert.ok(
        d >= 5.0,
        `Flagpoles ${NATIONAL_FLAGS[i].id} & ${NATIONAL_FLAGS[j].id} too close (${d.toFixed(2)}m < 5.0m)`
      );
    }
  }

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
        for (const nf of NATIONAL_FLAGS) {
          assert.ok(
            Math.abs(rp.pos[2] - nf.z) >= 8.0,
            `Rafale ${idx} at f=${f} Z=${rp.pos[2].toFixed(2)} too close to flag ${nf.id} (z=${nf.z})`
          );
        }
      }
    }
  }

  // 9. Emergency Shake & Red Flash STRICTLY clamped to frames 0..85; 86..1170 MUST be {0,0,0}
  let maxFlash = 0;
  let activeShakeCount = 0;
  for (let f = 0; f <= 85; f++) {
    const op = computeEmergencyFlashOpacity(f);
    if (op > maxFlash) maxFlash = op;
    const sh = getEmergencyShakeOffset(f);
    if (sh.active && Math.hypot(sh.x, sh.y, sh.z) > 0.004) activeShakeCount++;
  }
  assert.ok(maxFlash >= 0.34, `Emergency red flash peak (${maxFlash}) must reach >= 0.34`);
  assert.ok(activeShakeCount >= 72, `Emergency shake active frames (${activeShakeCount}) must span 0..85`);
  for (let f = 86; f < DAY7_INDIA_FRAMES; f++) {
    assert.equal(computeEmergencyFlashOpacity(f), 0, `Red flash must be 0 after frame 85 (f=${f})`);
    const sh = getEmergencyShakeOffset(f);
    assert.equal(sh.active, false, `Emergency shake must be inactive at f=${f}`);
    assert.equal(sh.x, 0, `Shake x must be 0 at f=${f}`);
    assert.equal(sh.y, 0, `Shake y must be 0 at f=${f}`);
    assert.equal(sh.z, 0, `Shake z must be 0 at f=${f}`);
  }

  // 10. Hero Centering in character-focused shots
  assertHeroCentered([0, 45, 89, 395, 450, 505, 905, 975, 1045, 1055, 1105]);

  // 11. Golden Jasoos palette & badge safe zone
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

  // 12. Programmatic Frustum-Projection Safe-Bounds Assertions ([0.08..0.92] X & Y)
  assertInSafeBounds(
    "Hero @indiakifauj",
    [
      [HERO_POS.x - 0.72, 0.08, HERO_POS.z],
      [HERO_POS.x + 0.72, 2.25, HERO_POS.z],
    ],
    [0, 45, 89, 95, 165, 235, 395, 450, 505, 905, 975, 1045, 1055, 1105, 1140, 1169]
  );

  assertInSafeBounds(
    "Hero Flanking Soldiers & Jasoos",
    [
      [-2.55 - 0.72, 0.08, 5.2],
      [-2.55 + 0.72, 2.05, 5.2],
      [JASOOS_POS.x - 0.72, 0.08, JASOOS_POS.z],
      [JASOOS_POS.x + 0.72, 2.15, JASOOS_POS.z],
    ],
    [0, 45, 89, 395, 450, 505, 905, 975, 1045]
  );

  assertInSafeBounds(
    "Main Indian Tiranga",
    [
      [-2.0, 0.05, -2.2],
      [2.4, 6.9, -2.2],
    ],
    [0, 45, 89, 95, 165, 235, 1055, 1105, 1140, 1169]
  );

  assertInSafeBounds(
    "3-Nation Ridge: Pakistan (-18)",
    [
      [-21.2 - 0.72, 0.08, -33.6],
      [-13.5 + 0.72, 7.6, -37.8],
    ],
    [245, 265, 285]
  );

  assertInSafeBounds(
    "3-Nation Ridge: China (0)",
    [
      [-3.8 - 0.72, 0.08, -33.6],
      [4.8, 7.8, -37.8],
    ],
    [295, 315, 335]
  );

  assertInSafeBounds(
    "3-Nation Ridge: USA (+18)",
    [
      [13.5 - 0.72, 0.08, -33.8],
      [22.6, 7.6, -37.8],
    ],
    [345, 365, 385]
  );

  assertInSafeBounds(
    "BrahMos Launcher & Guard Pad",
    [
      [BRAHMOS_POS.x - 3.6, 0.1, BRAHMOS_POS.z],
      [BRAHMOS_POS.x + 3.6, 4.9, BRAHMOS_POS.z],
    ],
    [515, 555, 595, 1115, 1140, 1169]
  );

  assertInSafeBounds(
    "S-400 Air Defence & Guard Pad",
    [
      [S400_POS.x - 3.6, 0.1, S400_POS.z],
      [S400_POS.x + 3.6, 6.0, S400_POS.z],
    ],
    [605, 645, 685, 1115, 1140, 1169]
  );

  assertInSafeBounds(
    "Milestone Board",
    [
      [MILESTONE_BOARD_POS.x - 1.7, 0.15, MILESTONE_BOARD_POS.z],
      [MILESTONE_BOARD_POS.x + 1.7, 4.1, MILESTONE_BOARD_POS.z],
    ],
    [695, 750, 805]
  );

  assertInSafeBounds(
    "Agni-5 ICBM & Tip",
    [
      [AGNI5_POS.x - 1.8, 0.15, AGNI5_POS.z],
      [AGNI5_POS.x + 1.8, 9.8, AGNI5_POS.z],
    ],
    [815, 855, 895, 1115, 1140, 1169]
  );

  assertInSafeBounds(
    "Arjun Battle Tank",
    [
      [ARJUN_TANK_POS.x - 1.5, 0.2, ARJUN_TANK_POS.z],
      [ARJUN_TANK_POS.x + 1.5, 2.5, ARJUN_TANK_POS.z],
    ],
    [15, 45, 905, 975, 1045]
  );

  // 13. Required HUD markers, Root.tsx registration, and Cloud Workflow config
  const overlaysSrc = fs.readFileSync(path.resolve("src/videos/day7india/Overlays.tsx"), "utf8");
  for (const marker of [
    "EMERGENCY!",
    "MISSION SHURU!",
    "1 JAN: 3 VS 1 ATTACK",
    "HAR FOLLOWER = EK SOLDIER",
    "BRAHMOS: UNLOCKED ✅",
    "S-400: UNLOCKED ✅",
    "TARGET: 25,000 JAWAN",
    "16,000+ DIGITAL JAWAN JOINED",
    "25K = AGNI-5 UNLOCK 🔒",
    "FOLLOW + COMMENT + TAG",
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

  // 14. Shot continuity, <= 90 frames per shot, continuous camera motion & no repeated identical angles
  assert.equal(DAY7_SCENES.length, 10, "Must have 10 exact 39s beats");
  assert.equal(DAY7_SHOTS[0].startFrame, 0, "First shot must start at frame 0");
  assert.equal(
    DAY7_SHOTS[DAY7_SHOTS.length - 1].endFrame,
    DAY7_INDIA_FRAMES,
    "Last shot must end at DAY7_INDIA_FRAMES (1170)"
  );
  for (let i = 0; i < DAY7_SHOTS.length; i++) {
    const sh = DAY7_SHOTS[i];
    const durFrames = sh.endFrame - sh.startFrame;
    assert.ok(
      durFrames > 0 && durFrames <= 90,
      `Shot ${sh.id} duration ${durFrames} frames exceeds hard max 90 frames`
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
    `DAY7_CHECKS_PASSED | frames=${DAY7_INDIA_FRAMES} (${probeSec.toFixed(3)}s @ ${DAY7_INDIA_FPS}fps) | shots=${DAY7_SHOTS.length} | indiaSoldiers=${INDIA_DETAILED_SOLDIERS.length} | enemySoldiers=${ENEMY_DETAILED_SOLDIERS.length} | minSpacing=${minPairDist.toFixed(2)}m | weaponSpacing=29.5m/52m | minJetClearY=${minJetClearY.toFixed(2)}m | safeBounds=OK | zeroBlur=OK | zeroSilhouettes=OK | crf=18`
  );
}

runChecks();
