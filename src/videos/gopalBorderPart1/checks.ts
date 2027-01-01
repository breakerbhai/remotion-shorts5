// GOPAL BHAR BORDER SERIES PART 1 — AUTOMATED CHECKS
// Verifies MASTER_ASSETS lock, 16:9 8040f dual-audio timeline, 5s (150f) camera-motion rule,
// active-speaker safe framing, zero URLs, zero BoxGeometry/3D placeholder geometry.
import fs from "node:fs";
import path from "node:path";
import { assertMasterAssetsIntegrity } from "../../kit/gopal_border/MASTER_ASSETS";
import {
  CAM_SEGMENT_FRAMES,
  GOPAL_P1_AUDIO1_FRAMES,
  GOPAL_P1_AUDIO2_FRAMES,
  GOPAL_P1_FPS,
  GOPAL_P1_FRAMES,
  GOPAL_P1_HEIGHT,
  GOPAL_P1_WIDTH,
  P1_CHUNKS,
  P1_DIALOGUES,
  cameraAtFrame,
} from "./timeline";
import { GOPAL_P1_VO_RMS } from "./voRms";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`GOPAL P1 CHECK FAILED: ${msg}`);
}

// 1. Master Asset Lock Integrity
assertMasterAssetsIntegrity();

// 2. Strictly 16:9 YouTube Long-Form & exact dual-audio stitch (82.0s + 186.0s = 268.0s / 8040f)
assert(GOPAL_P1_WIDTH === 1920 && GOPAL_P1_HEIGHT === 1080, "Must be 1920x1080 16:9");
assert(GOPAL_P1_FPS === 30, "Must be 30fps");
assert(GOPAL_P1_AUDIO1_FRAMES === 2460 && GOPAL_P1_AUDIO2_FRAMES === 5580, "Dual audio split must be 2460 + 5580");
assert(GOPAL_P1_FRAMES === 8040, "Total frames must equal 8040 (4m 28s)");
assert(GOPAL_P1_VO_RMS.length === 8040, `voRms len ${GOPAL_P1_VO_RMS.length} !== 8040`);
assert(P1_CHUNKS.length === 10, "Must have exactly 10 contiguous chunks");
assert(P1_CHUNKS[0].start === 0 && P1_CHUNKS[9].end === 8040, "Chunks must span 0..8040");
for (let i = 0; i < P1_CHUNKS.length - 1; i++) {
  assert(P1_CHUNKS[i].end === P1_CHUNKS[i + 1].start, `Gap between chunk ${i + 1} and ${i + 2}`);
}

// 3. STRICT 5-SECOND (150-FRAME) CAMERA-MOTION CHECK (ZERO static cameras!)
assert(CAM_SEGMENT_FRAMES === 150, "Camera segment must be 150 frames (5.0s)");
for (let f = 0; f + 150 <= GOPAL_P1_FRAMES; f += 150) {
  const a = cameraAtFrame(f);
  const b = cameraAtFrame(f + 75);
  const c = cameraAtFrame(Math.min(GOPAL_P1_FRAMES - 1, f + 149));
  const dPan = Math.hypot(b.panX - a.panX, b.panY - a.panY) + Math.hypot(c.panX - b.panX, c.panY - b.panY);
  const dZoom = Math.abs(b.zoom - a.zoom) + Math.abs(c.zoom - b.zoom);
  const dRot = Math.abs(b.rotDeg - a.rotDeg) + Math.abs(c.rotDeg - b.rotDeg);
  assert(dPan > 25 || dZoom > 0.04 || dRot > 0.6, `Static camera window detected at f${f}..${f + 150}`);
}

// 4. Active-speaker framing safety
for (const d of P1_DIALOGUES) {
  assert(Math.abs(d.targetX) <= 220, `Speaker targetX out of safe 16:9 range: ${d.speaker} (${d.targetX})`);
}

// 5. Zero URLs, zero BoxGeometry/3D placeholders, and mandatory MASTER_ASSETS imports
const dir = path.resolve("src/videos/gopalBorderPart1");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
for (const file of files) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  assert(!/https?:\/\//i.test(src), `Forbidden URL in ${file}`);
  assert(!/www\./i.test(src), `Forbidden www reference in ${file}`);
  assert(!/new\s+(?:THREE\.)?(?:Box|Cylinder|Sphere)Geometry/i.test(src), `Forbidden 3D primitive in ${file}`);
  if (file !== "voRms.ts") {
    assert(src.includes("MASTER_ASSETS"), `${file} must import from MASTER_ASSETS.ts`);
  }
}

console.log(
  `GOPAL BORDER PART 1 CHECKS PASSED: 1920x1080 16:9, 8040f (4m28s), 10 chunks, ${Math.floor(GOPAL_P1_FRAMES / 150)} active 5s camera moves, ${P1_DIALOGUES.length} dialogue cues, MASTER_ASSETS locked, zero 3D placeholders, zero URLs.`
);
