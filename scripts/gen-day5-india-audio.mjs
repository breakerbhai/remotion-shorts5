// Generates src/videos/day5india/voRms.ts (exact audio-locked frame count + per-frame RMS envelope)
// and synthesizes matching stereo cinematic military SFX bed public/audio/day5_india_ki_fauj_sfx.wav
// from public/audio/day5_india_ki_fauj.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const MP3_PATH = path.resolve("public/audio/day5_india_ki_fauj.mp3");
const VORMS_PATH = path.resolve("src/videos/day5india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day5_india_ki_fauj_sfx.wav");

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
const exactDurationSec = totalDecSamples / decRate;
const totalFrames = Math.ceil(exactDurationSec * FPS);
const samplesPerFrame = decRate / FPS;

const rawRms = [];
let maxRms = 0;
for (let f = 0; f < totalFrames; f++) {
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
const voRmsSource = `// Auto-extracted per-frame voiceover RMS envelope (${totalFrames} frames @ ${FPS}fps = ${exactDurationSec.toFixed(3)}s)
// Dynamically synced from public/audio/day5_india_ki_fauj.mp3 for talk() lip-sync.
export const DAY5_AUDIO_DURATION_SEC = ${exactDurationSec.toFixed(6)};
export const DAY5_EXACT_FRAMES = ${totalFrames};
export const DAY5_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay5VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY5_VO_RMS.length - 1, Math.round(frame)));
  return DAY5_VO_RMS[idx] ?? 0;
}
`;
fs.writeFileSync(VORMS_PATH, voRmsSource, "utf8");
console.log(
  `Generated ${VORMS_PATH} (${totalFrames} frames, exactDuration=${exactDurationSec.toFixed(4)}s, maxRms=${maxRms.toFixed(4)})`
);

// 2. Synthesize matching stereo SFX bed at exact audio duration
const SR = 44100;
const SAMPLES = Math.floor(SR * exactDurationSec);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261223;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

let windLP = 0;
let jetLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  windLP = windLP * 0.992 + n * 0.008;
  jetLP = jetLP * 0.96 + n * 0.04;
  let mixL = windLP * 0.14;
  let mixR = windLP * 0.13;

  // Scene 1 (0 - 8.80s): Golden Jasoos stealth sonar + twin Su-57 Russian jet flyby roars
  if (t < 8.8) {
    const pingCycle = t % 1.4;
    if (pingCycle < 0.24 && t < 3.6) {
      const ping = Math.sin(2 * Math.PI * 1080 * pingCycle) * Math.exp(-pingCycle * 13) * 0.16;
      mixL += ping;
      mixR += ping;
    }
    // Jet flyby 1 (2.0s..5.0s) & Jet flyby 2 (5.0s..8.2s)
    for (const [jStart, jDur, panDir] of [
      [1.8, 3.2, 1],
      [4.9, 3.3, -1],
    ]) {
      if (t >= jStart && t < jStart + jDur) {
        const u = (t - jStart) / jDur;
        const env = Math.sin(u * Math.PI);
        const doppler = Math.sin(2 * Math.PI * (240 - u * 135) * t) * 0.08 * env;
        const roar = (jetLP * 1.6 + windLP * 1.2) * env * 0.45 + doppler;
        const panL = panDir > 0 ? 1 - u * 0.55 : 0.45 + u * 0.55;
        const panR = 1.45 - panL;
        mixL += roar * panL;
        mixR += roar * panR;
      }
    }
    // Crisp percussive tactical beat
    const bt = t % 0.55;
    const drum = Math.sin(2 * Math.PI * (54 + 24 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9) * 0.28;
    mixL += drum;
    mixR += drum;
  }

  // Scene 2 (8.80 - 16.40s): Creator update subtle tension drone + subdued tech pulse
  if (t >= 8.8 && t < 16.4) {
    const dt = t - 8.8;
    const pad = Math.sin(2 * Math.PI * 110 * t) * 0.07 + Math.sin(2 * Math.PI * 164.81 * t) * 0.04;
    const tick = dt % 0.8;
    const pulse = tick < 0.08 ? Math.sin(2 * Math.PI * 660 * tick) * Math.exp(-tick * 36) * 0.12 : 0;
    mixL += pad + pulse;
    mixR += pad + pulse * 0.92;
  }

  // Scene 3 (16.40 - 25.47s): QR Support clean warm pulse & uplifting chord
  if (t >= 16.4 && t < 25.47) {
    const dt = t - 16.4;
    const chimeT = dt % 2.2;
    const chime =
      chimeT < 0.45
        ? (Math.sin(2 * Math.PI * 523.25 * chimeT) + Math.sin(2 * Math.PI * 659.25 * chimeT) * 0.6) *
          Math.exp(-chimeT * 6.5) *
          0.11
        : 0;
    const bass = Math.sin(2 * Math.PI * 130.81 * t) * 0.08;
    mixL += bass + chime;
    mixR += bass + chime;
  }

  // Scene 4 (25.47 - 31.47s): Tallest Donor Board crane reveal brass swell + crown shimmer
  if (t >= 25.47 && t < 31.47) {
    const dt = t - 25.47;
    const u = Math.min(1, dt / 6.0);
    const swell =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220 * t) * 0.7 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.45) *
      (0.06 + 0.11 * u);
    const bt = dt % 0.65;
    const drum = Math.sin(2 * Math.PI * (52 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 8.5) * 0.3;
    mixL += swell + drum;
    mixR += swell + drum;
  }

  // Scene 5 (31.47 - end): Emergency 5,000 Likes Finale + Su-57 circle roar + JAI HIND impact slam
  if (t >= 31.47) {
    const dt = t - 31.47;
    const u = Math.min(1, dt / Math.max(0.5, exactDurationSec - 31.47));
    const bt = dt % 0.45;
    const drum =
      Math.sin(2 * Math.PI * (58 + 32 * Math.exp(-bt * 22)) * bt) *
      Math.exp(-bt * 9.5) *
      (0.32 + 0.16 * u);
    const jetSwirl = (jetLP * 1.4 + windLP) * (0.28 + 0.12 * Math.sin(dt * 2.4));
    const anthem =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.75 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.55) *
      (0.08 + 0.09 * u);
    mixL += drum + jetSwirl * 0.75 + anthem;
    mixR += drum + jetSwirl * 0.85 + anthem;

    // JAI HIND impact slam around t = 35.53s (frame 1066)
    const impactT = exactDurationSec - 1.0;
    if (t >= impactT) {
      const it = t - impactT;
      const slam =
        Math.sin(2 * Math.PI * (64 * Math.exp(-it * 3) + 30) * it) * Math.exp(-it * 3.2) * 0.72;
      mixL += slam;
      mixR += slam;
    }
  }

  left[i] = Math.max(-0.95, Math.min(0.95, mixL));
  right[i] = Math.max(-0.95, Math.min(0.95, mixR));
}

const dataBytes = SAMPLES * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
buf.write("WAVE", 8);
buf.write("fmt ", 12);
buf.writeUInt32LE(16, 16);
buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24);
buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32);
buf.writeUInt16LE(16, 34);
buf.write("data", 36);
buf.writeUInt32LE(dataBytes, 40);

for (let i = 0; i < SAMPLES; i++) {
  buf.writeInt16LE(Math.round(left[i] * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(right[i] * 32767), 44 + i * 4 + 2);
}

fs.writeFileSync(SFX_PATH, buf);
console.log(
  `Generated ${SFX_PATH} (${(buf.length / 1024 / 1024).toFixed(2)} MB, ${exactDurationSec.toFixed(4)}s)`
);
