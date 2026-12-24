// Generates src/videos/day7india/voRms.ts (exact 64.00s / 1920 frames @ 30fps RMS envelope)
// and synthesizes matching stereo cinematic military SFX bed public/audio/day7_digital_army_sfx.wav
// from public/audio/day7_digital_army.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 1920; // Exact 64.00s composition length
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS; // 64.000s
const MP3_PATH = path.resolve("public/audio/day7_digital_army.mp3");
const VORMS_PATH = path.resolve("src/videos/day7india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day7_digital_army_sfx.wav");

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
// Dynamically synced from public/audio/day7_digital_army.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY7_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY7_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY7_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY7_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay7VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY7_VO_RMS.length - 1, Math.round(frame)));
  return DAY7_VO_RMS[idx] ?? 0;
}
`;
fs.writeFileSync(VORMS_PATH, voRmsSource, "utf8");
console.log(
  `Generated ${VORMS_PATH} (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(2)}s, source=${sourceDurationSec.toFixed(4)}s, maxRms=${maxRms.toFixed(4)})`
);

// 2. Synthesize matching stereo SFX bed at exact 64.00s duration
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20270707;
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
  let mixL = windLP * 0.13;
  let mixR = windLP * 0.12;

  // Scene 1 (0.00 - 15.00s): Emergency Klaxon + Camp Rifle Lock + Rally Drum
  if (t < 15.0) {
    if (t < 3.0) {
      const kCycle = t % 0.62;
      if (kCycle < 0.34) {
        const freq = 750 - kCycle * 310;
        const klaxon = Math.sin(2 * Math.PI * freq * kCycle) * Math.exp(-kCycle * 4.5) * 0.22;
        mixL += klaxon;
        mixR += klaxon * 0.94;
      }
    }
    if (t >= 3.2 && t < 6.0) {
      const clickT = (t - 3.2) % 0.55;
      if (clickT < 0.045) {
        const click = Math.sin(2 * Math.PI * 1650 * clickT) * Math.exp(-clickT * 58) * 0.16;
        mixL += click;
        mixR += click;
      }
    }
    const bt = t % 0.5;
    const drum = Math.sin(2 * Math.PI * (55 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.5) * 0.25;
    mixL += drum;
    mixR += drum;
  }

  // Scene 2 (15.00 - 25.00s): BrahMos + S-400 Radar + Jasoos Mission Brief Slam (21.2s)
  if (t >= 15.0 && t < 25.0) {
    const dt = t - 15.0;
    const brass =
      (Math.sin(2 * Math.PI * 110 * t) +
        Math.sin(2 * Math.PI * 164.81 * t) * 0.65 +
        Math.sin(2 * Math.PI * 220 * t) * 0.42) *
      0.08;
    const bt = dt % 0.52;
    const drum = Math.sin(2 * Math.PI * (52 + 22 * Math.exp(-bt * 17)) * bt) * Math.exp(-bt * 8.5) * 0.26;
    mixL += brass + drum;
    mixR += brass + drum;

    // S-400 radar sonar ping (18.0 - 21.0s)
    if (t >= 18.0 && t < 21.0) {
      const pingT = (t - 18.0) % 0.72;
      if (pingT < 0.2) {
        const ping = Math.sin(2 * Math.PI * 1140 * pingT) * Math.exp(-pingT * 14) * 0.16;
        mixL += ping;
        mixR += ping * 0.92;
      }
    }

    // Mission brief folder slam around frame 636 (21.20s)
    if (t >= 21.2 && t < 21.85) {
      const st = t - 21.2;
      const slam = Math.sin(2 * Math.PI * (76 * Math.exp(-st * 6) + 28) * st) * Math.exp(-st * 7.2) * 0.56;
      mixL += slam;
      mixR += slam;
    }
  }

  // Scene 3 (25.00 - 37.00s): 25K Target Ticks + Agni-5 Gold Lock Reveal + Rafale Flyby
  if (t >= 25.0 && t < 37.0) {
    const dt = t - 25.0;
    const sub = Math.sin(2 * Math.PI * 98 * t) * 0.085 + Math.sin(2 * Math.PI * 146.83 * t) * 0.05;
    const pulseT = dt % 0.48;
    const pulse = Math.sin(2 * Math.PI * (54 + 20 * Math.exp(-pulseT * 18)) * pulseT) * Math.exp(-pulseT * 9.5) * 0.25;
    mixL += sub + pulse;
    mixR += sub + pulse;

    // Tactical milestone ticks (25.0 - 28.0s)
    if (t < 28.0) {
      const tick = dt % 0.28;
      if (tick < 0.06) {
        const ping = Math.sin(2 * Math.PI * 1046.5 * tick) * Math.exp(-tick * 36) * 0.15;
        mixL += ping;
        mixR += ping;
      }
    }

    // Golden hologram Agni-5 reveal shimmer (28.0 - 34.0s)
    if (t >= 28.0 && t < 34.0) {
      const ht = t - 28.0;
      const env = Math.sin(Math.min(1, ht / 6.0) * Math.PI);
      const shimmer =
        (Math.sin(2 * Math.PI * 261.63 * t) +
          Math.sin(2 * Math.PI * 392.0 * t) * 0.65 +
          Math.sin(2 * Math.PI * 523.25 * t) * 0.4) *
        0.06 *
        env;
      mixL += shimmer;
      mixR += shimmer;
    }

    // Sky Rafale flyby roar (34.0 - 37.0s)
    if (t >= 34.0) {
      const u = Math.min(1, (t - 34.0) / 3.0);
      const env = Math.sin(u * Math.PI);
      const doppler = Math.sin(2 * Math.PI * (250 - u * 130) * t) * 0.08 * env;
      const roar = (jetLP * 1.55 + windLP * 1.05) * env * 0.42 + doppler;
      mixL += roar * (0.45 + 0.55 * (1 - u));
      mixR += roar * (0.45 + 0.55 * u);
    }
  }

  // Scene 4 (37.00 - 50.00s): Arjun Battle Tank Rumble + Digital Army March
  if (t >= 37.0 && t < 50.0) {
    const dt = t - 37.0;
    const brass =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.68 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.42) *
      (0.06 + 0.06 * Math.min(1, dt / 10.0));
    const bt = dt % 0.54;
    const drum = Math.sin(2 * Math.PI * (56 + 24 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 8.8) * 0.27;
    mixL += brass + drum;
    mixR += brass + drum;

    // Arjun Tank diesel track rumble (43.0 - 46.5s)
    if (t >= 43.0 && t < 46.5) {
      const engine = (Math.sin(2 * Math.PI * 44 * t) + Math.sin(2 * Math.PI * 88 * t) * 0.42 + jetLP * 0.35) * 0.14;
      mixL += engine;
      mixR += engine;
    }
  }

  // Scene 5 (50.00 - 64.00s): Epic Lineup Anthem + Sky Jets + JAI HIND Impact Slam (59.2s)
  if (t >= 50.0) {
    const dt = t - 50.0;
    const fadeOut = t > 61.5 ? Math.max(0.22, 1 - ((t - 61.5) / 2.5) * 0.78) : 1.0;
    const u = Math.min(1, dt / 10.0);
    const bt = dt % 0.42;
    const snare =
      Math.sin(2 * Math.PI * (60 + 32 * Math.exp(-bt * 20)) * bt) *
      Math.exp(-bt * 9.2) *
      (0.3 + 0.14 * u) *
      fadeOut;
    const anthem =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.78 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.58) *
      (0.08 + 0.09 * u) *
      fadeOut;
    mixL += snare + anthem + windLP * 0.22 * fadeOut;
    mixR += snare + anthem + windLP * 0.22 * fadeOut;

    // Sky jets overhead (56.0 - 59.0s)
    if (t >= 56.0 && t < 59.0) {
      const ju = (t - 56.0) / 3.0;
      const env = Math.sin(ju * Math.PI);
      const roar = (jetLP * 1.45 + windLP) * env * 0.36;
      mixL += roar * (0.5 + 0.5 * (1 - ju));
      mixR += roar * (0.5 + 0.5 * ju);
    }

    // JAI HIND! JAI BHARAT! impact slam around frame 1775 (59.17s)
    if (t >= 59.17 && t < 61.2) {
      const it = t - 59.17;
      const slam =
        Math.sin(2 * Math.PI * (66 * Math.exp(-it * 3) + 32) * it) * Math.exp(-it * 3.0) * 0.72;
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
  `Generated ${SFX_PATH} (${(buf.length / 1024 / 1024).toFixed(2)} MB, ${TARGET_DURATION_SEC.toFixed(2)}s)`
);
