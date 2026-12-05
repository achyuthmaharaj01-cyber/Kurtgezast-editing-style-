#!/usr/bin/env python3
"""Phase 1 - frame-by-frame forensic extraction of reference videos.

Runs on Windows, macOS and Linux. Paths with spaces and Windows drive paths
(C:\\Users\\...) are accepted as-is; on Linux/WSL a drive path is mapped to
/mnt/<drive>/... automatically when that mount exists.

For every input video writes ./analysis/<video_slug>/:

  probe.json              resolution, fps, frame count, duration
  timeline.csv            one row per frame: hist change, MAD, camera pan/zoom,
                          local (character) motion, luma, sharpness, colourfulness,
                          high-band audio flux
  pacing.json             beats, hard cuts, soft transitions (auto-typed, frame
                          counts, easing fit), camera moves per beat, motion
                          continuity across transitions, dead-frame runs,
                          audio onset <-> visual apex sync statistics
  color_data.json         per-beat K-means palettes split into base / shadow /
                          highlight bands, ambient glows, background gradients,
                          emotional palette arc, global merged palette
  bursts/<id>/            every consecutive frame for ~1.75 s (frames/*.png),
                          a labelled contact sheet (contact.png) and burst.json
                          types: action, micro_motion, camera, transition
  hero/                   15-20 hero stills, upscaled to 1920x1080 (Lanczos)
  hero/crops/             2x detail crops per hero: detail / glow / background
  palettes/               swatch strips per beat
  summary.md              human-readable digest for the Phase 2 audit

All classifications are heuristics computed from pixels; the contact sheets
exist so every label can be verified by eye in Phase 2.

Usage:
  python -I scripts/forensic_extract.py                       # built-in reference paths
  python -I scripts/forensic_extract.py "C:\\path with spaces\\clip.mp4" other.mp4
  python -I scripts/forensic_extract.py --refs-dir references --out analysis

Requires: ffmpeg + ffprobe on PATH, Python 3.9+, numpy, opencv-python(-headless),
scikit-learn, pillow  (pip install -r requirements.txt)
"""
from __future__ import annotations

import argparse
import csv
import json
import math
import os
import re
import subprocess
import sys
import time
from dataclasses import dataclass, field
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from sklearn.cluster import KMeans

DEFAULT_REFS = [
    r"C:\Users\achyu\Downloads\YTDown.com_YouTube_Media_85cQ-wboBqg_Why-Magneto-HATES-Humans_002_720p.mp4",
    r"C:\Users\achyu\Downloads\YTDown.com_YouTube_Media_ZfffqOOlLAY_The-ENTIRE-History-Of-DOCTOR-DOOM_002_720p.mp4",
]

# analysis resolutions
SMALL = (192, 108)       # histogram / MAD / transition classification
FLOW = (160, 90)         # optical flow
SHARP = (480, 270)       # sharpness
GRID = 4                 # residual-motion grid (GRID x GRID cells)

EASINGS = {
    "linear": lambda t: t,
    "easeInSine": lambda t: 1 - np.cos(t * np.pi / 2),
    "easeOutSine": lambda t: np.sin(t * np.pi / 2),
    "easeInOutSine": lambda t: -(np.cos(np.pi * t) - 1) / 2,
    "easeInCubic": lambda t: t ** 3,
    "easeOutCubic": lambda t: 1 - (1 - t) ** 3,
    "easeInOutCubic": lambda t: np.where(t < .5, 4 * t ** 3, 1 - (-2 * t + 2) ** 3 / 2),
    "easeOutQuint": lambda t: 1 - (1 - t) ** 5,
    "easeInOutQuint": lambda t: np.where(t < .5, 16 * t ** 5, 1 - (-2 * t + 2) ** 5 / 2),
    "easeOutExpo": lambda t: np.where(t >= 1, 1, 1 - 2 ** (-10 * t)),
}


# --------------------------------------------------------------------------- utils
def log(*a):
    print("[forensic]", *a, flush=True)


def run(cmd, binary=False):
    return subprocess.run(cmd, capture_output=True, text=not binary)


def resolve_input(p: str) -> Path:
    """Accept native, quoted, or Windows-drive paths on any OS."""
    p = p.strip().strip('"').strip("'")
    cand = Path(p)
    if cand.exists():
        return cand
    m = re.match(r"^([A-Za-z]):[\\/](.*)$", p)
    if m and os.name != "nt":
        rest = m.group(2).replace("\\", "/")
        for root in (f"/mnt/{m.group(1).lower()}", f"/{m.group(1).lower()}"):
            c = Path(root) / rest
            if c.exists():
                return c
    return cand  # caller reports missing


def slugify(path: Path) -> str:
    s = path.stem
    s = re.sub(r"^YTDown\.com_YouTube_Media_", "", s, flags=re.I)
    s = re.sub(r"^[A-Za-z0-9_-]{11}_", "", s)          # YouTube id
    s = re.sub(r"_\d{3}_\d{3,4}p$", "", s)              # _002_720p
    s = re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()
    return s or "video"


def hexc(rgb) -> str:
    return "#%02X%02X%02X" % tuple(int(np.clip(round(float(c)), 0, 255)) for c in rgb)


def rel_lum(rgb) -> float:
    def ch(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (float(x) for x in rgb)
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast(a, b) -> float:
    la, lb = sorted([rel_lum(a), rel_lum(b)], reverse=True)
    return round((la + 0.05) / (lb + 0.05), 2)


def rgb_to_lab(rgb_arr: np.ndarray) -> np.ndarray:
    """rgb uint8 (...,3) -> float Lab (L 0-100, a/b signed)."""
    a = np.asarray(rgb_arr, np.uint8).reshape(-1, 1, 3)
    lab = cv2.cvtColor(a, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    lab[:, 0] *= 100.0 / 255.0
    lab[:, 1:] -= 128.0
    return lab


def lab_to_rgb(lab: np.ndarray) -> np.ndarray:
    l = np.asarray(lab, np.float32).reshape(-1, 3).copy()
    l[:, 0] *= 255.0 / 100.0
    l[:, 1:] += 128.0
    l = np.clip(l, 0, 255).astype(np.uint8).reshape(-1, 1, 3)
    return cv2.cvtColor(l, cv2.COLOR_LAB2RGB).reshape(-1, 3)


def lch(lab_row):
    L, a, b = (float(x) for x in lab_row)
    return L, math.hypot(a, b), (math.degrees(math.atan2(b, a)) + 360) % 360


def hue_diff(h1, h2):
    return (h2 - h1 + 180) % 360 - 180


def tc(frame: int, fps: float) -> str:
    s = frame / fps
    return "%02d:%05.2f" % (int(s // 60), s % 60)


def font(size: int):
    for name in ("DejaVuSansMono.ttf", "consola.ttf", "Menlo.ttc", "Arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            pass
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def fit_easing(progress: np.ndarray) -> dict:
    """progress: monotone-ish samples 0..1 over a move. Returns best easing + RMSE table."""
    p = np.asarray(progress, float)
    if len(p) < 4 or not np.isfinite(p).all() or p[-1] - p[0] < 1e-9:
        return {"best": None}
    p = (p - p[0]) / (p[-1] - p[0])
    # trim flat lead-in / tail so the fit sees only the active part of the move
    lo = max(0, int(np.argmax(p > 0.02)) - 1)
    hi = min(len(p) - 1, len(p) - int(np.argmax(p[::-1] < 0.98)))
    if hi - lo >= 3:
        p = p[lo:hi + 1]
        p = (p - p[0]) / (p[-1] - p[0] + 1e-12)
    t = np.linspace(0, 1, len(p))
    errs = {k: float(np.sqrt(np.mean((np.asarray(f(t), float) - p) ** 2))) for k, f in EASINGS.items()}
    best = min(errs, key=errs.get)
    # velocity profile shape: where is peak speed (0=start, 1=end)
    v = np.gradient(p)
    return {"best": best, "rmse": round(errs[best], 4), "active_frames": len(p),
            "linear_rmse": round(errs["linear"], 4),
            "peak_velocity_at": round(float(np.argmax(v) / max(1, len(v) - 1)), 2),
            "ranking": [k for k, _ in sorted(errs.items(), key=lambda kv: kv[1])[:4]]}


# --------------------------------------------------------------------------- probe
def probe(path: Path) -> dict:
    r = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets",
             "-show_entries", "stream=width,height,r_frame_rate,avg_frame_rate,nb_read_packets,codec_name",
             "-show_entries", "format=duration", "-of", "json", str(path)])
    if r.returncode != 0:
        raise RuntimeError(f"ffprobe failed on {path}: {r.stderr.strip()}")
    j = json.loads(r.stdout)
    st = j["streams"][0]
    num, den = st["r_frame_rate"].split("/")
    fps = float(num) / float(den)
    return {"file": path.name, "width": st["width"], "height": st["height"], "fps": round(fps, 4),
            "codec": st.get("codec_name"), "duration_s": round(float(j["format"]["duration"]), 3),
            "frames_reported": int(st.get("nb_read_packets") or 0)}


# --------------------------------------------------------------------------- audio
def audio_flux(path: Path, fps: float, n_frames: int, sr: int = 22050):
    """High-band (2-10 kHz) spectral flux sampled once per video frame -> SFX onsets."""
    r = run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(sr),
             "-f", "f32le", "-"], binary=True)
    if r.returncode != 0 or not r.stdout:
        return np.zeros(n_frames), np.zeros(n_frames), False
    x = np.frombuffer(r.stdout, np.float32)
    hop = sr / fps
    win = 2048
    freqs = np.fft.rfftfreq(win, 1 / sr)
    band = (freqs >= 2000) & (freqs <= 10000)
    hann = np.hanning(win).astype(np.float32)
    flux = np.zeros(n_frames)
    rms = np.zeros(n_frames)
    prev = None
    for i in range(n_frames):
        c = int(i * hop)
        seg = x[c:c + win]
        if len(seg) < win:
            seg = np.pad(seg, (0, win - len(seg)))
        rms[i] = float(np.sqrt(np.mean(seg ** 2)))
        mag = np.log1p(np.abs(np.fft.rfft(seg * hann))[band] * 10)
        if prev is not None:
            flux[i] = float(np.maximum(mag - prev, 0).sum())
        prev = mag
    return flux, rms, True


def pick_peaks(sig: np.ndarray, fps: float, k: float = 2.5, min_gap_s: float = 0.12):
    n = len(sig)
    w = max(3, int(fps * 1.0))
    peaks = []
    last = -10 ** 9
    for i in range(1, n - 1):
        lo, hi = max(0, i - w), min(n, i + w)
        loc = sig[lo:hi]
        thr = np.median(loc) + k * (np.median(np.abs(loc - np.median(loc))) * 1.4826 + 1e-9)
        if sig[i] > thr and sig[i] >= sig[i - 1] and sig[i] >= sig[i + 1] and i - last >= min_gap_s * fps:
            peaks.append(i)
            last = i
    return peaks


# --------------------------------------------------------------------------- pass 1
@dataclass
class Telemetry:
    n: int = 0
    hist: list = field(default_factory=list)
    d_hist: list = field(default_factory=list)
    mad: list = field(default_factory=list)
    pan_x: list = field(default_factory=list)
    pan_y: list = field(default_factory=list)
    zoom: list = field(default_factory=list)
    resid: list = field(default_factory=list)
    resid_grid: list = field(default_factory=list)
    luma: list = field(default_factory=list)
    sharp: list = field(default_factory=list)
    colorful: list = field(default_factory=list)

    def arrays(self):
        for k in ("d_hist", "mad", "pan_x", "pan_y", "zoom", "resid", "luma", "sharp", "colorful"):
            setattr(self, k, np.asarray(getattr(self, k), float))
        self.hist = np.asarray(self.hist, np.float32)
        self.resid_grid = np.asarray(self.resid_grid, np.float32)


def hsv_hist(small_bgr):
    hsv = cv2.cvtColor(small_bgr, cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([hsv], [0, 1, 2], None, [18, 4, 4], [0, 180, 0, 256, 0, 256]).flatten()
    return h / (h.sum() + 1e-9)


def hist_dist(a, b):
    return float(cv2.compareHist(a.astype(np.float32), b.astype(np.float32), cv2.HISTCMP_BHATTACHARYYA))


_fw, _fh = FLOW
_yy, _xx = np.mgrid[0:_fh, 0:_fw].astype(np.float32)
_xn = ((_xx - _fw / 2) / (_fw / 2))
_yn = ((_yy - _fh / 2) / (_fh / 2))
_sub = (slice(None, None, 3), slice(None, None, 3))
_A = np.stack([np.ones_like(_xn[_sub]).ravel(), _xn[_sub].ravel(), _yn[_sub].ravel()], 1)


def flow_metrics(prev_g, g):
    f = cv2.calcOpticalFlowFarneback(prev_g, g, None, 0.5, 3, 13, 3, 5, 1.1, 0)
    u, v = f[..., 0], f[..., 1]
    cu, *_ = np.linalg.lstsq(_A, u[_sub].ravel(), rcond=None)
    cv_, *_ = np.linalg.lstsq(_A, v[_sub].ravel(), rcond=None)
    uh = cu[0] + cu[1] * _xn + cu[2] * _yn
    vh = cv_[0] + cv_[1] * _xn + cv_[2] * _yn
    res = np.sqrt((u - uh) ** 2 + (v - vh) ** 2) / _fw * 100   # % of width per frame
    zoom = ((cu[1] / (_fw / 2)) + (cv_[2] / (_fh / 2))) / 2     # fractional scale change / frame
    grid = cv2.resize(res, (GRID, GRID), interpolation=cv2.INTER_AREA).ravel()
    clip = lambda x, m: float(np.clip(x, -m, m))
    return clip(cu[0] / _fw, 0.25), clip(cv_[0] / _fh, 0.25), clip(zoom, 0.25), float(res.mean()), grid


def pass1(path: Path, info: dict) -> Telemetry:
    cap = cv2.VideoCapture(str(path))
    if not cap.isOpened():
        raise RuntimeError(f"OpenCV cannot open {path}")
    T = Telemetry()
    prev_small = prev_g = prev_h = None
    t0 = time.time()
    total = info["frames_reported"] or int(info["duration_s"] * info["fps"])
    while True:
        ok, fr = cap.read()
        if not ok:
            break
        small = cv2.resize(fr, SMALL, interpolation=cv2.INTER_AREA)
        g = cv2.cvtColor(cv2.resize(fr, FLOW, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        h = hsv_hist(small)
        sg = cv2.cvtColor(cv2.resize(fr, SHARP, interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
        T.hist.append(h)
        T.sharp.append(float(cv2.Laplacian(sg, cv2.CV_64F).var()))
        T.luma.append(float(sg.mean() / 255))
        b, gg, r = [c.astype(np.float32) for c in cv2.split(small)]
        rg, yb = r - gg, 0.5 * (r + gg) - b
        T.colorful.append(float(np.hypot(rg.std(), yb.std()) + 0.3 * np.hypot(rg.mean(), yb.mean())))
        if prev_small is None:
            T.d_hist.append(0.0); T.mad.append(0.0)
            T.pan_x.append(0.0); T.pan_y.append(0.0); T.zoom.append(0.0)
            T.resid.append(0.0); T.resid_grid.append(np.zeros(GRID * GRID, np.float32))
        else:
            T.d_hist.append(hist_dist(prev_h, h))
            T.mad.append(float(np.abs(small.astype(np.int16) - prev_small.astype(np.int16)).mean() / 255))
            px, py, z, res, grid = flow_metrics(prev_g, g)
            T.pan_x.append(px); T.pan_y.append(py); T.zoom.append(z)
            T.resid.append(res); T.resid_grid.append(grid)
        prev_small, prev_g, prev_h = small, g, h
        T.n += 1
        if T.n % 1500 == 0:
            el = time.time() - t0
            log(f"  pass1 {T.n}/{total} frames ({T.n / el:.0f} fps)")
    cap.release()
    T.arrays()
    return T


# --------------------------------------------------------------------------- transitions / beats
def detect_transitions(T: Telemetry, fps: float, a):
    d = T.d_hist
    n = T.n
    hard = []
    for i in range(1, n):
        if d[i] < a.cut_thr:
            continue
        before = d[max(1, i - 4):i]
        after = d[i + 1:i + 5]
        ctx = max(np.median(before) if len(before) else 0, np.median(after) if len(after) else 0, 0.02)
        if d[i] > 4 * ctx:
            hard.append(i)
    hard_set = set(hard)
    # soft: runs of elevated change that end in a different picture
    hot = (d > a.soft_thr) & ~np.isin(np.arange(n), list(hard_set))
    runs, i = [], 1
    while i < n:
        if hot[i]:
            j = i
            gap = 0
            while j + 1 < n and (hot[j + 1] or (gap < 1 and j + 2 < n and hot[j + 2])):
                gap = gap + 1 if not hot[j + 1] else 0
                j += 1
            runs.append((i, j))
            i = j + 1
        else:
            i += 1
    soft = []
    maxlen = int(a.max_soft_s * fps)
    for s, e in runs:
        if e - s + 1 < 3:
            continue
        if any(s - 2 <= h <= e + 2 for h in hard):
            continue
        if e - s + 1 > maxlen:
            # long continuous motion: keep the sub-window with the largest bracket change
            best, bd = None, 0
            step = max(1, maxlen // 4)
            for ws in range(s, e - maxlen + 2, step):
                dd = hist_dist(T.hist[max(0, ws - 1)], T.hist[min(n - 1, ws + maxlen)])
                if dd > bd:
                    best, bd = ws, dd
            if best is None or bd < a.bracket_thr + 0.1:
                continue
            s, e = best, best + maxlen - 1
        bracket = hist_dist(T.hist[max(0, s - 1)], T.hist[min(n - 1, e + 1)])
        if bracket >= a.bracket_thr:
            soft.append((s, e, bracket))
    return hard, soft


def segment_ease(curve):
    return fit_easing(np.cumsum(np.abs(curve)))


def camera_moves(T: Telemetry, s: int, e: int, fps: float):
    """Find sustained pan / zoom moves inside [s, e]."""
    moves = []
    for kind, sig, thr in (("zoom", T.zoom, 0.0006), ("pan_x", T.pan_x, 0.0008), ("pan_y", T.pan_y, 0.0008)):
        x = cv2.GaussianBlur(sig[s:e + 1].reshape(-1, 1), (1, 5), 0).ravel() if e - s > 6 else sig[s:e + 1]
        active = np.abs(x) > thr
        i = 0
        while i < len(active):
            if active[i]:
                j = i
                sign = np.sign(x[i])
                while j + 1 < len(active) and active[j + 1] and np.sign(x[j + 1]) == sign:
                    j += 1
                if j - i + 1 >= 6:
                    seg = sig[s + i:s + j + 1]
                    total = float(np.prod(1 + seg) - 1) if kind == "zoom" else float(seg.sum())
                    moves.append({"kind": kind, "start": s + i, "end": s + j, "frames": j - i + 1,
                                  "direction": ("push_in" if sign > 0 else "pull_out") if kind == "zoom"
                                  else ("right" if sign > 0 and kind == "pan_x" else
                                        "left" if kind == "pan_x" else "down" if sign > 0 else "up"),
                                  "total": round(total, 4),
                                  "per_second": round(total / ((j - i + 1) / fps), 4),
                                  "easing": segment_ease(seg)})
                i = j + 1
            else:
                i += 1
    return sorted(moves, key=lambda m: m["start"])


def static_runs(T: Telemetry, fps: float, min_frames: int):
    still = (T.mad < 0.0015) & (T.resid < 0.02) & (np.abs(T.zoom) < 0.0002) & \
            (np.abs(T.pan_x) < 0.0003) & (np.abs(T.pan_y) < 0.0003)
    runs, i = [], 0
    while i < T.n:
        if still[i]:
            j = i
            while j + 1 < T.n and still[j + 1]:
                j += 1
            if j - i + 1 >= min_frames:
                runs.append({"start": i, "end": j, "frames": j - i + 1, "seconds": round((j - i + 1) / fps, 2)})
            i = j + 1
        else:
            i += 1
    return runs, still


# --------------------------------------------------------------------------- pass 2 (sequential random access)
def collect_frames(path: Path, want_full: set, want_small: set):
    cap = cv2.VideoCapture(str(path))
    full, small = {}, {}
    last = max(want_full | want_small) if (want_full or want_small) else -1
    i = 0
    while i <= last:
        need = i in want_full or i in want_small
        ok = cap.read()[0:2] if need else (cap.grab(), None)
        if not ok[0]:
            break
        if need:
            fr = ok[1]
            if i in want_full:
                full[i] = fr
            if i in want_small:
                small[i] = cv2.resize(fr, SMALL, interpolation=cv2.INTER_AREA).astype(np.float32)
        i += 1
    cap.release()
    return full, small


def classify_soft(s, e, T: Telemetry, small: dict, fps: float):
    A, B = small.get(s - 1), small.get(e + 1)
    seg = slice(s, e + 1)
    zoom_total = float(np.prod(1 + T.zoom[seg]))
    pan_rate = float(np.mean(np.abs(T.pan_x[seg]) + np.abs(T.pan_y[seg])))
    out = {"zoom_total": round(zoom_total, 3), "pan_rate_per_frame": round(pan_rate, 4)}
    interior = [small[i] for i in range(s, e + 1) if i in small]
    if A is None or B is None or not interior:
        out["type"] = "soft_unclassified"
        return out, segment_ease(T.d_hist[seg])
    lum = np.array([f.mean() / 255 for f in interior])
    std = np.array([f.std() / 255 for f in interior])
    lA, lB = A.mean() / 255, B.mean() / 255
    diffAB = np.abs(A - B).sum(2)
    sig = diffAB > 30
    # crossfade test
    alphas, rel = [], []
    dAB = (B - A)
    denom = float((dAB ** 2).sum()) + 1e-6
    for f in interior:
        al = float(((f - A) * dAB).sum() / denom)
        alphas.append(al)
        recon = A + np.clip(al, 0, 1) * dAB
        rel.append(float(np.sqrt(((f - recon) ** 2).sum() / denom)))
    alphas = np.array(alphas)
    mono = np.mean(np.diff(alphas) >= -0.02) if len(alphas) > 1 else 1
    # wipe test on pixels that differ between A and B
    wipe_scores = {"linear_x": [], "linear_y": [], "radial": []}
    coverage = []
    if sig.sum() > 200:
        ys, xs = np.nonzero(sig)
        cx, cy = SMALL[0] / 2, SMALL[1] / 2
        rr = np.hypot(xs - cx, (ys - cy) * SMALL[0] / SMALL[1])
        for f in interior:
            closerB = (np.abs(f - B).sum(2) < np.abs(f - A).sum(2))[ys, xs]
            cov = closerB.mean()
            coverage.append(cov)
            if 0.08 < cov < 0.92:
                for name, coord in (("linear_x", xs), ("linear_y", ys), ("radial", rr)):
                    order = np.sort(coord)
                    thr = order[int((1 - cov) * (len(order) - 1))]
                    acc = max(((coord >= thr) == closerB).mean(), ((coord <= order[int(cov * (len(order) - 1))]) == closerB).mean())
                    wipe_scores[name].append(acc)
    wipe_acc = {k: float(np.mean(v)) for k, v in wipe_scores.items() if v}
    zsign = np.sign(T.zoom[seg])
    zoom_consistent = max(np.mean(zsign > 0), np.mean(zsign < 0)) > 0.7
    out["wipe_best"] = round(max(wipe_acc.values()), 3) if wipe_acc else None
    if wipe_acc and max(wipe_acc.values()) > 0.9 and np.mean(rel) > 0.25:
        k = max(wipe_acc, key=wipe_acc.get)
        out["type"] = {"linear_x": "wipe_horizontal", "linear_y": "wipe_vertical", "radial": "radial_iris_wipe"}[k]
        prog = np.array(coverage)
    elif (zoom_total > 1.25 or zoom_total < 0.8) and zoom_consistent:
        out["type"] = "zoom_through_push_in" if zoom_total > 1 else "zoom_through_pull_out"
        prog = np.cumsum(np.log1p(T.zoom[seg]))
    elif pan_rate > 0.02:
        out["type"] = "whip_pan"
        prog = np.cumsum(np.abs(T.pan_x[seg]) + np.abs(T.pan_y[seg]))
    elif (lum.min() < min(lA, lB) - 0.12 and std.min() < 0.08) or (lum.max() > max(lA, lB) + 0.12 and std.min() < 0.08):
        out["type"] = "fade_through_black" if lum.min() < min(lA, lB) - 0.12 else "fade_through_white"
        prog = np.cumsum(np.abs(np.diff(np.r_[lA, lum])))
    elif wipe_acc and max(wipe_acc.values()) > 0.85:
        k = max(wipe_acc, key=wipe_acc.get)
        out["type"] = {"linear_x": "wipe_horizontal", "linear_y": "wipe_vertical", "radial": "radial_iris_wipe"}[k]
        prog = np.array(coverage)
    elif np.mean(rel) < 0.3 and mono > 0.8:
        out["type"] = "crossfade"
        prog = np.clip(alphas, 0, 1)
    elif coverage and np.mean(np.diff(coverage) >= -0.03) > 0.75:
        out["type"] = "shape_morph_or_foreground_wipe"
        prog = np.array(coverage)
    else:
        out["type"] = "soft_unclassified"
        prog = np.cumsum(T.d_hist[seg])
    out["crossfade_residual"] = round(float(np.mean(rel)), 3)
    if wipe_acc:
        out["wipe_fit"] = {k: round(v, 3) for k, v in wipe_acc.items()}
    return out, fit_easing(prog)


def classify_hard(i, small: dict):
    A, B = small.get(i - 1), small.get(i)
    if A is None or B is None:
        return {"type": "hard_cut"}
    ga = cv2.cvtColor(A.astype(np.uint8), cv2.COLOR_BGR2GRAY)
    gb = cv2.cvtColor(B.astype(np.uint8), cv2.COLOR_BGR2GRAY)
    ea = cv2.dilate(cv2.Canny(ga, 40, 120), np.ones((5, 5), np.uint8)) > 0
    eb = cv2.dilate(cv2.Canny(gb, 40, 120), np.ones((5, 5), np.uint8)) > 0
    iou = float((ea & eb).sum() / max(1, (ea | eb).sum()))
    # silhouette correlation (Otsu masks of blurred luma)
    ma = cv2.threshold(cv2.GaussianBlur(ga, (9, 9), 0), 0, 1, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1].astype(float)
    mb = cv2.threshold(cv2.GaussianBlur(gb, (9, 9), 0), 0, 1, cv2.THRESH_BINARY + cv2.THRESH_OTSU)[1].astype(float)
    corr = float(np.corrcoef(ma.ravel(), mb.ravel())[0, 1]) if ma.std() > 0 and mb.std() > 0 else 0.0
    corr = max(corr, -corr)  # inverted figure/ground also counts
    t = "match_cut" if (iou > 0.3 or corr > 0.6) else "hard_cut"
    return {"type": t, "edge_iou": round(iou, 3), "silhouette_corr": round(corr, 3)}


# --------------------------------------------------------------------------- bursts
def choose_windows(score: np.ndarray, L: int, n: int, blocked: np.ndarray, min_gap: int):
    """Top-n non-overlapping windows of length L by mean score, avoiding blocked frames."""
    if len(score) < L:
        return []
    cs = np.r_[0, np.cumsum(score)]
    cb = np.r_[0, np.cumsum(blocked.astype(int))]
    means = (cs[L:] - cs[:-L]) / L
    bad = (cb[L:] - cb[:-L]) > 0
    means = np.where(bad, -np.inf, means)
    picks = []
    for _ in range(n):
        s = int(np.argmax(means))
        if not np.isfinite(means[s]) or means[s] <= 0:
            break
        picks.append((s, float(means[s])))
        means[max(0, s - L - min_gap):s + L + min_gap] = -np.inf
    return picks


def contact_sheet(frames: list, labels: list, out: Path, title: str, cols: int = 8, tile_w: int = 320):
    if not frames:
        return
    h0, w0 = frames[0].shape[:2]
    tile_h = int(tile_w * h0 / w0)
    rows = math.ceil(len(frames) / cols)
    pad, head = 4, 34
    sheet = Image.new("RGB", (cols * (tile_w + pad) + pad, head + rows * (tile_h + 18 + pad) + pad), (18, 18, 22))
    dr = ImageDraw.Draw(sheet)
    dr.text((8, 8), title, fill=(235, 235, 235), font=font(16))
    f12 = font(12)
    for k, (fr, lab) in enumerate(zip(frames, labels)):
        r, c = divmod(k, cols)
        x = pad + c * (tile_w + pad)
        y = head + r * (tile_h + 18 + pad)
        im = Image.fromarray(cv2.cvtColor(cv2.resize(fr, (tile_w, tile_h), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2RGB))
        sheet.paste(im, (x, y))
        dr.text((x + 2, y + tile_h + 2), lab, fill=(200, 200, 200), font=f12)
    sheet.save(out)


# --------------------------------------------------------------------------- heroes / crops
def best_window(score_map: np.ndarray, win: tuple, mode: str = "max"):
    """Integral-image search for the win (w,h) rectangle with max/min mean score."""
    H, W = score_map.shape
    w, h = win
    ii = cv2.integral(score_map.astype(np.float64))
    sums = ii[h:, w:] - ii[:-h, w:] - ii[h:, :-w] + ii[:-h, :-w]
    idx = np.argmax(sums) if mode == "max" else np.argmin(sums)
    y, x = np.unravel_index(idx, sums.shape)
    return int(x), int(y)


def detail_crops(fr: np.ndarray, out_dir: Path, stem: str):
    H, W = fr.shape[:2]
    cw, ch = W // 3, H // 3
    sc = 4
    small = cv2.resize(fr, (W // sc, H // sc), interpolation=cv2.INTER_AREA)
    g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(g, 30, 90).astype(np.float32) / 255
    hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV).astype(np.float32)
    blur = cv2.GaussianBlur(g.astype(np.float32), (0, 0), max(2, W // sc / 40))
    glow = (blur / 255) ** 2 * (0.4 + hsv[..., 1] / 255) * (1 - cv2.GaussianBlur(edges, (0, 0), 3))
    win = (cw // sc, ch // sc)
    res = {}
    for name, m, mode in (("detail", edges, "max"), ("glow", glow, "max"), ("background", edges + 0.05 * (g / 255), "min")):
        x, y = best_window(m, win, mode)
        X, Y = x * sc, y * sc
        crop = fr[Y:Y + ch, X:X + cw]
        up = cv2.resize(crop, (cw * 2, ch * 2), interpolation=cv2.INTER_LANCZOS4)
        p = out_dir / f"{stem}_{name}_2x.png"
        cv2.imwrite(str(p), up)
        res[name] = {"file": p.name, "box_src_xywh": [X, Y, cw, ch]}
    return res



def surface_metrics(frame):
    """Outline / grain / gradient / negative-space measurements on a native frame."""
    gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 60, 160)
    dil = cv2.dilate(edges, np.ones((5, 5), np.uint8)) > 0
    # thin dark strokes = outlines: black-hat isolates lines darker than both sides
    bh = cv2.morphologyEx(gray, cv2.MORPH_BLACKHAT, np.ones((7, 7), np.uint8))
    stroke = (bh > 25) & dil
    near_black = (gray < 28) & dil
    blur = cv2.GaussianBlur(gray.astype(np.float32), (0, 0), 2.0)
    resid = gray.astype(np.float32) - blur
    flat = ~dil
    mag = np.hypot(cv2.Sobel(blur, cv2.CV_32F, 1, 0), cv2.Sobel(blur, cv2.CV_32F, 0, 1))
    small = cv2.resize(frame, (192, 108)).reshape(-1, 3).astype(np.int32)
    q = small // 16
    keys, counts = np.unique(q[:, 0] * 256 + q[:, 1] * 16 + q[:, 2], return_counts=True)
    bgkey = keys[np.argmax(counts)]
    bgq = np.array([bgkey // 256, (bgkey // 16) % 16, bgkey % 16])
    mask = (np.abs(q - bgq).max(axis=1) > 1).reshape(108, 192)
    ys, xs = np.nonzero(mask)
    return {"edge_density": round(float((edges > 0).mean()), 4),
            "dark_stroke_ratio": round(float(stroke.sum() / max(1, dil.sum())), 4),
            "near_black_edge_ratio": round(float(near_black.sum() / max(1, dil.sum())), 4),
            "grain_std_flat": round(float(resid[flat].std()) if flat.any() else 0.0, 3),
            "soft_gradient_share": round(float(((mag > 1.0) & (mag < 8.0)).mean()), 4),
            "negative_space_ratio": round(float(1 - mask.mean()), 3),
            "subject_center_of_mass": [round(float(xs.mean() / 192), 3), round(float(ys.mean() / 108), 3)] if len(xs) else [0.5, 0.5]}

# --------------------------------------------------------------------------- colour
def palette_analysis(fr_bgr: np.ndarray, k: int = 8, seed: int = 0):
    small = cv2.resize(fr_bgr, (240, 135), interpolation=cv2.INTER_AREA)
    rgb = cv2.cvtColor(small, cv2.COLOR_BGR2RGB)
    lab = rgb_to_lab(rgb.reshape(-1, 3))
    km = KMeans(n_clusters=k, n_init=3, random_state=seed).fit(lab)
    counts = np.bincount(km.labels_, minlength=k) / len(lab)
    centers = km.cluster_centers_
    rgbs = lab_to_rgb(centers)
    clusters = []
    for c, (lab_c, rgb_c, share) in enumerate(zip(centers, rgbs, counts)):
        L, C, Hh = lch(lab_c)
        clusters.append({"hex": hexc(rgb_c), "share": round(float(share), 4), "L": round(L, 1),
                         "C": round(C, 1), "h": round(Hh, 1), "_id": c})
    # drop anti-aliasing edge clusters: small clusters lying on the Lab segment
    # between two larger clusters are edge blends, not shading bands
    for cl in clusters:
        cl["edge_blend"] = False
        if cl["share"] > 0.04:
            continue
        P = centers[cl["_id"]]
        for p_ in clusters:
            for q_ in clusters:
                if p_["_id"] >= q_["_id"] or cl["_id"] in (p_["_id"], q_["_id"]) or min(p_["share"], q_["share"]) < cl["share"]:
                    continue
                A_, B_ = centers[p_["_id"]], centers[q_["_id"]]
                t_ = float(np.dot(P - A_, B_ - A_) / (np.dot(B_ - A_, B_ - A_) + 1e-9))
                if 0.12 < t_ < 0.88 and np.linalg.norm(P - (A_ + t_ * (B_ - A_))) < 6:
                    cl["edge_blend"] = True
    # hue families (ignores edge blends and clusters under 0.5% of the frame)
    fams = []
    for cl in sorted([c for c in clusters if not c["edge_blend"] and c["share"] >= 0.005], key=lambda c: -c["share"]):
        placed = False
        for f in fams:
            ref = f[0]
            neutral = cl["C"] < 8 and ref["C"] < 8
            if neutral or (cl["C"] >= 8 and ref["C"] >= 8 and abs(hue_diff(ref["h"], cl["h"])) < 28):
                f.append(cl); placed = True; break
        if not placed:
            fams.append([cl])
    bands = []
    for f in fams:
        base = f[0]
        entry = {"base": base["hex"], "base_share": base["share"], "base_LCh": [base["L"], base["C"], base["h"]],
                 "shadows": [], "highlights": []}
        for m in f[1:]:
            if abs(m["L"] - base["L"]) < 3:      # same fill, compression noise
                continue
            rec = {"hex": m["hex"], "share": m["share"],
                   "dL_pct": round((m["L"] - base["L"]) / max(1, base["L"]) * 100, 1),
                   "hue_shift_deg": round(hue_diff(base["h"], m["h"]), 1),
                   "chroma_shift": round(m["C"] - base["C"], 1)}
            (entry["shadows"] if m["L"] < base["L"] else entry["highlights"]).append(rec)
        bands.append(entry)
    # background gradient: borders + centre
    H, W = rgb.shape[:2]
    reg = {"top": rgb[:H // 10], "bottom": rgb[-H // 10:], "left": rgb[:, :W // 12], "right": rgb[:, -W // 12:],
           "center": rgb[H // 3:2 * H // 3, W // 3:2 * W // 3],
           "corners": np.concatenate([rgb[:H // 8, :W // 8].reshape(-1, 3), rgb[:H // 8, -W // 8:].reshape(-1, 3),
                                      rgb[-H // 8:, :W // 8].reshape(-1, 3), rgb[-H // 8:, -W // 8:].reshape(-1, 3)])}
    med = {k2: np.median(v.reshape(-1, 3), 0) for k2, v in reg.items()}
    Lm = {k2: float(rgb_to_lab(np.uint8([v]))[0, 0]) for k2, v in med.items()}
    grad = {k2: hexc(v) for k2, v in med.items()}
    grad["vertical_dL"] = round(Lm["bottom"] - Lm["top"], 1)
    grad["horizontal_dL"] = round(Lm["right"] - Lm["left"], 1)
    grad["vignette_dL"] = round(Lm["center"] - Lm["corners"], 1)
    grad["kind"] = ("radial_vignette" if grad["vignette_dL"] > 6 else
                    "vertical_gradient" if abs(grad["vertical_dL"]) > 6 else
                    "horizontal_gradient" if abs(grad["horizontal_dL"]) > 6 else "flat")
    # ambient glows / soft gradients: flat-vector fills quantise almost perfectly
    # to their cluster centre; glows and gradients do not. A glow = smooth
    # (no edge), poorly-quantised, brighter-than-surroundings region.
    labs = lab.reshape(H, W, 3)
    qerr = np.linalg.norm(lab - centers[km.labels_], axis=1).reshape(H, W)
    Lc = labs[..., 0]
    gm = np.hypot(cv2.Sobel(Lc, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(Lc, cv2.CV_32F, 0, 1, ksize=3)) / 8
    smooth = gm < 2.5
    soft = (qerr > 4) & smooth
    grad["soft_gradient_coverage_pct"] = round(100 * float(soft.mean()), 1)
    local_bg = cv2.GaussianBlur(Lc, (0, 0), W * 0.08)
    glow_mask = soft & (Lc > local_bg + 4)
    glow_mask = cv2.morphologyEx(glow_mask.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    nlab, cc, stats, cents = cv2.connectedComponentsWithStats(glow_mask, 8)
    glows = []
    for ci in sorted(range(1, nlab), key=lambda i: -stats[i, cv2.CC_STAT_AREA])[:4]:
        area = stats[ci, cv2.CC_STAT_AREA]
        if area < 0.003 * H * W:
            break
        m = cc == ci
        Lin = Lc[m]
        peak = np.unravel_index(np.argmax(np.where(m, Lc, -1)), m.shape)
        ring = cv2.dilate(m.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & ~m
        glows.append({"hex": hexc(np.median(rgb[m], 0)), "peak_hex": hexc(rgb[peak]),
                      "center_xy": [round(float(cents[ci][0]) / W, 3), round(float(cents[ci][1]) / H, 3)],
                      "radius_w": round(math.sqrt(area / math.pi) / W, 3),
                      "L_peak": round(float(Lin.max()), 1), "L_edge": round(float(Lc[ring].mean()), 1) if ring.any() else None,
                      "falloff_dL": round(float(Lin.max() - (Lc[ring].mean() if ring.any() else Lin.min())), 1)})
    dom = max(clusters, key=lambda c: c["share"])
    accent = max(clusters, key=lambda c: c["C"] * (0.2 + c["share"]))
    meanlab = lab.mean(0)
    warm = float(np.mean(np.cos(np.radians(np.array([c["h"] for c in clusters]) - 60)) *
                         np.array([c["C"] for c in clusters]) * counts))
    return {
        "clusters": [{k2: v for k2, v in c.items() if k2 != "_id"} for c in sorted(clusters, key=lambda c: -c["share"])],
        "bands": bands, "background": grad, "glows": glows,
        "dominant": dom["hex"], "accent": accent["hex"],
        "accent_vs_dominant_contrast": contrast(_hex2rgb(dom["hex"]), _hex2rgb(accent["hex"])),
        "mood": {"mean_L": round(float(meanlab[0]), 1),
                 "mean_chroma": round(float(np.hypot(lab[:, 1], lab[:, 2]).mean()), 1),
                 "warmth": round(warm, 2),
                 "L_p5_p95": [round(float(np.percentile(lab[:, 0], 5)), 1), round(float(np.percentile(lab[:, 0], 95)), 1)]},
    }, centers, counts


def _hex2rgb(h):
    return [int(h[i:i + 2], 16) for i in (1, 3, 5)]


def swatch_strip(pal: dict, out: Path):
    cl = pal["clusters"]
    W, H = 960, 120
    im = Image.new("RGB", (W, H + 30), (20, 20, 20))
    dr = ImageDraw.Draw(im)
    x = 0
    f = font(11)
    for c in cl:
        w = max(30, int(W * c["share"]))
        dr.rectangle([x, 0, x + w, H], fill=tuple(_hex2rgb(c["hex"])))
        dr.text((x + 3, H + 4), c["hex"], fill=(220, 220, 220), font=f)
        x += w
        if x >= W:
            break
    im.save(out)


# --------------------------------------------------------------------------- main per-video
def analyze(path: Path, outroot: Path, a) -> dict:
    slug = slugify(path)
    out = outroot / slug
    for sub in ("bursts", "hero/crops", "palettes"):
        (out / sub).mkdir(parents=True, exist_ok=True)
    log(f"== {path.name} -> {out}")
    info = probe(path)
    fps = info["fps"]
    T = pass1(path, info)
    info["frames_decoded"] = T.n
    n = T.n
    log(f"  decoded {n} frames @ {fps} fps")

    flux, rms, has_audio = audio_flux(path, fps, n)
    onsets = pick_peaks(flux, fps) if has_audio else []

    hard, soft = detect_transitions(T, fps, a)
    log(f"  hard cuts {len(hard)}, soft transitions {len(soft)}")
    statics, still_mask = static_runs(T, fps, int(fps * 0.5))

    # ---------- burst selection
    L = int(round(a.burst_s * fps))
    blocked = np.zeros(n, bool)
    for h in hard:
        blocked[max(0, h - 2):h + 2] = True
    for s, e, _ in soft:
        blocked[max(0, s - 2):e + 3] = True
    cam = np.abs(T.zoom) * 40 + np.abs(T.pan_x) * 30 + np.abs(T.pan_y) * 30
    local = np.clip(T.resid - 0.5 * cam, 0, None)
    conc = T.resid_grid.max(1) / (T.resid_grid.sum(1) + 1e-6)        # 1/16 uniform .. 1 single cell
    micro = np.where((T.resid > 0.01) & (T.resid < np.percentile(T.resid, 70)) & (cam < 0.05),
                     T.resid * conc * 8, 0)
    bursts = []
    for kind, score, cnt in (("action", local, a.n_action), ("micro_motion", micro, a.n_micro), ("camera", cam, a.n_camera)):
        taken = np.zeros(n, bool)
        for b in bursts:
            taken[b["start"]:b["end"] + 1] = True
        for s, sc in choose_windows(score, L, cnt, blocked | taken, int(fps)):
            bursts.append({"kind": kind, "start": s, "end": s + L - 1, "score": round(sc, 4)})
    trans_list = [("hard", h, h, None) for h in hard] + [("soft", s, e, br) for s, e, br in soft]
    # prioritise soft + highest change transitions
    trans_rank = sorted(trans_list, key=lambda t: (t[0] != "soft", -(t[3] or T.d_hist[t[1]])))
    for kind, s, e, _ in trans_rank[:a.n_trans]:
        mid = (s + e) // 2
        st = max(0, min(n - L, mid - L // 2))
        bursts.append({"kind": "transition", "start": st, "end": st + L - 1, "transition_at": [s, e]})

    # ---------- hero candidates
    margin = int(fps * 0.3)
    near_t = np.zeros(n, bool)
    for kind, s, e, _ in trans_list:
        near_t[max(0, s - margin):e + margin + 1] = True
    shn = T.sharp / (np.percentile(T.sharp, 95) + 1e-9)
    mot = (T.resid + cam) / (np.percentile(T.resid + cam, 95) + 1e-9)
    col = T.colorful / (np.percentile(T.colorful, 95) + 1e-9)
    hero_score = np.clip(shn, 0, 1.5) * (1.2 - np.clip(mot, 0, 1)) * (0.5 + np.clip(col, 0, 1.3)) * ~near_t
    hero_score[:int(fps)] = 0
    heroes = []
    edges = np.linspace(0, n, a.n_hero + 1).astype(int)
    for i in range(a.n_hero):
        seg = hero_score[edges[i]:edges[i + 1]]
        if len(seg) and seg.max() > 0:
            heroes.append(int(edges[i] + np.argmax(seg)))

    # ---------- beats
    bounds = [0]
    for kind, s, e, _ in sorted(trans_list, key=lambda t: t[1]):
        bounds.append((s + e) // 2 if kind == "soft" else s)
    bounds.append(n)
    bounds = sorted(set(bounds))
    beats = []
    for i in range(len(bounds) - 1):
        s, e = bounds[i], bounds[i + 1] - 1
        if e - s < 2:
            continue
        rep = s + int(np.argmax(hero_score[s:e + 1])) if hero_score[s:e + 1].max() > 0 else (s + e) // 2
        beats.append({"index": len(beats), "start": s, "end": e, "frames": e - s + 1,
                      "seconds": round((e - s + 1) / fps, 3), "tc": tc(s, fps), "rep_frame": rep})

    # ---------- pass 2
    want_full = set(heroes) | {b["rep_frame"] for b in beats}
    for b in bursts:
        want_full.update(range(b["start"], b["end"] + 1))
    want_small = set()
    for kind, s, e, _ in trans_list:
        want_small.update(range(max(0, s - 1), min(n, e + 2)))
    log(f"  pass2: {len(want_full)} full frames, {len(want_small)} transition frames")
    full, small = collect_frames(path, want_full, want_small)

    # ---------- transitions detail
    transitions = []
    for kind, s, e, br in sorted(trans_list, key=lambda t: t[1]):
        rec = {"start": s, "end": e, "frames": e - s + 1, "tc": tc(s, fps)}
        if kind == "hard":
            rec.update(classify_hard(s, small))
            rec["frames"] = 0
            rec["easing"] = None
        else:
            cls, ease = classify_soft(s, e, T, small, fps)
            rec.update(cls)
            rec["bracket_change"] = round(br, 3)
            rec["seconds"] = round((e - s + 1) / fps, 3)
            rec["easing"] = ease
        # camera continuity across the transition
        w = int(fps * 0.4)
        pre, post = slice(max(0, s - w), s), slice(e + 1, min(n, e + 1 + w))
        def cm(sl):
            return {"zoom": float(T.zoom[sl].mean()) if sl.stop > sl.start else 0.0,
                    "pan_x": float(T.pan_x[sl].mean()) if sl.stop > sl.start else 0.0}
        cpre, cpost = cm(pre), cm(post)
        moving = lambda c: abs(c["zoom"]) > 0.0005 or abs(c["pan_x"]) > 0.0008
        rec["camera_bridge"] = {
            "pre": {k: round(v, 5) for k, v in cpre.items()}, "post": {k: round(v, 5) for k, v in cpost.items()},
            "moving_into": moving(cpre), "moving_out_of": moving(cpost),
            "zoom_direction_continuous": bool(np.sign(cpre["zoom"]) == np.sign(cpost["zoom"]) and moving(cpre) and moving(cpost)),
        }
        if onsets:
            mid = (s + e) / 2
            near = min(onsets, key=lambda o: abs(o - mid))
            rec["nearest_sfx_onset_offset_frames"] = int(near - mid)
        transitions.append(rec)

    # ---------- beats detail
    for b in beats:
        s, e = b["start"], b["end"]
        sl = slice(s, e + 1)
        alive = 1 - float(still_mask[sl].mean())
        b.update({
            "camera_moves": camera_moves(T, s, e, fps),
            "zoom_total": round(float(np.prod(1 + T.zoom[sl])), 4),
            "pan_total_x": round(float(T.pan_x[sl].sum()), 4),
            "pan_total_y": round(float(T.pan_y[sl].sum()), 4),
            "mean_local_motion": round(float(T.resid[sl].mean()), 4),
            "alive_ratio": round(alive, 3),
            "sfx_onsets": [int(o) for o in onsets if s <= o <= e],
        })

    # ---------- audio <-> visual apex sync
    sync = {}
    if onsets:
        lm = cv2.GaussianBlur(local.reshape(-1, 1), (1, 5), 0).ravel()
        apex = [i for i in range(2, n - 2) if lm[i] > np.percentile(lm, 90) and lm[i] == lm[i - 2:i + 3].max()]
        # impact = sharp drop in local motion after a peak
        offs = []
        for o in onsets:
            cands = [p for p in apex if abs(p - o) <= int(fps * 0.5)]
            if cands:
                offs.append(int(min(cands, key=lambda p: abs(p - o)) - o))
        t_offs = [t["nearest_sfx_onset_offset_frames"] for t in transitions if "nearest_sfx_onset_offset_frames" in t]
        sync = {
            "onsets_total": len(onsets), "onsets_per_min": round(len(onsets) / (n / fps / 60), 1),
            "visual_apex_total": len(apex),
            "onsets_matched_to_apex_within_0.5s": len(offs),
            "apex_minus_onset_frames": {"median": float(np.median(offs)) if offs else None,
                                        "p25_p75": [float(np.percentile(offs, 25)), float(np.percentile(offs, 75))] if offs else None,
                                        "within_2_frames_pct": round(100 * np.mean(np.abs(offs) <= 2), 1) if offs else None},
            "transition_mid_minus_onset_frames": {"median": float(np.median(t_offs)) if t_offs else None,
                                                  "within_3_frames_pct": round(100 * np.mean(np.abs(t_offs) <= 3), 1) if t_offs else None},
            "note": "onsets = 2-10 kHz spectral flux peaks (pops/swooshes/clicks over narration)",
        }

    soft_t = [t for t in transitions if t["frames"] > 0]
    type_counts = {}
    for t in transitions:
        type_counts[t["type"]] = type_counts.get(t["type"], 0) + 1
    durs = np.array([b["seconds"] for b in beats]) if beats else np.array([0])
    pacing = {
        "video": info["file"], "fps": fps, "frames": n, "duration_s": round(n / fps, 2),
        "summary": {
            "beats": len(beats), "beat_seconds_median": round(float(np.median(durs)), 2),
            "beat_seconds_p10_p90": [round(float(np.percentile(durs, 10)), 2), round(float(np.percentile(durs, 90)), 2)],
            "transitions_per_min": round(len(transitions) / (n / fps / 60), 2),
            "hard_cuts": len(hard), "soft_transitions": len(soft_t),
            "transition_types": type_counts,
            "soft_transition_frames_median": float(np.median([t["frames"] for t in soft_t])) if soft_t else None,
            "easing_histogram": _hist([t["easing"]["best"] for t in soft_t if t.get("easing") and t["easing"].get("best")]),
            "camera_move_easing_histogram": _hist([m["easing"]["best"] for b in beats for m in b["camera_moves"]
                                                   if m["easing"].get("best")]),
            "frames_with_camera_motion_pct": round(100 * float(np.mean((np.abs(T.zoom) > 0.0003) |
                                                                     (np.abs(T.pan_x) > 0.0005) | (np.abs(T.pan_y) > 0.0005))), 1),
            "alive_frames_pct": round(100 * (1 - float(still_mask.mean())), 1),
            "static_runs_over_0.5s": len(statics),
            "transitions_entered_while_camera_moving_pct": round(100 * np.mean([t["camera_bridge"]["moving_into"] for t in transitions]), 1) if transitions else None,
        },
        "transitions": transitions, "beats": beats, "static_runs": statics, "audio_sync": sync,
        "thresholds": {k: getattr(a, k) for k in ("cut_thr", "soft_thr", "bracket_thr", "max_soft_s")},
    }

    # ---------- write bursts
    burst_meta = []
    for k, b in enumerate(sorted(bursts, key=lambda b: b["start"])):
        bid = f"{k:02d}_{b['kind']}_{tc(b['start'], fps).replace(':', 'm').replace('.', 's')}"
        bdir = out / "bursts" / bid
        (bdir / "frames").mkdir(parents=True, exist_ok=True)
        frames, labels, per = [], [], []
        for i in range(b["start"], b["end"] + 1):
            fr = full.get(i)
            if fr is None:
                continue
            cv2.imwrite(str(bdir / "frames" / f"f{i:06d}.png"), fr)
            frames.append(fr)
            labels.append(f"#{i} {tc(i, fps)} m{T.resid[i]:.2f} d{T.d_hist[i]:.2f}" + (" *SFX" if i in onsets else ""))
            per.append({"frame": i, "t": round(i / fps, 3), "d_hist": round(float(T.d_hist[i]), 4),
                        "local_motion": round(float(T.resid[i]), 4), "zoom": round(float(T.zoom[i]), 5),
                        "pan_x": round(float(T.pan_x[i]), 5), "pan_y": round(float(T.pan_y[i]), 5),
                        "motion_grid": [round(float(v), 3) for v in T.resid_grid[i]],
                        "sfx_onset": i in onsets})
        contact_sheet(frames, labels, bdir / "contact.png",
                      f"{slug} | {b['kind']} | frames {b['start']}-{b['end']} | {tc(b['start'], fps)} | m=local motion %w/frame, d=hist change")
        meta = dict(b, id=bid, tc=tc(b["start"], fps), frames=per)
        (bdir / "burst.json").write_text(json.dumps(meta, indent=1))
        burst_meta.append({k2: v for k2, v in meta.items() if k2 != "frames"})
    pacing["bursts"] = burst_meta

    # ---------- heroes + crops
    hero_meta = []
    for k, i in enumerate(heroes):
        fr = full.get(i)
        if fr is None:
            continue
        stem = f"hero_{k:02d}_f{i:06d}"
        up = cv2.resize(fr, (1920, 1080), interpolation=cv2.INTER_LANCZOS4)
        cv2.imwrite(str(out / "hero" / f"{stem}_1080p.png"), up)
        crops = detail_crops(fr, out / "hero" / "crops", stem)
        hero_meta.append({"frame": i, "tc": tc(i, fps), "file": f"{stem}_1080p.png",
                          "upscaled_from": f"{fr.shape[1]}x{fr.shape[0]}", "sharpness": round(float(T.sharp[i]), 1),
                          "surface": surface_metrics(fr), "crops": crops})
    contact_sheet([full[h["frame"]] for h in hero_meta], [f"#{h['frame']} {h['tc']}" for h in hero_meta],
                  out / "hero" / "hero_contact.png", f"{slug} | hero stills", cols=5, tile_w=384)

    # ---------- colour
    color_beats, all_c, all_w = [], [], []
    for b in beats:
        fr = full.get(b["rep_frame"])
        if fr is None:
            continue
        pal, centers, counts = palette_analysis(fr)
        swatch_strip(pal, out / "palettes" / f"beat_{b['index']:03d}.png")
        all_c.append(centers); all_w.append(counts * b["frames"])
        color_beats.append({"beat": b["index"], "frame": b["rep_frame"], "tc": b["tc"], **pal})
    color = {"video": info["file"], "beats": color_beats}
    if all_c:
        C = np.vstack(all_c); Wt = np.concatenate(all_w)
        kg = min(24, len(C))
        km = KMeans(n_clusters=kg, n_init=4, random_state=0).fit(C, sample_weight=Wt)
        share = np.bincount(km.labels_, weights=Wt, minlength=kg)
        share = share / share.sum()
        g = []
        for c, s in sorted(zip(km.cluster_centers_, share), key=lambda t: -t[1]):
            L_, C_, H_ = lch(c)
            g.append({"hex": hexc(lab_to_rgb([c])[0]), "share": round(float(s), 4),
                      "L": round(L_, 1), "C": round(C_, 1), "h": round(H_, 1)})
        color["global_palette"] = g
        sh = [s for cb in color_beats for band in cb["bands"] for s in band["shadows"]]
        hl = [s for cb in color_beats for band in cb["bands"] for s in band["highlights"]]
        color["shading_rules_measured"] = {
            "shadow_dL_pct_median": float(np.median([s["dL_pct"] for s in sh])) if sh else None,
            "shadow_hue_shift_deg_median": float(np.median([s["hue_shift_deg"] for s in sh])) if sh else None,
            "shadow_chroma_shift_median": float(np.median([s["chroma_shift"] for s in sh])) if sh else None,
            "highlight_dL_pct_median": float(np.median([s["dL_pct"] for s in hl])) if hl else None,
            "highlight_hue_shift_deg_median": float(np.median([s["hue_shift_deg"] for s in hl])) if hl else None,
            "n_shadow_pairs": len(sh), "n_highlight_pairs": len(hl),
            "background_kinds": _hist([cb["background"]["kind"] for cb in color_beats]),
            "beats_with_glow_pct": round(100 * np.mean([bool(cb["glows"]) for cb in color_beats]), 1),
        }
        color["palette_arc"] = [{"beat": cb["beat"], "tc": cb["tc"], **cb["mood"], "dominant": cb["dominant"],
                                 "accent": cb["accent"]} for cb in color_beats]

    # ---------- timeline.csv
    with open(out / "timeline.csv", "w", newline="") as fh:
        w = csv.writer(fh)
        w.writerow(["frame", "t", "d_hist", "mad", "pan_x", "pan_y", "zoom", "local_motion", "motion_concentration",
                    "luma", "sharpness", "colorfulness", "audio_hf_flux", "audio_rms", "sfx_onset", "static"])
        on = set(onsets)
        for i in range(n):
            w.writerow([i, round(i / fps, 4), round(T.d_hist[i], 5), round(T.mad[i], 5), round(T.pan_x[i], 6),
                        round(T.pan_y[i], 6), round(T.zoom[i], 6), round(T.resid[i], 5), round(float(conc[i]), 3),
                        round(T.luma[i], 4), round(T.sharp[i], 1), round(T.colorful[i], 2),
                        round(float(flux[i]), 3), round(float(rms[i]), 5), int(i in on), int(still_mask[i])])

    (out / "probe.json").write_text(json.dumps(info, indent=2))
    (out / "pacing.json").write_text(json.dumps(pacing, indent=1))
    (out / "color_data.json").write_text(json.dumps(color, indent=1))
    (out / "hero" / "heroes.json").write_text(json.dumps(hero_meta, indent=1))
    write_summary(out, slug, info, pacing, color, hero_meta)
    log(f"  done: {len(beats)} beats, {len(transitions)} transitions, {len(burst_meta)} bursts, {len(hero_meta)} heroes")
    return {"slug": slug, "file": info["file"], "summary": pacing["summary"],
            "shading": color.get("shading_rules_measured"), "global_palette_top12": color.get("global_palette", [])[:12]}


def _hist(items):
    d = {}
    for x in items:
        d[x] = d.get(x, 0) + 1
    return dict(sorted(d.items(), key=lambda kv: -kv[1]))


def write_summary(out: Path, slug, info, pacing, color, heroes):
    s = pacing["summary"]
    L = [f"# Forensic summary: {slug}", "",
         f"Source `{info['file']}`: {info['width']}x{info['height']} @ {info['fps']} fps, "
         f"{info['frames_decoded']} frames ({pacing['duration_s']} s).", "",
         "## Pacing", ""]
    for k, v in s.items():
        L.append(f"- **{k}**: {v}")
    L += ["", "## Transitions (first 40)", "", "| tc | type | frames | easing | camera moving in/out |", "|---|---|---|---|---|"]
    for t in pacing["transitions"][:40]:
        e = t.get("easing") or {}
        cb = t["camera_bridge"]
        L.append(f"| {t['tc']} | {t['type']} | {t['frames']} | {e.get('best') or '-'} | {cb['moving_into']}/{cb['moving_out_of']} |")
    if pacing.get("audio_sync"):
        L += ["", "## Audio-visual sync", "", "```json", json.dumps(pacing["audio_sync"], indent=1), "```"]
    if color.get("shading_rules_measured"):
        L += ["", "## Measured shading rules", "", "```json", json.dumps(color["shading_rules_measured"], indent=1), "```",
              "", "## Global palette (top 16)", ""]
        for c in color["global_palette"][:16]:
            L.append(f"- `{c['hex']}` share {c['share']:.3f}  L{c['L']} C{c['C']} h{c['h']}")
    L += ["", "## Bursts", ""]
    for b in pacing["bursts"]:
        L.append(f"- `{b['id']}` ({b['kind']}) frames {b['start']}-{b['end']}")
    L += ["", f"## Hero stills: {len(heroes)} (see hero/hero_contact.png)", ""]
    if heroes:
        for k in ("dark_stroke_ratio", "near_black_edge_ratio", "grain_std_flat", "soft_gradient_share", "negative_space_ratio"):
            v = [h["surface"][k] for h in heroes]
            L.append(f"- **{k}** median {np.median(v):.4f} (min {min(v):.4f}, max {max(v):.4f})")
    (out / "summary.md").write_text("\n".join(L))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("videos", nargs="*", help="video paths (Windows paths with spaces OK; quote them)")
    ap.add_argument("--refs-dir", help="analyse every .mp4/.mkv/.webm/.mov in this folder")
    ap.add_argument("--out", default="analysis")
    ap.add_argument("--burst-s", type=float, default=1.75)
    ap.add_argument("--n-action", type=int, default=8)
    ap.add_argument("--n-micro", type=int, default=6)
    ap.add_argument("--n-camera", type=int, default=4)
    ap.add_argument("--n-trans", type=int, default=12)
    ap.add_argument("--n-hero", type=int, default=18)
    ap.add_argument("--cut-thr", type=float, default=0.35, help="Bhattacharyya jump for a hard cut")
    ap.add_argument("--soft-thr", type=float, default=0.035, help="per-frame change marking 'in transition'")
    ap.add_argument("--bracket-thr", type=float, default=0.30, help="picture change across a soft run")
    ap.add_argument("--max-soft-s", type=float, default=2.5)
    a = ap.parse_args()

    paths = list(a.videos)
    if a.refs_dir:
        d = resolve_input(a.refs_dir)
        paths += [str(p) for p in sorted(d.iterdir()) if p.suffix.lower() in (".mp4", ".mkv", ".webm", ".mov")]
    if not paths:
        paths = DEFAULT_REFS
    resolved = []
    for p in paths:
        rp = resolve_input(p)
        if not rp.exists():
            log(f"MISSING: {p}")
            continue
        resolved.append(rp)
    if not resolved:
        log("no input videos found; pass paths or --refs-dir")
        sys.exit(2)
    outroot = Path(a.out)
    outroot.mkdir(parents=True, exist_ok=True)
    index = [analyze(p, outroot, a) for p in resolved]
    (outroot / "index.json").write_text(json.dumps(index, indent=1))
    log(f"wrote {outroot / 'index.json'}")


if __name__ == "__main__":
    main()
