// Generates src/videos/day11india/voRms.ts (exact 2025 frames @ 30fps = 67.500s RMS envelope)
// and synthesizes synced 9-beat stereo SFX bed public/audio/day11_india_ki_fauj_sfx.wav
// from public/day11-audio.mp3 (source duration ~67.474s so "Jai Hind!" never cuts off!).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 2025; // Exact 67.500s @ 30fps covering full 67.474s voiceover incl. "Jai Hind!"
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS;
const MP3_PATH = path.resolve("public/day11-audio.mp3");
const VORMS_PATH = path.resolve("src/videos/day11india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day11_india_ki_fauj_sfx.wav");

if (!fs.existsSync(MP3_PATH)) {
  throw new Error(`Missing voiceover audio: ${MP3_PATH}`);
}

const pcmBuf = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", MP3_PATH, "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1"],
  { maxBuffer: 80 * 1024 * 1024 }
);

const decRate = 48000;
const totalDecSamples = Math.floor(pcmBuf.length / 2);
const sourceDurationSec = totalDecSamples / decRate;
const samplesPerFrame = decRate / FPS;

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
const normalizedRms = rawRms.map((r) => Number(Math.min(1, Math.max(0, r * normScale)).toFixed(3)));

fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
fs.writeFileSync(
  VORMS_PATH,
  `// Auto-extracted per-frame voiceover RMS envelope (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(3)}s)
// Synced from public/day11-audio.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY11_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY11_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY11_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY11_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay11VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY11_VO_RMS.length - 1, Math.round(frame)));
  return DAY11_VO_RMS[idx] ?? 0;
}
`,
  "utf8"
);
console.log(`Generated ${VORMS_PATH} (${TARGET_FRAMES}f @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(3)}s, source=${sourceDurationSec.toFixed(4)}s)`);

// Synced 9-beat stereo SFX bed aligned to exact Day 11 ElevenLabs timestamps:
//   0.00- 4.83s (f 0..145):    10 staggered US missile launch whooshes + red alert hum
//   4.83-10.67s (f 145..320):  Double command post boom (5.20s & 5.47s) + debris + solemn deep bass pulse
//  10.67-18.27s (f 320..548):  Tactical radar pings + tense border war bed
//  18.27-25.83s (f 548..775):  8 rapid S-400 launches + crisp mid-air kill booms (19.0..22.5s)
//  25.83-32.00s (f 775..960):  Low eerie siren/spotlight buzz for Spy Captured
//  32.00-36.67s (f 960..1100): Deep tense brass/sub drone for America warning
//  36.67-44.73s (f 1100..1342): Sharp bass drop (36.70s) + radio chirp + heavy diesel convoy rumble
//  44.73-66.50s (f 1342..1995): Military war drums + snare march build-up under Follow & CTAs
//  66.50-67.50s (f 1995..2025): Triumphant cinematic slam right on "Jai Hind!" (66.76s)
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261228;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

const usLaunchTimes = [0.05, 0.22, 0.39, 0.56, 0.73, 0.9, 1.07, 1.24, 1.41, 1.58];
const s400LaunchTimes = [18.4, 18.72, 19.04, 19.36, 19.68, 20.0, 20.32, 20.64];
const s400KillTimes = [19.25, 19.6, 19.95, 20.3, 20.65, 21.0, 21.35, 21.7];

let windLP = 0;
let rumbleLP = 0;
let snareHP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();
  windLP = windLP * 0.992 + n * 0.008;
  rumbleLP = rumbleLP * 0.96 + n * 0.04;
  snareHP = n - windLP;

  let mixL = windLP * 0.08;
  let mixR = windLP * 0.08;

  // BEAT 1: 10 US missile launch whooshes + red alert hum (0.00 - 4.83s)
  if (t < 4.83) {
    const alarmHum = (Math.sin(2 * Math.PI * 52 * t) + Math.sin(2 * Math.PI * 104 * t) * 0.4) * 0.14;
    const sT = t % 0.9;
    const siren = sT < 0.42 ? Math.sin(2 * Math.PI * (610 + sT * 280) * sT) * Math.sin((sT / 0.42) * Math.PI) * 0.09 : 0;
    let launchL = 0;
    let launchR = 0;
    for (let k = 0; k < usLaunchTimes.length; k++) {
      const dt = t - usLaunchTimes[k];
      if (dt >= 0 && dt < 0.95) {
        const env = Math.sin(Math.min(1, dt / 0.08) * Math.PI * 0.5) * Math.exp(-dt * 3.1);
        const w = (rumbleLP * 0.85 + Math.sin(2 * Math.PI * (120 - dt * 50) * dt) * 0.22) * env * 0.42;
        const pan = 0.7 + (k % 3) * 0.3;
        launchL += w * pan;
        launchR += w * (2 - pan);
      }
    }
    mixL += alarmHum + siren + launchL;
    mixR += alarmHum + siren + launchR;
  }

  // BEAT 2: Double command post explosion + solemn bass pulse (4.83 - 10.67s)
  if (t >= 4.83 && t < 10.67) {
    let boom = 0;
    for (const bt of [5.2, 5.47]) {
      const dt = t - bt;
      if (dt >= 0 && dt < 2.2) {
        boom +=
          (Math.sin(2 * Math.PI * (84 * Math.exp(-dt * 3.4) + 28) * dt) * Math.exp(-dt * 2.4) * 0.75 +
            rumbleLP * Math.exp(-dt * 2.8) * 0.95 +
            snareHP * Math.exp(-dt * 4.5) * 0.2) *
          0.95;
      }
    }
    const solemnPulse = t >= 7.1 ? Math.sin(2 * Math.PI * 44 * t) * (0.2 + 0.1 * Math.sin(2 * Math.PI * 1.0 * t)) : 0;
    mixL += boom * 1.03 + solemnPulse;
    mixR += boom * 0.97 + solemnPulse;
  }

  // BEAT 3: Radar pings + tense border war bed (10.67 - 18.27s)
  if (t >= 10.67 && t < 18.27) {
    const pT = (t - 10.67) % 0.65;
    const ping = pT < 0.14 ? Math.sin(2 * Math.PI * 1360 * pT) * Math.exp(-pT * 18) * 0.16 : 0;
    const dT = (t - 10.67) % 0.5;
    const drum = Math.sin(2 * Math.PI * (58 + 20 * Math.exp(-dT * 18)) * dT) * Math.exp(-dT * 10) * 0.2;
    const bed = Math.sin(2 * Math.PI * 55 * t) * 0.12;
    mixL += ping + drum + bed;
    mixR += ping * 0.9 + drum + bed;
  }

  // BEAT 4: 8 rapid S-400 launches + mid-air kill booms (18.27 - 25.83s)
  if (t >= 18.27 && t < 25.83) {
    let whoosh = 0;
    for (const lt of s400LaunchTimes) {
      const dt = t - lt;
      if (dt >= 0 && dt < 0.55) {
        whoosh += (Math.sin(2 * Math.PI * (460 + dt * 920) * dt) * 0.2 + rumbleLP * 0.35) * Math.exp(-dt * 4.8) * 0.36;
      }
    }
    let killsL = 0;
    let killsR = 0;
    for (let k = 0; k < s400KillTimes.length; k++) {
      const dt = t - s400KillTimes[k];
      if (dt >= 0 && dt < 0.95) {
        const hit =
          Math.sin(2 * Math.PI * (76 * Math.exp(-dt * 4.8) + 28) * dt) * Math.exp(-dt * 4.0) * 0.62 +
          rumbleLP * Math.exp(-dt * 5.2) * 0.72;
        const pan = k % 2 === 0 ? 0.85 : 1.15;
        killsL += hit * pan;
        killsR += hit * (2 - pan);
      }
    }
    const tension = Math.sin(2 * Math.PI * 61.7 * t) * 0.11;
    mixL += whoosh + killsL + tension;
    mixR += whoosh + killsR + tension;
  }

  // BEAT 5: Eerie siren / red spotlight buzz for Spy Captured (25.83 - 32.00s)
  if (t >= 25.83 && t < 32.0) {
    const dt = t - 25.83;
    const buzz = (Math.sin(2 * Math.PI * 58 * t) + Math.sin(2 * Math.PI * 116 * t) * 0.3) * 0.15;
    const eerie = Math.sin(2 * Math.PI * (340 + Math.sin(dt * 1.6) * 45) * t) * 0.08;
    const heartbeat = (dt % 1.05 < 0.18 ? Math.sin(2 * Math.PI * 48 * (dt % 1.05)) * Math.exp(-(dt % 1.05) * 14) * 0.35 : 0);
    mixL += buzz + eerie + heartbeat;
    mixR += buzz + eerie * 0.9 + heartbeat;
  }

  // BEAT 6: Deep ominous brass/sub drone for America warning (32.00 - 36.67s)
  if (t >= 32.0 && t < 36.67) {
    const brass =
      (Math.sin(2 * Math.PI * 46.25 * t) +
        Math.sin(2 * Math.PI * 92.5 * t) * 0.6 +
        Math.sin(2 * Math.PI * 138.6 * t) * 0.35) *
      0.16;
    mixL += brass;
    mixR += brass;
  }

  // BEAT 7: Sharp bass drop + radio chirp + Russian diesel convoy rumble (36.67 - 44.73s)
  if (t >= 36.67 && t < 44.73) {
    const dt = t - 36.67;
    const drop = dt < 1.8 ? Math.sin(2 * Math.PI * (120 * Math.exp(-dt * 4.2) + 32) * dt) * Math.exp(-dt * 1.6) * 0.92 : 0;
    const chirp1 = dt >= 0.15 && dt < 0.3 ? Math.sin(2 * Math.PI * 1480 * dt) * 0.2 : 0;
    const chirp2 = dt >= 0.34 && dt < 0.48 ? Math.sin(2 * Math.PI * 1860 * dt) * 0.2 : 0;
    const diesel = t >= 39.2 ? Math.sin(2 * Math.PI * 42 * t) * 0.18 + rumbleLP * 0.32 : 0;
    const heroLift = t >= 39.5 ? (Math.sin(2 * Math.PI * 130.81 * t) + Math.sin(2 * Math.PI * 196 * t) * 0.55) * 0.11 : 0;
    mixL += drop + chirp1 + chirp2 + diesel + heroLift;
    mixR += drop + chirp1 + chirp2 + diesel + heroLift;
  }

  // BEAT 8 & 9: Military war drums, snare march build-up & "Jai Hind!" slam (44.73 - 67.50s)
  if (t >= 44.73) {
    const dt = t - 44.73;
    const prog = Math.min(1, dt / 21.8);
    const fadeTail = t > 66.9 ? Math.max(0.1, 1 - (t - 66.9) / 0.6) : 1.0;
    const beatLen = 0.45;
    const bP = dt % beatLen;
    const sub16 = dt % (beatLen * 0.5);
    const kick = Math.sin(2 * Math.PI * (68 + 28 * Math.exp(-bP * 18)) * bP) * Math.exp(-bP * 8.5) * (0.24 + prog * 0.12) * fadeTail;
    const snare = sub16 < 0.085 ? snareHP * Math.exp(-sub16 * 32) * (0.08 + prog * 0.14) * fadeTail : 0;
    const chord =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.72 +
        Math.sin(2 * Math.PI * 261.63 * t) * (0.35 + prog * 0.3)) *
      (0.08 + prog * 0.045) *
      fadeTail;
    const jaiSlam =
      t >= 66.7
        ? Math.sin(2 * Math.PI * (82 * Math.exp(-(t - 66.7) * 3.8) + 34) * (t - 66.7)) * Math.exp(-(t - 66.7) * 2.8) * 0.8 +
          snareHP * Math.exp(-(t - 66.7) * 5.5) * 0.25
        : 0;
    mixL += kick + snare * 0.92 + chord + jaiSlam;
    mixR += kick + snare * 1.08 + chord + jaiSlam;
  }

  left[i] = Math.tanh(mixL);
  right[i] = Math.tanh(mixR);
}

fs.mkdirSync(path.dirname(SFX_PATH), { recursive: true });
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
  wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(left[i] * 32767))), 44 + i * 4);
  wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(right[i] * 32767))), 46 + i * 4);
}
fs.writeFileSync(SFX_PATH, wav);
console.log(`Generated ${SFX_PATH} (${TARGET_DURATION_SEC.toFixed(3)}s stereo SFX bed)`);
