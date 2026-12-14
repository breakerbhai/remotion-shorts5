# Remotion Shorts Project Instructions

## Primary Video Creation Skill
- **Primary Skill:** `.agents/skills/segment-zero-style/SKILL.md` — Always follow this skill first for any Short, Reel, story video, "30 Days Challenge" episode, or "same style as before" video (`1080x1920`, `30fps`, 2D cartoon narrator + 3D-diorama parallax layers, `Montserrat` 900 yellow/white word-by-word captions from `words.json`, `DAY N` + progress chip header, kinetic `MoneyPop`/`PopupCard`/`ZoomPunch`/`Shake`/`Flash`/`whip` transitions, and Hinglish script structure).
- **Supporting Skills:** `.agents/skills/cinema-3d-director/SKILL.md`, `.agents/skills/remotion-best-practices/SKILL.md`, and `.agents/skills/react-three-fiber-3d/SKILL.md` when building custom R3F 2.5D/3D scenes.

## Critical Mobile Hardware Rule (Cloud Render Only)
- **NEVER** run `npx remotion preview`, `npx remotion render`, or headless Chromium locally on this Android phone.
- Always verify locally with `esbuild` + `tsc --noEmit`, then commit and push to `origin main` so **GitHub Actions** renders the MP4 in the cloud.
