// Synthesizes exact 43.0s (1290f @ 30fps) stereo SFX bed synced to Day 14 VO cues:
// - Chunk 01 (0.0–4.3s): Russian missile salvo launch whooshes + sub rumble
// - Chunk 02 (4.3–8.6s): 7 staggered missile impacts matching IMPACT_LEDGER
// - Chunk 03 (8.6–12.9s): Smoldering fires + distant low tremor
// - Chunk 04 (12.9–17.2s): Deep stealth B-2 turbine hum sweep
// - Chunk 05 (17.2–21.5s): Red radar warning ping pulses
// - Chunk 06–07 (21.5–30.1s): Kaali-5000 metallic bay hum + lock-seal arc crackle
// - Chunk 08 (30.1–34.4s): Rising mobilization drum pulse
// - Chunk 09 (34.4–38.7s): Kaali-5000 beam charge + discharge + vaporization boom
// - Chunk 10 (38.7–43.0s): Hero salute chime & tight closing hit
import fs from "node:fs";
import path from "node:path";

const SR = 24000;
const DUR = 43.0;
const SAMPLES = Math.floor(SR * DUR);
const outPath = path.resolve("public/audio/day14_india_ki_fauj_sfx.wav");
fs.mkdirSync(path.dirname(outPath), { recursive: true });

const L = new Float32Array(SAMPLES);
const R = new Float32Array(SAMPLES);

let seed = 14012027;
const noise = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

const add = (t0, dur, fn) => {
  const i0 = Math.max(0, Math.floor(t0 * SR));
  const i1 = Math.min(SAMPLES, Math.floor((t0 + dur) * SR));
  for (let i = i0; i < i1; i++) {
    const dt = (i - i0) / SR;
    const [l, r] = fn(dt, dt / dur);
    L[i] += l;
    R[i] += r;
  }
};

// 1. Russian launch whooshes (Chunk 01: 0.4s..3.6s)
for (const lt of [0.35, 0.95, 1.55, 2.2, 2.85, 3.4]) {
  add(lt, 1.15, (dt, u) => {
    const env = Math.sin(u * Math.PI) * Math.exp(-u * 0.9);
    const sig = (noise() * 0.35 + Math.sin(2 * Math.PI * (65 + u * 90) * dt) * 0.25) * env;
    return [sig * 0.85, sig * 0.55];
  });
}

// 2. Staggered persistent impacts matching IMPACT_LEDGER frames / 30
const impactSecs = [142, 158, 176, 194, 212, 228, 244].map((f) => f / 30);
impactSecs.forEach((t, idx) => {
  const pan = idx % 2 === 0 ? 0.3 : 0.72;
  add(t, 1.9, (dt, u) => {
    const sub = Math.sin(2 * Math.PI * (82 * Math.exp(-u * 3.2) + 28) * dt) * Math.exp(-u * 2.8);
    const crack = noise() * Math.exp(-u * 5.2) * 0.75;
    const s = (sub * 0.8 + crack * 0.55) * 0.72;
    return [s * (1 - pan * 0.45), s * (0.55 + pan * 0.45)];
  });
});

// 3. B-2 stealth low turbine hum (Chunk 04: 12.9s..17.2s)
add(12.9, 4.4, (dt, u) => {
  const env = Math.sin(u * Math.PI);
  const hum = (Math.sin(2 * Math.PI * (58 + 14 * u) * dt) * 0.4 + Math.sin(2 * Math.PI * 116 * dt) * 0.16 + noise() * 0.08) * env * 0.42;
  return [hum * (1 - u * 0.4), hum * (0.6 + u * 0.4)];
});

// 4. Crimson radar lock pings (Chunk 05: 17.2s..21.5s)
for (let k = 0; k < 6; k++) {
  add(17.35 + k * 0.68, 0.28, (dt, u) => {
    const s = Math.sin(2 * Math.PI * 1240 * dt) * Math.exp(-u * 7.5) * 0.28;
    return [s, s];
  });
}

// 5. Kaali-5000 containment hum & lock-seal arc sparks (Chunks 06–07: 21.5s..30.1s)
add(21.5, 8.6, (dt, u) => {
  const env = Math.min(1, u * 4) * Math.min(1, (1 - u) * 3);
  const hum = (Math.sin(2 * Math.PI * 92 * dt) * 0.24 + Math.sin(2 * Math.PI * 184 * dt) * 0.1) * env;
  const arc = Math.sin(dt * 19) > 0.92 ? noise() * 0.14 : 0;
  return [hum + arc, hum - arc * 0.5];
});

// 6. Rally war-drum pulse (Chunk 08: 30.1s..34.4s)
for (let k = 0; k < 8; k++) {
  add(30.2 + k * 0.52, 0.36, (dt, u) => {
    const s = Math.sin(2 * Math.PI * (110 * Math.exp(-u * 4.5) + 46) * dt) * Math.exp(-u * 5.0) * 0.55;
    return [s, s];
  });
}

// 7. Kaali-5000 simulated beam discharge & vaporization (Chunk 09: 35.73s & 36.47s)
add(34.7, 1.05, (dt, u) => {
  const f = 180 + u * 880;
  const s = Math.sin(2 * Math.PI * f * dt) * Math.pow(u, 1.5) * 0.38;
  return [s, s];
});
add(35.73, 1.3, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 320 * dt) * 0.3 + noise() * 0.4) * Math.exp(-u * 1.4) * 0.65;
  return [s, s];
});
add(36.47, 2.0, (dt, u) => {
  const sub = Math.sin(2 * Math.PI * (76 * Math.exp(-u * 3) + 30) * dt) * Math.exp(-u * 2.2);
  const hiss = noise() * Math.exp(-u * 3.8) * 0.55;
  const s = (sub * 0.8 + hiss * 0.6) * 0.78;
  return [s, s];
});

// 8. Hero closing bass hit (Chunk 10: 42.1s)
add(42.0, 0.95, (dt, u) => {
  const s = Math.sin(2 * Math.PI * (96 * Math.exp(-u * 3.5) + 36) * dt) * Math.exp(-u * 3.2) * 0.58;
  return [s, s];
});

// Write 16-bit stereo WAV
const dataLen = SAMPLES * 4;
const buf = Buffer.alloc(44 + dataLen);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataLen, 4);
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
buf.writeUInt32LE(dataLen, 40);
for (let i = 0; i < SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, L[i]));
  const r = Math.max(-1, Math.min(1, R[i]));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(outPath, buf);
console.log("Generated", outPath, `${DUR}s`, `${buf.length} bytes`);
