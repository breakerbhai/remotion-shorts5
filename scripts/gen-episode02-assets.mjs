// Generates public/episode02/words.json, placeholder voice.mp3, and sfx/*.mp3
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const SR = 44100;
const DURATION = 38.0;

const LINES = [
  { start: 0.25, end: 4.55, text: "Day 2. Aaj mere paas sirf ₹500 the." },
  { start: 5.25, end: 9.55, text: "Maine socha, chai ka thela lagata hoon." },
  { start: 10.25, end: 14.55, text: "Pehle ghante me... zero customer." },
  { start: 15.25, end: 21.45, text: "Phir ek uncle aaye. Bole, chai me adrak kahan hai?" },
  { start: 22.25, end: 27.55, text: "Maine adrak daala. Aur wahin se sab badal gaya." },
  { start: 28.25, end: 32.55, text: "Shaam tak 43 chai bik gayi. ₹860 ki kamai." },
  { start: 33.25, end: 37.55, text: "Kal Day 3. Comment karo CHAI, aur dekho aage kya hua." },
];

// 1. Build word-level timestamps (words.json)
const words = [];
for (const line of LINES) {
  const tokens = line.text.split(/\s+/).filter(Boolean);
  const span = line.end - line.start;
  const weights = tokens.map((w) => Math.max(2, w.replace(/[^a-zA-Z0-9₹]/g, "").length));
  const totalW = weights.reduce((a, b) => a + b, 0);
  let cursor = line.start;
  tokens.forEach((tok, idx) => {
    const dur = (weights[idx] / totalW) * span;
    const wStart = Number(cursor.toFixed(3));
    const wEnd = Number((cursor + dur * 0.88).toFixed(3));
    words.push({ word: tok, start: wStart, end: wEnd });
    cursor += dur;
  });
}

const outRoot = path.resolve("public/episode02");
fs.mkdirSync(path.join(outRoot, "audio/sfx"), { recursive: true });
fs.writeFileSync(
  path.join(outRoot, "words.json"),
  JSON.stringify(words, null, 2)
);
console.log(`Wrote words.json (${words.length} words)`);

function writeWavAndConvertToMp3(samples, mp3Path) {
  const wavPath = mp3Path.replace(/\.mp3$/, ".wav");
  const dataSize = samples.length * 2;
  const buf = Buffer.alloc(44 + dataSize);
  buf.write("RIFF", 0);
  buf.writeUInt32LE(36 + dataSize, 4);
  buf.write("WAVE", 8);
  buf.write("fmt ", 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write("data", 36);
  buf.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  }
  fs.writeFileSync(wavPath, buf);
  execFileSync("ffmpeg", [
    "-y",
    "-v",
    "error",
    "-i",
    wavPath,
    "-codec:a",
    "libmp3lame",
    "-b:a",
    "128k",
    mp3Path,
  ]);
  fs.unlinkSync(wavPath);
}

// 2. Placeholder Voiceover Audio (soft warm vocal-cadence pulses per word + gentle lofi bed)
const voiceSamples = new Float32Array(Math.floor(SR * DURATION));
for (const w of words) {
  const s0 = Math.floor(w.start * SR);
  const s1 = Math.min(voiceSamples.length, Math.floor(w.end * SR));
  const pitch = 135 + (w.word.length % 5) * 14;
  for (let i = s0; i < s1; i++) {
    const u = (i - s0) / Math.max(1, s1 - s0);
    const env = Math.sin(u * Math.PI) * 0.25;
    const t = i / SR;
    const formant =
      Math.sin(2 * Math.PI * pitch * t) * 0.6 +
      Math.sin(2 * Math.PI * (pitch * 2) * t) * 0.25;
    voiceSamples[i] += formant * env;
  }
}
writeWavAndConvertToMp3(voiceSamples, path.join(outRoot, "audio/voice.mp3"));

// 3. SFX Generators (whoosh, pop, impact, cash, riser)
let seed = 4219;
const rand = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
};

const makeSfx = (sec, fn, file) => {
  const arr = new Float32Array(Math.floor(SR * sec));
  let lp = 0;
  for (let i = 0; i < arr.length; i++) {
    const t = i / SR;
    lp = lp * 0.88 + rand() * 0.12;
    arr[i] = fn(t, sec, lp, rand());
  }
  writeWavAndConvertToMp3(arr, path.join(outRoot, "audio/sfx", file));
};

makeSfx(0.35, (t, dur, lp) => lp * 1.4 * Math.sin((t / dur) * Math.PI), "whoosh.mp3");
makeSfx(0.16, (t) => Math.sin(2 * Math.PI * (340 + t * 900) * t) * Math.exp(-t * 28) * 0.7, "pop.mp3");
makeSfx(0.45, (t, _d, _lp, n) => (Math.sin(2 * Math.PI * (75 * Math.exp(-t * 8) + 32) * t) + n * 0.4) * Math.exp(-t * 9) * 0.8, "impact.mp3");
makeSfx(0.55, (t) => (Math.sin(2 * Math.PI * 1318 * t) + Math.sin(2 * Math.PI * 1975 * t) * 0.7) * Math.exp(-t * 7) * 0.45, "cash.mp3");
makeSfx(1.0, (t, dur) => Math.sin(2 * Math.PI * (140 + (t / dur) * 520) * t) * (t / dur) * 0.4, "riser.mp3");

console.log("Generated voice.mp3 and all 5 SFX mp3 files.");
