// Synthesizes 72.00s (2160 frames @ 30fps) stereo cinematic military SFX bed
// for Day4IndiaKiFauj ("1 Lakh Threat + USA Reveal + Golden Jasoos").
// Mounted at volume={0.22} in Remotion so the 71.97s voiceover stays crisp at 100%.
import fs from "node:fs";
import path from "node:path";

const SR = 44100;
const DURATION = 2160 / 30; // 72.00s (matches full 71.97s public/audio/day4_india_ki_fauj.mp3)
const SAMPLES = Math.floor(SR * DURATION);

const left = new Float32Array(SAMPLES);
const right = new Float32Array(SAMPLES);

let seed = 20261221;
function grand() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return (seed / 4294967296) * 2 - 1;
}

let windLP = 0;
let boomLP = 0;

for (let i = 0; i < SAMPLES; i++) {
  const t = i / SR;
  const n = grand();

  // Continuous arid border wind bed
  windLP = windLP * 0.992 + n * 0.008;
  let mixL = windLP * 0.16;
  let mixR = windLP * 0.15;

  // Scene 1 (0 - 6.0s): Red Alert klaxon + Incoming missile whistle (3.2s..4.4s) + Explosion Boom (4.4s..6.0s)
  if (t < 6.0) {
    const alarmCycle = t % 1.05;
    if (alarmCycle < 0.34 && t < 3.5) {
      const freq = 790 - alarmCycle * 420;
      const env = Math.sin((alarmCycle / 0.34) * Math.PI) * 0.22;
      const s = Math.sin(2 * Math.PI * freq * t) * env;
      mixL += s;
      mixR += s * 0.94;
    }
    // Missile incoming whistle 3.1s..4.4s
    if (t >= 3.1 && t < 4.4) {
      const u = (t - 3.1) / 1.3;
      const whistleFreq = 1450 - u * 920;
      const wEnv = Math.sin(u * Math.PI) * 0.24;
      const w = Math.sin(2 * Math.PI * whistleFreq * t) * wEnv;
      mixL += w;
      mixR += w * 0.96;
    }
    // Missile explosion at t=4.40s (frame 132)
    if (t >= 4.4) {
      const bt = t - 4.4;
      boomLP = boomLP * 0.975 + n * 0.025;
      const subBoom = Math.sin(2 * Math.PI * (52 * Math.exp(-bt * 2.2) + 28) * bt) * Math.exp(-bt * 2.1) * 0.85;
      const crackle = boomLP * Math.exp(-bt * 1.4) * 2.4;
      mixL += subBoom + crackle;
      mixR += subBoom + crackle * 0.95;
    }
  }

  // Scene 2 (6.0 - 15.0s): Massive enemy force drums + overhead fighter jet whooshes
  if (t >= 6.0 && t < 15.0) {
    const dt = t - 6.0;
    const bt = dt % 0.6;
    const drum = Math.sin(2 * Math.PI * (50 + 26 * Math.exp(-bt * 20)) * bt) * Math.exp(-bt * 8.5) * 0.42;
    mixL += drum;
    mixR += drum;
    const jetCycle = dt % 3.2;
    if (jetCycle < 2.2) {
      const jEnv = Math.sin((jetCycle / 2.2) * Math.PI);
      const roar = (windLP * 1.4 + n * 0.08) * jEnv * 0.34;
      mixL += roar * (0.85 + 0.15 * Math.sin(dt * 1.5));
      mixR += roar * (0.85 - 0.15 * Math.sin(dt * 1.5));
    }
  }

  // Scene 3 (15.0 - 25.8s): Golden Jasoos stealth sonar & heroic chime
  if (t >= 15.0 && t < 25.8) {
    const dt = t - 15.0;
    const pingT = dt % 1.1;
    if (pingT < 0.22) {
      const ping = Math.sin(2 * Math.PI * 1120 * pingT) * Math.exp(-pingT * 14) * 0.18;
      mixL += ping;
      mixR += ping;
    }
    const pad = Math.sin(2 * Math.PI * 130.81 * t) * 0.08;
    mixL += pad;
    mixR += pad;
  }

  // Scene 4 (25.8 - 37.1s): America Reveal ominous low brass/sub rumble + bomber hum
  if (t >= 25.8 && t < 37.1) {
    const dt = t - 25.8;
    const sub = Math.sin(2 * Math.PI * 44 * t) * 0.2 + Math.sin(2 * Math.PI * 66 * t) * 0.1;
    const bt = dt % 0.85;
    const hit = Math.sin(2 * Math.PI * (46 + 22 * Math.exp(-bt * 18)) * bt) * Math.exp(-bt * 7.5) * 0.38;
    mixL += sub + hit;
    mixR += sub + hit;
  }

  // Scene 5 (37.1 - 46.33s): Agni-5 CTA rising power chord + pulse
  if (t >= 37.1 && t < 46.33) {
    const dt = t - 37.1;
    const bt = dt % 0.5;
    const drum = Math.sin(2 * Math.PI * (58 + 30 * Math.exp(-bt * 24)) * bt) * Math.exp(-bt * 10) * 0.38;
    const swell = (Math.sin(2 * Math.PI * 146.83 * t) + Math.sin(2 * Math.PI * 220 * t) * 0.6) * 0.09 * (0.5 + 0.5 * (dt / 9.23));
    mixL += drum + swell;
    mixR += drum + swell;
  }

  // Scene 6 & 7 (46.33 - 72.0s): Grand standoff tension -> heroic anthem crescendo
  if (t >= 46.33) {
    const dt = t - 46.33;
    const u = Math.min(1, dt / 25.67);
    const bt = dt % 0.75;
    const drum = Math.sin(2 * Math.PI * (54 + 28 * Math.exp(-bt * 20)) * bt) * Math.exp(-bt * 9) * (0.32 + 0.18 * u);
    const chord =
      (Math.sin(2 * Math.PI * 130.81 * t) +
        Math.sin(2 * Math.PI * 196.0 * t) * 0.65 +
        Math.sin(2 * Math.PI * 261.63 * t) * 0.45) *
      (0.06 + 0.09 * u);
    mixL += drum + chord;
    mixR += drum + chord;
  }

  left[i] = Math.max(-0.95, Math.min(0.95, mixL));
  right[i] = Math.max(-0.95, Math.min(0.95, mixR));
}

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
  const l = Math.round(left[i] * 32767);
  const r = Math.round(right[i] * 32767);
  buf.writeInt16LE(l, 44 + i * 4);
  buf.writeInt16LE(r, 44 + i * 4 + 2);
}

const outPath = path.resolve("public/audio/day4_india_ki_fauj_sfx.wav");
fs.writeFileSync(outPath, buf);
console.log(`Generated ${outPath} (${(buf.length / 1024 / 1024).toFixed(2)} MB, ${DURATION.toFixed(2)}s)`);
