// DAY 14 INDIA KI FAUJ — AUTOMATED VERIFICATION SUITE
import fs from "node:fs";
import path from "node:path";
import {
  CHUNK_LEN,
  CHUNKS,
  DAY14_CAPTIONS,
  DAY14_INDIA_FPS,
  DAY14_INDIA_FRAMES,
  IMPACT_LEDGER,
  day14Camera,
} from "./timeline";
import { DAY14_VO_RMS } from "./voRms";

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

// 4. ZERO URLs & ZERO BoxGeometry particles inside day14india/
const dir = path.resolve("src/videos/day14india");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
for (const file of files) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  assert(!/https?:\/\//i.test(src), `Forbidden URL found in ${file}`);
  assert(!/www\./i.test(src), `Forbidden www reference found in ${file}`);
  if (file === "fx.ts") {
    assert(!/new\s+(?:THREE\.)?BoxGeometry/i.test(src), "Forbidden BoxGeometry particle found in fx.ts");
  }
}

console.log(
  `DAY14 CHECKS PASSED: 1290f @ 30fps, 10 contiguous chunks, ${IMPACT_LEDGER.length} persistent craters (pak=${pakHits}, chn=${chnHits}), zero static cameras, zero BoxGeometry particles, zero URLs.`
);
