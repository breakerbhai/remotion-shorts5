#!/usr/bin/env python3
"""
Step 1: Generate 7-scene Hindi voiceover (hi-IN-MadhurNeural via edge-tts,
--rate=+6%, --pitch=-3Hz), apply studio EQ/compression/loudnorm, trim silence
accurately, and emit per-scene WAVs, combined voiceover.wav, subtitles.srt,
and manifest.json (compatible with tts skill + Remotion timeline).
"""
import asyncio
import json
import os
import re
import subprocess
import wave
import edge_tts
import numpy as np

OUT_DIR = os.path.abspath(
    os.path.join(os.path.dirname(__file__), "..", "public", "day6", "voiceover")
)
VOICE = "hi-IN-MadhurNeural"
RATE = "+11%"
PITCH = "-3Hz"
SR = 48000
SCENE_PAUSE = 0.20  # crisp natural storytelling flow

SCENES = [
    {
        "id": "scene_01",
        "label": "Hook",
        "text": "ईएमआई बारह हज़ार की, जेब में सिर्फ छह हज़ार, और आज मेरा दोस्त भी फैक्ट्री छोड़कर चला गया।",
        "pause": 0.24,
    },
    {
        "id": "scene_02",
        "label": "Morning Sofa",
        "text": "डे सिक्स ऑफ थर्टी। सुबह नौ बजे कारखाने पहुँचा, और साढ़े दस तक कल वाला अधूरा सोफा पूरा किया। सेठ बोले, इतनी देर हो गई, नया सोफा क्यों नहीं पकड़ा?",
        "pause": 0.20,
    },
    {
        "id": "scene_03",
        "label": "Toto & Paratha",
        "text": "नया सोफा लेने गया तो देखा उसकी सीट रेडी नहीं थी। टोटो लेकर दूसरी फैक्ट्री से सीट स्ट्रक्चर लाया, और ग्यारह बजे दोस्तों के साथ दो पराठे खाकर काम शुरू किया।",
        "pause": 0.22,
    },
    {
        "id": "scene_04",
        "label": "Jangipur Twist",
        "text": "तभी एक दोस्त अपनी मशीन और पूरा सामान पैक करके बोला, मैं काम छोड़कर जंगीपुर जा रहा हूँ। मैंने मज़ाक में बोला, मुझे भी ले चल! तो वो बोला, तू साथ चलेगा तो सेठ बोलेगा दूसरों को तोड़कर ले जा रहा है।",
        "pause": 0.24,
    },
    {
        "id": "scene_05",
        "label": "Mid-Video CTA",
        "text": "यहाँ रुककर कमेंट में बताओ, आप मेरी जगह होते तो क्या करते? यहीं रुकते, या दोस्त के साथ निकल जाते? अभी लिखो!",
        "pause": 0.24,
    },
    {
        "id": "scene_06",
        "label": "6 PM Finish & EMI",
        "text": "खैर, शाम छह बजे मैंने नया सोफा कंप्लीट कर दिया। पर इसका कितना पैसा मिलेगा, मुझे खुद नहीं पता, क्योंकि ये डिज़ाइन मैं पहली बार बना रहा हूँ। ऊपर से बारह हज़ार की ईएमआई में अभी भी आधा पैसा बाकी है।",
        "pause": 0.22,
    },
    {
        "id": "scene_07",
        "label": "Outro CTA",
        "text": "कल डे सेवन में देखते हैं इस सोफे का क्या हिसाब बनता है। अगला एपिसोड देखने के लिए अभी फॉलो कर लो।",
        "pause": 0.30,
    },
]

# Keywords to highlight in golden-yellow (#FFD43B) inside 2-4 word captions
HIGHLIGHT_WORDS = {
    "ईएमआई", "बारह", "हज़ार", "छह", "दोस्त", "फैक्ट्री",
    "डे", "सिक्स", "नौ", "साढ़े", "दस", "अधूरा", "सोफा", "सेठ", "नया",
    "सीट", "रेडी", "नहीं", "टोटो", "स्ट्रक्चर", "ग्यारह", "पराठे", "काम",
    "मशीन", "जानीपुर", "जंगीपुर", "मज़ाक", "तोड़कर",
    "कमेंट", "क्या", "करते", "यहीं", "रुकते", "निकल", "लिखो",
    "शाम", "छह", "कंप्लीट", "पैसा", "डिज़ाइन", "आधा", "बाकी",
    "सेवन", "हिसाब", "फॉलो",
}


def run(cmd):
    p = subprocess.run(cmd, capture_output=True, text=True)
    if p.returncode != 0:
        raise RuntimeError(f"Command failed: {' '.join(cmd)}\n{p.stderr}")
    return p


def wav_read_mono(path):
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        ch = w.getnchannels()
        raw = w.readframes(n)
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x, sr


def wav_write_mono(path, x, sr=SR):
    x = np.clip(x, -0.99, 0.99)
    pcm = (x * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def trim_silence_bounds(x, sr=SR, thresh_db=-46.0, pad_head=0.025, pad_tail=0.055):
    """Find active audio start/end in seconds and return trimmed array + lead_s."""
    win = max(1, int(0.010 * sr))
    abs_x = np.abs(x)
    # 10ms moving max envelope
    n_blocks = len(abs_x) // win
    if n_blocks == 0:
        return x, 0.0
    env = abs_x[: n_blocks * win].reshape(n_blocks, win).max(axis=1)
    thresh = 10.0 ** (thresh_db / 20.0)
    idx = np.where(env > thresh)[0]
    if len(idx) == 0:
        return x, 0.0
    i0 = max(0, idx[0] * win - int(pad_head * sr))
    i1 = min(len(x), (idx[-1] + 1) * win + int(pad_tail * sr))
    return x[i0:i1], i0 / sr


def fmt_srt_time(sec):
    ms = max(0, int(round(sec * 1000)))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def build_chunks(words, max_words=3):
    """Group word timestamps into 2-4 word punchy captions aligned to speech."""
    chunks = []
    buf = []
    for i, w in enumerate(words):
        buf.append(w)
        txt = w["word"]
        gap_next = (words[i + 1]["start"] - w["end"]) if i + 1 < len(words) else 9.9
        ends_clause = txt.endswith(("।", ",", "?", "!", "...")) or gap_next > 0.22
        if len(buf) >= max_words or (len(buf) >= 2 and ends_clause) or (gap_next > 0.35 and len(buf) >= 1):
            chunks.append(buf)
            buf = []
    if buf:
        if len(buf) == 1 and chunks and len(chunks[-1]) < 4 and (buf[0]["start"] - chunks[-1][-1]["end"]) < 0.28:
            chunks[-1].extend(buf)
        else:
            chunks.append(buf)
    out = []
    for ch in chunks:
        cleaned = []
        for item in ch:
            bare = re.sub(r"[।,?!.…]+$", "", item["word"])
            cleaned.append({
                "text": item["word"],
                "highlight": bare in HIGHLIGHT_WORDS,
                "start": item["start"],
                "end": item["end"],
            })
        out.append({
            "start": round(ch[0]["start"], 3),
            "end": round(ch[-1]["end"], 3),
            "text": " ".join(x["word"] for x in ch),
            "tokens": cleaned,
        })
    return out


async def synth_scene(scene, raw_mp3):
    comm = edge_tts.Communicate(
        scene["text"], VOICE, rate=RATE, pitch=PITCH, boundary="WordBoundary"
    )
    boundaries = []
    with open(raw_mp3, "wb") as f:
        async for chunk in comm.stream():
            if chunk["type"] == "audio":
                f.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                s = chunk["offset"] / 1e7
                d = chunk["duration"] / 1e7
                boundaries.append({
                    "word": chunk["text"],
                    "start": s,
                    "end": s + d,
                })
    return boundaries


async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    tmp_dir = os.path.join(OUT_DIR, "_tmp")
    os.makedirs(tmp_dir, exist_ok=True)

    # Studio vocal warmth and clarity filter chain
    studio_af = (
        "highpass=f=85,"
        "equalizer=f=180:t=q:w=1.2:g=4.5,"
        "equalizer=f=3000:t=q:w=1.5:g=2,"
        "acompressor=threshold=-18dB:ratio=3:attack=10:release=100,"
        "loudnorm=I=-14:TP=-1.5:LRA=7"
    )

    segments_meta = []
    all_words = []
    combined_parts = []
    cursor = 0.0

    for sc in SCENES:
        sid = sc["id"]
        raw_mp3 = os.path.join(tmp_dir, f"{sid}_raw.mp3")
        eq_wav = os.path.join(tmp_dir, f"{sid}_eq.wav")
        final_wav = os.path.join(OUT_DIR, f"{sid}.wav")

        print(f"Synthesizing {sid} ({sc['label']})...", flush=True)
        bounds = await synth_scene(sc, raw_mp3)

        # Decode + studio EQ/compression at 48 kHz mono
        run([
            "ffmpeg", "-y", "-v", "error",
            "-i", raw_mp3,
            "-af", studio_af,
            "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le",
            eq_wav,
        ])

        x, sr = wav_read_mono(eq_wav)
        trimmed, lead_s = trim_silence_bounds(x, sr)
        # Apply tiny 4ms edge fades to eliminate clicks
        fade_n = min(int(0.004 * sr), len(trimmed) // 4)
        if fade_n > 0:
            trimmed[:fade_n] *= np.linspace(0.0, 1.0, fade_n)
            trimmed[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)
        wav_write_mono(final_wav, trimmed, sr)

        dur = len(trimmed) / sr
        seg_start = cursor
        seg_end = seg_start + dur

        scene_words = []
        for b in bounds:
            ws = max(0.0, b["start"] - lead_s)
            we = max(ws + 0.04, min(dur, b["end"] - lead_s))
            w_abs = {
                "scene": sid,
                "word": b["word"],
                "start": round(seg_start + ws, 3),
                "end": round(seg_start + we, 3),
                "local_start": round(ws, 3),
                "local_end": round(we, 3),
            }
            scene_words.append(w_abs)
            all_words.append(w_abs)

        segments_meta.append({
            "id": sid,
            "label": sc["label"],
            "file": final_wav,
            "rel_file": f"day6/voiceover/{sid}.wav",
            "duration": round(dur, 4),
            "start": round(seg_start, 4),
            "end": round(seg_end, 4),
            "pause_after": sc["pause"],
            "text": sc["text"],
            "voice": VOICE,
            "rate": RATE,
            "pitch": PITCH,
            "words": scene_words,
        })

        combined_parts.append(trimmed)
        pause_n = int(round(sc["pause"] * sr))
        combined_parts.append(np.zeros(pause_n, dtype=np.float32))
        cursor = seg_end + pause_n / sr
        print(f"  -> {sid}: dur={dur:.3f}s, words={len(scene_words)}, start={seg_start:.3f}s", flush=True)

    # Combine all scenes into voiceover.wav
    combined = np.concatenate(combined_parts)
    total_dur = len(combined) / SR
    combined_wav = os.path.join(OUT_DIR, "voiceover.wav")
    wav_write_mono(combined_wav, combined, SR)

    # Build 2-4 word captions + SRT
    caption_chunks = []
    for seg in segments_meta:
        seg_chunks = build_chunks(seg["words"], max_words=3)
        for c in seg_chunks:
            c["scene"] = seg["id"]
        caption_chunks.extend(seg_chunks)

    # Ensure monotonic non-overlapping SRT times
    for i in range(len(caption_chunks) - 1):
        if caption_chunks[i]["end"] > caption_chunks[i + 1]["start"]:
            caption_chunks[i]["end"] = round(caption_chunks[i + 1]["start"], 3)
        elif caption_chunks[i + 1]["start"] - caption_chunks[i]["end"] < 0.08:
            # Bridge tiny gaps so captions feel continuous like STYLE_BIBLE
            caption_chunks[i]["end"] = round(caption_chunks[i + 1]["start"], 3)

    srt_path = os.path.join(OUT_DIR, "subtitles.srt")
    with open(srt_path, "w", encoding="utf-8") as f:
        for idx, ch in enumerate(caption_chunks, 1):
            f.write(f"{idx}\n{fmt_srt_time(ch['start'])} --> {fmt_srt_time(ch['end'])}\n{ch['text']}\n\n")

    manifest = {
        "provider": "edge-tts",
        "voice": VOICE,
        "rate": RATE,
        "pitch": PITCH,
        "dsp": "studio_eq_comp_loudnorm_-15LUFS",
        "sample_rate": SR,
        "channels": 1,
        "duration": round(total_dur, 4),
        "combined": {
            "file": combined_wav,
            "rel_file": "day6/voiceover/voiceover.wav",
            "duration": round(total_dur, 4),
        },
        "captions": srt_path,
        "segments": segments_meta,
        "caption_chunks": caption_chunks,
    }
    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)

    print(f"\nDONE! Total VO duration: {total_dur:.3f}s | Captions: {len(caption_chunks)}")
    print(f"Manifest: {manifest_path}")
    print(f"SRT: {srt_path}")


if __name__ == "__main__":
    asyncio.run(main())
