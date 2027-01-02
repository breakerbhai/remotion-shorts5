// Generates:
//   1. src/videos/gopalBorderPart1/voRms.ts (8040 frames @ 30fps = 268.0s, exact zero-gap Audio 1 + Audio 2)
//   2. public/audio/gopal_border_p1_sfx.wav (original procedural SFX + ducked emotional BGM progression)
// Supports --sfx-only (or graceful skip when ffmpeg is not installed locally).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const A1_FRAMES = 2449; // 81.633s exact MP3 duration
const A2_FRAMES = 5584; // 186.122s exact MP3 duration
const TOTAL_FRAMES = 8040; // 268.0s (7-frame natural ending hold)
const TOTAL_SEC = TOTAL_FRAMES / FPS;

const A1_PATH = path.resolve("public/audio/gopal_border_p1_a1.mp3");
const A2_PATH = path.resolve("public/audio/gopal_border_p1_a2.mp3");
const VORMS_PATH = path.resolve("src/videos/gopalBorderPart1/voRms.ts");
const SFX_PATH = path.resolve("public/audio/gopal_border_p1_sfx.wav");

const sfxOnly = process.argv.includes("--sfx-only");

function hasFfmpeg() {
  try {
    execFileSync("ffmpeg", ["-version"], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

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

if (!sfxOnly && hasFfmpeg()) {
  const rms1 = decodeRms(A1_PATH, A1_FRAMES);
  const rms2 = decodeRms(A2_PATH, A2_FRAMES);
  const tail = new Array(Math.max(0, TOTAL_FRAMES - (A1_FRAMES + A2_FRAMES))).fill(0);
  const combined = [...rms1, ...rms2, ...tail].slice(0, TOTAL_FRAMES);
  const maxRms = Math.max(...combined, 0.001);
  const norm = combined.map((v) => Number(Math.min(1, Math.max(0, v / (maxRms * 0.88))).toFixed(3)));

  fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
  fs.writeFileSync(
    VORMS_PATH,
    `// Auto-generated 30fps normalized VO RMS envelope (8040 frames = 268.0s: 2449 + 5584 + 7f tail hold)
export const GOPAL_P1_TOTAL_FRAMES = ${TOTAL_FRAMES};
export const GOPAL_P1_AUDIO1_FRAMES = ${A1_FRAMES};
export const GOPAL_P1_VO_RMS: readonly number[] = ${JSON.stringify(norm)};

export function getGopalP1VoRms(frame: number): number {
  const i = Math.max(0, Math.min(GOPAL_P1_VO_RMS.length - 1, Math.round(frame)));
  return GOPAL_P1_VO_RMS[i] ?? 0;
}
`,
    "utf8"
  );
  console.log(`Generated ${VORMS_PATH} (${norm.length} frames, zero-gap stitch at f${A1_FRAMES})`);
} else {
  console.log(`Skipping voRms.ts decode (${sfxOnly ? "--sfx-only" : "ffmpeg not available locally"}).`);
}

// ============================================================================
// ORIGINAL PROCEDURAL INSTRUMENTAL BGM + SYNCED SFX BED (16kHz stereo, 268.0s)
// Softly mixed so narration remains 100% dominant and crystal-clear.
// ============================================================================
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

// Soft plucked string / marimba note helper
const pluck = (t, freq, dur = 0.45, amp = 0.08, pan = 0) => {
  add(t, dur, (dt, u) => {
    const env = Math.exp(-u * 6.5) * Math.min(1, dt * 80);
    const s = (Math.sin(2 * Math.PI * freq * dt) * 0.72 + Math.sin(4 * Math.PI * freq * dt) * 0.22) * env * amp;
    return [s * (1 - Math.max(0, pan)), s * (1 + Math.min(0, pan))];
  });
};

// Soft atmospheric pad chord helper
const pad = (t0, dur, f1, f2, amp = 0.045) => {
  add(t0, dur, (dt, u) => {
    const env = Math.sin(u * Math.PI);
    const lfo = 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.35 * dt);
    const s = (Math.sin(2 * Math.PI * f1 * dt) + Math.sin(2 * Math.PI * f2 * dt) * 0.65) * env * lfo * amp;
    return [s * 0.95, s * 1.05];
  });
};

// 1. EMOTIONAL INSTRUMENTAL PROGRESSION (ducked underneath narration)
// Scene 01 (0..17.17s): Mysterious military drone -> light comedic plucks on reveal
pad(0, 10, 82.4, 123.5, 0.05);
for (let t = 10.5; t < 17; t += 0.9) pluck(t, t % 1.8 < 0.9 ? 293.66 : 369.99, 0.35, 0.055, Math.sin(t) * 0.3);

// Scene 02 (17.17..59.17s): Midnight tension bed
pad(17.2, 42, 73.4, 110.0, 0.042);
// Gentle low wind bed across midnight scenes
add(17.2, 42, (dt, u) => {
  const env = Math.sin(u * Math.PI);
  const s = rnd() * (0.018 + 0.012 * Math.sin(dt * 0.6)) * env;
  return [s, s * 0.88];
});

// Scene 03 (59.17..81.63s): Quirky flashback mystery plucks
pad(59.2, 22, 92.5, 138.6, 0.032);
for (let t = 60.0; t < 80.5; t += 1.2) {
  const notes = [261.63, 311.13, 349.23, 293.66];
  pluck(t, notes[Math.floor(t) % notes.length], 0.38, 0.05, Math.cos(t) * 0.3);
}

// Scene 04 (81.63..102.27s): Daytime drone tension pulse
pad(81.6, 20.5, 98.0, 146.8, 0.038);
for (let t = 82.0; t < 97.5; t += 0.55) pluck(t, 196.0, 0.2, 0.04, 0.15);

// Scene 05 (102.27..129.33s): Subtle investigative motif (workshop flashback)
pad(102.3, 27, 82.4, 123.5, 0.036);
for (let t = 113.8; t < 123.5; t += 1.5) pluck(t, 246.94, 0.65, 0.05, -0.2);

// Scene 06 (129.33..158.83s): Suspense & discovery (steel almari + logbook)
pad(129.4, 29.4, 65.4, 98.0, 0.048);

// Scene 07 (158.83..187.0s): Rhythmic clue-analysis ticking pulse
pad(158.9, 28, 73.4, 110.0, 0.04);
for (let t = 160.0; t < 185.0; t += 0.8) pluck(t, t % 1.6 < 0.8 ? 440 : 392, 0.14, 0.032, 0.25);

// Scene 08 (187.0..228.07s): Light banter comedy bed
for (let t = 188.0; t < 226.5; t += 1.1) {
  const notes = [329.63, 392.0, 440.0, 349.23];
  pluck(t, notes[Math.floor(t * 0.9) % notes.length], 0.34, 0.048, Math.sin(t) * 0.25);
}

// Scene 09 (228.07..237.67s): Rising suspense swell
pad(228.0, 9.8, 61.7, 92.5, 0.075);

// Scene 10 (237.67..268.0s): Cinematic dark mystery & cliffhanger fade
pad(237.7, 30.2, 55.0, 82.4, 0.068);
pad(253.5, 14.3, 65.4, 98.0, 0.055);

// 2. PRECISELY SYNCED SOUND EFFECTS
// Seq 01: 3 crimson radar pings + metallic murga-daba clangs
for (const f of [56, 68, 80]) {
  add(f / FPS, 0.26, (dt, u) => {
    const s = Math.sin(2 * Math.PI * 1180 * dt) * Math.exp(-u * 8) * 0.2;
    return [s, s];
  });
}
for (const f of [165, 200, 236, 270]) {
  add(f / FPS, 0.36, (dt, u) => {
    const s = (Math.sin(2 * Math.PI * 430 * dt) * 0.28 + rnd() * 0.16) * Math.exp(-u * 7.5) * 0.26;
    return [s * 0.8, s];
  });
}
// Seq 02: Distant engine rumble (f712..1050) + wooden chai glass tap (f1390)
add(712 / FPS, 11.5, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 52 * dt) * 0.18 + rnd() * 0.07) * Math.sin(u * Math.PI) * 0.26;
  return [s, s * 0.9];
});
add(1390 / FPS, 0.12, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 260 * dt) * 0.4 + rnd() * 0.2) * Math.exp(-u * 16) * 0.22;
  return [s, s];
});
// Seq 03: Plastic drum bump, bird wing flutter, loudspeaker static beep
add(1940 / FPS, 0.25, (dt, u) => {
  const s = Math.sin(2 * Math.PI * 135 * dt) * Math.exp(-u * 10) * 0.22;
  return [s, s];
});
add(2025 / FPS, 1.4, (dt, u) => {
  const s = rnd() * Math.abs(Math.sin(dt * 26)) * Math.sin(u * Math.PI) * 0.09;
  return [s * 0.7, s];
});
add(2125 / FPS, 0.28, (dt, u) => {
  const s = Math.sin(2 * Math.PI * 660 * dt) * Math.exp(-u * 5) * 0.14;
  return [s, s];
});
// Seq 04: Quad-drone rotor buzz panning L->R + THUD at f2934 (exact Audio 2 ~16.17s!)
add(2449 / FPS, 16.0, (dt, u) => {
  const env = Math.sin(u * Math.PI);
  const s = (Math.sin(2 * Math.PI * (245 + Math.sin(dt * 12) * 32) * dt) * 0.12 + rnd() * 0.05) * env;
  return [s * (1 - u * 0.35), s * (0.65 + u * 0.35)];
});
add(2934 / FPS, 0.85, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * (92 * Math.exp(-u * 4) + 32) * dt) * 0.55 + rnd() * 0.3) * Math.exp(-u * 4.5) * 0.36;
  return [s, s];
});
// Seq 06: Steel almari creak at f4070 + paper page flutter at f4210
add(4070 / FPS, 1.2, (dt, u) => {
  const s = Math.sin(2 * Math.PI * (310 + u * 185) * dt) * Math.sin(u * Math.PI) * 0.14;
  return [s, s * 0.85];
});
add(4210 / FPS, 0.45, (dt, u) => {
  const s = rnd() * Math.sin(u * Math.PI) * 0.14;
  return [s * 0.9, s];
});
// Seq 08: Small metallic lock clink for stone gag
add(6420 / FPS, 0.25, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 1480 * dt) + Math.sin(2 * Math.PI * 2120 * dt) * 0.4) * Math.exp(-u * 12) * 0.16;
  return [s, s];
});
// Seq 09: Distant horn aligned at f6842 (Audio 2 ~146.4s!)
add(6842 / FPS, 1.1, (dt, u) => {
  const env = Math.sin(u * Math.PI);
  const s = (Math.sin(2 * Math.PI * 330 * dt) + Math.sin(2 * Math.PI * 415 * dt)) * 0.08 * env;
  return [s, s];
});
// Seq 10: Gravel footsteps + gate metallic creak + cliffhanger bass hit & chime
for (const f of [7315, 7345, 7375, 7420]) {
  add(f / FPS, 0.18, (dt, u) => {
    const s = rnd() * Math.exp(-u * 11) * 0.2;
    return [s, s];
  });
}
add(7498 / FPS, 1.3, (dt, u) => {
  const s = Math.sin(2 * Math.PI * (240 + u * 90) * dt) * Math.sin(u * Math.PI) * 0.1;
  return [s, s * 0.8];
});
add(7610 / FPS, 1.8, (dt, u) => {
  const s = Math.sin(2 * Math.PI * 65.4 * dt) * Math.exp(-u * 2.1) * 0.28;
  return [s, s];
});
add(7830 / FPS, 2.8, (dt, u) => {
  const s = (Math.sin(2 * Math.PI * 523.25 * dt) * 0.1 + Math.sin(2 * Math.PI * 659.25 * dt) * 0.08) * Math.exp(-u * 1.9);
  return [s, s];
});

// Write 16-bit PCM WAV
const dataLen = SAMPLES * 4;
const buf = Buffer.alloc(44 + dataLen);
buf.write("RIFF", 0); buf.writeUInt32LE(36 + dataLen, 4); buf.write("WAVE", 8);
buf.write("fmt ", 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28);
buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write("data", 36); buf.writeUInt32LE(dataLen, 40);
for (let i = 0; i < SAMPLES; i++) {
  const l = Math.max(-0.98, Math.min(0.98, L[i]));
  const r = Math.max(-0.98, Math.min(0.98, R[i]));
  buf.writeInt16LE(Math.round(l * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(r * 32767), 44 + i * 4 + 2);
}
fs.writeFileSync(SFX_PATH, buf);
console.log(`Generated ${SFX_PATH} (${TOTAL_SEC.toFixed(2)}s, ${buf.length} bytes)`);
