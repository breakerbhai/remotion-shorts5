// Generates src/videos/day6india/voRms.ts (exact 37.00s / 1110 frames @ 30fps RMS envelope)
// and synthesizes matching stereo cinematic military SFX bed public/audio/day6_india_ki_fauj_sfx.wav
// from public/audio/day6_india_ki_fauj.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 1110; // Exact 37.00s composition length
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS; // 37.000s
const MP3_PATH = path.resolve("public/audio/day6_india_ki_fauj.mp3");
const VORMS_PATH = path.resolve("src/videos/day6india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day6_india_ki_fauj_sfx.wav");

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
// Dynamically synced from public/audio/day6_india_ki_fauj.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY6_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY6_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY6_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY6_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay6VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY6_VO_RMS.length - 1, Math.round(frame)));
  return DAY6_VO_RMS[idx] ?? 0;
}
`;
fs.writeFileSync(VORMS_PATH, voRmsSource, "utf8");
console.log(
  `Generated ${VORMS_PATH} (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(2)}s, source=${sourceDurationSec.toFixed(4)}s, maxRms=${maxRms.toFixed(4)})`
);

// 2. Synthesize matching stereo SFX bed at exact 37.00s duration
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20270101;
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

  // Scene 1 (0.00 - 9.00s): Emergency Klaxon + Top Secret File Slam (2.83s) + Countdown Tick (5.83-9.00s)
  if (t < 9.0) {
    // Urgent tactical siren pulses during "Emergency! Emergency!" (0..2.7s)
    if (t < 2.75) {
      const kCycle = t % 0.62;
      if (kCycle < 0.34) {
        const freq = 740 - kCycle * 320;
        const klaxon = Math.sin(2 * Math.PI * freq * kCycle) * Math.exp(-kCycle * 4.5) * 0.22;
        mixL += klaxon;
        mixR += klaxon * 0.94;
      }
    }
    // Dossier slam around frame 85 (2.83s)
    if (t >= 2.83 && t < 3.45) {
      const st = t - 2.83;
      const slam = Math.sin(2 * Math.PI * (78 * Math.exp(-st * 6) + 28) * st) * Math.exp(-st * 7.5) * 0.58;
      mixL += slam;
      mixR += slam;
    }
    // Stealth sonar ping + countdown clock ticks
    if (t >= 5.8) {
      const tick = (t - 5.8) % 0.5;
      if (tick < 0.06) {
        const clk = Math.sin(2 * Math.PI * 1320 * tick) * Math.exp(-tick * 42) * 0.18;
        mixL += clk;
        mixR += clk;
      }
    }
    const bt = t % 0.5;
    const drum = Math.sin(2 * Math.PI * (55 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.5) * 0.26;
    mixL += drum;
    mixR += drum;
  }

  // Scene 2 (9.00 - 18.00s): Pakistan Taunt Tension + China Missiles + USA Tanks & Fighter Jets
  if (t >= 9.0 && t < 18.0) {
    const dt = t - 9.0;
    const drone = Math.sin(2 * Math.PI * 82.4 * t) * 0.08 + Math.sin(2 * Math.PI * 123.47 * t) * 0.05;
    const bt = dt % 0.55;
    const warDrum = Math.sin(2 * Math.PI * (48 + 24 * Math.exp(-bt * 16)) * bt) * Math.exp(-bt * 8) * 0.30;
    mixL += drone + warDrum;
    mixR += drone + warDrum;

    // America fighter jet flyby sweep (15.0 - 18.0s)
    if (t >= 14.8) {
      const u = Math.min(1, (t - 14.8) / 3.2);
      const env = Math.sin(u * Math.PI);
      const doppler = Math.sin(2 * Math.PI * (260 - u * 145) * t) * 0.09 * env;
      const roar = (jetLP * 1.65 + windLP * 1.1) * env * 0.44 + doppler;
      mixL += roar * (0.45 + 0.55 * (1 - u));
      mixR += roar * (0.45 + 0.55 * u);
    }
  }

  // Scene 3 (18.00 - 24.00s): 1 Lakh Fauji Mission — Urgent Low Brass + Target Slot Lock Pings
  if (t >= 18.0 && t < 24.0) {
    const dt = t - 18.0;
    const sub = Math.sin(2 * Math.PI * 98 * t) * 0.09 + Math.sin(2 * Math.PI * 146.8 * t) * 0.05;
    const pulseT = dt % 0.45;
    const heartbeat = Math.sin(2 * Math.PI * (52 + 20 * Math.exp(-pulseT * 20)) * pulseT) * Math.exp(-pulseT * 10) * 0.28;
    // Target markers filling sequentially (21.0 - 24.0s)
    let lock = 0;
    if (dt >= 2.8) {
      const pingT = (dt - 2.8) % 0.25;
      if (pingT < 0.08) {
        lock = Math.sin(2 * Math.PI * 1046.5 * pingT) * Math.exp(-pingT * 32) * 0.16;
      }
    }
    mixL += sub + heartbeat + lock;
    mixR += sub + heartbeat + lock;
  }

  // Scene 4 (24.00 - 32.00s): Indian Battle Tank Diesel Rumble + Hatch Open + Triumphant Brass
  if (t >= 24.0 && t < 32.0) {
    const dt = t - 24.0;
    const engine = (Math.sin(2 * Math.PI * 44 * t) + Math.sin(2 * Math.PI * 88 * t) * 0.45 + jetLP * 0.4) * 0.12;
    const brass =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220 * t) * 0.72 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.45) *
      (0.06 + 0.08 * Math.min(1, dt / 6.0));
    const bt = dt % 0.6;
    const drum = Math.sin(2 * Math.PI * (56 + 24 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 8.5) * 0.28;
    // Metallic hatch latch click at 26.67s
    let latch = 0;
    if (t >= 26.67 && t < 27.15) {
      const lt = t - 26.67;
      latch = Math.sin(2 * Math.PI * 420 * lt) * Math.exp(-lt * 14) * 0.25;
    }
    mixL += engine + brass + drum + latch;
    mixR += engine + brass + drum + latch;
  }

  // Scene 5 (32.00 - 37.00s): Urgent Finale + Flag Wind + JAI HIND! Impact Slam
  if (t >= 32.0) {
    const dt = t - 32.0;
    const u = Math.min(1, dt / 5.0);
    const bt = dt % 0.4;
    const snare = Math.sin(2 * Math.PI * (60 + 34 * Math.exp(-bt * 22)) * bt) * Math.exp(-bt * 9.5) * (0.32 + 0.14 * u);
    const anthem =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.75 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.55) *
      (0.08 + 0.1 * u);
    mixL += snare + anthem + windLP * 0.25;
    mixR += snare + anthem + windLP * 0.25;

    // JAI HIND! impact slam at frame 1070 (t = 35.67s)
    if (t >= 35.67) {
      const it = t - 35.67;
      const slam =
        Math.sin(2 * Math.PI * (66 * Math.exp(-it * 3) + 32) * it) * Math.exp(-it * 3.2) * 0.72;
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
