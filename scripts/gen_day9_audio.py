#!/usr/bin/env python3
"""
Day 9 Audio Mastering & Foley SFX Layering (-24dB Mix):
- Reads public/audio/master_voice.wav (1.0x speed, exact duration ~38.92s -> 934 frames @ 24fps)
- Synthesizes crisp foley & cinematic SFX at exact story beats:
  * Smooth whip-pan air whoosh on camera cuts
  * 00:00.0 mobile phone ring/vibrate + 00:01.7 pickup truck horn (HONK!) + 00:03.3 dramatic bass impact
  * 00:08.5 monsoon rain patter + 00:12.2 tense footsteps & Seth confrontation sting
  * 00:15.5 Toto e-rickshaw motor hum + pneumatic upholstery stapler ticks
  * 00:19.5 subtle stomach rumble SFX (bhookh beat) + 00:22.1 phone call beep
  * 00:26.4 loud pickup truck arrival horn + wooden sofa loading thud (00:32.0)
- Mixes SFX at -24dB relative to voiceover -> public/audio/master_audio.wav & public/day9/master_audio.wav
- Generates src/videos/day9/{manifest.json,voData.ts,vo_env.json} and public/audio/subtitles.srt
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
OUT_DAY9_AUDIO = os.path.join(ROOT, "public", "day9", "master_audio.wav")
DAY9_SRC = os.path.join(ROOT, "src", "videos", "day9")
MANIFEST_OUT = os.path.join(DAY9_SRC, "manifest.json")
SRT_OUT = os.path.join(ROOT, "public", "audio", "subtitles.srt")
VODATA_OUT = os.path.join(DAY9_SRC, "voData.ts")
VOENV_OUT = os.path.join(DAY9_SRC, "vo_env.json")

os.makedirs(os.path.dirname(OUT_DAY9_AUDIO), exist_ok=True)
os.makedirs(DAY9_SRC, exist_ok=True)

FPS = 24
SR = 48000

dur_str = subprocess.check_output([
    "ffprobe", "-v", "error", "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1", VO_44K,
]).decode().strip()
RAW_DUR = float(dur_str)
TOTAL_FRAMES = int(round(RAW_DUR * FPS))  # 934 frames @ 24fps
DUR = TOTAL_FRAMES / FPS
N = int(round(DUR * SR))

subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", VO_44K,
    "-t", f"{DUR:.4f}",
    "-af", f"afade=t=out:st={max(0.0, DUR - 0.02):.4f}:d=0.020",
    "-ar", str(SR), "-ac", "1", VO_48K,
], check=True)

with wave.open(VO_48K, "rb") as w:
    raw_vo = w.readframes(w.getnframes())
vo_raw = np.frombuffer(raw_vo, np.int16).astype(np.float64) / 32768.0
vo = np.zeros(N, dtype=np.float64)
cnt_copy = min(N, len(vo_raw))
vo[:cnt_copy] = vo_raw[:cnt_copy]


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


# ---------------- Day 9 Foley & Cinematic SFX Synthesizers ----------------
def sfx_whoosh(dur=0.22, f0=240, f1=1050):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(11)
    n = rng.normal(0, 1, len(t))
    a = np.exp(-2.0 * np.pi * 720 / SR)
    y = np.zeros_like(n)
    cur = 0.0
    for i in range(len(n)):
        cur = (1 - a) * n[i] + a * cur
        y[i] = cur
    tone = np.sin(2 * np.pi * (f0 + (f1 - f0) * (t / dur)) * t) * 0.22
    env_w = np.sin(np.pi * (t / dur)) ** 1.6
    return (y * 0.65 + tone) * env_w


def sfx_phone_vibrate(dur=1.25):
    t = np.arange(int(dur * SR)) / SR
    buzz = 0.55 * np.sin(2 * np.pi * 155 * t) + 0.35 * np.sin(2 * np.pi * 310 * t)
    ring = 0.45 * np.sin(2 * np.pi * 1046.5 * t) + 0.35 * np.sin(2 * np.pi * 1318.5 * t)
    pulse = np.where((t % 0.42) < 0.24, 1.0, 0.0)
    env_p = np.minimum(1.0, t / 0.02) * np.minimum(1.0, (dur - t) / 0.05)
    return (buzz * 0.7 + ring * 0.5) * pulse * env_p


def sfx_truck_horn(dur=0.68, double_honk=False):
    t = np.arange(int(dur * SR)) / SR
    h1 = (
        0.55 * np.sin(2 * np.pi * 340 * t)
        + 0.45 * np.sin(2 * np.pi * 425 * t)
        + 0.28 * np.sin(2 * np.pi * 680 * t)
        + 0.18 * np.sin(2 * np.pi * 850 * t)
    )
    h1 = np.tanh(h1 * 1.4)
    if double_honk:
        g1 = np.where(t < 0.22, np.sin(np.pi * np.minimum(t, 0.22) / 0.22) ** 0.4, 0.0)
        t2 = np.maximum(0.0, t - 0.28)
        g2 = np.where(t >= 0.28, np.minimum(1.0, t2 / 0.02) * np.minimum(1.0, (dur - t) / 0.06), 0.0)
        return h1 * (g1 * 0.9 + g2 * 1.1)
    env_h = np.minimum(1.0, t / 0.025) * np.minimum(1.0, (dur - t) / 0.08)
    return h1 * env_h


def sfx_bass_hit(dur=0.65):
    t = np.arange(int(dur * SR)) / SR
    freq = 102 * ((32 / 102) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) + 0.42 * np.sin(2 * phase)) * np.exp(-t * 4.4)


def sfx_rain_patter(dur=5.6):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(42)
    n = rng.normal(0, 1, len(t))
    # Bandpass-ish pink/hiss rain + droplet pops
    a_lo = np.exp(-2.0 * np.pi * 1800 / SR)
    a_hi = np.exp(-2.0 * np.pi * 380 / SR)
    lo = np.zeros_like(n)
    hi = np.zeros_like(n)
    c1 = c2 = 0.0
    for i in range(len(n)):
        c1 = (1 - a_lo) * n[i] + a_lo * c1
        c2 = (1 - a_hi) * c1 + a_hi * c2
        lo[i] = c1 - c2
    drops = np.zeros_like(t)
    for dt in np.linspace(0.08, dur - 0.12, int(dur * 16)):
        j = int(dt * SR)
        if j + 300 < len(drops):
            tt = np.arange(300) / SR
            f_d = 900 + (rng.random() * 1100)
            drops[j:j + 300] += np.sin(2 * np.pi * f_d * tt) * np.exp(-tt * 65.0) * 0.35
    env_r = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.45)
    return (lo * 0.85 + drops * 0.55) * env_r


def sfx_echo_footstep(dur=0.32, f0=132):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(29)
    tap = rng.normal(0, 0.45, len(t)) * np.exp(-t * 50.0) + np.sin(2 * np.pi * f0 * t) * np.exp(-t * 24.0)
    out = tap.copy()
    d1 = int(0.08 * SR)
    out[d1:] += tap[:-d1] * 0.38
    return out * 0.85


def sfx_confront_sting(dur=0.58):
    t = np.arange(int(dur * SR)) / SR
    s1 = np.sin(2 * np.pi * 110 * t) * 0.55 + np.sin(2 * np.pi * 155.56 * t) * 0.45 + np.sin(2 * np.pi * 220 * t) * 0.35
    return np.tanh(s1 * 1.2) * np.minimum(1.0, t / 0.015) * np.exp(-t * 4.5)


def sfx_toto_hum(dur=1.8):
    t = np.arange(int(dur * SR)) / SR
    hum = 0.55 * np.sin(2 * np.pi * 142 * t) + 0.32 * np.sin(2 * np.pi * 284 * t) + 0.14 * np.sin(2 * np.pi * 426 * t)
    env_t = np.minimum(1.0, t / 0.18) * np.minimum(1.0, (dur - t) / 0.25)
    return hum * env_t


def sfx_stapler_tick(dur=0.09):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(99)
    click = rng.normal(0, 0.55, len(t)) * np.exp(-t * 85.0)
    ring = (np.sin(2 * np.pi * 1480 * t) + 0.5 * np.sin(2 * np.pi * 2420 * t)) * np.exp(-t * 42.0)
    return (click + ring * 0.75) * 0.88


def sfx_stomach_rumble(dur=1.35):
    t = np.arange(int(dur * SR)) / SR
    f = 62 + 24 * np.sin(2 * np.pi * 3.8 * t) - 14 * (t / dur)
    phase = 2 * np.pi * np.cumsum(f) / SR
    gurgle = (0.65 * np.sin(phase) + 0.35 * np.sin(2.1 * phase)) * (0.55 + 0.45 * np.sin(2 * np.pi * 7.5 * t))
    env_s = np.sin(np.pi * (t / dur)) ** 0.8
    return gurgle * env_s * 0.9


def sfx_phone_beep(dur=0.40):
    t = np.arange(int(dur * SR)) / SR
    b1 = np.sin(2 * np.pi * 988 * t) * np.exp(-t * 14.0)
    t2 = np.maximum(0.0, t - 0.11)
    b2 = np.where(t >= 0.11, np.sin(2 * np.pi * 1318.5 * t2) * np.exp(-t2 * 10.5), 0.0)
    return (b1 + b2) * 0.82


def sfx_wood_thud(dur=0.28):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(77)
    thump = np.sin(2 * np.pi * (95 * np.exp(-t * 12) + 42) * t) * np.exp(-t * 14.0)
    knock = rng.normal(0, 0.38, len(t)) * np.exp(-t * 45.0)
    return (thump * 0.85 + knock) * 0.95


def sfx_ui_pop(dur=0.12, f0=580, f1=1220):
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

# Mix all SFX at -24dB relative to broadcast voiceover
g_sfx = dbg(-24.0)

# Whip-pan air whooshes on camera cuts
for ct in [1.70, 3.30, 5.30, 6.80, 9.85, 12.20, 15.50, 18.40, 22.10, 26.40, 30.30, 33.80]:
    place(buf, sfx_whoosh(), ct, gain=g_sfx * 0.90)

# Exact story beats per Day 9 specification
place(buf, sfx_phone_vibrate(1.30), 0.00, gain=g_sfx * 1.15, pan=-0.2)
place(buf, sfx_truck_horn(0.65, double_honk=False), 1.70, gain=g_sfx * 1.20, pan=0.25)
place(buf, sfx_bass_hit(0.62), 3.30, gain=g_sfx * 1.35)
place(buf, sfx_ui_pop(), 5.35, gain=g_sfx * 0.95)

# Monsoon rain patter (starts ~8.5s across rain & entrance beats)
place(buf, sfx_rain_patter(6.8), 8.50, gain=g_sfx * 0.95)

# Tense footsteps & Seth confrontation sting at 12.2s
for idx_f, ft in enumerate([12.20, 12.55, 12.90]):
    place(buf, sfx_echo_footstep(0.32, 130 + idx_f * 6), ft, gain=g_sfx * 0.95, pan=-0.15 + idx_f * 0.12)
place(buf, sfx_confront_sting(), 13.55, gain=g_sfx * 1.15)

# Toto e-rickshaw motor hum + pneumatic stapler ticks
place(buf, sfx_toto_hum(1.75), 15.50, gain=g_sfx * 0.90, pan=-0.1)
for i, tk in enumerate([16.85, 17.25, 17.65, 30.80, 31.25]):
    place(buf, sfx_stapler_tick(), tk, gain=g_sfx * 1.0, pan=-0.15 + (i % 2) * 0.3)

# Subtle stomach rumble SFX ('tez bhookh' beat) + phone call beep
place(buf, sfx_stomach_rumble(1.45), 19.50, gain=g_sfx * 1.25)
place(buf, sfx_phone_beep(), 22.10, gain=g_sfx * 1.15, pan=0.15)

# Loud pickup truck arrival horn + wooden sofa loading thud
place(buf, sfx_truck_horn(0.75, double_honk=True), 26.40, gain=g_sfx * 1.35, pan=0.1)
place(buf, sfx_wood_thud(), 32.00, gain=g_sfx * 1.25)
place(buf, sfx_wood_thud(), 32.65, gain=g_sfx * 1.05)
place(buf, sfx_ui_pop(0.14, 620, 1280), 36.20, gain=g_sfx * 1.0)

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
    "-ar", str(SR), "-ac", "2", OUT_AUDIO,
], check=True)
subprocess.run(["cp", "-f", OUT_AUDIO, OUT_DAY9_AUDIO], check=True)
for tmp in (VO_48K, OUT_RAW):
    if os.path.exists(tmp):
        os.remove(tmp)

# ---------------- Exact 12-Cut Segments (38.917s = 934 frames @ 24fps) ----------------
SEGMENTS = [
    {"id": "cut_01", "label": "Phone Vibrate & Stapler",    "start": 0.00,  "end": 1.71},
    {"id": "cut_02", "label": "Pickup Truck Horn at Gate",  "start": 1.71,  "end": 3.29},
    {"id": "cut_03", "label": "Unfinished Sofa Shock",      "start": 3.29,  "end": 5.29},
    {"id": "cut_04", "label": "Day 9 of 30 Workshop Wide",  "start": 5.29,  "end": 6.79},
    {"id": "cut_05", "label": "9 AM Order vs 7 AM Rain",    "start": 6.79,  "end": 12.21},
    {"id": "cut_06", "label": "10 AM Entry & Seth Confront", "start": 12.21, "end": 15.50},
    {"id": "cut_07", "label": "Toto Frame & Fast Stapler",  "start": 15.50, "end": 18.42},
    {"id": "cut_08", "label": "130 PM Tez Bhookh",          "start": 18.42, "end": 22.08},
    {"id": "cut_09", "label": "Ghar Se Phone Call",         "start": 22.08, "end": 26.42},
    {"id": "cut_10", "label": "Truck Reverses & Seth Yells", "start": 26.42, "end": 30.29},
    {"id": "cut_11", "label": "Hustle Finish & Truck Load", "start": 30.29, "end": 33.79},
    {"id": "cut_12", "label": "Outro & Day 10 Follow",      "start": 33.79, "end": round(DUR, 3)},
]
for s in SEGMENTS:
    s["duration"] = round(s["end"] - s["start"], 3)
    s["rel_file"] = "audio/master_audio.wav"

# Crisp 2-4 word borderless Hinglish caption chunks synced to Day 9 speech energy & pauses
RAW_CHUNKS = [
    ("cut_01", 0.00,  1.71, "Ghar se khaane ka phone",     ["khaane", "phone"]),
    ("cut_02", 1.71,  3.29, "Doosri taraf gaadi ka horn",   ["gaadi", "horn"]),
    ("cut_03", 3.29,  5.08, "Aur sofa abhi adhoora tha!",   ["adhoora", "tha!"]),
    ("cut_04", 5.35,  6.70, "DAY 9 OF 30",                  ["DAY", "9"]),
    ("cut_05", 6.95,  9.75, "Seth ne 9 baje sofa maanga",   ["9", "baje", "sofa"]),
    ("cut_05", 10.00, 12.35, "7 baje se baarish ruki nahi!", ["baarish", "ruki"]),
    ("cut_06", 12.60, 15.30, "10 baje saamne Seth mil gaye!", ["10", "baje", "Seth"]),
    ("cut_07", 15.55, 18.00, "Toto se frame, kaam shuru!",  ["Toto", "frame"]),
    ("cut_08", 18.25, 20.15, "Dopahar mein pet mein...",    ["pet", "mein..."]),
    ("cut_08", 20.15, 22.15, "TEZ BHOOKH lagne lagi!",      ["TEZ", "BHOOKH"]),
    ("cut_09", 22.40, 23.65, "Tabhi ghar se phone aaya",    ["ghar", "phone"]),
    ("cut_09", 23.70, 25.85, "5 minute mein aata hoon!",    ["5", "minute"]),
    ("cut_10", 26.05, 28.50, "Phone rakhte hi gaadi aayi!", ["gaadi", "aayi!"]),
    ("cut_10", 28.50, 30.05, "Seth chillaye: JALDI BANA!",  ["JALDI", "BANA!"]),
    ("cut_11", 30.10, 33.75, "Bhookhe pet sofa load kiya!", ["Bhookhe", "load"]),
    ("cut_12", 33.95, 35.95, "Bhookh maar kar mehnat ki?",  ["Bhookh", "mehnat"]),
    ("cut_12", 36.10, round(DUR, 3), "Comment • Day 10 Follow!", ["Day", "10", "Follow!"]),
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

manifest = {"duration": round(DUR, 3), "rawDuration": round(RAW_DUR, 4), "fps": FPS, "frames": TOTAL_FRAMES, "segments": SEGMENTS, "captionChunks": caption_chunks}
with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
    json.dump(manifest, f, ensure_ascii=False, indent=2)

with open(VOENV_OUT, "w", encoding="utf-8") as f:
    json.dump(env, f)

vo_ts = (
    "// Auto-generated from public/audio/master_voice.wav for Day 9\n"
    "export type CaptionToken = { text: string; highlight: boolean; start: number; end: number };\n"
    "export type CaptionChunk = { scene: string; start: number; end: number; text: string; tokens: CaptionToken[] };\n"
    "export type VoSegment = { id: string; label: string; start: number; end: number; duration: number; rel_file: string };\n"
    f"export const VO_DATA: {{ duration: number; segments: VoSegment[]; captionChunks: CaptionChunk[] }} = {json.dumps({'duration': round(DUR, 3), 'segments': SEGMENTS, 'captionChunks': caption_chunks}, ensure_ascii=False, indent=2)};\n"
)
with open(VODATA_OUT, "w", encoding="utf-8") as f:
    f.write(vo_ts)

print(f"DONE Day9 Audio! RawDur={RAW_DUR:.4f}s, Locked={DUR:.3f}s ({TOTAL_FRAMES} frames @ {FPS}fps), Captions={len(caption_chunks)}, Env={len(env)}")
