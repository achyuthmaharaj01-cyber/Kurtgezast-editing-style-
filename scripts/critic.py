#!/usr/bin/env python3
"""Taste critic, automated half. Scores a rendered video against the reference fingerprint
(DESIGN_BIBLE §1) and writes a report + contact sheets for the visual (rubric) half.

Usage: python3 -I scripts/critic.py out/film.mp4 [--refs analysis] [--out critique/<name>]

Checks
  1. hard cuts        any single-frame scene jump (score spike with calm neighbours)  -> FAIL
  2. smoothness       duplicate / frozen frames, judder (alternating diffs), fps == 60
  3. motion life      share of frames with motion (target >= 0.98), longest still run
  4. pacing           longest stretch without a significant visual change (target <= 2.5 s)
  5. surface          outline ratio, soft-gradient share, grain, edge density, negative space
  6. palette          mean Lab distance of frame palettes to the bible palette, saturation,
                      accents per frame, value contrast
  7. transitions      every scene change must span >= 10 frames (soft) at 60 fps
Outputs: report.md, metrics.json, sheet_overview.jpg, sheet_transitions_*.jpg
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.path.insert(0, str(Path(__file__).resolve().parent))
from analyze_refs import frame_palette, surface_metrics, probe  # noqa: E402

BIBLE_PALETTE = [
    "#1F1511", "#EEA06E", "#DEA78B", "#C79877", "#936C53", "#F4EFE6", "#6E86A6", "#3C281F",
    "#B5AA8B", "#EAE0D0", "#765138", "#6B492F", "#72503D", "#4E3A30", "#3A2520", "#525051",
    "#5B6176", "#98B5D3", "#B0C2CF", "#95A7BF", "#83968F", "#8FA0A2", "#425C47", "#3C6D42",
    "#738059", "#6E705B", "#5A9A5E", "#9C7E55", "#84684F", "#BD9253", "#F6E3CA", "#D9CAB3",
    "#8B2E29", "#993C32", "#9E4830", "#202550", "#252C42", "#0F121F", "#1C6997", "#E05927",
    "#F0B36E", "#828477", "#996F51", "#4A4C51", "#AB9882", "#BCAF9D", "#DBAB8D", "#2E3566",
]

TARGETS = {
    "share_frames_with_motion": (0.98, None),
    "outline_ratio": (None, 0.04),
    "soft_gradient_share": (0.26, 0.42),
    "edge_density": (0.010, 0.045),
    "grain_std": (1.0, 2.4),
    "negative_space_ratio": (0.18, 0.45),
    "palette_mean_dE": (None, 14.0),
    "max_static_run_s": (None, 0.5),
    "longest_calm_s": (None, 2.5),
    "hard_cuts": (None, 0),
    "duplicate_frame_share": (None, 0.02),
    "judder_score": (None, 0.25),
}


def hex2lab(h):
    rgb = np.uint8([[[int(h[5:7], 16), int(h[3:5], 16), int(h[1:3], 16)]]])  # BGR
    return cv2.cvtColor(rgb, cv2.COLOR_BGR2LAB)[0, 0].astype(np.float32) * [100 / 255, 1, 1] - [0, 128, 128]


BIBLE_LAB = np.array([hex2lab(h) for h in BIBLE_PALETTE])


def frame_iter(path, scale=(320, 180)):
    cap = cv2.VideoCapture(str(path))
    i = 0
    while True:
        ok, f = cap.read()
        if not ok:
            break
        yield i, f, cv2.resize(f, scale, interpolation=cv2.INTER_AREA)
        i += 1
    cap.release()


def font(sz):
    for c in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]:
        if Path(c).exists():
            return ImageFont.truetype(c, sz)
    return ImageFont.load_default()


def verdict(name, val):
    lo, hi = TARGETS[name]
    ok = (lo is None or val >= lo) and (hi is None or val <= hi)
    return "PASS" if ok else "FAIL"


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--out", default=None)
    ap.add_argument("--dump", action="store_true", help="also save per-frame measurements (frames.npz) for scripts/director.py")
    a = ap.parse_args()
    vid = Path(a.video)
    out = Path(a.out or f"critique/{vid.stem}")
    out.mkdir(parents=True, exist_ok=True)
    pr = probe(vid)
    fps = pr["fps"]

    diffs, hists, samples, greys = [], [], [], []
    prev = None
    prev_h = None
    sample_every = int(round(fps * 1.0))
    for i, full, small in frame_iter(vid):
        g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY).astype(np.float32)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        h = cv2.calcHist([hsv], [0, 1, 2], None, [12, 6, 6], [0, 180, 0, 256, 0, 256]).flatten()
        h /= h.sum() + 1e-9
        diffs.append(0.0 if prev is None else float(np.abs(g - prev).mean()))
        greys.append(float(g.mean()))
        hists.append(0.0 if prev_h is None else float(0.5 * np.abs(h - prev_h).sum()))
        prev, prev_h = g, h
        if i % sample_every == sample_every // 2:
            samples.append((i, full))
    d = np.array(diffs)
    hd = np.array(hists)
    n = len(d)

    # 1. hard cuts: histogram jump that is >6x the local median and > 0.25 absolute, in ONE frame,
    # AND a real pixel jump (mean grey change > 2.5 and > 4x local median). Without the pixel test,
    # dark flat scenes give false cuts: a 1/255 drift moves a big flat area across a histogram bin edge.
    cuts = []
    for i in range(2, n - 2):
        loc = np.median(np.r_[hd[max(0, i - 8):i - 1], hd[i + 2:i + 9]])
        dloc = np.median(np.r_[d[max(0, i - 8):i - 1], d[i + 2:i + 9]])
        if d[i] < 2.5 or d[i] < 4 * max(dloc, 0.3):
            continue
        if hd[i] > 0.25 and hd[i] > 6 * max(loc, 0.01) and hd[i - 1] < hd[i] * 0.35 and hd[i + 1] < hd[i] * 0.35:
            cuts.append({"frame": i, "t": round(i / fps, 3), "jump": round(float(hd[i]), 3)})

    # 2. smoothness
    dup = float((d[1:] < 0.02).mean())
    # judder: alternating big/small diffs during motion
    mov = d > 0.3
    alt = np.abs(np.diff(d))
    judder = float(np.median(alt[mov[1:]] / (d[1:][mov[1:]] + 1e-6))) if mov.sum() > 10 else 0.0
    # 3. motion life
    sm = np.convolve(d, np.ones(3) / 3, mode="same")
    moving = sm > 0.03
    runs, r = [], 0
    for m in moving:
        r = 0 if m else r + 1
        runs.append(r)
    max_static = max(runs) / fps if runs else 0
    # 4. pacing: longest window where cumulative visual change stays tiny
    win = int(fps * 0.5)
    energy = np.convolve(d, np.ones(win), mode="same") / win
    calm = energy < max(0.15, np.percentile(energy, 15))
    runs, r = [], 0
    for c in calm:
        r = r + 1 if c else 0
        runs.append(r)
    longest_calm = max(runs) / fps if runs else 0
    calm_end = int(np.argmax(runs)) if runs else 0
    longest_calm_at = round((calm_end - (max(runs) if runs else 0) + 1) / fps, 2)

    # 5 & 6. surface + palette on 1 fps samples
    surf, pals = [], []
    for i, f in samples:
        surf.append(surface_metrics(f))
        cols = frame_palette(f)
        labs = np.array([hex2lab(c["hex"]) for c in cols])
        dE = np.sqrt(((labs[:, None, :] - BIBLE_LAB[None]) ** 2).sum(-1)).min(1)
        w = np.array([c["share"] for c in cols])
        pals.append({"frame": i, "dE": float((dE * w).sum() / w.sum()), "accents": sum(c["role"] == "accent" for c in cols),
                     "sat": float(np.average([c["s"] for c in cols], weights=w)), "worst": cols[int(np.argmax(dE))]["hex"]})
    agg = {k: float(np.median([s[k] for s in surf])) for k in ["edge_density", "outline_ratio", "grain_std", "soft_gradient_share", "negative_space_ratio"]}

    # 7. transitions: spans of elevated histogram change (soft scene changes)
    trans, i = [], 0
    thr = 0.06
    while i < n:
        if hd[i] > thr:
            j = i
            while j < n and hd[j] > thr * 0.5:
                j += 1
            # a scene change also moves pixels (bin-edge flicker in flat dark areas does not)
            if hd[i:j].sum() > 0.6 and d[i:j].mean() > 1.5:
                trans.append({"start": round(i / fps, 2), "frames": j - i})
            i = j
        else:
            i += 1
    short_trans = [t for t in trans if t["frames"] < 10]

    m = {
        "video": str(vid), "fps": fps, "frames": n, "duration_s": round(n / fps, 2),
        "hard_cuts": len(cuts), "cut_list": cuts,
        "duplicate_frame_share": round(dup, 4), "judder_score": round(judder, 3),
        "share_frames_with_motion": round(float(moving.mean()), 4),
        "max_static_run_s": round(max_static, 2), "longest_calm_s": round(longest_calm, 2), "longest_calm_at_s": longest_calm_at,
        **{k: round(v, 4) for k, v in agg.items()},
        "palette_mean_dE": round(float(np.mean([p["dE"] for p in pals])), 2),
        "palette_worst_frames": sorted(pals, key=lambda p: -p["dE"])[:5],
        "median_saturation": round(float(np.median([p["sat"] for p in pals])), 3),
        "max_accents_in_a_frame": int(max(p["accents"] for p in pals)) if pals else 0,
        "soft_transitions": trans, "transitions_shorter_than_10f": short_trans,
    }
    (out / "metrics.json").write_text(json.dumps(m, indent=2))
    if a.dump:
        np.savez_compressed(out / "frames.npz", d=d, hd=hd, grey=np.array(greys), fps=fps)

    # contact sheets
    tiles = [Image.fromarray(cv2.cvtColor(cv2.resize(f, (384, 216)), cv2.COLOR_BGR2RGB)) for _, f in samples]
    cols = 6
    rows = (len(tiles) + cols - 1) // cols
    sheet = Image.new("RGB", (384 * cols, 236 * rows), (16, 16, 16))
    dr = ImageDraw.Draw(sheet)
    for k, (t, (fi, _)) in enumerate(zip(tiles, samples)):
        x, y = (k % cols) * 384, (k // cols) * 236
        sheet.paste(t, (x, y + 20))
        dr.text((x + 4, y + 2), f"{fi / fps:.1f}s  f{fi}", fill=(255, 220, 80), font=font(14))
    sheet.save(out / "sheet_overview.jpg", quality=88)
    cap = cv2.VideoCapture(str(vid))
    for k, t in enumerate(trans[:12]):
        f0 = int(t["start"] * fps) - 6
        span = max(t["frames"] + 12, 16)
        idx = [f0 + int(j * span / 7) for j in range(8)]
        ims = []
        for fi in idx:
            cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, fi))
            ok, f = cap.read()
            if ok:
                ims.append(Image.fromarray(cv2.cvtColor(cv2.resize(f, (320, 180)), cv2.COLOR_BGR2RGB)))
        s2 = Image.new("RGB", (320 * len(ims), 200), (16, 16, 16))
        for j, im in enumerate(ims):
            s2.paste(im, (j * 320, 20))
            ImageDraw.Draw(s2).text((j * 320 + 4, 2), f"f{idx[j]}", fill=(255, 255, 255), font=font(14))
        s2.save(out / f"sheet_transition_{k + 1:02d}.jpg", quality=88)
    cap.release()

    # report
    lines = [f"# Critic report: `{vid.name}`", "", f"{n} frames @ {fps} fps ({n / fps:.1f} s)", "",
             "| Check | Value | Target | Verdict |", "|---|---|---|---|"]
    for k in TARGETS:
        lo, hi = TARGETS[k]
        tgt = (f">= {lo}" if lo is not None else "") + (" & " if lo is not None and hi is not None else "") + (f"<= {hi}" if hi is not None else "")
        lines.append(f"| {k} | {m[k]} | {tgt} | {verdict(k, m[k])} |")
    lines.append(f"| fps | {fps} | 60 | {'PASS' if abs(fps - 60) < 0.01 else 'FAIL'} |")
    lines.append(f"| soft transitions < 10 frames | {len(short_trans)} | 0 | {'PASS' if not short_trans else 'FAIL'} |")
    lines += ["", "## Automated feedback", ""]
    fb = []
    pops = [c for c in cuts if any(abs(c["frame"] - o["frame"]) <= 3 for o in cuts if o is not c)]
    real = [c for c in cuts if c not in pops]
    if pops:
        fb.append(f"- **Render glitches** ({len(pops)} single-frame pops: a frame differs from both neighbours, e.g. {pops[0]['t']}s). "
                  "This is a renderer artefact, not an edit: re-render with `node scripts/render.mjs` (separate browsers, concurrency 1).")
    if real:
        fb.append(f"- **Hard cuts found** at {', '.join(str(c['t']) + 's' for c in real)}. Replace each with a match cut, whip pan, push-through or zoom-match (bible §7).")
    if m["duplicate_frame_share"] > 0.02:
        fb.append("- Too many duplicated frames: something is stepping (e.g. integer-frame logic or a held pose). Every property must be a continuous function of time.")
    if m["judder_score"] > 0.25:
        fb.append("- Judder detected: motion alternates fast/slow between frames. Check fractional frame math and pans faster than 1/7 frame width per second without blur.")
    if m["max_static_run_s"] > 0.5:
        fb.append(f"- A {m['max_static_run_s']} s frozen stretch: add idle motion (breathing, blink, camera float, particles).")
    if m["longest_calm_s"] > 2.5:
        fb.append(f"- Pacing sags: {m['longest_calm_s']} s without a notable visual change. Add an expression change, gesture, camera move or cutaway.")
    if m["outline_ratio"] > 0.04:
        fb.append("- Dark outlines detected: the style is outline-free; separate shapes by value instead.")
    if m["soft_gradient_share"] < 0.26:
        fb.append("- Too flat: add soft volume gradients, glows, atmospheric perspective.")
    if m["soft_gradient_share"] > 0.42:
        fb.append("- Too soft/blurry: reduce DOF or glow strength; keep focal plane crisp.")
    if m["palette_mean_dE"] > 14:
        w = ", ".join(p["worst"] for p in m["palette_worst_frames"][:3])
        fb.append(f"- Palette drifts from the bible (mean dE {m['palette_mean_dE']}). Worst offenders: {w}. Pull them toward the muted earthy tokens.")
    if m["negative_space_ratio"] < 0.18:
        fb.append("- Frames are cluttered: keep a calm area around faces; push detail to frame edges.")
    if m["negative_space_ratio"] > 0.45:
        fb.append("- Frames are sparse: add set dressing at frame edges and a foreground framing element.")
    if short_trans:
        fb.append(f"- {len(short_trans)} scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.")
    lines += fb or ["- All automated checks pass. The creative director does the visual half (docs/DIRECTOR_RUBRIC.md)."]
    lines += ["", "Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.", ""]
    (out / "report.md").write_text("\n".join(lines))
    print("\n".join(lines))


if __name__ == "__main__":
    main()
