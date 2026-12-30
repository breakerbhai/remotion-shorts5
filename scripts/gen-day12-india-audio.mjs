// Generates src/videos/day12india/voRms.ts (exact 2315 frames @ 30fps = 77.167s RMS envelope)
// and synthesizes synced 7-beat stereo SFX bed public/audio/day12_india_ki_fauj_sfx.wav
// from public/day12-audio.mp3 (source duration ~77.166s so "Jai Hind!" never cuts off!).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const MP3_PATH = path.resolve("public/day12-audio.mp3");
const VORMS_PATH = path.resolve("src/videos/day12india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day12_india_ki_fauj_sfx.wav");

if (!fs.existsSync(MP3_PATH)) {
  throw new Error(`Missing voiceover audio: ${MP3_PATH}`);
}

const pcmBuf = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", MP3_PATH, "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1"],
  { maxBuffer: 100 * 1024 * 1024 }
);

const decRate = 48000;
const totalDecSamples = Math.floor(pcmBuf.length / 2);
const sourceDurationSec = totalDecSamples / decRate;
const TARGET_FRAMES = Math.ceil(sourceDurationSec * FPS); // auto-calculate ceil(audioDurationSec * 30) -> 2315
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS;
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
// Synced from public/day12-audio.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY12_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY12_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY12_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY12_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay12VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY12_VO_RMS.length - 1, Math.round(frame)));
  return DAY12_VO_RMS[idx] ?? 0;
}
`,
  "utf8"
);
console.log(`Generated ${VORMS_PATH} (${TARGET_FRAMES}f @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(3)}s, source=${sourceDurationSec.toFixed(4)}s)`);

// Synced 7-beat stereo SFX bed aligned to exact Day 12 voiceover timestamps:
//   0.00- 5.10s (f 0..153):     5 hypersonic streaks + 5 staggered US flank impacts (2.80..3.47s)
//   5.10-13.33s (f 153..400):   Low twilight wind + confusion radar blips (idle Russia & India)
//  13.33-20.53s (f 400..616):   Fast sprint footsteps + skid + emerald intel tablet chirp
//  20.53-32.97s (f 616..989):   Iran reveal war horn + Israel flagpole snap-up metallic slam
//  32.97-48.60s (f 989..1458):  25k->31k rapid ticks + lock glass shatter (41.07s) + concrete blast doors + Agni-5 steam rise
//  48.60-64.50s (f 1458..1935): KALI-5000 capacitor charge + razor-sharp cyan laser preview beam (56.17..59.83s)
//  64.50-77.17s (f 1935..2315): Military war drums + snare march + triumphant "Jai Hind!" slam (76.13s)
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261230;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

const missileLaunchTimes = [4 / 30, 9 / 30, 14 / 30, 19 / 30, 24 / 30];
const missileImpactTimes = [84 / 30, 89 / 30, 94 / 30, 99 / 30, 104 / 30];

let windLP = 0;
let rumbleLP = 0;
let hissHP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();
  windLP = windLP * 0.992 + n * 0.008;
  rumbleLP = rumbleLP * 0.96 + n * 0.04;
  hissHP = n - windLP;

  let mixL = windLP * 0.07;
  let mixR = windLP * 0.07;

  // BEAT 1: 5 Hypersonic missiles + staggered impacts (0.00 - 5.10s)
  if (t < 5.10) {
    let streakL = 0;
    let streakR = 0;
    for (let k = 0; k < missileLaunchTimes.length; k++) {
      const lt = missileLaunchTimes[k];
      const it = missileImpactTimes[k];
      if (t >= lt && t < it) {
        const dt = t - lt;
        const u = dt / (it - lt);
        const doppler = 920 - u * 420;
        const whoosh = (rumbleLP * 0.5 + hissHP * 0.28 + Math.sin(2 * Math.PI * doppler * t) * 0.08) * (0.3 + u * 0.7) * 0.28;
        const pan = 0.65 + (k / 4) * 0.7;
        streakL += whoosh * (2 - pan);
        streakR += whoosh * pan;
      }
      const impDt = t - it;
      if (impDt >= 0 && impDt < 1.55) {
        const boom =
          (Math.sin(2 * Math.PI * (88 * Math.exp(-impDt * 3.8) + 28) * impDt) * Math.exp(-impDt * 2.9) * 0.65 +
            rumbleLP * Math.exp(-impDt * 2.6) * 0.78 +
            hissHP * Math.exp(-impDt * 4.8) * 0.22) *
          0.72;
        const pan = 0.8 + (k % 3) * 0.2;
        streakL += boom * (2 - pan);
        streakR += boom * pan;
      }
    }
    mixL += streakL;
    mixR += streakR;
  }

  // BEAT 2: Confusion — quiet twilight tension + sparse radar pings (5.10 - 13.33s)
  if (t >= 5.10 && t < 13.33) {
    const pT = (t - 5.10) % 1.35;
    const ping = pT < 0.16 ? Math.sin(2 * Math.PI * 1040 * pT) * Math.exp(-pT * 18) * 0.12 : 0;
    const sub = Math.sin(2 * Math.PI * 48 * t) * 0.1;
    mixL += ping + sub;
    mixR += ping * 0.85 + sub;
  }

  // BEAT 3: Gumnam Bhai urgent sprint footsteps + skid + emerald intel chime (13.33 - 20.53s)
  if (t >= 13.33 && t < 20.53) {
    const dt = t - 13.33;
    if (dt < 4.1) {
      const stepT = dt % 0.24;
      const step = stepT < 0.06 ? (rumbleLP * 0.7 + hissHP * 0.25) * Math.exp(-stepT * 42) * 0.42 : 0;
      mixL += step;
      mixR += step;
    }
    if (dt >= 4.05 && dt < 4.55) {
      const skid = hissHP * Math.exp(-(dt - 4.05) * 6.5) * 0.28;
      mixL += skid;
      mixR += skid;
    }
    // Emerald intel hologram chime
    if (dt >= 4.5 && dt < 5.6) {
      const cT = dt - 4.5;
      const chime =
        (Math.sin(2 * Math.PI * 880 * cT) * 0.14 +
          Math.sin(2 * Math.PI * 1318.5 * Math.max(0, cT - 0.1)) * 0.14) *
        Math.exp(-cT * 2.8);
      mixL += chime;
      mixR += chime;
    }
    mixL += Math.sin(2 * Math.PI * 65.4 * t) * 0.09;
    mixR += Math.sin(2 * Math.PI * 65.4 * t) * 0.09;
  }

  // BEAT 4: Iran surprise war horn + Israel flagpole snap reveal (20.53 - 32.97s)
  if (t >= 20.53 && t < 32.97) {
    const dt = t - 20.53;
    const horn =
      (Math.sin(2 * Math.PI * 73.42 * t) +
        Math.sin(2 * Math.PI * 146.83 * t) * 0.55 +
        Math.sin(2 * Math.PI * 220.0 * t) * 0.25) *
      0.13 *
      Math.min(1, dt / 0.8);
    // Israel reveal clang at ~27.10s
    const isrDt = t - 27.10;
    const isrSlam =
      isrDt >= 0 && isrDt < 1.2
        ? Math.sin(2 * Math.PI * (96 * Math.exp(-isrDt * 4.5) + 36) * isrDt) * Math.exp(-isrDt * 2.6) * 0.62 +
          Math.sin(2 * Math.PI * 520 * isrDt) * Math.exp(-isrDt * 12) * 0.18
        : 0;
    mixL += horn + isrSlam;
    mixR += horn + isrSlam;
  }

  // BEAT 5: 31K ticks + Lock shatter + Silo blast doors + Agni-5 steam rise (32.97 - 48.60s)
  if (t >= 32.97 && t < 48.60) {
    // Digital counter tick 35.60s..39.80s
    if (t >= 35.60 && t < 39.80) {
      const tk = (t - 35.60) % 0.085;
      const tick = tk < 0.025 ? Math.sin(2 * Math.PI * (1480 + (t - 35.6) * 140) * tk) * Math.exp(-tk * 80) * 0.18 : 0;
      mixL += tick;
      mixR += tick;
    }
    // Red glass lock shatter at 41.07s (f=1232)
    const shDt = t - 41.07;
    if (shDt >= 0 && shDt < 0.9) {
      const shatter =
        hissHP * Math.exp(-shDt * 6.5) * 0.45 +
        Math.sin(2 * Math.PI * 2400 * shDt) * Math.exp(-shDt * 14) * 0.16 +
        Math.sin(2 * Math.PI * 3150 * shDt) * Math.exp(-shDt * 18) * 0.12 +
        Math.sin(2 * Math.PI * 62 * shDt) * Math.exp(-shDt * 4.2) * 0.55;
      mixL += shatter;
      mixR += shatter;
    }
    // Concrete blast door rumble + Agni-5 pressurized steam hiss (41.2..48.6s)
    if (t >= 41.20) {
      const rU = Math.min(1, (t - 41.20) / 1.0);
      const doorRumble = rumbleLP * 0.45 * rU;
      const steam = t >= 42.65 ? hissHP * 0.14 * Math.min(1, (t - 42.65) / 0.8) : 0;
      const heroBrass = (Math.sin(2 * Math.PI * 98 * t) + Math.sin(2 * Math.PI * 196 * t) * 0.4) * 0.11;
      mixL += doorRumble + steam + heroBrass;
      mixR += doorRumble + steam + heroBrass;
    }
  }

  // BEAT 6: KALI-5000 capacitor whine + cyan laser preview beam (48.60 - 64.50s)
  if (t >= 48.60 && t < 64.50) {
    const hum = (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 110 * t) * 0.4) * 0.12;
    let fx = 0;
    // Charge whine 54.10..56.17s
    if (t >= 54.10 && t < 56.17) {
      const u = (t - 54.10) / 2.07;
      fx += Math.sin(2 * Math.PI * (220 + u * u * 1180) * t) * (0.04 + u * 0.16);
    }
    // Razor-sharp cyan laser firing 56.17..59.83s
    if (t >= 56.17 && t < 59.83) {
      const lDt = t - 56.17;
      const zap = Math.sin(2 * Math.PI * (1900 * Math.exp(-lDt * 12) + 340) * lDt) * Math.exp(-lDt * 3.0) * 0.42;
      const beamBuzz = (Math.sin(2 * Math.PI * 180 * t) + Math.sin(2 * Math.PI * 540 * t) * 0.35 + hissHP * 0.25) * 0.22;
      fx += zap + beamBuzz;
    }
    mixL += hum + fx;
    mixR += hum + fx;
  }

  // BEAT 7: Military war drums, snare march & triumphant "Jai Hind!" slam (64.50 - 77.17s)
  if (t >= 64.50) {
    const dt = t - 64.50;
    const prog = Math.min(1, dt / 11.6);
    const fadeTail = t > 76.55 ? Math.max(0.1, 1 - (t - 76.55) / 0.6) : 1.0;
    const beatLen = 0.44;
    const bP = dt % beatLen;
    const sub = dt % (beatLen * 0.5);
    const kick = Math.sin(2 * Math.PI * (68 + 28 * Math.exp(-bP * 18)) * bP) * Math.exp(-bP * 8.5) * (0.24 + prog * 0.14) * fadeTail;
    const snare = sub < 0.085 ? hissHP * Math.exp(-sub * 32) * (0.08 + prog * 0.13) * fadeTail : 0;
    const chord =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.72 +
        Math.sin(2 * Math.PI * 261.63 * t) * (0.35 + prog * 0.3)) *
      (0.08 + prog * 0.05) *
      fadeTail;
    const jaiSlam =
      t >= 76.10
        ? Math.sin(2 * Math.PI * (84 * Math.exp(-(t - 76.10) * 3.8) + 34) * (t - 76.10)) * Math.exp(-(t - 76.10) * 2.6) * 0.85 +
          hissHP * Math.exp(-(t - 76.10) * 5.2) * 0.25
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
