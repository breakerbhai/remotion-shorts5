// Generates src/videos/day13mega/voRms.ts (exact Math.ceil(audioDurationSec * 30) frames @ 30fps)
// and synthesizes synced 5-act stereo SFX bed public/audio/day13_mega_battle_sfx.mp3 (~5MB)
// from public/day13mega-audio.mp3 (source ~329.718s -> 9892 frames).
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const MP3_PATH = path.resolve("public/day13mega-audio.mp3");
const VORMS_PATH = path.resolve("src/videos/day13mega/voRms.ts");
const SFX_WAV_TMP = path.resolve("out/day13_mega_battle_sfx_tmp.wav");
const SFX_MP3_PATH = path.resolve("public/audio/day13_mega_battle_sfx.mp3");

if (!fs.existsSync(MP3_PATH)) {
  throw new Error(`Missing voiceover audio: ${MP3_PATH}`);
}

// Measure exact source duration with ffprobe & decode mono RMS envelope at 24kHz to save memory
const probeStr = execFileSync(
  "ffprobe",
  ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", MP3_PATH],
  { encoding: "utf8" }
).trim();
const sourceDurationSec = parseFloat(probeStr);
const TARGET_FRAMES = Math.ceil(sourceDurationSec * FPS);
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS;

const decRate = 16000;
const pcmBuf = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", MP3_PATH, "-ac", "1", "-ar", String(decRate), "-f", "s16le", "pipe:1"],
  { maxBuffer: 60 * 1024 * 1024 }
);
const totalDecSamples = Math.floor(pcmBuf.length / 2);
const samplesPerFrame = decRate / FPS;

const rawRms = [];
let maxRms = 0;
for (let f = 0; f < TARGET_FRAMES; f++) {
  const s0 = Math.floor(f * samplesPerFrame);
  const s1 = Math.min(totalDecSamples, Math.floor((f + 1) * samplesPerFrame));
  let sumSq = 0;
  for (let i = s0; i < s1; i++) {
    const v = pcmBuf.readInt16LE(i * 2) / 32768;
    sumSq += v * v;
  }
  const r = s1 > s0 ? Math.sqrt(sumSq / (s1 - s0)) : 0;
  rawRms.push(r);
  if (r > maxRms) maxRms = r;
}

const normScale = maxRms > 0 ? 1 / (maxRms * 0.85) : 1;
const normalizedRms = rawRms.map((r) => Number(Math.min(1, Math.max(0, r * normScale)).toFixed(2)));

fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
fs.writeFileSync(
  VORMS_PATH,
  `// Auto-extracted per-frame voiceover RMS envelope (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(3)}s)
// Synced from public/day13mega-audio.mp3 (source=${sourceDurationSec.toFixed(6)}s).
export const DAY13_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY13_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY13_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY13_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay13VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY13_VO_RMS.length - 1, Math.round(frame)));
  return DAY13_VO_RMS[idx] ?? 0;
}
`,
  "utf8"
);
console.log(`Generated ${VORMS_PATH} (${TARGET_FRAMES}f @ ${FPS}fps, source=${sourceDurationSec.toFixed(4)}s)`);

// Synthesize compact 24kHz stereo procedural 5-act war SFX bed -> encode 96kbps MP3 (~3.8 MB)
const SR = 24000;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

const scaleT = (sec) => (sec * TARGET_DURATION_SEC) / 329.0;
const tAct1End = scaleT(75);
const tS6Start = scaleT(92);
const tS8Start = scaleT(125);
const tS8End = scaleT(140);
const tS9Start = 142.0;    // Exact f4260 (02:22.0) Iran pad #1 launch
const tS10Start = 159.33;  // Exact f4780 (02:39.3) Iran rear impacts -> radar blinded
const tS11Start = 175.4;   // Exact f5262 (02:55.4) Agni-5 silo opens
const tS12Start = 192.43;  // Exact f5773 (03:12.4) Agni-5 ignition & boost
const tBoom = 200.0;       // EXACT f6000 (03:20.0) Agni-5 depot BOOM!
const tAct4Start = 215.47; // Exact f6464 (03:35.5) Wave 2 night swarm
const tS16Start = 250.57;  // Exact f7517 (04:10.6) KALI-5000 reveal & metallic lock-on
const tAct5Start = scaleT(265);
const tFinale = scaleT(298);
const tJaiHind = scaleT(327);

let seed = 20261231;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

let windLP = 0;
let rumbleLP = 0;
let hissHP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();
  windLP = windLP * 0.992 + n * 0.008;
  rumbleLP = rumbleLP * 0.955 + n * 0.045;
  hissHP = n - windLP;

  let mixL = windLP * 0.07;
  let mixR = windLP * 0.07;

  // ACT 1: Siren alert & tense border hum
  if (t < tAct1End) {
    const sCycle = t % 1.4;
    const siren = sCycle < 0.7 && t < scaleT(18) ? Math.sin(2 * Math.PI * (540 + sCycle * 210) * sCycle) * Math.sin((sCycle / 0.7) * Math.PI) * 0.08 : 0;
    const sub = Math.sin(2 * Math.PI * 46 * t) * 0.14;
    const pulse = (t > scaleT(55) && (t % 0.75) < 0.06) ? Math.sin(2 * Math.PI * 1120 * (t % 0.75)) * 0.07 : 0;
    mixL += siren + sub + pulse;
    mixR += siren * 0.9 + sub + pulse;
  }

  // ACT 2: Artillery barrage & Russia S-400 salvo
  if (t >= tAct1End && t < tS9Start) {
    const radar = t < tS6Start && (t % 0.9) < 0.1 ? Math.sin(2 * Math.PI * 1320 * (t % 0.9)) * Math.exp(-(t % 0.9) * 18) * 0.12 : 0;
    mixL += radar + Math.sin(2 * Math.PI * 52 * t) * 0.12;
    mixR += radar * 0.8 + Math.sin(2 * Math.PI * 52 * t) * 0.12;
    if (t >= tS6Start && t < tS8Start) {
      const aT = t % 0.6;
      const arty = aT < 0.5 ? (Math.sin(2 * Math.PI * (74 * Math.exp(-aT * 4) + 28) * aT) * 0.35 + rumbleLP * 0.5) * Math.exp(-aT * 4.2) : 0;
      mixL += arty * 0.85;
      mixR += arty * 1.05;
    }
    if (t >= tS8Start && t < tS8End) {
      const kT = (t - tS8Start) % 0.4;
      const launch = kT < 0.25 ? (Math.sin(2 * Math.PI * (520 + kT * 800) * kT) * 0.18 + hissHP * 0.16) * Math.exp(-kT * 5.2) : 0;
      const boomT = (t - tS8Start) % 0.75;
      const kill = t > tS8Start + 5 && boomT < 0.55 ? (Math.sin(2 * Math.PI * (70 * Math.exp(-boomT * 4.5) + 26) * boomT) * 0.48 + rumbleLP * 0.45) * Math.exp(-boomT * 4.8) : 0;
      mixL += launch + kill * 0.95;
      mixR += launch + kill * 1.05;
    }
  }

  // ACT 3: Iran 5 staggered launches (142..154s), enemy radar sparks (161.4..175s), Agni-5 silo & EXACT 200.0s BOOM!
  if (t >= tS9Start && t < tAct4Start) {
    if (t < tS10Start) {
      // Exact 3.0s stagger matching f4260, f4350, f4440, f4530, f4620
      let whoosh = 0;
      for (let m = 0; m < 5; m++) {
        const dtL = t - (142.0 + m * 3.0);
        if (dtL >= 0 && dtL < 2.2) {
          whoosh += (rumbleLP * 0.62 + hissHP * 0.28 + Math.sin(2 * Math.PI * (220 + dtL * 140) * dtL) * 0.14) * Math.exp(-dtL * 1.4) * 0.65;
        }
      }
      mixL += whoosh;
      mixR += whoosh * 0.88;
    } else if (t < tS11Start) {
      const bT = (t - tS10Start) % 0.8;
      const rear = bT < 0.6 && t < 163.5 ? (Math.sin(2 * Math.PI * 66 * bT) * 0.35 + rumbleLP * 0.45) * Math.exp(-bT * 3.8) : 0;
      // Crackling red electric radar spark bursts from 161.4s..175.4s!
      const sparkSlot = (t - 161.4) % 0.46;
      const radarCrack = t >= 161.4 && sparkSlot < 0.09
        ? (hissHP * 0.38 + Math.sin(2 * Math.PI * 2480 * sparkSlot) * 0.14) * Math.exp(-sparkSlot * 28)
        : 0;
      mixL += rear + radarCrack * 1.05;
      mixR += rear * 0.92 + radarCrack * 0.85;
    } else if (t < tS12Start) {
      const steam = hissHP * 0.09 + rumbleLP * 0.25;
      const strobe = (t % 0.5) < 0.08 ? Math.sin(2 * Math.PI * 820 * (t % 0.5)) * 0.08 : 0;
      mixL += steam + strobe;
      mixR += steam + strobe;
    } else {
      const roar = t < tBoom ? (rumbleLP * 0.68 + hissHP * 0.24 + Math.sin(2 * Math.PI * 44 * t) * 0.22) : 0;
      const dtB = t - tBoom;
      const megaBoom = dtB >= 0 && dtB < 3.5
        ? (Math.sin(2 * Math.PI * (90 * Math.exp(-dtB * 2.8) + 26) * dtB) * Math.exp(-dtB * 1.4) * 0.85 +
           rumbleLP * Math.exp(-dtB * 1.8) * 0.9 +
           hissHP * Math.exp(-dtB * 3.2) * 0.25)
        : 0;
      mixL += roar + megaBoom;
      mixR += roar + megaBoom;
    }
  }

  // ACT 4: Night swarm heavy pressure & KALI-5000 core hum
  if (t >= tAct4Start && t < tAct5Start) {
    const hum = (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 110 * t) * 0.35) * 0.13;
    const rapid = t < tS16Start && (t % 0.55) < 0.28 ? (Math.sin(2 * Math.PI * 72 * (t % 0.55)) * 0.25 + rumbleLP * 0.3) * Math.exp(-(t % 0.55) * 6) : 0;
    const dtLock = t - tS16Start;
    const lockPing = dtLock >= 0 && dtLock < 0.95
      ? (Math.sin(2 * Math.PI * 880 * dtLock) * 0.22 + Math.sin(2 * Math.PI * 1320 * dtLock) * 0.16) * Math.exp(-dtLock * 3.5)
      : 0;
    const kaliPulse = t >= tS16Start ? Math.sin(2 * Math.PI * (240 + Math.sin(t * 2.5) * 40) * t) * 0.09 + lockPing : 0;
    mixL += hum + rapid + kaliPulse;
    mixR += hum + rapid * 0.9 + kaliPulse;
  }

  // ACT 5: KALI-5000 orbit tension + marching war drums + triumphant "Jai Hind!" slam
  if (t >= tAct5Start) {
    const dt = t - tAct5Start;
    const prog = Math.min(1, dt / (TARGET_DURATION_SEC - tAct5Start));
    const fadeTail = t > TARGET_DURATION_SEC - 0.6 ? Math.max(0.08, (TARGET_DURATION_SEC - t) / 0.6) : 1.0;
    const beatLen = t >= tFinale ? 0.44 : 0.62;
    const bP = dt % beatLen;
    const kick = Math.sin(2 * Math.PI * (68 + 26 * Math.exp(-bP * 18)) * bP) * Math.exp(-bP * 8.5) * (0.2 + prog * 0.14) * fadeTail;
    const snare = (dt % (beatLen * 0.5)) < 0.07 ? hissHP * Math.exp(-(dt % (beatLen * 0.5)) * 32) * (0.06 + prog * 0.12) * fadeTail : 0;
    const chord = (Math.sin(2 * Math.PI * 130.81 * t) + Math.sin(2 * Math.PI * 196.0 * t) * 0.68) * (0.07 + prog * 0.04) * fadeTail;
    const jaiSlam = t >= tJaiHind
      ? (Math.sin(2 * Math.PI * (82 * Math.exp(-(t - tJaiHind) * 3.4) + 32) * (t - tJaiHind)) * Math.exp(-(t - tJaiHind) * 2.4) * 0.8 +
         hissHP * Math.exp(-(t - tJaiHind) * 5) * 0.22)
      : 0;
    mixL += kick + snare * 0.92 + chord + jaiSlam;
    mixR += kick + snare * 1.08 + chord + jaiSlam;
  }

  left[i] = Math.tanh(mixL);
  right[i] = Math.tanh(mixR);
}

fs.mkdirSync(path.dirname(SFX_WAV_TMP), { recursive: true });
fs.mkdirSync(path.dirname(SFX_MP3_PATH), { recursive: true });
const dataBytes = SAMPLES * 4;
const wav = Buffer.alloc(44 + dataBytes);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + dataBytes, 4);
wav.write("WAVE", 8);
wav.write("fmt ", 12);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(2, 22);
wav.writeUInt32LE(SR, 24);
wav.writeUInt32LE(SR * 4, 28);
wav.writeUInt16LE(4, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(dataBytes, 40);
for (let i = 0; i < SAMPLES; i++) {
  wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(left[i] * 32767))), 44 + i * 4);
  wav.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(right[i] * 32767))), 46 + i * 4);
}
fs.writeFileSync(SFX_WAV_TMP, wav);
execFileSync("ffmpeg", ["-y", "-v", "error", "-i", SFX_WAV_TMP, "-b:a", "96k", "-ac", "2", SFX_MP3_PATH]);
fs.unlinkSync(SFX_WAV_TMP);
console.log(`Generated ${SFX_MP3_PATH} (${TARGET_DURATION_SEC.toFixed(3)}s stereo SFX bed)`);
