// Resumable scene-by-scene chunked renderer for Day9Short (bundles once, skips existing chunks).
// Renders at 24 fps, 0.75x (810x1440), concurrency 1 (safe RAM) using Mesa Lavapipe.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const browserExecutable = "/data/user/0/id.vern.antigravity/files/home/.claude/skills/cartoon-3d-short/templates/scripts/headless_lavapipe.sh";
const binariesDirectory = "/data/user/0/id.vern.antigravity/files/usr/bin";
const chromiumOptions = { gl: "angle" };

const CHUNKS = [
  { name: "cut_01_03", range: [0, 126] },    // Cuts 1-3: Hook + Truck Horn + Shock
  { name: "cut_04_05", range: [127, 292] },  // Cuts 4-5: Day 9 + 9AM Watch + 7AM Rain
  { name: "cut_06_07", range: [293, 441] },  // Cuts 6-7: 10AM Seth Confront + Toto + Stapler
  { name: "cut_08_09", range: [442, 633] },  // Cuts 8-9: 1:30PM Tez Bhookh + Phone Call
  { name: "cut_10_11", range: [634, 810] },  // Cuts 10-11: Truck Arrives + Jaldi Bana + Load
  { name: "cut_12",    range: [811, 933] },  // Cut 12: Outro & Day 10 Follow
];

const outDir = path.resolve("out/chunks");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Day9Short", browserExecutable, chromiumOptions, chromeMode: "headless-shell", binariesDirectory });

const tAll = Date.now();
for (const ch of CHUNKS) {
  const outMp4 = path.join(outDir, `${ch.name}.mp4`);
  if (fs.existsSync(outMp4) && fs.statSync(outMp4).size > 20000) {
    console.log(`[SKIP] ${ch.name} already exists`);
    continue;
  }
  const tmpMp4 = outMp4 + ".tmp.mp4";
  const t0 = Date.now();
  let lastLog = 0;
  console.log(`\n=== Rendering ${ch.name} frames ${ch.range[0]}..${ch.range[1]} ===`);
  await renderMedia({
    composition: { ...composition, fps: 24 },
    serveUrl,
    codec: "h264",
    crf: 17,
    outputLocation: tmpMp4,
    scale: 0.75,
    concurrency: 1,
    frameRange: ch.range,
    browserExecutable,
    binariesDirectory,
    chromiumOptions,
    chromeMode: "headless-shell",
    timeoutInMilliseconds: 360000,
    onProgress: ({ renderedFrames, progress }) => {
      const now = Date.now();
      if (renderedFrames > 0 && (now - lastLog > 20000 || progress === 1)) {
        lastLog = now;
        const el = (now - t0) / 1000;
        console.log(`  [${ch.name}] ${(progress * 100).toFixed(0)}% (${renderedFrames}f, ${el.toFixed(1)}s, ${(el / renderedFrames).toFixed(2)}s/f)`);
      }
    },
  });
  fs.renameSync(tmpMp4, outMp4);
  console.log(`[DONE] ${ch.name} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
}

const concatList = path.join(outDir, "concat.txt");
fs.writeFileSync(concatList, CHUNKS.map((c) => `file '${c.name}.mp4'`).join("\n") + "\n");
const videoOnly = path.resolve("out/day9_video.mp4");
const finalOut = path.resolve("out/Day9_Viral_Master.mp4");
const masterAudio = path.resolve("public/audio/master_audio.wav");
const galleryOut = "/storage/emulated/0/Download/Day9_Viral_Master.mp4";

execFileSync("ffmpeg", ["-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", concatList, "-c", "copy", videoOnly], { stdio: "inherit" });
execFileSync("ffmpeg", [
  "-y", "-v", "error",
  "-i", videoOnly,
  "-i", masterAudio,
  "-map", "0:v:0", "-map", "1:a:0",
  "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
  finalOut,
], { stdio: "inherit" });
fs.copyFileSync(finalOut, galleryOut);

console.log(`\nALL DONE in ${((Date.now() - tAll) / 1000).toFixed(1)}s -> ${finalOut} (copied to ${galleryOut})`);
