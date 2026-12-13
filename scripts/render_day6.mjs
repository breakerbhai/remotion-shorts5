import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { bundle } from "@remotion/bundler";
import { openBrowser, selectComposition, renderFrames } from "@remotion/renderer";

const ROOT = "/data/user/0/id.vern.antigravity/files/home/remotion-shorts";
const WORK = "/data/user/0/id.vern.antigravity/files/home/day6_remotion";
const ENTRY = path.join(ROOT, "src/index.ts");
const CHROMIUM = "/data/user/0/id.vern.antigravity/files/usr/bin/chromium-browser";

const mode = process.argv.includes("--preview") ? "preview" : "full";
const previewFrames = [25, 340, 710, 810, 920, 1430, 1680, 2050, 2240, 2565];

async function main() {
  const t0 = Date.now();
  const bundleDir = path.join(ROOT, ".day6-bundle");
  const reuseBundle = process.argv.includes("--reuse-bundle") && fs.existsSync(path.join(bundleDir, "index.html"));
  let serveUrl;
  if (reuseBundle) {
    serveUrl = bundleDir;
    console.log("Reusing bundle at", bundleDir);
  } else {
    console.log("Bundling Remotion project...");
    serveUrl = await bundle({
      entryPoint: ENTRY,
      outDir: bundleDir,
      onProgress: (p) => {
        if (p % 25 === 0) console.log(`  bundle ${p}%`);
      },
    });
    console.log(`Bundled in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  }

  const browser = await openBrowser("chrome", {
    browserExecutable: CHROMIUM,
    chromiumOptions: {
      gl: null,
      enableMultiProcessOnLinux: true,
    },
    logLevel: "warn",
  });

  try {
    const composition = await selectComposition({
      serveUrl,
      id: "Day6Short",
      puppeteerInstance: browser,
      chromiumOptions: { gl: null },
      logLevel: "warn",
    });
    console.log(
      `Composition ${composition.id}: ${composition.width}x${composition.height} @ ${composition.fps}fps, ${composition.durationInFrames} frames`
    );

    const outDir =
      mode === "preview"
        ? path.join(WORK, "previews")
        : path.join(WORK, "frames");
    fs.mkdirSync(outDir, { recursive: true });

    const tRender = Date.now();
    let lastLog = 0;
    const res = await renderFrames({
      composition,
      serveUrl,
      puppeteerInstance: browser,
      chromiumOptions: { gl: null },
      outputDir: outDir,
      imageFormat: mode === "preview" ? "png" : "jpeg",
      ...(mode === "preview" ? { frames: previewFrames } : { jpegQuality: 94 }),
      muted: true,
      concurrency: 2,
      onFrameUpdate: (rendered) => {
        if (rendered - lastLog >= 50 || mode === "preview") {
          lastLog = rendered;
          const el = (Date.now() - tRender) / 1000;
          const fps = rendered / Math.max(el, 0.1);
          console.log(`Rendered ${rendered} frames in ${el.toFixed(1)}s (${fps.toFixed(2)} fps)`);
        }
      },
      onBrowserLog: (msg) => {
        if (msg.type === "error") console.error("[Browser]", msg.text);
      },
      logLevel: "warn",
    });
    console.log(`Render complete: ${res.frameCount} frames in ${((Date.now() - tRender) / 1000).toFixed(1)}s`);

    if (mode === "full") {
      const audioPath = path.join(WORK, "master_audio.wav");
      const outMp4 = path.join(WORK, "day6_remotion_final.mp4");
      const homeMp4 = "/data/user/0/id.vern.antigravity/files/home/day6_remotion_final.mp4";
      console.log("Muxing frames + audio with ffmpeg...");
      execFileSync(
        "ffmpeg",
        [
          "-y",
          "-framerate",
          String(composition.fps),
          "-i",
          res.assetsInfo.imageSequenceName,
          "-i",
          audioPath,
          "-c:v",
          "libx264",
          "-preset",
          "medium",
          "-crf",
          "17",
          "-pix_fmt",
          "yuv420p",
          "-c:a",
          "aac",
          "-b:a",
          "192k",
          "-shortest",
          "-movflags",
          "+faststart",
          outMp4,
        ],
        { stdio: "inherit" }
      );
      fs.copyFileSync(outMp4, homeMp4);
      console.log("Saved final MP4:", outMp4, "and", homeMp4);
    }
  } finally {
    await browser.close({ silent: false });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
