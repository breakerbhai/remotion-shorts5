// Generates src/videos/day8india/voRms.ts (exact 51.00s / 1530 frames @ 30fps RMS envelope)
// and synthesizes zero-lag 5-beat stereo SFX bed public/audio/day8_digital_army_sfx.wav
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

// Zero-lag 5-beat SFX aligned to exact speech cues:
//   3.20s (f=96): 5,000 LIKES pop | 6.60s (f=198): Russia dust/convoy entry
//   9.80s (f=294): Whip-pan to enemy ridge | 16.60s (f=498): Tank roll | 18.40s (f=552): Hatch pop
//  28.07s (f=842): BrahMos surge | 29.27s (f=878): S-400 ping | 36.83s (f=1105): Agni-5 lock clank
//  45.87s (f=1376): Dual CTA | 49.50s (f=1485): Jai Hind slam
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

  // BEAT 1 (0.00 - 9.80s)
  if (t < 9.8) {
    const bt = t % 0.5;
    const warDrum =
      Math.sin(2 * Math.PI * (58 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.5) * 0.24;
    const heroPad =
      (Math.sin(2 * Math.PI * 73.42 * t) + Math.sin(2 * Math.PI * 110 * t) * 0.55) * 0.09;
    mixL += warDrum + heroPad;
    mixR += warDrum + heroPad;

    // 3.20s (f=96): 5,000 LIKES DONE spring pop
    if (t >= 3.2 && t < 3.85) {
      const pt = t - 3.2;
      const pop =
        (Math.sin(2 * Math.PI * (520 + pt * 820) * pt) * 0.24 +
          Math.sin(2 * Math.PI * 1046.5 * pt) * 0.18) *
        Math.exp(-pt * 7.5);
      mixL += pop;
      mixR += pop;
    }

    // 6.60s (f=198): Russia dust plume + convoy entry
    if (t >= 6.6) {
      const rt = t - 6.6;
      const impact =
        rt < 1.25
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

  // BEAT 2 (9.80 - 16.60s): Whip-pan + 3-Nation Enemy Ridge
  if (t >= 9.8 && t < 16.6) {
    const dt = t - 9.8;
    const whip = dt < 0.35 ? rumbleLP * Math.sin((dt / 0.35) * Math.PI) * 0.78 : 0;
    const pingT = dt % 0.72;
    const radar =
      pingT < 0.22 ? Math.sin(2 * Math.PI * 1140 * pingT) * Math.exp(-pingT * 14) * 0.19 : 0;
    const tensionDrone =
      (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 82.41 * t) * 0.55) * 0.13;
    const smokeHiss = rumbleLP * 0.22;
    mixL += whip + radar + tensionDrone + smokeHiss;
    mixR += whip * 0.85 + radar * 0.9 + tensionDrone + smokeHiss;
  }

  // BEAT 3 (16.60 - 27.07s): Tank Roll + Hatch Pop (18.40s) + @asifrider.12 Salute
  if (t >= 16.6 && t < 27.07) {
    const dt = t - 16.6;
    const diesel =
      Math.sin(2 * Math.PI * 42 * t) * 0.15 + Math.sin(2 * Math.PI * 84 * t) * 0.08 + rumbleLP * 0.24;
    const treadT = dt % 0.18;
    const treadClank =
      dt < 2.6 ? Math.sin(2 * Math.PI * 240 * treadT) * Math.exp(-treadT * 34) * 0.14 : 0;
    let hatchPop = 0;
    if (t >= 18.4 && t < 19.2) {
      const ht = t - 18.4;
      hatchPop =
        Math.sin(2 * Math.PI * (340 + ht * 460) * ht) * Math.exp(-ht * 8.0) * 0.28 +
        Math.sin(2 * Math.PI * 880 * ht) * Math.exp(-ht * 6.0) * 0.14;
    }
    const heroBrass =
      (Math.sin(2 * Math.PI * 130.81 * t) + Math.sin(2 * Math.PI * 196 * t) * 0.65) * 0.09;
    mixL += diesel + treadClank + hatchPop + heroBrass;
    mixR += diesel + treadClank * 0.9 + hatchPop + heroBrass;
  }

  // BEAT 4 (27.07 - 36.83s): Russia Ally -> BrahMos (28.07s) -> S-400 (29.27s) -> 16K Army (30.67s)
  if (t >= 27.07 && t < 36.83) {
    const dt = t - 27.07;
    const bt = dt % 0.44;
    const pulseDrum =
      Math.sin(2 * Math.PI * (60 + 28 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.26;
    const powerChord =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220 * t) * 0.7 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.5) *
      0.085;
    let cue = 0;
    if (t >= 28.07 && t < 28.77) {
      const bt2 = t - 28.07;
      cue = Math.sin(2 * Math.PI * (320 + bt2 * 520) * bt2) * Math.exp(-bt2 * 4.2) * 0.22;
    } else if (t >= 29.27 && t < 29.97) {
      const st = t - 29.27;
      cue = Math.sin(2 * Math.PI * 987.77 * st) * Math.exp(-st * 6.5) * 0.18;
    }
    mixL += pulseDrum + powerChord + cue;
    mixR += pulseDrum + powerChord + cue;
  }

  // BEAT 5 (36.83 - 51.00s): Agni-5 Locked (36.83s) -> Dual CTA (45.87s) -> Jai Hind (49.50s)
  if (t >= 36.83) {
    const dt = t - 36.83;
    const bt = dt % 0.4;
    const fadeTail = t > 50.2 ? Math.max(0.12, 1 - (t - 50.2) / 0.8) : 1.0;
    const urgentDrum =
      Math.sin(2 * Math.PI * (64 + 30 * Math.exp(-bt * 19)) * bt) *
      Math.exp(-bt * 9.0) *
      0.28 *
      fadeTail;
    const lockClank =
      dt < 0.6 ? Math.sin(2 * Math.PI * 190 * dt) * Math.exp(-dt * 9.5) * 0.36 : 0;
    const tickT = dt % 0.25;
    const lockTick =
      t < 45.87 && tickT < 0.045
        ? Math.sin(2 * Math.PI * 1320 * tickT) * Math.exp(-tickT * 42) * 0.12
        : 0;
    const finaleBrass =
      t >= 45.87
        ? (Math.sin(2 * Math.PI * 130.81 * t) +
            Math.sin(2 * Math.PI * 196.0 * t) * 0.78 +
            Math.sin(2 * Math.PI * 261.63 * t) * 0.56) *
          0.11 *
          fadeTail
        : (Math.sin(2 * Math.PI * 65.41 * t) + Math.sin(2 * Math.PI * 130.81 * t) * 0.45) * 0.1;

    const finalSlam =
      t >= 49.5
        ? Math.sin(2 * Math.PI * (76 * Math.exp(-(t - 49.5) * 3.5) + 34) * (t - 49.5)) *
          Math.exp(-(t - 49.5) * 3.5) *
          0.62
        : 0;

    mixL += urgentDrum + lockClank + lockTick + finaleBrass + finalSlam;
    mixR += urgentDrum + lockClank + lockTick + finaleBrass + finalSlam;
  }

  left[i] = Math.tanh(mixL);
  right[i] = Math.tanh(mixR);
}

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
