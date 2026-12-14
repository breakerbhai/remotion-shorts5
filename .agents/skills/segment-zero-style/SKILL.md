---
name: segment-zero-style
description: Creates high-energy 9:16 vertical "storytelling" shorts in the Segment Zero / Ricks Clips style using Remotion (React) - a flat 2D cartoon narrator over 3D-diorama backgrounds, huge yellow word-by-word captions, kinetic typography, zoom/shake/flash transitions, popup cards and screen-recording inserts, with Hinglish ElevenLabs voiceover. Use this skill whenever the user asks for a Short, Reel, story video, "30 Days Challenge" episode, animated narrator video, caption-synced motion graphics, or says "same style as before" - even if they do not name Remotion or the style.
---

# Segment Zero Style - Vertical Story Video

Ek reusable recipe jo har episode ko same look, same rhythm aur same code structure deti hai.
Input: ek **script** (Hinglish) + **voiceover mp3**. Output: ek **1080x1920 MP4**.

---

## 0. Quick Rules (hamesha follow karo)

| Item | Value |
|---|---|
| Format | 9:16, 1080 x 1920 |
| FPS | 30 |
| Length | 45-75 sec (hook 3 sec ke andar) |
| Language | Hinglish (Hindi in Latin script) |
| Captions | 2-3 words max at a time, word-by-word sync |
| Cut speed | Har 1.5-3 sec me visual change |
| Framework | Remotion + TypeScript |
| Voice | ElevenLabs (eleven v3), slow/clear pace |

Kabhi mat karo: lambe caption sentences, 4 sec se zyada ek hi static frame, thin/light fonts, caption ko safe-area ke bahar rakhna.

---

## 1. Visual Language

### 1.1 Character (narrator)
- Flat 2D cartoon, simple round head, thick dark outline, big expressive eyes.
- Fixed outfit/prop (jaise aviator cap + scarf). **Har episode me same design**.
- Alag-alag **expression sheets** transparent PNG me: `neutral, excited, shocked, angry, sad, smug, laughing, pointing, thinking, facepalm`.
- Alag **poses**: `idle, pointing-left, pointing-right, arms-up, walking (2 frames), sitting`.
- Side characters (customers, seth, friends) same flat style me, chhote size.

### 1.2 Backgrounds
- 3D-diorama / voxel-toy look: bright saturated colors, soft shadows, tilt-shift depth.
- Har scene ka alag background (factory, road, toto, shop, home, party).
- Rule: background me **blue sky ya warm sunset** palette; subject centre me, neeche 30% area captions ke liye saaf.
- 2 layers minimum: `bg.png` (far) aur `fg.png` (near, optional grass/railing/props) - parallax ke liye.

### 1.3 Color + Type
```ts
export const THEME = {
  yellow: "#FFE600",   // main caption + number highlight
  white: "#FFFFFF",
  outline: "#1A1A1A",  // text stroke
  accent: "#FF3B30",   // danger / loss
  green: "#2ECC71",    // profit / earning
  cardBg: "#14213D",
  cardBorder: "#FFE600",
};
export const FONT = "Montserrat"; // weight 900, uppercase for big words
```
- Caption: Montserrat 900, ~92-110px, yellow fill, 10-12px black stroke, hard drop shadow.
- Active word: yellow + scale 1.15. Baaki words white.
- Position: bottom-third (y ~ 62-72% of height).

### 1.4 Header Elements
- Top: **DAY N** (huge, 3D-looking yellow ya white with black stroke), saath chhota `0N / REAL STORY` tag.
- Money numbers (₹700, ₹30,000) kinetic text: pop-in, thoda overshoot, green/red color.
- Progress chip: `₹700 / ₹30,000` bar jo har episode me update hota hai.

---

## 2. Project Structure

```
episode-XX/
├── public/
│   ├── audio/voice.mp3
│   ├── audio/sfx/{whoosh,pop,impact,cash,riser}.mp3
│   ├── characters/{neutral,excited,shocked,...}.png
│   ├── sidechars/*.png
│   ├── bg/{scene1_bg.png,scene1_fg.png,...}
│   ├── cards/*.png            # popup card art / screen recordings
│   └── words.json             # word-level timestamps
├── src/
│   ├── Root.tsx               # Composition 1080x1920@30
│   ├── theme.ts
│   ├── script.ts              # scenes + beats (single source of truth)
│   ├── components/
│   │   ├── Scene.tsx          # bg + fg + character + camera
│   │   ├── Character.tsx      # expression switch + bob + squash/stretch
│   │   ├── Captions.tsx       # reads words.json
│   │   ├── DayTitle.tsx
│   │   ├── MoneyPop.tsx
│   │   ├── PopupCard.tsx
│   │   ├── Flash.tsx / Shake.tsx / ZoomPunch.tsx
│   │   └── Transition.tsx
│   └── lib/{timing.ts, easing.ts}
└── package.json
```

`script.ts` hi episode ka dimaag hai. Code logic same rehta hai, sirf script + assets badalte hain.

---

## 3. Workflow (step by step)

### Step 1 - Script likho (Hinglish)
Structure:
1. **HOOK (0-3s)**: shocking claim / number. Ex: "Maine sirf ₹700 kamaye 13 ghante me."
2. **SETUP (3-12s)**: challenge ka context, Day number.
3. **STORY BEATS (12-50s)**: 4-6 chhote scenes, har ek me ek emotion + ek twist.
4. **PAYOFF (50-60s)**: result number (earned / total / remaining).
5. **CTA + CLIFFHANGER (last 8s)**: "Comment karo ZERO" ya "Kal Day N+1 me dekhna..."

Ek sentence = max 8-10 words. Short punchy lines.

### Step 2 - Voiceover (ElevenLabs)
- Model: eleven v3, deep male Hinglish voice.
- Pace slow rakho (pehla version fast tha - speed ~0.9, emotions tags jaise `[excited]`, `[whispers]`).
- Numbers ko words me likho jahan pronunciation galat aaye ("saat sau rupaye").
- Output: `public/audio/voice.mp3`.

### Step 3 - Word timestamps
ElevenLabs forced alignment ya Whisper se `words.json`:
```json
[{ "word": "Maine", "start": 0.12, "end": 0.38 }, ...]
```
Captions isi se chalte hain. Hardcode timing kabhi nahi.

### Step 4 - Scene plan (`script.ts`)
```ts
export type Beat = {
  at: number;            // seconds
  expression: Expr;      // character face
  camera?: "punch" | "pan-left" | "pan-right" | "shake" | "zoom-out";
  sfx?: "whoosh" | "pop" | "impact" | "cash" | "riser";
  popup?: { type: "money" | "card" | "image"; text?: string; src?: string };
  flash?: boolean;
};

export type SceneDef = {
  id: string;
  start: number; end: number;
  bg: string; fg?: string;
  side?: string[];       // side characters
  title?: string;        // "DAY 1"
  beats: Beat[];
  transition: "whip" | "flash" | "zoom" | "glitch" | "cut";
};
```
Har scene me kam se kam **3 beats** (expression ya camera change) honi chahiye.

### Step 5 - Assets generate karo (AI image tool)
Character: ek **character sheet** prompt, phir alag expressions (same seed/reference image use karo taaki design na badle).

Character prompt template:
> flat 2D cartoon character, thick black outline, round white head, big expressive eyes, brown aviator cap with goggles, yellow scarf, teal vest, full body, front view, transparent background, [EXPRESSION], clean vector look, no shading

Background prompt template:
> 3D voxel diorama style, bright saturated colors, tilt-shift miniature look, [LOCATION], soft shadows, empty centre space for character, vertical 9:16, no text, no people

Rules: text/logo kabhi AI image me nahi (code me daalo), transparent PNG ke liye background remove run karo, sab assets 2x resolution (2160 wide).

### Step 6 - Compose in Remotion
Core components ka behaviour:

**Character.tsx**
- Idle bob: `y = sin(frame/8) * 6`
- Squash & stretch on pop-in: scale `1.0 -> 1.15/0.9 -> 1.0` in 8 frames (spring, damping 12).
- Expression change = hard swap + 3-frame scale punch.
- Lip-flap optional: mouth open/close by word timing (2 mouth PNGs).

**Captions.tsx**
```tsx
const t = frame / fps;
const group = words.filter(w => w.start <= t + 0.05).slice(-3); // 2-3 words
// active word = the one with start <= t < end
// style: yellow, scale spring on word start, stroke 10px black
```

**ZoomPunch.tsx**: scale 1 -> 1.12 in 4 frames, back in 10 (beat pe).
**Shake.tsx**: random translate +-12px, 6 frames, decay.
**Flash.tsx**: white overlay opacity 0.9 -> 0 in 6 frames.
**Transition.tsx**: `whip` = horizontal motion blur slide, `flash` = white cut, `zoom` = scale 1 -> 2.5 + blur then next scene.
**PopupCard.tsx**: yellow-bordered rounded card (like "CODED SHORTS" skill card), slides from side with overshoot, slight rotation (-4 deg), stays 2 sec, exits with scale-down.
**MoneyPop.tsx**: number counts up (0 -> 700) with ease-out, green, huge, with `cash` sfx.

### Step 7 - Audio mix
- Voice: 0 dB reference.
- Background music: -22 dB, low-fi/cinematic, ducked -6 dB more under voice.
- SFX: whoosh on every transition, pop on every popup, impact on every camera punch (-12 dB).
- Use `<Audio>` with `volume` callback for ducking.

### Step 8 - Verify & Cloud Render (CRITICAL MOBILE OVERRIDE)
- **CRITICAL MOBILE RULE:** Never run `npx remotion preview`, `npx remotion render`, or headless Chromium locally on this Android phone.
- Always verify locally via `esbuild` bundle + `tsc --noEmit`:
  ```bash
  node ./node_modules/esbuild/bin/esbuild src/index.ts --bundle --platform=browser --format=esm --outfile=out/.esbuild-check.js --loader:.tsx=tsx --loader:.ts=ts --external:react --external:react-dom --external:remotion --external:three --external:@react-three/fiber --external:@remotion/three --external:postprocessing && rm -f out/.esbuild-check.js
  node ./node_modules/typescript/bin/tsc --noEmit
  ```
- Register the composition (`1080x1920`, `30fps`), update `.github/workflows/render-video.yml` if needed, and push to `origin main` (`git add . && git commit -m "..." && git push`) so **GitHub Actions** renders the final MP4 (`Day{N}_Final.mp4` / `out/final_cloud_render.mp4`) in the cloud.

---

## 4. Pacing Cheatsheet

| Time | Kya hona chahiye |
|---|---|
| 0-1s | Bada number/title + character direct camera ko dekhta hai |
| 1-3s | Hook sentence, ek zoom punch + whoosh |
| Har 2s | Koi ek change: expression, camera, popup, ya scene |
| Har 8-10s | Bada pattern interrupt: flash, glitch, ya naya location |
| Last 5s | Cliffhanger text + character ka reaction shot |

---

## 5. Quality Checklist (render se pehle)

- [ ] Hook 3 sec ke andar clear hai
- [ ] Captions voice ke saath exact sync hain (visually check 3 jagah)
- [ ] Captions safe area me hain (top 150px aur bottom 250px me UI overlap nahi)
- [ ] Character ka design pichhle episode jaisa hai
- [ ] Har numbers wala moment visually highlighted hai
- [ ] Koi frame 4 sec se zyada static nahi
- [ ] Audio clipping nahi, music voice ko dabati nahi
- [ ] Final length target ke andar, file < 100 MB
- [ ] Cloud-rendered MP4 verified after GitHub Actions completes

---

## 6. Episode Template (copy-paste)

```
EPISODE: Day __
HEADER: 0_ / REAL STORY
HOOK: ______________________
STORY BEATS:
  1. location / emotion / twist
  2.
  3.
  4.
NUMBERS: earned ₹___ | total ₹___ / ₹30,000 | remaining ₹___
CTA: ______________________
CLIFFHANGER: Day __ me ______
```

---

## 7. Agar kuch break ho jaye

- **Caption sync off**: `words.json` ka offset check karo (audio start silence).
- **Character edges kharab**: background removal dobara, 2px feather.
- **Render slow**: PNG ko compress karo, `--concurrency` badhao, blur effects kam karo.
- **Style drift (character badal gaya)**: reference image + same seed use karke regenerate karo.
