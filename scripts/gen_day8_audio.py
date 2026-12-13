#!/usr/bin/env python3
"""
Day 8 Audio Mastering & Foley SFX Layering (-24dB Mix):
- Reads public/audio/master_voice.wav (exact 76.625s = 1839 frames @ 24fps, 1.0x speed)
- Synthesizes crisp foley & cinematic SFX at exact story timestamps:
  * Camera cut whip-pan air whooshes
  * 00:00.00 hook dramatic cinema bass thud + school bell chime
  * 00:09.26 WhatsApp notification ping + red error buzz
  * 00:22.05 echo footsteps + 00:26.86 cabin door creak
  * 00:31.26 Toto e-rickshaw motor hum + 00:39.20 screwdriver/stapler ticks + 00:44.47 plastic wrap crinkle
  * 00:47.46 (Rs 270 cash) crisp coin/cash register chime
  * 00:55.43 maidan sunset breeze + kite string flutter
  * 01:09.42 UI button pop
- Mixes SFX at -24dB relative to voiceover -> public/audio/master_audio.wav & public/day8/master_audio.wav
- Generates src/videos/day8/{manifest.json,voData.ts,vo_env.json} and public/audio/subtitles.srt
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
OUT_DAY8_AUDIO = os.path.join(ROOT, "public", "day8", "master_audio.wav")
DAY8_SRC = os.path.join(ROOT, "src", "videos", "day8")
MANIFEST_OUT = os.path.join(DAY8_SRC, "manifest.json")
SRT_OUT = os.path.join(ROOT, "public", "audio", "subtitles.srt")
VODATA_OUT = os.path.join(DAY8_SRC, "voData.ts")
VOENV_OUT = os.path.join(DAY8_SRC, "vo_env.json")

os.makedirs(os.path.dirname(OUT_DAY8_AUDIO), exist_ok=True)
os.makedirs(DAY8_SRC, exist_ok=True)

FPS = 24
SR = 48000
TOTAL_FRAMES = 1839
DUR = TOTAL_FRAMES / FPS  # 76.625s exact
N = int(round(DUR * SR))

subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", VO_44K,
    "-t", f"{DUR:.3f}",
    "-af", "afade=t=out:st=76.605:d=0.020",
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


# ---------------- Day 8 Foley & Cinematic SFX Synthesizers ----------------
def sfx_whoosh(dur=0.25, f0=220, f1=980):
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


def sfx_bass_hit(dur=0.68):
    t = np.arange(int(dur * SR)) / SR
    freq = 98 * ((32 / 98) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) + 0.38 * np.sin(2 * phase)) * np.exp(-t * 4.2)


def sfx_school_bell(dur=1.15):
    t = np.arange(int(dur * SR)) / SR
    # Classic metallic school bell double ring
    ring = (
        0.55 * np.sin(2 * np.pi * 1180 * t)
        + 0.35 * np.sin(2 * np.pi * 2360 * t)
        + 0.22 * np.sin(2 * np.pi * 3140 * t)
    )
    striker = 0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)
    env_b = np.minimum(1.0, t / 0.02) * np.exp(-t * 2.3)
    return ring * striker * env_b


def sfx_whatsapp_ping(dur=0.45):
    t = np.arange(int(dur * SR)) / SR
    p1 = np.sin(2 * np.pi * 987.77 * t) * np.exp(-t * 14.0)
    t2 = np.maximum(0.0, t - 0.085)
    p2 = np.where(t >= 0.085, np.sin(2 * np.pi * 1318.51 * t2) * np.exp(-t2 * 9.5), 0.0)
    return (p1 + 1.1 * p2) * 0.8


def sfx_error_buzz(dur=0.42):
    t = np.arange(int(dur * SR)) / SR
    sq = np.sign(np.sin(2 * np.pi * 165 * t)) * 0.45 + np.sin(2 * np.pi * 330 * t) * 0.35
    g1 = np.exp(-((t - 0.07) ** 2) / 0.0022)
    g2 = np.exp(-((t - 0.22) ** 2) / 0.0032)
    return sq * (g1 + 1.15 * g2)


def sfx_echo_footstep(dur=0.36, f0=135):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(29)
    tap = rng.normal(0, 0.45, len(t)) * np.exp(-t * 48.0) + np.sin(2 * np.pi * f0 * t) * np.exp(-t * 22.0)
    # Tin-shed reverb slapback at 85ms & 175ms
    out = tap.copy()
    d1, d2 = int(0.085 * SR), int(0.175 * SR)
    out[d1:] += tap[:-d1] * 0.42
    out[d2:] += tap[:-d2] * 0.22
    return out * 0.85


def sfx_door_creak(dur=0.65):
    t = np.arange(int(dur * SR)) / SR
    freq = 280 + 160 * np.sin(2 * np.pi * 2.2 * t) - 70 * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    pulses = np.maximum(0.0, np.sin(2 * np.pi * 28 * t)) ** 0.7
    creak = (0.65 * np.sin(phase) + 0.35 * np.sin(2.4 * phase)) * pulses
    env_c = np.sin(np.pi * (t / dur)) ** 0.9
    return creak * env_c * 0.8


def sfx_toto_hum(dur=2.8):
    t = np.arange(int(dur * SR)) / SR
    hum = 0.55 * np.sin(2 * np.pi * 138 * t) + 0.32 * np.sin(2 * np.pi * 276 * t) + 0.14 * np.sin(2 * np.pi * 414 * t)
    env_t = np.minimum(1.0, t / 0.22) * np.minimum(1.0, (dur - t) / 0.35)
    return hum * env_t


def sfx_stapler_tick(dur=0.09):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(99)
    click = rng.normal(0, 0.55, len(t)) * np.exp(-t * 85.0)
    ring = (np.sin(2 * np.pi * 1450 * t) + 0.5 * np.sin(2 * np.pi * 2380 * t)) * np.exp(-t * 42.0)
    return (click + ring * 0.75) * 0.85


def sfx_plastic_crinkle(dur=1.25):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(71)
    n = rng.normal(0, 1, len(t))
    # High-pass noise bursts mimicking clear polythene wrap crinkle
    hp = np.diff(n, prepend=n[0])
    hp = np.diff(hp, prepend=hp[0])
    burst = np.zeros_like(t)
    for bt in [0.12, 0.34, 0.55, 0.78, 0.98]:
        burst += np.exp(-((t - bt) ** 2) / 0.0028)
    env_p = np.minimum(1.0, t / 0.08) * np.minimum(1.0, (dur - t) / 0.12)
    return hp * (0.25 + 0.75 * burst) * env_p * 0.45


def sfx_cash_chime(dur=0.72):
    t = np.arange(int(dur * SR)) / SR
    c1 = np.sin(2 * np.pi * 1318.51 * t) * np.exp(-t * 9.0)
    t2 = np.maximum(0.0, t - 0.09)
    c2 = np.where(t >= 0.09, np.sin(2 * np.pi * 1760.0 * t2) * np.exp(-t2 * 7.5), 0.0)
    t3 = np.maximum(0.0, t - 0.18)
    c3 = np.where(t >= 0.18, np.sin(2 * np.pi * 2637.0 * t3) * np.exp(-t3 * 5.2), 0.0)
    return (c1 + 0.9 * c2 + 1.15 * c3) * 0.65


def sfx_breeze_flutter(dur=3.4):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(55)
    n = rng.normal(0, 1, len(t))
    a = np.exp(-2.0 * np.pi * 340 / SR)
    breeze = np.zeros_like(n)
    cur = 0.0
    for i in range(len(n)):
        cur = (1 - a) * n[i] + a * cur
        breeze[i] = cur
    flutter = 0.35 * np.sin(2 * np.pi * 14 * t) * (np.sin(2 * np.pi * 1.4 * t) ** 2)
    env_w = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 0.5)
    return (breeze * 0.9 + flutter * 0.25) * env_w


def sfx_ui_pop(dur=0.12, f0=560, f1=1180):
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

# Scene 1 (00:00.00 - 00:07.65): Hook bass thud + school bell chime + whip whoosh
place(buf, sfx_bass_hit(), 0.04, gain=g_sfx * 1.35)
place(buf, sfx_school_bell(1.1), 0.35, gain=g_sfx * 0.85, pan=0.25)
place(buf, sfx_whoosh(), 4.25, gain=g_sfx * 0.9)

# Scene 2 (00:07.65 - 00:31.10): Cut whoosh, Day 8 pop, 9:00 AM WhatsApp ping + defect buzz, 9:45 AM echo footsteps, cabin door creak
place(buf, sfx_whoosh(), 7.65, gain=g_sfx * 0.95)
place(buf, sfx_ui_pop(), 7.85, gain=g_sfx * 0.95)
place(buf, sfx_whatsapp_ping(), 9.26, gain=g_sfx * 1.15, pan=0.2)
place(buf, sfx_error_buzz(), 13.85, gain=g_sfx * 1.15)
place(buf, sfx_whoosh(), 17.07, gain=g_sfx * 0.85)
for idx_f, ft in enumerate([21.40, 22.05, 22.65, 23.25]):
    place(buf, sfx_echo_footstep(0.36, 132 + idx_f * 5), ft, gain=g_sfx * 0.95, pan=-0.15 + idx_f * 0.1)
place(buf, sfx_door_creak(), 26.86, gain=g_sfx * 1.10, pan=-0.2)

# Scene 3 (00:31.10 - 00:47.30): Cut whoosh, Toto motor hum, screwdriver/stapler ticks, clear plastic wrap crinkle
place(buf, sfx_whoosh(), 31.10, gain=g_sfx * 0.95)
place(buf, sfx_toto_hum(2.85), 31.26, gain=g_sfx * 0.85, pan=0.1)
for i, tk in enumerate([39.20, 39.85, 40.50, 41.15, 42.60]):
    place(buf, sfx_stapler_tick(), tk, gain=g_sfx * 0.95, pan=-0.15 + (i % 2) * 0.3)
place(buf, sfx_plastic_crinkle(1.3), 44.47, gain=g_sfx * 1.10, pan=0.15)

# Scene 4 (00:47.30 - 00:55.30): Cut whoosh + crisp Rs 270 cash register chime
place(buf, sfx_whoosh(), 47.30, gain=g_sfx * 0.9)
place(buf, sfx_cash_chime(), 47.46, gain=g_sfx * 1.20, pan=0.15)

# Scene 5 (00:55.30 - 01:09.30): Cut whoosh + maidan sunset breeze & kite flutter + calendar pop
place(buf, sfx_whoosh(), 55.30, gain=g_sfx * 0.9)
place(buf, sfx_breeze_flutter(3.6), 55.43, gain=g_sfx * 0.90)
place(buf, sfx_ui_pop(0.14, 540, 1080), 63.80, gain=g_sfx * 1.0)

# Scene 6 (01:09.30 - 01:16.625): Cut whoosh + UI button pop + Day 9 chime
place(buf, sfx_whoosh(), 69.30, gain=g_sfx * 0.9)
place(buf, sfx_ui_pop(0.14, 620, 1260), 69.42, gain=g_sfx * 1.15)
place(buf, sfx_cash_chime(0.55), 74.20, gain=g_sfx * 0.85)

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
subprocess.run(["cp", "-f", OUT_AUDIO, OUT_DAY8_AUDIO], check=True)
for tmp in (VO_48K, OUT_RAW):
    if os.path.exists(tmp):
        os.remove(tmp)

# ---------------- Exact 6-Scene Segments (76.625s = 1839 frames @ 24fps) ----------------
SEGMENTS = [
    {"id": "scene_01", "label": "Mystery Hook 19yo & School",          "start": 0.00,  "end": 7.65},
    {"id": "scene_02", "label": "Day 8, 9AM Defect & 945AM Workshop",  "start": 7.65,  "end": 31.10},
    {"id": "scene_03", "label": "Toto Frame Run & Screw Jugaad",       "start": 31.10, "end": 47.30},
    {"id": "scene_04", "label": "Rs 270 Cash Win",                     "start": 47.30, "end": 55.30},
    {"id": "scene_05", "label": "Evening Kite Ground & 26 Dec School", "start": 55.30, "end": 69.30},
    {"id": "scene_06", "label": "Debate CTA & Day 9 Cliffhanger",      "start": 69.30, "end": round(DUR, 3)},
]
for s in SEGMENTS:
    s["duration"] = round(s["end"] - s["start"], 3)
    s["rel_file"] = "audio/master_audio.wav"

# Crisp 2-4 word borderless Hinglish caption chunks synced to Day 8 speech
RAW_CHUNKS = [
    ("scene_01", 0.00,  2.40, "19 saal ki umr mein",         ["19", "saal"]),
    ("scene_01", 2.40,  5.30, "Sofa chhodkar school admission!", ["school", "admission!"]),
    ("scene_01", 5.30,  7.65, "Par aakhir aisa kya hua",     ["kya", "hua"]),

    ("scene_02", 7.65,  8.25, "ye faisla lena pada?",        ["faisla"]),
    ("scene_02", 8.25,  9.70, "DAY 8 OF 30",                 ["DAY", "8"]),
    ("scene_02", 9.70,  12.60, "9 AM WhatsApp group khola",  ["9", "AM", "WhatsApp"]),
    ("scene_02", 12.60, 15.20, "Toote sofe ka video",       ["Toote", "sofe", "video"]),
    ("scene_02", 15.20, 17.55, "Aur bhi badi kharabi thi!",  ["badi", "kharabi"]),
    ("scene_02", 17.55, 20.40, "Seth ki daant ke darr se",   ["Seth", "daant"]),
    ("scene_02", 20.40, 22.85, "9:45 AM kaarkhaane pahuncha", ["9:45", "AM"]),
    ("scene_02", 22.85, 25.00, "Andar poora sannata tha!",   ["poora", "sannata"]),
    ("scene_02", 25.00, 27.45, "Koi nahi aaya hai kya?",     ["Koi", "nahi", "aaya?"]),
    ("scene_02", 27.45, 31.10, "Toto nikal, frame laate!",   ["Toto", "frame"]),

    ("scene_03", 31.10, 35.40, "Toto se naya frame laya",    ["Toto", "frame"]),
    ("scene_03", 35.40, 39.40, "Pack kar, seat mat screw!",  ["mat", "screw!"]),
    ("scene_03", 39.40, 41.70, "Raat ko hi screw lagaya!",  ["screw", "lagaya!"]),
    ("scene_03", 41.70, 44.60, "Haan bina screw pack karta", ["bina", "screw"]),
    ("scene_03", 44.60, 47.30, "Naya 2-seater pack kiya!",   ["2-seater", "pack"]),

    ("scene_04", 47.30, 51.15, "Haath mein ₹270 rakhe!",     ["₹270"]),
    ("scene_04", 51.15, 52.70, "Shared sofe ka hissa!",     ["Shared", "hissa!"]),
    ("scene_04", 52.70, 55.30, "Khaate se behtar jeb mein!", ["jeb", "mein!"]),

    ("scene_05", 55.30, 58.35, "Maidan mein patang udate",   ["patang", "udate"]),
    ("scene_05", 58.35, 60.15, "Dost: Kya kar raha hai?",    ["Kya", "kar", "raha?"]),
    ("scene_05", 60.15, 63.65, "Sirf kaarkhaane seemit nahi", ["seemit", "nahi"]),
    ("scene_05", 63.65, 69.30, "26 Dec bhai sang school!",   ["26", "Dec", "school!"]),

    ("scene_06", 69.30, 73.55, "19 mein admission milega?",  ["admission", "milega?"]),
    ("scene_06", 73.55, round(DUR, 3), "Haan/Na likho • Day 9 Follow!", ["Haan/Na", "Day", "9"]),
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
    "// Auto-generated from public/audio/master_voice.wav for Day 8\n"
    "export type CaptionToken = { text: string; highlight: boolean; start: number; end: number };\n"
    "export type CaptionChunk = { scene: string; start: number; end: number; text: string; tokens: CaptionToken[] };\n"
    "export type VoSegment = { id: string; label: string; start: number; end: number; duration: number; rel_file: string };\n"
    f"export const VO_DATA: {{ duration: number; segments: VoSegment[]; captionChunks: CaptionChunk[] }} = {json.dumps({'duration': round(DUR, 3), 'segments': SEGMENTS, 'captionChunks': caption_chunks}, ensure_ascii=False, indent=2)};\n"
)
with open(VODATA_OUT, "w", encoding="utf-8") as f:
    f.write(vo_ts)

print(f"DONE Day8 Audio! Duration={DUR:.3f}s ({TOTAL_FRAMES} frames @ {FPS}fps), Captions={len(caption_chunks)}, Env={len(env)}")
