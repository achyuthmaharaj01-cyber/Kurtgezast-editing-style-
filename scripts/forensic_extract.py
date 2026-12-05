#!/usr/bin/env python3
"""Frame-by-frame forensic extraction for reference clips (Phase 1).

For every video in --refs (default ./references/*.mp4) writes ./analysis/<slug>/:

  probe.json            resolution, fps, duration, codecs
  frame_signals.csv     one row per source frame: histogram delta, camera affine
                        (pan px @1080p, zoom, rotation), residual (non-camera) motion,
                        motion-mask area/centroid/bbox, sharpness
  pacing.json           shots, every transition (hard cut / dissolve / wipe / zoom-through /
                        whip / fade) with frame counts at source fps and at 60 fps, measured
                        easing curves, per-shot camera move, how camera motion bridges cuts
  motion_events.json    all detected action beats (gesture, locomotion, blink, large action)
  bursts/NN_<kind>_<t>s/
      sheet.jpg         EVERY consecutive frame of a 1.5-2 s window, labelled contact sheet
      crop_sheet.jpg    same frames cropped to the acting region (limbs/face) and enlarged
      onion.jpg         onion-skin overlay of the moving parts + motion-centroid arc
      spacing.png       per-frame spacing chart (residual motion, centroid step, camera zoom)
      frames.json       per-frame numbers behind the charts
  hero/hero_NN_<t>s.png 15-20 sharp, low-motion, diverse hero frames at native resolution
  hero/crops/*.jpg      2x Lanczos crops: character heads/bodies, background, shading bands, glow
                        (JPEG q92 to keep the repo light; grain sample is PNG; hero PNGs are colour truth)
  color_data.json       per-scene Lab k-means palette with roles: base fills, shadow bands,
                        highlight bands (paired by adjacency + hue), ambient glow, background
                        gradient, vignette, grain; plus a merged per-video palette
  audio_sync.json       SFX/transient onsets vs nearest visual apex (cut, motion peak)
  timeline.png          one-glance chart of the whole clip
  overview.jpg          one frame every 3 s, tiled 6 wide (the whole clip at a glance)

and ./analysis/summary.json across all clips.

Usage:  python3 -I scripts/forensic_extract.py [--refs references] [--out analysis]
                 [--burst-sec 1.75] [--heroes 18] [--hero-1080] [--jobs 4]

Note: --hero-1080 additionally writes Lanczos-upscaled 1920x1080 copies of each hero
frame (for pixel-grid comparison with 1080p renders). Upscaling adds no detail; the
native-resolution PNG is the ground truth.
"""
import argparse
import colorsys
import csv
import json
import math
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from sklearn.cluster import KMeans

TARGET_FPS = 60
AW, AH = 480, 270          # analysis resolution for motion / flow
TW, TH = 160, 90           # thumbnail resolution for transition classification
GRID_X, GRID_Y = 16, 9     # eye-white grid for blink detection
REF_W = 1920               # pan values are reported in px of a 1920-wide frame

HARD_CUT_HIST = 0.28       # Bhattacharyya distance spike for a hard cut
SOFT_HIST = 0.035          # per-frame distance above which a frame is "changing"
GRADUAL_TOTAL = 0.22       # before/after distance a gradual change needs to count as a transition


# ============================================================ utils
def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def hexc(rgb):
    return "#%02X%02X%02X" % tuple(int(np.clip(round(float(c)), 0, 255)) for c in rgb)


def font(size, mono=False):
    cands = (["/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"] if mono else []) + [
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"]
    for c in cands:
        if Path(c).exists():
            return ImageFont.truetype(c, size)
    return ImageFont.load_default()


def to_pil(bgr):
    return Image.fromarray(cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB))


def f60(n_src, fps):
    return int(round(n_src * TARGET_FPS / fps))


def jdump(path, obj):
    path.write_text(json.dumps(obj, indent=2, default=lambda o: o.item() if hasattr(o, "item") else str(o)))


def tc(frame, fps):
    s = frame / fps
    return f"{int(s // 60):02d}:{s % 60:05.2f}"


# ============================================================ probe
def probe(path):
    info = json.loads(run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json",
                           str(path)]).stdout)
    v = next(s for s in info["streams"] if s["codec_type"] == "video")
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    num, den = map(int, v["r_frame_rate"].split("/"))
    return {"width": v["width"], "height": v["height"], "fps": round(num / den, 3),
            "duration": float(info["format"]["duration"]), "nb_frames": int(v.get("nb_frames", 0) or 0),
            "video_codec": v["codec_name"], "audio_codec": a["codec_name"] if a else None,
            "audio_sample_rate": int(a["sample_rate"]) if a else None}


# ============================================================ pass 1: per-frame signals
def frame_pass(path):
    """Decode every frame once. Returns (rows, thumbs, eye_grid)."""
    cap = cv2.VideoCapture(str(path))
    rows, thumbs, grid = [], [], []
    prev_g = prev_hist = None
    kernel = np.ones((3, 3), np.uint8)
    cx0, cy0 = AW / 2, AH / 2
    while True:
        ok, f = cap.read()
        if not ok:
            break
        small = cv2.resize(f, (AW, AH), interpolation=cv2.INTER_AREA)
        g = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        thumb = cv2.resize(small, (TW, TH), interpolation=cv2.INTER_AREA)
        thumbs.append(thumb)
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([cv2.cvtColor(thumb, cv2.COLOR_BGR2HSV)], [0, 1, 2], None, [18, 4, 4],
                            [0, 180, 0, 256, 0, 256])
        cv2.normalize(hist, hist, 1, 0, cv2.NORM_L1)
        # eye-white grid: bright, unsaturated pixels per cell
        white = ((hsv[..., 1] < 45) & (hsv[..., 2] > 215)).astype(np.float32)
        grid.append(cv2.resize(white, (GRID_X, GRID_Y), interpolation=cv2.INTER_AREA))
        r = {"frame": len(rows), "hist_d": 0.0, "diff": 0.0, "pan_x": 0.0, "pan_y": 0.0, "zoom": 1.0,
             "rot_deg": 0.0, "cam_ok": 0, "resid": 0.0, "area": 0.0, "cx": -1.0, "cy": -1.0,
             "bx0": -1.0, "by0": -1.0, "bx1": -1.0, "by1": -1.0,
             "sharp": float(cv2.Laplacian(g, cv2.CV_32F).var()), "luma": float(g.mean())}
        if prev_g is not None:
            r["hist_d"] = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
            r["diff"] = float(cv2.absdiff(g, prev_g).mean())
            M = None
            pts = cv2.goodFeaturesToTrack(prev_g, 400, 0.01, 6)
            if pts is not None and len(pts) >= 12:
                nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev_g, g, pts, None, winSize=(21, 21), maxLevel=3)
                good = st.ravel() == 1
                if good.sum() >= 10:
                    M, inl = cv2.estimateAffinePartial2D(pts[good], nxt[good], method=cv2.RANSAC,
                                                         ransacReprojThreshold=1.0)
                    if M is not None and inl is not None and inl.mean() < 0.5:
                        M = None
            if M is not None:
                a, b = M[0, 0], M[1, 0]
                c2 = M @ np.array([cx0, cy0, 1.0])
                r.update(zoom=float(math.hypot(a, b)), rot_deg=float(math.degrees(math.atan2(b, a))),
                         pan_x=float((c2[0] - cx0) * REF_W / AW), pan_y=float((c2[1] - cy0) * REF_W / AW),
                         cam_ok=1)
                warped = cv2.warpAffine(prev_g, M, (AW, AH), borderMode=cv2.BORDER_REPLICATE)
            else:
                warped = prev_g
            res = cv2.GaussianBlur(cv2.absdiff(g, warped), (5, 5), 0)
            mask = cv2.morphologyEx((res > 14).astype(np.uint8), cv2.MORPH_OPEN, kernel)
            mask[:4] = 0; mask[-4:] = 0; mask[:, :4] = 0; mask[:, -4:] = 0   # warp border noise
            r["resid"] = float(res.mean())
            r["area"] = float(mask.mean())
            if mask.sum() > 25:
                ys, xs = np.nonzero(mask)
                r.update(cx=float(xs.mean() / AW), cy=float(ys.mean() / AH),
                         bx0=float(np.percentile(xs, 2) / AW), by0=float(np.percentile(ys, 2) / AH),
                         bx1=float(np.percentile(xs, 98) / AW), by1=float(np.percentile(ys, 98) / AH))
        r["dup"] = int(prev_g is not None and r["diff"] < 0.06)   # repeated (held / pulldown) frame
        rows.append(r)
        prev_g, prev_hist = g, hist
    cap.release()
    return rows, thumbs, np.array(grid)


def thumb_hist(t):
    h = cv2.calcHist([cv2.cvtColor(t, cv2.COLOR_BGR2HSV)], [0, 1, 2], None, [18, 4, 4], [0, 180, 0, 256, 0, 256])
    cv2.normalize(h, h, 1, 0, cv2.NORM_L1)
    return h


def hdist(a, b):
    return float(cv2.compareHist(thumb_hist(a), thumb_hist(b), cv2.HISTCMP_BHATTACHARYYA))


# ============================================================ pass 2: transitions
def detect_transitions(rows, thumbs, fps):
    d = np.array([r["hist_d"] for r in rows])
    res = np.array([r["resid"] for r in rows])
    area = np.array([r["area"] for r in rows])
    n = len(d)
    hard = []
    for i in range(1, n):
        nb = np.concatenate([d[max(1, i - 6):i], d[i + 1:i + 7]])
        local = float(np.median(nb)) if len(nb) else 0.0
        nr = np.concatenate([res[max(1, i - 6):i], res[i + 1:i + 7]])
        local_r = float(np.median(nr)) if len(nr) else 0.0
        colour_cut = d[i] > HARD_CUT_HIST and d[i] > 4 * local + 0.06
        # same-palette cuts (e.g. a wider shot of the same room): pixel-level spike after camera compensation
        pixel_cut = res[i] > 12 and res[i] > 6 * local_r + 4 and area[i] > 0.35
        if colour_cut or pixel_cut:
            if not hard or i - hard[-1] > 3:
                hard.append(i)
    # a hard cut that is really the first frame of a 2-frame dissolve still counts as a cut
    hard_set = set()
    for i in hard:
        hard_set.update(range(i - 1, i + 2))
    # gradual: runs of elevated change not explained by a single spike
    sm = np.convolve(np.where([i in hard_set for i in range(n)], 0, d), np.ones(3) / 3, mode="same")
    soft_thr = max(SOFT_HIST, 2.5 * float(np.median(d[1:])))   # adapt to grain / constant camera drift
    events = [{"kind": "hard_cut", "start": i, "end": i, "frames_src": 1} for i in hard]
    i = 1
    while i < n:
        if sm[i] > soft_thr:
            j = i
            while j < n and sm[j] > soft_thr * 0.6:
                j += 1
            s, e = max(1, i - 1), min(n - 2, j)
            # a real transition changes most of the frame, not just an acting character
            wide = e > s and (float(np.median(area[s:e + 1])) > 0.12 or
                              float(np.median([rows[q]["diff"] for q in range(s, e + 1)])) > 2.5 or
                              blend_fit(thumbs, s, e) < 0.12)
            if e - s >= 2 and wide and not any(s <= h <= e for h in hard):
                total = hdist(thumbs[s - 1], thumbs[e + 1])
                if total > GRADUAL_TOTAL:
                    events.append({"kind": "gradual", "start": s, "end": e, "frames_src": e - s + 1,
                                   "before_after_hist_d": round(total, 3)})
            i = j + 1
        else:
            i += 1
    events.sort(key=lambda e: e["start"])
    for ev in events:
        classify_transition(ev, rows, thumbs, fps)
    return events


def blend_fit(thumbs, s, e):
    """Median relative residual of explaining frames s..e as a linear mix of frame s-1 and e+1."""
    B = thumbs[s - 1].astype(np.float32); A = thumbs[min(len(thumbs) - 1, e + 1)].astype(np.float32)
    dAB = A - B
    den = float((dAB ** 2).sum()) + 1e-6
    if np.abs(dAB).mean() < 6:
        return 1.0
    rel = []
    for q in range(s, e + 1):
        m = thumbs[q].astype(np.float32)
        al = float(((m - B) * dAB).sum() / den)
        if not (0.02 < al < 0.98):
            continue
        rel.append(float(np.abs(m - (B + al * dAB)).mean() / (np.abs(dAB).mean() + 1e-6)))
    return float(np.median(rel)) if len(rel) >= max(1, (e - s + 1) // 2) else 1.0


def classify_transition(ev, rows, thumbs, fps):
    n = len(rows)
    s, e = ev["start"], ev["end"]
    B = thumbs[max(0, s - 1)].astype(np.float32)
    A = thumbs[min(n - 1, e + 1)].astype(np.float32)
    ev["time_s"] = round(s / fps, 3)
    ev["timecode"] = tc(s, fps)
    ev["frames_at_60fps"] = f60(ev["frames_src"], fps)
    # camera behaviour just before / after (bridging)
    def cam(a, b):
        seg = [r for r in rows[max(0, a):max(0, min(n, b))] if r["cam_ok"]]
        if not seg:
            return {"zoom_rate_pct_per_s": 0.0, "pan_px_per_s": [0.0, 0.0], "moving": False}
        z = float(np.mean([r["zoom"] - 1 for r in seg]) * fps * 100)
        px = float(np.mean([r["pan_x"] for r in seg]) * fps)
        py = float(np.mean([r["pan_y"] for r in seg]) * fps)
        return {"zoom_rate_pct_per_s": round(z, 2), "pan_px_per_s": [round(px, 1), round(py, 1)],
                "moving": bool(abs(z) > 0.6 or math.hypot(px, py) > 12)}
    k = max(4, int(0.25 * fps))
    ev["camera_before"] = cam(s - k, s - 1)
    ev["camera_after"] = cam(e + 2, e + 2 + k)
    bf, af = ev["camera_before"], ev["camera_after"]
    ev["camera_bridges_cut"] = bool(bf["moving"] and af["moving"] and (
        np.sign(bf["zoom_rate_pct_per_s"]) == np.sign(af["zoom_rate_pct_per_s"]) and abs(af["zoom_rate_pct_per_s"]) > 0.6
        or np.dot(bf["pan_px_per_s"], af["pan_px_per_s"]) > 0))
    # structural continuity (match-cut evidence)
    gb = cv2.cvtColor(B.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    ga = cv2.cvtColor(A.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
    eb = cv2.Canny(gb.astype(np.uint8), 40, 120).astype(np.float32)
    ea = cv2.Canny(ga.astype(np.uint8), 40, 120).astype(np.float32)
    eb = cv2.GaussianBlur(eb, (0, 0), 3); ea = cv2.GaussianBlur(ea, (0, 0), 3)
    ev["edge_layout_corr"] = round(float(np.corrcoef(eb.ravel(), ea.ravel())[0, 1]), 3) if eb.std() > 0 and ea.std() > 0 else 0.0
    ev["luma_layout_corr"] = round(float(np.corrcoef(gb.ravel(), ga.ravel())[0, 1]), 3) if gb.std() > 0 and ga.std() > 0 else 0.0
    ev["hist_d_before_after"] = round(hdist(B.astype(np.uint8), A.astype(np.uint8)), 3)
    ev["match_cut_candidate"] = bool(ev["edge_layout_corr"] > 0.45 or ev["luma_layout_corr"] > 0.75)
    if ev["kind"] == "hard_cut":
        ev["type"] = "layout_match_cut" if ev["match_cut_candidate"] else ("motion_bridged_cut" if ev["camera_bridges_cut"] else "hard_cut")
        return
    mids = [thumbs[i].astype(np.float32) for i in range(s, e + 1)]
    seg = rows[s:e + 1]
    # 1) fade through colour
    stds = [m.std() for m in mids]
    if min(stds) < 10:
        j = int(np.argmin(stds))
        ev["type"] = "fade_through_color"
        ev["through_color"] = hexc(mids[j].reshape(-1, 3).mean(0)[::-1])
        return
    # 2) camera driven
    cam_seg = [r for r in seg if r["cam_ok"]]
    cum_logz = float(sum(math.log(max(1e-3, r["zoom"])) for r in cam_seg))
    cum_pan = float(sum(math.hypot(r["pan_x"], r["pan_y"]) for r in cam_seg))
    ev["cum_zoom_factor"] = round(math.exp(cum_logz), 3)
    ev["cum_pan_px"] = round(cum_pan, 1)
    # 3) blend fit (dissolve) -> alpha curve gives the easing
    dAB = A - B
    den = float((dAB ** 2).sum()) + 1e-6
    alphas, rels = [], []
    for m in mids:
        al = float(((m - B) * dAB).sum() / den)
        alphas.append(al)
        rels.append(float(np.abs(m - (B + al * dAB)).mean() / (np.abs(dAB).mean() + 1e-6)))
    ev["blend_alpha_curve"] = [round(a, 3) for a in alphas]
    ev["blend_residual"] = round(float(np.median(rels)), 3)
    # 4) per-pixel switching time -> wipe direction
    sig = np.abs(dAB).sum(2) > 60
    if sig.sum() > 200 and len(mids) >= 2:
        closerA = np.array([(np.abs(m - A).sum(2) < np.abs(m - B).sum(2)) for m in mids])
        sw = closerA.shape[0] - closerA.sum(0)          # frames still closer to B
        yy, xx = np.mgrid[0:TH, 0:TW]
        rr = np.hypot(xx - TW / 2, (yy - TH / 2) * TW / TH)
        def corr(v):
            a, b = v[sig].astype(np.float32), sw[sig].astype(np.float32)
            return float(np.corrcoef(a, b)[0, 1]) if a.std() > 0 and b.std() > 0 else 0.0
        cx_, cy_, cr_ = corr(xx), corr(yy), corr(rr)
        ev["switch_corr"] = {"x": round(cx_, 3), "y": round(cy_, 3), "radial": round(cr_, 3)}
        ev["switch_spread_frames"] = round(float(sw[sig].std()), 2)
    else:
        cx_ = cy_ = cr_ = 0.0
    best = max([("x", cx_), ("y", cy_), ("radial", cr_)], key=lambda t: abs(t[1]))
    changed = float((np.abs(dAB).sum(2) > 60).mean())
    ev["changed_pixel_fraction"] = round(changed, 3)
    if abs(cum_logz) < 0.1 and (ev["edge_layout_corr"] > 0.6 or changed < 0.35):
        # same drawing, new light or a partial in-shot change (FX flare, lights switching off): not a cut
        ev["type"] = "in_shot_lighting_shift"
    elif abs(cum_logz) > 0.18:
        ev["type"] = "zoom_through_in" if cum_logz > 0 else "zoom_through_out"
    elif cum_pan > 0.45 * REF_W:
        ev["type"] = "whip_pan"
    elif abs(best[1]) > 0.6:
        ev["type"] = {"x": ("wipe_left_to_right", "wipe_right_to_left"),
                      "y": ("wipe_top_to_bottom", "wipe_bottom_to_top"),
                      "radial": ("iris_open", "iris_close")}[best[0]][0 if best[1] > 0 else 1]
    elif ev["blend_residual"] < 0.35 and alphas[-1] > alphas[0]:
        ev["type"] = "cross_dissolve"
    elif cum_pan > 0.12 * REF_W or abs(cum_logz) > 0.06:
        ev["type"] = "camera_reframe"
    else:
        ev["type"] = "morph_or_other"
    # easing signature from alpha / cumulative change
    prog = np.clip(np.array(alphas), 0, 1)
    if len(prog) >= 3 and prog[-1] - prog[0] > 0.3:
        steps = np.diff(np.concatenate([[0], prog, [1]]))
        pk = int(np.argmax(steps))
        ev["easing_peak_position"] = round(pk / max(1, len(steps) - 1), 3)
        ev["easing_guess"] = ("ease_in_out" if 0.3 <= ev["easing_peak_position"] <= 0.7 else
                              "ease_out (fast start)" if ev["easing_peak_position"] < 0.3 else "ease_in (slow start)")


# ============================================================ shots / camera
def build_shots(events, rows, fps):
    n = len(rows)
    bounds = [0]
    for ev in events:
        if ev["type"] in ("camera_reframe", "in_shot_lighting_shift"):
            continue
        b = ev["start"] if ev["kind"] == "hard_cut" else (ev["start"] + ev["end"]) // 2
        if b - bounds[-1] >= 3:
            bounds.append(b)
    bounds.append(n)
    shots = []
    for k in range(len(bounds) - 1):
        a, b = bounds[k], bounds[k + 1]
        seg = [r for r in rows[a + 2:b - 1] if r["cam_ok"] and not r["dup"]]
        z = np.array([r["zoom"] for r in seg]) if seg else np.array([1.0])
        px = np.array([r["pan_x"] for r in seg]) if seg else np.array([0.0])
        py = np.array([r["pan_y"] for r in seg]) if seg else np.array([0.0])
        cum_z = float(np.exp(np.log(z).sum()))
        moving = (np.abs(z - 1) > 0.0004) | (np.hypot(px, py) > 0.4)
        dur = (b - a) / fps
        zr = (cum_z - 1) * 100 / max(dur, 1e-3)
        cpx, cpy = float(px.sum()), float(py.sum())
        if abs(cum_z - 1) < 0.01 and math.hypot(cpx, cpy) < 20:
            move = "locked_off"
        elif abs(cum_z - 1) >= 0.01 and abs(cum_z - 1) * REF_W >= 0.6 * math.hypot(cpx, cpy):
            move = "push_in" if cum_z > 1 else "pull_out"
        else:
            move = ("pan_" + ("right" if cpx < 0 else "left")) if abs(cpx) >= abs(cpy) else ("tilt_" + ("down" if cpy < 0 else "up"))
        res = np.array([r["resid"] for r in rows[a + 1:b] if not r["dup"]]) if b - a > 1 else np.array([0.0])
        res = res if len(res) else np.array([0.0])
        shots.append({"index": k, "start_frame": a, "end_frame": b - 1, "start_s": round(a / fps, 3),
                      "duration_s": round(dur, 3), "frames_at_60fps": f60(b - a, fps),
                      "camera_move": move, "cum_zoom_factor": round(cum_z, 4),
                      "zoom_rate_pct_per_s": round(zr, 3),
                      "cum_pan_px_1080p": [round(-cpx, 1), round(-cpy, 1)],
                      "share_frames_camera_moving": round(float(moving.mean()), 3),
                      "share_frames_character_motion": round(float((res > 0.35).mean()), 3),
                      "share_frames_dead_static": round(float(((res < 0.15) & ~np.resize(moving, res.shape)).mean()), 3)})
    return shots


# ============================================================ motion events (acting beats)
def detect_motion_events(rows, events, fps):
    n = len(rows)
    near_cut = np.zeros(n, bool)
    for ev in events:
        near_cut[max(0, ev["start"] - 3):min(n, ev["end"] + 4)] = True
    area = np.array([r["area"] for r in rows])
    area[near_cut] = 0
    sm = np.convolve(area, np.ones(3) / 3, mode="same")
    thr = max(0.004, float(np.percentile(sm[sm > 0], 55)) if (sm > 0).any() else 0.004)
    out, i = [], 0
    while i < n:
        if sm[i] > thr:
            j = i
            while j < n and sm[j] > thr * 0.5:
                j += 1
            if j - i >= max(4, int(0.15 * fps)):
                seg = rows[i:j]
                pk = i + int(np.argmax(sm[i:j]))
                cxs = [r["cx"] for r in seg if r["cx"] >= 0]
                cys = [r["cy"] for r in seg if r["cy"] >= 0]
                box = [min([r["bx0"] for r in seg if r["bx0"] >= 0] or [0]),
                       min([r["by0"] for r in seg if r["by0"] >= 0] or [0]),
                       max([r["bx1"] for r in seg] or [1]), max([r["by1"] for r in seg] or [1])]
                travel_x = (max(cxs) - min(cxs)) if cxs else 0
                peak_area = float(sm[pk])
                dur_s = (j - i) / fps
                if travel_x > 0.15 and dur_s > 0.6 and peak_area < 0.25:
                    kind = "locomotion"
                elif peak_area > 0.25:
                    kind = "large_action"
                else:
                    kind = "gesture"
                steps = np.diff(sm[i:j])
                out.append({"kind": kind, "start": i, "end": j - 1, "peak": pk, "time_s": round(i / fps, 3),
                            "timecode": tc(i, fps), "frames_src": j - i, "frames_at_60fps": f60(j - i, fps),
                            "time_to_peak_ratio": round((pk - i) / max(1, j - i - 1), 3),
                            "peak_area": round(peak_area, 4), "bbox": [round(v, 3) for v in box],
                            "centroid_travel_x": round(travel_x, 3),
                            "centroid_travel_y": round((max(cys) - min(cys)) if cys else 0, 3),
                            "score": round(peak_area * math.sqrt(j - i), 4),
                            "attack_frames_60": f60(pk - i, fps), "settle_frames_60": f60(j - 1 - pk, fps),
                            "max_step": round(float(steps.max()) if len(steps) else 0, 4)})
            i = j
        else:
            i += 1
    return out


def detect_blinks(rows, grid, events, fps):
    """Eye-white cells that dip >= 45% and recover within 2-9 frames while the camera is calm."""
    n = len(rows)
    near_cut = np.zeros(n, bool)
    for ev in events:
        near_cut[max(0, ev["start"] - 4):min(n, ev["end"] + 5)] = True
    cell_px = (AW / GRID_X) * (AH / GRID_Y)
    found = []
    for t in range(4, n - 10):
        if near_cut[t] or not rows[t]["cam_ok"] or abs(rows[t]["zoom"] - 1) > 0.004:
            continue
        before = np.median(grid[t - 4:t], axis=0)
        cand = (before * cell_px > 18) & (grid[t] < 0.4 * before)
        if not cand.any():
            continue
        for (cy, cx) in zip(*np.nonzero(cand)):
            b = before[cy, cx]
            rec = next((k for k in range(1, 10) if grid[t + k, cy, cx] > 0.8 * b), None)
            if rec is not None and rec >= 1:
                found.append((t, rec, cy, cx))
    # merge cells of the same blink (both eyes, neighbouring cells, same few frames)
    merged = []
    for t, rec, cy, cx in sorted(found):
        for m in merged:
            if abs(m["t"] - t) <= 2 and abs(m["cy"] - cy) <= 2 and min(abs(c - cx) for c in m["cxs"]) <= 4:
                m["cxs"].append(cx); m["cys"].append(cy); m["closed"] = max(m["closed"], rec)
                break
        else:
            merged.append({"t": t, "cy": cy, "cxs": [cx], "cys": [cy], "closed": rec})
    out = []
    for m in merged:
        x0, x1 = min(m["cxs"]) / GRID_X, (max(m["cxs"]) + 1) / GRID_X
        y0, y1 = min(m["cys"]) / GRID_Y, (max(m["cys"]) + 1) / GRID_Y
        out.append({"kind": "blink_or_face", "start": m["t"] - 1, "end": m["t"] + m["closed"], "peak": m["t"],
                    "time_s": round(m["t"] / fps, 3), "timecode": tc(m["t"], fps),
                    "closed_frames_src": m["closed"], "closed_frames_at_60fps": f60(m["closed"], fps),
                    "eye_cells": len(m["cxs"]),
                    "likely_blink": bool(len(set(m["cxs"])) >= 2 and m["closed"] <= int(0.3 * fps)), "bbox": [round(x0, 3), round(y0, 3), round(x1, 3), round(y1, 3)],
                    "score": len(m["cxs"]) + 0.1 * (y1 - y0)})
    # blink cadence per long-ish calm stretch
    return out


def animation_cadence(rows, motion, fps):
    """Pulldown pattern + whether characters are animated on ones or twos."""
    dup = np.array([r["dup"] for r in rows], bool)
    idx = np.nonzero(dup)[0]
    gaps = np.diff(idx) if len(idx) > 1 else np.array([])
    period5 = float((gaps == 5).mean()) if len(gaps) else 0.0
    pulldown = bool(abs(fps - 30) < 0.5 and period5 > 0.4)
    content_fps = 24.0 if pulldown else fps
    # inside acting beats with a calm camera: how often does the character drawing NOT change?
    holds, total = 0, 0
    for m in motion:
        if m["kind"] not in ("gesture", "locomotion"):
            continue
        for r in rows[m["start"]:m["end"] + 1]:
            if r["dup"] or not r["cam_ok"] or abs(r["zoom"] - 1) > 0.002:
                continue
            total += 1
            holds += r["area"] < 0.0008
    hs = holds / max(1, total)
    return {"repeated_frame_share": round(float(dup.mean()), 3), "share_repeat_gaps_equal_5": round(period5, 3),
            "pulldown_24_to_30": pulldown, "content_fps_estimate": content_fps,
            "character_hold_share_in_action (non-pulldown frames)": round(hs, 3),
            "character_cadence_guess": "ones" if hs < 0.2 else ("twos" if hs < 0.65 else "threes_or_limited"),
            "note": "frame counts in this file are source frames converted to 60 fps by duration; with pulldown the "
                    "unique drawing rate is 24 fps"}


def pick(events, k, taken, fps, min_gap_s):
    chosen = []
    for ev in sorted(events, key=lambda e: -e["score"]):
        c = ev["peak"]
        if all(abs(c - t) > min_gap_s * fps for t in taken):
            chosen.append(ev)
            taken.append(c)
        if len(chosen) >= k:
            break
    return chosen


# ============================================================ bursts
def read_range(cap, a, b):
    cap.set(cv2.CAP_PROP_POS_FRAMES, max(0, a))
    frames = []
    for _ in range(a, b + 1):
        ok, f = cap.read()
        if not ok:
            break
        frames.append(f)
    return frames


def contact_sheet(frames, labels, title, tile_w, cols=8, highlight=None):
    h = int(tile_w * frames[0].shape[0] / frames[0].shape[1])
    rows_n = math.ceil(len(frames) / cols)
    head = 40
    sheet = Image.new("RGB", (cols * tile_w, head + rows_n * (h + 2)), (18, 18, 22))
    d = ImageDraw.Draw(sheet)
    fl, ft = font(max(11, tile_w // 22), mono=True), font(20)
    d.text((10, 9), title, fill=(255, 255, 255), font=ft)
    for k, (f, lab) in enumerate(zip(frames, labels)):
        im = to_pil(f).resize((tile_w, h), Image.LANCZOS)
        x, y = (k % cols) * tile_w, head + (k // cols) * (h + 2)
        sheet.paste(im, (x, y))
        tw = d.textlength(lab, font=fl)
        d.rectangle([x, y, x + tw + 8, y + fl.size + 6], fill=(0, 0, 0))
        d.text((x + 4, y + 2), lab, fill=(255, 220, 0) if highlight and k in highlight else (240, 240, 240), font=fl)
    return sheet


def crop_box(bbox, W, H, pad=0.35, min_frac=0.22, aspect=1.0):
    x0, y0, x1, y1 = bbox
    w, h = max(x1 - x0, min_frac), max((y1 - y0), min_frac)
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    w, h = w * (1 + pad), h * (1 + pad)
    # keep aspect in pixel space
    pw, ph = w * W, h * H
    if pw / ph < aspect:
        pw = ph * aspect
    else:
        ph = pw / aspect
    pw, ph = min(pw, W), min(ph, H)
    X0 = int(np.clip(cx * W - pw / 2, 0, W - pw)); Y0 = int(np.clip(cy * H - ph / 2, 0, H - ph))
    return X0, Y0, int(X0 + pw), int(Y0 + ph)


def onion_skin(frames, rows_seg, step=2):
    stack = np.stack(frames[::max(1, len(frames) // 12)]).astype(np.float32)
    bg = np.median(stack, axis=0)
    base = (bg * 0.55 + 255 * 0.12).clip(0, 255)
    out = base.copy()
    sel = list(range(0, len(frames), step))
    for j, k in enumerate(sel):
        f = frames[k].astype(np.float32)
        m = (np.abs(f - bg).sum(2) > 60).astype(np.float32)
        m = cv2.GaussianBlur(m, (0, 0), 1.5)[..., None]
        hue = int(120 * j / max(1, len(sel) - 1))           # green -> blue -> red over time (HSV 0..179)
        tint = cv2.cvtColor(np.uint8([[[hue, 200, 255]]]), cv2.COLOR_HSV2BGR)[0, 0].astype(np.float32)
        out = out * (1 - 0.45 * m) + (f * 0.6 + tint * 0.4) * 0.45 * m
    img = to_pil(out.clip(0, 255).astype(np.uint8))
    d = ImageDraw.Draw(img)
    W, H = img.size
    raw = np.array([(r["cx"], r["cy"]) for r in rows_seg if r["cx"] >= 0])
    if len(raw) >= 3:
        raw = np.array([np.median(raw[max(0, i - 1):i + 2], axis=0) for i in range(len(raw))])
    pts = [(x * W, y * H) for x, y in raw]
    if len(pts) > 1:
        d.line(pts, fill=(255, 255, 255), width=2)
        for k, p in enumerate(pts):
            rad = 3 if k % 5 else 5
            d.ellipse([p[0] - rad, p[1] - rad, p[0] + rad, p[1] + rad], outline=(255, 60, 60), width=2)
    d.text((10, 10), "onion skin (moving parts tinted green->red over time) + motion-centroid arc",
           fill=(255, 255, 255), font=font(18))
    return img


def spacing_chart(rows_seg, fps, a, marks=()):
    W, H, pad = 1100, 380, 50
    img = Image.new("RGB", (W, H), (20, 20, 26))
    d = ImageDraw.Draw(img)
    n = len(rows_seg)
    resid = np.array([r["resid"] for r in rows_seg])
    cx = np.array([r["cx"] if r["cx"] >= 0 else np.nan for r in rows_seg])
    cy = np.array([r["cy"] if r["cy"] >= 0 else np.nan for r in rows_seg])
    step = np.nan_to_num(np.hypot(np.diff(cx, prepend=cx[0]), np.diff(cy, prepend=cy[0])))
    zoom = np.array([(r["zoom"] - 1) * 100 for r in rows_seg])
    series = [("residual motion", resid, (255, 200, 60)), ("centroid step", step, (90, 200, 255)),
              ("camera zoom %/f", zoom, (200, 120, 255))]
    for lab_i, (lab, s, col) in enumerate(series):
        mx = max(1e-6, float(np.nanmax(np.abs(s))))
        pts = [(pad + k * (W - 2 * pad) / max(1, n - 1), H - pad - (v / mx) * (H - 2 * pad) * 0.9) for k, v in enumerate(s)]
        d.line(pts, fill=col, width=2)
        for p in pts:
            d.ellipse([p[0] - 2, p[1] - 2, p[0] + 2, p[1] + 2], fill=col)
        d.text((pad + lab_i * 300, 12), f"{lab} (max {mx:.3f})", fill=col, font=font(15))
    for k in range(n):
        x = pad + k * (W - 2 * pad) / max(1, n - 1)
        d.line([(x, H - pad), (x, H - pad + (6 if k % 5 else 12))], fill=(150, 150, 150))
        if k % 5 == 0:
            d.text((x - 8, H - pad + 14), str(a + k), fill=(150, 150, 150), font=font(11))
    for m in marks:
        x = pad + (m - a) * (W - 2 * pad) / max(1, n - 1)
        d.line([(x, pad), (x, H - pad)], fill=(255, 80, 80), width=1)
    d.text((pad, H - 18), f"source frame index ({fps:g} fps; 1 tick = 1 frame)", fill=(150, 150, 150), font=font(12))
    return img


def write_burst(cap, outdir, k, ev, rows, fps, burst_sec, W, H, shots):
    n = len(rows)
    half = int(round(burst_sec * fps / 2))
    c = ev["peak"] if ev.get("kind") != "transition" else (ev["start"] + ev["end"]) // 2
    a, b = max(0, c - half), min(n - 1, c + half)
    if ev.get("kind") != "transition":          # acting bursts never cross a cut
        sh = next((s for s in shots if s["start_frame"] <= c <= s["end_frame"]), None)
        if sh:
            lo, hi = sh["start_frame"] + 1, sh["end_frame"] - 1
            span = b - a
            a, b = max(a, lo), min(b, hi)
            if b - a < span:                    # slide the window to keep its length inside the shot
                a, b = max(lo, min(a, hi - span)), min(hi, max(b, lo + span))
    kind = ev.get("type", ev["kind"])
    d = outdir / f"{k:02d}_{kind}_{a / fps:06.2f}s"
    d.mkdir(parents=True, exist_ok=True)
    frames = read_range(cap, a, b)
    if not frames:
        return None
    b = a + len(frames) - 1
    labels = [f"#{a + j} {'+' if a + j - c >= 0 else ''}{a + j - c}f{' =HOLD' if rows[a + j]['dup'] else ''}"
              for j in range(len(frames))]
    hl = {j for j in range(len(frames)) if ev["start"] <= a + j <= ev["end"]}
    ndup = sum(rows[a + j]["dup"] for j in range(len(frames)))
    title = (f"{kind}  frames {a}-{b} ({len(frames)} consecutive @ {fps:g}fps = {len(frames) / fps:.2f}s, "
             f"{len(frames) - ndup} unique drawings)  t={tc(a, fps)}  yellow = event frames, =HOLD repeated frame")
    contact_sheet(frames, labels, title, tile_w=320, cols=8, highlight=hl).save(d / "sheet.jpg", quality=90)
    if ev.get("bbox") and kind not in ("hard_cut",) and ev.get("kind") != "transition":
        bb = list(ev["bbox"])
        if ev["kind"] == "blink_or_face":       # extend down to the mouth and out to the head
            w, h = bb[2] - bb[0], bb[3] - bb[1]
            bb = [bb[0] - 0.8 * w, bb[1] - 1.0 * h, bb[2] + 0.8 * w, bb[3] + 2.6 * h]
        X0, Y0, X1, Y1 = crop_box(bb, W, H, pad=0.3, min_frac=0.18, aspect=1.0)
        crops = [cv2.resize(f[Y0:Y1, X0:X1], (360, 360), interpolation=cv2.INTER_LANCZOS4) for f in frames]
        contact_sheet(crops, labels, title + f"  crop=({X0},{Y0})-({X1},{Y1})", tile_w=240, cols=10,
                      highlight=hl).save(d / "crop_sheet.jpg", quality=90)
    keep = [j for j in range(len(frames)) if not rows[a + j]["dup"]]
    onion_skin([frames[j] for j in keep], [rows[a + j] for j in keep]).save(d / "onion.jpg", quality=90)
    spacing_chart(rows[a:b + 1], fps, a, marks=(ev["start"], ev["end"])).save(d / "spacing.png")
    jdump(d / "frames.json", {"event": ev, "window": [a, b], "center": c,
                              "frames": [{k2: (round(v, 4) if isinstance(v, float) else v) for k2, v in r.items()}
                                         for r in rows[a:b + 1]]})
    return str(d)


# ============================================================ heroes + crops
def select_heroes(rows, shots, thumbs, fps, k):
    cands = []
    sharp_all = np.array([r["sharp"] for r in rows])
    s_norm = np.percentile(sharp_all, 90) + 1e-6
    for sh in shots:
        a, b = sh["start_frame"], sh["end_frame"]
        if b - a < 6:
            continue
        lo, hi = a + int(0.2 * (b - a)), b - int(0.2 * (b - a))
        idx = np.arange(lo, hi + 1)
        mot = np.array([rows[i]["resid"] + 0.3 * abs(rows[i]["pan_x"]) / 10 + 50 * abs(rows[i]["zoom"] - 1) for i in idx])
        sharp = np.array([rows[i]["sharp"] for i in idx]) / s_norm
        score = sharp - 1.5 * mot
        nsel = 1 + int(sh["duration_s"] > 6) + int(sh["duration_s"] > 12)
        for part in np.array_split(np.arange(len(idx)), nsel):
            if len(part):
                j = part[int(np.argmax(score[part]))]
                cands.append({"frame": int(idx[j]), "shot": sh["index"], "score": float(score[j]),
                              "weight": sh["duration_s"]})
    if not cands:
        return []
    feats = np.array([thumb_hist(thumbs[c["frame"]]).ravel() for c in cands])
    chosen = [int(np.argmax([c["weight"] * (1 + c["score"]) for c in cands]))]
    while len(chosen) < min(k, len(cands)):
        dmin = np.min([[cv2.compareHist(feats[i].astype(np.float32), feats[j].astype(np.float32),
                                        cv2.HISTCMP_BHATTACHARYYA) for j in chosen] for i in range(len(cands))], axis=1)
        dmin[chosen] = -1
        val = dmin * (0.6 + 0.4 * np.array([min(1, c["weight"] / 4) for c in cands]))
        chosen.append(int(np.argmax(val)))
    return sorted([cands[i] for i in chosen], key=lambda c: c["frame"])


def find_eyes(frame):
    """Character head anchors from the eye whites. In this style the two eyes are usually one fused
    white shape (two overlapping circles) with dark pupils, so single eyes and fused pairs both count."""
    H, W = frame.shape[:2]
    hsv = cv2.cvtColor(frame, cv2.COLOR_BGR2HSV)
    V = hsv[..., 2].astype(np.float32)
    local = np.minimum(cv2.GaussianBlur(V, (0, 0), 0.02 * W), cv2.GaussianBlur(V, (0, 0), 0.08 * W))
    m = ((hsv[..., 1] < 75) & (V > 165) & (V > local + 18)).astype(np.uint8)
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    # pupils punch holes into the white: fill them so the eye is one solid shape
    cnts, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    singles, heads = [], []
    for c in cnts:
        a = cv2.contourArea(c)
        if a < 60 or a > 0.05 * H * W:
            continue
        x, y, w, h = cv2.boundingRect(c)
        hull = cv2.convexHull(c)
        ha, per = cv2.contourArea(hull), cv2.arcLength(hull, True)
        circ = 4 * math.pi * ha / (per * per + 1e-6)
        solid = a / max(1.0, ha)
        if circ < 0.6 or solid < 0.6:
            continue
        roi = hsv[y:y + h, x:x + w, 2]
        fill = np.zeros((h, w), np.uint8)
        cv2.drawContours(fill, [hull - [x, y]], -1, 1, -1)    # hull: pupils on the rim are notches, not holes
        white_v = float(np.median(roi[(fill > 0) & (roi > 150)])) if ((fill > 0) & (roi > 150)).any() else 230.0
        dark = ((roi < 0.62 * white_v) & (fill > 0)).astype(np.uint8)          # pupils: far darker than the white
        n_p, _, st, _ = cv2.connectedComponentsWithStats(dark)
        fa = float(fill.sum())
        pupils = []
        for q in range(1, n_p):
            pa, pw, ph = st[q, cv2.CC_STAT_AREA], st[q, cv2.CC_STAT_WIDTH], st[q, cv2.CC_STAT_HEIGHT]
            if pa < max(3, 0.004 * fa) or pa > 0.35 * fa:
                continue
            if not (0.45 < pw / max(1, ph) < 2.2) or pa / max(1, pw * ph) < 0.5:   # round & compact, not a cross/bar
                continue
            pupils.append(q)
        big = [q for q in range(1, n_p) if st[q, cv2.CC_STAT_AREA] > 0.35 * fa]
        ar = w / max(1, h)
        if big:
            continue
        pair = None
        if len(pupils) == 2:
            a1, a2 = st[pupils[0], cv2.CC_STAT_AREA], st[pupils[1], cv2.CC_STAT_AREA]
            c1 = st[pupils[0], :2] + st[pupils[0], 2:4] / 2
            c2 = st[pupils[1], :2] + st[pupils[1], 2:4] / 2
            if 0.5 < a1 / a2 < 2 and abs(c1[1] - c2[1]) < 0.25 * h and abs(c1[0] - c2[0]) > 0.2 * w:
                pair = abs(c1[0] - c2[0])
        if pair is not None and 0.9 < ar < 3.0:
            heads.append({"cx": x + w / 2, "cy": y + h / 2, "span": float(min(w, 2.2 * pair)), "eye_w": pair,
                          "fused_eyes": True})
        elif 1.45 < ar < 3.0 and len(pupils) == 1:
            heads.append({"cx": x + w / 2, "cy": y + h / 2, "span": float(w), "eye_w": w / 2, "fused_eyes": True})
        elif 0.55 < ar <= 1.45 and len(pupils) == 1:
            singles.append((x + w / 2, y + h / 2, w, h))
    used = set()
    for i, e in enumerate(singles):
        if i in used:
            continue
        for j in range(i + 1, len(singles)):
            f = singles[j]
            if j in used:
                continue
            sz = (e[2] + f[2]) / 2
            if abs(e[1] - f[1]) < 0.5 * sz and sz * 0.6 < abs(e[0] - f[0]) < sz * 2.6 and 0.6 < e[2] / f[2] < 1.6:
                used.update([i, j])
                heads.append({"cx": (e[0] + f[0]) / 2, "cy": (e[1] + f[1]) / 2,
                              "span": abs(e[0] - f[0]) + sz, "eye_w": sz, "fused_eyes": False})
                break
    return sorted(heads, key=lambda h: -h["span"])


def best_window(score_map, win):
    ii = cv2.integral(score_map.astype(np.float64))
    H, W = score_map.shape
    if win >= min(H, W):
        win = min(H, W) - 1
    s = ii[win:, win:] - ii[:-win, win:] - ii[win:, :-win] + ii[:-win, :-win]
    y, x = np.unravel_index(int(np.argmax(s)), s.shape)
    return int(x), int(y), int(win)


def hero_crops(frame, name, cdir, heads):
    H, W = frame.shape[:2]
    out = []
    def save(tag, X0, Y0, X1, Y1):
        X0, Y0 = max(0, int(X0)), max(0, int(Y0)); X1, Y1 = min(W, int(X1)), min(H, int(Y1))
        if X1 - X0 < 24 or Y1 - Y0 < 24:
            return
        c = frame[Y0:Y1, X0:X1]
        up = cv2.resize(c, ((X1 - X0) * 2, (Y1 - Y0) * 2), interpolation=cv2.INTER_LANCZOS4)
        p = cdir / f"{name}_{tag}.jpg"
        cv2.imwrite(str(p), up, [cv2.IMWRITE_JPEG_QUALITY, 92])
        out.append({"tag": tag, "file": p.name, "box_src_px": [X0, Y0, X1, Y1]})
    for hi, h in enumerate(heads[:3]):
        s = h["span"]
        save(f"char{hi}_head", h["cx"] - 1.6 * s, h["cy"] - 1.5 * s, h["cx"] + 1.6 * s, h["cy"] + 1.5 * s)
        save(f"char{hi}_body", h["cx"] - 2.0 * s, h["cy"] - 1.5 * s, h["cx"] + 2.0 * s, h["cy"] + 6.5 * s)
    lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0], lab[..., 1], lab[..., 2]
    def grad(x):
        return np.hypot(cv2.Sobel(x, cv2.CV_32F, 1, 0, ksize=3), cv2.Sobel(x, cv2.CV_32F, 0, 1, ksize=3))
    gL, gC = grad(L), grad(A) + grad(B)
    # shading band edges: luminance steps with (almost) no chroma step -> same material, different light
    shade = ((gL > 40) & (gC < 0.35 * gL)).astype(np.float32)
    x, y, w = best_window(shade, int(0.22 * H))
    save("shading_bands", x, y, x + w, y + w)
    # glow: bright, smooth, slowly-varying luminance (soft radial falloff)
    Lb = cv2.GaussianBlur(L, (0, 0), 6)
    g = grad(Lb)
    glow = ((Lb > 150) & (g > 2) & (g < 30) & (gL < 60)).astype(np.float32) * (Lb / 255)
    x, y, w = best_window(glow, int(0.2 * H))
    save("glow", x, y, x + w, y + w)
    # background detail: top half, away from characters, max edge density
    edges = (cv2.Canny(frame, 50, 150) > 0).astype(np.float32)
    edges[int(0.55 * H):] = 0
    for h in heads:
        s = h["span"]
        edges[max(0, int(h["cy"] - 2 * s)):int(h["cy"] + 7 * s), max(0, int(h["cx"] - 2.5 * s)):int(h["cx"] + 2.5 * s)] = 0
    x, y, w = best_window(edges, int(0.25 * H))
    save("background", x, y, x + int(w * 16 / 9), y + w)
    # micro-grain sample: flattest area, contrast-stretched x4 so noise is visible
    flat = (cv2.GaussianBlur(gL, (0, 0), 3) < 3).astype(np.float32)
    x, y, w = best_window(flat, int(0.12 * H))
    patch = frame[y:y + w, x:x + w].astype(np.float32)
    patch = ((patch - patch.mean((0, 1))) * 6 + 128).clip(0, 255).astype(np.uint8)
    p = cdir / f"{name}_grain_x6contrast.png"
    cv2.imwrite(str(p), cv2.resize(patch, (w * 3, w * 3), interpolation=cv2.INTER_NEAREST))
    out.append({"tag": "grain_x6contrast", "file": p.name, "box_src_px": [x, y, x + w, y + w],
                "residual_std": round(float((frame[y:y + w, x:x + w].astype(np.float32)
                                             - cv2.GaussianBlur(frame[y:y + w, x:x + w].astype(np.float32), (0, 0), 2)).std()), 3)})
    return out


# ============================================================ colour telemetry
def lab_to_hex(lab):
    px = np.uint8([[np.clip(lab, 0, 255)]])
    return hexc(cv2.cvtColor(px, cv2.COLOR_LAB2RGB)[0, 0])


def lab_hlc(lab):
    L = lab[0] * 100 / 255
    a, b = lab[1] - 128, lab[2] - 128
    return (math.degrees(math.atan2(b, a)) % 360, L, math.hypot(a, b))


def scene_palette(frames, k=8):
    labs = [cv2.cvtColor(cv2.resize(f, (320, 180), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2LAB) for f in frames]
    X = np.concatenate([l.reshape(-1, 3) for l in labs]).astype(np.float32)
    km = KMeans(n_clusters=k, n_init=3, random_state=0).fit(X[::2])
    lab0 = labs[len(labs) // 2]
    labels = km.predict(lab0.reshape(-1, 3).astype(np.float32)).reshape(lab0.shape[:2])
    share = np.bincount(labels.ravel(), minlength=k) / labels.size
    cl = []
    for i in range(k):
        c = km.cluster_centers_[i]
        h, L, C = lab_hlc(c)
        cl.append({"id": i, "hex": lab_to_hex(c), "lab": [round(float(v), 1) for v in c], "share": round(float(share[i]), 4),
                   "hue": round(h, 1), "L": round(L, 1), "chroma": round(C, 1)})
    # adjacency between clusters (touching pixels)
    adj = np.zeros((k, k))
    for dy, dx in ((0, 1), (1, 0)):
        a_ = labels[:labels.shape[0] - dy, :labels.shape[1] - dx].ravel()
        b_ = labels[dy:, dx:].ravel()
        np.add.at(adj, (a_, b_), 1)
    adj = adj + adj.T
    bands = []
    for i in range(k):
        for j in range(k):
            ci, cj = cl[i], cl[j]
            if i == j or cj["L"] >= ci["L"]:
                continue
            dh = ((cj["hue"] - ci["hue"] + 180) % 360) - 180
            touch = adj[i, j] / max(1, min(share[i], share[j]) * labels.size)
            low_chroma = ci["chroma"] < 8 and cj["chroma"] < 8
            if (abs(dh) < 28 or low_chroma) and 4 < ci["L"] - cj["L"] < 40 and touch > 0.08:
                bands.append({"base": ci["hex"], "shadow": cj["hex"], "L_base": ci["L"], "L_shadow": cj["L"],
                              "L_ratio": round(cj["L"] / max(1, ci["L"]), 3),
                              "L_drop_pct": round(100 * (ci["L"] - cj["L"]) / max(1, ci["L"]), 1),
                              "hue_shift_deg": round(dh, 1), "chroma_change": round(cj["chroma"] - ci["chroma"], 1),
                              "adjacency": round(float(touch), 3)})
    bands.sort(key=lambda b: -b["adjacency"])
    order = sorted(cl, key=lambda c: -c["share"])
    bg = order[0]
    shadow_hexes = {b["shadow"] for b in bands}
    base_hexes = {b["base"] for b in bands}
    for c in cl:
        if c is bg:
            c["role"] = "background"
        elif c["hex"] in shadow_hexes and c["hex"] not in base_hexes:
            c["role"] = "shadow_band"
        elif c["L"] > 82 and c["chroma"] < 14:
            c["role"] = "highlight"
        elif c["chroma"] > 35 and c["share"] < 0.12:
            c["role"] = "accent"
        elif c["L"] < 18:
            c["role"] = "deep_shadow"
        else:
            c["role"] = "base_fill"
    return labs, labels, cl, bands


def frame_light(frame):
    lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0]
    H, W = L.shape
    cw, ch = W // 8, H // 8
    corners = np.mean([L[:ch, :cw].mean(), L[:ch, -cw:].mean(), L[-ch:, :cw].mean(), L[-ch:, -cw:].mean()])
    center = L[H // 3:2 * H // 3, W // 3:2 * W // 3].mean()
    top = frame[:H // 10].reshape(-1, 3).mean(0)[::-1]
    mid = frame[H // 2 - H // 20:H // 2 + H // 20].reshape(-1, 3).mean(0)[::-1]
    bot = frame[-H // 10:].reshape(-1, 3).mean(0)[::-1]
    # ambient glow: brightest smooth region
    Lb = cv2.GaussianBlur(L, (0, 0), 8)
    gl = np.hypot(cv2.Sobel(L, cv2.CV_32F, 1, 0), cv2.Sobel(L, cv2.CV_32F, 0, 1))
    soft = (gl < 25) & (Lb > np.percentile(Lb, 97))
    glow_rgb = frame[soft].reshape(-1, 3).mean(0)[::-1] if soft.sum() > 50 else None
    g = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY).astype(np.float32)
    resid = g - cv2.GaussianBlur(g, (0, 0), 1.5)
    edge = cv2.dilate(cv2.Canny(frame, 50, 150), np.ones((5, 5), np.uint8)) > 0
    near_black = g < 30
    return {"vignette_corner_to_center_L": round(float(corners / max(1, center)), 3),
            "vertical_gradient": {"top": hexc(top), "middle": hexc(mid), "bottom": hexc(bot),
                                  "L_top_minus_bottom": round(float(L[:H // 10].mean() - L[-H // 10:].mean()) * 100 / 255, 1)},
            "ambient_glow": hexc(glow_rgb) if glow_rgb is not None else None,
            "grain_std_flat": round(float(resid[~edge].std()), 3),
            "outline_ratio_black_on_edges": round(float((near_black & edge).sum() / max(1, edge.sum())), 4),
            "mean_L": round(float(L.mean() * 100 / 255), 1)}


def color_telemetry(cap, shots, fps):
    scenes, merged = [], []
    for sh in shots:
        a, b = sh["start_frame"], sh["end_frame"]
        if b - a < 4:
            continue
        idxs = sorted({a + int(p * (b - a)) for p in (0.25, 0.5, 0.75)})
        frames = []
        for i in idxs:
            cap.set(cv2.CAP_PROP_POS_FRAMES, i)
            ok, f = cap.read()
            if ok:
                frames.append(f)
        if not frames:
            continue
        _, _, cl, bands = scene_palette(frames)
        light = frame_light(frames[len(frames) // 2])
        roles = {}
        for c in sorted(cl, key=lambda c: -c["share"]):
            roles.setdefault(c["role"], []).append(c["hex"])
        scenes.append({"shot": sh["index"], "start_s": sh["start_s"], "duration_s": sh["duration_s"],
                       "palette": sorted(cl, key=lambda c: -c["share"]), "roles": roles,
                       "shadow_bands": bands[:8], "highlight_bands": [
                           {"base": b["shadow"], "highlight": b["base"], "L_lift_pct": round(100 * (b["L_base"] - b["L_shadow"]) / max(1, b["L_shadow"]), 1),
                            "hue_shift_deg": -b["hue_shift_deg"]} for b in bands[:8] if b["L_base"] > 70],
                       "lighting": light})
        for c in cl:
            merged.append((c["lab"], c["share"] * sh["duration_s"], c["role"]))
    # merged palette per video
    out_m = []
    if merged:
        X = np.array([m[0] for m in merged], np.float32)
        Wt = np.array([m[1] for m in merged], np.float32)
        k = min(20, len(X))
        km = KMeans(n_clusters=k, n_init=6, random_state=0).fit(X, sample_weight=Wt)
        for i in range(k):
            m = km.labels_ == i
            roles = {}
            for e, mm in zip(merged, m):
                if mm:
                    roles[e[2]] = roles.get(e[2], 0) + e[1]
            h, L, C = lab_hlc(km.cluster_centers_[i])
            out_m.append({"hex": lab_to_hex(km.cluster_centers_[i]), "weight": round(float(Wt[m].sum() / Wt.sum()), 4),
                          "dominant_role": max(roles, key=roles.get), "hue": round(h, 1), "L": round(L, 1), "chroma": round(C, 1)})
        out_m.sort(key=lambda c: -c["weight"])
    all_bands = [b for s in scenes for b in s["shadow_bands"]]
    stats = {}
    if all_bands:
        stats = {"n_pairs": len(all_bands),
                 "median_L_drop_pct": round(float(np.median([b["L_drop_pct"] for b in all_bands])), 1),
                 "p25_p75_L_drop_pct": [round(float(np.percentile([b["L_drop_pct"] for b in all_bands], q)), 1) for q in (25, 75)],
                 "median_hue_shift_deg": round(float(np.median([b["hue_shift_deg"] for b in all_bands])), 1),
                 "median_chroma_change": round(float(np.median([b["chroma_change"] for b in all_bands])), 1)}
    light = [s["lighting"] for s in scenes]
    lstats = {k: round(float(np.median([l[k] for l in light])), 3) for k in
              ("vignette_corner_to_center_L", "grain_std_flat", "outline_ratio_black_on_edges", "mean_L")} if light else {}
    return {"method": "Lab k-means (k=8) over 3 frames per shot; shadow bands = adjacent cluster pairs with "
                      "|hue diff|<28deg and 4..40 L* drop", "shadow_band_stats": stats, "lighting_medians": lstats,
            "merged_palette": out_m, "scenes": scenes}


# ============================================================ audio
def audio_sync(path, fps, events, motion, duration):
    sr = 22050
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-vn", "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                         capture_output=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0
    if len(x) == 0:
        return {"error": "no audio"}
    hop, win = int(0.01 * sr), 1024
    n = len(x) // hop
    frames = x[:n * hop].reshape(n, hop)
    rms_db = 20 * np.log10(np.sqrt((frames ** 2).mean(1) + 1e-12))
    pad = np.pad(x, (win // 2, win // 2))
    hann = np.hanning(win).astype(np.float32)
    idx = np.arange(n)[:, None] * hop + np.arange(win)[None, :]
    mags = np.abs(np.fft.rfft(pad[idx] * hann, axis=1))
    hf = mags[:, mags.shape[1] // 8:]
    flux = np.concatenate([[0], np.maximum(0, np.diff(np.log1p(hf), axis=0)).sum(1)])
    med = np.convolve(flux, np.ones(51) / 51, mode="same")
    cand = np.where((flux > med * 3.0) & (flux > np.percentile(flux, 97)))[0]
    speech = float(np.median(rms_db[rms_db > -60])) if (rms_db > -60).any() else -40
    onsets, last = [], -100
    vis = [("cut_or_transition", e["start"] / fps) for e in events] + \
          [("motion_peak", m["peak"] / fps) for m in motion] + [("motion_start", m["start"] / fps) for m in motion]
    vt = np.array([v[1] for v in vis]) if vis else np.array([1e9])
    for c in cand:
        if c - last < 15:
            continue
        last = c
        t = c * 0.01
        j = int(np.argmin(np.abs(vt - t)))
        onsets.append({"t": round(t, 2), "rms_rel_speech_db": round(float(rms_db[c] - speech), 1),
                       "nearest_visual": vis[j][0] if vis else None,
                       "offset_frames_at_60fps": int(round((t - vt[j]) * TARGET_FPS)) if vis else None})
    off = [o["offset_frames_at_60fps"] for o in onsets if o["offset_frames_at_60fps"] is not None]
    close = [o for o in off if abs(o) <= 6]
    lufs = run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(path), "-vn", "-af", "ebur128", "-f", "null", "-"]).stderr
    m = re.findall(r"I:\s+(-?[\d.]+) LUFS", lufs)
    return {"integrated_lufs": float(m[-1]) if m else None, "speech_median_rms_dbfs": round(speech, 1),
            "num_onsets": len(onsets), "onsets_per_minute": round(len(onsets) / (duration / 60), 1),
            "share_onsets_within_6f60_of_visual_event": round(len(close) / max(1, len(off)), 3),
            "median_offset_frames_at_60fps_when_synced": int(np.median(close)) if close else None,
            "note": "positive offset = sound after the visual event", "onsets": onsets}


# ============================================================ timeline chart
def timeline_png(rows, events, shots, motion, fps, path, slug):
    n = len(rows)
    W, H = 2400, 560
    img = Image.new("RGB", (W, H), (16, 16, 20))
    d = ImageDraw.Draw(img)
    pad = 60
    X = lambda i: pad + i * (W - 2 * pad) / max(1, n - 1)
    lanes = [("hist_d", [r["hist_d"] for r in rows], (255, 255, 255), 0.6),
             ("residual motion", [r["resid"] for r in rows], (255, 200, 60), None),
             ("zoom %/f", [(r["zoom"] - 1) * 100 if r["cam_ok"] else 0 for r in rows], (200, 120, 255), None),
             ("pan px/f", [r["pan_x"] if r["cam_ok"] else 0 for r in rows], (90, 200, 255), None)]
    lh = (H - 2 * pad) / len(lanes)
    for li, (lab, s, col, cap) in enumerate(lanes):
        s = np.array(s, float)
        if cap is None and lab != "residual motion":
            s = np.convolve(s, np.ones(5) / 5, mode="same")     # pulldown makes raw per-frame camera data comb-like
        mx = cap or max(1e-6, float(np.percentile(np.abs(s), 99.5)))
        y0 = pad + li * lh + lh / 2
        d.line([(pad, y0), (W - pad, y0)], fill=(50, 50, 60))
        d.line([(X(i), y0 - np.clip(s[i] / mx, -1, 1) * lh * 0.45) for i in range(n)], fill=col, width=1)
        d.text((8, y0 - lh / 2 + 4), f"{lab} (±{mx:.3g})", fill=col, font=font(13))
    for ev in events:
        col = (255, 70, 70) if ev["type"] in ("hard_cut",) else (70, 255, 120)
        d.line([(X(ev["start"]), pad - 10), (X(ev["start"]), H - pad)], fill=col, width=1)
    for m in motion:
        d.rectangle([X(m["start"]), H - pad + 6, X(m["end"]), H - pad + 14],
                    fill={"gesture": (255, 200, 60), "locomotion": (90, 200, 255), "large_action": (255, 120, 60),
                          "blink_or_face": (255, 255, 255)}.get(m["kind"], (200, 200, 200)))
    for s in range(0, int(n / fps) + 1, 5):
        d.text((X(s * fps) - 8, H - pad + 20), f"{s}s", fill=(150, 150, 150), font=font(12))
    d.text((pad, 14), f"{slug}: red=hard cut, green=soft transition; bottom bars = acting beats "
                      f"(yellow gesture, blue locomotion, orange large, white blink)", fill=(230, 230, 230), font=font(16))
    img.save(path)


def overview_jpg(path, dst, duration, every_s=3, cols=6):
    n_tiles = int(duration // every_s) + 1
    label = r"text='%{pts\:hms}'"          # ffmpeg needs the colon inside %{} escaped
    vf = (f"fps=1/{every_s},scale=320:-2,drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf:"
          f"{label}:x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,"
          f"tile={cols}x{math.ceil(n_tiles / cols)}")
    r = run(["ffmpeg", "-v", "error", "-y", "-i", str(path), "-vf", vf, "-frames:v", "1", "-q:v", "3", str(dst)])
    if r.stderr.strip():
        print(f"[overview] {r.stderr.strip()[:200]}", file=sys.stderr)


# ============================================================ main per video
def analyze(path, outroot, burst_sec, n_heroes, hero_1080):
    cv2.setNumThreads(1)
    slug = path.stem
    out = outroot / slug
    out.mkdir(parents=True, exist_ok=True)
    log = lambda *a: print(f"[{slug}]", *a, file=sys.stderr, flush=True)
    pr = probe(path)
    fps = pr["fps"]
    jdump(out / "probe.json", pr)
    log("pass 1: per-frame signals")
    rows, thumbs, grid = frame_pass(path)
    with open(out / "frame_signals.csv", "w", newline="") as fh:
        w = csv.DictWriter(fh, fieldnames=list(rows[0].keys()))
        w.writeheader()
        for r in rows:
            w.writerow({k: (round(v, 5) if isinstance(v, float) else v) for k, v in r.items()})
    log(f"{len(rows)} frames; pass 2: transitions")
    events = detect_transitions(rows, thumbs, fps)
    shots = build_shots(events, rows, fps)
    motion = detect_motion_events(rows, events, fps)
    blinks = detect_blinks(rows, grid, events, fps)
    durs = np.array([s["duration_s"] for s in shots])
    types = {}
    for e in events:
        types[e["type"]] = types.get(e["type"], 0) + 1
    soft = [e for e in events if e["kind"] == "gradual" and e["type"] not in ("camera_reframe", "in_shot_lighting_shift")]
    cadence = animation_cadence(rows, motion, fps)
    bnd = [e for e in events if e["type"] not in ("camera_reframe", "in_shot_lighting_shift")]
    pacing = {
        "fps_source": fps, "frames_reported_at": TARGET_FPS, "animation_cadence": cadence, "num_shots": len(shots),
        "shots_per_minute": round(len(shots) / (pr["duration"] / 60), 2),
        "avg_shot_s": round(float(durs.mean()), 3), "median_shot_s": round(float(np.median(durs)), 3),
        "shortest_shot_s": round(float(durs.min()), 3), "longest_shot_s": round(float(durs.max()), 3),
        "transition_type_counts": types,
        "num_shot_changes": len(bnd),
        "hard_cut_share": round(sum(e["kind"] == "hard_cut" for e in bnd) / max(1, len(bnd)), 3),
        "median_soft_transition_frames_at_60fps": int(np.median([e["frames_at_60fps"] for e in soft])) if soft else 0,
        "share_cuts_bridged_by_camera_motion": round(float(np.mean([e["camera_bridges_cut"] for e in bnd])), 3) if bnd else 0,
        "camera_move_counts": {m: sum(s["camera_move"] == m for s in shots) for m in {s["camera_move"] for s in shots}},
        "share_shots_with_camera_motion": round(float(np.mean([s["camera_move"] != "locked_off" for s in shots])), 3),
        "median_push_in_rate_pct_per_s": round(float(np.median([s["zoom_rate_pct_per_s"] for s in shots if s["camera_move"] == "push_in"])), 3)
            if any(s["camera_move"] == "push_in" for s in shots) else None,
        "face_events_detected": len(blinks),
        "likely_blinks": sum(b["likely_blink"] for b in blinks),
        "median_blink_closed_frames_at_60fps": int(np.median([b["closed_frames_at_60fps"] for b in blinks if b["likely_blink"]]))
            if any(b["likely_blink"] for b in blinks) else None,
        "transitions": events, "shots": shots}
    jdump(out / "pacing.json", pacing)
    jdump(out / "motion_events.json", {"actions": motion, "blinks": blinks,
                                       "median_gesture_frames_at_60fps": int(np.median([m["frames_at_60fps"] for m in motion if m["kind"] == "gesture"])) if any(m["kind"] == "gesture" for m in motion) else None,
                                       "median_time_to_peak_ratio": round(float(np.median([m["time_to_peak_ratio"] for m in motion])), 3) if motion else None})
    log(f"{len(shots)} shots, transitions {types}, {len(motion)} actions, {len(blinks)} blinks")

    # ---- bursts
    cap = cv2.VideoCapture(str(path))
    W, H = pr["width"], pr["height"]
    taken = []
    sel = []
    sel += [dict(e, kind="transition") for e in sorted(
        [e for e in events if e["type"] not in ("camera_reframe", "in_shot_lighting_shift")],
        key=lambda e: (e["kind"] == "hard_cut" and not e["match_cut_candidate"], -e["frames_src"]))[:4]]
    taken += [e["start"] for e in sel]
    for e in sel:
        e["peak"] = (e["start"] + e["end"]) // 2
    sel += pick([m for m in motion if m["kind"] == "locomotion"], 2, taken, fps, burst_sec * 0.8)
    sel += pick([m for m in motion if m["kind"] == "gesture"], 4, taken, fps, burst_sec * 0.8)
    sel += pick([b for b in blinks if b["likely_blink"]] or blinks, 3, taken, fps, burst_sec * 0.8)
    sel += pick([m for m in motion if m["kind"] == "large_action"], 1, taken, fps, burst_sec * 0.8)
    sel.sort(key=lambda e: e["peak"])
    bdir = out / "bursts"
    bursts = []
    for k, ev in enumerate(sel):
        p = write_burst(cap, bdir, k, ev, rows, fps, burst_sec, W, H, shots)
        if p:
            bursts.append({"dir": str(Path(p).relative_to(out)), "kind": ev.get("type", ev["kind"]),
                           "time_s": ev["time_s"]})
    log(f"{len(bursts)} bursts")

    # ---- heroes
    heroes = select_heroes(rows, shots, thumbs, fps, n_heroes)
    hdir, cdir = out / "hero", out / "hero" / "crops"
    cdir.mkdir(parents=True, exist_ok=True)
    hero_meta = []
    for hi, h in enumerate(heroes):
        cap.set(cv2.CAP_PROP_POS_FRAMES, h["frame"])
        ok, f = cap.read()
        if not ok:
            continue
        name = f"hero_{hi:02d}_{h['frame'] / fps:06.2f}s"
        cv2.imwrite(str(hdir / f"{name}.png"), f)
        if hero_1080:
            cv2.imwrite(str(hdir / f"{name}_1080_upscaled.png"), cv2.resize(f, (1920, 1080), interpolation=cv2.INTER_LANCZOS4))
        heads = find_eyes(f)
        crops = hero_crops(f, name, cdir, heads)
        head_boxes = [[round(h_["cx"]), round(h_["cy"]), round(h_["span"])] for h_ in heads[:3]]
        hero_meta.append({"file": f"{name}.png", "frame": h["frame"], "time_s": round(h["frame"] / fps, 3),
                          "shot": h["shot"], "characters_found": len(heads),
                          "eye_span_to_frame_height": [round(x["span"] / H, 3) for x in heads[:3]],
                          "eyes_fused": [x["fused_eyes"] for x in heads[:3]], "head_anchor_cx_cy_span_px": head_boxes,
                          "crops": crops})
    jdump(hdir / "heroes.json", {"source_resolution": [W, H], "note": "native resolution; crops are 2x Lanczos",
                                 "heroes": hero_meta})
    log(f"{len(hero_meta)} heroes")

    # ---- colour
    col = color_telemetry(cap, shots, fps)
    jdump(out / "color_data.json", col)
    cap.release()
    log("colour done; audio")
    au = audio_sync(path, fps, events, motion, pr["duration"])
    jdump(out / "audio_sync.json", au)
    timeline_png(rows, events, shots, motion + blinks, fps, out / "timeline.png", slug)
    overview_jpg(path, out / "overview.jpg", pr["duration"])
    summary = {k: pacing[k] for k in pacing if k not in ("transitions", "shots")}
    summary.update({"slug": slug, "duration_s": pr["duration"], "resolution": [W, H], "bursts": bursts,
                    "num_heroes": len(hero_meta), "shadow_band_stats": col["shadow_band_stats"],
                    "lighting_medians": col["lighting_medians"],
                    "top_palette": [c["hex"] for c in col["merged_palette"][:12]],
                    "audio": {k: au.get(k) for k in ("integrated_lufs", "onsets_per_minute",
                                                     "share_onsets_within_6f60_of_visual_event",
                                                     "median_offset_frames_at_60fps_when_synced")}})
    jdump(out / "summary.json", summary)
    log("done")
    return summary


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--refs", default="references")
    ap.add_argument("--out", default="analysis")
    ap.add_argument("--burst-sec", type=float, default=1.75)
    ap.add_argument("--heroes", type=int, default=18)
    ap.add_argument("--hero-1080", action="store_true")
    ap.add_argument("--jobs", type=int, default=4)
    ap.add_argument("--only", nargs="*", help="slugs to process")
    a = ap.parse_args()
    refs = sorted(p for p in Path(a.refs).glob("*") if p.suffix.lower() in (".mp4", ".mov", ".webm", ".mkv"))
    if a.only:
        refs = [p for p in refs if p.stem in a.only]
    if not refs:
        sys.exit(f"no videos in {a.refs}/")
    outroot = Path(a.out)
    outroot.mkdir(exist_ok=True)
    with ProcessPoolExecutor(max_workers=min(a.jobs, len(refs))) as ex:
        res = list(ex.map(analyze, refs, [outroot] * len(refs), [a.burst_sec] * len(refs),
                          [a.heroes] * len(refs), [a.hero_1080] * len(refs)))
    jdump(outroot / "summary.json", {"clips": res})
    print("done ->", outroot, file=sys.stderr)


if __name__ == "__main__":
    main()
