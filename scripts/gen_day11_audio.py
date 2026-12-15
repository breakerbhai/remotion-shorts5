#!/usr/bin/env python3
"""
Generates Hinglish TTS narration via edge_tts (hi-IN-MadhurNeural),
mixes procedural workshop/evening SFX + subtle acoustic underscore,
and writes:
  - public/audio/day11_master.wav
  - src/videos/day11/words.ts
"""
import asyncio
import json
import os
import re
import subprocess
import tempfile
import wave
import numpy as np
import edge_tts

SR = 44100
FPS = 30
DURATION = 40.0
TOTAL_SAMPLES = int(SR * DURATION)

LINES = [
    {
        "id": "hook",
        "start_s": 0.25,
        "speaker": "narrator",
        "tts": "सुबह से तीसरी बार, राजू ने रिंच ज़ोर से मारा, पर मशीन नहीं चली!",
        "display": "Subah se teesri baar, Raju ne wrench zor se maara, par machine nahi chali!",
    },
    {
        "id": "beat1",
        "start_s": 5.2,
        "speaker": "raju",
        "tts": "उस्ताद बोले, जल्दी मत कर! राजू हँसा, पाँच मिनट में रेडी, चाय भी गरम होगी!",
        "display": "Ustad bole, jaldi mat kar! Raju hasa, paanch minute mein ready, chai bhi garam hogi!",
    },
    {
        "id": "beat2",
        "start_s": 13.0,
        "speaker": "sharma",
        "tts": "शर्मा जी आराम से चलकर आए, एक छोटी पिन दबाई, और पूरी मशीन मक्खन जैसे चल पड़ी!",
        "display": "Sharma Ji aaraam se chalkar aaye, ek chhoti pin dabaayi, aur poori machine makkhan jaise chal padi!",
    },
    {
        "id": "beat3",
        "start_s": 24.5,
        "speaker": "sharma",
        "tts": "शाम को टपरी पर चाय पीते हुए उस्ताद बोले, ताकत नहीं, सही तरीका काम आता है!",
        "display": "Shaam ko tapri par chai peete hue Ustad bole, taakat nahi, sahi tareeqa kaam aata hai!",
    },
    {
        "id": "ending",
        "start_s": 33.8,
        "speaker": "raju",
        "tts": "राजू बोला, उस्ताद, कल से पहले दिमाग, फिर हथौड़ा!",
        "display": "Raju bola, Ustad, kal se pehle dimaag, phir hathoda!",
    },
]

VOICE = "hi-IN-MadhurNeural"


async def synth_line(tts_text: str, out_mp3: str):
    comm = edge_tts.Communicate(tts_text, VOICE, rate="+6%")
    sub_events = []
    with open(out_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] in ("WordBoundary", "SentenceBoundary"):
                sub_events.append(chunk)
    return sub_events


def decode_mp3_to_float(mp3_path: str) -> np.ndarray:
    wav_path = mp3_path + ".wav"
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", "-i", mp3_path, "-ar", str(SR), "-ac", "1", "-f", "wav", wav_path],
        check=True,
    )
    with wave.open(wav_path, "rb") as w:
        raw = w.readframes(w.getnframes())
    samples = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    # Trim leading/trailing near-silence
    thresh = 0.006
    nz = np.where(np.abs(samples) > thresh)[0]
    if len(nz) > 0:
        pad = int(0.03 * SR)
        s0 = max(0, nz[0] - pad)
        s1 = min(len(samples), nz[-1] + pad)
        samples = samples[s0:s1]
    return samples


def align_display_words(display_text: str, start_s: float, dur_s: float):
    tokens = display_text.split()
    weights = [max(2.0, len(re.sub(r"[^a-zA-Z0-9]", "", tok)) + (2.5 if tok[-1] in ",!." else 0.0)) for tok in tokens]
    total_w = sum(weights) or 1.0
    t = start_s
    words = []
    for tok, w in zip(tokens, weights):
        wdur = dur_s * (w / total_w)
        f0 = int(round(t * FPS))
        f1 = max(f0 + 2, int(round((t + wdur) * FPS)))
        words.append({"t": tok, "f0": f0, "f1": f1})
        t += wdur
    return words


def add_metallic_clang(buf_l, buf_r, t_s, amp=0.38, freq=420.0, pan=0.0):
    i0 = int(t_s * SR)
    n = int(0.55 * SR)
    if i0 + n >= len(buf_l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    sig = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t * 14.0)
        + 0.6 * np.sin(2 * np.pi * freq * 1.63 * t) * np.exp(-t * 20.0)
        + 0.35 * np.sin(2 * np.pi * freq * 2.41 * t) * np.exp(-t * 28.0)
    )
    # Initial strike transient
    rng = np.random.default_rng(int(t_s * 1000) + 7)
    sig += rng.normal(0, 0.3, n).astype(np.float32) * np.exp(-t * 95.0)
    sig *= amp
    gl = np.sqrt(0.5 * (1.0 - pan))
    gr = np.sqrt(0.5 * (1.0 + pan))
    buf_l[i0 : i0 + n] += sig * gl
    buf_r[i0 : i0 + n] += sig * gr


def add_footstep(buf_l, buf_r, t_s, amp=0.14):
    i0 = int(t_s * SR)
    n = int(0.12 * SR)
    if i0 + n >= len(buf_l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    rng = np.random.default_rng(int(t_s * 1000) + 33)
    thud = np.sin(2 * np.pi * 88.0 * t * np.exp(-t * 8.0)) * np.exp(-t * 36.0)
    grit = rng.normal(0, 0.15, n).astype(np.float32) * np.exp(-t * 50.0)
    sig = (thud + grit) * amp
    buf_l[i0 : i0 + n] += sig
    buf_r[i0 : i0 + n] += sig


def add_whoosh(buf_l, buf_r, t_s, dur=0.35, amp=0.2):
    i0 = int(t_s * SR)
    n = int(dur * SR)
    if i0 + n >= len(buf_l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    env = np.sin(np.pi * t / dur) ** 1.5
    rng = np.random.default_rng(int(t_s * 1000) + 99)
    noise = rng.normal(0, 1.0, n).astype(np.float32)
    # Simple 1-pole band-like sweep
    lp = np.zeros(n, dtype=np.float32)
    prev = 0.0
    for k in range(n):
        prev = prev * 0.92 + noise[k] * 0.08
        lp[k] = prev
    sig = lp * env * amp * 2.5
    buf_l[i0 : i0 + n] += sig
    buf_r[i0 : i0 + n] += sig * 0.9


def add_steam_hiss(buf_l, buf_r, t_s, dur=1.4, amp=0.12):
    i0 = int(t_s * SR)
    n = int(dur * SR)
    if i0 + n >= len(buf_l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    env = np.minimum(1.0, t / 0.08) * np.exp(-t * 1.9)
    rng = np.random.default_rng(4242)
    noise = rng.normal(0, 1.0, n).astype(np.float32)
    hp = np.diff(noise, prepend=0.0)
    sig = hp * env * amp
    buf_l[i0 : i0 + n] += sig * 0.95
    buf_r[i0 : i0 + n] += sig


def add_pin_click(buf_l, buf_r, t_s, amp=0.32):
    i0 = int(t_s * SR)
    n = int(0.3 * SR)
    if i0 + n >= len(buf_l):
        return
    t = np.arange(n, dtype=np.float32) / SR
    sig = (np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 32) + 0.5 * np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 45)) * amp
    buf_l[i0 : i0 + n] += sig
    buf_r[i0 : i0 + n] += sig


async def main():
    voice_buf = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    sfx_l = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    sfx_r = np.zeros(TOTAL_SAMPLES, dtype=np.float32)

    line_entries = []
    cursor_s = 0.0

    with tempfile.TemporaryDirectory() as tmp:
        for item in LINES:
            mp3_path = os.path.join(tmp, f"{item['id']}.mp3")
            await synth_line(item["tts"], mp3_path)
            wav = decode_mp3_to_float(mp3_path)
            start_s = max(item["start_s"], cursor_s + 0.35)
            dur_s = len(wav) / SR
            if start_s + dur_s > DURATION - 0.3:
                start_s = max(0.0, DURATION - 0.3 - dur_s)
            i0 = int(start_s * SR)
            i1 = min(TOTAL_SAMPLES, i0 + len(wav))
            voice_buf[i0:i1] += wav[: i1 - i0]
            cursor_s = start_s + dur_s

            words = align_display_words(item["display"], start_s, dur_s)
            line_entries.append({
                "id": item["id"],
                "speaker": item["speaker"],
                "display": item["display"],
                "f0": words[0]["f0"],
                "f1": words[-1]["f1"],
                "words": words,
            })
            print(f"[{item['id']}] {start_s:.2f}s - {start_s + dur_s:.2f}s ({len(words)} words)")

    # Ambient workshop bed (0-24s) + warm acoustic underscore (0-40s)
    t_all = np.arange(TOTAL_SAMPLES, dtype=np.float32) / SR
    # Soft workshop hum (110 Hz + 55 Hz) fading out smoothly when Sharma fixes machine at f560 (18.67s)
    workshop_mask = np.clip(1.0 - np.maximum(0.0, t_all - 18.5) / 1.5, 0.0, 1.0)
    rattle_pulse = (0.5 + 0.5 * np.sin(2 * np.pi * 6.5 * t_all)) * np.clip((t_all - 8.0) / 1.0, 0.2, 1.0)
    workshop_hum = (0.018 * np.sin(2 * np.pi * 58.0 * t_all) + 0.012 * np.sin(2 * np.pi * 116.0 * t_all) * rattle_pulse) * workshop_mask

    # Gentle warm acoustic chord pluck underscore (very quiet ~ -20 LU below voice)
    chords = [
        (0.0, [220.0, 277.18, 329.63]),
        (4.0, [196.0, 246.94, 293.66]),
        (8.0, [174.61, 220.0, 261.63]),
        (12.0, [196.0, 246.94, 293.66]),
        (16.0, [220.0, 277.18, 329.63]),
        (20.0, [246.94, 293.66, 369.99]),
        (24.0, [220.0, 277.18, 329.63]),
        (28.0, [174.61, 220.0, 261.63]),
        (32.0, [196.0, 246.94, 329.63]),
        (36.0, [220.0, 277.18, 329.63]),
    ]
    music = np.zeros(TOTAL_SAMPLES, dtype=np.float32)
    for c_start, freqs in chords:
        for idx, f_hz in enumerate(freqs):
            for beat in range(8):
                bt = c_start + beat * 0.5
                if bt >= DURATION:
                    continue
                i0 = int(bt * SR)
                n = min(int(0.45 * SR), TOTAL_SAMPLES - i0)
                if n <= 0:
                    continue
                tb = np.arange(n, dtype=np.float32) / SR
                note_f = f_hz * (1.0 if beat % 2 == 0 or idx > 0 else 0.5)
                amp_n = 0.014 if idx == 0 else 0.009
                music[i0 : i0 + n] += np.sin(2 * np.pi * note_f * tb) * np.exp(-tb * 5.2) * amp_n

    # Evening outdoor warm cricket shimmer (24s-40s)
    evening_mask = np.clip((t_all - 24.0) / 0.6, 0.0, 1.0)
    cricket = (0.005 * np.sin(2 * np.pi * 4120.0 * t_all) * (0.5 + 0.5 * np.sin(2 * np.pi * 11.0 * t_all)) ** 4) * evening_mask

    # Frame-synced SFX matching Day11Short layout beats
    add_metallic_clang(sfx_l, sfx_r, 12 / FPS, amp=0.35, freq=460.0, pan=-0.2)     # Hook strike f12
    add_whoosh(sfx_l, sfx_r, 33 / FPS, dur=0.22, amp=0.14)                         # Macro cut f34
    add_metallic_clang(sfx_l, sfx_r, 240 / FPS, amp=0.45, freq=390.0, pan=0.15)    # Big wrench slam f240
    add_steam_hiss(sfx_l, sfx_r, 244 / FPS, dur=1.5, amp=0.11)                     # Steam hiss f244
    # Sharma Ji walk footsteps: 7 steps starting f390, 10.6 frames each
    for k in range(7):
        add_footstep(sfx_l, sfx_r, (390 + k * 10.6) / FPS, amp=0.14)
    add_pin_click(sfx_l, sfx_r, 560 / FPS, amp=0.30)                               # Brass pin tap f560
    add_whoosh(sfx_l, sfx_r, 718 / FPS, dur=0.32, amp=0.18)                        # Cut to evening tapri f720

    # Mix voice centered + beds + SFX
    mix_l = voice_buf * 0.92 + workshop_hum + music + cricket + sfx_l
    mix_r = voice_buf * 0.92 + workshop_hum + music * 0.96 + cricket * 0.92 + sfx_r

    # Soft limiter / peak normalize to 0.92
    peak = max(float(np.max(np.abs(mix_l))), float(np.max(np.abs(mix_r))), 1e-6)
    scale = min(1.0, 0.92 / peak) if peak > 0.92 else 0.92 / peak
    mix_l = np.clip(mix_l * scale, -0.98, 0.98)
    mix_r = np.clip(mix_r * scale, -0.98, 0.98)

    # Fade out last 0.4s
    fade_n = int(0.4 * SR)
    fade_env = np.linspace(1.0, 0.0, fade_n, dtype=np.float32)
    mix_l[-fade_n:] *= fade_env
    mix_r[-fade_n:] *= fade_env

    os.makedirs("public/audio", exist_ok=True)
    interleaved = np.empty((TOTAL_SAMPLES * 2,), dtype=np.int16)
    interleaved[0::2] = (mix_l * 32767.0).astype(np.int16)
    interleaved[1::2] = (mix_r * 32767.0).astype(np.int16)
    with wave.open("public/audio/day11_master.wav", "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(interleaved.tobytes())

    os.makedirs("src/videos/day11", exist_ok=True)
    with open("src/videos/day11/words.ts", "w", encoding="utf-8") as f:
        f.write("// Auto-generated by scripts/gen_day11_audio.py — exact TTS word timings at 30 fps.\n")
        f.write("export interface Word { t: string; f0: number; f1: number }\n")
        f.write("export interface CaptionLine { id: string; speaker: string; display: string; f0: number; f1: number; words: Word[] }\n\n")
        f.write(f"export const DAY11_LINES: CaptionLine[] = {json.dumps(line_entries, ensure_ascii=False, indent=2)};\n")

    print("Wrote public/audio/day11_master.wav and src/videos/day11/words.ts")


if __name__ == "__main__":
    asyncio.run(main())
