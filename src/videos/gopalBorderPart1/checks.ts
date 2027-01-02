// GOPAL BHAR BORDER SERIES PART 1 (V2) — STRICT AUTOMATED QA CHECKS
// Verifies: MASTER_ASSETS lock, exact 16:9 8040f zero-gap audio stitch, zero mid-speech cuts,
// zero hardcoded speaking:true, zero hardcoded hexes in scenes.ts, smooth continuous camera
// (no frame-to-frame snap jumps!), 3-5 word subtitle chunks, zero Kasim/URLs/3D placeholders.
import fs from "node:fs";
import path from "node:path";
import { CHARACTER_REGISTRY, assertMasterAssetsIntegrity } from "../../kit/gopal_border/MASTER_ASSETS";
import {
  AUDIO_EVENTS,
  GOPAL_P1_AUDIO1_FRAMES,
  GOPAL_P1_AUDIO2_FRAMES,
  GOPAL_P1_AUDIO_TOTAL_FRAMES,
  GOPAL_P1_FPS,
  GOPAL_P1_FRAMES,
  GOPAL_P1_HEIGHT,
  GOPAL_P1_WIDTH,
  P1_CHUNKS,
  P1_DIALOGUES,
  P1_SUB_CHUNKS,
  cameraAtFrame,
} from "./timeline";
import { GOPAL_P1_VO_RMS } from "./voRms";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`GOPAL P1 V2 CHECK FAILED: ${msg}`);
}

// 1. Master Asset Lock + Distinct Munna entry
assertMasterAssetsIntegrity();
assert(Boolean(CHARACTER_REGISTRY.munna), "Munna must have his own MASTER_ASSETS registry entry");

// 2. Format & exact dual-audio stitch
assert(GOPAL_P1_WIDTH === 1920 && GOPAL_P1_HEIGHT === 1080, "Must be 1920x1080 16:9");
assert(GOPAL_P1_FPS === 30, "Must be 30fps");
assert(GOPAL_P1_AUDIO1_FRAMES === 2449 && GOPAL_P1_AUDIO2_FRAMES === 5584, "Exact dual audio split must be 2449 + 5584");
assert(GOPAL_P1_AUDIO_TOTAL_FRAMES === 8033, "Combined audio frames must equal 8033");
assert(GOPAL_P1_FRAMES === 8040, "Total frames must equal 8040 (268.0s)");
assert(GOPAL_P1_VO_RMS.length === 8040, `voRms len ${GOPAL_P1_VO_RMS.length} !== 8040`);

// 3. Contiguous 10 chunks
assert(P1_CHUNKS.length === 10, "Must have 10 chunks");
assert(P1_CHUNKS[0].start === 0 && P1_CHUNKS[9].end === 8040, "Chunks must span 0..8040");
for (let i = 0; i < P1_CHUNKS.length - 1; i++) {
  assert(P1_CHUNKS[i].end === P1_CHUNKS[i + 1].start, `Gap between chunk ${i + 1} and ${i + 2}`);
}

// 4. Dialogue cues contiguous, zero mid-speech cuts, zero Kasim
assert(P1_DIALOGUES[0].start === 0 && P1_DIALOGUES[P1_DIALOGUES.length - 1].end === 8040, "Dialogues must span 0..8040");
for (let i = 0; i < P1_DIALOGUES.length; i++) {
  const d = P1_DIALOGUES[i];
  if (i < P1_DIALOGUES.length - 1) assert(d.end === P1_DIALOGUES[i + 1].start, `Dialogue gap at ${i}`);
  assert((d.speaker as string) !== "kasim", "Kasim dialogue forbidden");
  if (i > 0) {
    const win = GOPAL_P1_VO_RMS.slice(Math.max(0, d.start - 2), Math.min(8040, d.start + 3));
    const avg = win.reduce((a, b) => a + b, 0) / win.length;
    assert(avg < 0.08, `Mid-speech cut at cue ${i} (f${d.start}, rms=${avg.toFixed(3)})`);
  }
}

// 5. Subtitle chunk word limits (<= 5 words each!)
assert(P1_SUB_CHUNKS.length > P1_DIALOGUES.length, "Subtitles must be split into short chunks");
for (const s of P1_SUB_CHUNKS) {
  const wc = s.text.trim().split(/\s+/).length;
  assert(wc <= 5, `Subtitle chunk too long (${wc} words): "${s.text}"`);
}

// 6. Key event ordering
assert(AUDIO_EVENTS.droneEnter === GOPAL_P1_AUDIO1_FRAMES, "Drone starts at Audio 2 start");
assert(AUDIO_EVENTS.footprintsReveal > AUDIO_EVENTS.openGateReveal && AUDIO_EVENTS.part2Tease > AUDIO_EVENTS.footprintsReveal, "Finale ordering invalid");

// 7. Smooth continuous camera (ZERO 1-frame snap jumps!)
for (let f = 1; f < GOPAL_P1_FRAMES; f++) {
  const p = cameraAtFrame(f - 1);
  const c = cameraAtFrame(f);
  assert(Math.hypot(c.panX - p.panX, c.panY - p.panY) < 8, `Camera pan snap jump at f${f}`);
  assert(Math.abs(c.zoom - p.zoom) < 0.015, `Camera zoom snap jump at f${f}`);
  assert(Math.abs(c.rotDeg - p.rotDeg) < 0.15, `Camera rot snap jump at f${f}`);
}

// 8. Code hygiene: ZERO hardcoded speaking:true, ZERO hardcoded hexes in scenes.ts, ZERO URLs/3D boxes
const dir = path.resolve("src/videos/gopalBorderPart1");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".ts") || f.endsWith(".tsx"));
for (const file of files) {
  const src = fs.readFileSync(path.join(dir, file), "utf8");
  assert(!/https?:\/\//i.test(src), `Forbidden URL in ${file}`);
  assert(!/new\s+(?:THREE\.)?(?:Box|Cylinder|Sphere)Geometry/i.test(src), `Forbidden 3D primitive in ${file}`);
  if (file === "scenes.ts") {
    const codeOnly = src.replace(/\/\/.*$/gm, "").replace(/\/\*[\s\S]*?\*\//g, "");
    assert(!/speaking\s*:\s*true\b/.test(codeOnly), "Hardcoded speaking:true forbidden in scenes.ts");
    const hexes = codeOnly.match(/#[0-9a-fA-F]{3,6}\b/g) ?? [];
    assert(hexes.length === 0, `Hardcoded hex colors found in scenes.ts: ${hexes.join(", ")}`);
  }
}

console.log(
  `GOPAL BORDER PART 1 V2 CHECKS PASSED: 1920x1080 16:9, 30fps, 8040f (2449+5584+7f hold), 10 chunks, ${P1_DIALOGUES.length} silence-snapped cues, ${P1_SUB_CHUNKS.length} short subtitle chunks (<=5 words), smooth continuous camera, zero hardcoded speaking:true, zero hardcoded hexes, distinct Munna rig locked!`
);
