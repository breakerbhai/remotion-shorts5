// Synthesizes 48.0s stereo SFX track for Day14ViewsShort (30fps, 1440 frames).
// Mounted at volume={0.22} in Remotion so VO at 1.0 stays crisp in foreground.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 48.0;
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261219;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

function addBell(tStart, freq, dur, amp, pan = 0) {
  const i0 = Math.floor(tStart * SR);
  const len = Math.floor(dur * SR);
  const lGain = Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < len; k++) {
    const idx = i0 + k;
    if (idx < 0 || idx >= SAMPLES) continue;
    const lt = k / SR;
    const env = Math.exp(-lt * (5.5 / dur)) * Math.min(1, lt * 180);
    const sig =
      (Math.sin(2 * Math.PI * freq * lt) * 0.72 +
        Math.sin(2 * Math.PI * freq * 2.0 * lt) * 0.22 +
        Math.sin(2 * Math.PI * freq * 3.01 * lt) * 0.06) *
      env *
      amp;
    left[idx] += sig * lGain;
    right[idx] += sig * rGain;
  }
}

function addSwoosh(tStart, dur, f0, f1, amp, pan = 0) {
  const i0 = Math.floor(tStart * SR);
  const len = Math.floor(dur * SR);
  const lGain = Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = Math.sin(((pan + 1) * Math.PI) / 4);
  let lp = 0;
  for (let k = 0; k < len; k++) {
    const idx = i0 + k;
    if (idx < 0 || idx >= SAMPLES) continue;
    const u = k / len;
    const lt = k / SR;
    const env = Math.sin(Math.PI * u);
    const f = f0 + (f1 - f0) * u;
    lp = lp * 0.86 + grand() * 0.14;
    const sig = (Math.sin(2 * Math.PI * f * lt) * 0.35 + lp * 0.9) * env * amp;
    left[idx] += sig * lGain;
    right[idx] += sig * rGain;
  }
}

function addTap(tStart, freq, amp, pan = 0) {
  const i0 = Math.floor(tStart * SR);
  const len = Math.floor(0.14 * SR);
  const lGain = Math.cos(((pan + 1) * Math.PI) / 4);
  const rGain = Math.sin(((pan + 1) * Math.PI) / 4);
  for (let k = 0; k < len; k++) {
    const idx = i0 + k;
    if (idx < 0 || idx >= SAMPLES) continue;
    const lt = k / SR;
    const env = Math.exp(-lt * 34);
    const thud = Math.sin(2 * Math.PI * (freq * Math.exp(-lt * 10)) * lt) * env;
    const click = grand() * Math.exp(-lt * 90) * 0.35;
    const sig = (thud + click) * amp;
    left[idx] += sig * lGain;
    right[idx] += sig * rGain;
  }
}

function addClockTick(tStart, high, amp) {
  const i0 = Math.floor(tStart * SR);
  const len = Math.floor(0.055 * SR);
  for (let k = 0; k < len; k++) {
    const idx = i0 + k;
    if (idx < 0 || idx >= SAMPLES) continue;
    const lt = k / SR;
    const env = Math.exp(-lt * 85);
    const f = high ? 1950 : 1420;
    const sig = (Math.sin(2 * Math.PI * f * lt) * 0.65 + grand() * 0.35) * env * amp;
    left[idx] += sig * 0.95;
    right[idx] += sig * 0.95;
  }
}

// Gentle warm room ambience bed
let roomLP = 0;
for (let i = 0; i < SAMPLES; i++) {
  roomLP = roomLP * 0.994 + grand() * 0.006;
  left[i] = roomLP * 0.07;
  right[i] = roomLP * 0.07;
}

// Scene 1 (0-8s): subtle pop whooshes on floating icons & fast zoom at 4.5s
addBell(0.35, 880, 0.25, 0.18, -0.3);
addBell(0.65, 1046, 0.25, 0.18, 0.3);
addSwoosh(4.4, 0.45, 220, 620, 0.24, 0);

// Scene 2 (8-16s): Milestone card pop + 400 followers chime + 40K notification ping + confetti burst
addSwoosh(8.05, 0.28, 300, 780, 0.25, 0.2);
addBell(9.2, 987.77, 0.35, 0.28, -0.15);
addBell(9.34, 1318.5, 0.45, 0.32, 0.15);
// 40K notification ping + happy arpeggio at ~12.8s-13.5s
addBell(12.85, 1174.66, 0.55, 0.48, 0.0);
addBell(12.97, 1567.98, 0.65, 0.52, 0.1);
addSwoosh(13.1, 0.35, 420, 1250, 0.28, 0);

// Scene 3 (16-26s): Bedroom Night (1:00 AM) + Morning (7:00 AM)
// Night slow clock ticks (16.2s - 22.8s)
for (let t = 16.2, n = 0; t < 22.8; t += 0.75, n++) {
  addClockTick(t, n % 2 === 0, 0.18);
}
// 3x phone refresh swooshes at night
addSwoosh(18.0, 0.22, 340, 880, 0.28, 0.2);
addBell(18.18, 1320, 0.18, 0.16, 0.2);
addSwoosh(19.8, 0.22, 340, 880, 0.28, 0.2);
addBell(19.98, 1320, 0.18, 0.16, 0.2);
addSwoosh(21.5, 0.22, 340, 880, 0.28, 0.2);
addBell(21.68, 1320, 0.18, 0.16, 0.2);

// Morning wipe (23.0s) + morning refresh swoosh
addSwoosh(22.95, 0.36, 260, 960, 0.34, 0);
addBell(23.15, 784, 0.45, 0.22, -0.2);
addBell(23.32, 1046.5, 0.45, 0.22, 0.2);
addSwoosh(24.3, 0.22, 360, 920, 0.26, 0.2);
addSwoosh(25.3, 0.22, 360, 920, 0.26, 0.2);

// Scene 4 (26-33s): Karkhana 10:00 AM — soft hammer/cushion taps (L) + refresh swooshes (R)
for (const tt of [26.7, 27.5, 28.4, 29.3, 30.2, 31.1, 32.0]) {
  addTap(tt, 118, 0.42, -0.35);
}
for (const st of [27.8, 29.7, 31.5]) {
  addSwoosh(st, 0.2, 380, 940, 0.25, 0.35);
  addBell(st + 0.14, 1480, 0.14, 0.14, 0.35);
}

// Scene 5 (33-39s): Punchline 3:00 PM -> 7:00 PM — rapid clock tick-tock + final cushion tap
for (let t = 33.1, n = 0; t < 38.6; t += 0.16, n++) {
  addClockTick(t, n % 2 === 0, 0.26);
}
addTap(34.6, 105, 0.44, -0.2);
addSwoosh(36.2, 0.45, 500, 180, 0.22, 0); // tired sigh whoosh

// Scene 6 (39-48s): CTA Ending — Follow & Share button pops
addSwoosh(39.05, 0.28, 280, 740, 0.24, 0);
addBell(41.4, 880, 0.32, 0.3, -0.25);
addBell(41.52, 1174.66, 0.35, 0.32, -0.25);
addBell(44.2, 987.77, 0.32, 0.3, 0.25);
addBell(44.32, 1318.5, 0.4, 0.32, 0.25);

// Soft limiter + 16-bit PCM WAV export
const outPath = path.resolve("public/audio/day14_views_sfx.wav");
const buf = Buffer.alloc(44 + SAMPLES * 4);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + SAMPLES * 4, 4);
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
buf.writeUInt32LE(SAMPLES * 4, 40);

for (let i = 0; i < SAMPLES; i++) {
  const l = Math.max(-0.95, Math.min(0.95, Math.tanh(left[i])));
  const r = Math.max(-0.95, Math.min(0.95, Math.tanh(right[i])));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}

fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${(buf.length / 1024 / 1024).toFixed(2)} MB, ${DURATION}s)`);
