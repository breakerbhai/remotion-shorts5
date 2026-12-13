#!/usr/bin/env python3
"""
Day 7 Audio Mastering & Foley SFX Layering (-24dB Mix):
- Reads public/audio/master_voice.wav (69.329s = 1664 frames @ 24fps)
- Synthesizes crisp foley & cinematic SFX: air whooshes, wood cracks + cinema bass impacts,
  digital error buzzes, clay/brick stacking thuds, mobile ring vibration, hammer/stapler ticks,
  upload success chime, and UI pop.
- Mixes at -24dB relative to voiceover into public/audio/master_audio.wav and public/day7/master_audio.wav.
- Generates frame-accurate manifest.json, subtitles.srt, voData.ts (with Hinglish active-word tokens),
  and vo_env.json (24fps RMS speech envelope for lip-sync).
"""
import json
import math
import os
import subprocess
import wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VO_44K = os.path.join(ROOT, "public", "audio", "master_voice.wav")
VO_48K = os.path.join(ROOT, "public", "audio", "master_voice_48k.wav")
OUT_RAW = os.path.join(ROOT, "public", "audio", "master_raw.wav")
OUT_AUDIO = os.path.join(ROOT, "public", "audio", "master_audio.wav")
OUT_DAY7_AUDIO = os.path.join(ROOT, "public", "day7", "master_audio.wav")
MANIFEST_OUT = os.path.join(ROOT, "src", "videos", "day7", "manifest.json")
SRT_OUT = os.path.join(ROOT, "public", "audio", "subtitles.srt")
VODATA_OUT = os.path.join(ROOT, "src", "videos", "day7", "voData.ts")
VOENV_OUT = os.path.join(ROOT, "src", "videos", "day7", "vo_env.json")

FPS = 24
SR = 48000

subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", VO_44K, "-ar", str(SR), "-ac", "1", VO_48K], check=True)

with wave.open(VO_48K, "rb") as w:
    n_vo = w.getnframes()
    raw_vo = w.readframes(n_vo)
vo = np.frombuffer(raw_vo, np.int16).astype(np.float64) / 32768.0
DUR = n_vo / SR
TOTAL_FRAMES = round(DUR * FPS)
N = n_vo


def dbg(db):
    return 10.0 ** (db / 20.0)


# 24fps RMS speech envelope for lip-sync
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


# ---------------- Foley & Cinematic SFX Synthesizers ----------------
def sfx_whoosh(dur=0.26, f0=210, f1=980):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(11)
    n = rng.normal(0, 1, len(t))
    a = np.exp(-2.0 * np.pi * 680 / SR)
    y = np.zeros_like(n)
    cur = 0.0
    for i in range(len(n)):
        cur = (1 - a) * n[i] + a * cur
        y[i] = cur
    tone = np.sin(2 * np.pi * (f0 + (f1 - f0) * (t / dur)) * t) * 0.22
    env_w = np.sin(np.pi * (t / dur)) ** 1.6
    return (y * 0.65 + tone) * env_w


def sfx_wood_crack(dur=0.38):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(42)
    # Sharp transient snap + splinter burst + resonant wood body
    snap = rng.normal(0, 1, len(t)) * np.exp(-t * 48.0)
    splinter = rng.normal(0, 1, len(t)) * np.exp(-((t - 0.045) ** 2) / 0.0004) * 0.85
    body = (0.7 * np.sin(2 * np.pi * 195 * t) + 0.5 * np.sin(2 * np.pi * 430 * t)) * np.exp(-t * 18.0)
    return (snap * 0.9 + splinter + body * 0.65) * 0.95


def sfx_bass_hit(dur=0.68):
    t = np.arange(int(dur * SR)) / SR
    freq = 98 * ((32 / 98) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) + 0.38 * np.sin(2 * phase)) * np.exp(-t * 4.2)


def sfx_error_buzz(dur=0.42):
    t = np.arange(int(dur * SR)) / SR
    # Double digital error beep/buzz
    sq = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.45 + np.sin(2 * np.pi * 330 * t) * 0.35
    g1 = np.exp(-((t - 0.07) ** 2) / 0.0022)
    g2 = np.exp(-((t - 0.22) ** 2) / 0.0032)
    return sq * (g1 + 1.15 * g2)


def sfx_brick_thud(dur=0.22, f0=145, f1=62):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(17)
    freq = f0 * ((f1 / f0) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    grit = rng.normal(0, 0.35, len(t)) * np.exp(-t * 32.0)
    return (np.sin(phase) * np.exp(-t * 14.0) + grit) * 0.9


def sfx_phone_vibe(dur=0.95):
    t = np.arange(int(dur * SR)) / SR
    buzz = 0.6 * np.sin(2 * np.pi * 185 * t) + 0.4 * np.sin(2 * np.pi * 370 * t)
    pulse = np.where((t % 0.32) < 0.18, 1.0, 0.08)
    env_p = np.minimum(1.0, t / 0.05) * np.minimum(1.0, (dur - t) / 0.08)
    return buzz * pulse * env_p


def sfx_hammer_tick(dur=0.09):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(99)
    click = rng.normal(0, 0.5, len(t)) * np.exp(-t * 85.0)
    ring = (np.sin(2 * np.pi * 1420 * t) + 0.5 * np.sin(2 * np.pi * 2280 * t)) * np.exp(-t * 42.0)
    return (click + ring * 0.75) * 0.85


def sfx_success_chime(dur=0.65):
    t = np.arange(int(dur * SR)) / SR
    c1 = np.sin(2 * np.pi * 587.33 * t) * np.exp(-t * 6.5)
    t2 = np.maximum(0.0, t - 0.11)
    c2 = np.where(t >= 0.11, np.sin(2 * np.pi * 880.0 * t2) * np.exp(-t2 * 5.2), 0.0)
    return (c1 + 1.1 * c2) * 0.7


def sfx_ui_pop(dur=0.12, f0=540, f1=1120):
    t = np.arange(int(dur * SR)) / SR
    freq = f0 + (f1 - f0) * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 24.0)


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

# Mix SFX at -24dB relative to broadcast voiceover
g_sfx = dbg(-24.0)

# Scene 1: Sofa crack + bass impact (0.12s, 2.05s) + Render stuck error buzz (4.35s)
place(buf, sfx_wood_crack(), 0.12, gain=g_sfx * 1.25)
place(buf, sfx_bass_hit(), 0.14, gain=g_sfx * 1.35)
place(buf, sfx_wood_crack(0.28), 2.05, gain=g_sfx * 1.1)
place(buf, sfx_whoosh(), 3.05, gain=g_sfx * 0.9)
place(buf, sfx_error_buzz(), 4.35, gain=g_sfx * 1.15)

# Scene 2: Day 7 pop (5.65s), Brick shifting thuds (11.9s..15.6s), Jumma whoosh (16.35s)
place(buf, sfx_whoosh(), 5.65, gain=g_sfx * 0.95)
place(buf, sfx_ui_pop(), 5.75, gain=g_sfx * 0.9)
place(buf, sfx_whoosh(0.22), 11.40, gain=g_sfx * 0.8)
for i, tk in enumerate([12.0, 12.9, 13.8, 14.7, 15.6]):
    place(buf, sfx_brick_thud(0.22, 140 + i * 6, 58), tk, gain=g_sfx * 0.95, pan=-0.2 + i * 0.1)
place(buf, sfx_whoosh(), 16.35, gain=g_sfx * 0.85)

# Scene 3: Seth phone ring vibration (19.55s) + Hammer/stapler ticks (28.2s..30.2s)
place(buf, sfx_whoosh(), 19.10, gain=g_sfx * 0.9)
place(buf, sfx_phone_vibe(0.95), 19.55, gain=g_sfx * 0.95, pan=0.25)
place(buf, sfx_whoosh(0.22), 27.35, gain=g_sfx * 0.75)
for i, tk in enumerate([28.15, 28.85, 29.55, 30.20]):
    place(buf, sfx_hammer_tick(), tk, gain=g_sfx * 0.9, pan=-0.15 + (i % 2) * 0.3)

# Scene 4: Pickup arrival whoosh (30.95s), Joint crack B&W shock (35.25s), Repair ticks (38.3s..39.1s)
place(buf, sfx_whoosh(), 30.95, gain=g_sfx * 0.9)
place(buf, sfx_wood_crack(0.42), 35.25, gain=g_sfx * 1.4)
place(buf, sfx_bass_hit(0.72), 35.28, gain=g_sfx * 1.45)
place(buf, sfx_hammer_tick(), 38.30, gain=g_sfx * 0.85)
place(buf, sfx_hammer_tick(), 39.00, gain=g_sfx * 0.85)
place(buf, sfx_brick_thud(0.26, 120, 48), 40.75, gain=g_sfx * 0.95)

# Scene 5: Debate CTA whoosh + UI pop
place(buf, sfx_whoosh(), 41.60, gain=g_sfx * 0.9)
place(buf, sfx_ui_pop(0.14, 480, 960), 42.15, gain=g_sfx * 1.0)

# Scene 6: Hard cut to night (47.25s), Tokens exhausted error buzz (48.75s), Upload success chime (52.90s)
place(buf, sfx_whoosh(0.20), 47.25, gain=g_sfx * 0.9)
place(buf, sfx_error_buzz(), 48.75, gain=g_sfx * 1.15)
place(buf, sfx_success_chime(), 52.90, gain=g_sfx * 1.05)

# Scene 7: Heartfelt outro whoosh (57.85s), Heart + Follow UI pop (65.45s), Day 8 chime (67.80s)
place(buf, sfx_whoosh(), 57.85, gain=g_sfx * 0.85)
place(buf, sfx_ui_pop(0.14, 620, 1240), 65.45, gain=g_sfx * 1.1)
place(buf, sfx_success_chime(0.55), 67.80, gain=g_sfx * 0.95)

# Write stereo WAV + soft limiter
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
    "-ar", str(SR), "-ac", "2", OUT_AUDIO
], check=True)
subprocess.run(["cp", "-f", OUT_AUDIO, OUT_DAY7_AUDIO], check=True)
for tmp in (VO_48K, OUT_RAW):
    if os.path.exists(tmp):
        os.remove(tmp)

# ---------------- Exact 7-Scene Segments (69.329s = 1664 frames @ 24fps) ----------------
SEGMENTS = [
    {"id": "scene_01", "label": "Hook Crack & Render Stuck", "start": 0.00,  "end": 5.65},
    {"id": "scene_02", "label": "8 AM Render, Bricks & Jumma", "start": 5.65, "end": 19.10},
    {"id": "scene_03", "label": "1 PM Seth Call & Sofa Base", "start": 19.10, "end": 30.95},
    {"id": "scene_04", "label": "4 PM Loading & Joint Crack", "start": 30.95, "end": 41.60},
    {"id": "scene_05", "label": "Debate Comment CTA",         "start": 41.60, "end": 47.25},
    {"id": "scene_06", "label": "Tokens Exhausted & Night Upload", "start": 47.25, "end": 57.85},
    {"id": "scene_07", "label": "Outro & Day 8 Cliffhanger",  "start": 57.85, "end": round(DUR, 3)},
]
for s in SEGMENTS:
    s["duration"] = round(s["end"] - s["start"], 3)
    s["rel_file"] = "audio/master_audio.wav"

# Crisp 2-4 word Hinglish caption chunks (zero Devanagari matra crushing)
RAW_CHUNKS = [
    ("scene_01", 0.00, 1.50, "Naya corner sofa", ["corner", "sofa"]),
    ("scene_01", 1.50, 3.05, "beech se toot gaya!", ["toot", "gaya!"]),
    ("scene_01", 3.05, 5.55, "Video render bhi atak gaya!", ["render", "atak", "gaya!"]),

    ("scene_02", 5.65, 7.20, "DAY 7 OF 30", ["DAY", "7"]),
    ("scene_02", 7.20, 9.35, "Subah 8 baje utha", ["8", "baje"]),
    ("scene_02", 9.35, 11.40, "Day 6 render lagaya", ["Day", "6", "render"]),
    ("scene_02", 11.40, 13.80, "Chai peekar rakhi eentein", ["eentein"]),
    ("scene_02", 13.80, 16.30, "10 se 12 shift ki", ["10", "12", "shift"]),
    ("scene_02", 16.30, 19.05, "Phir Jumma ki namaz gaya", ["Jumma", "namaz"]),

    ("scene_03", 19.10, 21.05, "1 baje Seth ka phone", ["1", "baje", "Seth"]),
    ("scene_03", 21.05, 24.30, "3 mistriyon ka corner sofa", ["3", "mistriyon", "sofa"]),
    ("scene_03", 24.30, 27.35, "Bas neeche ka base baaki", ["base", "baaki"]),
    ("scene_03", 27.35, 30.90, "Adhoora kaam poora kiya", ["poora", "kiya"]),

    ("scene_04", 30.95, 33.10, "Ghar lauta, gaadi aa gayi", ["gaadi", "aa", "gayi"]),
    ("scene_04", 33.10, 34.55, "Seth bole, Utha de!", ["Utha", "de!"]),
    ("scene_04", 34.55, 37.75, "KHATAK! Andar ka joint toota!", ["KHATAK!", "joint", "toota!"]),
    ("scene_04", 37.75, 41.55, "Joint repair, 4 PM load!", ["4", "PM", "load!"]),

    ("scene_05", 41.60, 43.90, "Comment mein batao", ["Comment"]),
    ("scene_05", 43.90, 47.20, "3 mistri ki galti ya meri?", ["mistri", "meri?"]),

    ("scene_06", 47.25, 50.35, "Render ke tokens khatam!", ["tokens", "khatam!"]),
    ("scene_06", 50.35, 53.90, "Raat 8:30 Day 6 upload", ["8:30", "upload"]),
    ("scene_06", 53.90, 57.80, "9:15 PM Day 7 record!", ["9:15", "PM", "Day", "7"]),

    ("scene_07", 57.85, 60.45, "Likes followers nahi badh rahe", ["nahi", "badh", "rahe"]),
    ("scene_07", 60.45, 62.40, "Par haar nahi maanunga!", ["haar", "nahi", "maanunga!"]),
    ("scene_07", 62.40, 65.10, "Karigar ki mehnat dikhe", ["mehnat"]),
    ("scene_07", 65.10, 67.65, "Red heart comment + Follow!", ["heart", "Follow!"]),
    ("scene_07", 67.65, round(DUR, 3), "Kal DAY 8 mein milte hain!", ["DAY", "8"]),
]

caption_chunks = []
srt_lines = []
for idx, (sc, st_t, en_t, text, hi_words) in enumerate(RAW_CHUNKS, 1):
    words = text.split()
    dt = (en_t - st_t) / max(1, len(words))
    tokens = []
    for wi, w in enumerate(words):
        t0 = round(st_t + wi * dt, 3)
        t1 = round(st_t + (wi + 1) * dt, 3)
        clean_w = w.strip(".,!?:;")
        tokens.append({"text": w, "highlight": clean_w in hi_words or w in hi_words, "start": t0, "end": t1})
    caption_chunks.append({"scene": sc, "start": st_t, "end": en_t, "text": text, "tokens": tokens})

    def fmt_srt(sec):
        ms = int(round((sec % 1) * 1000))
        s = int(sec) % 60
        m = (int(sec) // 60) % 60
        h = int(sec) // 3600
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

    srt_lines.append(f"{idx}\n{fmt_srt(st_t)} --> {fmt_srt(en_t)}\n{text}\n")

with open(SRT_OUT, "w", encoding="utf-8") as f:
    f.write("\n".join(srt_lines))

manifest = {"duration": round(DUR, 3), "fps": FPS, "frames": TOTAL_FRAMES, "segments": SEGMENTS, "captionChunks": caption_chunks}
with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

with open(VOENV_OUT, "w", encoding="utf-8") as f:
    json.dump(env, f)

vo_ts = (
    "// Auto-generated from public/audio/master_voice.wav for Day 7\n"
    "export type CaptionToken = { text: string; highlight: boolean; start: number; end: number };\n"
    "export type CaptionChunk = { scene: string; start: number; end: number; text: string; tokens: CaptionToken[] };\n"
    "export type VoSegment = { id: string; label: string; start: number; end: number; duration: number; rel_file: string };\n"
    f"export const VO_DATA: {{ duration: number; segments: VoSegment[]; captionChunks: CaptionChunk[] }} = {json.dumps({'duration': round(DUR, 3), 'segments': SEGMENTS, 'captionChunks': caption_chunks}, ensure_ascii=False, indent=2)};\n"
)
with open(VODATA_OUT, "w", encoding="utf-8") as f:
    f.write(vo_ts)

print(f"DONE Day7 Audio! Duration={DUR:.3f}s ({TOTAL_FRAMES} frames @ {FPS}fps), Captions={len(caption_chunks)}, Env={len(env)}")
