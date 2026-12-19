// Synthesizes 56.53s stereo cinematic SFX, red alert klaxon, radar sonar & war-drums
// for Day2IndiaKiFauj ("Red Alert at the Border", 1696 frames @ 30fps).
// Mounted at volume={0.24} in Remotion so the 56.53s voiceover stays crisp at 100%.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 1696 / 30; // 56.533s
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261219;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

const T_S2 = 246 / 30;   // 8.20s
const T_S3 = 430 / 30;   // 14.33s
const T_S4 = 660 / 30;   // 22.00s
const T_S5 = 892 / 30;   // 29.73s
const T_S6 = 1270 / 30;  // 42.33s
const T_S7 = 1542 / 30;  // 51.40s

let windLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  // Continuous subtle arid border wind bed
  windLP = windLP * 0.992 + n * 0.008;
  let mixL = windLP * 0.16;
  let mixR = windLP * 0.15;

  // Scene 1 (0 - 8.2s): Red Alert klaxon pulses + war-drum hits
  if (t < T_S2) {
    const alarmCycle = t % 1.1;
    if (alarmCycle < 0.36) {
      const freq = 760 - alarmCycle * 420;
      const env = Math.sin((alarmCycle / 0.36) * Math.PI) * 0.22;
      const s = Math.sin(2 * Math.PI * freq * t) * env;
      mixL += s;
      mixR += s * 0.94;
    }
    const bt = t % 0.75;
    const drum = Math.sin(2 * Math.PI * (46 + 32 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 9.5) * 0.45;
    mixL += drum;
    mixR += drum;
  }

  // Scene 2 (8.2 - 14.33s): Satellite radar sonar pings + jet roar + tank rumble
  if (t >= T_S2 && t < T_S3) {
    const dt = t - T_S2;
    const pingT = dt % 1.15;
    if (pingT < 0.28) {
      const ping = Math.sin(2 * Math.PI * 1320 * pingT) * Math.exp(-pingT * 12) * 0.28;
      mixL += ping;
      mixR += ping;
    }
    const jetRoar = (windLP * 1.4 + n * 0.08) * Math.sin(Math.min(1, dt / 5.5) * Math.PI) * 0.42;
    mixL += jetRoar;
    mixR += jetRoar * 0.92;
  }

  // Scene 3 (14.33 - 22.0s): Marching war-drum cadence
  if (t >= T_S3 && t < T_S4) {
    const bt = (t - T_S3) % 0.5;
    const drum = Math.sin(2 * Math.PI * (52 + 28 * Math.exp(-bt * 22)) * bt) * Math.exp(-bt * 10) * 0.44;
    mixL += drum;
    mixR += drum;
  }

  // Scene 4 (22.0 - 29.73s): Defence wall warning alarm + low tension pulse
  if (t >= T_S4 && t < T_S5) {
    const dt = t - T_S4;
    const beepT = dt % 0.65;
    if (beepT < 0.16) {
      const beep = Math.sin(2 * Math.PI * 980 * beepT) * Math.exp(-beepT * 16) * 0.24;
      mixL += beep;
      mixR += beep;
    }
    const sub = Math.sin(2 * Math.PI * 44 * t) * 0.14;
    mixL += sub;
    mixR += sub;
  }

  // Scene 5 (29.73 - 42.33s): Rising command lock tension synth riser
  if (t >= T_S5 && t < T_S6) {
    const u = (t - T_S5) / (T_S6 - T_S5);
    const riserFreq = 65 + u * 165;
    const riser = (Math.sin(2 * Math.PI * riserFreq * t) * 0.14 + Math.sin(2 * Math.PI * 50 * t) * 0.12) * (0.5 + u * 0.5);
    const pulseT = (t - T_S5) % 0.85;
    const lockTick = pulseT < 0.08 ? Math.sin(2 * Math.PI * 840 * pulseT) * Math.exp(-pulseT * 28) * 0.2 : 0;
    mixL += riser + lockTick;
    mixR += riser + lockTick;
  }

  // Scene 6 & 7 (42.33 - 56.53s): Heroic upbeat drum & chord swell
  if (t >= T_S6) {
    const u = (t - T_S6) / (DURATION - T_S6);
    const bt = (t - T_S6) % 0.55;
    const kick = Math.sin(2 * Math.PI * (55 + 40 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 10) * 0.48;
    const pad =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220 * t) * 0.7 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.45) *
      0.11 *
      (0.45 + 0.55 * u);
    const fadeTail = t > DURATION - 0.6 ? Math.max(0, (DURATION - t) / 0.6) : 1;
    mixL += (kick + pad) * fadeTail;
    mixR += (kick + pad) * fadeTail;
  }

  left[i] = Math.max(-0.92, Math.min(0.92, mixL));
  right[i] = Math.max(-0.92, Math.min(0.92, mixR));
}

const outPath = path.resolve(process.cwd(), "public/audio/day2_india_ki_fauj_sfx.wav");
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
