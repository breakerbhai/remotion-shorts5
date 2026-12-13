#!/usr/bin/env python3
"""
Phase 1: Process attached original voiceover (public/audio/master_voice.wav, 57.626s = 1383 frames @ 24fps),
mix subtle -24dB cinematic SFX into public/audio/master_audio.wav (and public/day6/master_audio.wav),
and generate frame-accurate manifest.json, subtitles.srt, voData.ts, and vo_env.json (24fps RMS amplitude).
"""
import json
import math
import os
import subprocess
import wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VO_44K = os.path.join(ROOT, "public", "audio", "master_voice.wav")
OUT_RAW = os.path.join(ROOT, "public", "audio", "master_raw.wav")
OUT_AUDIO = os.path.join(ROOT, "public", "audio", "master_audio.wav")
OUT_DAY6_AUDIO = os.path.join(ROOT, "public", "day6", "master_audio.wav")
MANIFEST_OUT = os.path.join(ROOT, "src", "videos", "day6", "manifest.json")
SRT_OUT = os.path.join(ROOT, "public", "audio", "subtitles.srt")
VODATA_OUT = os.path.join(ROOT, "src", "videos", "day6", "voData.ts")
VOENV_OUT = os.path.join(ROOT, "src", "videos", "day6", "vo_env.json")

FPS = 24
SR = 48000

# Resample master_voice.wav to 48kHz mono temp for clean mixing
VO_48K = os.path.join(ROOT, "public", "audio", "master_voice_48k.wav")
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

# Compute 24fps RMS speech envelope for lip-sync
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

# ---------------- Subtle SFX Synthesizers (mixed at -24dB relative) ----------------
def sfx_whoosh(dur=0.25, f0=220, f1=920):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(7)
    n = rng.normal(0, 1, len(t))
    # Band-limited noise sweep
    a = np.exp(-2.0 * np.pi * 650 / SR)
    y = np.zeros_like(n)
    cur = 0.0
    for i in range(len(n)):
        cur = (1 - a) * n[i] + a * cur
        y[i] = cur
    tone = np.sin(2 * np.pi * (f0 + (f1 - f0) * (t / dur)) * t) * 0.25
    env_w = np.sin(np.pi * (t / dur)) ** 1.6
    return (y * 0.6 + tone) * env_w

def sfx_thud(dur=0.35, f0=110, f1=42):
    t = np.arange(int(dur * SR)) / SR
    freq = f0 * ((f1 / f0) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 9.0)

def sfx_tick(dur=0.06, f=1600):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 65.0)

def sfx_toto_hum(dur=2.6):
    t = np.arange(int(dur * SR)) / SR
    hum = 0.55 * np.sin(2 * np.pi * 135 * t) + 0.30 * np.sin(2 * np.pi * 270 * t)
    env_t = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.25)
    return hum * env_t

def sfx_bass_hit(dur=0.65):
    t = np.arange(int(dur * SR)) / SR
    freq = 95 * ((34 / 95) ** (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) + 0.35 * np.sin(2 * phase)) * np.exp(-t * 4.5)

def sfx_ui_pop(dur=0.10, f0=520, f1=980):
    t = np.arange(int(dur * SR)) / SR
    freq = f0 + (f1 - f0) * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28.0)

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
# Place voice centered at full broadcast level
buf[0] += vo
buf[1] += vo

# Mix subtle SFX at -24dB (~0.063)
g_sfx = dbg(-24.0)
# Scene 1: Scale low thud + transition whoosh
place(buf, sfx_thud(), 0.25, gain=g_sfx * 1.1)
place(buf, sfx_whoosh(), 5.85, gain=g_sfx * 0.9)
# Scene 2: Workshop stapler/wood ticks
for tk in [6.4, 7.2, 8.0, 8.8, 9.6]:
    place(buf, sfx_tick(), tk, gain=g_sfx * 0.85, pan=-0.2)
# Scene 3: Seat stamp thud + Toto motor hum + transition whoosh
place(buf, sfx_whoosh(), 14.3, gain=g_sfx * 0.85)
place(buf, sfx_thud(0.25, 130, 50), 15.2, gain=g_sfx * 1.1)
place(buf, sfx_toto_hum(2.7), 17.0, gain=g_sfx * 0.75)
# Scene 4: Transition whoosh + Jangipur twist dramatic bass hit
place(buf, sfx_whoosh(), 22.8, gain=g_sfx * 0.85)
place(buf, sfx_bass_hit(), 30.9, gain=g_sfx * 1.35)
# Scene 5: UI pop
place(buf, sfx_ui_pop(), 34.4, gain=g_sfx * 1.0)
# Scene 6: Hard cut whoosh + EMI thud
place(buf, sfx_whoosh(0.18), 39.4, gain=g_sfx * 0.8)
place(buf, sfx_thud(), 46.5, gain=g_sfx * 1.0)
# Scene 7: Outro Follow UI pop
place(buf, sfx_ui_pop(0.12, 600, 1180), 53.0, gain=g_sfx * 1.05)

# Write stereo WAV
st = np.clip(buf, -0.99, 0.99)
inter = np.empty((N, 2), dtype=np.int16)
inter[:, 0] = (st[0] * 32767.0).astype(np.int16)
inter[:, 1] = (st[1] * 32767.0).astype(np.int16)
with wave.open(OUT_RAW, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(inter.tobytes())

# Final gentle limiter/loudnorm on master_audio.wav
subprocess.run([
    "ffmpeg", "-y", "-v", "error", "-i", OUT_RAW,
    "-af", "alimiter=limit=0.95:attack=5:release=50",
    "-ar", str(SR), "-ac", "2", OUT_AUDIO
], check=True)
subprocess.run(["cp", "-f", OUT_AUDIO, OUT_DAY6_AUDIO], check=True)
if os.path.exists(VO_48K):
    os.remove(VO_48K)
if os.path.exists(OUT_RAW):
    os.remove(OUT_RAW)

# ---------------- Accurate Scene & Caption Mapping for 57.626s Original VO ----------------
SEGMENTS = [
    {"id": "scene_01", "label": "Hook",               "start": 0.00,  "end": 5.85},
    {"id": "scene_02", "label": "Morning Sofa",       "start": 5.85,  "end": 14.35},
    {"id": "scene_03", "label": "Toto & Paratha",     "start": 14.35, "end": 22.85},
    {"id": "scene_04", "label": "Jangipur Twist",     "start": 22.85, "end": 34.30},
    {"id": "scene_05", "label": "Mid-Video CTA",      "start": 34.30, "end": 39.35},
    {"id": "scene_06", "label": "6 PM Finish & EMI",  "start": 39.35, "end": 49.00},
    {"id": "scene_07", "label": "Outro CTA",          "start": 49.00, "end": round(DUR, 3)},
]
for s in SEGMENTS:
    s["duration"] = round(s["end"] - s["start"], 3)
    s["rel_file"] = "audio/master_audio.wav"

# 2-4 word clean Devanagari caption chunks synced to the 57.626s original recording
RAW_CHUNKS = [
    ("scene_01", 0.00, 1.95, "ईएमआई बारह हज़ार की", ["बारह", "हज़ार"]),
    ("scene_01", 2.15, 3.60, "जेब में सिर्फ छह हज़ार", ["सिर्फ", "छह", "हज़ार"]),
    ("scene_01", 3.60, 5.85, "दोस्त भी काम छोड़कर गया", ["काम", "छोड़कर"]),

    ("scene_02", 5.85, 7.60, "डे सिक्स ऑफ थर्टी", ["डे", "सिक्स"]),
    ("scene_02", 7.60, 9.80, "सुबह नौ बजे कारखाने पहुँचा", ["नौ", "बजे"]),
    ("scene_02", 9.80, 12.10, "साढ़े दस तक सोफा पूरा", ["सोफा", "पूरा"]),
    ("scene_02", 12.10, 14.35, "सेठ बोले इतनी देर क्यों", ["सेठ", "बोले"]),

    ("scene_03", 14.35, 16.80, "नया सोफा सीट रेडी नहीं", ["सीट", "रेडी", "नहीं"]),
    ("scene_03", 16.80, 19.85, "टोटो से दूसरी फैक्ट्री गया", ["टोटो", "फैक्ट्री"]),
    ("scene_03", 19.85, 22.85, "ग्यारह बजे दो पराठे खाए", ["ग्यारह", "बजे", "पराठे"]),

    ("scene_04", 22.85, 25.00, "दोस्त मशीन पैक करके बोला", ["मशीन", "पैक"]),
    ("scene_04", 25.00, 27.10, "मैं जंगीपुर जा रहा हूँ", ["जंगीपुर"]),
    ("scene_04", 27.10, 29.45, "मज़ाक में कहा मुझे भी ले चल", ["मुझे", "भी", "ले", "चल"]),
    ("scene_04", 29.45, 34.30, "दूसरों को तोड़कर ले जा रहा", ["तोड़कर", "ले", "जा"]),

    ("scene_05", 34.30, 36.50, "कमेंट में बताओ", ["कमेंट", "में"]),
    ("scene_05", 36.50, 39.35, "यहीं रुकते या निकल जाते", ["रुकते", "निकल", "जाते"]),

    ("scene_06", 39.35, 41.90, "शाम छह बजे नया सोफा बना", ["शाम", "छह", "बजे"]),
    ("scene_06", 41.90, 44.30, "कितना पैसा मिलेगा नहीं पता", ["पैसा", "मिलेगा"]),
    ("scene_06", 44.30, 46.50, "डिज़ाइन पहली बार बनाया है", ["पहली", "बार"]),
    ("scene_06", 46.50, 49.00, "ईएमआई में छह हज़ार बाकी", ["छह", "हज़ार", "बाकी"]),

    ("scene_07", 49.00, 52.55, "कल डे सेवन में देखते हैं", ["डे", "सेवन"]),
    ("scene_07", 52.55, round(DUR, 3), "अगले पार्ट के लिए फॉलो कर लो", ["फॉलो", "कर", "लो"]),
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
        clean_w = w.strip("।,!?.")
        tokens.append({"text": w, "highlight": clean_w in hi_words, "start": t0, "end": t1})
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
    "// Auto-generated from public/audio/master_voice.wav\n"
    "export type CaptionToken = { text: string; highlight: boolean; start: number; end: number };\n"
    "export type CaptionChunk = { scene: string; start: number; end: number; text: string; tokens: CaptionToken[] };\n"
    "export type VoSegment = { id: string; label: string; start: number; end: number; duration: number; rel_file: string };\n"
    f"export const VO_DATA: {{ duration: number; segments: VoSegment[]; captionChunks: CaptionChunk[] }} = {json.dumps({'duration': round(DUR, 3), 'segments': SEGMENTS, 'captionChunks': caption_chunks}, ensure_ascii=False, indent=2)};\n"
)
with open(VODATA_OUT, "w", encoding="utf-8") as f:
    f.write(vo_ts)

print(f"DONE! Duration={DUR:.3f}s ({TOTAL_FRAMES} frames @ {FPS}fps), Captions={len(caption_chunks)}, Env={len(env)}")
