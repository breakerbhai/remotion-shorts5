// Generates src/videos/gopalBorderPart1/voRms.ts (8040 frames @ 30fps = exact 268.0s)
// from Audio 1 (0..82.0s) + Audio 2 (82.0..268.0s), plus procedural stereo SFX bed.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const A1_SEC = 82.0;
const A2_SEC = 186.0;
const TOTAL_SEC = A1_SEC + A2_SEC; // 268.0s
const TOTAL_FRAMES = TOTAL_SEC * FPS; // 8040

const A1_PATH = path.resolve("public/audio/gopal_border_p1_a1.mp3");
const A2_PATH = path.resolve("public/audio/gopal_border_p1_a2.mp3");
const VORMS_PATH = path.resolve("src/videos/gopalBorderPart1/voRms.ts");
const SFX_PATH = path.resolve("public/audio/gopal_border_p1_sfx.wav");

function decodeRms(filePath, targetFrames) {
  const sr = 16000;
  const buf = execFileSync(
    "ffmpeg",
    ["-v", "error", "-i", filePath, "-ac", "1", "-ar", String(sr), "-f", "s16le", "pipe:1"],
    { maxBuffer: 60 * 1024 * 1024 }
  );
  const totalSamples = Math.floor(buf.length / 2);
  const win = sr / FPS;
  const out = [];
  for (let f = 0; f < targetFrames; f++) {
    const s0 = Math.floor(f * win);
    const s1 = Math.min(totalSamples, Math.floor((f + 1) * win));
    let sum = 0;
    for (let i = s0; i < s1; i++) {
      const v = buf.readInt16LE(i * 2) / 32768;
      sum += v * v;
    }
    out.push(s1 > s0 ? Math.sqrt(sum / (s1 - s0)) : 0);
  }
  return out;
}

const rms1 = decodeRms(A1_PATH, Math.round(A1_SEC * FPS)); // 2460
const rms2 = decodeRms(A2_PATH, Math.round(A2_SEC * FPS)); // 5580
const combined = [...rms1, ...rms2];
const maxRms = Math.max(...combined, 0.001);
const norm = combined.map((v) => Number(Math.min(1, Math.max(0, v / (maxRms * 0.88))).toFixed(3)));

fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
fs.writeFileSync(
  VORMS_PATH,
  `// Auto-generated 30fps normalized VO RMS envelope (8040 frames = 268.0s: 82.0s + 186.0s)
export const GOPAL_P1_TOTAL_FRAMES = ${TOTAL_FRAMES};
export const GOPAL_P1_AUDIO1_FRAMES = ${Math.round(A1_SEC * FPS)};
export const GOPAL_P1_VO_RMS: readonly number[] = ${JSON.stringify(norm)};

export function getGopalP1VoRms(frame: number): number {
  const i = Math.max(0, Math.min(GOPAL_P1_VO_RMS.length - 1, Math.round(frame)));
  return GOPAL_P1_VO_RMS[i] ?? 0;
}
`,
  "utf8"
);
console.log(`Generated ${VORMS_PATH} (${norm.length} frames)`);

// Compact 16kHz stereo SFX bed -> 268.0s (~16MB WAV, lightweight)
const SR = 16000;
const SAMPLES = Math.floor(SR * TOTAL_SEC);
const L = new Float32Array(SAMPLES);
const R = new Float32Array(SAMPLES);
let seed = 20270101;
const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return (seed / 4294967296) * 2 - 1; };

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

// Chunk 01: 3 crimson radar pings + swinging tin murga-daba clank
for (const t of [0.8, 1.5, 2.2, 3.0]) {
  add(t, 0.25, (dt, u) => { const s = Math.sin(2 * Math.PI * 1180 * dt) * Math.exp(-u * 8) * 0.22; return [s, s]; });
}
for (const t of [6.0, 7.2, 8.5, 9.8]) {
  add(t, 0.4, (dt, u) => { const s = (Math.sin(2 * Math.PI * 420 * dt) * 0.3 + rnd() * 0.18) * Math.exp(-u * 7) * 0.3; return [s * 0.8, s]; });
}
// Chunk 02: midnight wind & distant engine rumble
add(27.0, 26.0, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 52 * dt) * 0.16 + rnd() * 0.08) * Math.sin(u * Math.PI) * 0.35;
  return [s, s * 0.9];
});
// Chunk 03: comic horn beep
add(68.0, 0.35, (dt, u) => { const s = Math.sin(2 * Math.PI * 540 * dt) * Math.exp(-u * 4) * 0.2; return [s, s]; });
// Chunk 04: quad-drone buzz + battery thud in shrubs
add(82.5, 11.5, (dt, u) => {
  const env = Math.sin(u * Math.PI);
  const s = (Math.sin(2 * Math.PI * (240 + Math.sin(dt * 12) * 35) * dt) * 0.14 + rnd() * 0.06) * env;
  return [s * (1 - u * 0.3), s * (0.7 + u * 0.3)];
});
add(94.5, 0.85, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * (90 * Math.exp(-u * 4) + 32) * dt) * 0.6 + rnd() * 0.35) * Math.exp(-u * 4.5) * 0.45;
  return [s, s];
});
// Chunk 06: steel almari creak
add(136.5, 1.2, (dt, u) => {
  const s = Math.sin(2 * Math.PI * (310 + u * 180) * dt) * Math.sin(u * Math.PI) * 0.16;
  return [s, s * 0.8];
});
// Chunk 09: distant truck horn
add(221.0, 0.9, (dt, u) => {
  const env = Math.sin(u * Math.PI);
  const s = (Math.sin(2 * Math.PI * 340 * dt) + Math.sin(2 * Math.PI * 425 * dt)) * 0.1 * env;
  return [s, s];
});
// Chunk 10: subtle footsteps & finale chime
for (const t of [248.5, 249.4, 250.3]) {
  add(t, 0.2, (dt, u) => { const s = rnd() * Math.exp(-u * 10) * 0.22; return [s, s]; });
}
add(265.2, 2.2, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 523.25 * dt) * 0.12 + Math.sin(2 * Math.PI * 659.25 * dt) * 0.09) * Math.exp(-u * 2.2);
  return [s, s];
});

const dataLen = SAMPLES * 4;
const buf = Buffer.alloc(44 + dataLen);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + dataLen, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(dataLen, 40);
for (let i = 0; i < SAMPLES; i++) {
  const l = Math.max(-1, Math.min(1, L[i]));
  const r = Math.max(-1, Math.min(1, R[i]));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(SFX_PATH, buf);
console.log(`Generated ${SFX_PATH} (${TOTAL_SEC}s, ${buf.length} bytes)`);
