// DAY 14 INDIA KI FAUJ — AUTOMATED VERIFICATION SUITE
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import {
  assertMasterAssetsIntegrity,
  CHARACTER_REGISTRY,
  ENV_REGISTRY,
  FACTION_SOLDIER_REGISTRY,
  PROP_REGISTRY,
  SKY_PRESETS,
  STYLE_LOCK,
} from "../../kit/gopal_border/MASTER_ASSETS";
import {
  CHUNK_LEN,
  CHUNKS,
  DAY14_CAPTIONS,
  DAY14_INDIA_FPS,
  DAY14_INDIA_FRAMES,
  HERO_POS,
  IMPACT_LEDGER,
  KALI_EMITTER_WORLD,
  KALI_HEAD_YAW,
  b2PositionAt,
  day14Camera,
} from "./timeline";
import { DAY14_VO_RMS } from "./voRms";

function projectNDC(camState: ReturnType<typeof day14Camera>, pt: [number, number, number]) {
  const cam = new THREE.PerspectiveCamera(camState.fov, 1080 / 1920, 0.1, 420);
  cam.position.set(...camState.pos);
  cam.lookAt(...camState.target);
  cam.updateMatrixWorld();
  cam.updateProjectionMatrix();
  const v = new THREE.Vector3(...pt).project(cam);
  return { x: v.x, y: v.y, z: v.z };
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`DAY14 CHECK FAILED: ${msg}`);
}

// 1. Exact 43.0s / 1290f / 10 contiguous chunks
assert(DAY14_INDIA_FPS === 30, `FPS must be 30, got ${DAY14_INDIA_FPS}`);
assert(DAY14_INDIA_FRAMES === 1290, `Frames must be 1290, got ${DAY14_INDIA_FRAMES}`);
assert(CHUNK_LEN === 129, `Each chunk must be 129f, got ${CHUNK_LEN}`);
assert(DAY14_VO_RMS.length === DAY14_INDIA_FRAMES, `VO RMS length ${DAY14_VO_RMS.length} !== 1290`);
assert(CHUNKS.C1_START === 0 && CHUNKS.C10_END === 1290, "Timeline must span 0..1290");
assert(
  CHUNKS.C1_END === CHUNKS.C2_START &&
    CHUNKS.C2_END === CHUNKS.C3_START &&
    CHUNKS.C3_END === CHUNKS.C4_START &&
    CHUNKS.C4_END === CHUNKS.C5_START &&
    CHUNKS.C5_END === CHUNKS.C6_START &&
    CHUNKS.C6_END === CHUNKS.C7_START &&
    CHUNKS.C7_END === CHUNKS.C8_START &&
    CHUNKS.C8_END === CHUNKS.C9_START &&
    CHUNKS.C9_END === CHUNKS.C10_START,
  "All 10 chunks must be strictly contiguous"
);
assert(DAY14_CAPTIONS.length === 10, "Must have exactly 10 chunk-synced captions");

// 2. ZERO static camera frames anywhere across all 1290 frames
for (let f = 0; f < DAY14_INDIA_FRAMES - 6; f += 6) {
  const a = day14Camera(f);
  const b = day14Camera(f + 6);
  const dp = Math.hypot(a.pos[0] - b.pos[0], a.pos[1] - b.pos[1], a.pos[2] - b.pos[2]);
  const dt = Math.hypot(a.target[0] - b.target[0], a.target[1] - b.target[1], a.target[2] - b.target[2]);
  const dfov = Math.abs(a.fov - b.fov);
  assert(dp > 0.015 || dt > 0.015 || dfov > 0.05, `Static camera near frame ${f}`);
}

// 3. Persistent Impact Ledger Integrity
assert(IMPACT_LEDGER.length >= 7, "Expected >= 7 persistent impacts");
const pakHits = IMPACT_LEDGER.filter((i) => i.sector === "pakistan").length;
const chnHits = IMPACT_LEDGER.filter((i) => i.sector === "china").length;
assert(pakHits >= 2 && chnHits >= 3, `Expected multi-sector hits (pak=${pakHits}, chn=${chnHits})`);
for (const imp of IMPACT_LEDGER) {
  assert(imp.frame >= CHUNKS.C2_START && imp.frame < CHUNKS.C2_END, `Impact ${imp.id} must occur inside Chunk 02`);
  assert(imp.radius >= 4.0, `Impact ${imp.id} crater radius too small`);
}

// 4. Bugfix Framing & Aperture Flushness Assertions
const expectedAx = Math.sin(KALI_HEAD_YAW) * 3.45;
const expectedAz = 26 + Math.cos(KALI_HEAD_YAW) * 3.45;
assert(
  Math.hypot(KALI_EMITTER_WORLD[0] - expectedAx, KALI_EMITTER_WORLD[2] - expectedAz) < 0.02,
  `Kaali-5000 emitter world mismatch: ${JSON.stringify(KALI_EMITTER_WORLD)}`
);

// Verify Chunk 04 B-2 Bomber stays cleanly inside 9:16 safe bounds
for (const f of [405, 445, 495]) {
  const b2 = b2PositionAt(f);
  const ndc = projectNDC(day14Camera(f), b2.pos);
  assert(Math.abs(ndc.x) < 0.45 && Math.abs(ndc.y) < 0.45, `B-2 framing off at f${f}: ${JSON.stringify(ndc)}`);
}

// Verify Chunk 10 hero head & overhead badge stay cleanly below JAI HIND HUD & above bottom captions
for (const f of [1170, 1225, 1280]) {
  const headNdc = projectNDC(day14Camera(f), [HERO_POS[0], 3.1, HERO_POS[2]]);
  assert(Math.abs(headNdc.x) < 0.42 && headNdc.y > -0.35 && headNdc.y < 0.56, `Chunk 10 hero head clipping risk at f${f}: ${JSON.stringify(headNdc)}`);
}

// 5. SINGLE SOURCE-OF-TRUTH MASTER ASSET LOCK ENFORCEMENT
assertMasterAssetsIntegrity();
assert(Object.keys(CHARACTER_REGISTRY).length === 4, "CHARACTER_REGISTRY must lock all 4 core characters");
assert(Object.keys(FACTION_SOLDIER_REGISTRY).length === 5, "FACTION_SOLDIER_REGISTRY must lock CHN, USA, RUS, JPN, IRN");
assert(Object.keys(PROP_REGISTRY).length >= 8, "PROP_REGISTRY must lock all required props & gadgets");
assert(Object.keys(ENV_REGISTRY).length >= 6, "ENV_REGISTRY must lock all border environments");
assert(Boolean(SKY_PRESETS.daytime && SKY_PRESETS.night_indigo), "SKY_PRESETS must lock daytime & night_indigo");
assert(STYLE_LOCK.inkColor === "#0b0a0c", "STYLE_LOCK inkColor must be #0b0a0c");

const dir = path.resolve("src/videos/day14india");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
const forbiddenInlineHexes = [
  CHARACTER_REGISTRY.havildar_gopal.palette.headgear,
  FACTION_SOLDIER_REGISTRY.chn.palette.base,
  FACTION_SOLDIER_REGISTRY.usa.palette.base,
  FACTION_SOLDIER_REGISTRY.rus.palette.base,
  FACTION_SOLDIER_REGISTRY.jpn.palette.base,
  FACTION_SOLDIER_REGISTRY.irn.palette.base,
  CHARACTER_REGISTRY.commander_kasim.palette.uniformBase,
  FACTION_SOLDIER_REGISTRY.rus.palette.headgearColor,
  FACTION_SOLDIER_REGISTRY.chn.palette.camoA,
  FACTION_SOLDIER_REGISTRY.chn.palette.camoB,
  CHARACTER_REGISTRY.commander_kasim.palette.camoA,
  CHARACTER_REGISTRY.commander_kasim.palette.camoB,
];
for (const file of files) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  assert(!/https?:\/\//i.test(src), `Forbidden URL found in ${file}`);
  assert(!/www\./i.test(src), `Forbidden www reference found in ${file}`);
  if (file !== "voRms.ts") {
    assert(src.includes("MASTER_ASSETS"), `${file} must import from MASTER_ASSETS.ts`);
  }
  const lower = src.toLowerCase();
  for (const hex of forbiddenInlineHexes) {
    assert(!lower.includes(hex), `Inline duplicate faction hex ${hex} found in ${file}; import from MASTER_ASSETS.ts`);
  }
  if (file === "fx.ts") {
    assert(!/new\s+(?:THREE\.)?BoxGeometry/i.test(src), "Forbidden BoxGeometry particle found in fx.ts");
  }
}

console.log(
  `DAY14 CHECKS PASSED: MASTER_ASSETS locked (4 chars, 5 factions, ${Object.keys(PROP_REGISTRY).length} props, ${Object.keys(ENV_REGISTRY).length} env), 1290f @ 30fps, 10 contiguous chunks, ${IMPACT_LEDGER.length} persistent craters (pak=${pakHits}, chn=${chnHits}), zero static cameras, zero BoxGeometry particles, zero inline duplicate hexes, zero URLs.`
);
