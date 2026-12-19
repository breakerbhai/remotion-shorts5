import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  base: "./",
  resolve: {
    alias: {
      three: path.resolve(__dirname, "node_modules/three"),
    },
    dedupe: ["three"],
  },
  server: {
    host: true,
    fs: {
      allow: [".."],
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    target: "es2020",
    chunkSizeWarningLimit: 900,
  },
});
