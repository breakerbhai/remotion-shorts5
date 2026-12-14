// Synthesizes synchronized cinema SFX for TankSnowmanShort (10.0s @ 44.1kHz stereo WAV)
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 10.0;
const SAMPLES = Math.floor(SR * DURATION);
const FIRE_T = 86 / 30; // 2.8667s
const IMPACT_T = 164 / 30; // 5.4667s

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 424242;
function rand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 4294967296;
}
function grand() {
  return rand() * 2 - 1;
}

// 1. Cold Arctic Wind Bed + Low Diesel Tank Idle Rumble
let windLP = 0;
let idleLP = 0;
for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();
  windLP = windLP * 0.985 + n * 0.015;
  const gust = 0.65 + 0.35 * Math.sin(t * 1.1) * Math.cos(t * 0.43);
  const wind = windLP * 0.65 * gust;

  // Heavy tank turbine/diesel idle hum before firing
  const idleEnv = t < FIRE_T ? 1.0 : Math.max(0.25, 1 - (t - FIRE_T) * 0.15);
  idleLP = idleLP * 0.92 + (Math.sin(t * 2 * Math.PI * 38) * 0.5 + Math.sin(t * 2 * Math.PI * 76) * 0.25 + n * 0.12) * 0.08;
  const idle = idleLP * idleEnv;

  // Turret hydraulic servo whine (0.25s .. 2.3s)
  let servo = 0;
  if (t > 0.25 && t < 2.35) {
    const sEnv = Math.sin(Math.min(1, (t - 0.25) / 0.2) * Math.PI * 0.5) *
                 Math.sin(Math.min(1, (2.35 - t) / 0.25) * Math.PI * 0.5);
    servo = (Math.sin(t * 2 * Math.PI * 240) * 0.5 + Math.sin(t * 2 * Math.PI * 485) * 0.3) * 0.028 * sEnv;
  }

  left[i] += wind + idle + servo * 0.85;
  right[i] += wind * 0.94 + idle + servo * 1.05;
}

// 2. 120mm Cannon Firing Boom, Crack, Sub-Bass & Metallic Breech Recoil
let fireNoiseLP = 0;
for (let i = Math.floor(FIRE_T * SR); i < SAMPLES; i++) {
  const dt = i / SR - FIRE_T;
  if (dt > 3.2) break;

  // Initial supersonic muzzle crack (0..80ms)
  const crackEnv = Math.exp(-dt * 42);
  const crack = grand() * crackEnv * 0.95;

  // Massive low-end cannon punch (32Hz -> 18Hz pitch drop)
  const punchFreq = 22 + 58 * Math.exp(-dt * 16);
  const punch = Math.sin(2 * Math.PI * punchFreq * dt) * Math.exp(-dt * 4.6) * 0.85;

  // Rolling snowfield echo / propellant roar
  fireNoiseLP = fireNoiseLP * 0.955 + grand() * 0.045;
  const roar = fireNoiseLP * Math.exp(-dt * 1.9) * 1.45;

  // Metallic breech block clank at +0.18s
  let clank = 0;
  if (dt > 0.16 && dt < 0.45) {
    const cdt = dt - 0.16;
    clank = (Math.sin(2 * Math.PI * 620 * cdt) + Math.sin(2 * Math.PI * 1180 * cdt) * 0.6) * Math.exp(-cdt * 24) * 0.18;
  }

  const total = crack + punch + roar + clank;
  left[i] += total * 0.96;
  right[i] += total * 0.88;
}

// 3. High-Velocity Shell Doppler Whistle (FIRE_T + 0.1s .. IMPACT_T)
let whistleLP = 0;
for (let i = Math.floor((FIRE_T + 0.08) * SR); i < Math.floor(IMPACT_T * SR); i++) {
  const t = i / SR;
  const u = (t - FIRE_T) / (IMPACT_T - FIRE_T);
  const env = Math.sin(u * Math.PI);
  // Doppler pitch drop as shell passes camera mid-flight
  const freq = 920 - 380 * u;
  const tone = Math.sin(2 * Math.PI * freq * t) * 0.12;
  whistleLP = whistleLP * 0.9 + grand() * 0.1;
  const air = whistleLP * 0.45;
  const panR = Math.min(1, 0.35 + u * 0.65);
  const panL = 1.2 - panR;
  left[i] += (tone + air) * env * 0.38 * panL;
  right[i] += (tone + air) * env * 0.38 * panR;
}

// 4. Snowman Impact Detonation + Crunchy Ice Shatter + Settling Debris
let impLP = 0;
for (let i = Math.floor(IMPACT_T * SR); i < SAMPLES; i++) {
  const dt = i / SR - IMPACT_T;
  if (dt > 4.4) break;

  const blastEnv = Math.exp(-dt * 32);
  const blast = grand() * blastEnv * 0.92;

  const thumpFreq = 26 + 68 * Math.exp(-dt * 18);
  const thump = Math.sin(2 * Math.PI * thumpFreq * dt) * Math.exp(-dt * 5.2) * 0.88;

  // Crunchy snow & ice shard burst (band-passed crisp crackles)
  const iceCrunch = grand() * Math.exp(-dt * 5.8) * (0.45 + 0.55 * Math.abs(Math.sin(dt * 95)));
  impLP = impLP * 0.96 + grand() * 0.04;
  const powderWhoosh = impLP * Math.exp(-dt * 1.45) * 1.2;

  // Individual ice/coal/stick landing patters between 0.55s and 2.1s
  let scatter = 0;
  if (dt > 0.5 && dt < 2.2) {
    if (Math.sin(dt * 173) > 0.94) {
      scatter = grand() * 0.14 * Math.exp(-(dt - 0.5) * 1.1);
    }
  }

  left[i] += blast + thump + iceCrunch * 0.36 + powderWhoosh + scatter * 0.9;
  right[i] += blast + thump + iceCrunch * 0.42 + powderWhoosh + scatter * 1.1;
}

// Soft limiter + normalization to ~ -14 LUFS / -1 dBTP
let sumSq = 0;
for (let i = 0; i < SAMPLES; i++) {
  sumSq += left[i] * left[i] + right[i] * right[i];
}
const rms = Math.sqrt(sumSq / (SAMPLES * 2));
const targetRms = 0.16; // ~ -14 LUFS feel
const gain = rms > 0 ? targetRms / rms : 1;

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
buf.writeUInt16LE(1, 20); // PCM
buf.writeUInt16LE(2, 22); // Stereo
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

const outPath = path.resolve("public/audio/tank_snowman.wav");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${(buf.length / 1024).toFixed(1)} KB)`);
