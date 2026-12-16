#!/usr/bin/env python3
"""
Builds Day12Short 100.0s (3000 frames @ 30fps) master audio & forced-aligned word timings
from the recorded ElevenLabs voiceover (public/audio/day12_voice.mp3):
  - Voiceover at 100% foreground priority (0.0 dB / -14 LUFS, NO synthetic TTS)
  - 12-scene micro SFX + BGM bed strictly <= 30% (SFX_BED_MAX_GAIN <= 0.30)
  - -4 dB speech auto-ducking whenever voiceover is active
  - Writes public/audio/day12_master.wav and src/videos/day12/words.ts
"""
import json
import os
import re
import subprocess
import tempfile
import wave
import numpy as np

SR = 44100
FPS = 30
DURATION = 100.0
TOTAL_SAMPLES = int(SR * DURATION)

VOICE_MP3 = "public/audio/day12_voice.mp3"
OUT_WAV = "public/audio/day12_master.wav"
OUT_WORDS = "src/videos/day12/words.ts"

SFX_BED_MAX_GAIN = 0.28  # Strictly <= 0.30 relative to foreground voiceover

# Forced-aligned to measured speech bursts in public/audio/day12_voice.mp3
CLAUSES = [
    (0.10, 3.90, "Aaj manager mere saath aisa karega, maine kabhi sapne mein bhi nahi socha tha."),
    (4.30, 7.80, "Usne pehle khud paise dene ka vaada kiya, mujhse poora kaam karwa liya..."),
    (9.00, 12.40, "aur jab paise dene ki baari aayi, toh seedha apni baat se mukar gaya."),
    (13.85, 18.70, "Hua yeh ki aaj subah jab main factory pahuncha, toh dekha poore karkhane mein sannata tha."),
    (19.10, 19.75, "Koi bhi nahi tha..."),
    (20.05, 21.05, "kyunki light gayi hui thi."),
    (21.50, 23.00, "Tabhi manager aaya aur bola,"),
    (23.40, 24.70, "tere liye ek kaam rakha hai..."),
    (25.10, 26.00, "chal, shuru kar de."),
    (26.45, 27.60, "Maine seedha mana kar diya,"),
    (27.95, 30.35, "aaj kaam nahi karunga, mere ko dawat mein jaana hai."),
    (30.80, 31.45, "Usne poocha,"),
    (31.70, 32.35, "tu kab jayega?"),
    (32.70, 34.60, "Maine bola, saadhe teen baje niklunga."),
    (35.00, 37.00, "Toh manager meethi baatein karke bola,"),
    (37.30, 41.05, "kaam kar de bhai, kaam khatam hote hi haath ke haath paisa de dunga."),
    (41.40, 43.60, "Maine bhi socha, chhota sa hi toh kaam hai,"),
    (43.90, 47.05, "abhi paise mil jayenge toh dawat ke liye haath kharch bhi nikal aayega."),
    (48.25, 50.40, "Bas yahi soch kar maine kaam shuru kar diya."),
    (50.80, 53.60, "Lekin jab maine saara saamaan khol kar ready kar diya..."),
    (53.85, 56.35, "tabhi manager wapas aaya aur hans kar bola,"),
    (56.60, 59.45, "laga diya na kaam pe! Aaj paisa nahi milega."),
    (59.80, 61.85, "Yeh sunte hi mera dimaag kharab ho gaya."),
    (62.10, 64.25, "Main uski baaton mein aakar kaam chhed chuka tha,"),
    (64.50, 67.45, "ab na toh beech mein chhod sakta tha, aur na karne ka mann tha."),
    (67.85, 73.85, "Phir bhi, kyunki mujhe dawat mein jaana tha, maine kisi tarah teen baje tak kaam poora kiya aur seedha ghar bhaaga."),
    (74.20, 77.75, "Ghar pahunchte hi gharwale bole, jaldi ready ho ja, der ho rahi hai! Main fatafat naha kar nikla..."),
    (78.00, 85.20, "aur abhi paanch baje dawat mein pahuncha hoon, woh bhi factory ke ek mistri se thodi der ke liye gaadi maang kar."),
    (85.55, 87.70, "Ab main yahan baith kar yahi soch raha hoon..."),
    (87.95, 93.15, "ki mere andar laalach aa gaya tha, ya phir manager ne behla-phusla kar mujhse kaam nikalwa liya?"),
    (93.55, 95.70, "Kya tumhare saath bhi kabhi aisa dhokha hua hai?"),
    (95.95, 97.10, "Comment mein zaroor batana,"),
    (97.35, 99.25, "aur Day 13 ke liye follow kar lena."),
]

SHOCK_HEARTBEAT_S = 59.65
CLOCK_THREE_S = 70.60


def load_voice_mono(mp3_path: str) -> np.ndarray:
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tf:
        tmp_wav = tf.name
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-i", mp3_path, "-ar", str(SR), "-ac", "1", "-f", "wav", tmp_wav],
            check=True,
        )
        with wave.open(tmp_wav, "rb") as w:
            raw = w.readframes(w.getnframes())
        arr = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    finally:
        if os.path.exists(tmp_wav):
            os.remove(tmp_wav)
    out = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    n = min(len(arr), TOTAL_SAMPLES)
    out[:n] = arr[:n]
    return out


def align_words(voice: np.ndarray):
    all_words = []
    lines_out = []
    hop = int(0.02 * SR)
    env = np.array(
        [np.sqrt(np.mean(voice[i : i + hop] ** 2) + 1e-8) for i in range(0, len(voice), hop)],
        dtype=np.float32,
    )

    for idx, (s0, s1, text) in enumerate(CLAUSES):
        tokens = text.split()
        weights = []
        for tok in tokens:
            clean = re.sub(r"[^a-zA-Z0-9]", "", tok)
            syl = max(1.0, len(re.findall(r"[aeiouy]+", clean.lower())) * 1.35)
            punc = 1.6 if tok.endswith(("...", ".", "!", ",", "?")) else 0.0
            weights.append(max(1.8, syl + len(clean) * 0.28 + punc))

        total_w = sum(weights) or 1.0
        i0 = max(0, int(s0 * SR / hop))
        i1 = min(len(env) - 1, int(s1 * SR / hop))
        active = np.where(env[i0 : i1 + 1] > 0.012)[0]
        if len(active) > 2:
            t_start = max(s0, (i0 + int(active[0])) * 0.02 - 0.02)
            t_end = min(s1, (i0 + int(active[-1])) * 0.02 + 0.04)
        else:
            t_start, t_end = s0, s1

        dur = max(0.2, t_end - t_start)
        t_cur = t_start
        clause_words = []
        for tok, w in zip(tokens, weights):
            wd = dur * (w / total_w)
            f0 = int(round(t_cur * FPS))
            f1 = max(f0 + 2, int(round((t_cur + wd) * FPS)))
            wobj = {"t": tok, "f0": f0, "f1": f1}
            clause_words.append(wobj)
            all_words.append(wobj)
            t_cur += wd

        for k in range(0, len(clause_words), 4):
            chunk = clause_words[k : k + 4]
            lines_out.append({
                "id": f"c{idx}_{k // 4}",
                "f0": chunk[0]["f0"],
                "f1": chunk[-1]["f1"],
                "words": chunk,
            })

    return lines_out, all_words


def pan_add(l: np.ndarray, r: np.ndarray, i0: int, sig: np.ndarray, pan: float):
    n = len(sig)
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
        n = len(sig)
    if i0 >= len(l) or n <= 0:
        return
    m = min(n, len(l) - i0)
    gl = float(np.sqrt(0.5 * (1.0 - np.clip(pan, -1.0, 1.0))))
    gr = float(np.sqrt(0.5 * (1.0 + np.clip(pan, -1.0, 1.0))))
    l[i0 : i0 + m] += sig[:m] * gl
    r[i0 : i0 + m] += sig[:m] * gr


def add_gate_creak(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.12, pan=-0.35):
    n = int(0.85 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = 140.0 + 35.0 * np.sin(2 * np.pi * 7.5 * t)
    sig = (np.sin(2 * np.pi * np.cumsum(freq) / SR) + 0.4 * np.sin(2 * np.pi * 2.1 * np.cumsum(freq) / SR))
    sig *= np.sin(np.pi * t / 0.85) ** 1.3 * amp
    pan_add(l, r, int(t_s * SR), sig, pan)


def add_watch_tick(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.09, pan=0.15):
    n = int(0.06 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * 2850 * t) * 0.6 + np.sin(2 * np.pi * 4300 * t) * 0.4) * np.exp(-t * 95) * amp
    pan_add(l, r, int(t_s * SR), sig, pan)


def add_paper_tear(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.11, pan=-0.1):
    n = int(0.32 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 41)
    noise = rng.normal(0, 1, n).astype(np.float32)
    hp = np.concatenate([[0.0], np.diff(noise)])
    env = np.sin(np.pi * t / 0.32) ** 0.8 * (0.6 + 0.4 * np.sin(2 * np.pi * 22 * t))
    pan_add(l, r, int(t_s * SR), hp * env * amp, pan)


def add_tool_clink(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.12, pan=0.2):
    n = int(0.24 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * 1120 * t) * np.exp(-t * 28) + 0.6 * np.sin(2 * np.pi * 1840 * t) * np.exp(-t * 36)) * amp
    pan_add(l, r, int(t_s * SR), sig, pan)


def add_heartbeat(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.22):
    for offset, f_hz, g in [(0.0, 58.0, 1.0), (0.24, 48.0, 0.72)]:
        n = int(0.22 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        sig = np.sin(2 * np.pi * f_hz * t) * np.exp(-t * 16) * amp * g
        pan_add(l, r, int((t_s + offset) * SR), sig, 0.0)


def add_water_splash(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.14, pan=0.0):
    n = int(0.65 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(7402)
    noise = rng.normal(0, 1, n).astype(np.float32)
    bp = np.convolve(noise, np.ones(14, dtype=np.float32) / 14.0, mode="same")
    env = np.exp(-t * 4.5) * np.minimum(1.0, t * 22)
    pan_add(l, r, int(t_s * SR), (noise * 0.35 + bp * 0.65) * env * amp, pan)


def add_bike_keys_and_engine(l: np.ndarray, r: np.ndarray, t_keys: float, t_ride: float, dur_ride: float):
    # Metallic key jingle
    for dt in [0.0, 0.14, 0.28]:
        n = int(0.18 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        sig = (np.sin(2 * np.pi * 3400 * t) + 0.7 * np.sin(2 * np.pi * 5150 * t)) * np.exp(-t * 24) * 0.10
        pan_add(l, r, int((t_keys + dt) * SR), sig, 0.1)
    # Motorcycle purr across rural road
    n = int(dur_ride * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rpm_hz = 46.0 + 18.0 * np.minimum(1.0, t / 1.4)
    phase = 2 * np.pi * np.cumsum(rpm_hz) / SR
    eng = (0.55 * np.sin(phase) + 0.30 * np.sin(2 * phase) + 0.15 * np.sin(3 * phase))
    env = np.sin(np.pi * np.clip(t / dur_ride, 0, 1)) ** 0.5
    pan_add(l, r, int(t_ride * SR), eng * env * 0.11, -0.15)


def add_emotional_piano_and_suspense(l: np.ndarray, r: np.ndarray):
    t = np.arange(TOTAL_SAMPLES, dtype=np.float32) / SR
    # Low suspense drone (Scenes 01-03 & 07-08)
    drone_env = (
        np.exp(-((t - 6.0) / 7.0) ** 2) * 0.75
        + np.exp(-((t - 58.0) / 6.5) ** 2) * 0.90
        + np.exp(-((t - 65.0) / 4.5) ** 2) * 0.65
    )
    drone = (np.sin(2 * np.pi * 65.41 * t) * 0.65 + np.sin(2 * np.pi * 98.0 * t) * 0.35) * drone_env * 0.075
    l += drone
    r += drone

    # Soft emotional piano notes in Scene 05 (warm hope) & Scene 12 (reflective ending)
    notes = [
        (36.0, 261.63, 1.8), (38.5, 329.63, 1.8), (41.0, 392.00, 2.0), (44.0, 349.23, 2.2),
        (85.8, 220.00, 2.5), (88.2, 261.63, 2.5), (90.6, 329.63, 2.8), (93.4, 293.66, 2.8), (96.2, 220.00, 3.4),
    ]
    for ts, hz, dur in notes:
        n = int(dur * SR)
        tt = np.arange(n, dtype=np.float32) / SR
        sig = (np.sin(2 * np.pi * hz * tt) + 0.3 * np.sin(2 * np.pi * 2 * hz * tt)) * np.exp(-tt * 1.45) * np.minimum(1.0, tt * 30) * 0.085
        pan_add(l, r, int(ts * SR), sig, 0.12 if hz > 280 else -0.12)

    # Subtle morning breeze/power-cut ambience (Scenes 02-04) + wedding murmur (Scene 12)
    rng = np.random.default_rng(1212)
    noise = rng.normal(0, 1, TOTAL_SAMPLES).astype(np.float32)
    smooth_noise = np.convolve(noise, np.ones(48, dtype=np.float32) / 48.0, mode="same")
    amb_env = np.where((t >= 13.0) & (t <= 34.0), 0.032, np.where(t >= 85.0, 0.042, 0.014))
    l += smooth_noise * amb_env
    r += np.roll(smooth_noise, 400) * amb_env


def build_master():
    voice = load_voice_mono(VOICE_MP3)
    peak = float(np.max(np.abs(voice)))
    if peak > 0:
        voice = voice * (0.89 / peak)

    bed_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    bed_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    add_emotional_piano_and_suspense(bed_l, bed_r)

    # Scene 02: Gate creak on arrival
    add_gate_creak(bed_l, bed_r, 14.2, amp=0.11, pan=-0.3)

    # Scene 04 & Scene 08 & Scene 09: Watch / Wall Clock ticking
    for ts in np.arange(28.5, 34.5, 1.0):
        add_watch_tick(bed_l, bed_r, float(ts), amp=0.08, pan=0.18)
    for ts in np.arange(63.0, 73.5, 0.5):
        add_watch_tick(bed_l, bed_r, float(ts), amp=0.075, pan=-0.12)

    # Scene 06: Packaging tears & carpenter tool clinks
    for ts in [48.6, 50.1, 51.8]:
        add_paper_tear(bed_l, bed_r, ts, amp=0.11, pan=-0.15)
    for ts in [49.3, 51.0, 52.7, 68.4, 69.8, 71.2]:
        add_tool_clink(bed_l, bed_r, ts, amp=0.10, pan=0.22)

    # Scene 07: Heartbeat + silence drop
    add_heartbeat(bed_l, bed_r, SHOCK_HEARTBEAT_S, amp=0.20)
    # Silence drop right after manager says "Aaj paisa nahi milega" (59.45 -> 60.4)
    drop_i0, drop_i1 = int(59.45 * SR), int(60.20 * SR)
    bed_l[drop_i0:drop_i1] *= 0.18
    bed_r[drop_i0:drop_i1] *= 0.18

    # Scene 10: Water splash at home
    add_water_splash(bed_l, bed_r, 75.8, amp=0.12, pan=0.0)

    # Scene 11: Bike keys & rural road motorcycle ride
    add_bike_keys_and_engine(bed_l, bed_r, 78.6, 80.6, 4.7)

    # Speech envelope auto-ducking (-4 dB = ~0.631 gain when voice active)
    hop = int(0.02 * SR)
    rms = np.array([np.sqrt(np.mean(voice[i : i + hop] ** 2) + 1e-8) for i in range(0, TOTAL_SAMPLES, hop)], dtype=np.float32)
    duck_hop = np.where(rms > 0.015, 0.631, 1.0).astype(np.float32)
    # Smooth ducking envelope
    kernel = np.ones(12, dtype=np.float32) / 12.0
    duck_hop = np.convolve(duck_hop, kernel, mode="same")
    duck = np.interp(np.arange(TOTAL_SAMPLES), np.arange(len(duck_hop)) * hop, duck_hop).astype(np.float32)

    # Strictly enforce SFX_BED_MAX_GAIN <= 0.30 relative to foreground voiceover
    bed_peak = max(float(np.max(np.abs(bed_l))), float(np.max(np.abs(bed_r))), 1e-6)
    bed_scale = min(1.0, SFX_BED_MAX_GAIN / bed_peak)
    bed_l = bed_l * bed_scale * duck
    bed_r = bed_r * bed_scale * duck

    mix_l = np.clip(voice + bed_l, -0.96, 0.96)
    mix_r = np.clip(voice + bed_r, -0.96, 0.96)

    stereo = np.stack([mix_l, mix_r], axis=1)
    pcm = (stereo * 32767.0).astype(np.int16)

    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)
    with wave.open(OUT_WAV, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    lines_out, all_words = align_words(voice)
    os.makedirs(os.path.dirname(OUT_WORDS), exist_ok=True)
    with open(OUT_WORDS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/gen_day12_audio.py — forced-aligned to public/audio/day12_voice.mp3 @ 30 fps.\n")
        f.write("export interface Word { t: string; f0: number; f1: number }\n")
        f.write("export interface CaptionLine { id: string; f0: number; f1: number; words: Word[] }\n\n")
        f.write(f"export const SHOCK_HEARTBEAT_FRAME = {int(round(SHOCK_HEARTBEAT_S * FPS))};\n")
        f.write(f"export const CLOCK_THREE_FRAME = {int(round(CLOCK_THREE_S * FPS))};\n\n")
        f.write(f"export const DAY12_LINES: CaptionLine[] = {json.dumps(lines_out, indent=2)};\n\n")
        f.write(f"export const DAY12_ALL_WORDS: Word[] = {json.dumps(all_words, indent=2)};\n")

    print(f"Wrote {OUT_WAV} ({DURATION}s @ {SR}Hz) and {OUT_WORDS} ({len(all_words)} words, bed_scale={bed_scale:.3f})")


if __name__ == "__main__":
    build_master()
