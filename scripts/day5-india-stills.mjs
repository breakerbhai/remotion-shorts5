// Render preview stills for Day5IndiaKiFauj (bundles once, uses Lavapipe Vulkan WebGL2).
// Usage: node scripts/day5-india-stills.mjs [outPrefix] [frame,frame,...] [scale]
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [
  prefix = "previews/day5india/still_",
  frames = "55,190,360,560,885,1075",
  scale = "0.65",
] = process.argv.slice(2);

const browserExecutable =
  "/data/user/0/id.vern.antigravity/files/home/.claude/skills/cartoon-3d-short/templates/scripts/headless_lavapipe.sh";
const chromiumOptions = { gl: "angle" };

fs.mkdirSync(path.dirname(prefix), { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});
const composition = await selectComposition({
  serveUrl,
  id: "Day5IndiaKiFauj",
  browserExecutable,
  chromiumOptions,
  chromeMode: "headless-shell",
});
const onBrowserLog = (l) => {
  if (l.type === "error" || l.type === "warning") {
    console.log(`[${l.type}]`, l.text.slice(0, 300));
  }
};

for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: `${prefix}${f}.jpg`,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: Number(scale),
    browserExecutable,
    chromiumOptions,
    chromeMode: "headless-shell",
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
