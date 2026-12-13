#!/usr/bin/env python3
"""
SnowTrainCodeReveal Audio Mastering & Cinematic Train/Glitch SFX (15.000s / 360 frames @ 24fps):
- Reads public/audio/train_voice.wav (1.0x speed, ~11.73s) padded into 15.000s master
- Layers crisp foley SFX:
  * 00:00 - 00:15: Rhythmic steam-train chugging (chug-chug-chug on tracks) + cold winter wind whoosh
  * 00:05.5: Loud classic steam locomotive horn (CHOO-CHOO!)
  * 00:09.2: Electric digital glitch + sci-fi laser scanner sweep
  * 00:09.5 - 00:15.0: Fast mechanical keyboard typing clicks
- Outputs public/audio/train_master.wav & public/snowtrain/train_master.wav
- Generates src/videos/snowtrain/{voData.ts,vo_env.json}
"""
import json
import math
import os
import subprocess
import wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VO_44K = os.path.join(ROOT, "public", "audio", "train_voice.wav")
VO_48K = os.path.join(ROOT, "public", "audio", "train_voice_48k.wav")
OUT_RAW = os.path.join(ROOT, "public", "audio", "train_raw.wav")
OUT_AUDIO = os.path.join(ROOT, "public", "audio", "train_master.wav")
OUT_ST_AUDIO = os.path.join(ROOT, "public", "snowtrain", "train_master.wav")
ST_SRC = os.path.join(ROOT, "src", "videos", "snowtrain")
VODATA_OUT = os.path.join(ST_SRC, "voData.ts")
VOENV_OUT = os.path.join(ST_SRC, "vo_env.json")

os.makedirs(os.path.dirname(OUT_ST_AUDIO), exist_ok=True)
os.makedirs(ST_SRC, exist_ok=True)

FPS = 24
SR = 48000
TOTAL_FRAMES = 360
DUR = TOTAL_FRAMES / FPS  # Exact 15.000s
N = int(round(DUR * SR))

subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", VO_44K,
    "-ar", str(SR), "-ac", "1", VO_48K,
], check=True)

with wave.open(VO_48K, "rb") as w:
    raw_vo = w.readframes(w.getnframes())
vo_raw = np.frombuffer(raw_vo, np.int16).astype(np.float64) / 32768.0
vo = np.zeros(N, dtype=np.float64)
cnt = min(N, len(vo_raw))
vo[:cnt] = vo_raw[:cnt]


def dbg(db):
    return 10.0 ** (db / 20.0)


# 24fps RMS speech envelope for real lip-sync
hop = SR // FPS
env = []
for f in range(TOTAL_FRAMES):
    s0 = f * hop
    s1 = min(N, s0 + hop)
    if s1 <= s0:
        env.append(0.0)
    else:
        rms = float(np.sqrt(np.mean(vo[s0:s1] ** 2)))
        env.append(round(min(1.0, max(0.0, (rms - 0.012) * 5.2)), 3))


# ---------------- Foley & Sci-Fi SFX Synthesizers ----------------
def sfx_train_chug_and_wind(dur=15.0):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(7)
    n = rng.normal(0, 1, len(t))
    # Cold winter wind (lowpassed noise with slow gust swells)
    a_w = np.exp(-2.0 * np.pi * 420 / SR)
    wind = np.zeros_like(n)
    c = 0.0
    for i in range(len(n)):
        c = (1 - a_w) * n[i] + a_w * c
        wind[i] = c
    gust = 0.55 + 0.45 * np.sin(2 * np.pi * 0.28 * t)

    # Rhythmic steam chugging (~4 chugs/sec = 0.25s period, accented 1-2-3-4)
    beat = (t * 4.0) % 1.0
    accent = np.where(((t * 4.0) % 4.0) < 1.0, 1.35, 0.85)
    chug_env = np.exp(-beat * 12.0) * accent
    # Rail clack metallic transient every 1.0s (wheel-joint click-clack)
    clack_t = t % 0.85
    clack = (np.exp(-clack_t * 65.0) + 0.7 * np.exp(-np.maximum(0.0, clack_t - 0.11) * 65.0) * (clack_t >= 0.11))
    clack_sig = np.sin(2 * np.pi * 165 * t) * clack * 0.45

    a_c = np.exp(-2.0 * np.pi * 1150 / SR)
    steam = np.zeros_like(n)
    cs = 0.0
    for i in range(len(n)):
        cs = (1 - a_c) * n[i] + a_c * cs
        steam[i] = cs

    # Duck steam/wind slightly after 9.2s laser reveal so code typing shines
    fade_post = np.where(t < 9.2, 1.0, np.maximum(0.28, 1.0 - (t - 9.2) * 0.45))
    fade_end = np.minimum(1.0, (dur - t) / 0.35)
    return (wind * gust * 0.48 + steam * chug_env * 0.72 + clack_sig) * fade_post * fade_end


def sfx_locomotive_horn(dur=1.45):
    t = np.arange(int(dur * SR)) / SR
    # Classic 3-chime steam locomotive horn chord (D#4 + F#4 + A#4)
    chord = (
        0.52 * np.sin(2 * np.pi * 311.13 * t)
        + 0.44 * np.sin(2 * np.pi * 369.99 * t)
        + 0.36 * np.sin(2 * np.pi * 466.16 * t)
        + 0.22 * np.sin(2 * np.pi * 622.25 * t)
    )
    chord = np.tanh(chord * 1.45)
    # Double blast: short "CHOO" (0..0.38s) + long "CHOOOO" (0.48..1.40s)
    e1 = np.where(t < 0.38, np.minimum(1.0, t / 0.03) * np.minimum(1.0, (0.38 - t) / 0.05), 0.0)
    t2 = np.maximum(0.0, t - 0.48)
    e2 = np.where(t >= 0.48, np.minimum(1.0, t2 / 0.04) * np.minimum(1.0, (dur - t) / 0.14), 0.0)
    return chord * (0.9 * e1 + 1.15 * e2)


def sfx_glitch_scanner_sweep(dur=0.85):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(101)
    # Digital glitch bursts at 0.00..0.20s
    glitch = np.sign(np.sin(2 * np.pi * (420 + 680 * ((t * 32) % 1)) * t)) * rng.uniform(0.3, 1.0, len(t))
    g_env = np.where(t < 0.22, np.exp(-t * 8.0), 0.0)
    # Sci-fi cyan laser scanner frequency sweep (240 Hz -> 2200 Hz -> 520 Hz)
    freq = np.where(t < 0.45, 240 + 1960 * (t / 0.45), 2200 - 1680 * ((t - 0.45) / 0.40))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sweep = (0.65 * np.sin(phase) + 0.35 * np.sin(2 * phase)) * np.sin(np.pi * (t / dur)) ** 0.7
    return glitch * g_env * 0.75 + sweep * 0.85


def sfx_mech_key_click(seed=1, dur=0.055):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(seed)
    f_click = 1850 + (seed % 7) * 140
    tap = rng.normal(0, 0.55, len(t)) * np.exp(-t * 140.0)
    thock = np.sin(2 * np.pi * f_click * t) * np.exp(-t * 85.0) + 0.45 * np.sin(2 * np.pi * 410 * t) * np.exp(-t * 65.0)
    return (tap * 0.75 + thock * 0.65)


def place(buf, sig, t_sec, gain=1.0, pan=0.0):
    i0 = int(round(t_sec * SR))
    if i0 >= buf.shape[1] or i0 + len(sig) <= 0:
        return
    s0 = max(0, -i0)
    b0 = max(0, i0)
    cnt = min(len(sig) - s0, buf.shape[1] - b0)
    if cnt <= 0:
        return
    ang = (pan + 1.0) * 0.25 * np.pi
    gl, gr = gain * math.cos(ang), gain * math.sin(ang)
    seg = sig[s0: s0 + cnt]
    buf[0, b0: b0 + cnt] += seg * gl
    buf[1, b0: b0 + cnt] += seg * gr


buf = np.zeros((2, N), dtype=np.float64)
buf[0] += vo
buf[1] += vo

g_bed = dbg(-18.0)
g_hi = dbg(-13.0)

# Continuous steam train chug + cold wind (00:00 - 00:15)
place(buf, sfx_train_chug_and_wind(DUR), 0.0, gain=g_bed)

# 00:05.5: Classic steam locomotive horn (CHOO-CHOO!)
place(buf, sfx_locomotive_horn(1.45), 5.50, gain=g_hi * 1.15, pan=-0.1)

# 00:09.2: Electric digital glitch + sci-fi scanner sweep
place(buf, sfx_glitch_scanner_sweep(0.85), 9.20, gain=g_hi * 1.25)

# 00:09.5 - 00:15.0: Fast mechanical keyboard typing clicks
rng_k = np.random.default_rng(55)
kt = 9.52
idx_k = 1
while kt < 14.85:
    pan_k = (rng_k.random() - 0.5) * 0.5
    place(buf, sfx_mech_key_click(idx_k), kt, gain=g_bed * 1.35, pan=pan_k)
    kt += 0.075 + rng_k.random() * 0.095
    idx_k += 1

# Soft limit & write master stereo WAV
st = np.clip(buf, -0.99, 0.99)
inter = np.empty((N, 2), dtype=np.int16)
inter[:, 0] = (st[0] * 32767.0).astype(np.int16)
inter[:, 1] = (st[1] * 32767.0).astype(np.int16)
with wave.open(OUT_RAW, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(inter.tobytes())

subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", OUT_RAW,
    "-af", "alimiter=limit=0.95:attack=5:release=50",
    "-ar", str(SR), "-ac", "2", OUT_AUDIO,
], check=True)
subprocess.run(["cp", "-f", OUT_AUDIO, OUT_ST_AUDIO], check=True)
for tmp in (VO_48K, OUT_RAW):
    if os.path.exists(tmp):
        os.remove(tmp)

# Borderless bold Hinglish subtitles synced to attached 11.73s voiceover + 15.0s reveal
RAW_CHUNKS = [
    (0.00,  2.35, "Tez barf ke beech",            ["barf", "beech"]),
    (2.35,  4.45, "Chalti ye steam train",        ["steam", "train"]),
    (4.45,  7.05, "Mehengi movie jaisi lagti!",   ["movie", "lagti!"]),
    (7.05,  9.20, "Hai na? Par sach bataun...",   ["sach", "bataun..."]),
    (9.20, 11.85, "Ye sab CODE se bana hai!",    ["CODE", "bana", "hai!"]),
    (11.85, 15.00, "THREE.JS + REMOTION LIVE!",   ["THREE.JS", "LIVE!"]),
]

caption_chunks = []
for st_t, en_t, text, hi_words in RAW_CHUNKS:
    words = text.split()
    dt = (en_t - st_t) / max(1, len(words))
    tokens = []
    for wi, w in enumerate(words):
        t0 = round(st_t + wi * dt, 3)
        t1 = round(st_t + (wi + 1) * dt, 3)
        clean_w = w.strip(".,!?:;")
        tokens.append({"text": w, "highlight": clean_w in hi_words or w in hi_words, "start": t0, "end": t1})
    caption_chunks.append({"start": st_t, "end": en_t, "text": text, "tokens": tokens})

with open(VOENV_OUT, "w", encoding="utf-8") as f:
    json.dump(env, f)

vo_ts = (
    "// Auto-generated from public/audio/train_voice.wav for SnowTrainCodeReveal\n"
    "export type CaptionToken = { text: string; highlight: boolean; start: number; end: number };\n"
    "export type CaptionChunk = { start: number; end: number; text: string; tokens: CaptionToken[] };\n"
    f"export const VO_DATA: {{ duration: number; captionChunks: CaptionChunk[] }} = {json.dumps({'duration': DUR, 'captionChunks': caption_chunks}, ensure_ascii=False, indent=2)};\n"
)
with open(VODATA_OUT, "w", encoding="utf-8") as f:
    f.write(vo_ts)

print(f"DONE SnowTrain Audio! Duration={DUR:.3f}s ({TOTAL_FRAMES} frames @ {FPS}fps), Captions={len(caption_chunks)}, Env={len(env)}")
