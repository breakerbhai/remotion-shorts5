// Synthesizes 53.0s (1590 frames @ 30fps) stereo cinematic military SFX bed
// for Day3IndiaKiFauj ("10,406 Jawans Standoff").
// Mounted at volume={0.22} in Remotion so the 53s voiceover stays crisp at 100%.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 1590 / 30; // 53.00s
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261220;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

const T_S2 = 180 / 30;   // 6.00s
const T_S3 = 540 / 30;   // 18.00s
const T_S4 = 960 / 30;   // 32.00s
const T_S5 = 1320 / 30;  // 44.00s

let windLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  // Continuous arid border wind bed
  windLP = windLP * 0.992 + n * 0.008;
  let mixL = windLP * 0.17;
  let mixR = windLP * 0.16;

  // Phase 1 (0 - 6.0s): Red Alert klaxon pulses + war-drum hits
  if (t < T_S2) {
    const alarmCycle = t % 1.05;
    if (alarmCycle < 0.34) {
      const freq = 780 - alarmCycle * 410;
      const env = Math.sin((alarmCycle / 0.34) * Math.PI) * 0.22;
      const s = Math.sin(2 * Math.PI * freq * t) * env;
      mixL += s;
      mixR += s * 0.94;
    }
    const bt = t % 0.75;
    const drum = Math.sin(2 * Math.PI * (48 + 30 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 9.5) * 0.44;
    mixL += drum;
    mixR += drum;
  }

  // Phase 2 (6.0 - 18.0s): 10K Celebration marching war-drums + S-400 lock chime + Rafale jet roar
  if (t >= T_S2 && t < T_S3) {
    const dt = t - T_S2;
    const bt = dt % 0.5;
    const drum = Math.sin(2 * Math.PI * (54 + 28 * Math.exp(-bt * 22)) * bt) * Math.exp(-bt * 10) * 0.44;
    mixL += drum;
    mixR += drum;

    // Rafale flyby swell around 11-15s
    if (dt >= 4.0 && dt <= 9.5) {
      const jetEnv = Math.sin(((dt - 4.0) / 5.5) * Math.PI);
      const jetRoar = (windLP * 1.3 + n * 0.09) * jetEnv * 0.38;
      mixL += jetRoar * (0.8 + 0.2 * Math.sin(dt * 1.2));
      mixR += jetRoar * (0.8 - 0.2 * Math.sin(dt * 1.2));
    }

    // S-400 unlock harmonic chime at t=9.5s
    if (dt >= 3.2 && dt <= 5.2) {
      const ct = dt - 3.2;
      const chime = (Math.sin(2 * Math.PI * 523.25 * ct) + Math.sin(2 * Math.PI * 659.25 * ct) * 0.7) * Math.exp(-ct * 2.2) * 0.16;
      mixL += chime;
      mixR += chime;
    }
  }

  // Phase 3 (18.0 - 32.0s): B-2 Stealth Bomber ominous sub-rumble + radar ping
  if (t >= T_S3 && t < T_S4) {
    const dt = t - T_S3;
    const pingT = dt % 1.25;
    if (pingT < 0.24) {
      const ping = Math.sin(2 * Math.PI * 1240 * pingT) * Math.exp(-pingT * 14) * 0.22;
      mixL += ping;
      mixR += ping;
    }
    const sub = Math.sin(2 * Math.PI * 42 * t) * 0.16 + Math.sin(2 * Math.PI * 63 * t) * 0.08;
    const bt = dt % 0.8;
    const thud = Math.sin(2 * Math.PI * (44 + 24 * Math.exp(-bt * 20)) * bt) * Math.exp(-bt * 8) * 0.34;
    mixL += sub + thud;
    mixR += sub + thud;
  }

  // Phase 4 (32.0 - 44.0s): Standoff Pan tension + Golden Jasoos sonar pulse
  if (t >= T_S4 && t < T_S5) {
    const dt = t - T_S4;
    const u = dt / (T_S5 - T_S4);
    const pulseT = dt % 0.9;
    const tick = pulseT < 0.1 ? Math.sin(2 * Math.PI * 880 * pulseT) * Math.exp(-pulseT * 24) * 0.18 : 0;
    const pad = (Math.sin(2 * Math.PI * 110 * t) + Math.sin(2 * Math.PI * 164.81 * t) * 0.65) * 0.1 * (0.6 + 0.4 * u);
    mixL += tick + pad;
    mixR += tick + pad;
  }

  // Phase 5 (44.0 - 53.0s): Climax Hero Hold — heroic brass chord swell + final drum hits
  if (t >= T_S5) {
    const dt = t - T_S5;
    const u = dt / (DURATION - T_S5);
    const bt = dt % 0.52;
    const kick = Math.sin(2 * Math.PI * (55 + 38 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 10) * 0.48;
    const chord =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220.0 * t) * 0.72 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.5 +
        Math.sin(2 * Math.PI * 369.99 * t) * 0.32) *
      0.11 *
      (0.5 + 0.5 * u);
    const fadeTail = t > DURATION - 0.65 ? Math.max(0, (DURATION - t) / 0.65) : 1;
    mixL += (kick + chord) * fadeTail;
    mixR += (kick + chord) * fadeTail;
  }

  left[i] = Math.max(-0.92, Math.min(0.92, mixL));
  right[i] = Math.max(-0.92, Math.min(0.92, mixR));
}

const outPath = path.resolve(process.cwd(), "public/audio/day3_india_ki_fauj_sfx.wav");
const dataBytes = SAMPLES * 4;
const buf = Buffer.alloc(44 + dataBytes);
buf.write("RIFF", 0);
buf.writeUInt32LE(36 + dataBytes, 4);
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
buf.writeUInt32LE(dataBytes, 40);

for (let i = 0; i < SAMPLES; i++) {
  buf.writeInt16LE(Math.round(left[i] * 32767), 44 + i * 4);
  buf.writeInt16LE(Math.round(right[i] * 32767), 44 + i * 4 + 2);
}

fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${DURATION.toFixed(2)}s, ${(buf.length / 1024 / 1024).toFixed(2)} MB)`);
