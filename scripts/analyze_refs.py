#!/usr/bin/env python3
"""Forensic extraction for reference clips.

For every .mp4 in ./references/ writes ./analysis/<clip>/:
  probe.json          resolution, fps, duration
  pacing.json         scene cuts, shot durations, cuts/min, soft-transition lengths
  keyframes/          one hero frame from the midpoint of each shot
  transitions/        8-frame contact sheets (3-frame spacing) for the first 5 cuts
  palette.json        per-keyframe k-means (k=6) + background / accent split
  motion.json         frame-difference energy profile + motion events (ease signature)
  surface.json        outline / grain / edge metrics per keyframe
  audio_profile.json  integrated LUFS, loudness range, transient peaks vs pauses
and ./analysis/palette_global.json merging all clips.

Usage: python3 -I scripts/analyze_refs.py [--refs references] [--out analysis]
"""
import argparse
import colorsys
import json
import re
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from sklearn.cluster import KMeans

CUT_THRESHOLD = 0.30      # ffmpeg scene score for a hard cut
SOFT_THRESHOLD = 0.06     # score above which a frame is "in transition"
MIN_SHOT_SEC = 0.25
TARGET_FPS = 60


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def hexc(rgb):
    return "#%02X%02X%02X" % tuple(int(round(c)) for c in rgb)


def hsv(rgb):
    r, g, b = (float(c) / 255.0 for c in rgb)
    return colorsys.rgb_to_hsv(r, g, b)


def rel_lum(rgb):
    def ch(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast(a, b):
    la, lb = sorted([rel_lum(a), rel_lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


# ---------------------------------------------------------------- probe
def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)])
    info = json.loads(out.stdout)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    num, den = map(int, v["r_frame_rate"].split("/"))
    return {
        "width": v["width"], "height": v["height"],
        "fps": round(num / den, 3),
        "duration": float(info["format"]["duration"]),
        "video_codec": v["codec_name"],
        "audio_codec": a["codec_name"] if a else None,
        "audio_sample_rate": int(a["sample_rate"]) if a else None,
    }


# ---------------------------------------------------------------- scene scores
def scene_scores(path):
    """Return list of (time, score) for every frame using ffmpeg's scene metric."""
    cmd = ["ffmpeg", "-hide_banner", "-i", str(path), "-an",
           "-vf", "scale=480:-2,select='gte(scene,0)',metadata=print:file=-", "-f", "null", "-"]
    out = run(cmd).stdout
    times, scores = [], []
    t = None
    for line in out.splitlines():
        m = re.search(r"pts_time:([\d.]+)", line)
        if m:
            t = float(m.group(1))
        m = re.search(r"lavfi\.scene_score=([\d.]+)", line)
        if m and t is not None:
            times.append(t)
            scores.append(float(m.group(1)))
    return np.array(times), np.array(scores)


def pacing(times, scores, duration, fps):
    cuts = []
    for t, s in zip(times, scores):
        if s >= CUT_THRESHOLD and (not cuts or t - cuts[-1]["time"] >= MIN_SHOT_SEC) and t > 0.05:
            cuts.append({"time": round(float(t), 3), "score": round(float(s), 3)})
    # soft-transition extent around each cut: contiguous frames above SOFT_THRESHOLD
    for c in cuts:
        i = int(np.argmin(np.abs(times - c["time"])))
        lo = i
        while lo > 0 and scores[lo - 1] >= SOFT_THRESHOLD:
            lo -= 1
        hi = i
        while hi < len(scores) - 1 and scores[hi + 1] >= SOFT_THRESHOLD:
            hi += 1
        n = hi - lo + 1
        c["transition_frames_src"] = int(n)
        c["transition_frames_at_60fps"] = int(round(n * TARGET_FPS / fps))
        c["kind_guess"] = "hard_cut" if n <= 2 else "soft_transition"
    bounds = [0.0] + [c["time"] for c in cuts] + [duration]
    shots = [{"index": k, "start": round(bounds[k], 3), "end": round(bounds[k + 1], 3),
              "duration": round(bounds[k + 1] - bounds[k], 3)} for k in range(len(bounds) - 1)]
    durs = np.array([s["duration"] for s in shots])
    soft = [c for c in cuts if c["kind_guess"] == "soft_transition"]
    return {
        "cut_threshold": CUT_THRESHOLD,
        "soft_threshold": SOFT_THRESHOLD,
        "num_shots": len(shots),
        "num_cuts": len(cuts),
        "cuts_per_minute": round(len(cuts) / (duration / 60.0), 2),
        "avg_shot_sec": round(float(durs.mean()), 3),
        "median_shot_sec": round(float(np.median(durs)), 3),
        "shortest_shot_sec": round(float(durs.min()), 3),
        "longest_shot_sec": round(float(durs.max()), 3),
        "hard_cut_ratio": round(1 - len(soft) / max(1, len(cuts)), 3),
        "median_soft_transition_frames_at_60fps":
            int(np.median([c["transition_frames_at_60fps"] for c in soft])) if soft else 0,
        "cuts": cuts,
        "shots": shots,
    }


# ---------------------------------------------------------------- frames
def read_frame(cap, idx):
    cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, idx))
    ok, f = cap.read()
    return f if ok else None


def extract_keyframes(cap, shots, fps, outdir):
    outdir.mkdir(parents=True, exist_ok=True)
    paths = []
    for s in shots:
        mid = (s["start"] + s["end"]) / 2
        f = read_frame(cap, int(round(mid * fps)))
        if f is None:
            continue
        p = outdir / f"shot_{s['index']:03d}_{mid:07.2f}s.png"
        cv2.imwrite(str(p), f)
        paths.append((p, f, s["index"]))
    return paths


def font(size):
    for cand in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
                 "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]:
        if Path(cand).exists():
            return ImageFont.truetype(cand, size)
    return ImageFont.load_default()


def transition_sheets(cap, cuts, fps, outdir, n_trans=5, n_frames=8, spacing=3, tile_w=480):
    outdir.mkdir(parents=True, exist_ok=True)
    f_lbl = font(18)
    sheets = []
    for k, c in enumerate(cuts[:n_trans]):
        center = int(round(c["time"] * fps))
        offsets = [(-n_frames // 2 + j) * spacing for j in range(n_frames)]   # -12..+9
        tiles = []
        for off in offsets:
            f = read_frame(cap, center + off)
            if f is None:
                continue
            img = Image.fromarray(cv2.cvtColor(f, cv2.COLOR_BGR2RGB))
            img = img.resize((tile_w, int(tile_w * img.height / img.width)), Image.LANCZOS)
            d = ImageDraw.Draw(img)
            lbl = f"{off:+d}f  t={(center + off) / fps:.2f}s"
            d.rectangle([0, 0, 200, 26], fill=(0, 0, 0))
            d.text((6, 3), lbl, fill=(255, 255, 0) if off == 0 else (255, 255, 255), font=f_lbl)
            tiles.append(img)
        if not tiles:
            continue
        h = tiles[0].height
        sheet = Image.new("RGB", (tile_w * len(tiles), h + 34), (20, 20, 20))
        for j, t in enumerate(tiles):
            sheet.paste(t, (j * tile_w, 34))
        ImageDraw.Draw(sheet).text(
            (8, 6), f"trans_{k + 1:02d}  cut@{c['time']:.2f}s  score={c['score']}  "
                    f"soft_frames@60={c['transition_frames_at_60fps']}  spacing={spacing}f",
            fill=(255, 255, 255), font=f_lbl)
        p = outdir / f"trans_{k + 1:02d}.png"
        sheet.save(p)
        sheets.append(str(p))
    return sheets


# ---------------------------------------------------------------- palette
def frame_palette(frame, k=6):
    small = cv2.resize(frame, (240, 135), interpolation=cv2.INTER_AREA)
    px = cv2.cvtColor(small, cv2.COLOR_BGR2RGB).reshape(-1, 3).astype(np.float32)
    k = max(1, min(k, len(np.unique(px.astype(np.uint8), axis=0))))
    km = KMeans(n_clusters=k, n_init=4, random_state=0).fit(px)
    counts = np.bincount(km.labels_, minlength=k) / len(px)
    order = np.argsort(-counts)
    cols = []
    for i in order:
        rgb = km.cluster_centers_[i]
        h, s, v = hsv(rgb)
        cols.append({"hex": hexc(rgb), "rgb": [int(round(x)) for x in rgb], "share": round(float(counts[i]), 4),
                     "h": round(h * 360, 1), "s": round(s, 3), "v": round(v, 3)})
    bg = cols[0]
    for c in cols:
        c["contrast_vs_bg"] = round(contrast(c["rgb"], bg["rgb"]), 2)
        c["role"] = classify_color(c, bg)
    return cols


def classify_color(c, bg):
    if c is bg or c["share"] >= 0.25:
        return "background"
    if c["s"] >= 0.45 and c["v"] >= 0.55 and c["share"] < 0.20:
        return "accent"
    if c["v"] < 0.22:
        return "shadow"
    if c["v"] > 0.85 and c["s"] < 0.25:
        return "highlight"
    return "surface"


def merge_global(entries, k=24):
    """entries: list of (rgb, weight, role). Weighted k-means over cluster centers."""
    if not entries:
        return []
    X = np.array([e[0] for e in entries], dtype=np.float32)
    W = np.array([e[1] for e in entries], dtype=np.float32)
    k = min(k, len(X))
    km = KMeans(n_clusters=k, n_init=8, random_state=0).fit(X, sample_weight=W)
    out = []
    for i in range(k):
        m = km.labels_ == i
        roles = {}
        for e, mm in zip(entries, m):
            if mm:
                roles[e[2]] = roles.get(e[2], 0) + e[1]
        rgb = km.cluster_centers_[i]
        h, s, v = hsv(rgb)
        out.append({"hex": hexc(rgb), "weight": round(float(W[m].sum()), 4),
                    "frames": int(m.sum()), "dominant_role": max(roles, key=roles.get),
                    "h": round(h * 360, 1), "s": round(s, 3), "v": round(v, 3)})
    tot = sum(o["weight"] for o in out)
    for o in out:
        o["frequency"] = round(o["weight"] / tot, 4)
    return sorted(out, key=lambda o: -o["weight"])


# ---------------------------------------------------------------- surface metrics
def surface_metrics(frame):
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 60, 160)
    edge_px = edges > 0
    dil = cv2.dilate(edges, np.ones((5, 5), np.uint8)) > 0
    near_black = gray < 28
    # outline test: share of edge neighbourhood pixels that are near-black lines
    outline_ratio = float((near_black & dil).sum() / max(1, dil.sum()))
    # grain: residual std in flat regions (low gradient)
    blur = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), 2.0)
    resid = gray.astype(np.float32) - blur
    flat = ~dil
    grain = float(resid[flat].std()) if flat.any() else 0.0
    # gradient/glow smoothness: share of pixels with small-but-nonzero gradient
    gx = cv2.Sobel(blur, cv2.CV_32F, 1, 0)
    gy = cv2.Sobel(blur, cv2.CV_32F, 0, 1)
    mag = np.hypot(gx, gy)
    soft_grad = float(((mag > 1.0) & (mag < 8.0)).mean())
    # negative space: pixels close to the dominant background colour
    small = cv2.resize(frame, (192, 108)).reshape(-1, 3).astype(np.int32)
    q = (small // 16)
    keys, counts = np.unique(q[:, 0] * 256 + q[:, 1] * 16 + q[:, 2], return_counts=True)
    bgkey = keys[np.argmax(counts)]
    bgq = np.array([bgkey // 256, (bgkey // 16) % 16, bgkey % 16])
    neg = float((np.abs(q - bgq).max(axis=1) <= 1).mean())
    # centre of visual mass of non-background pixels (layout)
    mask = (np.abs(q - bgq).max(axis=1) > 1).reshape(108, 192)
    ys, xs = np.nonzero(mask)
    com = [round(float(xs.mean() / 192), 3), round(float(ys.mean() / 108), 3)] if len(xs) else [0.5, 0.5]
    return {"edge_density": round(float(edge_px.mean()), 4), "outline_ratio": round(outline_ratio, 4),
            "grain_std": round(grain, 3), "soft_gradient_share": round(soft_grad, 4),
            "negative_space_ratio": round(neg, 3), "subject_center_of_mass": com}


# ---------------------------------------------------------------- motion
def motion_profile(path, fps, cuts):
    cap = cv2.VideoCapture(str(path))
    prev = None
    diffs = []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        g = cv2.cvtColor(cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        g = g.astype(np.float32)
        diffs.append(0.0 if prev is None else float(np.abs(g - prev).mean()))
        prev = g
    cap.release()
    d = np.array(diffs)
    cut_frames = {int(round(c["time"] * fps)) for c in cuts}
    for cf in list(cut_frames):
        for j in range(cf - 1, cf + 2):
            if 0 <= j < len(d):
                d[j] = np.nan  # exclude cuts from motion analysis
    dd = np.nan_to_num(d, nan=0.0)
    sm = np.convolve(dd, np.ones(3) / 3, mode="same")
    thr = max(0.6, np.percentile(sm, 60))
    events, i = [], 0
    while i < len(sm):
        if sm[i] > thr:
            j = i
            while j < len(sm) and sm[j] > thr * 0.5:
                j += 1
            seg = sm[i:j]
            if len(seg) >= 4:
                pk = int(np.argmax(seg))
                # tail: frames from peak until energy < 10% of peak
                tail = next((t for t in range(pk, len(seg)) if seg[t] < 0.1 * seg[pk]), len(seg) - 1) - pk
                events.append({"start_s": round(i / fps, 3), "frames_src": len(seg),
                               "frames_at_60fps": int(round(len(seg) * TARGET_FPS / fps)),
                               "time_to_peak_ratio": round(pk / len(seg), 3),
                               "decay_frames_at_60fps": int(round(tail * TARGET_FPS / fps)),
                               "peak_energy": round(float(seg[pk]), 3)})
            i = j
        else:
            i += 1
    ttp = [e["time_to_peak_ratio"] for e in events]
    fr = [e["frames_at_60fps"] for e in events]
    idle = float((sm > 0.05).mean())   # share of frames with any motion at all
    still = float((sm < 0.05).mean())
    return {
        "frame_diff_mean": round(float(np.nanmean(d)), 3),
        "frame_diff_p90": round(float(np.nanpercentile(d, 90)), 3),
        "share_frames_with_motion": round(idle, 3),
        "share_frames_fully_static": round(still, 3),
        "event_threshold": round(float(thr), 3),
        "num_motion_events": len(events),
        "median_event_frames_at_60fps": int(np.median(fr)) if fr else 0,
        "median_time_to_peak_ratio": round(float(np.median(ttp)), 3) if ttp else None,
        "interpretation": "time_to_peak_ratio < 0.35 => fast attack / long ease-out (spring-like settle)",
        "events": events,
        "energy_series_downsampled": [round(float(x), 3) for x in sm[::2]],
    }


# ---------------------------------------------------------------- audio
def audio_profile(path):
    out = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn",
               "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
    def grab(pat):
        m = re.findall(pat, out)
        return float(m[-1]) if m else None
    lufs = grab(r"I:\s+(-?[\d.]+) LUFS")
    lra = grab(r"LRA:\s+([\d.]+) LU")
    tpk = grab(r"Peak:\s+(-?[\d.]+) dBFS")

    sr = 22050
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(sr),
                          "-f", "s16le", "-"], capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if len(x) == 0:
        return {"error": "no audio"}
    hop = int(0.010 * sr)
    n = len(x) // hop
    frames = x[: n * hop].reshape(n, hop)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    rms_db = 20 * np.log10(rms + 1e-9)
    peak_db = 20 * np.log10(np.abs(frames).max(axis=1) + 1e-9)

    # spectral flux onsets on 1024-pt STFT (hop 10 ms)
    win = 1024
    pad = np.pad(x, (win // 2, win // 2))
    hann = np.hanning(win).astype(np.float32)
    mags = np.array([np.abs(np.fft.rfft(pad[i * hop: i * hop + win] * hann)) for i in range(n)])
    hf = mags[:, mags.shape[1] // 8:]  # emphasise > ~1.4 kHz (clicks, pops, whooshes)
    flux = np.maximum(0, np.diff(np.log1p(hf), axis=0)).sum(axis=1)
    flux = np.concatenate([[0], flux])
    med = np.convolve(flux, np.ones(51) / 51, mode="same")
    cand = np.where((flux > med * 3.0) & (flux > np.percentile(flux, 97)))[0]

    # narration pauses: >= 250 ms below (median speech level - 18 dB)
    speech_level = float(np.median(rms_db[rms_db > -60])) if (rms_db > -60).any() else -40
    quiet = rms_db < speech_level - 18
    pauses, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            if (j - i) >= 25:
                pauses.append((i, j))
            i = j
        else:
            i += 1

    peaks, last = [], -100
    for c in cand:
        if c - last < 15:  # 150 ms refractory
            continue
        last = c
        in_pause = any(a - 5 <= c <= b + 5 for a, b in pauses)
        peaks.append({"t": round(c * 0.010, 2), "peak_dbfs": round(float(peak_db[c]), 1),
                      "rms_dbfs": round(float(rms_db[c]), 1),
                      "relative_to_speech_db": round(float(rms_db[c] - speech_level), 1),
                      "in_narration_pause": bool(in_pause)})
    dur = len(x) / sr
    return {
        "integrated_lufs": lufs, "loudness_range_lu": lra, "true_peak_dbfs": tpk,
        "speech_median_rms_dbfs": round(speech_level, 1),
        "num_pauses_ge_250ms": len(pauses),
        "median_pause_ms": int(np.median([(b - a) * 10 for a, b in pauses])) if pauses else 0,
        "num_transients": len(peaks),
        "transients_per_minute": round(len(peaks) / (dur / 60), 2),
        "share_transients_in_pauses": round(sum(p["in_narration_pause"] for p in peaks) / max(1, len(peaks)), 3),
        "median_transient_peak_dbfs": round(float(np.median([p["peak_dbfs"] for p in peaks])), 1) if peaks else None,
        "transients": peaks,
        "pauses": [{"start": round(a * 0.01, 2), "end": round(b * 0.01, 2)} for a, b in pauses],
    }


# ---------------------------------------------------------------- main
def analyze(path, outroot, global_entries):
    name = path.stem
    out = outroot / name
    out.mkdir(parents=True, exist_ok=True)
    print(f"== {name}", file=sys.stderr)
    pr = probe(path)
    (out / "probe.json").write_text(json.dumps(pr, indent=2))

    times, scores = scene_scores(path)
    pc = pacing(times, scores, pr["duration"], pr["fps"])
    (out / "pacing.json").write_text(json.dumps(pc, indent=2))
    print(f"   {pc['num_shots']} shots, {pc['cuts_per_minute']} cuts/min", file=sys.stderr)

    cap = cv2.VideoCapture(str(path))
    kfs = extract_keyframes(cap, pc["shots"], pr["fps"], out / "keyframes")
    sheets = transition_sheets(cap, pc["cuts"], pr["fps"], out / "transitions")
    cap.release()

    pal, surf = [], []
    for p, f, idx in kfs:
        cols = frame_palette(f)
        pal.append({"keyframe": p.name, "shot": idx, "colors": cols,
                    "num_accents": sum(c["role"] == "accent" for c in cols),
                    "bg_hex": cols[0]["hex"],
                    "max_fg_contrast": max([c["contrast_vs_bg"] for c in cols[1:]], default=1.0)})
        for c in cols:
            global_entries.append((c["rgb"], c["share"], c["role"]))
        sm = surface_metrics(f)
        sm["keyframe"] = p.name
        surf.append(sm)
    roles = {}
    for fr in pal:
        for c in fr["colors"]:
            roles.setdefault(c["role"], []).append(c)
    summary = {r: sorted({c["hex"] for c in cs}) for r, cs in roles.items()}
    (out / "palette.json").write_text(json.dumps({
        "k": 6, "num_keyframes": len(pal),
        "median_accents_per_frame": float(np.median([f["num_accents"] for f in pal])) if pal else 0,
        "max_accents_per_frame": max([f["num_accents"] for f in pal]) if pal else 0,
        "median_max_fg_contrast": round(float(np.median([f["max_fg_contrast"] for f in pal])), 2) if pal else 0,
        "role_hexes": summary, "frames": pal}, indent=2))
    agg = {k: round(float(np.median([s[k] for s in surf])), 4) for k in
           ["edge_density", "outline_ratio", "grain_std", "soft_gradient_share", "negative_space_ratio"]} if surf else {}
    (out / "surface.json").write_text(json.dumps({"median": agg, "frames": surf}, indent=2))

    mp = motion_profile(path, pr["fps"], pc["cuts"])
    (out / "motion.json").write_text(json.dumps(mp, indent=2))
    ap = audio_profile(path)
    (out / "audio_profile.json").write_text(json.dumps(ap, indent=2))
    print(f"   keyframes={len(kfs)} sheets={len(sheets)} LUFS={ap.get('integrated_lufs')}", file=sys.stderr)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--refs", default="references")
    ap.add_argument("--out", default="analysis")
    a = ap.parse_args()
    refs = sorted(Path(a.refs).glob("*.mp4"))
    if not refs:
        sys.exit(f"no .mp4 files in {a.refs}/")
    outroot = Path(a.out)
    outroot.mkdir(exist_ok=True)
    entries = []
    for p in refs:
        analyze(p, outroot, entries)
    g = merge_global(entries)
    bg = [c for c in g if c["dominant_role"] == "background"]
    acc = [c for c in g if c["dominant_role"] == "accent"]
    (outroot / "palette_global.json").write_text(json.dumps(
        {"clips": [p.stem for p in refs], "merged": g, "background": bg, "accents": acc}, indent=2))
    print("done ->", outroot, file=sys.stderr)


if __name__ == "__main__":
    main()
