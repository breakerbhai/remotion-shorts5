// Generates src/videos/day9india/voRms.ts (exact 61.00s / 1830 frames @ 30fps RMS envelope)
// and synthesizes zero-lag 6-beat stereo night-battlefield SFX bed public/audio/day9_india_ki_fauj_sfx.wav
// from public/audio/day9_india_ki_fauj.mp3.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const FPS = 30;
const TARGET_FRAMES = 1830; // Exact 61.00s @ 30fps
const TARGET_DURATION_SEC = TARGET_FRAMES / FPS; // 61.000s
const MP3_PATH = path.resolve("public/audio/day9_india_ki_fauj.mp3");
const VORMS_PATH = path.resolve("src/videos/day9india/voRms.ts");
const SFX_PATH = path.resolve("public/audio/day9_india_ki_fauj_sfx.wav");

if (!fs.existsSync(MP3_PATH)) {
  throw new Error(`Missing voiceover audio: ${MP3_PATH}`);
}

const pcmBuf = execFileSync(
  "ffmpeg",
  ["-v", "error", "-i", MP3_PATH, "-ac", "1", "-ar", "48000", "-f", "s16le", "pipe:1"],
  { maxBuffer: 64 * 1024 * 1024 }
);

const decRate = 48000;
const totalDecSamples = Math.floor(pcmBuf.length / 2);
const sourceDurationSec = totalDecSamples / decRate;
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
const normalizedRms = rawRms.map((r) => {
  const v = Math.min(1, Math.max(0, r * normScale));
  return Number(v.toFixed(3));
});

fs.mkdirSync(path.dirname(VORMS_PATH), { recursive: true });
const voRmsSource = `// Auto-extracted per-frame voiceover RMS envelope (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(2)}s)
// Synced from public/audio/day9_india_ki_fauj.mp3 (source=${sourceDurationSec.toFixed(3)}s) for talk() lip-sync.
export const DAY9_AUDIO_DURATION_SEC = ${TARGET_DURATION_SEC.toFixed(6)};
export const DAY9_SOURCE_AUDIO_SEC = ${sourceDurationSec.toFixed(6)};
export const DAY9_EXACT_FRAMES = ${TARGET_FRAMES};
export const DAY9_VO_RMS: readonly number[] = ${JSON.stringify(normalizedRms)};

export function getDay9VoRms(frame: number): number {
  const idx = Math.max(0, Math.min(DAY9_VO_RMS.length - 1, Math.round(frame)));
  return DAY9_VO_RMS[idx] ?? 0;
}
`;
fs.writeFileSync(VORMS_PATH, voRmsSource, "utf8");
console.log(
  `Generated ${VORMS_PATH} (${TARGET_FRAMES} frames @ ${FPS}fps = ${TARGET_DURATION_SEC.toFixed(2)}s, source=${sourceDurationSec.toFixed(4)}s, maxRms=${maxRms.toFixed(4)})`
);

// Zero-lag 6-beat stereo SFX aligned to Day 9 cues:
//   0.00- 9.00s (0..270):   Night raid alarm + 8 enemy rocket ignition roars (3.00s..6.20s)
//   9.00-18.00s (270..540): S-400 radar ping + interceptor whoosh (10.5s..12.5s) + 8 mid-air detonation booms (12.6s..15.8s)
//  18.00-31.00s (540..930): Arjun diesel + hatch pop (19.6s) + Russia brass (24.8s) + 16K army drum march
//  31.00-42.00s (930..1260): Rafale jet afterburner flyby (34.8s..37.2s) + BrahMos laser target lock (37.5s..41.3s)
//  42.00-53.00s (1260..1590): Breaking live-war pulse + YouTube alert chime + Agni-5 lock hum
//  53.00-61.00s (1590..1830): Heroic finale chord + Jai Hind slam (60.2s)
const SR = 44100;
const SAMPLES = Math.floor(SR * TARGET_DURATION_SEC);
const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261226;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

const enemyLaunchTimes = [2.95, 3.30, 3.65, 4.00, 4.35, 4.70, 5.05, 5.40];
const s400LaunchTimes = [10.45, 10.68, 10.92, 11.15, 11.40, 11.65, 11.90, 12.15];
const interceptBoomTimes = [12.65, 13.02, 13.40, 13.78, 14.18, 14.56, 14.96, 15.36];

let windLP = 0;
let rumbleLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  windLP = windLP * 0.992 + n * 0.008;
  rumbleLP = rumbleLP * 0.962 + n * 0.038;
  let mixL = windLP * 0.14;
  let mixR = windLP * 0.13;

  // BEAT 1 (0.00 - 9.00s): Night Raid Alarm + Enemy Rocket Launches
  if (t < 9.0) {
    const alarmT = t % 1.1;
    const siren =
      alarmT < 0.45
        ? Math.sin(2 * Math.PI * (640 + alarmT * 280) * alarmT) *
          Math.sin((alarmT / 0.45) * Math.PI) *
          0.11
        : 0;
    const nightDrone =
      (Math.sin(2 * Math.PI * 49 * t) + Math.sin(2 * Math.PI * 73.42 * t) * 0.5) * 0.12;
    let launchRoar = 0;
    for (let k = 0; k < enemyLaunchTimes.length; k++) {
      const dt = t - enemyLaunchTimes[k];
      if (dt >= 0 && dt < 1.25) {
        const env = Math.sin(Math.min(1, dt / 0.12) * Math.PI * 0.5) * Math.exp(-dt * 2.4);
        launchRoar +=
          (rumbleLP * 0.72 + Math.sin(2 * Math.PI * (92 - dt * 36) * dt) * 0.25) * env * 0.48;
      }
    }
    mixL += siren + nightDrone + launchRoar * 0.94;
    mixR += siren * 0.92 + nightDrone + launchRoar * 1.06;
  }

  // BEAT 2 (9.00 - 18.00s): S-400 Radar Lock + Interceptors + 8 Mid-Air Explosions
  if (t >= 9.0 && t < 18.0) {
    const dt = t - 9.0;
    const pingT = dt % 0.55;
    const radar =
      pingT < 0.18 ? Math.sin(2 * Math.PI * 1240 * pingT) * Math.exp(-pingT * 16) * 0.2 : 0;
    const tension =
      (Math.sin(2 * Math.PI * 55 * t) + Math.sin(2 * Math.PI * 110 * t) * 0.45) * 0.12;

    let interceptorWhoosh = 0;
    for (let k = 0; k < s400LaunchTimes.length; k++) {
      const lt = t - s400LaunchTimes[k];
      if (lt >= 0 && lt < 0.65) {
        interceptorWhoosh +=
          (Math.sin(2 * Math.PI * (420 + lt * 980) * lt) * 0.22 + rumbleLP * 0.35) *
          Math.exp(-lt * 4.5) *
          0.35;
      }
    }

    let boomL = 0;
    let boomR = 0;
    for (let k = 0; k < interceptBoomTimes.length; k++) {
      const bt = t - interceptBoomTimes[k];
      if (bt >= 0 && bt < 1.1) {
        const pan = k % 2 === 0 ? 0.85 : 1.15;
        const subBoom =
          Math.sin(2 * Math.PI * (76 * Math.exp(-bt * 4.5) + 28) * bt) * Math.exp(-bt * 3.6) * 0.68;
        const crack = rumbleLP * Math.exp(-bt * 5.2) * 0.82;
        const sparkle =
          bt < 0.25 ? Math.sin(2 * Math.PI * (1600 - bt * 2400) * bt) * Math.exp(-bt * 12) * 0.14 : 0;
        const hit = subBoom + crack + sparkle;
        boomL += hit * pan;
        boomR += hit * (2 - pan);
      }
    }
    mixL += radar + tension + interceptorWhoosh + boomL;
    mixR += radar * 0.88 + tension + interceptorWhoosh + boomR;
  }

  // BEAT 3 (18.00 - 31.00s): Arjun Tank + @asifrider.12 Hatch Pop + Russia Flag + 16K Army
  if (t >= 18.0 && t < 31.0) {
    const dt = t - 18.0;
    const diesel =
      Math.sin(2 * Math.PI * 44 * t) * 0.15 + Math.sin(2 * Math.PI * 88 * t) * 0.08 + rumbleLP * 0.2;
    let hatchPop = 0;
    if (t >= 19.3 && t < 20.1) {
      const ht = t - 19.3;
      hatchPop =
        Math.sin(2 * Math.PI * (360 + ht * 480) * ht) * Math.exp(-ht * 7.5) * 0.3 +
        Math.sin(2 * Math.PI * 880 * ht) * Math.exp(-ht * 6.0) * 0.15;
    }
    const bt = dt % 0.44;
    const armyDrum =
      t >= 26.5
        ? Math.sin(2 * Math.PI * (62 + 28 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.28
        : 0;
    const heroBrass =
      (Math.sin(2 * Math.PI * 130.81 * t) + Math.sin(2 * Math.PI * 196.0 * t) * 0.65) * 0.095;
    mixL += diesel + hatchPop + armyDrum + heroBrass;
    mixR += diesel + hatchPop + armyDrum + heroBrass;
  }

  // BEAT 4 (31.00 - 42.00s): Rafale Jet Afterburner Flyby + BrahMos Laser Lock
  if (t >= 31.0 && t < 42.0) {
    const bt = (t - 31.0) % 0.42;
    const pulseDrum =
      Math.sin(2 * Math.PI * (60 + 26 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.24;
    let rafaleJet = 0;
    if (t >= 34.4 && t < 37.8) {
      const jt = t - 34.4;
      const doppler = Math.exp(-Math.pow((jt - 1.6) / 0.85, 2));
      rafaleJet =
        (rumbleLP * 0.85 + Math.sin(2 * Math.PI * (240 - jt * 42) * jt) * 0.2) * doppler * 0.45;
    }
    let laserLock = 0;
    if (t >= 37.7 && t < 41.5) {
      const lt = (t - 37.7) % 0.24;
      laserLock =
        lt < 0.07 ? Math.sin(2 * Math.PI * 1480 * lt) * Math.exp(-lt * 26) * 0.16 : 0;
    }
    const powerChord =
      (Math.sin(2 * Math.PI * 146.83 * t) + Math.sin(2 * Math.PI * 220 * t) * 0.68) * 0.09;
    mixL += pulseDrum + rafaleJet * 1.1 + laserLock + powerChord;
    mixR += pulseDrum + rafaleJet * 0.9 + laserLock + powerChord;
  }

  // BEAT 5 (42.00 - 53.00s): "Par Ruko" 1 Tarikh Live War on YouTube + Agni-5 Locked
  if (t >= 42.0 && t < 53.0) {
    const dt = t - 42.0;
    const alertHit =
      dt < 0.5 ? Math.sin(2 * Math.PI * 185 * dt) * Math.exp(-dt * 8.0) * 0.34 : 0;
    const bt = dt % 0.38;
    const urgentDrum =
      Math.sin(2 * Math.PI * (65 + 28 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 9.0) * 0.25;
    const ytChime =
      t >= 46.0 && t < 46.7
        ? Math.sin(2 * Math.PI * 880 * (t - 46.0)) * Math.exp(-(t - 46.0) * 6) * 0.2
        : 0;
    const pad =
      (Math.sin(2 * Math.PI * 65.41 * t) + Math.sin(2 * Math.PI * 130.81 * t) * 0.5) * 0.1;
    mixL += alertHit + urgentDrum + ytChime + pad;
    mixR += alertHit + urgentDrum + ytChime + pad;
  }

  // BEAT 6 (53.00 - 61.00s): Share + Comment + Jai Hind Finale
  if (t >= 53.0) {
    const dt = t - 53.0;
    const bt = dt % 0.4;
    const fadeTail = t > 60.4 ? Math.max(0.1, 1 - (t - 60.4) / 0.6) : 1.0;
    const heroDrum =
      Math.sin(2 * Math.PI * (66 + 28 * Math.exp(-bt * 18)) * bt) *
      Math.exp(-bt * 9.0) *
      0.27 *
      fadeTail;
    const finaleBrass =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.78 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.55) *
      0.115 *
      fadeTail;
    const jaiHindSlam =
      t >= 60.15
        ? Math.sin(2 * Math.PI * (76 * Math.exp(-(t - 60.15) * 3.5) + 34) * (t - 60.15)) *
          Math.exp(-(t - 60.15) * 3.5) *
          0.62
        : 0;
    mixL += heroDrum + finaleBrass + jaiHindSlam;
    mixR += heroDrum + finaleBrass + jaiHindSlam;
  }

  left[i] = Math.tanh(mixL);
  right[i] = Math.tanh(mixR);
}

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

fs.writeFileSync(SFX_PATH, wav);
console.log(`Generated ${SFX_PATH} (${TARGET_DURATION_SEC.toFixed(2)}s stereo SFX bed)`);
