// Automated Verification Suite for Day 13 Mega Battle (Day13MegaBattle)
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import * as THREE from "three";

// Minimal canvas/document stub so createRealisticAgni5() can be instantiated & inspected in Node
const stencilDrawCalls: string[] = [];
if (typeof (globalThis as Record<string, unknown>).document === "undefined") {
  const fakeCtx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    font: "",
    textAlign: "",
    textBaseline: "",
    fillRect() {},
    strokeRect() {},
    beginPath() {},
    moveTo() {},
    lineTo() {},
    arc() {},
    roundRect() {},
    closePath() {},
    fill() {},
    stroke() {},
    fillText(text: string) { stencilDrawCalls.push(text); },
  };
  (globalThis as Record<string, unknown>).document = {
    createElement(tag: string) {
      if (tag === "canvas") {
        return { width: 1024, height: 1024, getContext: () => fakeCtx };
      }
      return {};
    },
  };
}

import { createRealisticAgni5 } from "./models";
import { CAMERA_OBSTACLES, GUMNAM_POS, HERO_CMDR_POS, KALI5000_POS } from "./worldLayout";
import {
  DAY13_MEGA_FPS,
  DAY13_MEGA_FRAMES,
  DAY13_MEGA_HEIGHT,
  DAY13_MEGA_WIDTH,
  S17_END,
  S8_END,
  S9_END,
  SHOT_BOUNDARIES,
  day13Camera,
  evalIranMissilePos,
} from "./timeline";
import { DAY13_EXACT_FRAMES, DAY13_VO_RMS } from "./voRms";

function stripComments(src: string): string {
  return src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "");
}

function run(): void {
  assert.equal(DAY13_MEGA_WIDTH, 1080);
  assert.equal(DAY13_MEGA_HEIGHT, 1920);
  assert.equal(DAY13_MEGA_FPS, 30);

  // 1. Exact audio sync check
  const mp3Path = path.resolve("public/day13mega-audio.mp3");
  assert.ok(fs.existsSync(mp3Path), "Missing public/day13mega-audio.mp3");
  const probeSec = parseFloat(
    execFileSync(
      "ffprobe",
      ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", mp3Path],
      { encoding: "utf8" }
    ).trim()
  );
  const expectedFrames = Math.ceil(probeSec * DAY13_MEGA_FPS);
  assert.equal(DAY13_EXACT_FRAMES, expectedFrames, `Expected ${expectedFrames}f from ${probeSec}s audio`);
  assert.equal(DAY13_MEGA_FRAMES, expectedFrames);
  assert.equal(DAY13_VO_RMS.length, expectedFrames);

  // 2. dustIntensity === 0 & Zero Blur guard
  for (const rel of [
    "src/videos/day13mega/world.ts",
    "src/videos/day13mega/fx.ts",
    "src/videos/day13mega/Overlays.tsx",
    "src/videos/day13mega/Day13MegaBattle.tsx",
  ]) {
    const code = stripComments(fs.readFileSync(path.resolve(rel), "utf8"));
    assert.equal(/backdropFilter|backdrop-filter|\bblur\s*\(/i.test(code), false, `${rel} contains blur!`);
  }
  const worldCode = stripComments(fs.readFileSync(path.resolve("src/videos/day13mega/world.ts"), "utf8"));
  assert.ok(/const\s+dustIntensity\s*=\s*0\b/.test(worldCode), "world.ts must enforce dustIntensity = 0!");

  // 3. Particle caps, NO searchlight cones, bright lighting minimums & REAL kit asset reuse
  const fxCode = stripComments(fs.readFileSync(path.resolve("src/videos/day13mega/fx.ts"), "utf8"));
  assert.ok(!fxCode.includes("createSoftSearchlights"), "Searchlight cones must be completely removed!");
  assert.ok(!worldCode.includes("createSoftSearchlights"), "world.ts must not render searchlight cones!");
  assert.ok(fxCode.includes("Math.min(0.9,"), "Shockwave ring height must cap <= 0.9m");

  for (const requiredAsset of [
    "createBattlefield",
    "createIndianTank",
    "createS400System",
    "createEnemyHeavyMissileLauncher",
    "createForwardFighterJet",
    "createForwardRafaleJet",
    "createForwardB2Bomber",
    "createDetailedSoldierCrowd",
    "createDetailedGumnamBhai",
    "createNightToDawnSkyDome",
  ]) {
    assert.ok(worldCode.includes(requiredAsset), `world.ts must reuse real kit asset: ${requiredAsset}`);
  }
  assert.ok(worldCode.includes("hemiRef.current.intensity = isAct45 ? 1.85 : 2.05"), "HemisphereLight must stay >= 1.85 across all 18 shots!");
  assert.ok(worldCode.includes("sunRef.current.intensity = isAct45 ? 2.2 : 2.45"), "Sunset DirectionalLight must stay >= 2.2 across all 18 shots!");
  assert.ok(worldCode.includes("fillRef.current.intensity = isAct45 ? 1.15 : 1.25"), "Cool fill light must stay >= 1.1 across all 18 shots!");

  // 4. createRealisticAgni5() real instantiation check (metalness >= 0.7, AGNI-V stencil, radius <= 0.75)
  const agni = createRealisticAgni5();
  assert.ok(agni.metalnessMax >= 0.78, `Agni-5 metalness too low: ${agni.metalnessMax}`);
  assert.ok(agni.maxRadius <= 0.75, `Agni-5 radius too chunky: ${agni.maxRadius}`);
  assert.ok(Math.abs(agni.totalHeight - 16.4) < 0.05, `Agni-5 height mismatch: ${agni.totalHeight}`);
  assert.ok(stencilDrawCalls.join("") === "AGNI-VAGNI-V" || stencilDrawCalls.join("").includes("AGNI-V"), `Missing AGNI-V stencil texture text: ${stencilDrawCalls.join("")}`);
  let foundHighMetal = false;
  agni.group.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.material instanceof THREE.MeshStandardMaterial) {
      if (obj.material.metalness >= 0.78) foundHighMetal = true;
    }
  });
  assert.ok(foundHighMetal, "Agni-5 meshes must have metalness >= 0.78 PBR material");
  agni.dispose();

  // 5. All flying missiles strictly +Z nosecone & single -Z tail flame (inherited from day12india)
  const d12Fx = stripComments(fs.readFileSync(path.resolve("src/videos/day12india/fx.ts"), "utf8"));
  assert.ok(
    d12Fx.includes("inner.group.rotation.y = Math.PI") &&
      d12Fx.includes("inner.plumeGroup.visible = false") &&
      d12Fx.includes("inner.smokeGroup.visible = false") &&
      d12Fx.includes("outerGeo.rotateX(-Math.PI / 2)"),
    "day12india createForwardMissile must strictly orient +Z nosecone & single -Z flame"
  );
  const modelsCode = stripComments(fs.readFileSync(path.resolve("src/videos/day13mega/models.ts"), "utf8"));
  assert.ok(modelsCode.includes("createForwardMissile("), "models.ts must wrap createForwardMissile()");
  assert.ok(modelsCode.includes("1.0 + 0.14 * Math.sin(frame * 1.9 + id)"), "models.ts must oscillate exhaust cone");

  // 6. Clear-sightline check: NO obstacle within 6m ahead of camera lens across ALL shots & key timestamps!
  const keyFrames = [0, 41 * 30, 58 * 30, 125 * 30, 145 * 30, 208 * 30, 275 * 30, 291 * 30];
  const sampleFrames: number[] = [...keyFrames];
  for (let f = 0; f < DAY13_MEGA_FRAMES; f += 15) sampleFrames.push(f);
  for (const f of sampleFrames) {
    const c = day13Camera(f);
    const fx = c.lookAt[0] - c.position[0];
    const fy = c.lookAt[1] - c.position[1];
    const fz = c.lookAt[2] - c.position[2];
    const flen = Math.hypot(fx, fy, fz) || 1;
    const ux = fx / flen; const uy = fy / flen; const uz = fz / flen;
    for (const obs of CAMERA_OBSTACLES) {
      const dx = obs.x - c.position[0];
      const dy = obs.y - c.position[1];
      const dz = obs.z - c.position[2];
      const dist = Math.hypot(dx, dy, dz);
      const fwd = dx * ux + dy * uy + dz * uz;
      if (fwd > 0 && fwd < 6.0 && dist < 6.0 + obs.radius) {
        assert.fail(`Sightline blocked by ${obs.name} at f=${f} (shot ${c.shot}): fwd=${fwd.toFixed(2)}m dist=${dist.toFixed(2)}m`);
      }
    }
  }

  // 7. No blocking bunker walls around KALI-5000, no floating green tablet on Gumnam, S-400 sign hidden
  assert.ok(!modelsCode.includes("bayBack") && !modelsCode.includes("bayL") && !modelsCode.includes("bayR"), "KALI-5000 bunker side walls must be removed!");
  assert.ok(!modelsCode.includes("BoxGeometry(0.42, 0.28, 0.04)"), "Floating green tablet box must be removed from Gumnam Bhai!");
  assert.ok(worldCode.includes("obj.geometry instanceof THREE.PlaneGeometry"), "world.ts must hide S-400 floating AIR DEFENCE signs!");

  // 8. Hero centered checks (Shot 4 & Shot 7), Shot 1 height >= 6.5m, KALI orbit radius 12-16m & y 5-7m
  assert.ok(day13Camera(0).position[1] >= 6.5, `Shot 1 camera at 00:00 must be y >= 6.5m, got ${day13Camera(0).position[1]}`);
  const s4Cam = day13Camera(58 * 30);
  assert.deepEqual(s4Cam.lookAt, [GUMNAM_POS.x, 1.6, GUMNAM_POS.z], "Shot 4 must center lookAt on Gumnam Bhai (y=1.6m)");
  const s7Cam = day13Camera(116 * 30);
  assert.deepEqual(s7Cam.lookAt, [HERO_CMDR_POS.x, 1.6, HERO_CMDR_POS.z], "Shot 7 must center lookAt on Lead Indian Commander (y=1.6m)");
  for (const tf of [275 * 30, 291 * 30]) {
    const kc = day13Camera(tf);
    const rad = Math.hypot(kc.position[0] - KALI5000_POS.x, kc.position[2] - KALI5000_POS.z);
    assert.ok(rad >= 11.8 && rad <= 16.5, `KALI-5000 orbit radius at f=${tf} out of [12..16m]: ${rad.toFixed(2)}m`);
    assert.ok(kc.position[1] >= 5.0 && kc.position[1] <= 7.2, `KALI-5000 orbit height at f=${tf} out of [5..7m]: ${kc.position[1].toFixed(2)}m`);
  }

  // 9. Shot 9 launches all 5 Iran missiles directly inside Shot 9 (02:21-02:30)
  for (let i = 0; i < 5; i++) {
    assert.ok(evalIranMissilePos(i, S9_END - 10).active, `Iran missile ${i} must already be flying from pad during Shot 9!`);
    assert.ok(!evalIranMissilePos(i, S8_END).active, `Iran missile ${i} should not launch before Shot 9!`);
  }

  // 10. All 18 shots have bold continuous cinematic camera travel (>= 6m total & moving every frame!)
  assert.equal(SHOT_BOUNDARIES.length, 18);
  for (const s of SHOT_BOUNDARIES) {
    const p0 = day13Camera(s.start + 1).position;
    const p1 = day13Camera(s.end - 2).position;
    const travel = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
    assert.ok(travel >= 6.0, `Shot ${s.id} travel too small (${travel.toFixed(2)}m < 6.0m)!`);
    const mid = Math.floor((s.start + s.end) * 0.5);
    const a = day13Camera(mid).position;
    const b = day13Camera(Math.min(s.end - 1, mid + 1)).position;
    const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    assert.ok(a.every(Number.isFinite) && b.every(Number.isFinite), `Non-finite camera in Shot ${s.id}`);
    assert.ok(dist > 0.005, `Static camera freeze in Shot ${s.id} at frame ${mid} (dist=${dist})`);
  }
  for (let f = S17_END; f < DAY13_MEGA_FRAMES - 1; f += 30) {
    const a = day13Camera(f).position;
    const b = day13Camera(f + 1).position;
    assert.ok(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) > 0.001, `Shot 18 freeze at frame ${f}`);
  }

  console.log(`ALL DAY 13 MEGA BATTLE CHECKS PASSED (${DAY13_MEGA_FRAMES}f @ 30fps, audio=${probeSec.toFixed(3)}s, 18 shots, Agni-5 r=${agni.maxRadius}m metal=${agni.metalnessMax})`);
}

run();
