// Synthesizes cinema SFX for RainyCrossingShort (10.0s @ 44.1kHz stereo WAV)
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 10.0;
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 882311;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function grand() {
  return rand() * 2 - 1;
}

// 1. Steady Heavy Night Rain & Directional Wind Swell
let rainL = 0;
let rainR = 0;
let windLP = 0;
for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const nL = grand();
  const nR = grand();
  rainL = rainL * 0.78 + nL * 0.22;
  rainR = rainR * 0.78 + nR * 0.22;
  windLP = windLP * 0.992 + nL * 0.008;
  const windGust = 0.7 + 0.3 * Math.sin(t * 0.9) * Math.cos(t * 0.37);

  // Subtle van diesel idle purr fading slightly during dialogue
  const idle =
    (Math.sin(2 * Math.PI * 46 * t) * 0.35 +
      Math.sin(2 * Math.PI * 92 * t) * 0.18) *
    0.04;

  left[i] += rainL * 0.24 + windLP * 0.32 * windGust + idle;
  right[i] += rainR * 0.24 + windLP * 0.28 * windGust + idle;
}

// 2. Railway Crossing Barrier Lowering Groan (0.2s..2.15s) & Clank Bounce (2.17s)
for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  if (t > 0.2 && t < 2.2) {
    const env = Math.sin(((t - 0.2) / 2.0) * Math.PI);
    const groan =
      Math.sin(2 * Math.PI * (115 - t * 14) * t) * 0.045 * env;
    left[i] += groan * 1.1;
    right[i] += groan * 0.7;
  }
  if (t > 2.15 && t < 2.65) {
    const dt = t - 2.15;
    const clank =
      (Math.sin(2 * Math.PI * 240 * dt) +
        Math.sin(2 * Math.PI * 510 * dt) * 0.5) *
      Math.exp(-dt * 12) *
      0.18;
    left[i] += clank * 1.1;
    right[i] += clank * 0.7;
  }
}

// 3. Rhythmic Crossing Warning Bell Clangs (every 0.6s = 18 frames)
for (let k = 0; k < 16; k++) {
  const hitT = 0.1 + k * 0.6;
  const startIdx = Math.floor(hitT * SR);
  for (let j = 0; j < Math.floor(0.55 * SR); j++) {
    const idx = startIdx + j;
    if (idx >= SAMPLES) break;
    const dt = j / SR;
    const bell =
      (Math.sin(2 * Math.PI * 1080 * dt) * 0.6 +
        Math.sin(2 * Math.PI * 2175 * dt) * 0.35 +
        Math.sin(2 * Math.PI * 3240 * dt) * 0.15) *
      Math.exp(-dt * 7.5) *
      0.13;
    left[idx] += bell * 1.15;
    right[idx] += bell * 0.75;
  }
}

// 4. Express Train Approaching, Horn Blast (5.6s..7.1s), and Thunderous Rail Clack-Clack Pass-By (6.3s..9.4s)
let rumbleLP = 0;
for (let i = Math.floor(5.0 * SR); i < SAMPLES; i++) {
  const t = i / SR;
  // Pass-by curve centered at t = 7.83s (frame 235)
  const pan = Math.max(-1, Math.min(1, (t - 7.83) / 1.5)); // -1 left -> +1 right
  const distEnv = Math.exp(-Math.pow((t - 7.83) / 1.45, 2));

  // Indian express twin-tone air horn at t = 5.4s..6.95s with Doppler drop
  let horn = 0;
  if (t > 5.4 && t < 7.05) {
    const hEnv =
      Math.min(1, (t - 5.4) / 0.12) * Math.min(1, (7.05 - t) / 0.22);
    const doppler = 1.0 - 0.12 * Math.max(0, (t - 6.3) / 0.8);
    horn =
      (Math.sin(2 * Math.PI * 311 * doppler * t) * 0.6 +
        Math.sin(2 * Math.PI * 392 * doppler * t) * 0.5 +
        Math.sin(2 * Math.PI * 622 * doppler * t) * 0.18) *
      hEnv *
      0.24 *
      (0.45 + 0.55 * distEnv);
  }

  // Track rumble & rhythmic wheel-joint clackity-clack
  rumbleLP = rumbleLP * 0.94 + grand() * 0.06;
  const clackPulse = Math.pow(Math.abs(Math.sin(Math.PI * 6.5 * t)), 12);
  const trainNoise =
    (rumbleLP * 2.1 + grand() * clackPulse * 0.25) * distEnv * 0.68;

  const gainL = 0.55 * (1 - pan * 0.7);
  const gainR = 0.55 * (1 + pan * 0.7);
  left[i] += (horn + trainNoise) * gainL;
  right[i] += (horn + trainNoise) * gainR;
}

// Normalize cleanly to ~ -14 LUFS
let sumSq = 0;
for (let i = 0; i < SAMPLES; i++) {
  sumSq += left[i] * left[i] + right[i] * right[i];
}
const rms = Math.sqrt(sumSq / (SAMPLES * 2));
const gain = rms > 0 ? 0.15 / rms : 1;

for (let i = 0; i < SAMPLES; i++) {
  left[i] = Math.tanh(left[i] * gain * 0.92);
  right[i] = Math.tanh(right[i] * gain * 0.92);
}

// Encode 16-bit PCM Stereo WAV
const dataSize = SAMPLES * 4;
const buf = Buffer.alloc(44 + dataSize);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataSize, 4);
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
buf.writeUInt32LE(dataSize, 40);

let offset = 44;
for (let i = 0; i < SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, left[i]));
  const r = Math.max(-1, Math.min(1, right[i]));
  buf.writeInt16LE(Math.round(l * 32767), offset);
  buf.writeInt16LE(Math.round(r * 32767), offset + 2);
  offset += 4;
}

const outPath = path.resolve("public/audio/rainy_crossing.wav");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${(buf.length / 1024).toFixed(1)} KB)`);
