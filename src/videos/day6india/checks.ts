// Verification suite for Day 6 ("INDIA KI FAUJ - DAY 6: 3 VS 1")
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import followersRaw from "../../data/followers.json";
import {
  DAY6_INDIA_FPS,
  DAY6_INDIA_FRAMES,
  DAY6_INDIA_HEIGHT,
  DAY6_INDIA_WIDTH,
  DAY6_SCENES,
  DAY6_SHOTS,
  day6Camera,
  getEmergencyShakeOffset,
  getUsaBomberPose,
  getUsaJetPose,
} from "./timeline";
import {
  ALL_DETAILED_SOLDIERS,
  AMERICA_TANKS,
  CAMP_CRATE_STACKS,
  CAMP_RADARS,
  CAMP_SANDBAG_POSTS,
  CAMP_TENTS,
  CAMP_TRUCKS,
  CHINA_MISSILES,
  EMPTY_FLANK_TARGET_MARKERS,
  ENEMY_FLAGS,
  HERO_POS,
  INDIA_DETAILED_SOLDIERS,
  JASOOS_POS,
  MAX_FLAGPOLE_TOP_Y,
  MIN_FLAG_Z,
  MIN_SOLDIER_SPACING,
  NATIONAL_FLAGS,
  getBorderLineZ,
} from "./crowdLayout";
import { DAY6_AUDIO_DURATION_SEC, DAY6_EXACT_FRAMES, DAY6_VO_RMS } from "./voRms";
import { GOLDEN_JASOOS_PALETTE } from "./fx";
import { computeEmergencyFlashOpacity, computeJasoosBadgeLayout } from "./Overlays";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectAt(
  worldPos: [number, number, number],
  frame: number
): { x: number; y: number; z: number } {
  const c = day6Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    c.fov,
    DAY6_INDIA_WIDTH / DAY6_INDIA_HEIGHT,
    0.1,
    300
  );
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...worldPos).project(cam);
  return {
    x: (v.x * 0.5 + 0.5) * DAY6_INDIA_WIDTH,
    y: (-v.y * 0.5 + 0.5) * DAY6_INDIA_HEIGHT,
    z: v.z,
  };
}

function runChecks(): void {
  // 1. Resolution, FPS & Exact 37.00s (1110 frames) Audio Sync
  assert.equal(DAY6_INDIA_WIDTH, 1080, "Width must be 1080");
  assert.equal(DAY6_INDIA_HEIGHT, 1920, "Height must be 1920");
  assert.equal(DAY6_INDIA_FPS, 30, "FPS must be 30");
  assert.equal(DAY6_EXACT_FRAMES, 1110, "DAY6_EXACT_FRAMES must be 1110");
  assert.equal(DAY6_INDIA_FRAMES, 1110, "DAY6_INDIA_FRAMES must be 1110 (37.00s)");
  assert.equal(DAY6_VO_RMS.length, 1110, "VO RMS array length must match 1110 frames");
  assert.equal(DAY6_AUDIO_DURATION_SEC, 37.0, "DAY6_AUDIO_DURATION_SEC must be 37.00s");

  const mp3Path = path.resolve("public/audio/day6_india_ki_fauj.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/audio/day6_india_ki_fauj.mp3");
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
    probeSec >= 36.9 && probeSec <= 37.2,
    `Audio file duration (${probeSec}s) must match 37.00s composition`
  );

  // 2. Zero Blur Rule in Overlays.tsx and Day6IndiaKiFauj.tsx
  for (const rel of [
    "src/videos/day6india/Overlays.tsx",
    "src/videos/day6india/Day6IndiaKiFauj.tsx",
  ]) {
    const raw = fs.readFileSync(path.resolve(rel), "utf8");
    const code = stripComments(raw);
    assert.equal(
      /backdropFilter|backdrop-filter/i.test(code),
      false,
      `${rel} must contain ZERO backdropFilter`
    );
    assert.equal(/\bblur\s*\(/i.test(code), false, `${rel} must contain ZERO blur() filters`);
  }

  // 3. ZERO dark silhouette cutouts / InstancedMesh crowd clones
  for (const rel of [
    "src/videos/day6india/fx.ts",
    "src/videos/day6india/world.ts",
    "src/videos/day6india/crowdLayout.ts",
  ]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(
      /InstancedMesh|createCrowdSilhouette/i.test(code),
      false,
      `${rel} must contain ZERO dark silhouette cutouts or InstancedMesh crowd clones`
    );
  }

  // 4. Real unique @username from followers.json on EVERY Indian Fauji
  const followerSet = new Set((followersRaw as string[]).map((u) => u.trim()));
  const hero = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "hero");
  const jasoos = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "jasoos");
  assert.ok(hero && hero.username === "indiakifauj", "Hero must be @indiakifauj");
  assert.ok(jasoos && jasoos.username === "gumnaam_a_333", "Golden Jasoos must be @gumnaam_a_333");

  const followers = INDIA_DETAILED_SOLDIERS.filter((s) => s.role === "follower");
  assert.ok(followers.length >= 22, "Must have >= 22 Indian follower soldiers");
  const seenUsernames = new Set<string>();
  for (const f of followers) {
    assert.ok(
      typeof f.username === "string" && f.username.trim().length > 0,
      `Indian soldier ${f.id} missing @username`
    );
    assert.ok(
      followerSet.has(f.username),
      `Indian soldier ${f.id} username '${f.username}' is not from src/data/followers.json`
    );
    assert.ok(
      !seenUsernames.has(f.username),
      `Duplicate follower username '${f.username}' on ${f.id}`
    );
    seenUsernames.add(f.username);
  }

  const maxFollowerZ = Math.max(...followers.map((f) => f.z));
  assert.ok(
    hero.z > maxFollowerZ + 4.0,
    `Hero (z=${hero.z}) must be strictly in front (maxFollowerZ=${maxFollowerZ} + 4.0)`
  );

  // 5. Indian Camp Tactical Props Populated
  assert.ok(CAMP_TENTS.length >= 4, "Must have camp tents");
  assert.ok(CAMP_TRUCKS.length >= 2, "Must have supply trucks");
  assert.ok(CAMP_RADARS.length >= 2, "Must have radar dishes");
  assert.ok(CAMP_CRATE_STACKS.length >= 4, "Must have ammo crate stacks");
  assert.ok(CAMP_SANDBAG_POSTS.length >= 4, "Must have sandbag & wire posts");

  // 6. All 3 Enemy Nations + Missiles + USA Tanks represented with crisp soldier rigs
  const factions = new Set(ALL_DETAILED_SOLDIERS.map((s) => s.faction));
  for (const f of ["india", "pakistan", "china", "usa"] as const) {
    assert.ok(factions.has(f), `Missing crisp soldier faction: ${f}`);
  }
  assert.ok(CHINA_MISSILES.length >= 3, "Must have China ballistic missiles");
  assert.ok(AMERICA_TANKS.length >= 3, "Must have America tanks");
  assert.deepEqual(
    ENEMY_FLAGS.map((f) => f.id).sort(),
    ["china", "pakistan", "usa"],
    "Must have China, Pakistan, USA flags"
  );

  // 7. Flagpole Horizontal Separation (>= 5.0m) & Fighter Jet Clearance (>= 6.0m above tops & >= 8.0m behind)
  assert.equal(NATIONAL_FLAGS.length, 4, "Must have 4 national flagpoles (India, China, Pakistan, USA)");
  for (let i = 0; i < NATIONAL_FLAGS.length; i++) {
    for (let j = i + 1; j < NATIONAL_FLAGS.length; j++) {
      const dx = Math.abs(NATIONAL_FLAGS[i].x - NATIONAL_FLAGS[j].x);
      assert.ok(
        dx >= 5.0,
        `Flagpoles ${NATIONAL_FLAGS[i].id} & ${NATIONAL_FLAGS[j].id} too close horizontally (${dx.toFixed(2)}m < 5.0m)`
      );
    }
  }

  let minJetClearanceY = Infinity;
  for (let f = 0; f < DAY6_INDIA_FRAMES; f++) {
    for (const idx of [0, 1]) {
      const jp = getUsaJetPose(f, idx);
      if (jp.visible) {
        const clearY = jp.pos[1] - MAX_FLAGPOLE_TOP_Y;
        if (clearY < minJetClearanceY) minJetClearanceY = clearY;
        assert.ok(
          clearY >= 6.0,
          `Fighter jet ${idx} at f=${f} clears flagpole tops by only ${clearY.toFixed(2)}m (< 6.0m)`
        );
        assert.ok(
          jp.pos[2] <= MIN_FLAG_Z - 8.0,
          `Fighter jet ${idx} at f=${f} Z=${jp.pos[2].toFixed(2)} too close to flags (MIN_FLAG_Z=${MIN_FLAG_Z})`
        );
      }
    }
    const bp = getUsaBomberPose(f);
    if (bp.visible) {
      const clearY = bp.pos[1] - MAX_FLAGPOLE_TOP_Y;
      assert.ok(clearY >= 6.0, `B-2 bomber at f=${f} below flagpole clearance (${clearY.toFixed(2)}m)`);
      assert.ok(bp.pos[2] <= MIN_FLAG_Z - 8.0, `B-2 bomber at f=${f} too close to flag Z`);
    }
  }

  // 8. Zero character overlap (>= 2.20m spacing across ALL detailed soldiers)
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

  // 9. Camera strictly clears border fence posts & concertina coil across ALL frames
  for (let f = 0; f < DAY6_INDIA_FRAMES; f++) {
    const c = day6Camera(f);
    const fenceZ = getBorderLineZ(c.position[0]);
    const clearSouth = c.position[2] > fenceZ + 2.5;
    const clearNorth = c.position[2] < fenceZ - 2.2;
    const clearAbove = c.position[1] >= 2.8;
    assert.ok(
      clearSouth || clearNorth || clearAbove,
      `Camera at f=${f} (x=${c.position[0].toFixed(2)}, y=${c.position[1].toFixed(2)}, z=${c.position[2].toFixed(2)}) too close to border fence (fenceZ=${fenceZ.toFixed(2)})`
    );
  }

  // 10. Emergency Shake & Red Flash active for frames 0..85
  let maxFlash = 0;
  let minMidFlash = 1;
  let activeShakeCount = 0;
  for (let f = 0; f < 85; f++) {
    const op = computeEmergencyFlashOpacity(f);
    if (op > maxFlash) maxFlash = op;
    if (f >= 4 && f <= 74 && op < minMidFlash) minMidFlash = op;
    const sh = getEmergencyShakeOffset(f);
    if (sh.active && Math.hypot(sh.x, sh.y) > 0.005) activeShakeCount++;
  }
  assert.ok(maxFlash >= 0.34, `Emergency red flash peak (${maxFlash}) must reach >= 0.34`);
  assert.ok(minMidFlash <= 0.12, `Emergency red flash trough (${minMidFlash}) must pulse low`);
  assert.equal(computeEmergencyFlashOpacity(85), 0, "Emergency flash must stop at frame 85");
  assert.ok(activeShakeCount >= 75, `Emergency shake active frames (${activeShakeCount}) must span 0..84`);
  assert.equal(getEmergencyShakeOffset(85).active, false, "Emergency shake must stop at frame 85");

  // 11. Golden Jasoos (@gumnaam_a_333) Special Styling & Safe Zone Checks
  assert.notEqual(GOLDEN_JASOOS_PALETTE.stealthUniform, "#5D6B44", "Golden Jasoos must wear stealth suit");
  assert.equal(GOLDEN_JASOOS_PALETTE.goldBright, "#FFD700", "Golden Jasoos must use #FFD700 gold");
  const fxSrc = fs.readFileSync(path.resolve("src/videos/day6india/fx.ts"), "utf8");
  assert.ok(fxSrc.includes("TOP SECRET"), "Golden Jasoos must hold TOP SECRET file");
  assert.ok(fxSrc.includes("1 JAN 2027"), "Golden Jasoos file must display 1 JAN 2027");

  for (let f = 0; f < DAY6_INDIA_FRAMES; f += 5) {
    const b = computeJasoosBadgeLayout(f);
    if (b.show) {
      assert.ok(
        b.x >= 200 && b.x <= 880 && b.y >= 220 && b.y <= 1520,
        `GOLDEN JASOOS badge out of safe zone at f=${f}: (${b.x.toFixed(0)}, ${b.y.toFixed(0)})`
      );
    }
  }

  // 12. Framing checks across key shots (including Scene 2B no-Pakistan & Scene 3B Hero + markers)
  for (const f of [0, 40, 80, 560, 610]) {
    const hHead = projectAt([HERO_POS.x, 2.35, HERO_POS.z], f);
    const hFeet = projectAt([HERO_POS.x, 0.05, HERO_POS.z], f);
    assert.ok(
      hHead.x >= 120 && hHead.x <= 960 && hHead.y >= 160 && hFeet.y <= 1760,
      `Hero outside safe zone at f=${f}: (${hHead.x.toFixed(0)}, ${hHead.y.toFixed(0)}..${hFeet.y.toFixed(0)})`
    );
  }

  for (const f of [90, 130, 170]) {
    const jHead = projectAt([JASOOS_POS.x, 2.35, JASOOS_POS.z], f);
    const jFeet = projectAt([JASOOS_POS.x, 0.05, JASOOS_POS.z], f);
    assert.ok(
      jHead.x >= 120 && jHead.x <= 960 && jHead.y >= 160 && jFeet.y <= 1760,
      `Golden Jasoos outside safe zone at f=${f}: (${jHead.x.toFixed(0)}, ${jHead.y.toFixed(0)}..${jFeet.y.toFixed(0)})`
    );
  }

  for (const f of [275, 315, 355]) {
    const pakCmdr = ALL_DETAILED_SOLDIERS.find((s) => s.role === "pak_commander")!;
    const pHead = projectAt([pakCmdr.x, 2.35, pakCmdr.z], f);
    const pFeet = projectAt([pakCmdr.x, 0.05, pakCmdr.z], f);
    assert.ok(
      pHead.x >= 160 && pHead.x <= 920 && pHead.y >= 160 && pFeet.y <= 1780,
      `Pakistan Commander outside safe zone at f=${f}: (${pHead.x.toFixed(0)}, ${pHead.y.toFixed(0)}..${pFeet.y.toFixed(0)})`
    );
  }

  // Scene 2B: NO Pakistan soldier inside China camera frame
  const pakSoldiers = ALL_DETAILED_SOLDIERS.filter((s) => s.faction === "pakistan");
  for (const f of [365, 405, 445]) {
    for (const ps of pakSoldiers) {
      const proj = projectAt([ps.x, 1.2, ps.z], f);
      const inFrame = proj.z > -1 && proj.z < 1 && proj.x >= -40 && proj.x <= 1120;
      assert.equal(
        inFrame,
        false,
        `Pakistan soldier ${ps.id} photobombs Scene 2B at f=${f} (x=${proj.x.toFixed(0)})`
      );
    }
  }

  // Scene 3B: Hero @indiakifauj + ALL SQUAD +10K / FAUJI +10K markers inside 1080x1920 safe X bounds
  for (const f of [635, 675, 715]) {
    const hHead = projectAt([HERO_POS.x, 2.35, HERO_POS.z], f);
    assert.ok(
      hHead.x >= 150 && hHead.x <= 930,
      `Scene 3B Hero outside safe X bounds at f=${f}: x=${hHead.x.toFixed(0)}`
    );
    for (const tm of EMPTY_FLANK_TARGET_MARKERS) {
      const mp = projectAt([tm.x, tm.y + 1.0, tm.z], f);
      assert.ok(
        mp.x >= 110 && mp.x <= 970,
        `Scene 3B target marker ${tm.id} (${tm.slotTag}) outside safe X at f=${f}: x=${mp.x.toFixed(0)}`
      );
    }
  }

  for (const f of [810, 840, 875]) {
    const hatch = projectAt([-7.14, 2.28, -1.04], f);
    assert.ok(
      hatch.x >= 180 && hatch.x <= 900 && hatch.y >= 240 && hatch.y <= 1550,
      `Tank Commander open hatch outside safe zone at f=${f}: (${hatch.x.toFixed(0)}, ${hatch.y.toFixed(0)})`
    );
  }

  for (const f of [965, 1000, 1030]) {
    const hHead = projectAt([HERO_POS.x, 2.35, HERO_POS.z], f);
    const jHead = projectAt([JASOOS_POS.x, 2.35, JASOOS_POS.z], f);
    assert.ok(
      hHead.x >= 100 && hHead.x <= 980 && jHead.x >= 100 && jHead.x <= 980,
      `Dual Tiranga push clipped at f=${f}: heroX=${hHead.x.toFixed(0)}, jasoosX=${jHead.x.toFixed(0)}`
    );
  }

  // 13. Required HUD markers & CRF=18 encoding check
  const overlaysSrc = fs.readFileSync(path.resolve("src/videos/day6india/Overlays.tsx"), "utf8");
  for (const marker of [
    "EMERGENCY! • 9 DAYS LEFT",
    "ATTACK: 1 JAN 2027",
    "3 VS 1: CHINA + PAK + USA",
    "NEEDED: 1,00,000 FAUJI (9 DAYS)",
    "NEXT: TANK COMMANDER",
    "SHARE + COMMENT",
    "JAI HIND!",
  ]) {
    assert.ok(overlaysSrc.includes(marker), `Overlays missing required HUD: ${marker}`);
  }
  const ymlSrc = fs.readFileSync(path.resolve(".github/workflows/render-video.yml"), "utf8");
  assert.ok(ymlSrc.includes("--crf=18"), "render-video.yml must encode with --crf=18");
  assert.ok(ymlSrc.includes("Day6IndiaKiFauj"), "render-video.yml must support Day6IndiaKiFauj");

  // 14. Scene & Shot continuity + HARD RULE: every shot <= 90 frames (3.0s) & continuous camera motion
  assert.equal(DAY6_SCENES.length, 5, "Must have 5 exact scenes");
  assert.equal(DAY6_SHOTS.length, 14, "Must have 14 fast-cut dynamic shots");
  assert.equal(DAY6_SHOTS[0].startFrame, 0, "First shot must start at frame 0");
  assert.equal(
    DAY6_SHOTS[DAY6_SHOTS.length - 1].endFrame,
    DAY6_INDIA_FRAMES,
    "Last shot must end at DAY6_INDIA_FRAMES"
  );
  for (let i = 0; i < DAY6_SHOTS.length; i++) {
    const sh = DAY6_SHOTS[i];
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
    const cStart = day6Camera(sh.startFrame);
    const cMid = day6Camera(Math.floor((sh.startFrame + sh.endFrame) / 2));
    const cEnd = day6Camera(sh.endFrame - 1);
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
        DAY6_SHOTS[i - 1].endFrame,
        `Shot gap/overlap between ${DAY6_SHOTS[i - 1].id} and ${sh.id}`
      );
    }
  }

  console.log(
    `DAY6_CHECKS_PASSED | frames=${DAY6_INDIA_FRAMES} (${probeSec.toFixed(3)}s @ ${DAY6_INDIA_FPS}fps) | shots=${DAY6_SHOTS.length} | soldiers=${ALL_DETAILED_SOLDIERS.length} | followers=${followers.length} | minSpacing=${minPairDist.toFixed(2)}m (${minPair}) | minJetClearY=${minJetClearanceY.toFixed(2)}m | heroZ=${hero.z} > maxFollowerZ=${maxFollowerZ} | fenceClear=OK | zeroBlur=OK | zeroSilhouettes=OK | crf=18`
  );
}

runChecks();
