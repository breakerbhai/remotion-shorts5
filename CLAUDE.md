# CLAUDE.md — Remotion Shorts

## Primary Video Creation Skill
- **Primary Skill:** `.agents/skills/segment-zero-style/SKILL.md` — Use as the primary specification for every Short, Reel, story episode, and 30 Days Challenge video (2D cartoon expression sheets + 3D voxel-diorama `bg.png`/`fg.png` parallax layers, `Montserrat` 900 yellow/white `words.json` captions, `DAY N` + progress chip header, kinetic `MoneyPop`/`PopupCard`/`ZoomPunch`/`Shake`/`Flash`/`whip` transitions, and Hinglish structure).
- **Supporting Skills:** `.agents/skills/cinema-3d-director/SKILL.md`, `.agents/skills/remotion-best-practices/SKILL.md`, and `.agents/skills/react-three-fiber-3d/SKILL.md`.

## Cloud Render Only
- **NEVER** run `npx remotion preview`, `npx remotion render`, or headless Chromium locally on this Android phone.
- Verify via `esbuild` + `tsc --noEmit` and push to `origin main` for **GitHub Actions** cloud rendering.
