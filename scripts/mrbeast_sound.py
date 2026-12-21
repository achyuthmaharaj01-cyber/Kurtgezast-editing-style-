"""Sound for the MrBeast film: a synthesized underscore, ambient beds and selective SFX.

  python3 -I scripts/mrbeast_sound.py <beats.json> <out_dir> [total_frames]

Reuses the synth voices of scripts/putin_sound.py (pads, plucks, thumps, whooshes, cracks, clinks)
with this film's chapter moods (BIBLE §7), beds and story cues. Writes <out_dir>/music.wav and
<out_dir>/sfx.wav; the voice-ducked mix is made with ffmpeg (see NARRATED_FILM.md).
"""
import json
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import putin_sound as ps  # noqa: E402

from putin_sound import (FPS, SR, add, band_noise, bed, chime, clink, crack, db, hit, pluck, rng,  # noqa: E402
                         swell, thump, whoosh, write)

MAJ, MIN = ps.MAJ, ps.MIN
POP = [(0, MAJ), (7, MAJ), (9, MIN), (5, MAJ)]  # I V vi IV
SAD = [(0, MIN), (-4, MAJ), (3, MAJ), (-2, MAJ)]  # i VI III VII

ps.CHAPTERS = [
    (0, dict(key=53, prog=POP, arp=True, pulse=0.12, bright=0.9)),    # hook, F
    (10, dict(key=55, prog=POP, arp=True, pulse=0.0, bright=0.8)),    # origin, G (the acoustic theme)
    (23, dict(key=57, prog=SAD, arp=True, pulse=0.1, bright=0.7)),    # first product, A minor
    (43, dict(key=52, prog=SAD, arp=False, pulse=0.25, bright=0.6)),  # the grind, E minor
    (56, dict(key=53, prog=POP, arp=True, pulse=0.0, bright=1.0)),    # understood, F
    (68, dict(key=55, prog=POP, arp=True, pulse=0.15, bright=0.9)),   # the business, G
    (85, dict(key=50, prog=POP, arp=True, pulse=0.1, bright=0.8)),    # the moat, D
    (111, dict(key=53, prog=POP, arp=True, pulse=0.0, bright=1.0)),   # mid-roll, F
    (112, dict(key=52, prog=SAD, arp=False, pulse=0.3, bright=0.6)),  # the rival, E minor
    (134, dict(key=48, prog=SAD, arp=False, pulse=0.12, bright=0.5)), # first mistake, C minor
    (157, dict(key=48, prog=[(0, MIN), (-4, MAJ), (5, MIN), (7, MAJ)], arp=False, pulse=0.4, bright=0.5)),  # crisis
    (185, dict(key=50, prog=[(0, MIN), (-2, MAJ), (-4, MAJ), (-5, MAJ)], arp=True, pulse=0.25, bright=0.7)),  # modern leader
    (214, dict(key=57, prog=SAD, arp=False, pulse=0.05, bright=0.5)), # controversies
    (230, dict(key=55, prog=POP, arp=True, pulse=0.0, bright=0.9)),   # reflection: the acoustic theme returns
]

ps.BEDS = {
    "wind": {"greenville", "ballfield", "summit", "forest", "street", "studiolot", "storm", "billboard", "campus", "porch", "village"},
    "room": {"bedroom", "office", "boardroom", "lawoffice", "court", "hospital", "kitchen", "living", "school", "lunch", "lab", "memory"},
    "crowd": {"vegas", "arena", "store", "mall", "livestream"},
    "hum": {"screen", "warehouse", "factory", "ghostkitchen", "tower", "foodbank", "booth"},
    "sea": {"ocean", "island"},
}
ps.BED_DB = {"wind": -42, "room": -48, "crowd": -42, "fire": -40, "hum": -44, "sea": -40}


def ticks(buf, t, n=12, gap=0.09, level=-36):
    for s in range(n):
        add(buf, t + s * gap, clink(3600 + 200 * (s % 3)) * db(level), pan=0.2)


def pop_burst(buf, t):
    for s in range(14):
        add(buf, t + s * 0.03 + rng.random() * 0.04, clink(1400 + rng.random() * 2400) * db(-34), pan=rng.random() * 1.2 - 0.6)
    add(buf, t, swell(0.8) * db(-30))


def sfx(beats, total_s):
    buf = np.zeros((2, int((total_s + 2) * SR)), dtype=np.float32)
    bi = {b["id"]: b for b in beats}
    for i, b in enumerate(beats):
        t0, t1 = b["t0"] / FPS, b["t1"] / FPS
        for kind, sets in ps.BEDS.items():
            if b["set"] in sets:
                add(buf, t0, bed(kind, t1 - t0))
        if b["set"] == "counter":
            ticks(buf, t0 + 0.15, n=int(min(18, (t1 - t0) * 5)))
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
    # story cues: (beat id, local frame, kind)
    cues = [
        ("s104.cracked", 12, "crack"), ("s110", 50, "thunder"), ("s115", 70, "crack"), ("s116", 110, "crash"),
        ("s107.grooming", 22, "stamp"), ("s107.though", 40, "stamp"), ("s112", 40, "stamp"),
        ("s120", 30, "cannon"), ("s120", 100, "cannon"), ("s120", 160, "cannon"),
        ("s119.the", 46, "latch"), ("s119.naming", 34, "screws"),
        ("s127", 27, "clap"), ("s127", 57, "clap"), ("s129", 110, "lock"), ("s128", 20, "coins"),
        ("s126.becoming", 40, "confetti"), ("s134.launched", 30, "flash"), ("s134.launched", 80, "flash"), ("s134.launched", 120, "flash"),
        ("s129.teen", 70, "tap"), ("s129.teen", 140, "tap"), ("s143", None, "crashSoft"), ("s143.collided", 30, "tape"),
        ("s144", 0, "globe"), ("s147", 0, "globe"), ("s133.pushed", 0, "rise"), ("s137.raised", 0, "water"),
    ]
    for cid, lf, kind in cues:
        if cid not in bi:
            continue
        b = bi[cid]
        dur_f = b["t1"] - b["t0"]
        if lf is None:
            lf = round(dur_f * 0.55)
        t = (b["t0"] + lf) / FPS
        if kind == "crack":
            add(buf, t, crack(1.6) * db(-24))
        elif kind == "thunder":
            add(buf, t, hit(1.2, 45) * db(-16))
            add(buf, t + 0.05, crack(2.4) * db(-26))
        elif kind == "crash":
            add(buf, t - 0.6, whoosh(0.6) * db(-26), pan=-0.4)
            add(buf, t, hit(0.7, 80) * db(-18))
            add(buf, t + 0.05, crack(0.9) * db(-26))
        elif kind == "crashSoft":
            add(buf, t, hit(0.5, 120) * db(-26))
        elif kind == "stamp":
            add(buf, t, hit(0.35, 140) * db(-22))
        elif kind == "cannon":
            add(buf, t, hit(0.5, 60) * db(-20))
            add(buf, t + 0.02, whoosh(0.7) * db(-28), pan=0.4)
        elif kind == "latch":
            add(buf, t, clink(1800) * db(-26))
        elif kind == "screws":
            for s in range(8):
                add(buf, t + s * 0.12, clink(4200) * db(-40), pan=0.3)
        elif kind == "clap":
            add(buf, t, hit(0.25, 300) * db(-22))
        elif kind == "lock":
            add(buf, t, clink(1500) * db(-24))
            add(buf, t, hit(0.3, 200) * db(-26))
        elif kind == "coins":
            for s in range(60):
                add(buf, t + s * 0.07 + rng.random() * 0.04, clink(2200 + rng.random() * 1400) * db(-34), pan=rng.random() - 0.5)
        elif kind == "confetti":
            pop_burst(buf, t)
        elif kind == "flash":
            add(buf, t, band_noise(int(0.12 * SR), 2000, 8000) * np.exp(-np.arange(int(0.12 * SR)) / 900).astype(np.float32) * db(-30))
        elif kind == "tap":
            add(buf, t, clink(5200) * db(-36))
        elif kind == "tape":
            for s in range(3):
                n = int(0.5 * SR)
                add(buf, t + s * 0.5, band_noise(n, 1500, 6000) * np.linspace(1, 0.2, n).astype(np.float32) * db(-36))
        elif kind == "globe":
            add(buf, t, whoosh(1.4) * db(-26), pan=0.2)
        elif kind == "rise":
            n = int(dur_f / FPS * SR)
            tt = np.linspace(0, 1, n)
            add(buf, t, (band_noise(n, 200, 3000) * tt ** 2).astype(np.float32) * db(-30))
        elif kind == "water":
            for s in range(10):
                add(buf, t + 0.3 + s * 0.35, pluck(84 + (s % 3) * 2, 0.3) * db(-38), pan=0.3)
    return buf


def main():
    beats = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    total = (int(sys.argv[3]) if len(sys.argv) > 3 else beats[-1]["t1"]) / FPS
    write(f"{out}/music.wav", ps.music(beats, total))
    write(f"{out}/sfx.wav", sfx(beats, total))
    print(f"wrote {out}/music.wav and {out}/sfx.wav ({total:.1f} s)")


if __name__ == "__main__":
    main()
