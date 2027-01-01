// GOPAL BHAR BORDER SERIES PART 1 — AUTOMATED CHECKS
// Verifies MASTER_ASSETS lock, 16:9 8040f exact zero-gap dual-audio timeline (2449 + 5584 = 8033 + 7f hold),
// 5s (150f) camera-motion rule, active-speaker safe framing, zero invented Kasim cue,
// zero URLs, zero BoxGeometry/3D placeholder geometry.
import fs from "node:fs";
import path from "node:path";
import { assertMasterAssetsIntegrity } from "../../kit/gopal_border/MASTER_ASSETS";
import {
  AUDIO_EVENTS,
  CAM_SEGMENT_FRAMES,
  GOPAL_P1_AUDIO1_FRAMES,
  GOPAL_P1_AUDIO2_FRAMES,
  GOPAL_P1_AUDIO_TOTAL_FRAMES,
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

// 2. Strictly 16:9 YouTube Long-Form & exact zero-gap dual-audio stitch (81.633s + 186.122s = 267.76s -> 8040f)
assert(GOPAL_P1_WIDTH === 1920 && GOPAL_P1_HEIGHT === 1080, "Must be 1920x1080 16:9");
assert(GOPAL_P1_FPS === 30, "Must be 30fps");
assert(GOPAL_P1_AUDIO1_FRAMES === 2449 && GOPAL_P1_AUDIO2_FRAMES === 5584, "Exact zero-gap dual audio split must be 2449 + 5584");
assert(GOPAL_P1_AUDIO_TOTAL_FRAMES === 8033, "Combined audio frames must equal 8033");
assert(GOPAL_P1_FRAMES === 8040, "Total frames must equal 8040 (4m 28s)");
assert(GOPAL_P1_VO_RMS.length === 8040, `voRms len ${GOPAL_P1_VO_RMS.length} !== 8040`);

// 3. 10 contiguous chunks covering 0..8040 with zero gaps/overlaps
assert(P1_CHUNKS.length === 10, "Must have exactly 10 contiguous chunks");
assert(P1_CHUNKS[0].start === 0 && P1_CHUNKS[9].end === 8040, "Chunks must span 0..8040");
for (let i = 0; i < P1_CHUNKS.length - 1; i++) {
  assert(P1_CHUNKS[i].end === P1_CHUNKS[i + 1].start, `Gap between chunk ${i + 1} and ${i + 2}`);
}

// 4. Dialogue cues must be contiguous 0..8040 & contain zero invented speakers
assert(P1_DIALOGUES[0].start === 0 && P1_DIALOGUES[P1_DIALOGUES.length - 1].end === 8040, "Dialogues must span 0..8040");
for (let i = 0; i < P1_DIALOGUES.length - 1; i++) {
  assert(P1_DIALOGUES[i].end === P1_DIALOGUES[i + 1].start, `Dialogue gap/overlap at index ${i}`);
}
for (const d of P1_DIALOGUES) {
  assert((d.speaker as string) !== "kasim", "Invented Commander Kasim dialogue is forbidden");
  assert(Math.abs(d.targetX) <= 220, `Speaker targetX out of safe 16:9 range: ${d.speaker} (${d.targetX})`);
}

// 5. Key audio event anchors must stay ordered within 0..8040
assert(AUDIO_EVENTS.droneEnter === GOPAL_P1_AUDIO1_FRAMES, "Drone scene must begin at Audio 2 start (f2449)");
assert(AUDIO_EVENTS.droneThud > AUDIO_EVENTS.droneBatteryDetach && AUDIO_EVENTS.droneThud < 3068, "Drone thud anchor out of range");
assert(AUDIO_EVENTS.almariCreak > 4000 && AUDIO_EVENTS.almariCreak < 4150, "Almari creak anchor out of range");
assert(AUDIO_EVENTS.distantHorn >= 6830 && AUDIO_EVENTS.distantHorn <= 6860, "Distant horn anchor out of range");
assert(AUDIO_EVENTS.footprintsReveal > AUDIO_EVENTS.openGateReveal && AUDIO_EVENTS.part2Tease > AUDIO_EVENTS.footprintsReveal, "Finale event order invalid");

// 6. STRICT 5-SECOND (150-FRAME) CAMERA-MOTION CHECK (ZERO static cameras!)
assert(CAM_SEGMENT_FRAMES === 150, "Camera segment must be 150 frames (5.0s)");
for (let f = 0; f + 150 <= GOPAL_P1_FRAMES; f += 150) {
  const a = cameraAtFrame(f);
  const b = cameraAtFrame(f + 75);
  const c = cameraAtFrame(Math.min(GOPAL_P1_FRAMES - 1, f + 149));
  const dPan = Math.hypot(b.panX - a.panX, b.panY - a.panY) + Math.hypot(c.panX - b.panX, c.panY - b.panY);
  const dZoom = Math.abs(b.zoom - a.zoom) + Math.abs(c.zoom - b.zoom);
  const dRot = Math.abs(b.rotDeg - a.rotDeg) + Math.abs(c.rotDeg - b.rotDeg);
  assert(dPan > 18 || dZoom > 0.04 || dRot > 0.5, `Static camera window detected at f${f}..${f + 150}`);
}

// 7. Zero URLs, zero BoxGeometry/3D placeholders, and mandatory MASTER_ASSETS imports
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
  `GOPAL BORDER PART 1 CHECKS PASSED: 1920x1080 16:9, 8040f (2449+5584+7f hold), 10 chunks, ${Math.floor(GOPAL_P1_FRAMES / 150)} active 5s camera moves, ${P1_DIALOGUES.length} synced dialogue cues, MASTER_ASSETS locked, zero Kasim invention, zero 3D placeholders, zero URLs.`
);
