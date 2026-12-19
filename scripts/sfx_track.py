"""Synthesize a quiet transition-SFX track that lines up with a film's transitions.

  python3 -I scripts/sfx_track.py <trans.json> <out.wav> [fps=60]

trans.json: {"total": frames, "trans": [{"type", "start", "dur"}, ...]} (frame numbers).
Whips get an airy band-passed noise whoosh peaking at the middle of the move; push / bloom /
iris / dissolve transitions get a softer low swell with a faint shimmer. Everything sits far
under the narration (peaks around -24 dBFS) so it adds motion without competing with the voice.
"""
import json
import sys
import wave

import numpy as np

SR = 48000


def band_noise(n, lo, hi, rng):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    mask = np.clip((fr - lo) / (lo * 0.5), 0, 1) * np.clip((hi - fr) / (hi * 0.3), 0, 1)
    y = np.fft.irfft(X * mask, n)
    return y / (np.max(np.abs(y)) + 1e-9)


def whoosh(dur, rng):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * t) ** 2.2
    # two bands crossfaded = upward filter sweep
    a = band_noise(n, 300, 1800, rng)
    b = band_noise(n, 1200, 6000, rng)
    y = (a * (1 - t) + b * t) * env
    return y


def swell(dur, rng):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * t) ** 1.6
    y = band_noise(n, 80, 700, rng) * env
    shimmer = np.sin(2 * np.pi * (880 + 220 * t) * t * dur) * env * 0.12
    return y + shimmer


def main():
    spec = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    fps = float(sys.argv[3]) if len(sys.argv) > 3 else 60.0
    total = spec["total"] / fps
    L = np.zeros(int(total * SR) + SR)
    R = np.zeros_like(L)
    rng = np.random.default_rng(7)
    for i, t in enumerate(spec["trans"]):
        mid = (t["start"] + t["dur"] / 2) / fps
        if t["type"] == "whip":
            d = 0.62
            y = whoosh(d, rng) * 10 ** (-24 / 20)
            pan = np.linspace(-0.6, 0.6, len(y)) * (1 if i % 2 else -1)
        else:
            d = max(0.8, t["dur"] / fps * 1.3)
            y = swell(d, rng) * 10 ** (-28 / 20)
            pan = np.zeros(len(y))
        s = int((mid - d / 2) * SR)
        if s < 0:
            continue
        L[s : s + len(y)] += y * np.sqrt((1 - pan) / 2) * 1.41
        R[s : s + len(y)] += y * np.sqrt((1 + pan) / 2) * 1.41
    st = np.stack([L, R], 1)
    st = np.clip(st, -1, 1)
    pcm = (st * 32767).astype("<i2")
    with wave.open(out, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    print(f"{out}: {len(spec['trans'])} transitions, {total:.1f} s")


if __name__ == "__main__":
    main()
