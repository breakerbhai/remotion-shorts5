// Verification suite for Day 5 ("INDIA KI FAUJ - DAY 5")
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";
import {
  DAY5_INDIA_WIDTH,
  DAY5_INDIA_HEIGHT,
  DAY5_INDIA_FPS,
  DAY5_INDIA_FRAMES,
  DAY5_SCENES,
  DAY5_SHOTS,
  day5Camera,
} from "./timeline";
import {
  MIN_SOLDIER_SPACING,
  HERO_POS,
  JASOOS_POS,
  TOP_DONOR_BOARD_POS,
  TOP_DONOR_LIST,
  getBorderLineZ,
  ALL_DETAILED_SOLDIERS,
  INDIA_DETAILED_SOLDIERS,
} from "./crowdLayout";
import { DAY5_AUDIO_DURATION_SEC, DAY5_EXACT_FRAMES, DAY5_VO_RMS } from "./voRms";
import { GOLDEN_JASOOS_PALETTE } from "./fx";
import { computeJasoosBadgeLayout } from "./Overlays";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function projectAt(
  worldPos: [number, number, number],
  frame: number
): { x: number; y: number; z: number } {
  const c = day5Camera(frame);
  const cam = new THREE.PerspectiveCamera(
    c.fov,
    DAY5_INDIA_WIDTH / DAY5_INDIA_HEIGHT,
    0.1,
    300
  );
  cam.position.set(...c.position);
  cam.lookAt(...c.lookAt);
  cam.updateMatrixWorld();
  const v = new THREE.Vector3(...worldPos).project(cam);
  return {
    x: (v.x * 0.5 + 0.5) * DAY5_INDIA_WIDTH,
    y: (-v.y * 0.5 + 0.5) * DAY5_INDIA_HEIGHT,
    z: v.z,
  };
}

function runChecks(): void {
  // 1. Resolution, FPS & Exact Audio Duration Sync
  assert.equal(DAY5_INDIA_WIDTH, 1080, "Width must be 1080");
  assert.equal(DAY5_INDIA_HEIGHT, 1920, "Height must be 1920");
  assert.equal(DAY5_INDIA_FPS, 30, "FPS must be 30");

  const mp3Path = path.resolve("public/audio/day5_india_ki_fauj.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/audio/day5_india_ki_fauj.mp3");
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
  const expectedFrames = Math.ceil(probeSec * DAY5_INDIA_FPS);
  assert.ok(
    Math.abs(DAY5_AUDIO_DURATION_SEC - probeSec) < 0.05,
    `DAY5_AUDIO_DURATION_SEC (${DAY5_AUDIO_DURATION_SEC}) must match audio (${probeSec})`
  );
  assert.equal(DAY5_EXACT_FRAMES, expectedFrames, "DAY5_EXACT_FRAMES must match audio frames");
  assert.equal(DAY5_INDIA_FRAMES, expectedFrames, "DAY5_INDIA_FRAMES must sync to exact audio");
  assert.equal(DAY5_VO_RMS.length, DAY5_INDIA_FRAMES, "VO RMS array length must match frame count");

  // 2. Zero Blur Rule in Overlays.tsx and Day5IndiaKiFauj.tsx
  for (const rel of [
    "src/videos/day5india/Overlays.tsx",
    "src/videos/day5india/Day5IndiaKiFauj.tsx",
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

  // 3. Hero @indiakifauj strictly in front (heroZ > maxFollowerZ + 4.0)
  const hero = INDIA_DETAILED_SOLDIERS.find((s) => s.role === "hero");
  assert.ok(hero, "Must have Hero @indiakifauj");
  const followers = INDIA_DETAILED_SOLDIERS.filter((s) => s.role === "follower");
  assert.ok(followers.length >= 20, "Must have >= 20 India followers");
  const maxFollowerZ = Math.max(...followers.map((f) => f.z));
  assert.ok(
    hero.z > maxFollowerZ + 4.0,
    `Hero (z=${hero.z}) must be strictly in front (maxFollowerZ=${maxFollowerZ} + 4.0)`
  );

  // 4. Zero character overlap (>= 2.15m spacing across all detailed soldiers)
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

  // 5. Camera strictly clears border fence posts across ALL frames
  for (let f = 0; f < DAY5_INDIA_FRAMES; f += 2) {
    const c = day5Camera(f);
    const fenceZ = getBorderLineZ(c.position[0]);
    assert.ok(
      c.position[2] > fenceZ + 4.0,
      `Camera at f=${f} (z=${c.position[2].toFixed(2)}) too close to border fence (fenceZ=${fenceZ.toFixed(2)})`
    );
  }

  // 6. Golden Jasoos (@gumnaam_a_333) Special Styling & Safe Zone Checks
  assert.notEqual(GOLDEN_JASOOS_PALETTE.stealthUniform, "#5D6B44", "Golden Jasoos must not wear normal green uniform");
  assert.equal(GOLDEN_JASOOS_PALETTE.goldBright, "#FFD700", "Golden Jasoos nameplate/trim must use #FFD700 gold");
  const fxSrc = fs.readFileSync(path.resolve("src/videos/day5india/fx.ts"), "utf8");
  assert.ok(fxSrc.includes("GOLDEN_JASOOS_PALETTE.goldBright"), "Must render @gumnaam_a_333 in #FFD700 gold");
  assert.ok(fxSrc.includes("TOP SECRET"), "Golden Jasoos must hold glowing TOP SECRET file");

  // Badge stays strictly inside 1080x1920 safe zone when visible & hidden during Scene 3 QR / Scene 4 Donor Board
  for (let f = 0; f < DAY5_INDIA_FRAMES; f += 5) {
    const b = computeJasoosBadgeLayout(f);
    if (b.show) {
      assert.ok(
        b.x >= 200 && b.x <= 880 && b.y >= 220 && b.y <= 1520,
        `GOLDEN JASOOS overhead badge out of safe zone at f=${f}: (${b.x.toFixed(0)}, ${b.y.toFixed(0)})`
      );
    }
  }
  assert.equal(computeJasoosBadgeLayout(550).show, false, "GOLDEN JASOOS badge must hide during Scene 3 QR card");
  assert.equal(computeJasoosBadgeLayout(850).show, false, "GOLDEN JASOOS badge must hide during Scene 4 Donor Board");

  // 7. Foreground Hero & Jasoos + Full Nameplates strictly inside 1080x1920 safe zones
  for (const f of [0, 35, 70]) {
    const hHead = projectAt([HERO_POS.x, 2.35, HERO_POS.z], f);
    const hFeet = projectAt([HERO_POS.x, 0.05, HERO_POS.z], f);
    assert.ok(
      hHead.x >= 120 && hHead.x <= 960 && hHead.y >= 160 && hFeet.y <= 1760,
      `Hero & nameplate outside safe zone in Shot 1A at f=${f}: (${hHead.x.toFixed(0)}, ${hHead.y.toFixed(0)}..${hFeet.y.toFixed(0)})`
    );
  }

  for (const f of [85, 115, 150]) {
    const jHead = projectAt([JASOOS_POS.x, 2.35, JASOOS_POS.z], f);
    const jFeet = projectAt([JASOOS_POS.x, 0.05, JASOOS_POS.z], f);
    assert.ok(
      jHead.x >= 120 && jHead.x <= 960 && jHead.y >= 160 && jFeet.y <= 1760,
      `Golden Jasoos & nameplate outside safe zone in Shot 1B at f=${f}: (${jHead.x.toFixed(0)}, ${jHead.y.toFixed(0)}..${jFeet.y.toFixed(0)})`
    );
  }

  for (const f of [970, 1020, 1055, 1085]) {
    const hHead = projectAt([HERO_POS.x, 2.35, HERO_POS.z], f);
    const hFeet = projectAt([HERO_POS.x, 0.05, HERO_POS.z], f);
    assert.ok(
      hHead.x >= 150 && hHead.x <= 930 && hHead.y >= 180 && hFeet.y <= 1760,
      `Hero outside safe zone in Scene 5 at f=${f}: (${hHead.x.toFixed(0)}, ${hHead.y.toFixed(0)}..${hFeet.y.toFixed(0)})`
    );
  }

  // 8. Scene 4 Tallest Border Top Donor Board framing check
  assert.equal(TOP_DONOR_LIST.length, 5, "Top Donor Board must have 5 ranked donor slots (#1 + #2-#5)");
  for (const f of [815, 855, 895]) {
    const bTop = projectAt([TOP_DONOR_BOARD_POS.x, 14.5, TOP_DONOR_BOARD_POS.z], f);
    const bBot = projectAt([TOP_DONOR_BOARD_POS.x, 4.6, TOP_DONOR_BOARD_POS.z], f);
    const bLeft = projectAt([TOP_DONOR_BOARD_POS.x - 2.74, 9.0, TOP_DONOR_BOARD_POS.z + 0.94], f);
    const bRight = projectAt([TOP_DONOR_BOARD_POS.x + 2.74, 9.0, TOP_DONOR_BOARD_POS.z - 0.94], f);
    assert.ok(
      bTop.y >= 140 && bBot.y <= 1740 && bLeft.x >= 60 && bRight.x <= 1020,
      `Top Donor Board clipped in Scene 4 at f=${f}: x=${bLeft.x.toFixed(0)}..${bRight.x.toFixed(0)}, y=${bTop.y.toFixed(0)}..${bBot.y.toFixed(0)}`
    );
  }

  // 9. QR Support image + fallback wiring
  assert.ok(fs.existsSync(path.resolve("public/qr_support.png")), "Missing public/qr_support.png");
  const overlaysSrc = fs.readFileSync(path.resolve("src/videos/day5india/Overlays.tsx"), "utf8");
  assert.ok(overlaysSrc.includes("qr_support.png"), "Overlays must wire qr_support.png");
  assert.ok(overlaysSrc.includes("FallbackQrSvg"), "Overlays must include clean QR fallback frame");
  assert.ok(overlaysSrc.includes("100 LOG × ₹100 SUPPORT"), "Scene 3 missing 100 LOG x 100 SUPPORT");
  assert.ok(
    overlaysSrc.includes("18+ ONLY • 18 SE KAM UMRA WALE DONATE NA KAREIN"),
    "Scene 3 missing 18+ warning"
  );
  assert.ok(
    overlaysSrc.includes("GITHUB SUSPENDED • WEBSITE BAND • LAPTOP UPGRADE NEEDED"),
    "Scene 2 missing Creator Update text"
  );

  // 10. Scene & Shot continuity + HARD RULE: every shot <= 90 frames (3.0s) & continuous camera motion
  assert.equal(DAY5_SCENES.length, 5, "Must have 5 exact scenes");
  assert.equal(DAY5_SHOTS.length, 14, "Must have 14 fast-cut dynamic shots");
  assert.equal(DAY5_SHOTS[0].startFrame, 0, "First shot must start at frame 0");
  assert.equal(
    DAY5_SHOTS[DAY5_SHOTS.length - 1].endFrame,
    DAY5_INDIA_FRAMES,
    "Last shot must end at DAY5_INDIA_FRAMES"
  );
  for (let i = 0; i < DAY5_SHOTS.length; i++) {
    const sh = DAY5_SHOTS[i];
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
    const cStart = day5Camera(sh.startFrame);
    const cMid = day5Camera(Math.floor((sh.startFrame + sh.endFrame) / 2));
    const cEnd = day5Camera(sh.endFrame - 1);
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
        DAY5_SHOTS[i - 1].endFrame,
        `Shot gap/overlap between ${DAY5_SHOTS[i - 1].id} and ${sh.id}`
      );
    }
  }

  console.log(
    `DAY5_CHECKS_PASSED | frames=${DAY5_INDIA_FRAMES} (${probeSec.toFixed(3)}s @ ${DAY5_INDIA_FPS}fps) | shots=${DAY5_SHOTS.length} | minSpacing=${minPairDist.toFixed(2)}m (${minPair}) | heroZ=${hero.z} > maxFollowerZ=${maxFollowerZ} | fenceClear=OK | goldenJasoos=OK | donorBoard=OK | zeroBlur=OK`
  );
}

runChecks();
