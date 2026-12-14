---
name: cinema-3d-director
description: Cinema-grade 9:16 3D video direction combining Remotion best practices, React Three Fiber PBR rendering, vertical frustum framing, and cloud-only GitHub Actions rendering.
---

# Cinema 3D Director

Combines `remotion-best-practices` (`../remotion-best-practices/SKILL.md`) and `react-three-fiber` (`../react-three-fiber-3d/SKILL.md`) with this repository's strict production rules for `1080x1920` Three.js/R3F shorts.

## 1. 9:16 Vertical Frustum Framing (`1080x1920`)

- **Wide Portrait FOV:** Use `fov` between `52` and `58` on `PerspectiveCamera` (`aspect = 1080 / 1920 = 0.5625`, giving horizontal half-angle `0.5625 * tan(fov / 2)`).
- **15% Bounding-Box Margin:** Compute lateral and vertical projections against camera depth before locking keyframes so hero vehicles (tanks, trains), barrels, projectiles, and shatter/explosion debris maintain at least a `15%` margin inside every screen edge—zero cropping.
- **Continuous Deterministic Motion:** Drive all camera paths, recoil springs, projectile trajectories, and rigid-body debris purely from `useCurrentFrame()` (`remotion`) so parallel cloud workers render identical frames.

## 2. Cinema PBR & HDRI Pipeline

- **Mandatory Environment Reflections:** Generate an offline equirectangular `PMREMGenerator` sky/sun/ground reflection map on `scene.environment` so metallic PBR materials (`metalness >= 0.7`) reflect realistic sky and horizon gradients with zero external network fetches.
- **Multi-Channel Procedural PBR Materials:** Never leave major props as plain solid-color boxes. Author procedural `CanvasTexture` sets (`map`, `bumpMap`, `roughnessMap`) with panel seams, bolts/rivets, scratches, grime, or crystalline snow/ice sparkle (`MeshStandardMaterial` / `MeshPhysicalMaterial` with `clearcoat`).
- **Filmic Lighting & Post-Processing:**
  - `THREE.ACESFilmicToneMapping` + `postprocessing` `EffectComposer` (`BloomEffect` for HDR flashes/sparks/tracers + subtle `VignetteEffect`).
  - `THREE.FogExp2` blending distant terrain and mountains into atmospheric haze.
  - Low-angle directional sunlight casting `2048x2048` `PCFSoftShadowMap` shadows (`castShadow`, `receiveShadow`), paired with `HemisphereLight` sky/ground fill and cool rim lighting.

## 3. Cloud Render Only (Zero Mobile Load)

- **NEVER** run `npx remotion render`, `npx remotion studio`, headless Chromium, or heavy local GPU renders on this Android device.
- Only edit source/scripts locally, verify with:
  - `node ./node_modules/esbuild/bin/esbuild src/index.ts --bundle ...`
  - `node ./node_modules/typescript/bin/tsc --noEmit`
- Update `.github/workflows/render-video.yml` (`COMP` default + audio case if applicable), commit, and push to `origin main` so **GitHub Actions** renders the final MP4 in the cloud.
