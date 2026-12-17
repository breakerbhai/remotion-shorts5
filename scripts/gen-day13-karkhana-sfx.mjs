// Synthesizes 78.0s stereo cinematic SFX & tension bed for Day13KarkhanaShort (30fps, 2340 frames).
// Mounted at volume={0.26} in Remotion so VO at 1.0 stays crisp in foreground.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 78.0;
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261213;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// Scene cut times (seconds)
const T_S2 = 120 / 30;   // 4.0s
const T_S3 = 330 / 30;   // 11.0s
const T_S4 = 510 / 30;   // 17.0s
const T_S5 = 780 / 30;   // 26.0s
const T_S6 = 990 / 30;   // 33.0s
const T_S7 = 1260 / 30;  // 42.0s
const T_S8 = 1530 / 30;  // 51.0s
const T_S9 = 1830 / 30;  // 61.0s
const T_S10 = 2040 / 30; // 68.0s

let roomLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  // Subtle karkhana workshop/night ambience bed
  roomLP = roomLP * 0.992 + n * 0.008;
  let mixL = roomLP * 0.16;
  let mixR = roomLP * 0.15;

  // Scene 1 (0-4s): Punchy riser SFX
  if (t < T_S2) {
    const u = t / T_S2;
    const riser = Math.sin(2 * Math.PI * (70 + u * 240) * t) * (0.04 + u * 0.18);
    const hit = t < 0.5 ? Math.sin(2 * Math.PI * 52 * t) * Math.exp(-t * 8) * 0.45 : 0;
    mixL += riser + hit;
    mixR += riser + hit;
  }

  // Scene 2 (4-11s): Subtle phone dialing / ringing bursts (7.2s - 10.6s)
  if (t >= 7.2 && t < T_S3) {
    const dt = t - 7.2;
    const ringCycle = dt % 1.4;
    if (ringCycle < 0.55) {
      const env = Math.sin((ringCycle / 0.55) * Math.PI);
      const ring = (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 480 * t)) * 0.14 * env;
      mixL += ring;
      mixR += ring;
    }
  }

  // Scene 3 (11-17s): Subtle phone line hum
  if (t >= T_S3 && t < T_S4) {
    const pulse = (t % 0.75) < 0.12 ? Math.exp(-(t % 0.75) * 20) * 0.1 : 0;
    mixL += Math.sin(2 * Math.PI * 98 * t) * (0.03 + pulse);
    mixR += Math.sin(2 * Math.PI * 98 * t) * (0.03 + pulse);
  }

  // Scene 4 (17-26s): Soft chime SFX on "PAKKA WADA" pop (19.5s)
  if (t >= 19.5 && t < 20.6) {
    const dt = t - 19.5;
    const chime =
      (Math.sin(2 * Math.PI * 587.33 * dt) * 0.28 + Math.sin(2 * Math.PI * 880.0 * dt) * 0.22) *
      Math.exp(-dt * 4.2);
    mixL += chime;
    mixR += chime;
  }

  // Scene 5 (26-33s): Thought bubble pop SFX (26.6s) + calm night pad
  if (t >= T_S5 && t < T_S6) {
    const dt = t - T_S5;
    if (dt >= 0.55 && dt < 0.85) {
      const pdt = dt - 0.55;
      const pop = Math.sin(2 * Math.PI * (340 + pdt * 1400) * pdt) * Math.exp(-pdt * 18) * 0.42;
      mixL += pop;
      mixR += pop;
    }
    mixL += Math.sin(2 * Math.PI * 110 * t) * 0.04;
    mixR += Math.sin(2 * Math.PI * 110 * t) * 0.04;
  }

  // Scene 6 (33-42s): Soft heartbeat thud SFX (lub-dub every 0.9s) + low suspense drone
  if (t >= T_S6 && t < T_S7) {
    const dt = t - T_S6;
    const hb = dt % 0.92;
    let beat = 0;
    if (hb < 0.16) beat += Math.sin(2 * Math.PI * 48 * hb) * Math.exp(-hb * 24) * 0.58;
    if (hb >= 0.22 && hb < 0.38) {
      const hb2 = hb - 0.22;
      beat += Math.sin(2 * Math.PI * 42 * hb2) * Math.exp(-hb2 * 26) * 0.44;
    }
    const drone = Math.sin(2 * Math.PI * 58 * t) * 0.06;
    mixL += beat + drone;
    mixR += beat + drone;
  }

  // Scene 7 (42-51s): Whip-pan whoosh + record scratch / shock chime at 42.0s & 45.2s
  if (t >= T_S7 && t < T_S7 + 0.45) {
    const dt = t - T_S7;
    const scratch = Math.sin(2 * Math.PI * (920 - dt * 1650) * dt) * Math.exp(-dt * 7.5) * 0.46 + n * Math.exp(-dt * 12) * 0.22;
    mixL += scratch;
    mixR += scratch;
  }
  if (t >= 45.2 && t < 46.2) {
    const dt = t - 45.2;
    const sting = (Math.sin(2 * Math.PI * 622.25 * dt) + Math.sin(2 * Math.PI * 659.25 * dt)) * Math.exp(-dt * 3.5) * 0.24;
    mixL += sting;
    mixR += sting;
  }

  // Scene 8 (51-61s): Low bass drop SFX at 51.2s + tense rumble
  if (t >= T_S8 && t < T_S8 + 2.2) {
    const dt = t - T_S8;
    const drop = Math.sin(2 * Math.PI * (95 * Math.exp(-dt * 2.2) + 28) * dt) * Math.exp(-dt * 1.9) * 0.75;
    const crack = n * Math.exp(-dt * 14) * 0.25;
    mixL += drop + crack;
    mixR += drop + crack;
  }

  // Scene 9 (61-68s): Clean pop SFX at 61.35s ("DOUBLE VERIFY FIRST!")
  if (t >= 61.35 && t < 61.9) {
    const dt = t - 61.35;
    const pop = Math.sin(2 * Math.PI * (dt < 0.08 ? 523.25 : 783.99) * dt) * Math.exp(-dt * 11) * 0.36;
    mixL += pop;
    mixR += pop;
  }

  // Scene 10 (68-78s): Warm closing chord & subtle beat
  if (t >= T_S10) {
    const dt = t - T_S10;
    const swell = Math.min(1, dt / 0.8);
    const chord =
      (Math.sin(2 * Math.PI * 196.0 * t) +
        Math.sin(2 * Math.PI * 246.94 * t) +
        Math.sin(2 * Math.PI * 293.66 * t)) *
      0.055 *
      swell;
    const hit = dt < 0.8 ? Math.sin(2 * Math.PI * 55 * dt) * Math.exp(-dt * 5.5) * 0.42 : 0;
    mixL += chord + hit;
    mixR += chord + hit;
  }

  left[i] = mixL;
  right[i] = mixR;
}

// Normalize so volume={0.26} in Remotion remains comfortably under VO
let sumSq = 0;
for (let i = 0; i < SAMPLES; i++) {
  sumSq += left[i] * left[i] + right[i] * right[i];
}
const rms = Math.sqrt(sumSq / (SAMPLES * 2));
const gain = rms > 0 ? 0.21 / rms : 1;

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

const outPath = path.resolve("public/audio/day13_karkhana_sfx.wav");
fs.writeFileSync(outPath, buf);
console.log("Generated Day 13 SFX WAV:", outPath, "bytes:", buf.length, "duration:", DURATION + "s");
