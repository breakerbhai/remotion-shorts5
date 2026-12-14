// Synthesizes 24.0s stereo cinema SFX & pulse track for BridgeJumpShort (30fps, 720 frames)
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 24.0;
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 313371;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

const JUMP_T = 95 / 30;  // 3.167s
const SLAM_T = 135 / 30; // 4.500s
const TRANS1_T = 156 / 30;
const TRANS2_T = 291 / 30;
const CARD_T = 325 / 30;
const UI_T = 415 / 30;
const CLIMAX_T = 521 / 30;

let windLP = 0;
let engLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;

  // Ambient canyon wind + subtle upbeat pulse
  windLP = windLP * 0.99 + grand() * 0.01;
  const beat = (t % 0.5) < 0.08 ? Math.exp(-(t % 0.5) * 32) : 0;
  const bassNote = t < TRANS1_T ? 55 : t < TRANS2_T ? 65 : t < CLIMAX_T ? 73.4 : 82.4;
  const pulse = Math.sin(2 * Math.PI * bassNote * t) * beat * 0.16;

  // Shot 1 Engine Roar + Slow-Mo Launch Whoosh + Slam
  let action = 0;
  if (t < 5.2) {
    engLP = engLP * 0.92 + grand() * 0.08;
    const engEnv = Math.min(1, t / 0.8) * (t < JUMP_T ? 1 : 0.45);
    action += (Math.sin(2 * Math.PI * 62 * t) * 0.12 + engLP * 0.2) * engEnv;
  }
  if (t >= JUMP_T && t < SLAM_T + 0.5) {
    const dt = t - JUMP_T;
    const slowWhoosh = Math.sin(2 * Math.PI * (140 - dt * 55) * dt) * Math.exp(-dt * 1.8) * 0.25;
    action += slowWhoosh;
  }
  if (t >= SLAM_T && t < SLAM_T + 1.5) {
    const dt = t - SLAM_T;
    const slam = Math.sin(2 * Math.PI * (28 + 45 * Math.exp(-dt * 12)) * dt) * Math.exp(-dt * 4.5) * 0.65;
    const crunch = grand() * Math.exp(-dt * 9) * 0.48;
    action += slam + crunch;
  }

  // Whip-pan swooshes
  for (const wt of [TRANS1_T, TRANS2_T]) {
    if (t >= wt && t < wt + 0.3) {
      const u = (t - wt) / 0.3;
      action += grand() * Math.sin(u * Math.PI) * 0.34;
    }
  }

  // Shot 2 DAY 1 Cartoon Sputter
  if (t >= 5.5 && t < 9.5) {
    const sput = Math.pow(Math.abs(Math.sin(t * 14)), 6) * 0.08;
    action += Math.sin(2 * Math.PI * 95 * t) * sput;
  }

  // Shot 3 UI Pop Chimes
  for (const pt of [CARD_T, UI_T]) {
    if (t >= pt && t < pt + 0.4) {
      const dt = t - pt;
      const freq = dt < 0.08 ? 587 : 880;
      action += Math.sin(2 * Math.PI * freq * dt) * Math.exp(-dt * 10) * 0.28;
    }
  }

  // Shot 4 Climax Synth Chord + Second Stunt Pass
  if (t >= CLIMAX_T) {
    const dt = t - CLIMAX_T;
    const swell = Math.min(1, dt / 0.6);
    const chord =
      (Math.sin(2 * Math.PI * 220 * t) +
        Math.sin(2 * Math.PI * 277.2 * t) +
        Math.sin(2 * Math.PI * 329.6 * t)) *
      0.045 *
      swell;
    action += chord;
  }

  const mix = windLP * 0.18 + pulse + action;
  left[i] = mix;
  right[i] = mix * 0.96;
}

// Normalize to ~ -14 LUFS
let sumSq = 0;
for (let i = 0; i < SAMPLES; i++) {
  sumSq += left[i] * left[i] + right[i] * right[i];
}
const rms = Math.sqrt(sumSq / (SAMPLES * 2));
const gain = rms > 0 ? 0.14 / rms : 1;

for (let i = 0; i < SAMPLES; i++) {
  left[i] = Math.tanh(left[i] * gain * 0.9);
  right[i] = Math.tanh(right[i] * gain * 0.9);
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

let off = 44;
for (let i = 0; i < SAMPLES; i++) {
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, left[i])) * 32767), off);
  buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, right[i])) * 32767), off + 2);
  off += 4;
}

const outPath = path.resolve("public/audio/bridgejump.wav");
fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${(buf.length / 1024).toFixed(1)} KB)`);
