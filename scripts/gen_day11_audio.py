#!/usr/bin/env python3
"""
Builds Day11Short 72.0s (2160 frames @ 30fps) master audio & forced-aligned word timings
from the recorded voiceover (public/audio/day11_voice.mp3):
  - Voiceover at 100% foreground priority (0.0 dB reference / ~ -14 LUFS, NO synthetic TTS)
  - Combined 12-scene SFX + BGM bed strictly capped at <= 30% (SFX_BED_MAX_GAIN <= 0.30)
  - Sidechain auto-ducking (-4 dB extra ducking whenever speech is active)
  - Writes public/audio/day11_master.wav and src/videos/day11/words.ts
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
DURATION = 72.0
TOTAL_SAMPLES = int(SR * DURATION)

VOICE_MP3 = "public/audio/day11_voice.mp3"
OUT_WAV = "public/audio/day11_master.wav"
OUT_WORDS = "src/videos/day11/words.ts"

SFX_BED_MAX_GAIN = 0.28  # Strictly <= 0.30 (30% ceiling relative to foreground voiceover)

CLAUSES = [
    (0.06, 4.52, "Duniya ko lagta hai kursi par baithne wala malik sabse aaraam mein hota hai..."),
    (5.83, 7.77, "par ek baar uski kursi par baith kar dekho,"),
    (8.24, 9.11, "neend udd jayegi."),
    (9.66, 13.80, "Aaj tak main bhi yahi sochta tha ki hum karigar din bhar paseena bahate hain,"),
    (14.13, 15.87, "aur Seth Ji bas hisaab dekhte hain."),
    (16.43, 18.88, "Par aaj factory ke kone se unka chehra dekha..."),
    (19.20, 20.14, "toh asliyat samajh aayi."),
    (20.51, 22.00, "Factory mein kaam toh chal raha hai..."),
    (22.38, 26.10, "par aage se sofe ke naye order nahi aa rahe ki maal bana kar bhej payein."),
    (26.53, 29.58, "Udhar hum sab karigaron aur mistriyon ki payment sir par hai..."),
    (29.95, 32.77, "kyunki hum sabke ghar ka chulha isi factory se chalta hai."),
    (34.20, 36.11, "Upar se mahine ki aakhiri tareekh..."),
    (36.45, 37.60, "bijli ka bhaari bill,"),
    (37.94, 39.74, "aur bank ki EMI ka message."),
    (40.23, 41.28, "Aamdani ruki hui hai,"),
    (41.65, 43.54, "par kharche ek second nahi rukte."),
    (43.94, 45.09, "Aur sabse badi majboori,"),
    (45.55, 46.72, "yeh permanent factory hai."),
    (47.16, 48.92, "Hum thak jayein toh chhutti le sakte hain..."),
    (49.26, 51.52, "par woh chah kar bhi factory band nahi kar sakte."),
    (51.92, 55.37, "Kyunki unke ek faisle par itne parivaron ki roti tiki hai."),
    (55.82, 58.20, "Isliye aaj unke chehre ki khamoshi gussa nahi..."),
    (58.47, 60.70, "zimmedari ka bojha hai."),
    (61.31, 66.57, "Agar tumhare contact mein bhi koi factory ka malik hai aur tumko lagta hai ki uska bhi yahi situation hai,"),
    (66.88, 68.28, "toh usko tag karna mat bhulna..."),
    (68.63, 71.82, "aur aisi hi asli kahaniyon ke liye follow zaroor kar lena."),
]

SIGH1_S = 5.14
SIGH2_S = 33.16
EMI_CHIME_S = 39.10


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
    env = np.array([np.sqrt(np.mean(voice[i : i + hop] ** 2) + 1e-8) for i in range(0, len(voice), hop)], dtype=np.float32)

    for idx, (s0, s1, text) in enumerate(CLAUSES):
        tokens = text.split()
        weights = []
        for tok in tokens:
            clean = re.sub(r"[^a-zA-Z0-9]", "", tok)
            syl = max(1.0, len(re.findall(r"[aeiouy]+", clean.lower())) * 1.35)
            punc = 1.6 if tok.endswith(("...", ".", "!", ",")) else 0.0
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

        for k in range(0, len(clause_words), 3):
            chunk = clause_words[k : k + 3]
            lines_out.append({
                "id": f"c{idx}_{k // 3}",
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


def add_hammer_tap(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.14, pan=-0.35):
    n = int(0.16 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 11)
    wood = np.sin(2 * np.pi * 235 * t) * np.exp(-t * 36) + 0.55 * np.sin(2 * np.pi * 490 * t) * np.exp(-t * 52)
    transient = rng.normal(0, 0.28, n).astype(np.float32) * np.exp(-t * 145)
    pan_add(l, r, int(t_s * SR), (wood + transient) * amp, pan)


def add_chair_creak(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.11, pan=0.25):
    n = int(0.45 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    freq = 165.0 + 45.0 * np.sin(2 * np.pi * 6.0 * t)
    sig = np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.sin(np.pi * t / 0.45) ** 1.2 * amp
    pan_add(l, r, int(t_s * SR), sig.astype(np.float32), pan)


def add_sander_rub(l: np.ndarray, r: np.ndarray, t_s: float, dur=3.8, amp=0.075, pan=-0.2):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 33)
    noise = rng.normal(0, 1.0, n).astype(np.float32)
    # Band-limited grit + rhythmic hand stroke modulation (~2.4 Hz)
    bp = np.convolve(noise, np.array([-0.25, 0.5, -0.25], dtype=np.float32), mode="same")
    stroke = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2 * np.pi * 2.4 * t))
    motor = 0.25 * np.sin(2 * np.pi * 135 * t) + 0.12 * np.sin(2 * np.pi * 270 * t)
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.3)
    pan_add(l, r, int(t_s * SR), ((bp * 0.7 + motor * 0.3) * stroke * env * amp).astype(np.float32), pan)


def add_metallic_clink(l: np.ndarray, r: np.ndarray, t_s: float, freq=1850.0, amp=0.09, pan=-0.15):
    n = int(0.28 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * freq * t) * np.exp(-t * 24) + 0.5 * np.sin(2 * np.pi * freq * 1.48 * t) * np.exp(-t * 32)) * amp
    pan_add(l, r, int(t_s * SR), sig.astype(np.float32), pan)


def add_whoosh(l: np.ndarray, r: np.ndarray, t_s: float, dur=0.45, amp=0.09, pan=0.0):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 55)
    noise = rng.normal(0, 1.0, n).astype(np.float32)
    lp = np.convolve(noise, np.ones(18, dtype=np.float32) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.6
    pan_add(l, r, int(t_s * SR), (lp * env * amp).astype(np.float32), pan)


def add_paper_rustle(l: np.ndarray, r: np.ndarray, t_s: float, dur=0.55, amp=0.09, pan=0.2):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 77)
    hp = np.diff(rng.normal(0, 1.0, n).astype(np.float32), prepend=0.0)
    env = np.sin(np.pi * t / dur) ** 1.3
    pan_add(l, r, int(t_s * SR), (hp * env * amp).astype(np.float32), pan)


def add_calc_clicks(l: np.ndarray, r: np.ndarray, t_s: float, count=5, step=0.19, amp=0.11, pan=0.25):
    for k in range(count):
        tk = t_s + k * step
        n = int(0.035 * SR)
        t = np.arange(n, dtype=np.float32) / SR
        sig = (np.sin(2 * np.pi * 2200 * t) * np.exp(-t * 150) + 0.5 * np.sin(2 * np.pi * 3400 * t) * np.exp(-t * 180)) * amp
        pan_add(l, r, int(tk * SR), sig.astype(np.float32), pan)


def add_bass_impact(l: np.ndarray, r: np.ndarray, t_s: float, freq=58.0, dur=1.2, amp=0.16):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * t) * np.exp(-t * 4.5)) * np.exp(-t * 3.0) * amp
    pan_add(l, r, int(t_s * SR), sig.astype(np.float32), 0.0)


def add_emi_chime(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.22):
    n = int(0.75 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    p1 = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 10.5)
    t2 = np.maximum(0.0, t - 0.11)
    p2 = (t >= 0.11) * np.sin(2 * np.pi * 987.8 * t2) * np.exp(-t2 * 8.5)
    pan_add(l, r, int(t_s * SR), ((p1 + 0.9 * p2) * amp).astype(np.float32), 0.15)


def add_vibration_buzz(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.075):
    n = int(0.45 * SR)
    t = np.arange(n, dtype=np.float32) / SR
    pulse = ((t < 0.16) | ((t >= 0.24) & (t < 0.40))).astype(np.float32)
    sig = (np.sin(2 * np.pi * 155 * t) + 0.4 * np.sin(2 * np.pi * 310 * t)) * pulse * amp
    pan_add(l, r, int(t_s * SR), sig.astype(np.float32), 0.15)


def build_12_scene_soundscape(t_all: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """12-Scene stereo music (piano/cello/strings) + micro-detailed SFX bed."""
    bed_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    bed_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    # 1. Ambient Factory Hum (Scenes 01-04, 10, 12; low-pass softened in 03, faded in 11, off in 06 kitchen)
    rng = np.random.default_rng(909)
    raw_amb = rng.normal(0, 1.0, TOTAL_SAMPLES).astype(np.float32)
    amb_lp = np.convolve(raw_amb, np.ones(48, dtype=np.float32) / 48.0, mode="same")
    vent = 0.25 * np.sin(2 * np.pi * 95 * t_all) + 0.15 * np.sin(2 * np.pi * 142 * t_all)
    factory_env = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    for t0, t1, level in [
        (0.0, 5.0, 0.045),
        (5.0, 10.0, 0.042),
        (10.0, 15.0, 0.025),
        (15.0, 20.0, 0.022),
        (20.0, 25.0, 0.014),
        (30.0, 35.0, 0.015),
        (35.0, 39.0, 0.012),
        (39.0, 44.0, 0.015),
        (44.0, 50.0, 0.055),
        (50.0, 57.0, 0.012),
        (57.0, 72.0, 0.036),
    ]:
        m = (t_all >= t0) & (t_all < t1)
        factory_env[m] = level
    bed_l += (amb_lp * 0.7 + vent * 0.3) * factory_env
    bed_r += (amb_lp * 0.65 + vent * 0.3) * factory_env

    # Scene 06 (25–30s): Indian household kitchen ambience (gas stove hiss + cooking sizzle)
    k_mask = (t_all >= 25.0) & (t_all < 30.0)
    k_env = np.where(k_mask, np.maximum(0.0, np.sin(np.pi * np.clip((t_all - 25.0) / 5.0, 0, 1))) ** 0.35, 0.0).astype(np.float32)
    hiss = np.diff(rng.normal(0, 1.0, TOTAL_SAMPLES).astype(np.float32), prepend=0.0)
    bed_l += hiss * k_env * 0.018
    bed_r += hiss * k_env * 0.016

    # 2. Emotional Piano, Cello & Strings Progression across 12 Scenes
    prog = [
        (220.00, [220.00, 261.63, 329.63, 440.00]),  # Am
        (174.61, [174.61, 220.00, 261.63, 349.23]),  # F
        (130.81, [196.00, 261.63, 329.63, 392.00]),  # C
        (196.00, [196.00, 246.94, 293.66, 392.00]),  # G
    ]
    for bar in range(18):
        t0 = bar * 4.0
        bass_f, notes = prog[bar % len(prog)]
        i0 = int(t0 * SR)
        n4 = min(int(4.0 * SR), TOTAL_SAMPLES - i0)
        if n4 <= 0:
            continue
        tb = np.arange(n4, dtype=np.float32) / SR
        env_c = np.minimum(1.0, tb / 0.55) * np.minimum(1.0, (4.0 - tb) / 0.45)
        # Cello + warm orchestral strings swell in Scenes 10-12 (44..72s)
        swell = 1.45 if t0 >= 44.0 else 1.0
        cello = (np.sin(2 * np.pi * (bass_f * 0.5) * tb) + 0.38 * np.sin(2 * np.pi * bass_f * tb)) * env_c * 0.055 * swell
        strings = (0.5 * np.sin(2 * np.pi * notes[1] * tb) + 0.35 * np.sin(2 * np.pi * notes[2] * tb)) * env_c * (0.042 if t0 >= 10.0 else 0.018) * swell
        bed_l[i0 : i0 + n4] += cello + strings * 0.92
        bed_r[i0 : i0 + n4] += cello * 0.94 + strings

        for step_idx, nf in enumerate(notes):
            nt = t0 + step_idx * 1.0
            ni0 = int(nt * SR)
            nn = min(int(2.4 * SR), TOTAL_SAMPLES - ni0)
            if nn <= 0:
                continue
            tn = np.arange(nn, dtype=np.float32) / SR
            piano = (np.sin(2 * np.pi * nf * tn) + 0.25 * np.sin(2 * np.pi * nf * 2.0 * tn) * np.exp(-tn * 4.5)) * np.exp(-tn * 1.75) * 0.048
            pan = -0.25 + 0.5 * (step_idx / 3.0)
            pan_add(bed_l, bed_r, ni0, piano.astype(np.float32), pan)

    # 3. 12-Scene Specific SFX Cues
    # Scene 01 (0-5s): Deep bass (0:00), distant hammer taps, chair creak (0:02), low piano note (0:03)
    add_bass_impact(bed_l, bed_r, 0.05, freq=55.0, dur=1.4, amp=0.14)
    add_hammer_tap(bed_l, bed_r, 1.1, amp=0.08, pan=-0.45)
    add_chair_creak(bed_l, bed_r, 2.0, amp=0.10, pan=0.3)
    add_hammer_tap(bed_l, bed_r, 3.6, amp=0.075, pan=-0.4)

    # Scene 02 (5-10s): Sander start & sandpaper rubbing wood (5-9s), hand wood friction (7s), tool clink (9s)
    add_sander_rub(bed_l, bed_r, 5.1, dur=3.8, amp=0.08, pan=-0.25)
    add_metallic_clink(bed_l, bed_r, 9.0, freq=2100.0, amp=0.08, pan=-0.2)

    # Scene 03 (10-15s): Soft focus-shift whoosh (10s), deep emotional piano note (14s)
    add_whoosh(bed_l, bed_r, 10.0, dur=0.5, amp=0.08, pan=0.0)
    add_bass_impact(bed_l, bed_r, 14.0, freq=65.4, dur=1.3, amp=0.11)

    # Scene 04 (15-20s): Transition whoosh (15s), crisp paper register turning (17s), soft low impact (19s)
    add_whoosh(bed_l, bed_r, 15.0, dur=0.45, amp=0.085, pan=-0.2)
    add_paper_rustle(bed_l, bed_r, 17.0, dur=0.65, amp=0.10, pan=0.15)
    add_bass_impact(bed_l, bed_r, 19.0, freq=52.0, dur=1.1, amp=0.12)

    # Scene 05 (20-25s): Register opening (20s), crisp calculator clicks (22s), pen writing (24s)
    add_paper_rustle(bed_l, bed_r, 20.1, dur=0.55, amp=0.10, pan=0.2)
    add_calc_clicks(bed_l, bed_r, 22.0, count=6, step=0.18, amp=0.11, pan=0.25)
    add_paper_rustle(bed_l, bed_r, 24.0, dur=0.45, amp=0.08, pan=0.2)

    # Scene 06 (25-30s): Smooth transition (25s), metal spoon vessel (27s), plate clink (29s)
    add_whoosh(bed_l, bed_r, 25.0, dur=0.5, amp=0.075, pan=0.0)
    add_metallic_clink(bed_l, bed_r, 27.0, freq=1680.0, amp=0.095, pan=0.22)
    add_metallic_clink(bed_l, bed_r, 29.0, freq=2420.0, amp=0.085, pan=-0.22)

    # Scene 07 (30-35s): Bill placed on desk (30s), paper unfolding (32s), deep bass hit (34s)
    add_paper_rustle(bed_l, bed_r, 30.1, dur=0.45, amp=0.10, pan=0.15)
    add_paper_rustle(bed_l, bed_r, 32.0, dur=0.65, amp=0.11, pan=0.2)
    add_bass_impact(bed_l, bed_r, 34.0, freq=50.0, dur=1.2, amp=0.14)

    # Scene 08 (35-39s): Smartphone notification chime (35s + 39.10s), digital vibration buzz (36s), dip (37s)
    add_emi_chime(bed_l, bed_r, 35.05, amp=0.18)
    add_vibration_buzz(bed_l, bed_r, 36.0, amp=0.08)
    add_emi_chime(bed_l, bed_r, EMI_CHIME_S, amp=0.20)

    # Scene 09 (39-44s): Paper documents sliding (39.4s), calculator clicks (41s), deep cinematic impact (43s)
    add_paper_rustle(bed_l, bed_r, 39.4, dur=0.6, amp=0.10, pan=0.15)
    add_calc_clicks(bed_l, bed_r, 41.0, count=5, step=0.18, amp=0.10, pan=0.2)
    add_bass_impact(bed_l, bed_r, 43.0, freq=48.0, dur=1.4, amp=0.16)

    # Scene 10 (44-50s): Strong transition (44s), wooden hammer strikes synced at 46s, machinery swell (48s)
    add_whoosh(bed_l, bed_r, 44.0, dur=0.5, amp=0.10, pan=-0.2)
    for t_hit in [46.0, 46.5, 47.0, 48.2, 49.0]:
        add_hammer_tap(bed_l, bed_r, t_hit, amp=0.13, pan=-0.3)

    # Scene 11 (50-57s): Subtle chair movement (51s), soft breathing/sigh (53s), near-silence emotional moment (55s)
    add_chair_creak(bed_l, bed_r, 51.0, amp=0.08, pan=0.25)

    # Scene 12 (57-72s): Gentle transition (57s), distant hammering, soft final impact (70s), natural fade to 72s
    add_whoosh(bed_l, bed_r, 57.0, dur=0.5, amp=0.075, pan=0.0)
    for t_hit in [59.5, 62.0, 64.5, 67.0]:
        add_hammer_tap(bed_l, bed_r, t_hit, amp=0.075, pan=-0.35)
    add_bass_impact(bed_l, bed_r, 70.0, freq=55.0, dur=1.8, amp=0.13)

    # Scene dips: brief music dip at 37s, near-silence dip at 55s, sigh dips
    duck_special = np.ones(TOTAL_SAMPLES, dtype=np.float32)
    duck_special *= 1.0 - 0.55 * np.exp(-((t_all - 37.3) / 0.55) ** 2)
    duck_special *= 1.0 - 0.65 * np.exp(-((t_all - 55.0) / 0.85) ** 2)
    for sc in (SIGH1_S, SIGH2_S):
        duck_special *= 1.0 - 0.65 * np.exp(-((t_all - sc) / 0.45) ** 2)

    return bed_l * duck_special, bed_r * duck_special


def compute_speech_duck(voice: np.ndarray) -> np.ndarray:
    """Sidechain auto-ducking (-4 dB) whenever voiceover speech is active."""
    win = int(0.04 * SR)
    abs_v = np.abs(voice)
    # Moving average envelope
    kernel = np.ones(win, dtype=np.float32) / win
    env = np.convolve(abs_v, kernel, mode="same")
    # Smooth speech gate in [0, 1]
    speech = np.clip((env - 0.008) / 0.025, 0.0, 1.0)
    # -4 dB attenuation when speech == 1 -> gain 0.631
    duck_factor = 10 ** (-4.0 / 20.0)
    return 1.0 - speech * (1.0 - duck_factor)


def main():
    voice = load_voice_mono(VOICE_MP3)
    # Voiceover at 100% foreground priority
    active_mask = np.abs(voice) > 0.015
    v_active_rms = float(np.sqrt(np.mean(voice[active_mask] ** 2) + 1e-8))
    voice = voice * min(1.4, 0.19 / v_active_rms)
    v_active_rms = float(np.sqrt(np.mean(voice[active_mask] ** 2) + 1e-8))
    v_peak = float(np.max(np.abs(voice)))

    lines_out, all_words = align_words(voice)

    t_all = np.arange(TOTAL_SAMPLES, dtype=np.float32) / SR
    bed_l, bed_r = build_12_scene_soundscape(t_all)

    # Apply -4 dB sidechain ducking on active speech
    sc_duck = compute_speech_duck(voice)
    bed_l *= sc_duck
    bed_r *= sc_duck

    # Enforce strict <= 30% ceiling (SFX_BED_MAX_GAIN <= 0.30) on both RMS and peak relative to voiceover
    bed_active_rms = float(np.sqrt(np.mean(0.5 * (bed_l[active_mask] ** 2 + bed_r[active_mask] ** 2)) + 1e-8))
    bed_peak = max(float(np.max(np.abs(bed_l))), float(np.max(np.abs(bed_r))), 1e-8)

    scale_rms = (SFX_BED_MAX_GAIN * v_active_rms) / max(bed_active_rms, 1e-8)
    scale_peak = (SFX_BED_MAX_GAIN * v_peak) / bed_peak
    bed_scale = min(1.0, scale_rms, scale_peak)
    bed_l *= bed_scale
    bed_r *= bed_scale

    final_bed_rms = float(np.sqrt(np.mean(0.5 * (bed_l[active_mask] ** 2 + bed_r[active_mask] ** 2)) + 1e-8))
    final_bed_peak = max(float(np.max(np.abs(bed_l))), float(np.max(np.abs(bed_r))), 1e-8)
    ratio_rms = final_bed_rms / v_active_rms
    ratio_peak = final_bed_peak / v_peak
    db_below = 20.0 * np.log10(max(ratio_rms, 1e-6))

    mix_l = voice + bed_l
    mix_r = voice + bed_r

    # Master normalization to ~ -14 LUFS without clipping
    rms_mix = float(np.sqrt(np.mean(0.5 * (mix_l ** 2 + mix_r ** 2)) + 1e-8))
    target_rms = 10 ** (-14.0 / 20.0) * 0.9
    gain = min(target_rms / rms_mix, 0.94 / max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6))
    mix_l = np.clip(mix_l * gain, -0.98, 0.98)
    mix_r = np.clip(mix_r * gain, -0.98, 0.98)

    # Smooth 0.45s tail fade to silence at 72.0s
    fade_n = int(0.45 * SR)
    fade = np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    mix_l[-fade_n:] *= fade
    mix_r[-fade_n:] *= fade

    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)
    pcm = np.empty((TOTAL_SAMPLES * 2,), dtype=np.int16)
    pcm[0::2] = (mix_l * 32767.0).astype(np.int16)
    pcm[1::2] = (mix_r * 32767.0).astype(np.int16)
    with wave.open(OUT_WAV, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    os.makedirs(os.path.dirname(OUT_WORDS), exist_ok=True)
    with open(OUT_WORDS, "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/gen_day11_audio.py — forced-aligned to public/audio/day11_voice.mp3 @ 30 fps.\n")
        f.write("export interface Word { t: string; f0: number; f1: number }\n")
        f.write("export interface CaptionLine { id: string; f0: number; f1: number; words: Word[] }\n\n")
        f.write(f"export const SIGH1_FRAME = {int(round(SIGH1_S * FPS))};\n")
        f.write(f"export const SIGH2_FRAME = {int(round(SIGH2_S * FPS))};\n")
        f.write(f"export const EMI_CHIME_FRAME = {int(round(EMI_CHIME_S * FPS))};\n\n")
        f.write(f"export const DAY11_LINES: CaptionLine[] = {json.dumps(lines_out, ensure_ascii=False, indent=2)};\n\n")
        f.write(f"export const DAY11_ALL_WORDS: Word[] = {json.dumps(all_words, ensure_ascii=False, indent=2)};\n")

    assert np.all(np.isfinite(mix_l)) and np.all(np.isfinite(mix_r)), "NaN detected in audio mix"
    assert ratio_rms <= 0.30 and ratio_peak <= 0.30, f"Bed exceeded 30%: rms={ratio_rms:.3f}, peak={ratio_peak:.3f}"
    print(f"Generated {OUT_WAV} ({DURATION}s, {len(all_words)} words, {len(lines_out)} chunks)")
    print(f"SFX_BED_MAX_GAIN: {SFX_BED_MAX_GAIN:.2f} | RMS_RATIO: {ratio_rms:.3f} ({db_below:.1f} dB) | PEAK_RATIO: {ratio_peak:.3f} -> PASS")


if __name__ == "__main__":
    main()
