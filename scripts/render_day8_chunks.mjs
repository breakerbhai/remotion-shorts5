// Resumable scene-by-scene chunked renderer for Day8Short (bundles once, skips existing chunks).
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
  { name: "scene_01", range: [0, 184] },
  { name: "scene_02", range: [185, 746] },
  { name: "scene_03", range: [747, 1135] },
  { name: "scene_04", range: [1136, 1327] },
  { name: "scene_05", range: [1328, 1663] },
  { name: "scene_06", range: [1664, 1838] },
];

const outDir = path.resolve("out/chunks");
fs.mkdirSync(outDir, { recursive: true });

const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: "Day8Short", browserExecutable, chromiumOptions, chromeMode: "headless-shell", binariesDirectory });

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
const videoOnly = path.resolve("out/day8_video.mp4");
const finalOut = path.resolve("out/Day8_Viral_Master.mp4");
const masterAudio = path.resolve("public/audio/master_audio.wav");
const galleryOut = "/storage/emulated/0/Download/Day8_Viral_Master.mp4";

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
