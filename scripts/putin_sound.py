"""Sound for the Putin film: a synthesized underscore, ambient beds and selective SFX.

  python3 -I scripts/putin_sound.py <beats.json> <out_dir> [total_frames]

Writes <out_dir>/music.wav and <out_dir>/sfx.wav (48 kHz stereo, float). The mix itself (music
ducked under the voice with a sidechain compressor, then loudness-normalised to -14 LUFS) is done
by ffmpeg; see the command printed at the end.

Rules (BIBLE §7): the voice is dominant; the underscore follows each chapter's mood; hard cuts are
silent (like the reference); dissolves and globe moves get soft swells and airy whooshes; a few
story actions (cracks, a seal, coins, arrows) get a cue; each set gets a quiet ambient bed.
"""
import json
import sys
import wave

import numpy as np

SR = 48000
FPS = 60.0
rng = np.random.default_rng(11)

# ------------------------------------------------------------------ helpers

def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def band_noise(n, lo, hi):
    x = rng.standard_normal(n)
    X = np.fft.rfft(x)
    fr = np.fft.rfftfreq(n, 1 / SR)
    mask = np.clip((fr - lo) / (lo * 0.5 + 1), 0, 1) * np.clip((hi - fr) / (hi * 0.3), 0, 1)
    y = np.fft.irfft(X * mask, n)
    return (y / (np.max(np.abs(y)) + 1e-9)).astype(np.float32)


def add(buf, start_s, y, pan=0.0):
    """Add mono y into stereo buf at start_s with equal-power pan (-1..1)."""
    i = int(start_s * SR)
    if i >= buf.shape[1] or len(y) == 0:
        return
    j = 0
    if i < 0:
        j, i = -i, 0
    n = min(len(y) - j, buf.shape[1] - i)
    if n <= 0:
        return
    a = (pan + 1) * np.pi / 4
    buf[0, i:i + n] += y[j:j + n] * np.cos(a)
    buf[1, i:i + n] += y[j:j + n] * np.sin(a)


def db(x):
    return 10 ** (x / 20)


# ------------------------------------------------------------------ music
# chapters: (first beat index, mood). Progressions are semitone roots + quality.
MAJ, MIN = (0, 4, 7), (0, 3, 7)
CHAPTERS = [
    (0, dict(key=50, prog=[(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)], arp=False, pulse=0.0, bright=0.6)),   # hook, D minor
    (12, dict(key=57, prog=[(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)], arp=True, pulse=0.0, bright=0.8)),   # Leningrad, A minor
    (35, dict(key=52, prog=[(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)], arp=False, pulse=0.15, bright=0.6)), # Dresden, E minor
    (58, dict(key=50, prog=[(0, MIN), (5, MIN), (-4, MAJ), (-5, MAJ)], arp=False, pulse=0.0, bright=0.6)),  # identity
    (78, dict(key=48, prog=[(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)], arp=False, pulse=0.1, bright=0.5)),  # setback, C minor
    (102, dict(key=53, prog=[(0, MAJ), (7, MAJ), (-3, MIN), (-7, MAJ)], arp=True, pulse=0.0, bright=0.9)),  # understood, F
    (127, dict(key=55, prog=[(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)], arp=True, pulse=0.12, bright=0.8)), # business, G minor
    (157, dict(key=46, prog=[(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)], arp=False, pulse=0.15, bright=0.5)),# moat
    (177, dict(key=50, prog=[(0, MIN), (-4, MAJ), (-2, MAJ), (-5, MAJ)], arp=True, pulse=0.1, bright=0.7)), # global
    (198, dict(key=53, prog=[(0, MAJ), (4, MIN), (5, MAJ), (7, MAJ)], arp=True, pulse=0.0, bright=1.0)),    # midroll, F
    (200, dict(key=52, prog=[(0, MIN), (-4, MAJ), (-7, MIN), (-1, MAJ)], arp=False, pulse=0.3, bright=0.6)),# rupture, E minor
    (222, dict(key=48, prog=[(0, MIN), (-4, MAJ), (5, MIN), (7, MAJ)], arp=False, pulse=0.4, bright=0.5)),  # crisis, C minor
    (253, dict(key=57, prog=[(0, MIN), (5, MIN), (7, MAJ), (0, MIN)], arp=False, pulse=0.1, bright=0.5)),   # today, A minor
    (266, dict(key=50, prog=[(0, MIN), (3, MAJ), (5, MIN), (7, MAJ)], arp=False, pulse=0.15, bright=0.6)),  # legacy
    (279, dict(key=53, prog=[(0, MAJ), (-3, MIN), (-7, MAJ), (-5, MAJ)], arp=True, pulse=0.0, bright=0.9)), # reflect, F
]
CHORD_S = 5.0
TEMPO = 76.0


def pad_chord(root, qual, dur, bright):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    y = np.zeros(n, dtype=np.float32)
    notes = [root + q for q in qual] + [root + 12]
    for k, m in enumerate(notes):
        f = mtof(m)
        for det in (-0.0018, 0.0018):
            ph = 2 * np.pi * f * (1 + det) * t + k
            y += (np.sin(ph) + 0.28 * bright * np.sin(2 * ph) + 0.1 * bright * np.sin(3 * ph)).astype(np.float32)
    # bass: root an octave down, sine
    y += 1.4 * np.sin(2 * np.pi * mtof(root - 12) * t).astype(np.float32)
    att, rel = 1.4, 1.6
    env = np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
    env = np.clip(env, 0, 1) ** 1.5
    lfo = 1 + 0.08 * np.sin(2 * np.pi * 0.11 * t)
    return y * env * lfo


def pluck(m, dur=0.9):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = mtof(m)
    env = np.exp(-t * 5.0) * np.minimum(1, t / 0.004)
    return ((np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)) * env).astype(np.float32)


def thump(dur=0.45):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float32) / SR
    f = 46 + 50 * np.exp(-t * 18)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) * np.exp(-t * 7)).astype(np.float32)


def music(beats, total_s):
    buf = np.zeros((2, int((total_s + 2) * SR)), dtype=np.float32)
    starts = [beats[c[0]]["t0"] / FPS for c in CHAPTERS] + [total_s]
    for ci, (bi, mood) in enumerate(CHAPTERS):
        a, b = starts[ci], starts[ci + 1]
        a0 = max(0.0, a - 1.5)
        b1 = b + 1.5 if ci < len(CHAPTERS) - 1 else total_s + 1
        L = b1 - a0
        ch = np.zeros((2, int(L * SR) + SR), dtype=np.float32)
        # pads
        k = 0
        t = 0.0
        while t < L:
            off, qual = mood["prog"][k % len(mood["prog"])]
            root = mood["key"] + off
            while root > 57:
                root -= 12
            seg = pad_chord(root, qual, CHORD_S + 1.6, mood["bright"]) * 0.05
            add(ch, t, seg, pan=-0.25 if k % 2 else 0.25)
            # arpeggio: chord tones up an octave, eighth notes
            if mood["arp"]:
                step = 60.0 / TEMPO / 2
                tones = [root + 12 + q for q in qual] + [root + 24]
                for s in range(int(CHORD_S / step)):
                    m = tones[[0, 1, 2, 3, 2, 1][s % 6]]
                    add(ch, t + s * step, pluck(m) * 0.045, pan=0.4 if s % 2 else -0.4)
            # pulse: a soft heartbeat on beats 1 and 3
            if mood["pulse"] > 0:
                beat = 60.0 / TEMPO
                for s in range(int(CHORD_S / beat)):
                    if s % 2 == 0:
                        add(ch, t + s * beat, thump() * 0.32 * mood["pulse"])
            t += CHORD_S
            k += 1
        # chapter fades
        n = ch.shape[1]
        tt = np.arange(n) / SR
        fade = np.clip(tt / 3.0, 0, 1) * np.clip((L - tt) / 3.0, 0, 1)
        if ci == 0:
            fade = np.clip(tt / 2.0, 0, 1) * np.clip((L - tt) / 3.0, 0, 1)
        if ci == len(CHAPTERS) - 1:
            fade = np.clip(tt / 3.0, 0, 1) * np.clip((L - tt) / 5.0, 0, 1)
        ch *= fade.astype(np.float32)
        i = int(a0 * SR)
        m = min(n, buf.shape[1] - i)
        buf[:, i:i + m] += ch[:, :m]
    # level: -24 dBFS RMS
    rms = np.sqrt(np.mean(buf ** 2) + 1e-12)
    buf *= db(-24) / rms
    return buf


# ------------------------------------------------------------------ sfx
BEDS = {
    "wind": {"kremlin_ext", "snow_square", "colony", "window", "square", "monument", "leningrad", "station", "steppe", "trenches", "crimea", "caucasus", "road", "runway", "rostov", "skyline"},
    "room": {"kremlin_office", "kremlin_corridor", "hall", "conference", "press", "parliament", "banquet", "library", "smolny", "lgd_office", "dresden_office", "university", "classroom", "school", "living", "kommunalka", "cell", "theater", "cinema"},
    "crowd": {"maidan", "polling", "stadium"},
    "fire": {"basement"},
    "hum": {"factory", "oilfield", "tvwall", "tv"},
    "sea": {"barents"},
}
BED_DB = {"wind": -40, "room": -46, "crowd": -40, "fire": -38, "hum": -42, "sea": -40}


def bed(kind, dur):
    n = int(dur * SR)
    if n < 10:
        return np.zeros(0, dtype=np.float32)
    t = np.arange(n) / SR
    if kind == "wind":
        y = band_noise(n, 200, 1400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.17 * t + rng.random() * 6))
    elif kind == "room":
        y = band_noise(n, 40, 300)
    elif kind == "crowd":
        y = band_noise(n, 300, 2500) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.6 * t)) * (0.8 + 0.2 * band_noise(n, 1, 6))
    elif kind == "fire":
        y = band_noise(n, 80, 600) * 0.5
        for _ in range(int(dur * 14)):
            p = rng.integers(0, max(1, n - 400))
            y[p:p + 200] += (rng.standard_normal(200) * np.exp(-np.arange(200) / 40)).astype(np.float32) * 1.5
    elif kind == "hum":
        y = (0.6 * np.sin(2 * np.pi * 60 * t) + 0.3 * np.sin(2 * np.pi * 120 * t)).astype(np.float32) * 0.5 + band_noise(n, 80, 500) * 0.5
    else:  # sea
        y = band_noise(n, 100, 900) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.12 * t) ** 2)
    fade = np.minimum(1, np.minimum(t / 0.08, (dur - t) / 0.08))
    y = y.astype(np.float32) * fade.astype(np.float32)
    rms = np.sqrt(np.mean(y ** 2) + 1e-12)
    return y / rms * db(BED_DB[kind])


def whoosh(dur):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * t) ** 2.2
    a, b = band_noise(n, 300, 1800), band_noise(n, 1200, 6000)
    return ((a * (1 - t) + b * t) * env).astype(np.float32)


def swell(dur):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    env = np.sin(np.pi * t) ** 1.6
    return (band_noise(n, 80, 700) * env + np.sin(2 * np.pi * (660 + 220 * t) * t * dur) * env * 0.1).astype(np.float32)


def hit(dur=0.5, f0=90):
    n = int(dur * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * np.cumsum(f0 + 120 * np.exp(-t * 30)) / SR) * np.exp(-t * 9)
    click = band_noise(n, 1500, 7000) * np.exp(-t * 60)
    return (body + 0.5 * click).astype(np.float32)


def crack(dur):
    n = int(dur * SR)
    y = np.zeros(n, dtype=np.float32)
    k = int(dur * 30)
    for i in range(k):
        p = int((i / k) ** 0.8 * (n - 600)) + rng.integers(0, 300)
        L = 300 + rng.integers(0, 300)
        y[p:p + L] += (rng.standard_normal(L) * np.exp(-np.arange(L) / (40 + rng.integers(0, 60)))).astype(np.float32) * (0.5 + rng.random())
    y += band_noise(n, 60, 260) * 0.25 * np.linspace(0.2, 1, n).astype(np.float32)
    return y


def clink(f=2600):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    return ((np.sin(2 * np.pi * f * t) + 0.6 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t * 18)).astype(np.float32)


def chime(dur=1.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    return sum(np.sin(2 * np.pi * mtof(m) * t) * np.exp(-t * (2.5 + j)) for j, m in enumerate([81, 88, 93])).astype(np.float32) / 3


def sfx(beats, total_s):
    buf = np.zeros((2, int((total_s + 2) * SR)), dtype=np.float32)
    bi = {b["id"]: b for b in beats}
    for i, b in enumerate(beats):
        t0, t1 = b["t0"] / FPS, b["t1"] / FPS
        # ambient bed for the set
        for kind, sets in BEDS.items():
            if b["set"] in sets:
                add(buf, t0, bed(kind, t1 - t0))
        if i == 0:
            continue
        tr = b["trans"]
        if tr == "GLOBE":
            add(buf, t0 - 0.35, whoosh(0.9) * db(-22), pan=-0.2)
        elif tr in ("DISSOLVE", "FADE"):
            add(buf, t0 - 0.6, swell(1.4) * db(-28))
        elif tr == "MATCH":
            add(buf, t0, chime() * db(-34), pan=0.3)
        elif tr == "SNAP":
            add(buf, t0, hit(0.6, 70) * db(-20))
    # story cues (beat id, local frame, kind)
    cues = [
        ("s36", 10, "crack"), ("s152", 10, "crack"), ("s170.deepest", 0, "crack"), ("s170", 20, "crackLow"),
        ("s161.issued", 46, "hit"), ("s153.official", 6, "tick"),
        ("s158.straining", 8, "tear"), ("s158.straining", 30, "coins"),
        ("s163.defended", 20, "arrow"), ("s163.defended", 48, "arrow"), ("s163.defended", 74, "arrow"), ("s163.defended", 102, "arrow"), ("s163.defended", 126, "arrow"),
        ("s155", 0, "tape"), ("s137", 0, "rollback"), ("s165", 6, "pages"),
    ]
    for cid, lf, kind in cues:
        if cid not in bi:
            continue
        b = bi[cid]
        t = (b["t0"] + lf) / FPS
        dur = (b["t1"] - b["t0"] - lf) / FPS
        if kind == "crack":
            add(buf, t, crack(min(dur, 3.0)) * db(-24))
        elif kind == "crackLow":
            add(buf, t, crack(2.0) * db(-30))
        elif kind == "hit":
            add(buf, t, hit(0.5, 110) * db(-20))
        elif kind == "tick":
            for s in range(10):
                add(buf, t + s * 0.12, clink(3800) * db(-36), pan=0.2)
        elif kind == "tear":
            add(buf, t, crack(0.6) * db(-26))
        elif kind == "coins":
            for s in range(18):
                add(buf, t + s * 0.045 + rng.random() * 0.03, clink(2200 + rng.random() * 1400) * db(-30), pan=rng.random() - 0.5)
        elif kind == "arrow":
            add(buf, t - 0.5, whoosh(0.5) * db(-32), pan=0.6)
            add(buf, t, hit(0.35, 160) * db(-24), pan=-0.1)
        elif kind == "tape":
            add(buf, t + 0.5, band_noise(int(0.7 * SR), 1500, 6000) * np.linspace(1, 0.2, int(0.7 * SR)).astype(np.float32) * db(-34))
        elif kind == "rollback":
            for s in range(8):
                add(buf, t + 1.0 + s * 0.11, clink(1800) * db(-34))
        elif kind == "pages":
            for s in range(6):
                add(buf, t + s * 0.2, swell(0.4) * db(-32), pan=(s % 2) * 0.6 - 0.3)
    return buf


def write(path, buf):
    peak = np.max(np.abs(buf))
    if peak > 0.98:
        buf = buf / peak * 0.98
    pcm = (np.clip(buf, -1, 1) * 32767).astype(np.int16).T.copy()
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    beats = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    total = (int(sys.argv[3]) if len(sys.argv) > 3 else beats[-1]["t1"]) / FPS
    write(f"{out}/music.wav", music(beats, total))
    write(f"{out}/sfx.wav", sfx(beats, total))
    print(f"wrote {out}/music.wav and {out}/sfx.wav ({total:.1f} s)")


if __name__ == "__main__":
    main()
