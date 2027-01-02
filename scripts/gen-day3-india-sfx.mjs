// Synthesizes 48.20s (1446 frames @ 30fps) stereo cinematic military SFX bed
// for Day3IndiaKiFauj ("India Ki Fauj — KALI 5000", 10 scenes).
// Outputs public/audio/day3_india_ki_fauj_kali5000_sfx.wav so the original 53s SFX stays untouched.
// Mounted at volume={0.20} so the supplied 48.2s voiceover stays crisp at 100%.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 1446 / 30; // exact 48.20s
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20270102;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

// 10-scene timestamps matching src/videos/day3india/timeline.ts CUTS
const T_S1 = 0;          // 00:00 - 00:04 Emergency Opening
const T_S2 = 120 / 30;   // 00:04 - 00:09 Enemy Force
const T_S3 = 270 / 30;   // 00:09 - 00:14 S-400 Defence
const T_S4 = 420 / 30;   // 00:14 - 00:19 Missile Action
const T_S5 = 570 / 30;   // 00:19 - 00:24 KALI 5000 Reveal
const T_S6 = 720 / 30;   // 00:24 - 00:29 Indian Jawans Close-Up
const T_S7 = 870 / 30;   // 00:29 - 00:34 Massive Army Formation (37,000)
const T_S8 = 1020 / 30;  // 00:34 - 00:39 40,000 Target
const T_S9 = 1170 / 30;  // 00:39 - 00:44 Jawans & Engagement (Golden Jasoos)
const T_S10 = 1320 / 30; // 00:44 - 00:48.2 Final Army Shot

let windLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  // Continuous arid border wind ambience
  windLP = windLP * 0.992 + n * 0.008;
  let mixL = windLP * 0.16;
  let mixR = windLP * 0.15;

  // Scene 01 (0-4s): Emergency klaxon + rapid war-drum hits
  if (t >= T_S1 && t < T_S2) {
    const alarmCycle = t % 0.95;
    if (alarmCycle < 0.32) {
      const freq = 820 - alarmCycle * 420;
      const env = Math.sin((alarmCycle / 0.32) * Math.PI) * 0.22;
      const s = Math.sin(2 * Math.PI * freq * t) * env;
      mixL += s;
      mixR += s * 0.94;
    }
    const bt = t % 0.65;
    const drum = Math.sin(2 * Math.PI * (50 + 32 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 9.5) * 0.44;
    mixL += drum;
    mixR += drum;
  }

  // Scene 02 (4-9s): Enemy force heavy tank rumble + marching drums + jet flyover
  if (t >= T_S2 && t < T_S3) {
    const dt = t - T_S2;
    const sub = Math.sin(2 * Math.PI * 44 * t) * 0.16 + Math.sin(2 * Math.PI * 66 * t) * 0.08;
    const bt = dt % 0.55;
    const drum = Math.sin(2 * Math.PI * (48 + 26 * Math.exp(-bt * 22)) * bt) * Math.exp(-bt * 9.0) * 0.38;
    const jetEnv = Math.sin(Math.min(1, dt / 5.0) * Math.PI);
    const jetRoar = (windLP * 1.2 + n * 0.08) * jetEnv * 0.28;
    mixL += sub + drum + jetRoar * 0.9;
    mixR += sub + drum + jetRoar * 1.1;
  }

  // Scene 03 (9-14s): S-400 radar ping + lock chime + tense bass pulse
  if (t >= T_S3 && t < T_S4) {
    const dt = t - T_S3;
    const pingT = dt % 1.0;
    if (pingT < 0.22) {
      const ping = Math.sin(2 * Math.PI * 1180 * pingT) * Math.exp(-pingT * 14) * 0.22;
      mixL += ping;
      mixR += ping;
    }
    if (dt >= 2.2 && dt <= 4.2) {
      const ct = dt - 2.2;
      const chime =
        (Math.sin(2 * Math.PI * 523.25 * ct) + Math.sin(2 * Math.PI * 659.25 * ct) * 0.7) *
        Math.exp(-ct * 2.1) *
        0.18;
      mixL += chime;
      mixR += chime;
    }
    const bt = dt % 0.6;
    const pulse = Math.sin(2 * Math.PI * (52 + 24 * Math.exp(-bt * 20)) * bt) * Math.exp(-bt * 10) * 0.34;
    mixL += pulse;
    mixR += pulse;
  }

  // Scene 04 (14-19s): Missile ignition whoosh + soaring thrust roar
  if (t >= T_S4 && t < T_S5) {
    const dt = t - T_S4;
    const thrustEnv = Math.min(1, dt / 0.6) * Math.exp(-Math.max(0, dt - 2.2) * 0.55);
    const roar = (windLP * 1.9 + n * 0.14) * thrustEnv * 0.45;
    const subBoom = dt < 0.9 ? Math.sin(2 * Math.PI * (65 - dt * 28) * dt) * Math.exp(-dt * 4.2) * 0.52 : 0;
    const bt = dt % 0.5;
    const drum = Math.sin(2 * Math.PI * (54 + 28 * Math.exp(-bt * 22)) * bt) * Math.exp(-bt * 10) * 0.36;
    mixL += roar * 0.92 + subBoom + drum;
    mixR += roar * 1.08 + subBoom + drum;
  }

  // Scene 05 (19-24s): KALI 5000 dramatic energy charge & reveal hit
  if (t >= T_S5 && t < T_S6) {
    const dt = t - T_S5;
    const charge = dt < 2.5 ? Math.sin(2 * Math.PI * (140 + dt * dt * 95) * dt) * 0.12 * (dt / 2.5) : 0;
    const hit = dt >= 2.2 && dt < 3.6 ? Math.sin(2 * Math.PI * 55 * (dt - 2.2)) * Math.exp(-(dt - 2.2) * 3.5) * 0.5 : 0;
    const synthPad = (Math.sin(2 * Math.PI * 110 * t) + Math.sin(2 * Math.PI * 220 * t) * 0.5) * 0.1;
    mixL += charge + hit + synthPad;
    mixR += charge + hit + synthPad;
  }

  // Scene 06 (24-29s): Disciplined marching cadence
  if (t >= T_S6 && t < T_S7) {
    const dt = t - T_S6;
    const bt = dt % 0.48;
    const march = Math.sin(2 * Math.PI * (56 + 26 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 11) * 0.4;
    const pad = (Math.sin(2 * Math.PI * 146.83 * t) + Math.sin(2 * Math.PI * 220 * t) * 0.5) * 0.08;
    mixL += march + pad;
    mixR += march + pad;
  }

  // Scene 07 (29-34s): Massive army swell + wide heroic brass pad
  if (t >= T_S7 && t < T_S8) {
    const dt = t - T_S7;
    const u = dt / (T_S8 - T_S7);
    const bt = dt % 0.5;
    const drum = Math.sin(2 * Math.PI * (52 + 28 * Math.exp(-bt * 22)) * bt) * Math.exp(-bt * 9.5) * 0.44;
    const chord =
      (Math.sin(2 * Math.PI * 146.83 * t) +
        Math.sin(2 * Math.PI * 220.0 * t) * 0.65 +
        Math.sin(2 * Math.PI * 293.66 * t) * 0.45) *
      0.09 *
      (0.5 + 0.5 * u);
    mixL += drum + chord;
    mixR += drum + chord;
  }

  // Scene 08 (34-39s): 40,000 target urgent sonar + accelerating pulse
  if (t >= T_S8 && t < T_S9) {
    const dt = t - T_S8;
    const pingT = dt % 0.85;
    if (pingT < 0.14) {
      const ping = Math.sin(2 * Math.PI * 960 * pingT) * Math.exp(-pingT * 18) * 0.19;
      mixL += ping;
      mixR += ping;
    }
    const bt = dt % 0.42;
    const pulse = Math.sin(2 * Math.PI * (58 + 30 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 11) * 0.36;
    mixL += pulse;
    mixR += pulse;
  }

  // Scene 09 (39-44s): Engagement energy & Golden Jasoos shimmer
  if (t >= T_S9 && t < T_S10) {
    const dt = t - T_S9;
    const bt = dt % 0.5;
    const kick = Math.sin(2 * Math.PI * (55 + 32 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 10) * 0.4;
    const shimmer =
      (Math.sin(2 * Math.PI * 523.25 * t) * 0.04 + Math.sin(2 * Math.PI * 659.25 * t) * 0.03) *
      (0.5 + 0.5 * Math.sin(dt * 3.0));
    mixL += kick + shimmer;
    mixR += kick + shimmer;
  }

  // Scene 10 (44-48.2s): Climax heroic brass chord + final drum hits + clean fade
  if (t >= T_S10) {
    const dt = t - T_S10;
    const u = Math.min(1, dt / (DURATION - T_S10));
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

const outPath = path.resolve(process.cwd(), "public/audio/day3_india_ki_fauj_kali5000_sfx.wav");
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
