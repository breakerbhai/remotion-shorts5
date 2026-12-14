---
name: cinema-3d-director
description: Signature 2.5D Hybrid Stylized Toon aesthetic for 1080x1920 Remotion + R3F shorts: 2D thick-outlined stick-limb aviator host composited in a soft-focus stylized 3D world with bold yellow/white top headers, lower-third outlined captions, and cloud-only rendering.
---

# Cinema 3D Director — 2.5D Hybrid Stylized Toon System

Combines `remotion-best-practices` (`../remotion-best-practices/SKILL.md`) and `react-three-fiber` (`../react-three-fiber-3d/SKILL.md`) with our signature **2.5D Hybrid Stylized Toon Aesthetic** for `1080x1920` (`9:16`) animated shorts.

## 1. 2.5D Hybrid Character + 3D World Architecture

- **Protagonist (`2D Crisp Cutout Rig`):**
  - **NEVER** build the main character as a realistic 3D human.
  - Render the host as a clean 2D thick-outlined cartoon character (`#111111` ink lines, `4px` stroke weight) facing the camera in the foreground:
    - Round cream/peach head with clean `0.008m+` layer clearance (zero Z-fighting).
    - Brown leather aviator helmet with cyan-tinted goggles resting cleanly on the forehead.
    - Expressive 2D eyes (normal, happy `^ ^`, shocked `O O`) with natural blink timing.
    - Lip-synced 2D mouth shapes synced deterministically via `useCurrentFrame()`.
    - Teal-blue overcoat (`#3d7a8a`), yellow-and-brown striped scarf fluttering in the wind, and thin black stick arms & legs (`Line2` / capsule limbs) with white cartoon hands.
- **Background World (`Stylized 3D with Soft Depth-of-Field`):**
  - Build environments (dirt roads with tire tracks, stylized WWII tanks, vintage steam trains, autumn/pine trees, red-and-white railway barrier gates) in stylized 3D (`MeshStandardMaterial` + subtle procedural surface texture/shading, never plain flat boxes).
  - Light with warm golden-hour sunlight, soft `2048x2048` shadows, `ACESFilmicToneMapping`, atmospheric haze (`THREE.FogExp2`), and subtle background depth-of-field blur so the crisp 2D character pops cleanly in front.

## 2. Exact 9:16 Framing & Stage Layout (`1080x1920`)

- **Wide Portrait Frustum:** Use `fov` between `52` and `58` on `PerspectiveCamera` (`aspect = 0.5625`), maintaining at least `15%` bounding-box margin on all edges so vehicles, trains, props, and explosions never crop off-screen.
- **Foreground (`z = +1.5` to `+2.5`):** Host character stands in the lower-center/foreground (`55%` to `75%` of frame height) gesturing, holding floating UI/editor cards above their head, or reacting in shock to background action.
- **Midground (`z = -4` to `-12`):** Action happens clearly behind the host (e.g., tank firing a glowing golden blast with shockwave rings, steam train passing on tracks, railway gate lowering, or background crowd cheering).
- **Transitions:** Use fast directional motion-blur whip-pans (`6–8` frames) between scenes.
- **Determinism:** Drive every animation, particle, camera path, lip-sync frame, and whip-pan purely from `useCurrentFrame()`.

## 3. Signature Typography & Overlays (`Overlays.tsx`)

- **Top Hook Title (`top: 8%`):** Heavy condensed uppercase display font with thick black outline + drop shadow—top label in crisp white (`DAY`, `Comment`) and hero number/keyword in bright yellow (`#FFE600`: `30`, `59M`, `$10K+`, `ZERO`).
- **Lower-Third Captions (`bottom: 18%`):** Centered clean white sans-serif text with heavy black stroke (`-webkit-text-stroke` / layered shadow) and generous word spacing (`gap: 14px`), synced word-by-word to narration.
- **Floating Prop Cards:** When explaining tools/steps, render dark-mode UI panels or badges (`CODED SHORTS` style) that smoothly scale/pop into the character's raised hands.

## 4. Cloud Render Only (Zero Local Mobile Load)

- **NEVER** run `npx remotion render`, `npx remotion studio`, or headless Chromium locally on this Android device.
- Verify locally using `esbuild` + `tsc --noEmit`, then commit and push to `origin main` so **GitHub Actions** renders the MP4 in the cloud.
