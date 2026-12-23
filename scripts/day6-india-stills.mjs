// Render preview stills for Day6IndiaKiFauj across all 5 scenes.
// Usage: node scripts/day6-india-stills.mjs [outPrefix] [frame,frame,...] [scale]
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [
  prefix = "previews/day6india/still_",
  frames = "40,125,220,315,405,495,585,685,760,840,920,1000,1085",
  scale = "0.55",
] = process.argv.slice(2);

const lavapipePath =
  "/data/user/0/id.vern.antigravity/files/home/.claude/skills/cartoon-3d-short/templates/scripts/headless_lavapipe.sh";
const hasLavapipe = fs.existsSync(lavapipePath);

fs.mkdirSync(path.dirname(prefix), { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.resolve("src/index.ts"),
  publicDir: path.resolve("public"),
});
const composition = await selectComposition({
  serveUrl,
  id: "Day6IndiaKiFauj",
  ...(hasLavapipe
    ? {
        browserExecutable: lavapipePath,
        chromiumOptions: { gl: "angle" },
        chromeMode: "headless-shell",
      }
    : {
        chromiumOptions: { gl: "swangle" },
      }),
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
    ...(hasLavapipe
      ? {
          browserExecutable: lavapipePath,
          chromiumOptions: { gl: "angle" },
          chromeMode: "headless-shell",
        }
      : {
          chromiumOptions: { gl: "swangle" },
        }),
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
