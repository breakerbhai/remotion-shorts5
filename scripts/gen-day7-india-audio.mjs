// Generates src/videos/day7india/voRms.ts (exact 39.00s / 1170 frames @ 30fps RMS envelope)
// and synthesizes matching stereo cinematic military SFX bed public/audio/day7_digital_army_sfx.wav
// from public/audio/day7_digital_army.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 1170; // Exact 39.00s composition length
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS; // 39.000s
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

// 2. Synthesize matching stereo SFX bed at exact 39.00s duration
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20270739;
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

  // 0.00 - 2.83s (frames 0..85): Emergency Klaxon + Sub Pulse (strictly stops by 2.83s)
  if (t < 2.83) {
    const kCycle = t % 0.62;
    if (kCycle < 0.34) {
      const freq = 760 - kCycle * 320;
      const klaxon = Math.sin(2 * Math.PI * freq * kCycle) * Math.exp(-kCycle * 4.5) * 0.24;
      mixL += klaxon;
      mixR += klaxon * 0.94;
    }
    const bt = t % 0.45;
    const thump = Math.sin(2 * Math.PI * (62 * Math.exp(-bt * 12) + 28) * bt) * Math.exp(-bt * 8) * 0.28;
    mixL += thump;
    mixR += thump;
  }

  // 3.00 - 8.00s (frames 90..240): Indian Camp Readiness Clicks + Rally Drum
  if (t >= 3.0 && t < 8.0) {
    const dt = t - 3.0;
    const clickT = dt % 0.55;
    if (clickT < 0.045) {
      const click = Math.sin(2 * Math.PI * 1680 * clickT) * Math.exp(-clickT * 58) * 0.15;
      mixL += click;
      mixR += click;
    }
    const bt = dt % 0.48;
    const drum = Math.sin(2 * Math.PI * (55 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.2) * 0.25;
    mixL += drum;
    mixR += drum;
  }

  // 8.00 - 13.00s (frames 240..390): 3-Nation Ridge Threat Drone + Heavy Tanks + Radar
  if (t >= 8.0 && t < 13.0) {
    const dt = t - 8.0;
    const threatDrone =
      (Math.sin(2 * Math.PI * 73.42 * t) +
        Math.sin(2 * Math.PI * 110.0 * t) * 0.55 +
        jetLP * 0.35) *
      0.12;
    const bt = dt % 0.52;
    const drum = Math.sin(2 * Math.PI * (50 + 20 * Math.exp(-bt * 16)) * bt) * Math.exp(-bt * 8.2) * 0.24;
    mixL += threatDrone + drum;
    mixR += threatDrone + drum;
  }

  // 13.00 - 17.00s (frames 390..510): Digital World Hero Cadence
  if (t >= 13.0 && t < 17.0) {
    const dt = t - 13.0;
    const brass =
      (Math.sin(2 * Math.PI * 110 * t) +
        Math.sin(2 * Math.PI * 164.81 * t) * 0.65 +
        Math.sin(2 * Math.PI * 220 * t) * 0.42) *
      0.08;
    const bt = dt % 0.46;
    const drum = Math.sin(2 * Math.PI * (56 + 24 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.25;
    mixL += brass + drum;
    mixR += brass + drum;
  }

  // 17.00 - 20.00s (frames 510..600): BrahMos Hydraulic Lock + Hum
  if (t >= 17.0 && t < 20.0) {
    const dt = t - 17.0;
    const hydraulic = Math.sin(2 * Math.PI * (120 + dt * 18) * t) * 0.08 + windLP * 0.16;
    const lockPingT = dt % 0.75;
    const lockPing =
      lockPingT < 0.12 ? Math.sin(2 * Math.PI * 980 * lockPingT) * Math.exp(-lockPingT * 22) * 0.16 : 0;
    const bt = dt % 0.5;
    const drum = Math.sin(2 * Math.PI * (54 + 22 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.24;
    mixL += hydraulic + lockPing + drum;
    mixR += hydraulic + lockPing * 0.92 + drum;
  }

  // 20.00 - 23.00s (frames 600..690): S-400 Radar Sonar Pings + Shield Resonance
  if (t >= 20.0 && t < 23.0) {
    const dt = t - 20.0;
    const pingT = dt % 0.68;
    const ping =
      pingT < 0.2 ? Math.sin(2 * Math.PI * 1160 * pingT) * Math.exp(-pingT * 14) * 0.18 : 0;
    const bt = dt % 0.5;
    const drum = Math.sin(2 * Math.PI * (56 + 24 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.24;
    mixL += ping + drum;
    mixR += ping * 0.92 + drum;
  }

  // 23.00 - 27.00s (frames 690..810): 25,000 Target Tactical Ticks
  if (t >= 23.0 && t < 27.0) {
    const dt = t - 23.0;
    const sub = Math.sin(2 * Math.PI * 98 * t) * 0.085 + Math.sin(2 * Math.PI * 146.83 * t) * 0.05;
    const tick = dt % 0.26;
    const ping =
      tick < 0.06 ? Math.sin(2 * Math.PI * 1046.5 * tick) * Math.exp(-tick * 34) * 0.16 : 0;
    const bt = dt % 0.46;
    const pulse = Math.sin(2 * Math.PI * (54 + 22 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.2) * 0.25;
    mixL += sub + ping + pulse;
    mixR += sub + ping + pulse;
  }

  // 27.00 - 30.00s (frames 810..900): Agni-5 Golden Lock Reveal Shimmer
  if (t >= 27.0 && t < 30.0) {
    const ht = t - 27.0;
    const env = Math.sin(Math.min(1, ht / 3.0) * Math.PI);
    const shimmer =
      (Math.sin(2 * Math.PI * 261.63 * t) +
        Math.sin(2 * Math.PI * 392.0 * t) * 0.65 +
        Math.sin(2 * Math.PI * 523.25 * t) * 0.42) *
      0.075 *
      env;
    const bt = ht % 0.44;
    const drum = Math.sin(2 * Math.PI * (58 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 8.8) * 0.27;
    mixL += shimmer + drum;
    mixR += shimmer + drum;
  }

  // 30.00 - 35.00s (frames 900..1050): Arjun Tank Rumble + Digital Army CTA Cadence
  if (t >= 30.0 && t < 35.0) {
    const dt = t - 30.0;
    const engine = (Math.sin(2 * Math.PI * 44 * t) + Math.sin(2 * Math.PI * 88 * t) * 0.42 + jetLP * 0.35) * 0.14;
    const brass =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.68 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.42) *
      0.08;
    const bt = dt % 0.45;
    const drum = Math.sin(2 * Math.PI * (58 + 28 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 8.8) * 0.28;
    mixL += engine + brass + drum;
    mixR += engine + brass + drum;
  }

  // 35.00 - 39.00s (frames 1050..1170): Epic Anthem + Twin Rafale Flyby + JAI HIND Slam
  if (t >= 35.0) {
    const dt = t - 35.0;
    const fadeOut = t > 37.8 ? Math.max(0.18, 1 - ((t - 37.8) / 1.2) * 0.82) : 1.0;
    const u = Math.min(1, dt / 4.0);
    const bt = dt % 0.4;
    const snare =
      Math.sin(2 * Math.PI * (62 + 34 * Math.exp(-bt * 20)) * bt) *
      Math.exp(-bt * 9.0) *
      (0.3 + 0.14 * u) *
      fadeOut;
    const anthem =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.78 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.58) *
      (0.09 + 0.08 * u) *
      fadeOut;
    mixL += snare + anthem + windLP * 0.2 * fadeOut;
    mixR += snare + anthem + windLP * 0.2 * fadeOut;

    // Twin Rafale flyby roar (35.2 - 37.6s)
    if (t >= 35.2 && t < 37.6) {
      const ju = (t - 35.2) / 2.4;
      const env = Math.sin(ju * Math.PI);
      const roar = (jetLP * 1.5 + windLP) * env * 0.38;
      mixL += roar * (0.5 + 0.5 * (1 - ju));
      mixR += roar * (0.5 + 0.5 * ju);
    }

    // JAI HIND! JAI BHARAT! impact slam around 36.8s
    if (t >= 36.8 && t < 38.6) {
      const it = t - 36.8;
      const slam =
        Math.sin(2 * Math.PI * (68 * Math.exp(-it * 3) + 32) * it) * Math.exp(-it * 3.2) * 0.7;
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
