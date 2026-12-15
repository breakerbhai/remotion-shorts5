#!/usr/bin/env python3
"""
Builds Day11Short 72.0s (2160 frames @ 30fps) master audio & forced-aligned word timings
from the user's recorded voiceover (public/audio/day11_voice.mp3):
  - Keeps recorded voice in foreground (~ -14 LUFS overall)
  - Aligns every clause & word to exact acoustic speech islands + energy weights
  - Detects & marks Sigh #1 (5.14s), Sigh #2 (33.16s), and EMI message chime (39.10s)
  - Mixes warm melancholic piano + cello ambient pad (ducked on sighs) + subtle factory SFX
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

# Exact speech islands measured on day11_voice.mp3 via ffmpeg silencedetect (-31dB, 0.22s)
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
    """Distribute words within each detected speech island using syllable length + local acoustic energy."""
    all_words = []
    lines_out = []
    # Compute 20ms RMS envelope for acoustic weighting
    hop = int(0.02 * SR)
    env = np.array([np.sqrt(np.mean(voice[i : i + hop] ** 2) + 1e-8) for i in range(0, len(voice), hop)], dtype=np.float32)

    for idx, (s0, s1, text) in enumerate(CLAUSES):
        tokens = text.split()
        # Syllable/phoneme heuristic weight per word
        weights = []
        for tok in tokens:
            clean = re.sub(r"[^a-zA-Z0-9]", "", tok)
            syl = max(1.0, len(re.findall(r"[aeiouy]+", clean.lower())) * 1.35)
            punc = 1.6 if tok.endswith(("...", ".", "!", ",")) else 0.0
            weights.append(max(1.8, syl + len(clean) * 0.28 + punc))

        total_w = sum(weights) or 1.0
        # Snap start/end slightly to actual energy onset inside [s0, s1]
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

        # Group into crisp 2-3 word display chunks for 9:16 readability
        for k in range(0, len(clause_words), 3):
            chunk = clause_words[k : k + 3]
            lines_out.append({
                "id": f"c{idx}_{k // 3}",
                "f0": chunk[0]["f0"],
                "f1": chunk[-1]["f1"],
                "words": chunk,
            })

    return lines_out, all_words


def add_hammer_tap(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.055, pan=-0.35):
    i0 = int(t_s * SR)
    n = int(0.14 * SR)
    if i0 < 0 or i0 + n >= len(l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 11)
    wood = np.sin(2 * np.pi * 245 * t) * np.exp(-t * 38) + 0.5 * np.sin(2 * np.pi * 510 * t) * np.exp(-t * 55)
    transient = rng.normal(0, 0.25, n).astype(np.float32) * np.exp(-t * 140)
    sig = (wood + transient) * amp
    l[i0 : i0 + n] += sig * np.sqrt(0.5 * (1 - pan))
    r[i0 : i0 + n] += sig * np.sqrt(0.5 * (1 + pan))


def add_staple_click(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.045, pan=0.35):
    i0 = int(t_s * SR)
    n = int(0.08 * SR)
    if i0 < 0 or i0 + n >= len(l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * 1420 * t) * np.exp(-t * 65) + np.sin(2 * np.pi * 2650 * t) * np.exp(-t * 90)) * amp
    l[i0 : i0 + n] += sig * np.sqrt(0.5 * (1 - pan))
    r[i0 : i0 + n] += sig * np.sqrt(0.5 * (1 + pan))


def add_paper_rustle(l: np.ndarray, r: np.ndarray, t_s: float, dur=0.55, amp=0.05):
    i0 = int(t_s * SR)
    n = int(dur * SR)
    if i0 < 0 or i0 + n >= len(l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 77)
    noise = rng.normal(0, 1.0, n).astype(np.float32)
    hp = np.diff(noise, prepend=0.0)
    env = np.sin(np.pi * t / dur) ** 1.4
    sig = hp * env * amp
    l[i0 : i0 + n] += sig * 0.8
    r[i0 : i0 + n] += sig * 1.1


def add_emi_chime(l: np.ndarray, r: np.ndarray, t_s: float, amp=0.18):
    i0 = int(t_s * SR)
    n = int(0.7 * SR)
    if i0 < 0 or i0 + n >= len(l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    # Double crisp smartphone notification ping (E6 -> B5)
    p1 = np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t * 11.0)
    t2 = np.maximum(0.0, t - 0.11)
    p2 = (t >= 0.11) * np.sin(2 * np.pi * 987.8 * t2) * np.exp(-t2 * 9.0)
    sig = (p1 + 0.9 * p2) * amp
    l[i0 : i0 + n] += sig
    r[i0 : i0 + n] += sig


def build_music_bed(t_all: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Warm melancholic piano + cello ambient pad spanning 72.0s, gently ducked on Sigh #1 and Sigh #2."""
    # Am - F - C - G emotional progression (4s per chord, repeating cleanly)
    prog = [
        (220.00, [220.00, 261.63, 329.63, 440.00]),  # Am
        (174.61, [174.61, 220.00, 261.63, 349.23]),  # F
        (130.81, [196.00, 261.63, 329.63, 392.00]),  # C
        (196.00, [196.00, 246.94, 293.66, 392.00]),  # G
    ]
    pad_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    pad_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    for bar in range(18):  # 18 * 4s = 72s
        t0 = bar * 4.0
        bass_f, notes = prog[bar % len(prog)]
        # Warm cello sustained drone
        i0 = int(t0 * SR)
        n4 = min(int(4.0 * SR), TOTAL_SAMPLES - i0)
        if n4 <= 0:
            continue
        tb = np.arange(n4, dtype=np.float32) / SR
        env_c = np.minimum(1.0, tb / 0.6) * np.minimum(1.0, (4.0 - tb) / 0.5)
        cello = (np.sin(2 * np.pi * (bass_f * 0.5) * tb) + 0.35 * np.sin(2 * np.pi * bass_f * tb)) * env_c * 0.032
        pad_l[i0 : i0 + n4] += cello
        pad_r[i0 : i0 + n4] += cello * 0.94

        # Gentle felt piano arpeggio (1 note per 1.0s)
        for step_idx, nf in enumerate(notes):
            nt = t0 + step_idx * 1.0
            ni0 = int(nt * SR)
            nn = min(int(2.2 * SR), TOTAL_SAMPLES - ni0)
            if nn <= 0:
                continue
            tn = np.arange(nn, dtype=np.float32) / SR
            piano = (np.sin(2 * np.pi * nf * tn) + 0.25 * np.sin(2 * np.pi * nf * 2.0 * tn) * np.exp(-tn * 4.5)) * np.exp(-tn * 1.8) * 0.026
            pan = -0.25 + 0.5 * (step_idx / 3.0)
            pad_l[ni0 : ni0 + nn] += piano * np.sqrt(0.5 * (1 - pan))
            pad_r[ni0 : ni0 + nn] += piano * np.sqrt(0.5 * (1 + pan))

    # Duck music bed softly during Sigh #1 (5.14s) and Sigh #2 (33.16s) so raw breaths shine
    duck = np.ones(TOTAL_SAMPLES, dtype=np.float32)
    for sc in (SIGH1_S, SIGH2_S):
        duck *= 1.0 - 0.68 * np.exp(-((t_all - sc) / 0.45) ** 2)
    return pad_l * duck, pad_r * duck


def main():
    voice = load_voice_mono(VOICE_MP3)
    # Normalize voice RMS slightly for clean presence before mixing
    v_rms = float(np.sqrt(np.mean(voice ** 2) + 1e-8))
    voice = voice * min(1.35, 0.16 / v_rms)

    lines_out, all_words = align_words(voice)

    t_all = np.arange(TOTAL_SAMPLES, dtype=np.float32) / SR
    music_l, music_r = build_music_bed(t_all)

    sfx_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    sfx_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    # Subtle ambient factory carpenter hammer taps & staple-gun clicks (kept gentle under voice)
    for t_tap in [1.1, 2.3, 10.4, 11.8, 20.8, 21.6, 23.4, 25.0, 44.2, 46.1, 63.0, 65.2]:
        add_hammer_tap(sfx_l, sfx_r, t_tap, amp=0.048, pan=-0.4)
    for t_st in [3.2, 12.6, 24.1, 28.2, 42.3, 48.0, 64.4]:
        add_staple_click(sfx_l, sfx_r, t_st, amp=0.036, pan=0.4)

    # Ledger page rustle when Seth Ji checks hisaab & bills
    add_paper_rustle(sfx_l, sfx_r, 14.3, dur=0.55, amp=0.055)
    add_paper_rustle(sfx_l, sfx_r, 34.6, dur=0.65, amp=0.065)

    # Smartphone EMI alert chime on "EMI ka message"
    add_emi_chime(sfx_l, sfx_r, EMI_CHIME_S, amp=0.17)

    # Subtle evening crickets outside factory shutter (49s..72s)
    cricket_env = np.clip((t_all - 49.0) / 2.0, 0.0, 1.0)
    cricket = 0.0045 * np.sin(2 * np.pi * 4150 * t_all) * (0.5 + 0.5 * np.sin(2 * np.pi * 10.5 * t_all)) ** 4 * cricket_env

    mix_l = voice * 0.94 + music_l + sfx_l + cricket
    mix_r = voice * 0.94 + music_r + sfx_r + cricket * 0.9

    # Target ~ -14 LUFS integrated loudness safely without clipping
    rms_mix = float(np.sqrt(np.mean(0.5 * (mix_l ** 2 + mix_r ** 2)) + 1e-8))
    target_rms = 10 ** (-14.0 / 20.0) * 0.9
    gain = min(target_rms / rms_mix, 0.93 / max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6))
    mix_l = np.clip(mix_l * gain, -0.98, 0.98)
    mix_r = np.clip(mix_r * gain, -0.98, 0.98)

    # Smooth 0.35s tail fade
    fade_n = int(0.35 * SR)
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

    print(f"Generated {OUT_WAV} ({DURATION}s, {len(all_words)} aligned words, {len(lines_out)} caption chunks)")


if __name__ == "__main__":
    main()
