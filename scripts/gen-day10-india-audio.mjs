// Generates src/videos/day10india/voRms.ts (exact 1405 frames @ 30fps = 46.833s RMS envelope)
// and synthesizes synced 4-scene stereo SFX bed public/audio/day10_india_ki_fauj_sfx.wav
// from public/day10-audio.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 1405; // Full 46.8375s voiceover so "Jai Hind!" (46.00-46.62s) never truncates
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS; // 46.833333s
const MP3_PATH = path.resolve("public/day10-audio.mp3");
const VORMS_PATH = path.resolve("src/videos/day10india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day10_india_ki_fauj_sfx.wav");

if (!fs.existsSync(MP3_PATH)) {
  throw new Error(`Missing voiceover audio: ${MP3_PATH}`);
}

const pcmBuf = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", MP3_PATH, "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1"],
  { maxBuffer: 64 * 1024 * 1024 }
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
const normalizedRms = rawRms.map((r) => {
  const v = Math.min(1, Math.max(0, r * normScale));
  return Number(v.toFixed(3));
});

fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
const voRmsSource = `// Auto-extracted per-frame voiceover RMS envelope (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(3)}s)
// Synced from public/day10-audio.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY10_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY10_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY10_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY10_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay10VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY10_VO_RMS.length - 1, Math.round(frame)));
  return DAY10_VO_RMS[idx] ?? 0;
}
`;
fs.writeFileSync(VORMS_PATH, voRmsSource, "utf8");
console.log(
  `Generated ${VORMS_PATH} (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(3)}s, source=${sourceDurationSec.toFixed(4)}s, maxRms=${maxRms.toFixed(4)})`
);

// Synced 4-scene stereo SFX bed aligned to exact ElevenLabs speech timestamps:
//   0.00- 4.45s (f 0..133):   Frame-0 hit + fast radar pings
//   4.45-10.13s (f 133..304): Red alert siren pulse + war drum tension
//  10.13-14.40s (f 304..432): Twin Rafale supersonic flyby + sonic boom
//  14.40-18.80s (f 432..564): Heavy BrahMos canister ignition roar + ascent
//  18.80-22.00s (f 564..660): Massive radar tower & launch pad explosion boom + debris rumble
//  22.00-30.85s (f 660..926): Dark underground silo pulse + steel lock tension
//  30.85-32.30s (f 926..969): Deep cinematic BASS DROP right on "Agni-5!" (31.20s / f=936)
//  32.30-46.83s (f 969..1405): Uplifting military snare build-up + heroic finale chord + "Jai Hind!" slam (46.00s)
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261227;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

let windLP = 0;
let rumbleLP = 0;
let snareHP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  windLP = windLP * 0.992 + n * 0.008;
  rumbleLP = rumbleLP * 0.96 + n * 0.04;
  snareHP = n - windLP;

  let mixL = windLP * 0.1;
  let mixR = windLP * 0.1;

  // SCENE 1: RED ALERT & RADAR LOCK (0.00 - 10.13s)
  if (t < 10.13) {
    // Immediate Frame-0 attention grab flash boom
    const openHit =
      t < 0.38
        ? Math.sin(2 * Math.PI * (110 * Math.exp(-t * 8) + 42) * t) * Math.exp(-t * 7.5) * 0.58 +
          rumbleLP * Math.exp(-t * 9) * 0.45
        : 0;

    // Fast radar pings (0.00 - 4.80s)
    const pingInterval = 0.48;
    const pingT = t % pingInterval;
    const pingEnv = t < 5.0 ? Math.exp(-pingT * 18) : 0;
    const radarPing =
      pingT < 0.18 ? Math.sin(2 * Math.PI * (t < 2.4 ? 1480 : 1720) * pingT) * pingEnv * 0.24 : 0;

    // Red alert siren pulse (4.40 - 10.00s)
    let siren = 0;
    if (t >= 4.4) {
      const sT = (t - 4.4) % 0.95;
      if (sT < 0.52) {
        const freq = 620 + Math.sin((sT / 0.52) * Math.PI) * 340;
        const env = Math.sin((sT / 0.52) * Math.PI);
        siren = Math.sin(2 * Math.PI * freq * sT) * env * 0.16;
      }
    }

    // Subtle tension war drum bed
    const dT = t % 0.5;
    const drum =
      Math.sin(2 * Math.PI * (58 + 24 * Math.exp(-dT * 20)) * dT) * Math.exp(-dT * 10) * 0.22;
    const subBed =
      (Math.sin(2 * Math.PI * 49 * t) + Math.sin(2 * Math.PI * 73.42 * t) * 0.45) * 0.11;

    mixL += openHit + radarPing * 1.05 + siren * 0.92 + drum + subBed;
    mixR += openHit + radarPing * 0.95 + siren * 1.08 + drum + subBed;
  }

  // SCENE 2: RAFALE & BRAHMOS COUNTER-ATTACK (10.13 - 22.00s)
  if (t >= 10.13 && t < 22.0) {
    // Low tense pulse throughout
    const dT = (t - 10.13) % 0.42;
    const warDrum =
      Math.sin(2 * Math.PI * (64 + 32 * Math.exp(-dT * 20)) * dT) * Math.exp(-dT * 9.5) * 0.24;
    const bassBed = Math.sin(2 * Math.PI * 55 * t) * 0.11;

    // Twin Rafale flyby Doppler roar + sonic boom (10.6 - 14.3s)
    let jetL = 0;
    let jetR = 0;
    if (t >= 10.5 && t < 14.5) {
      const jt = t - 10.5;
      const env1 = Math.exp(-Math.pow((jt - 2.15) / 0.85, 2));
      const freq1 = 290 - jt * 38;
      const roar = (rumbleLP * 1.1 + Math.sin(2 * Math.PI * freq1 * jt) * 0.2) * env1 * 0.56;
      const pan = Math.max(0.45, Math.min(1.55, 0.65 + jt * 0.22));
      jetL += roar * pan;
      jetR += roar * (2 - pan);

      // Sonic boom crack right on "garja humara Rafale" (12.8s)
      const bt = t - 12.8;
      if (bt >= 0 && bt < 0.65) {
        const boom =
          Math.sin(2 * Math.PI * (120 * Math.exp(-bt * 9) + 36) * bt) * Math.exp(-bt * 6.5) * 0.62 +
          rumbleLP * Math.exp(-bt * 7.0) * 0.55;
        jetL += boom;
        jetR += boom;
      }
    }

    // Heavy BrahMos ignition roar & ascent (14.75 - 18.85s)
    let brahmos = 0;
    if (t >= 14.75 && t < 18.9) {
      const mt = t - 14.75;
      const attack = Math.sin(Math.min(1, mt / 0.18) * Math.PI * 0.5);
      const decay = mt < 2.2 ? 1.0 : Math.exp(-(mt - 2.2) * 1.4);
      brahmos =
        (rumbleLP * 1.25 +
          Math.sin(2 * Math.PI * (78 + mt * 12) * mt) * 0.24 +
          snareHP * 0.08) *
        attack *
        decay *
        0.52;
    }

    // Massive enemy radar tower + launch pad explosion (18.83s / f=565!)
    let explosion = 0;
    if (t >= 18.83 && t < 22.0) {
      const et = t - 18.83;
      const subBoom =
        Math.sin(2 * Math.PI * (82 * Math.exp(-et * 3.2) + 26) * et) * Math.exp(-et * 2.1) * 0.85;
      const crack = rumbleLP * Math.exp(-et * 2.6) * 1.15;
      const debris = snareHP * Math.exp(-et * 3.8) * 0.26;
      explosion = subBoom + crack + debris;
    }

    mixL += warDrum + bassBed + jetL + brahmos * 0.96 + explosion * 1.04;
    mixR += warDrum + bassBed + jetR + brahmos * 1.04 + explosion * 0.96;
  }

  // SCENE 3: AGNI-5 SILO REVEAL & 1 TARIKH ALERT (22.00 - 32.30s)
  if (t >= 22.0 && t < 32.3) {
    const dt = t - 22.0;
    // Deep industrial underground silo hum
    const siloHum =
      (Math.sin(2 * Math.PI * 41.2 * t) +
        Math.sin(2 * Math.PI * 61.7 * t) * 0.55 +
        Math.sin(2 * Math.PI * 82.4 * t) * 0.25) *
      0.16;

    // Rhythmic alert clock pulse ("1 tarikh ko...")
    const cT = dt % 0.62;
    const lockTick =
      t < 30.8 && cT < 0.09 ? Math.sin(2 * Math.PI * 980 * cT) * Math.exp(-cT * 32) * 0.14 : 0;

    // Pre-drop riser (28.5 - 31.1s)
    let riser = 0;
    if (t >= 28.5 && t < 31.15) {
      const ru = (t - 28.5) / 2.65;
      const rFreq = 65 + ru * ru * 240;
      riser = Math.sin(2 * Math.PI * rFreq * t) * ru * 0.22 + rumbleLP * ru * 0.18;
    }

    // MASSIVE CINEMATIC BASS DROP right on "AGNI-5!" (31.12s)
    let bassDrop = 0;
    if (t >= 31.12) {
      const bt = t - 31.12;
      const dropFreq = 115 * Math.exp(-bt * 4.0) + 32;
      bassDrop =
        Math.sin(2 * Math.PI * dropFreq * bt) * Math.exp(-bt * 1.45) * 0.92 +
        Math.sin(2 * Math.PI * 48 * bt) * Math.exp(-bt * 1.8) * 0.45 +
        rumbleLP * Math.exp(-bt * 5.2) * 0.4;
    }

    // Metallic golden padlock chime at 31.25s
    const lockChime =
      t >= 31.25 && t < 32.0
        ? Math.sin(2 * Math.PI * 587.3 * (t - 31.25)) * Math.exp(-(t - 31.25) * 5.5) * 0.18
        : 0;

    mixL += siloHum + lockTick + riser + bassDrop + lockChime;
    mixR += siloHum + lockTick * 0.92 + riser + bassDrop + lockChime;
  }

  // SCENE 4: 20K -> 25K PROGRESS, MILITARY SNARE BUILD-UP & JAI HIND (32.30 - 46.83s)
  if (t >= 32.3) {
    const dt = t - 32.3;
    const prog = Math.min(1, dt / 13.7);
    const fadeTail = t > 46.2 ? Math.max(0.08, 1 - (t - 46.2) / 0.65) : 1.0;

    // Uplifting military snare march build-up
    const beatLen = 0.46;
    const beatPhase = dt % beatLen;
    const sub16 = dt % (beatLen * 0.5);
    const kick =
      Math.sin(2 * Math.PI * (68 + 30 * Math.exp(-beatPhase * 18)) * beatPhase) *
      Math.exp(-beatPhase * 8.5) *
      (0.24 + prog * 0.12) *
      fadeTail;
    const snare =
      sub16 < 0.09
        ? snareHP * Math.exp(-sub16 * 32) * (0.08 + prog * 0.14) * fadeTail
        : 0;

    // Heroic rising brass chord (C3 + G3 + C4 + E4 lift)
    const chord =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.72 +
        Math.sin(2 * Math.PI * 261.63 * t) * (0.35 + prog * 0.3)) *
      (0.085 + prog * 0.04) *
      fadeTail;

    // Final triumphant slam right on "Jai Hind!" (45.98s)
    const jaiSlam =
      t >= 45.98
        ? Math.sin(2 * Math.PI * (82 * Math.exp(-(t - 45.98) * 3.8) + 34) * (t - 45.98)) *
            Math.exp(-(t - 45.98) * 3.0) *
            0.78 +
          snareHP * Math.exp(-(t - 45.98) * 6.0) * 0.22
        : 0;

    mixL += kick + snare * 0.9 + chord + jaiSlam;
    mixR += kick + snare * 1.1 + chord + jaiSlam;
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
