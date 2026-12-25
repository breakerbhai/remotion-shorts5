// Generates src/videos/day8india/voRms.ts (exact 51.00s / 1530 frames @ 30fps RMS envelope)
// and synthesizes matching 5-beat stereo SFX bed public/audio/day8_digital_army_sfx.wav
// from public/audio/day8_digital_army.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 1530; // Exact 51.00s @ 30fps
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS; // 51.000s
const MP3_PATH = path.resolve("public/audio/day8_digital_army.mp3");
const VORMS_PATH = path.resolve("src/videos/day8india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day8_digital_army_sfx.wav");

if (!fs.existsSync(MP3_PATH)) {
  throw new Error(`Missing voiceover audio: ${MP3_PATH}`);
}

// 1. Decode exact PCM from MP3 at 48kHz mono for frame-exact RMS extraction
const pcmBuf = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", MP3_PATH, "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1"],
  { maxBuffer: 64 * 1024 * 1024 }
);

const decRate = 48000;
const totalDecSamples = Math.floor(pcmBuf.length / 2);
const sourceDurationSec = totalDecSamples / decRate;
const samplesPerFrame = decRate / FPS; // 1600

const rawRms = [];
let maxRms = 0;
for (let f = 0; f < TARGET_FRAMES; f++) {
  const s0 = Math.floor(f * samplesPerFrame);
  const s1 = Math.min(totalDecSamples, Math.floor((f + 1) * samplesPerFrame));
  let sumSq = 0;
  for (let i = s0; i < s1; i++) {
    const v = pcmBuf.readInt16LE(i * 2) / 32768;
    sumSq += v * v;
  }
  const r = s1 > s0 ? Math.sqrt(sumSq / (s1 - s0)) : 0;
  rawRms.push(r);
  if (r > maxRms) maxRms = r;
}

const normScale = maxRms > 0 ? 1 / (maxRms * 0.85) : 1;
const normalizedRms = rawRms.map((r) => {
  const v = Math.min(1, Math.max(0, r * normScale));
  return Number(v.toFixed(3));
});

fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
const voRmsSource = `// Auto-extracted per-frame voiceover RMS envelope (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(2)}s)
// Synced from public/audio/day8_digital_army.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY8_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY8_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY8_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY8_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay8VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY8_VO_RMS.length - 1, Math.round(frame)));
  return DAY8_VO_RMS[idx] ?? 0;
}
`;
fs.writeFileSync(VORMS_PATH, voRmsSource, "utf8");
console.log(
  `Generated ${VORMS_PATH} (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(2)}s, source=${sourceDurationSec.toFixed(4)}s, maxRms=${maxRms.toFixed(4)})`
);

// 2. Synthesize 5-beat stereo SFX bed at exact 51.00s duration
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261225;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

let windLP = 0;
let rumbleLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  windLP = windLP * 0.992 + n * 0.008;
  rumbleLP = rumbleLP * 0.968 + n * 0.032;
  let mixL = windLP * 0.14;
  let mixR = windLP * 0.13;

  // BEAT 1 (0.00 - 9.00s | frames 0..270): Hero Hook -> 5,000 Likes Pop -> Russia Ally Entry
  if (t < 9.0) {
    const bt = t % 0.5;
    const warDrum =
      Math.sin(2 * Math.PI * (58 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.5) * 0.24;
    const heroPad =
      (Math.sin(2 * Math.PI * 73.42 * t) + Math.sin(2 * Math.PI * 110 * t) * 0.55) * 0.09;
    mixL += warDrum + heroPad;
    mixR += warDrum + heroPad;

    // Frame 90 (3.00s): 5,000 LIKES DONE! bright spring pop chime
    if (t >= 3.0 && t < 3.65) {
      const pt = t - 3.0;
      const pop =
        (Math.sin(2 * Math.PI * (520 + pt * 820) * pt) * 0.24 +
          Math.sin(2 * Math.PI * 1046.5 * pt) * 0.18) *
        Math.exp(-pt * 7.5);
      mixL += pop;
      mixR += pop;
    }

    // Frame 150 (5.00s): Russia entry dust plume + heavy convoy boom + brass chord
    if (t >= 5.0) {
      const rt = t - 5.0;
      const impact =
        rt < 1.35
          ? Math.sin(2 * Math.PI * (68 * Math.exp(-rt * 3.8) + 32) * rt) * Math.exp(-rt * 3.2) * 0.48
          : 0;
      const convoyRumble = rumbleLP * (0.24 + 0.12 * Math.sin(rt * 3.0));
      const allyBrass =
        (Math.sin(2 * Math.PI * 146.83 * t) + Math.sin(2 * Math.PI * 220 * t) * 0.7) *
        Math.min(1, rt * 1.4) *
        0.1;
      mixL += impact + convoyRumble * 0.94 + allyBrass;
      mixR += impact + convoyRumble * 1.06 + allyBrass;
    }
  }

  // BEAT 2 (9.00 - 17.00s | frames 270..510): Fast Whip-Pan + Heavy 3-Nation Enemy Ridge
  if (t >= 9.0 && t < 17.0) {
    const dt = t - 9.0;
    const whip =
      dt < 0.45 ? rumbleLP * Math.sin((dt / 0.45) * Math.PI) * 0.75 : 0;
    const pingT = dt % 0.72;
    const radar =
      pingT < 0.22 ? Math.sin(2 * Math.PI * 1140 * pingT) * Math.exp(-pingT * 14) * 0.19 : 0;
    const tensionDrone =
      (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 82.41 * t) * 0.55) * 0.13;
    const smokeHiss = rumbleLP * 0.22;
    mixL += whip + radar + tensionDrone + smokeHiss;
    mixR += whip * 0.85 + radar * 0.9 + tensionDrone + smokeHiss;
  }

  // BEAT 3 (17.00 - 27.00s | frames 510..810): Tank Roll + Turret Lock + @asifrider.12 Hatch Reveal
  if (t >= 17.0 && t < 27.0) {
    const dt = t - 17.0;
    // Diesel engine & heavy tread clatter
    const diesel =
      (Math.sin(2 * Math.PI * 42 * t) * 0.15 + Math.sin(2 * Math.PI * 84 * t) * 0.08) +
      rumbleLP * 0.25;
    const treadT = dt % 0.18;
    const treadClank =
      dt < 3.6
        ? Math.sin(2 * Math.PI * 240 * treadT) * Math.exp(-treadT * 34) * 0.14
        : 0;
    // Hatch pop + salute chime at ~18.5s (frame 555)
    let hatchPop = 0;
    if (t >= 18.45 && t < 19.25) {
      const ht = t - 18.45;
      hatchPop =
        Math.sin(2 * Math.PI * (340 + ht * 460) * ht) * Math.exp(-ht * 8.0) * 0.28 +
        Math.sin(2 * Math.PI * 880 * ht) * Math.exp(-ht * 6.0) * 0.14;
    }
    const heroBrass =
      (Math.sin(2 * Math.PI * 130.81 * t) + Math.sin(2 * Math.PI * 196 * t) * 0.65) * 0.09;
    mixL += diesel + treadClank + hatchPop + heroBrass;
    mixR += diesel + treadClank * 0.9 + hatchPop + heroBrass;
  }

  // BEAT 4 (27.00 - 38.00s | frames 810..1140): BrahMos + S-400 + 16,000+ Army Pullback
  if (t >= 27.0 && t < 38.0) {
    const dt = t - 27.0;
    const bt = dt % 0.44;
    const pulseDrum =
      Math.sin(2 * Math.PI * (60 + 28 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.26;
    const powerChord =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220 * t) * 0.7 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.5) *
      0.085;
    let cue = 0;
    if (dt < 0.7) {
      // BrahMos surge
      cue = Math.sin(2 * Math.PI * (320 + dt * 520) * dt) * Math.exp(-dt * 4.2) * 0.22;
    } else if (t >= 29.5 && t < 30.2) {
      // S-400 shield ping
      const st = t - 29.5;
      cue = Math.sin(2 * Math.PI * 987.77 * st) * Math.exp(-st * 6.5) * 0.18;
    }
    mixL += pulseDrum + powerChord + cue;
    mixR += pulseDrum + powerChord + cue;
  }

  // BEAT 5 (38.00 - 51.00s | frames 1140..1530): Agni-5 Locked -> Ending Dual CTA & Jai Hind Slam
  if (t >= 38.0) {
    const dt = t - 38.0;
    const bt = dt % 0.40;
    const fadeTail = t > 50.2 ? Math.max(0.12, 1 - (t - 50.2) / 0.8) : 1.0;
    const urgentDrum =
      Math.sin(2 * Math.PI * (64 + 30 * Math.exp(-bt * 19)) * bt) *
      Math.exp(-bt * 9.0) *
      0.28 *
      fadeTail;
    // Heavy metallic lock-clamp at 38.0s (frame 1140)
    const lockClank =
      dt < 0.6
        ? Math.sin(2 * Math.PI * 190 * dt) * Math.exp(-dt * 9.5) * 0.36
        : 0;
    // Lock warning tick during 38.0 - 45.0s
    const tickT = dt % 0.25;
    const lockTick =
      t < 45.0 && tickT < 0.045
        ? Math.sin(2 * Math.PI * 1320 * tickT) * Math.exp(-tickT * 42) * 0.12
        : 0;
    // Heroic ending swell at 45.0 - 51.0s (frames 1350..1530)
    const finaleBrass =
      t >= 45.0
        ? (Math.sin(2 * Math.PI * 130.81 * t) +
            Math.sin(2 * Math.PI * 196.0 * t) * 0.78 +
            Math.sin(2 * Math.PI * 261.63 * t) * 0.56) *
          0.11 *
          fadeTail
        : (Math.sin(2 * Math.PI * 65.41 * t) + Math.sin(2 * Math.PI * 130.81 * t) * 0.45) * 0.1;

    // Final Jai Hind impact slam at 50.4s
    const finalSlam =
      t >= 50.4
        ? Math.sin(2 * Math.PI * (76 * Math.exp(-(t - 50.4) * 3.5) + 34) * (t - 50.4)) *
          Math.exp(-(t - 50.4) * 3.5) *
          0.62
        : 0;

    mixL += urgentDrum + lockClank + lockTick + finaleBrass + finalSlam;
    mixR += urgentDrum + lockClank + lockTick + finaleBrass + finalSlam;
  }

  left[i] = Math.tanh(mixL);
  right[i] = Math.tanh(mixR);
}

// Write 16-bit PCM Stereo WAV
const dataBytes = SAMPLES * 4;
const wav = Buffer.alloc(44 + dataBytes);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataBytes, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataBytes, 40);

for (let i = 0; i < SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  wav.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  wav.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}

fs.writeFileSync(SFX_PATH, wav);
console.log(`Generated ${SFX_PATH} (${TARGET_DURATION_SEC.toFixed(2)}s, ${SAMPLES} stereo samples)`);
