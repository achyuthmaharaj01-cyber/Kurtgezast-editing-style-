#!/usr/bin/env python3
"""Phase 1 - frame-by-frame forensic extraction of reference animation videos.

For every input video writes ./analysis/<video_slug>/ :

  probe.json              container/stream facts (fps, size, frames, audio)
  frame_metrics.csv.gz    one row per frame: cut score, camera model, local motion
  pacing.json             shots, transitions (type, frames, easing), camera moves,
                          frame-hold cadence, narration beats, audio onsets + sync
  color_data.json         per-scene K-means palettes split into base / shadow /
                          highlight bands, ambient glows, background gradients
  palette_timeline.png    every scene's palette as one strip (visual audit)
  bursts/index.json       every consecutive-frame burst that was extracted
  bursts/<kind>_<nn>_f<frame>/
      frames/f<abs>.jpg   EVERY frame of the burst (1.5-3 s), named by absolute index
      contact_sheet.jpg   labelled grid of every frame (frame no., timecode, metrics)
      zoom_sheet.jpg      2x crop of the moving region (gesture / face / limb bursts)
      meta.json           per-frame metrics + why the burst was chosen
  transition_strips.jpg   one row per soft transition, sampled across its frames
  hero/                   15-20 sharpest, calmest frames spread over the timeline
  hero_1080/              same frames resampled to 1080p (lanczos; flagged when upscaled)
  crops/                  2x detail crops per hero: subject, glow, background
  SUMMARY.md              human-readable digest of all of the above

Burst kinds: transition (every frame across a scene change), action (strong local
character motion), micro (small localised change on a still camera: blinks, mouth,
pupils, brows), cycle (periodic local motion: walk / wave / idle loops).

All detection is heuristic and every raw signal is logged so Phase 2 visual
inspection can confirm or override it. Nothing is guessed: rules come from data.

Inputs may be POSIX paths, Windows paths (C:\\Users\\...\\file.mp4, spaces fine),
directories, or nothing (then references/sources.json is used). Under WSL a
Windows path is mapped to /mnt/<drive>/... ; if the file is not found there the
same file name is looked for in ./references/.

Usage:
  python -I scripts/forensic_extract.py                       # sources.json
  python -I scripts/forensic_extract.py "C:\\Users\\me\\Downloads\\clip one.mp4"
  python -I scripts/forensic_extract.py references/ --out analysis --hero 18
"""
import argparse
import colorsys
import csv
import gzip
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path, PureWindowsPath

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from sklearn.cluster import KMeans

REPO = Path(__file__).resolve().parent.parent
VIDEO_EXT = {".mp4", ".mkv", ".webm", ".mov", ".m4v", ".avi"}
SIG_W, SIG_H = 32, 18          # per-frame colour signature kept for every frame
GRID_W, GRID_H = 16, 9

# --------------------------------------------------------------------------- utils


def log(msg):
    print(f"[{time.strftime('%H:%M:%S')}] {msg}", flush=True)


def tc(frame, fps):
    t = frame / fps
    m, s = divmod(t, 60)
    return f"{int(m)}:{s:05.2f}"


def hexc(rgb):
    return "#%02X%02X%02X" % tuple(int(round(min(255, max(0, c)))) for c in rgb)


def rel_lum(rgb):
    def ch(c):
        c = c / 255.0
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = rgb
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b)


def contrast_ratio(a, b):
    la, lb = sorted([rel_lum(a), rel_lum(b)], reverse=True)
    return round((la + 0.05) / (lb + 0.05), 2)


def rgb_to_lab(rgb_arr):
    """uint8 RGB (...,3) -> CIE L*a*b* float (L 0-100)."""
    a = np.asarray(rgb_arr, dtype=np.uint8).reshape(-1, 1, 3)
    lab = cv2.cvtColor(a, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)
    lab[:, 0] *= 100.0 / 255.0
    lab[:, 1:] -= 128.0
    return lab


def lab_to_rgb(lab):
    lab = np.asarray(lab, dtype=np.float32).reshape(-1, 3).copy()
    lab[:, 0] *= 255.0 / 100.0
    lab[:, 1:] += 128.0
    lab = np.clip(lab, 0, 255).astype(np.uint8).reshape(-1, 1, 3)
    return cv2.cvtColor(lab, cv2.COLOR_LAB2RGB).reshape(-1, 3)


def lch(lab):
    L, a, b = lab
    return float(L), float(math.hypot(a, b)), float(math.degrees(math.atan2(b, a)) % 360)


def hue_delta(h1, h2):
    """signed shortest rotation h1 -> h2 in degrees."""
    return float((h2 - h1 + 180) % 360 - 180)


def smooth(x, n):
    if n <= 1 or len(x) == 0:
        return np.asarray(x, dtype=np.float64)
    k = np.ones(n) / n
    return np.convolve(np.asarray(x, dtype=np.float64), k, mode="same")


def median_filter(x, n):
    x = np.asarray(x, dtype=np.float64)
    if len(x) < n:
        return x.copy()
    pad = np.pad(x, n // 2, mode="edge")
    win = np.lib.stride_tricks.sliding_window_view(pad, n)
    return np.median(win, axis=1)[:len(x)]


def nms_peaks(score, min_sep, top, exclude=None, min_score=1e-9):
    order = np.argsort(score)[::-1]
    chosen = []
    for i in order:
        if score[i] <= min_score or len(chosen) >= top:
            break
        if exclude is not None and exclude[i]:
            continue
        if all(abs(int(i) - c) >= min_sep for c in chosen):
            chosen.append(int(i))
    return sorted(chosen)


def font(size):
    for name in ("DejaVuSansMono.ttf", "consola.ttf", "Menlo.ttc", "arial.ttf"):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    try:
        return ImageFont.load_default(size=size)
    except TypeError:
        return ImageFont.load_default()


def _np_default(o):
    if isinstance(o, np.integer):
        return int(o)
    if isinstance(o, np.floating):
        return float(o)
    if isinstance(o, np.bool_):
        return bool(o)
    if isinstance(o, np.ndarray):
        return o.tolist()
    raise TypeError(type(o).__name__)


def write_json(path, obj):
    path.write_text(json.dumps(obj, indent=2, ensure_ascii=True, default=_np_default), encoding="utf-8")


# ------------------------------------------------------------------ input handling


def resolve_input(raw):
    """Accept POSIX/Windows paths (quoted or not). Returns list of existing files."""
    s = str(raw).strip().strip('"').strip("'")
    cands = [Path(s)]
    m = re.match(r"^([A-Za-z]):[\\/](.*)$", s)
    if m and os.name != "nt":
        parts = PureWindowsPath(m.group(2)).parts
        cands.append(Path("/mnt") / m.group(1).lower() / Path(*parts))
    name = PureWindowsPath(s).name if m else Path(s).name
    cands.append(REPO / "references" / name)
    for c in cands:
        if c.is_dir():
            return sorted(p for p in c.iterdir() if p.suffix.lower() in VIDEO_EXT)
        if c.is_file():
            return [c]
    return []


def slugify(stem):
    s = re.sub(r"^YTDown\.com_YouTube_Media_", "", stem, flags=re.I)
    s = re.sub(r"^[A-Za-z0-9_-]{11}_(?=[A-Za-z])", "", s)     # YouTube video id
    s = re.sub(r"_\d{3}_\d{3,4}p$", "", s)                        # _002_720p
    s = re.sub(r"_\d{3,4}p$", "", s)
    s = re.sub(r"[^A-Za-z0-9]+", "-", s).strip("-").lower()
    return s or "video"


# ------------------------------------------------------------------------- ffmpeg


class Video:
    def __init__(self, path, ff, ffp):
        self.path, self.ff, self.ffp = Path(path), ff, ffp
        out = subprocess.run(
            [ffp, "-v", "error", "-show_entries",
             "stream=index,codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,"
             "nb_frames,pix_fmt,sample_rate,channels,start_time:format=duration,start_time,bit_rate",
             "-of", "json", str(self.path)],
            capture_output=True, text=True, check=True).stdout
        info = json.loads(out)
        v = next(s for s in info["streams"] if s["codec_type"] == "video")
        a = [s for s in info["streams"] if s["codec_type"] == "audio"]
        num, den = (int(x) for x in v["r_frame_rate"].split("/"))
        anum, aden = (int(x) for x in v.get("avg_frame_rate", "0/1").split("/"))
        self.fps = num / den
        self.avg_fps = anum / aden if aden else self.fps
        self.w, self.h = int(v["width"]), int(v["height"])
        self.duration = float(info["format"].get("duration", 0))
        self.nb_frames = int(v.get("nb_frames") or round(self.duration * self.fps))
        self.has_audio = bool(a)
        self.probe = {
            "file": self.path.name, "width": self.w, "height": self.h,
            "fps": round(self.fps, 4), "avg_fps": round(self.avg_fps, 4),
            "vfr_suspected": abs(self.fps - self.avg_fps) > 0.05,
            "duration_s": round(self.duration, 3), "nb_frames_header": self.nb_frames,
            "video_codec": v.get("codec_name"), "pix_fmt": v.get("pix_fmt"),
            "audio": [{"codec": s.get("codec_name"), "sample_rate": s.get("sample_rate"),
                       "channels": s.get("channels")} for s in a],
            "bit_rate": info["format"].get("bit_rate"),
        }

    def frames(self, w, h, start_frame=0, n=None):
        cmd = [self.ff, "-v", "error", "-nostdin"]
        if start_frame > 0:
            cmd += ["-ss", f"{(start_frame - 0.5) / self.fps:.6f}"]
        cmd += ["-i", str(self.path), "-an", "-sn", "-fps_mode", "passthrough",
                "-vf", f"scale={w}:{h}:flags=area", "-pix_fmt", "rgb24"]
        if n:
            cmd += ["-frames:v", str(n)]
        cmd += ["-f", "rawvideo", "-"]
        proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, bufsize=w * h * 3 * 8)
        size = w * h * 3
        finished = False
        try:
            while True:
                buf = proc.stdout.read(size)
                if len(buf) < size:
                    finished = True
                    break
                yield np.frombuffer(buf, np.uint8).reshape(h, w, 3)
        finally:
            if not finished:
                proc.kill()
            proc.stdout.close()
            err = proc.stderr.read().decode("utf-8", "replace")
            proc.stderr.close()
            proc.wait()
            if finished and proc.returncode:
                raise RuntimeError(f"ffmpeg decode failed ({proc.returncode}): {err[-800:]}")

    def export(self, start, n, outdir, ext="jpg", quality=2, vf=None):
        """Write frames start..start+n-1 as f<abs>.<ext>; returns written paths."""
        outdir.mkdir(parents=True, exist_ok=True)
        cmd = [self.ff, "-v", "error", "-nostdin", "-y"]
        if start > 0:
            cmd += ["-ss", f"{(start - 0.5) / self.fps:.6f}"]
        cmd += ["-i", str(self.path), "-an", "-sn", "-fps_mode", "passthrough",
                "-frames:v", str(n)]
        if vf:
            cmd += ["-vf", vf]
        if ext == "jpg":
            cmd += ["-q:v", str(quality)]
        cmd += ["-start_number", str(start), str(outdir / f"f%06d.{ext}")]
        subprocess.run(cmd, check=True)
        return [outdir / f"f{start + k:06d}.{ext}" for k in range(n)
                if (outdir / f"f{start + k:06d}.{ext}").exists()]

    def audio(self, sr=22050):
        if not self.has_audio:
            return None
        out = subprocess.run(
            [self.ff, "-v", "error", "-nostdin", "-i", str(self.path), "-vn", "-ac", "1",
             "-ar", str(sr), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        return np.frombuffer(out, np.float32)


# ------------------------------------------------------------- pass 1: per frame


def global_model(flow, weight):
    """Weighted LS fit of a similarity transform to dense flow.
    u = a*x - b*y + tx ; v = b*x + a*y + ty  (centred coords).
    returns (a, b, tx, ty, residual field)."""
    h, w = flow.shape[:2]
    ys, xs = np.mgrid[0:h, 0:w].astype(np.float32)
    xs -= (w - 1) / 2
    ys -= (h - 1) / 2
    wt = weight.ravel()
    if wt.sum() < 1e-6:
        return 0.0, 0.0, 0.0, 0.0, np.zeros((h, w), np.float32)
    x, y = xs.ravel(), ys.ravel()
    u, v = flow[..., 0].ravel(), flow[..., 1].ravel()
    A = np.zeros((2 * x.size, 4), np.float32)
    A[0::2, 0], A[0::2, 1], A[0::2, 2] = x, -y, 1
    A[1::2, 0], A[1::2, 1], A[1::2, 3] = y, x, 1
    B = np.empty(2 * x.size, np.float32)
    B[0::2], B[1::2] = u, v
    w_cur = wt.copy()
    for _ in range(3):        # IRLS (Cauchy): moving limbs/characters are outliers to the camera
        W = np.repeat(np.sqrt(w_cur), 2)
        sol, *_ = np.linalg.lstsq(A * W[:, None], B * W, rcond=None)
        a, b, tx, ty = (float(s) for s in sol)
        pu = a * xs - b * ys + tx
        pv = b * xs + a * ys + ty
        res = np.hypot(flow[..., 0] - pu, flow[..., 1] - pv)
        w_cur = wt * (1.0 / (1.0 + (res.ravel() / 0.3) ** 2))
        if w_cur.sum() < 1e-6:
            break
    return a, b, tx, ty, res


def affine_from_model(a, b, tx, ty, w, h, scale):
    cx, cy = (w - 1) / 2, (h - 1) / 2
    tx, ty = tx * scale, ty * scale
    s = 1 + a
    return np.float32([[s, -b, tx + cx - s * cx + b * cy],
                       [b, s, ty + cy - b * cx - s * cy]])


def pass1(video, aw):
    ah = int(round(aw * video.h / video.w / 2) * 2)
    fw, fh = aw // 2, ah // 2
    rows, hists, sigs, cells = [], [], [], []
    cell_area = (aw / GRID_W) * (ah / GRID_H)
    zero_cells = np.zeros((GRID_H, GRID_W), np.uint16)
    prev = prev_g = prev_small = prev_hist = None
    margin_x, margin_y = int(aw * 0.06), int(ah * 0.06)
    inner = np.zeros((ah, aw), bool)
    inner[margin_y:ah - margin_y, margin_x:aw - margin_x] = True
    t0 = time.time()
    for i, fr in enumerate(video.frames(aw, ah)):
        g = cv2.cvtColor(fr, cv2.COLOR_RGB2GRAY)
        small = cv2.pyrDown(g)
        hsv_ = cv2.cvtColor(fr, cv2.COLOR_RGB2HSV)
        hist = cv2.calcHist([hsv_], [0, 1, 2], None, [16, 4, 4], [0, 180, 0, 256, 0, 256])
        hist = cv2.normalize(hist, None).flatten().astype(np.float32)
        sig = cv2.resize(fr, (SIG_W, SIG_H), interpolation=cv2.INTER_AREA)
        lap = float(cv2.Laplacian(g, cv2.CV_32F).var())
        rg = fr[..., 0].astype(np.float32) - fr[..., 1]
        yb = 0.5 * (fr[..., 0].astype(np.float32) + fr[..., 1]) - fr[..., 2]
        colorful = float(np.hypot(rg.std(), yb.std()) + 0.3 * np.hypot(rg.mean(), yb.mean()))
        row = dict(frame=i, t=i / video.fps, cut=0.0, mad=0.0, a=0.0, b=0.0, tx=0.0, ty=0.0,
                   resid=0.0, local_px=0, local_int=0.0, lx0=0.0, ly0=0.0, lx1=0.0, ly1=0.0,
                   lcx=0.0, lcy=0.0, active_cells=0, sharp=lap, luma=float(g.mean()),
                   sat=float(hsv_[..., 1].mean()), colorful=colorful)
        if prev is not None:
            row["cut"] = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
            row["mad"] = float(np.abs(g.astype(np.int16) - prev_g).mean() / 255.0)
            flow = cv2.calcOpticalFlowFarneback(prev_small, small, None, 0.5, 3, 9, 3, 5, 1.1, 0)
            gx = cv2.Sobel(prev_small, cv2.CV_32F, 1, 0, ksize=3)
            gy = cv2.Sobel(prev_small, cv2.CV_32F, 0, 1, ksize=3)
            wt = np.clip(cv2.GaussianBlur(np.hypot(gx, gy), (5, 5), 0) / 40.0, 0, 1)
            a, b, tx, ty, res = global_model(flow, wt)
            row.update(a=a, b=b, tx=tx / fw, ty=ty / fw)          # tx/ty in frame widths
            row["resid"] = float((res * wt).sum() / max(wt.sum(), 1e-6))
            cell = cv2.resize(res * (wt > 0.15), (GRID_W, GRID_H), interpolation=cv2.INTER_AREA)
            row["active_cells"] = int((cell > 0.35).sum())
            # motion-compensated difference at analysis res -> localised change
            M = affine_from_model(a, b, tx, ty, aw, ah, aw / fw)
            warped = cv2.warpAffine(prev_g, M, (aw, ah), flags=cv2.INTER_LINEAR,
                                    borderMode=cv2.BORDER_REPLICATE)
            diff = cv2.absdiff(g, warped)
            mask = (diff > 22) & inner
            n = int(mask.sum())
            cg = cv2.resize(mask.astype(np.float32), (GRID_W, GRID_H), interpolation=cv2.INTER_AREA) * cell_area
            row["local_px"] = n
            if n:
                ys, xs = np.nonzero(mask)
                row["local_int"] = float(diff[mask].mean())
                lo, hi = (2, 98) if n > 20 else (0, 100)
                row.update(lx0=float(np.percentile(xs, lo) / aw), lx1=float(np.percentile(xs, hi) / aw),
                           ly0=float(np.percentile(ys, lo) / ah), ly1=float(np.percentile(ys, hi) / ah),
                           lcx=float(xs.mean() / aw), lcy=float(ys.mean() / ah))
        rows.append(row)
        cells.append(np.round(cg).astype(np.uint16) if prev is not None else zero_cells)
        hists.append(hist)
        sigs.append(sig)
        prev, prev_g, prev_small, prev_hist = fr, g.astype(np.int16), small, hist
        if i and i % 2000 == 0:
            log(f"  pass1 frame {i}  ({i / (time.time() - t0):.0f} fps)")
    return rows, np.array(hists), np.array(sigs), np.array(cells), (aw, ah)


# ------------------------------------------------------------ transitions & shots

EASINGS = {
    "linear": lambda t: t,
    "easeInQuad": lambda t: t * t,
    "easeOutQuad": lambda t: 1 - (1 - t) ** 2,
    "easeInOutQuad": lambda t: np.where(t < .5, 2 * t * t, 1 - (-2 * t + 2) ** 2 / 2),
    "easeInCubic": lambda t: t ** 3,
    "easeOutCubic": lambda t: 1 - (1 - t) ** 3,
    "easeInOutCubic": lambda t: np.where(t < .5, 4 * t ** 3, 1 - (-2 * t + 2) ** 3 / 2),
    "easeInOutSine": lambda t: -(np.cos(np.pi * t) - 1) / 2,
    "easeOutExpo": lambda t: np.where(t >= 1, 1, 1 - 2 ** (-10 * t)),
    "easeInExpo": lambda t: np.where(t <= 0, 0, 2 ** (10 * t - 10)),
    "easeInOutExpo": lambda t: np.where(t < .5, 2 ** (20 * t - 10) / 2, (2 - 2 ** (-20 * t + 10)) / 2),
}


def fit_easing(progress):
    p = np.asarray(progress, dtype=np.float64)
    if len(p) < 3 or not np.isfinite(p).all() or p[-1] - p[0] < 1e-9:
        return {"best": None}
    p = (p - p[0]) / (p[-1] - p[0])
    t = np.linspace(0, 1, len(p))
    errs = {k: float(np.sqrt(np.mean((f(t) - p) ** 2))) for k, f in EASINGS.items()}
    best = min(errs, key=errs.get)
    vel = np.diff(p)
    return {"best": best, "rmse": round(errs[best], 4),
            "ranking": [k for k, _ in sorted(errs.items(), key=lambda kv: kv[1])[:3]],
            "progress_11pt": [round(float(np.interp(x, t, p)), 3) for x in np.linspace(0, 1, 11)],
            "velocity_peak_at": round(float(np.argmax(vel) / max(len(vel) - 1, 1)), 3) if len(vel) else None}


def bhatt(h1, h2):
    return float(cv2.compareHist(h1, h2, cv2.HISTCMP_BHATTACHARYYA))


def classify_transition(s, e, R, sigs, hists, fps):
    """s..e inclusive are in-transition frames; s-1 is the last clean 'from' frame."""
    n = len(R)
    a0, a1 = max(0, s - 1), min(n - 1, e + 1)
    S = sigs[a0].astype(np.float32)
    E = sigs[a1].astype(np.float32)
    seg = range(s, e + 1)
    lum = np.array([R[i]["luma"] for i in seg])
    dlog = np.array([math.log1p(R[i]["a"]) for i in seg])
    tx = np.array([R[i]["tx"] for i in seg])
    ty = np.array([R[i]["ty"] for i in seg])
    rot = np.array([R[i]["b"] for i in seg])
    zoom_total = float(np.exp(dlog.sum()) - 1)
    pan = np.array([tx.sum(), ty.sum()])
    feats = {
        "from_to_hist_distance": round(bhatt(hists[a0], hists[a1]), 3),
        "zoom_total_pct": round(zoom_total * 100, 1),
        "pan_total_frame_widths": [round(float(pan[0]), 3), round(float(pan[1]), 3)],
        "rotation_total_deg": round(float(np.degrees(rot.sum())), 2),
        "luma_from_min_to": [round(R[a0]["luma"], 1), round(float(lum.min()), 1), round(R[a1]["luma"], 1)],
        "luma_max": round(float(lum.max()), 1),
        "mean_local_motion": round(float(np.mean([R[i]["resid"] for i in seg])), 3),
    }
    # crossfade test: every in-between frame ~ (1-alpha)*S + alpha*E
    D = (E - S).ravel()
    dn = float(D @ D)
    alphas, blend_res = [], []
    if dn > 1e-3:
        for i in seg:
            X = sigs[i].astype(np.float32).ravel() - S.ravel()
            al = float(np.clip((X @ D) / dn, 0, 1))
            alphas.append(al)
            blend_res.append(float(np.linalg.norm(X - al * D) / math.sqrt(dn)))
    feats["blend_residual"] = round(float(np.mean(blend_res)), 3) if blend_res else None
    # wipe test: pixels flip from S to E along a spatial pattern
    diffmask = np.abs(E - S).sum(-1) > 40
    wipe_acc, wipe_dir, wipe_prog = 0.0, None, []
    if diffmask.sum() > 20:
        ys, xs = np.mgrid[0:SIG_H, 0:SIG_W].astype(np.float32)
        xs, ys = xs / (SIG_W - 1), ys / (SIG_H - 1)
        r = np.hypot(xs - .5, ys - .5)
        pats = {"left_to_right": xs, "right_to_left": 1 - xs, "top_to_bottom": ys,
                "bottom_to_top": 1 - ys, "iris_out(center_first)": r, "iris_in(edges_first)": 1 - r,
                "diag_tl_br": xs + ys, "diag_tr_bl": (1 - xs) + ys,
                "diag_bl_tr": xs + (1 - ys), "diag_br_tl": 2 - xs - ys}
        endmasks = []
        for i in seg:
            X = sigs[i].astype(np.float32)
            em = np.abs(X - E).sum(-1) < np.abs(X - S).sum(-1)
            endmasks.append(em)
            wipe_prog.append(float(em[diffmask].mean()))
        scores = {}
        for name, P in pats.items():
            accs = []
            for em, pr in zip(endmasks, wipe_prog):
                if 0.12 < pr < 0.88:
                    vals = P[diffmask]
                    tgt = em[diffmask]
                    thr = np.quantile(vals, pr)
                    accs.append(float(((vals <= thr) == tgt).mean()))
            if accs:
                scores[name] = float(np.mean(accs))
        if scores:
            wipe_dir = max(scores, key=scores.get)
            wipe_acc = scores[wipe_dir]
    feats["wipe_pattern_accuracy"] = round(wipe_acc, 3)
    # decide
    lum_lo = min(R[a0]["luma"], R[a1]["luma"])
    lum_hi = max(R[a0]["luma"], R[a1]["luma"])
    if lum.min() < 18 and lum.min() < 0.35 * lum_lo:
        kind, progress = "fade_through_black", None
    elif lum.max() > 225 and lum.max() > lum_hi + 40:
        kind, progress = "flash_white", None
    elif abs(math.log1p(zoom_total)) > 0.22:
        kind = "zoom_through_in" if zoom_total > 0 else "zoom_through_out"
        progress = np.concatenate([[0], np.cumsum(dlog)])
    elif np.hypot(*pan) > 0.45:
        ang = math.degrees(math.atan2(pan[1], pan[0]))
        dirs = ["right", "down", "left", "up"]
        kind = "whip_pan_camera_moves_" + dirs[int(((ang + 45) % 360) // 90)]
        cum = np.cumsum(np.hypot(tx, ty))
        progress = np.concatenate([[0], cum])
    elif feats["blend_residual"] is not None and feats["blend_residual"] < 0.22:
        kind, progress = "crossfade", np.array([0] + alphas + [1])
    elif wipe_acc > 0.85:
        kind, progress = "wipe_" + wipe_dir, np.array([0] + wipe_prog + [1])
    else:
        kind, progress = "morph_or_composite", None
    if progress is None:
        progress = np.concatenate([[0], np.cumsum([R[i]["cut"] for i in seg])])
        feats["progress_source"] = "cumulative_hist_change"
    return kind, feats, fit_easing(progress)


def detect_transitions(R, hists, sigs, fps, cut_thr, soft_thr):
    n = len(R)
    d = np.array([r["cut"] for r in R])
    cuts = []
    for i in range(1, n):
        nb = np.concatenate([d[max(1, i - 6):i], d[i + 1:i + 7]])
        nbm = float(np.median(nb)) if nb.size else 0.0
        nbx = float(nb.max()) if nb.size else 0.0
        if d[i] >= cut_thr and d[i] >= 3 * nbm + 0.05 and nbx <= 0.6 * d[i]:
            cuts.append(i)
    if soft_thr is None:
        soft_thr = max(0.03, float(np.percentile(d, 75)) * 3)
    is_cut = np.zeros(n, bool)
    is_cut[cuts] = True
    hot = (d > soft_thr) & ~is_cut
    runs, i = [], 1
    while i < n:
        if hot[i]:
            j = i
            while j + 1 < n and (hot[j + 1] or (j + 2 < n and hot[j + 2] and not is_cut[j + 1])
                                 or (j + 3 < n and hot[j + 3] and not is_cut[j + 1] and not is_cut[j + 2])):
                j += 1
            runs.append((i, j))
            i = j + 1
        else:
            i += 1
    soft = []
    for s, e in runs:
        L = e - s + 1
        if L < 3 or L > 4 * fps:
            continue
        if is_cut[s:e + 1].any():
            continue
        if bhatt(hists[max(0, s - 1)], hists[min(n - 1, e + 1)]) < 0.22:
            continue
        soft.append((s, e))
    trans = []
    for c in cuts:
        before = [math.hypot(R[k]["tx"], R[k]["ty"]) for k in range(max(1, c - 4), c)]
        after = [math.hypot(R[k]["tx"], R[k]["ty"]) for k in range(c + 1, min(n, c + 5))]
        fast = bool(before and after and np.median(before) > 0.02 and np.median(after) > 0.02)
        trans.append({"type": "whip_pan_cut" if fast else "hard_cut", "start": c, "end": c, "frames": 1,
                      "cut_score": round(float(d[c]), 3),
                      "pan_speed_fw_per_frame_before_after": [round(float(np.median(before)), 4) if before else 0,
                                                              round(float(np.median(after)), 4) if after else 0]})
    for s, e in soft:
        kind, feats, ease = classify_transition(s, e, R, sigs, hists, fps)
        trans.append({"type": kind, "start": s, "end": e, "frames": e - s + 1,
                      "duration_s": round((e - s + 1) / fps, 3), "features": feats, "easing": ease})
    trans.sort(key=lambda t: t["start"])
    for t in trans:
        t["timecode"] = tc(t["start"], fps)
        lo, hi = t["start"] - 1, t["end"] + 1
        lead = 0
        while lo - lead > 0 and moving(R[lo - lead]):
            lead += 1
        tail = 0
        while hi + tail < n and moving(R[hi + tail]):
            tail += 1
        t["camera_lead_in_frames"] = lead
        t["camera_lead_out_frames"] = tail
        t["bridged_by_camera_motion"] = bool(lead >= 3 and tail >= 3)
    return trans, soft_thr


def moving(r, thr=0.0008):
    return abs(r["tx"]) > thr or abs(r["ty"]) > thr or abs(r["a"]) > thr or abs(r["b"]) > thr


def build_shots(R, trans, fps):
    n = len(R)
    bounds, cur = [], 0
    for t in trans:
        if t["start"] > cur:
            bounds.append((cur, t["start"] - 1, t["type"]))
        cur = t["end"] + 1 if t["type"] not in ("hard_cut", "whip_pan_cut") else t["start"]
    if cur < n:
        bounds.append((cur, n - 1, None))
    shots = []
    for k, (s, e, into) in enumerate(bounds):
        seg = R[s:e + 1]
        if not seg:
            continue
        mv = np.array([moving(r) for r in seg])
        loc = np.array([r["local_px"] > 30 for r in seg])
        dead = np.array([(r["mad"] < 0.0015 and not moving(r) and r["local_px"] < 6) for r in seg])
        longest, run = 0, 0
        for x in dead:
            run = run + 1 if x else 0
            longest = max(longest, run)
        lo, hi = s + int(0.1 * (e - s)), e - int(0.1 * (e - s))
        cand = range(lo, hi + 1)
        key = max(cand, key=lambda i: R[i]["sharp"] / (1 + 400 * R[i]["mad"] + 50 * R[i]["resid"]))
        zoom = float(np.exp(sum(math.log1p(r["a"]) for r in seg)) - 1)
        shots.append({
            "index": k, "start": s, "end": e, "frames": e - s + 1,
            "duration_s": round((e - s + 1) / fps, 3), "timecode": tc(s, fps),
            "keyframe": key, "ends_with": into,
            "camera_moving_ratio": round(float(mv.mean()), 3),
            "local_animation_ratio": round(float(loc.mean()), 3),
            "dead_frame_ratio": round(float(dead.mean()), 3),
            "longest_static_run_frames": int(longest),
            "camera_total_pan_frame_widths": [round(float(sum(r["tx"] for r in seg)), 3),
                                              round(float(sum(r["ty"] for r in seg)), 3)],
            "camera_total_zoom_pct": round(zoom * 100, 2),
            "camera_zoom_pct_per_s": round(zoom * 100 / max((e - s + 1) / fps, 1e-6), 2),
        })
    return shots


def camera_moves(R, fps, min_len_s=0.4):
    n = len(R)
    sp = np.array([max(abs(r["tx"]), abs(r["ty"]), abs(r["a"]), abs(r["b"])) for r in R])
    cutish = np.array([r["cut"] > 0.25 for r in R])
    sp[cutish] = 0
    sp = median_filter(sp, 5)
    on = sp > 0.0008
    moves, i = [], 0
    while i < n:
        if on[i]:
            j = i
            while j + 1 < n and on[j + 1]:
                j += 1
            seg = R[i:j + 1]
            tot_z = abs(float(np.exp(sum(math.log1p(r["a"]) for r in seg)) - 1))
            tot_p = math.hypot(sum(r["tx"] for r in seg), sum(r["ty"] for r in seg))
            if (j - i + 1) >= min_len_s * fps and (tot_z >= 0.015 or tot_p >= 0.02):
                tx = np.array([r["tx"] for r in seg])
                ty = np.array([r["ty"] for r in seg])
                dl = np.array([math.log1p(r["a"]) for r in seg])
                rot = np.array([r["b"] for r in seg])
                pan = math.hypot(tx.sum(), ty.sum())
                zoom = float(np.exp(dl.sum()) - 1)
                if abs(math.log1p(zoom)) * 2.0 >= pan:
                    kind = "push_in" if zoom > 0 else "pull_out"
                    prog = np.concatenate([[0], np.cumsum(dl)])
                else:
                    ang = math.degrees(math.atan2(ty.sum(), tx.sum()))
                    # content flows (tx) opposite to camera direction
                    kind = "pan_camera_" + ["left", "up", "right", "down"][int(((ang + 45) % 360) // 90)]
                    prog = np.concatenate([[0], np.cumsum(np.hypot(tx, ty))])
                if abs(np.degrees(rot.sum())) > 3:
                    kind += "+roll"
                speeds = np.hypot(tx, ty)
                moves.append({
                    "type": kind, "start": i, "end": j, "frames": j - i + 1,
                    "duration_s": round((j - i + 1) / fps, 3), "timecode": tc(i, fps),
                    "total_zoom_pct": round(zoom * 100, 2), "total_pan_frame_widths": round(pan, 3),
                    "zoom_pct_per_s": round(zoom * 100 * fps / (j - i + 1), 2),
                    "pan_frame_widths_per_s": round(pan * fps / (j - i + 1), 3),
                    "peak_pan_speed_fw_per_s": round(float(speeds.max() * fps), 3),
                    "easing": fit_easing(prog),
                })
            i = j + 1
        else:
            i += 1
    return moves


def hold_cadence(R, shots):
    """How often a frame repeats the previous one while something is moving."""
    out = {}
    for name, sel in (("during_camera_moves", lambda r: moving(r) or r["mad"] < 0.0015),
                      ("during_local_animation", lambda r: r["local_px"] > 30 or r["mad"] < 0.0015)):
        holds, total, runs, run = 0, 0, [], 0
        for k in range(1, len(R)):
            r, p = R[k], R[k - 1]
            ctx = (moving(p) if name.startswith("during_camera") else p["local_px"] > 30)
            if not ctx:
                if run:
                    runs.append(run)
                run = 0
                continue
            total += 1
            dup = r["mad"] < 0.0015 and r["local_px"] < 6 and not moving(r)
            if dup:
                holds += 1
                run += 1
            elif run:
                runs.append(run)
                run = 0
        out[name] = {"frames_considered": total,
                     "held_frame_ratio": round(holds / total, 3) if total else None,
                     "hold_run_histogram": {str(k): runs.count(k) for k in sorted(set(runs))[:6]},
                     "interpretation": "~0.5 => animated on twos, ~0 => on ones"}
    return out


# --------------------------------------------------------------------- audio


def audio_analysis(video, fps, trans, R):
    y = video.audio()
    if y is None or len(y) < 2048:
        return {"available": False}
    sr, nfft, hop = 22050, 1024, 220
    win = np.hanning(nfft).astype(np.float32)
    nfr = 1 + (len(y) - nfft) // hop
    flux = np.zeros(nfr, np.float32)
    rms = np.zeros(nfr, np.float32)
    cent = np.zeros(nfr, np.float32)
    freqs = np.fft.rfftfreq(nfft, 1 / sr).astype(np.float32)
    prev = None
    chunk = 4096
    for c0 in range(0, nfr, chunk):
        c1 = min(nfr, c0 + chunk)
        idx = (np.arange(c0, c1)[:, None] * hop + np.arange(nfft)[None, :])
        fr = y[idx] * win
        mag = np.abs(np.fft.rfft(fr, axis=1)).astype(np.float32)
        lm = np.log1p(mag * 10)
        rms[c0:c1] = np.sqrt((fr ** 2).mean(1))
        cent[c0:c1] = (mag * freqs).sum(1) / (mag.sum(1) + 1e-9)
        dif = np.diff(np.vstack([lm[:1] if prev is None else prev[None], lm]), axis=0)
        flux[c0:c1] = np.maximum(dif, 0).sum(1)
        prev = lm[-1]
    med = median_filter(flux, 21)
    mad = np.median(np.abs(flux - np.median(flux))) + 1e-6
    thr = med + 4 * mad
    onsets, last = [], -999
    for i in range(1, nfr - 1):
        if flux[i] > thr[i] and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1] and i - last >= 5:
            t = i * hop / sr
            onsets.append({"t": round(t, 3), "frame": int(round(t * fps)),
                           "strength": round(float((flux[i] - med[i]) / mad), 1),
                           "spectral_centroid_hz": int(cent[i])})
            last = i
    # narration pauses -> beats
    db = 20 * np.log10(rms + 1e-7)
    floor = np.percentile(db, 10)
    speech = np.percentile(db, 70)
    quiet = db < floor + 0.35 * (speech - floor)
    pauses, i = [], 0
    min_pause = int(0.28 * sr / hop)
    while i < nfr:
        if quiet[i]:
            j = i
            while j + 1 < nfr and quiet[j + 1]:
                j += 1
            if j - i + 1 >= min_pause:
                pauses.append((i * hop / sr, (j + 1) * hop / sr))
            i = j + 1
        else:
            i += 1
    beats, prev_end = [], 0.0
    for a, b in pauses:
        if a - prev_end > 0.3:
            beats.append({"start_s": round(prev_end, 3), "end_s": round(a, 3),
                          "duration_s": round(a - prev_end, 3), "pause_after_s": round(b - a, 3)})
        prev_end = b
    # sync: onsets vs visual events
    of = np.array([o["frame"] for o in onsets]) if onsets else np.array([])

    def near(frames, tol=2):
        if not len(of) or not frames:
            return None
        offs = [int(of[np.argmin(np.abs(of - f))] - f) for f in frames]
        hit = float(np.mean([abs(o) <= tol for o in offs]))
        dens = len(of) / max(len(R), 1)
        chance = 1 - (1 - dens) ** (2 * tol + 1)
        return {"events": len(frames), "within_pm%d_frames" % tol: round(hit, 3),
                "chance_level": round(chance, 3), "median_offset_frames": int(np.median(offs)),
                "offset_histogram": {str(k): offs.count(k) for k in range(-tol - 2, tol + 3)}}

    lm = smooth([r["resid"] for r in R], 3)
    impacts = [i for i in range(2, len(lm) - 2)
               if lm[i - 1] > 0.6 and lm[i - 1] - lm[i + 1] > 0.4 and lm[i - 1] >= lm[i - 2]]
    return {
        "available": True,
        "onsets": onsets,
        "onset_rate_per_s": round(len(onsets) / max(len(y) / sr, 1e-6), 2),
        "narration_pauses": [{"start_s": round(a, 3), "end_s": round(b, 3)} for a, b in pauses],
        "narration_beats": beats,
        "sync": {
            "hard_cuts_vs_onsets": near([t["start"] for t in trans if t["type"] in ("hard_cut", "whip_pan_cut")]),
            "soft_transition_starts_vs_onsets": near([t["start"] for t in trans if t["type"] not in ("hard_cut", "whip_pan_cut")]),
            "motion_impacts_vs_onsets": near(impacts[:2000]),
            "note": "onsets include speech syllables; compare against chance_level before trusting",
        },
    }


# ------------------------------------------------------------------- bursts


def micro_scores(cells, still, fps):
    """Per grid cell: change at frame i vs the same cell's activity in a quiet ring of
    frames around it (excluding +-event window). Blinks / mouth pops / pupil darts are
    brief, reversible and local; a limb that keeps sweeping through keeps its ring busy."""
    n = len(cells)
    c = cells.reshape(n, -1).astype(np.float32)
    cs = np.vstack([np.zeros((1, c.shape[1]), np.float32), np.cumsum(c, 0)])

    def win_mean(a, b):            # mean over frames [a, b) per cell, clipped
        a, b = np.clip(a, 0, n), np.clip(b, 0, n)
        cnt = np.maximum(b - a, 1)[:, None]
        return (cs[b] - cs[a]) / cnt
    idx = np.arange(n)
    near, far = max(3, int(fps * 0.1)), max(10, int(fps * 0.5))
    ring = 0.5 * (win_mean(idx - far, idx - near) + win_mean(idx + near + 4, idx + far + 4))
    score = c / (1.0 + ring) * (c >= 4)
    score[~still] = 0
    best_cell = score.argmax(1)
    return score.max(1), best_cell


def pick_bursts(R, trans, fps, args, cells):
    n = len(R)
    blen = int(round(args.burst_s * fps))
    near_trans = np.zeros(n, bool)
    for t in trans:
        near_trans[max(0, t["start"] - int(0.5 * fps)):min(n, t["end"] + int(0.5 * fps) + 1)] = True
    bursts = []
    # transitions: all soft ones first, then hard cuts spread evenly
    soft = [t for t in trans if t["type"] not in ("hard_cut", "whip_pan_cut")]
    hard = [t for t in trans if t["type"] in ("hard_cut", "whip_pan_cut")]
    budget = args.max_transition_bursts
    chosen = soft[:budget]
    rest = budget - len(chosen)
    if rest > 0 and hard:
        step = max(1, len(hard) // rest)
        chosen += hard[::step][:rest]
    for t in sorted(chosen, key=lambda t: t["start"]):
        L = min(int(3 * fps), max(blen, t["frames"] + int(0.5 * fps)))
        mid = (t["start"] + t["end"]) // 2
        s = max(0, min(n - L, mid - L // 2))
        bursts.append({"kind": "transition", "start": s, "frames": L, "event": [t["start"], t["end"]],
                       "reason": f"{t['type']} at {t['timecode']} ({t['frames']} f)"})
    camera_still = np.array([not moving(r) for r in R])
    resid = np.array([r["resid"] for r in R])
    lpx = np.array([r["local_px"] for r in R], dtype=np.float64)
    area = lpx / (args._aw * args._ah)
    # action: sustained strong local motion
    act = smooth(resid * (area > 0.004), int(fps))
    for p in nms_peaks(act, int(4 * fps), args.max_action_bursts, near_trans, 0.15):
        bursts.append({"kind": "action", "start": max(0, min(n - blen, p - blen // 2)), "frames": blen,
                       "event": [p, p], "reason": f"local motion energy {act[p]:.2f}"})
    # micro: small, intense, localised change on a still camera (blink/mouth/pupil)
    small = (area > 0.00015) & (area < 0.03) & camera_still
    micro, mcell = micro_scores(cells, camera_still & (area < 0.05), fps)
    for p in nms_peaks(micro, int(3 * fps), args.max_micro_bursts, near_trans, 2.0):
        cy, cx = divmod(int(mcell[p]), GRID_W)
        bursts.append({"kind": "micro", "start": max(0, min(n - blen, p - blen // 2)), "frames": blen,
                       "event": [p, p], "cell_norm": [round((cx + .5) / GRID_W, 3), round((cy + .5) / GRID_H, 3)],
                       "reason": f"local spike x{micro[p]:.1f} vs quiet ring, cell ({cx},{cy}) "
                                 f"{int(cells[p][cy, cx])}px"})
    # cycle: periodic local motion
    w = int(2 * fps)
    sig = resid.copy()
    cyc = np.zeros(n)
    period = np.zeros(n, int)
    for c in range(w // 2, n - w // 2, max(1, int(fps // 4))):
        x = sig[c - w // 2:c + w // 2]
        if x.mean() < 0.15 or near_trans[c]:
            continue
        x = x - x.mean()
        den = float((x * x).sum())
        if den < 1e-6:
            continue
        ac = np.array([(x[:-k] * x[k:]).sum() / den for k in range(5, int(fps) + 1)])
        k = int(np.argmax(ac))
        cyc[c] = ac[k] * sig[c - w // 2:c + w // 2].mean()
        period[c] = k + 5
    for p in nms_peaks(cyc, int(5 * fps), args.max_cycle_bursts, near_trans, 0.08):
        bursts.append({"kind": "cycle", "start": max(0, min(n - blen, p - blen // 2)), "frames": blen,
                       "event": [p, p], "reason": f"periodic local motion, energy period ~{period[p]} f",
                       "motion_energy_period_frames": int(period[p]),
                       "note": "speed peaks twice per back-and-forth swing: limb cycle may be 2x this"})
    return bursts


def zoom_box(R, s, L, aw, ah, min_size=0.25):
    xs0, ys0, xs1, ys1 = [], [], [], []
    for r in R[s:s + L]:
        if r["local_px"] >= 6:
            xs0.append(r["lx0"]); ys0.append(r["ly0"]); xs1.append(r["lx1"]); ys1.append(r["ly1"])
    if not xs0:
        return None
    x0, y0, x1, y1 = (float(np.percentile(xs0, 10)), float(np.percentile(ys0, 10)),
                      float(np.percentile(xs1, 90)), float(np.percentile(ys1, 90)))
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    bw = max(x1 - x0 + 0.06, min_size)
    bh = max(y1 - y0 + 0.06, bw)            # normalised; equal => 16:9 in pixels
    bw = max(bw, bh)
    bw, bh = min(bw, 1.0), min(bw, 1.0)
    x0 = min(max(0.0, cx - bw / 2), 1 - bw)
    y0 = min(max(0.0, cy - bh / 2), 1 - bh)
    return x0, y0, bw, bh


def contact_sheet(paths, R, fps, title, out, event=None, crop=None, tile_w=320, cols=8):
    if not paths:
        return
    im0 = Image.open(paths[0])
    W, H = im0.size
    if crop:
        x0, y0, bw, bh = crop
        box = (int(x0 * W), int(y0 * H), int((x0 + bw) * W), int((y0 + bh) * H))
        cw, ch = box[2] - box[0], box[3] - box[1]
        tile_w = min(480, max(tile_w, cw * 2))
        tile_h = int(tile_w * ch / cw)
    else:
        box = None
        tile_h = int(tile_w * H / W)
    lab_h, head = 30, 44
    rows = math.ceil(len(paths) / cols)
    sheet = Image.new("RGB", (cols * tile_w, head + rows * (tile_h + lab_h)), (18, 18, 22))
    dr = ImageDraw.Draw(sheet)
    f1, f2 = font(18), font(12)
    dr.text((8, 10), title, fill=(235, 235, 235), font=f1)
    for k, p in enumerate(paths):
        fi = int(p.stem[1:])
        im = Image.open(p).convert("RGB")
        if box:
            im = im.crop(box)
        im = im.resize((tile_w, tile_h), Image.LANCZOS)
        x, y = (k % cols) * tile_w, head + (k // cols) * (tile_h + lab_h)
        sheet.paste(im, (x, y))
        if event and event[0] <= fi <= event[1]:
            dr.rectangle([x, y, x + tile_w - 1, y + tile_h - 1], outline=(255, 176, 0), width=3)
        r = R[fi] if fi < len(R) else None
        dr.text((x + 4, y + tile_h + 2), f"f{fi}  {tc(fi, fps)}  +{k}", fill=(230, 230, 230), font=f2)
        if r:
            mv = "cam" if moving(r) else "   "
            dr.text((x + 4, y + tile_h + 15),
                    f"cut{r['cut']:.2f} mot{r['resid']:.2f} loc{r['local_px']} {mv}",
                    fill=(150, 160, 175), font=f2)
    sheet.save(out, quality=88)


def export_bursts(video, R, sigs, bursts, outdir, fps, aw, ah, keep_frames):
    bdir = outdir / "bursts"
    bdir.mkdir(exist_ok=True)
    counters, index = {}, []
    for b in bursts:
        counters[b["kind"]] = counters.get(b["kind"], 0) + 1
        name = f"{b['kind']}_{counters[b['kind']]:02d}_f{b['start']:06d}"
        d = bdir / name
        paths = video.export(b["start"], b["frames"], d / "frames", "jpg", 2)
        align = None
        if paths:
            im = cv2.cvtColor(cv2.imread(str(paths[0])), cv2.COLOR_BGR2RGB)
            im = cv2.resize(cv2.resize(im, (aw, ah), interpolation=cv2.INTER_AREA),
                            (SIG_W, SIG_H), interpolation=cv2.INTER_AREA).astype(np.float32)
            errs = {o: float(np.abs(im - sigs[b["start"] + o]).mean())
                    for o in range(-2, 3) if 0 <= b["start"] + o < len(sigs)}
            best = min(errs, key=errs.get)
            align = {"best_offset": best, "err_at_0": round(errs.get(0, -1), 2),
                     "ok": best == 0 or abs(errs[best] - errs.get(0, 1e9)) < 0.5}
        title = f"{name}   {b['reason']}   {len(paths)} frames @ {fps:.3f} fps"
        contact_sheet(paths, R, fps, title, d / "contact_sheet.jpg", b["event"])
        crop = None
        if b["kind"] in ("micro", "action", "cycle"):
            if b["kind"] == "micro":
                cxn, cyn = b["cell_norm"]
                sz = 0.2
                crop = (min(max(0.0, cxn - sz / 2), 1 - sz), min(max(0.0, cyn - sz / 2), 1 - sz), sz, sz)
            else:
                crop = zoom_box(R, b["start"], b["frames"], aw, ah)
            if crop:
                contact_sheet(paths, R, fps, title + "  [2x zoom on moving region]",
                              d / "zoom_sheet.jpg", b["event"], crop=crop, cols=6)
        meta = dict(b, name=name, timecode=tc(b["start"], fps), frame_alignment=align,
                    zoom_box_norm=[round(v, 4) for v in crop] if crop else None,
                    per_frame=[{k: (round(v, 4) if isinstance(v, float) else v)
                                for k, v in R[i].items() if k in ("frame", "cut", "mad", "a", "tx", "ty",
                                                                   "resid", "local_px", "lcx", "lcy")}
                               for i in range(b["start"], min(len(R), b["start"] + b["frames"]))])
        write_json(d / "meta.json", meta)
        index.append({k: meta[k] for k in ("name", "kind", "start", "frames", "timecode", "reason",
                                             "event", "frame_alignment")})
        if not keep_frames:
            shutil.rmtree(d / "frames", ignore_errors=True)
    write_json(bdir / "index.json", index)
    return index


def transition_strips(outdir, trans, fps, per_row=10, tile_w=192):
    soft = [t for t in trans if t["type"] not in ("hard_cut", "whip_pan_cut")]
    rows = []
    for t in soft:
        cands = sorted((outdir / "bursts").glob(f"transition_*"))
        for c in cands:
            meta = json.loads((c / "meta.json").read_text())
            if meta["event"] == [t["start"], t["end"]] and (c / "frames").exists():
                rows.append((t, c / "frames"))
                break
    if not rows:
        return
    tile_h = None
    imgs = []
    for t, fdir in rows:
        idx = np.linspace(t["start"] - 1, t["end"] + 1, per_row).round().astype(int)
        ims = []
        for i in idx:
            p = fdir / f"f{i:06d}.jpg"
            if p.exists():
                im = Image.open(p).convert("RGB")
                tile_h = tile_h or int(tile_w * im.size[1] / im.size[0])
                ims.append(im.resize((tile_w, tile_h), Image.LANCZOS))
        imgs.append((t, ims))
    lab = 22
    sheet = Image.new("RGB", (per_row * tile_w, len(imgs) * (tile_h + lab)), (18, 18, 22))
    dr = ImageDraw.Draw(sheet)
    f = font(13)
    for r, (t, ims) in enumerate(imgs):
        y = r * (tile_h + lab)
        dr.text((4, y + 4), f"{t['timecode']}  {t['type']}  {t['frames']}f  ease={t['easing'].get('best')}",
                fill=(235, 235, 235), font=f)
        for k, im in enumerate(ims):
            sheet.paste(im, (k * tile_w, y + lab))
    sheet.save(outdir / "transition_strips.jpg", quality=88)


# --------------------------------------------------------------------- colour


def background_gradient(rgb, lab):
    h, w = rgb.shape[:2]
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    grad = cv2.GaussianBlur(cv2.magnitude(cv2.Sobel(g, cv2.CV_32F, 1, 0), cv2.Sobel(g, cv2.CV_32F, 0, 1)),
                            (0, 0), 2)
    flat = grad < 12
    L = lab.reshape(h, w, 3)

    def region(m):
        m = m & flat
        if m.sum() < 30:
            return None
        return L[m].mean(0)
    bands = int(h * 0.15)
    regions = {"top": np.zeros((h, w), bool), "bottom": np.zeros((h, w), bool),
               "left": np.zeros((h, w), bool), "right": np.zeros((h, w), bool)}
    regions["top"][:bands] = True
    regions["bottom"][-bands:] = True
    regions["left"][:, :int(w * 0.12)] = True
    regions["right"][:, -int(w * 0.12):] = True
    yy, xx = np.mgrid[0:h, 0:w]
    rr = np.hypot((xx - w / 2) / (w / 2), (yy - h / 2) / (h / 2))
    regions["center"] = rr < 0.35
    regions["corners"] = rr > 1.15
    out = {}
    for k, m in regions.items():
        v = region(m)
        out[k] = None if v is None else hexc(lab_to_rgb(v)[0])
        out[k + "_L"] = None if v is None else round(float(v[0]), 1)
    dv = (out["bottom_L"] - out["top_L"]) if out["top_L"] is not None and out["bottom_L"] is not None else None
    dh = (out["right_L"] - out["left_L"]) if out["left_L"] is not None and out["right_L"] is not None else None
    vig = (out["corners_L"] - out["center_L"]) if out["corners_L"] is not None and out["center_L"] is not None else None
    out["vertical_delta_L"] = None if dv is None else round(dv, 1)
    out["horizontal_delta_L"] = None if dh is None else round(dh, 1)
    out["vignette_delta_L"] = None if vig is None else round(vig, 1)
    out["flat_area_ratio"] = round(float(flat.mean()), 3)
    hp = g.astype(np.float32) - cv2.GaussianBlur(g.astype(np.float32), (0, 0), 1.5)
    out["grain_std_in_flat_areas"] = round(float(hp[flat].std()), 3) if flat.sum() > 100 else None
    return out


def find_glows(rgb, lab, max_n=3):
    h, w = rgb.shape[:2]
    L = lab[:, 0].reshape(h, w)
    s1 = max(2.0, w * 0.012)
    s2 = s1 * 5
    dog = cv2.GaussianBlur(L, (0, 0), s1) - cv2.GaussianBlur(L, (0, 0), s2)
    g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
    edges = cv2.Canny(g, 40, 100).astype(np.float32) / 255
    edens = cv2.GaussianBlur(edges, (0, 0), s1 * 1.5)
    peaks = (dog == cv2.dilate(dog, np.ones((int(s1 * 4) | 1, int(s1 * 4) | 1), np.uint8))) & (dog > 5)
    ys, xs = np.nonzero(peaks)
    order = np.argsort(dog[ys, xs])[::-1]
    out, Lb = [], cv2.GaussianBlur(L, (0, 0), s1 * 0.5)
    for k in order[:max_n * 4]:
        y, x = int(ys[k]), int(xs[k])
        softness = float(1 - min(1, edens[y, x] * 8))
        if softness < 0.4:
            continue
        peak = float(Lb[y, x])
        rmax = int(min(w, h) * 0.3)
        prof = []
        for r in range(1, rmax, max(1, rmax // 40)):
            ang = np.linspace(0, 2 * np.pi, 24, endpoint=False)
            px = np.clip((x + r * np.cos(ang)).astype(int), 0, w - 1)
            py = np.clip((y + r * np.sin(ang)).astype(int), 0, h - 1)
            prof.append((r, float(Lb[py, px].mean())))
        base = prof[-1][1]
        half = next((r for r, v in prof if v < base + 0.5 * (peak - base)), rmax)
        ring = lab.reshape(h, w, 3)[np.clip(y + half, 0, h - 1), np.clip(x, 0, w - 1)]
        out.append({"center_norm": [round(x / w, 3), round(y / h, 3)],
                    "core": hexc(rgb[y, x]), "halo": hexc(lab_to_rgb(ring)[0]),
                    "peak_minus_surround_L": round(peak - base, 1),
                    "half_max_radius_frac_of_width": round(half / w, 3),
                    "softness": round(softness, 2)})
        if len(out) >= max_n:
            break
    return out


def scene_palette(rgb, k):
    h, w = rgb.shape[:2]
    lab = rgb_to_lab(rgb.reshape(-1, 3))
    rng = np.random.default_rng(0)
    sample = lab[rng.choice(len(lab), min(6000, len(lab)), replace=False)]
    km = KMeans(n_clusters=k, n_init=2, random_state=0).fit(sample)
    labels = km.predict(lab).reshape(h, w)
    cents = km.cluster_centers_
    shares = np.bincount(labels.ravel(), minlength=k) / labels.size
    masks = [labels == i for i in range(k)]
    dil = [cv2.dilate(m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) for m in masks]
    clusters = []
    for i in range(k):
        L, C, H = lch(cents[i])
        clusters.append({"id": i, "hex": hexc(lab_to_rgb(cents[i])[0]), "share": round(float(shares[i]), 4),
                         "L": round(L, 1), "C": round(C, 1), "h": round(H, 1)})
    # hue families with spatial adjacency -> base / shadow / highlight
    order = sorted(range(k), key=lambda i: -shares[i])
    fam_of = {}
    families = []
    for i in order:
        if i in fam_of:
            continue
        fam = [i]
        fam_of[i] = len(families)
        for j in order:
            if j in fam_of:
                continue
            ci, cj = clusters[i], clusters[j]
            neutral_i, neutral_j = ci["C"] < 7, cj["C"] < 7
            same = (neutral_i and neutral_j) or (not neutral_i and not neutral_j
                                                  and abs(hue_delta(ci["h"], cj["h"])) < 28)
            adj = float((dil[i] & masks[j]).sum()) / max(1, min(masks[i].sum(), masks[j].sum()))
            if same and adj > 0.03:
                fam.append(j)
                fam_of[j] = len(families)
        families.append(fam)
    roles = []
    for fam in families:
        base = clusters[fam[0]]
        entry = {"base": base["hex"], "base_share": base["share"], "shadows": [], "highlights": []}
        for j in fam[1:]:
            c = clusters[j]
            dL = c["L"] - base["L"]
            band = {"hex": c["hex"], "share": c["share"],
                    "delta_L": round(dL, 1),
                    "delta_L_pct": round(100 * dL / max(base["L"], 1), 1),
                    "delta_C": round(c["C"] - base["C"], 1),
                    "delta_hue_deg": round(hue_delta(base["h"], c["h"]), 1) if base["C"] >= 7 else None}
            if dL < -3:
                entry["shadows"].append(band)
            elif dL > 3:
                entry["highlights"].append(band)
        roles.append(entry)
    return clusters, roles, lab


def color_analysis(video, shots, outdir, aw, k=8):
    want = {s["keyframe"]: s for s in shots if s["frames"] >= max(3, int(0.3 * video.fps))}
    if not want:
        want = {s["keyframe"]: s for s in shots}
    cw = 480
    ch = int(round(cw * video.h / video.w / 2) * 2)
    scenes, swatches = [], []
    last = max(want)
    for i, fr in enumerate(video.frames(cw, ch)):
        if i in want:
            s = want[i]
            clusters, roles, lab = scene_palette(fr, k)
            bg = background_gradient(fr, lab)
            glows = find_glows(fr, lab)
            top = sorted(clusters, key=lambda c: -c["share"])
            hexes = [c["hex"] for c in top]
            rgb = [tuple(int(h[j:j + 2], 16) for j in (1, 3, 5)) for h in hexes]
            scenes.append({
                "shot": s["index"], "keyframe": i, "timecode": tc(i, video.fps),
                "clusters": top, "families": roles, "background": bg, "glows": glows,
                "dominant_vs_accent_contrast": contrast_ratio(rgb[0], max(rgb[1:], key=lambda c: abs(rel_lum(c) - rel_lum(rgb[0])))) if len(rgb) > 1 else None,
                "mean_saturation": round(float(cv2.cvtColor(fr, cv2.COLOR_RGB2HSV)[..., 1].mean() / 255), 3),
                "mean_L": round(float(lab[:, 0].mean()), 1),
            })
            swatches.append(top)
        if i >= last:
            break
    # global palette and shading statistics
    pts, wts = [], []
    for sc in scenes:
        for c in sc["clusters"]:
            pts.append(rgb_to_lab([[int(c["hex"][j:j + 2], 16) for j in (1, 3, 5)]])[0])
            wts.append(c["share"])
    glob = []
    if len(pts) >= 16:
        km = KMeans(n_clusters=16, n_init=4, random_state=0).fit(np.array(pts), sample_weight=np.array(wts))
        sh = np.bincount(km.labels_, weights=wts, minlength=16)
        sh /= sh.sum()
        for c, s in sorted(zip(km.cluster_centers_, sh), key=lambda cs: -cs[1]):
            L, C, H = lch(c)
            glob.append({"hex": hexc(lab_to_rgb(c)[0]), "share": round(float(s), 4),
                         "L": round(L, 1), "C": round(C, 1), "h": round(H, 1)})

    def stats(vals):
        v = [x for x in vals if x is not None]
        if not v:
            return None
        return {"n": len(v), "median": round(float(np.median(v)), 1),
                "p25": round(float(np.percentile(v, 25)), 1), "p75": round(float(np.percentile(v, 75)), 1)}
    sh_dl, sh_dlp, sh_dc, sh_dh, hi_dl, hi_dlp, hi_dh = [], [], [], [], [], [], []
    for sc in scenes:
        for f in sc["families"]:
            for b in f["shadows"]:
                sh_dl.append(b["delta_L"]); sh_dlp.append(b["delta_L_pct"]); sh_dc.append(b["delta_C"])
                sh_dh.append(b["delta_hue_deg"])
            for b in f["highlights"]:
                hi_dl.append(b["delta_L"]); hi_dlp.append(b["delta_L_pct"]); hi_dh.append(b["delta_hue_deg"])
    data = {
        "method": "per-shot keyframe @480px, K-means k=%d in CIELAB; families = same hue (+-28 deg) "
                  "and spatially adjacent clusters; largest member = base fill" % k,
        "global_palette": glob,
        "shading_rules_measured": {
            "shadow_delta_L": stats(sh_dl), "shadow_delta_L_pct": stats(sh_dlp),
            "shadow_delta_chroma": stats(sh_dc), "shadow_hue_shift_deg": stats(sh_dh),
            "highlight_delta_L": stats(hi_dl), "highlight_delta_L_pct": stats(hi_dlp),
            "highlight_hue_shift_deg": stats(hi_dh),
        },
        "background_stats": {
            "vertical_delta_L": stats([s["background"]["vertical_delta_L"] for s in scenes]),
            "vignette_delta_L": stats([s["background"]["vignette_delta_L"] for s in scenes]),
            "grain_std_in_flat_areas": stats([s["background"]["grain_std_in_flat_areas"] for s in scenes]),
        },
        "glow_stats": {
            "scenes_with_glow_ratio": round(float(np.mean([bool(s["glows"]) for s in scenes])), 3) if scenes else None,
            "half_max_radius_frac": stats([g["half_max_radius_frac_of_width"] for s in scenes for g in s["glows"]]),
        },
        "scenes": scenes,
    }
    write_json(outdir / "color_data.json", data)
    # timeline image
    if swatches:
        colw, H = 10, 240
        img = Image.new("RGB", (colw * len(swatches), H), (0, 0, 0))
        dr = ImageDraw.Draw(img)
        for x, sw in enumerate(swatches):
            y = 0.0
            for c in sw:
                hgt = c["share"] * H
                dr.rectangle([x * colw, int(y), x * colw + colw - 1, int(y + hgt)], fill=c["hex"])
                y += hgt
        img.save(outdir / "palette_timeline.png")
    return data


# --------------------------------------------------------------------- heroes


def best_window(score, ww, wh, avoid=None):
    ii = cv2.integral(score.astype(np.float64))
    H, W = score.shape
    best, pos = -1e18, (0, 0)
    for y in range(0, H - wh + 1, max(1, wh // 8)):
        for x in range(0, W - ww + 1, max(1, ww // 8)):
            if avoid and not (x + ww <= avoid[0] or x >= avoid[0] + avoid[2]
                              or y + wh <= avoid[1] or y >= avoid[1] + avoid[3]):
                continue
            v = ii[y + wh, x + ww] - ii[y, x + ww] - ii[y + wh, x] + ii[y, x]
            if v > best:
                best, pos = v, (x, y)
    return pos[0], pos[1], ww, wh


def heroes(video, R, trans, outdir, n_hero):
    n = len(R)
    bad = np.zeros(n, bool)
    for t in trans:
        bad[max(0, t["start"] - 6):min(n, t["end"] + 7)] = True
    sharp = np.array([r["sharp"] for r in R])
    sharp = sharp / (np.percentile(sharp, 95) + 1e-6)
    mot = np.array([r["mad"] * 300 + r["resid"] for r in R])
    col = np.array([r["colorful"] for r in R])
    col = col / (np.percentile(col, 95) + 1e-6)
    luma = np.array([r["luma"] for r in R])
    score = sharp * (0.5 + col) / (1 + mot)
    score[bad | (luma < 15)] = -1
    picks = []
    edges = np.linspace(0, n, n_hero + 1).astype(int)
    for a, b in zip(edges[:-1], edges[1:]):
        if b > a:
            i = a + int(np.argmax(score[a:b]))
            if score[i] > 0:
                picks.append(i)
    hdir, h1080, cdir = outdir / "hero", outdir / "hero_1080", outdir / "crops"
    for d in (hdir, h1080, cdir):
        d.mkdir(exist_ok=True)
    upscaled = video.h < 1080
    index = []
    for i in picks:
        p = video.export(i, 1, hdir, "png")[0]
        video.export(i, 1, h1080, "png", vf="scale=-2:1080:flags=lanczos")
        rgb = cv2.cvtColor(cv2.imread(str(p)), cv2.COLOR_BGR2RGB)
        H, W = rgb.shape[:2]
        g = cv2.cvtColor(rgb, cv2.COLOR_RGB2GRAY)
        lab = rgb_to_lab(rgb.reshape(-1, 3)).reshape(H, W, 3)
        edges_ = cv2.Canny(g, 40, 110).astype(np.float32)
        bgc = np.median(lab[np.r_[0:H // 10, H - H // 10:H]].reshape(-1, 3), axis=0)
        distinct = np.linalg.norm(lab - bgc, axis=2)
        sal = cv2.GaussianBlur(edges_ / 255, (0, 0), W / 60) * 2 + cv2.GaussianBlur(distinct / 50, (0, 0), W / 40)
        ww, wh = W // 3, H // 3
        crops = {}
        subj = best_window(sal, ww, wh)
        crops["subject"] = subj
        L = cv2.GaussianBlur(lab[..., 0], (0, 0), W / 50)
        dogL = L - cv2.GaussianBlur(lab[..., 0], (0, 0), W / 10)
        crops["glow"] = best_window(np.maximum(dogL, 0), ww, wh)
        ed = cv2.GaussianBlur(edges_ / 255, (0, 0), 3)
        crops["background"] = best_window(-ed, ww, wh, avoid=subj)
        meta = {"frame": i, "timecode": tc(i, video.fps), "file": p.name,
                "hero_1080_upscaled_from_px": video.h if upscaled else None, "crops": {}}
        for name, (x, y, cw_, ch_) in crops.items():
            crop = Image.fromarray(rgb[y:y + ch_, x:x + cw_]).resize((cw_ * 2, ch_ * 2), Image.LANCZOS)
            fn = f"f{i:06d}_{name}_2x.png"
            crop.save(cdir / fn)
            meta["crops"][name] = {"file": fn, "rect_px": [int(x), int(y), int(cw_), int(ch_)]}
        index.append(meta)
    write_json(hdir / "index.json", {"note": "hero_1080 frames are lanczos-resampled; source is %dp" % video.h
                                     if upscaled else "native", "frames": index})
    return index


# ---------------------------------------------------------------------- driver


def write_metrics(R, out):
    with gzip.open(out, "wt", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(R[0].keys()))
        w.writeheader()
        for r in R:
            w.writerow({k: (round(v, 5) if isinstance(v, float) else v) for k, v in r.items()})


def summarise(slug, video, pacing, color, bursts, hero_idx, out):
    P = pacing
    ts = P["transitions"]
    kinds = {}
    for t in ts:
        kinds.setdefault(t["type"], []).append(t["frames"])
    lines = [f"# Forensic summary - {slug}", "",
             f"Source `{video.path.name}` - {video.w}x{video.h} @ {video.fps:.3f} fps, "
             f"{video.duration:.1f}s, {P['frame_count']} frames analysed.", "",
             "## Pacing", "",
             f"- shots: {len(P['shots'])}, median shot {P['stats']['median_shot_s']}s, "
             f"mean {P['stats']['mean_shot_s']}s",
             f"- scene changes per minute: {P['stats']['scene_changes_per_min']}",
             f"- camera moving {P['stats']['camera_moving_ratio'] * 100:.1f}% of frames; "
             f"dead (fully static) frames {P['stats']['dead_frame_ratio'] * 100:.1f}%", "",
             "| transition type | count | median frames |", "|---|---|---|"]
    for k, v in sorted(kinds.items(), key=lambda kv: -len(kv[1])):
        lines.append(f"| {k} | {len(v)} | {int(np.median(v))} |")
    lines += ["", "## Camera moves", "",
              "| type | count | median duration s | most common easing |", "|---|---|---|---|"]
    cm = {}
    for m in P["camera_moves"]:
        cm.setdefault(m["type"], []).append(m)
    for k, v in sorted(cm.items(), key=lambda kv: -len(kv[1])):
        eas = [m["easing"].get("best") for m in v if m["easing"].get("best")]
        common = max(set(eas), key=eas.count) if eas else "-"
        lines.append(f"| {k} | {len(v)} | {np.median([m['duration_s'] for m in v]):.2f} | {common} |")
    hc = P["frame_holds"]
    lines += ["", "## Frame cadence", "",
              f"- held-frame ratio during camera moves: {hc['during_camera_moves']['held_frame_ratio']}",
              f"- held-frame ratio during local animation: {hc['during_local_animation']['held_frame_ratio']}"]
    if color:
        sr = color["shading_rules_measured"]
        lines += ["", "## Colour", "", "Global palette (share-weighted):", "",
                  " ".join(f"`{c['hex']}`" for c in color["global_palette"]), "",
                  f"- shadow dL (CIELAB): {sr['shadow_delta_L']}",
                  f"- shadow hue shift deg: {sr['shadow_hue_shift_deg']}",
                  f"- shadow chroma shift: {sr['shadow_delta_chroma']}",
                  f"- highlight dL: {sr['highlight_delta_L']}",
                  f"- background vertical dL (bottom-top): {color['background_stats']['vertical_delta_L']}",
                  f"- vignette dL (corners-center): {color['background_stats']['vignette_delta_L']}",
                  f"- grain std in flat areas: {color['background_stats']['grain_std_in_flat_areas']}",
                  f"- scenes with soft glow: {color['glow_stats']['scenes_with_glow_ratio']}"]
    au = P.get("audio", {})
    if au.get("available"):
        lines += ["", "## Audio", "", f"- onsets/s: {au['onset_rate_per_s']}, "
                  f"narration beats: {len(au['narration_beats'])}",
                  f"- sync: `{json.dumps(au['sync']['hard_cuts_vs_onsets'])}`"]
    bk = {}
    for b in bursts:
        bk[b["kind"]] = bk.get(b["kind"], 0) + 1
    bad_align = [b["name"] for b in bursts if b.get("frame_alignment") and not b["frame_alignment"]["ok"]]
    lines += ["", "## Extracted", "",
              f"- bursts: {bk}  (frame-alignment warnings: {bad_align or 'none'})",
              f"- hero frames: {len(hero_idx)} (+2x crops: subject / glow / background)",
              "", "All classifications are heuristic; confirm against the contact sheets in Phase 2."]
    (out / "SUMMARY.md").write_text("\n".join(lines) + "\n", encoding="utf-8")


def process(path, args, ff, ffp):
    video = Video(path, ff, ffp)
    slug = slugify(path.stem)
    out = Path(args.out) / slug
    out.mkdir(parents=True, exist_ok=True)
    log(f"{slug}: {video.w}x{video.h} {video.fps:.3f}fps {video.duration:.1f}s")
    write_json(out / "probe.json", video.probe)
    R, hists, sigs, cells, (aw, ah) = pass1(video, args.analysis_width)
    args._aw, args._ah = aw, ah
    fps = video.fps
    log(f"  pass1 done: {len(R)} frames")
    write_metrics(R, out / "frame_metrics.csv.gz")
    trans, soft_thr = detect_transitions(R, hists, sigs, fps, args.cut_threshold, args.soft_threshold)
    shots = build_shots(R, trans, fps)
    moves = camera_moves(R, fps)
    durs = [s["duration_s"] for s in shots]
    n = len(R)
    stats = {
        "median_shot_s": round(float(np.median(durs)), 3) if durs else None,
        "mean_shot_s": round(float(np.mean(durs)), 3) if durs else None,
        "scene_changes_per_min": round(len(trans) / (n / fps / 60), 2),
        "hard_cuts": sum(t["type"] in ("hard_cut", "whip_pan_cut") for t in trans),
        "soft_transitions": sum(t["type"] not in ("hard_cut", "whip_pan_cut") for t in trans),
        "soft_transitions_bridged_by_camera": sum(t["bridged_by_camera_motion"] for t in trans if t["type"] not in ("hard_cut", "whip_pan_cut")),
        "camera_moving_ratio": round(float(np.mean([moving(r) for r in R])), 3),
        "dead_frame_ratio": round(float(np.mean([(r["mad"] < 0.0015 and not moving(r) and r["local_px"] < 6)
                                                  for r in R])), 3),
        "transition_frames_median_by_type": {},
    }
    for t in trans:
        stats["transition_frames_median_by_type"].setdefault(t["type"], []).append(t["frames"])
    stats["transition_frames_median_by_type"] = {k: int(np.median(v)) for k, v in
                                                 stats["transition_frames_median_by_type"].items()}
    log(f"  {len(shots)} shots, {stats['hard_cuts']} hard cuts, {stats['soft_transitions']} soft transitions, "
        f"{len(moves)} camera moves")
    audio = audio_analysis(video, fps, trans, R) if not args.no_audio else {"available": False}
    pacing = {"fps": fps, "frame_count": n,
              "thresholds": {"cut": args.cut_threshold, "soft": round(soft_thr, 4),
                             "camera_moving_per_frame": 0.0008},
              "stats": stats, "frame_holds": hold_cadence(R, shots),
              "transitions": trans, "shots": shots, "camera_moves": moves, "audio": audio}
    write_json(out / "pacing.json", pacing)
    log("  colour telemetry")
    color = color_analysis(video, shots, out, aw, args.k) if shots else None
    log("  bursts")
    bursts = pick_bursts(R, trans, fps, args, cells)
    bidx = export_bursts(video, R, sigs, bursts, out, fps, aw, ah, keep_frames=not args.no_burst_frames)
    transition_strips(out, trans, fps)
    log("  hero frames + crops")
    hidx = heroes(video, R, trans, out, args.hero)
    summarise(slug, video, pacing, color, bidx, hidx, out)
    log(f"  done -> {out}")
    return {"slug": slug, "file": path.name, "dir": slug, "fps": round(fps, 4), "frames": n,
            "shots": len(shots), "transitions": len(trans)}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="*", help="video files / folders / Windows paths")
    ap.add_argument("--out", default=str(REPO / "analysis"))
    ap.add_argument("--sources", default=str(REPO / "references" / "sources.json"))
    ap.add_argument("--ffmpeg", default=os.environ.get("FFMPEG", "ffmpeg"))
    ap.add_argument("--ffprobe", default=os.environ.get("FFPROBE", "ffprobe"))
    ap.add_argument("--analysis-width", type=int, default=256)
    ap.add_argument("--burst-s", type=float, default=1.75, help="burst length in seconds (1.5-2)")
    ap.add_argument("--max-transition-bursts", type=int, default=24)
    ap.add_argument("--max-action-bursts", type=int, default=12)
    ap.add_argument("--max-micro-bursts", type=int, default=12)
    ap.add_argument("--max-cycle-bursts", type=int, default=8)
    ap.add_argument("--hero", type=int, default=18)
    ap.add_argument("--k", type=int, default=8, help="K-means clusters per scene")
    ap.add_argument("--cut-threshold", type=float, default=0.30)
    ap.add_argument("--soft-threshold", type=float, default=None, help="default: adaptive")
    ap.add_argument("--no-audio", action="store_true")
    ap.add_argument("--no-burst-frames", action="store_true", help="keep only contact sheets")
    args = ap.parse_args()

    ff, ffp = shutil.which(args.ffmpeg), shutil.which(args.ffprobe)
    if not ff or not ffp:
        sys.exit("ffmpeg/ffprobe not found. Install (Windows: winget install Gyan.FFmpeg; "
                 "macOS: brew install ffmpeg; Debian: apt install ffmpeg) or pass --ffmpeg/--ffprobe.")
    raw = list(args.inputs)
    if not raw:
        sp = Path(args.sources)
        if sp.exists():
            raw = json.loads(sp.read_text(encoding="utf-8"))["videos"]
        else:
            raw = [str(REPO / "references")]
    files, missing = [], []
    for r in raw:
        got = resolve_input(r)
        (files.extend(got) if got else missing.append(r))
    for m in missing:
        log(f"NOT FOUND: {m}")
    if not files:
        sys.exit("No input videos found. Pass paths, or copy the files into ./references/.")
    Path(args.out).mkdir(parents=True, exist_ok=True)
    done = []
    for f in files:
        done.append(process(f, args, ff, ffp))
    idx_path = Path(args.out) / "index.json"
    prev = json.loads(idx_path.read_text()) if idx_path.exists() else {"videos": []}
    keep = [v for v in prev["videos"] if v["slug"] not in {d["slug"] for d in done}]
    write_json(idx_path, {"videos": keep + done})
    if missing:
        sys.exit(1)


if __name__ == "__main__":
    main()
