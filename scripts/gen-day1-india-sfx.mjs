// Synthesizes 53.0s stereo cinematic SFX & war-drums track for Day1IndiaKiFauj (30fps, 1590 frames).
// Normalized cleanly so that when mounted at volume={0.28} in Remotion, VO at 1.0 stays crisp in foreground.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 53.0;
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 19470815;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// Scene cut times (seconds)
const T_S2 = 180 / 30;  // 6.0s
const T_S3 = 330 / 30;  // 11.0s
const T_S4 = 540 / 30;  // 18.0s
const T_BOOM = 630 / 30; // 21.0s (missile impact!)
const T_S5 = 750 / 30;  // 25.0s
const T_S6 = 960 / 30;  // 32.0s
const T_S7 = 1170 / 30; // 39.0s
const T_S8 = 1410 / 30; // 47.0s

let windLP = 0;
let windBP = 0;
let fireLP = 0;
let rumbleLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  // 1. Arid border wind ambience (continuous subtle bed)
  windLP = windLP * 0.992 + n * 0.008;
  windBP = windBP * 0.96 + (n - windLP) * 0.04;
  const windSwell = 0.7 + 0.3 * Math.sin(t * 0.45);
  let mixL = windLP * 0.22 * windSwell + windBP * 0.05;
  let mixR = windLP * 0.20 * windSwell + windBP * 0.06;

  // 2. Scene 1 (0-6s): Low ominous war drums
  if (t < T_S2 + 0.4) {
    const fadeOut = t > T_S2 ? Math.max(0, 1 - (t - T_S2) / 0.4) : 1;
    const beatPeriod = 0.75;
    const bt = t % beatPeriod;
    const drumEnv = Math.exp(-bt * 9.5);
    const drum = Math.sin(2 * Math.PI * (48 + 30 * Math.exp(-bt * 24)) * bt) * drumEnv * 0.55;
    const subPulse = Math.sin(2 * Math.PI * 36 * t) * 0.08;
    mixL += (drum + subPulse) * fadeOut;
    mixR += (drum + subPulse) * fadeOut;
  }

  // 3. Scene 2 (6.0s): Heavy bass thud on whip-pan arrival
  if (t >= T_S2 && t < T_S2 + 1.8) {
    const dt = t - T_S2;
    const thud = Math.sin(2 * Math.PI * (34 + 68 * Math.exp(-dt * 14)) * dt) * Math.exp(-dt * 3.8) * 0.85;
    const airWhoosh = n * Math.exp(-dt * 12) * 0.24;
    mixL += thud + airWhoosh;
    mixR += thud + airWhoosh * 0.9;
  }

  // 4. Scene 3 (11-18s): Low tension hum + subtle mocking laughter cadence
  if (t >= T_S3 && t < T_S4) {
    const dt = t - T_S3;
    const tension = (Math.sin(2 * Math.PI * 55 * t) + 0.5 * Math.sin(2 * Math.PI * 58 * t)) * 0.09;
    let laugh = 0;
    for (const lt of [1.2, 1.55, 1.9, 3.6, 3.92, 4.25]) {
      if (dt >= lt && dt < lt + 0.22) {
        const u = dt - lt;
        laugh += Math.sin(2 * Math.PI * (190 - u * 160) * u) * Math.exp(-u * 14) * 0.16;
      }
    }
    mixL += tension + laugh;
    mixR += tension + laugh * 0.92;
  }

  // 5. Scene 4 Part A (18-21s): Sonic fighter jet flyby + descending missile whistle
  if (t >= T_S4 && t < T_BOOM + 0.2) {
    const dt = t - T_S4;
    const pan = Math.sin((dt / 3.0) * Math.PI * 0.5);
    const jetEnv = Math.sin(Math.min(1, dt / 2.2) * Math.PI);
    const jetRoar = (windLP * 1.8 + n * 0.12) * jetEnv * 0.55;
    const jetTone = Math.sin(2 * Math.PI * (240 - dt * 45) * dt) * jetEnv * 0.14;
    mixL += (jetRoar + jetTone) * (1.15 - pan * 0.5);
    mixR += (jetRoar + jetTone) * (0.65 + pan * 0.5);

    // Descending missile whistle (19.6s -> 21.0s)
    if (t >= 19.6 && t < T_BOOM) {
      const mdt = t - 19.6;
      const u = mdt / 1.4;
      const freq = 1650 - u * 1280;
      const whistle = Math.sin(2 * Math.PI * freq * mdt) * (0.08 + u * 0.24);
      mixL += whistle;
      mixR += whistle;
    }
  }

  // 6. Scene 4 Part B (21.0s): Massive ground explosion boom + shockwave + fire crackle
  if (t >= T_BOOM && t < T_BOOM + 4.5) {
    const dt = t - T_BOOM;
    const subBoom = Math.sin(2 * Math.PI * (26 + 85 * Math.exp(-dt * 11)) * dt) * Math.exp(-dt * 1.9) * 1.15;
    const blastNoise = n * Math.exp(-dt * 2.8) * 0.85;
    rumbleLP = rumbleLP * 0.96 + n * 0.04;
    const debris = rumbleLP * Math.exp(-dt * 0.85) * 1.25;
    mixL += subBoom + blastNoise + debris;
    mixR += subBoom + blastNoise * 0.94 + debris;
  }

  // Continuous crackling fire (21.4s -> 35s)
  if (t >= T_BOOM + 0.4 && t < T_S6 + 3.0) {
    const fireEnv = t > T_S6 ? Math.max(0, 1 - (t - T_S6) / 3.0) : 1;
    fireLP = fireLP * 0.93 + n * 0.07;
    const pop = Math.abs(n) > 0.965 ? n * 0.22 : 0;
    const crackle = (fireLP * 0.45 + pop) * fireEnv;
    mixL += crackle;
    mixR += crackle * 0.9;
  }

  // 7. Scene 5 (25-32s): Goosebumps riser + patriotic dhol beat build-up
  if (t >= T_S5 && t < T_S6) {
    const dt = t - T_S5;
    const u = dt / 7.0;
    const riser = Math.sin(2 * Math.PI * (90 + u * 210) * dt) * (0.04 + u * 0.14);
    const dholPeriod = 0.5;
    const dbt = dt % dholPeriod;
    const dhol =
      (Math.sin(2 * Math.PI * (64 + 40 * Math.exp(-dbt * 22)) * dbt) * Math.exp(-dbt * 11) +
        n * Math.exp(-dbt * 28) * 0.18) *
      (0.18 + u * 0.55);
    mixL += riser + dhol;
    mixR += riser + dhol;
  }

  // 8. Scene 6 (32-39s): Punchy UI pop/whoosh + steady dhol groove
  if (t >= T_S6 && t < T_S7) {
    const dt = t - T_S6;
    const dholPeriod = 0.5;
    const dbt = dt % dholPeriod;
    const dhol = Math.sin(2 * Math.PI * (62 + 35 * Math.exp(-dbt * 20)) * dbt) * Math.exp(-dbt * 10) * 0.45;
    let popWhoosh = 0;
    if (dt >= 0.35 && dt < 0.85) {
      const pdt = dt - 0.35;
      const whoosh = n * Math.sin(Math.min(1, pdt / 0.25) * Math.PI) * 0.28;
      const chime = Math.sin(2 * Math.PI * (pdt < 0.12 ? 523.25 : 783.99) * pdt) * Math.exp(-pdt * 9) * 0.38;
      popWhoosh = whoosh + chime;
    }
    mixL += dhol + popWhoosh;
    mixR += dhol + popWhoosh;
  }

  // 9. Scene 7 (39-47s): Rapid metallic spawn/lock clicks + tank rumble
  if (t >= T_S7 && t < T_S8) {
    const dt = t - T_S7;
    let clicks = 0;
    for (const ct of [0.6, 1.5, 2.4, 3.3, 4.2, 5.1]) {
      if (dt >= ct && dt < ct + 0.22) {
        const cdt = dt - ct;
        const clack = Math.sin(2 * Math.PI * 1150 * cdt) * Math.exp(-cdt * 35) * 0.45;
        const lock = Math.sin(2 * Math.PI * 165 * cdt) * Math.exp(-cdt * 18) * 0.35;
        clicks += clack + lock;
      }
    }
    // Tank diesel & tracks entering (41.5s -> 47s)
    let tank = 0;
    if (t >= 41.5) {
      const tEnv = Math.min(1, (t - 41.5) / 1.0);
      tank = (Math.sin(2 * Math.PI * 44 * t) * 0.22 + windLP * 0.8) * tEnv;
    }
    mixL += clicks + tank;
    mixR += clicks + tank;
  }

  // 10. Scene 8 (47-53s): Epic finale deep drum hits + heroic chord swell
  if (t >= T_S8) {
    const dt = t - T_S8;
    let hits = 0;
    for (const ht of [0.1, 2.1, 4.1, 5.0]) {
      if (dt >= ht && dt < ht + 1.4) {
        const hdt = dt - ht;
        hits += Math.sin(2 * Math.PI * (36 + 55 * Math.exp(-hdt * 16)) * hdt) * Math.exp(-hdt * 3.4) * 0.85;
      }
    }
    const swell = Math.min(1, dt / 1.2);
    const chord =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220.0 * t) +
        Math.sin(2 * Math.PI * 293.66 * t)) *
      0.065 *
      swell;
    mixL += hits + chord;
    mixR += hits + chord;
  }

  left[i] = mixL;
  right[i] = mixR;
}

// Soft limiter + target RMS around -15 dBFS so volume={0.28} in Remotion stays crisp below VO
let sumSq = 0;
for (let i = 0; i < SAMPLES; i++) {
  sumSq += left[i] * left[i] + right[i] * right[i];
}
const rms = Math.sqrt(sumSq / (SAMPLES * 2));
const gain = rms > 0 ? 0.22 / rms : 1;

for (let i = 0; i < SAMPLES; i++) {
  left[i] = Math.tanh(left[i] * gain);
  right[i] = Math.tanh(right[i] * gain);
}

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
  buf.writeInt16LE((l * 32767) | 0, offset);
  buf.writeInt16LE((r * 32767) | 0, offset + 2);
  offset += 4;
}

const outPath = path.resolve("public/audio/day1_india_ki_fauj_sfx.wav");
fs.writeFileSync(outPath, buf);
console.log("Generated SFX WAV:", outPath, "bytes:", buf.length, "duration:", DURATION + "s");
