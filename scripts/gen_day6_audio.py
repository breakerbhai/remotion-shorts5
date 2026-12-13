#!/usr/bin/env python3
"""
Synthesize balanced SFX + ducked background music bed (pure numpy + ffmpeg) and
mix with the 7-scene Hindi voiceover into public/day6/master_audio.wav (87.500s, 48kHz stereo).
"""
import json
import os
import subprocess
import wave
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
VO_WAV = os.path.join(ROOT, "public", "day6", "voiceover", "voiceover.wav")
MANIFEST = os.path.join(ROOT, "public", "day6", "voiceover", "manifest.json")
OUT_RAW = os.path.join(ROOT, "public", "day6", "master_raw.wav")
OUT_FINAL = os.path.join(ROOT, "public", "day6", "master_audio.wav")

SR = 48000
DUR = 78.500  # 1884 frames @ 24 fps
N = int(round(DUR * SR))


def dbg(db):
    return 10.0 ** (db / 20.0)


def read_mono(path):
    with wave.open(path, "rb") as w:
        sr = w.getframerate()
        n = w.getnframes()
        ch = w.getnchannels()
        raw = w.readframes(n)
    assert sr == SR, f"Expected {SR}, got {sr}"
    x = np.frombuffer(raw, np.int16).astype(np.float64) / 32768.0
    if ch > 1:
        x = x.reshape(-1, ch).mean(axis=1)
    return x


def write_stereo(path, st):
    st = np.clip(st, -0.99, 0.99)
    inter = np.empty((st.shape[1], 2), dtype=np.int16)
    inter[:, 0] = (st[0] * 32767.0).astype(np.int16)
    inter[:, 1] = (st[1] * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(inter.tobytes())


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
    gl, gr = gain * np.cos(ang), gain * np.sin(ang)
    seg = sig[s0: s0 + cnt]
    buf[0, b0: b0 + cnt] += seg * gl
    buf[1, b0: b0 + cnt] += seg * gr


def one_pole_lp(x, fc):
    a = np.exp(-2.0 * np.pi * fc / SR)
    y = np.empty_like(x)
    cur = 0.0
    for i in range(len(x)):
        cur = (1.0 - a) * x[i] + a * cur
        y[i] = cur
    return y


# ---------------- SFX Synthesizers ----------------
def sfx_whoosh(dur=0.28, f0=220, f1=980):
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(11)
    noise = rng.standard_normal(len(t))
    # simple moving average coloration + sweep sine body
    env = np.sin(np.pi * (t / dur)) ** 1.6
    freq = f0 + (f1 - f0) * (t / dur)
    tone = np.sin(2 * np.pi * np.cumsum(freq) / SR) * 0.35
    return (one_pole_lp(noise, 1400) * 0.45 + tone) * env


def sfx_pop(f=520, dur=0.09):
    t = np.arange(int(dur * SR)) / SR
    freq = f * np.exp(-t * 18) + 180
    env = np.exp(-t * 42)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * env


def sfx_coin(f=1950, dur=0.35):
    t = np.arange(int(dur * SR)) / SR
    sig = 0.6 * np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.52 * t)
    return sig * np.exp(-t * 11) * np.minimum(1.0, t / 0.004)


def sfx_stamp_thud():
    dur = 0.32
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(22)
    body = np.sin(2 * np.pi * np.cumsum(145 * np.exp(-t * 22) + 48) / SR) * np.exp(-t * 14)
    snap = one_pole_lp(rng.standard_normal(len(t)), 2400) * np.exp(-t * 55)
    return 0.85 * body + 0.4 * snap


def sfx_staple():
    dur = 0.08
    t = np.arange(int(dur * SR)) / SR
    rng = np.random.default_rng(33)
    click = rng.standard_normal(len(t)) * np.exp(-t * 95)
    ping = np.sin(2 * np.pi * 1100 * t) * np.exp(-t * 45)
    return 0.65 * click + 0.35 * ping


def sfx_clock_tick():
    dur = 0.045
    t = np.arange(int(dur * SR)) / SR
    return (np.sin(2 * np.pi * 1650 * t) + 0.5 * np.sin(2 * np.pi * 3100 * t)) * np.exp(-t * 110)


def sfx_toto_horn():
    dur = 0.42
    t = np.arange(int(dur * SR)) / SR
    b1 = ((t >= 0.0) & (t < 0.13)).astype(float)
    b2 = ((t >= 0.18) & (t < 0.38)).astype(float)
    env = one_pole_lp(b1 + b2, 90)
    tone = 0.65 * np.sin(2 * np.pi * 587 * t) + 0.35 * np.sin(2 * np.pi * 740 * t)
    return tone * env * 0.7


def sfx_bass_drop():
    dur = 0.65
    t = np.arange(int(dur * SR)) / SR
    freq = 160 * np.exp(-t * 3.8) + 38
    env = np.minimum(1.0, t / 0.01) * np.exp(-t * 3.5)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * env


def sfx_sparkle():
    dur = 0.75
    t = np.arange(int(dur * SR)) / SR
    sig = np.zeros_like(t)
    for idx, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
        dt = np.maximum(0.0, t - idx * 0.06)
        mask = (t >= idx * 0.06).astype(float)
        sig += mask * np.sin(2 * np.pi * f * dt) * np.exp(-dt * 8.0) * 0.35
    return sig


def sfx_chime(f0=784, f1=1046.5):
    dur = 0.55
    t = np.arange(int(dur * SR)) / SR
    s1 = np.sin(2 * np.pi * f0 * t) * np.exp(-t * 7.5)
    dt = np.maximum(0.0, t - 0.1)
    s2 = (t >= 0.1).astype(float) * np.sin(2 * np.pi * f1 * dt) * np.exp(-dt * 6.5)
    return 0.55 * s1 + 0.65 * s2


# ---------------- Music Bed ----------------
def build_music():
    bed = np.zeros((2, N), dtype=np.float64)
    beat = 60.0 / 104.0  # 104 BPM (~0.577s per beat)
    half = beat * 0.5

    # Chord progressions per section (MIDI notes)
    def prog_at(t):
        if t < 7.7:     return [57, 60, 64, 67]   # Am7 (hook tension)
        if t < 21.0:    return [53, 57, 60, 64]   # Fmaj7 (morning work)
        if t < 33.2:    return [55, 59, 62, 67]   # G6 (toto & paratha)
        if t < 48.5:    return [52, 55, 59, 64]   # Em7 (janipur twist)
        if t < 51.5:    return None               # pause-world silence!
        if t < 62.1:    return [57, 60, 64, 69]   # Am / C (debate CTA)
        return [53, 57, 60, 67]                   # warm Fmaj9 (6 PM golden finish + outro)

    def pluck(midi, dur=0.38):
        f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
        t = np.arange(int(dur * SR)) / SR
        sig = 0.7 * np.sin(2 * np.pi * f * t) + 0.22 * np.sin(4 * np.pi * f * t) * np.exp(-t * 14)
        return sig * np.minimum(1.0, t / 0.005) * np.exp(-t * 7.5)

    def bass_note(midi, dur=0.48):
        f = 440.0 * (2.0 ** ((midi - 69) / 12.0))
        t = np.arange(int(dur * SR)) / SR
        sig = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(4 * np.pi * f * t)
        return sig * np.minimum(1.0, t / 0.01) * np.exp(-t * 4.5)

    rng = np.random.default_rng(77)
    step = 0
    t_cur = 0.0
    while t_cur < DUR - 0.3:
        ch = prog_at(t_cur)
        if ch is not None:
            # bass on beats 0, 2, 3
            if step % 2 == 0:
                place(bed, bass_note(ch[0] - 12), t_cur, gain=0.14, pan=0.0)
            # warm marimba arpeggio pluck
            note = ch[(step * 3 + 1) % len(ch)] + (12 if step % 4 == 2 else 0)
            pan = -0.22 if step % 2 == 0 else 0.22
            place(bed, pluck(note), t_cur, gain=0.095, pan=pan)
            # soft light brush tick on off-beats
            if step % 2 == 1:
                tick = rng.standard_normal(int(0.03 * SR)) * np.exp(-np.arange(int(0.03 * SR)) / SR * 120)
                place(bed, tick, t_cur, gain=0.025, pan=0.15)
        step += 1
        t_cur = step * half

    return bed


def main():
    vo = read_mono(VO_WAV)
    manifest = json.load(open(MANIFEST, encoding="utf-8"))
    voice_st = np.zeros((2, N), dtype=np.float64)
    n_vo = min(N, len(vo))
    voice_st[0, :n_vo] = vo[:n_vo]
    voice_st[1, :n_vo] = vo[:n_vo]

    # Build speech ducking envelope from word spans
    ctrl_hz = 200
    nc = int(DUR * ctrl_hz) + 4
    active = np.zeros(nc)
    for seg in manifest["segments"]:
        for w in seg["words"]:
            i0 = max(0, int((w["start"] - 0.06) * ctrl_hz))
            i1 = min(nc, int((w["end"] + 0.12) * ctrl_hz))
            active[i0:i1] = 1.0
    env = np.zeros(nc)
    e = 0.0
    ka, kr = 1.0 - np.exp(-1.0 / (0.06 * ctrl_hz)), 1.0 - np.exp(-1.0 / (0.40 * ctrl_hz))
    for i in range(nc):
        tgt = active[i]
        e += (tgt - e) * (ka if tgt > e else kr)
        env[i] = e
    duck = np.interp(np.arange(N) / SR, np.arange(nc) / ctrl_hz, dbg(-4.5) * env + (1.0 - env) * 1.0)

    music = build_music() * dbg(-10.5) * duck
    # Fade music smoothly at very end
    tail = int(1.2 * SR)
    music[:, -tail:] *= np.linspace(1.0, 0.0, tail)

    # Synthesize balanced SFX
    sfx = np.zeros((2, N), dtype=np.float64)
    place(sfx, sfx_coin(1850), 0.35, gain=0.28, pan=-0.25)
    place(sfx, sfx_coin(2200), 2.35, gain=0.25, pan=0.25)
    place(sfx, sfx_whoosh(0.24, 240, 950), 7.55, gain=0.35, pan=0.0)
    for tt in [9.9, 10.6, 11.3, 12.0]:
        place(sfx, sfx_clock_tick(), tt, gain=0.16, pan=0.05)
    for tt in [12.5, 13.3, 14.0, 14.6]:
        place(sfx, sfx_staple(), tt, gain=0.22, pan=-0.2)
    place(sfx, sfx_pop(460), 16.15, gain=0.26, pan=0.2)
    place(sfx, sfx_stamp_thud(), 23.48, gain=0.52, pan=0.0)
    place(sfx, sfx_whoosh(0.22, 300, 820), 25.45, gain=0.28, pan=-0.2)
    place(sfx, sfx_toto_horn(), 25.85, gain=0.26, pan=0.1)
    place(sfx, sfx_chime(880, 1174), 29.05, gain=0.22, pan=0.0)
    place(sfx, sfx_whoosh(0.22, 220, 740), 33.15, gain=0.25, pan=0.0)
    place(sfx, sfx_bass_drop(), 48.50, gain=0.55, pan=0.0)
    place(sfx, sfx_pop(620), 51.80, gain=0.32, pan=0.0)
    for k in range(5):
        place(sfx, sfx_clock_tick(), 53.2 + k * 0.26, gain=0.14, pan=0.1)
    place(sfx, sfx_chime(659, 987), 62.10, gain=0.28, pan=0.0)
    place(sfx, sfx_sparkle(), 64.20, gain=0.34, pan=0.15)
    place(sfx, sfx_pop(380), 74.45, gain=0.28, pan=-0.15)
    place(sfx, sfx_chime(784, 1318.5), 82.80, gain=0.32, pan=0.0)

    # Mix all stems (keep voice crystal-clear on top)
    mix = voice_st * 1.0 + music + sfx * dbg(-5.0)
    # Soft safety limiter pre-loudnorm
    peak = np.max(np.abs(mix))
    if peak > 0.95:
        mix *= 0.95 / peak
    write_stereo(OUT_RAW, mix)

    # Final broadcast loudness normalize (-14 LUFS, -1.2 dBTP)
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", OUT_RAW,
        "-af", "loudnorm=I=-14:TP=-1.2:LRA=4",
        "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le",
        OUT_FINAL,
    ], check=True)
    os.remove(OUT_RAW)
    print(f"Wrote {OUT_FINAL} ({DUR:.2f}s, 48kHz stereo)")


if __name__ == "__main__":
    main()
