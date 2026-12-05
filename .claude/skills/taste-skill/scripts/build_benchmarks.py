#!/usr/bin/env python3
"""Build benchmarks.json (reference ranges) from ./analysis/ so every guardrail number is traceable.

Usage: python3 -I .claude/skills/taste-skill/scripts/build_benchmarks.py [--analysis analysis]
Writes .claude/skills/taste-skill/benchmarks.json
"""
import argparse, csv, glob, json
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent.parent


def pct(x, qs=(10, 25, 50, 75, 90)):
    x = np.asarray(x, float)
    return {f"p{q}": round(float(np.percentile(x, q)), 4) for q in qs} if len(x) else {}


def dead_runs(rows, fps):
    """Longest runs (in frames @60) with no camera motion and no residual motion. Repeated
    (held/pulldown) frames continue a run but never start one by themselves."""
    runs, cur = [], 0
    for r in rows:
        still_cam = r["cam_ok"] == "1" and abs(float(r["zoom"]) - 1) < 0.0004 and abs(float(r["pan_x"])) < 0.4 and abs(float(r["pan_y"])) < 0.4
        still = r["dup"] == "1" or (still_cam and float(r["resid"]) < 0.15)
        if still:
            cur += 1
        else:
            if cur:
                runs.append(cur)
            cur = 0
    if cur:
        runs.append(cur)
    return [round(c * 60 / fps) for c in runs]


def frame_stats(path):
    im = cv2.imread(path)
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] * 100 / 255
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    mx, mn = im.max(2), im.min(2)
    return {"pure_black": float((mx <= 8).mean()), "pure_white": float((mn >= 250).mean()),
            "chroma_gt_50": float((C > 50).mean()), "chroma_gt_35": float((C > 35).mean()),
            "L_p02": float(np.percentile(L, 2)), "L_p98": float(np.percentile(L, 98))}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--analysis", default="analysis")
    a = ap.parse_args()
    A = Path(a.analysis)
    clips = sorted(p.parent.name for p in A.glob("*/pacing.json"))
    shot_s, zoom, pan, moving_share, dead_p95, dead_max, holds, bands_L, bands_h, bands_per_scene = [], [], [], [], [], [], [], [], [], []
    outline, vign, grain, hero = [], [], [], []
    gest, blink = [], []
    for c in clips:
        p = json.load(open(A / c / "pacing.json"))
        fps = p["fps_source"]
        rows = list(csv.DictReader(open(A / c / "frame_signals.csv")))
        for s in p["shots"]:
            shot_s.append(s["duration_s"])
            if s["camera_move"] in ("push_in", "pull_out"):
                zoom.append(abs(s["zoom_rate_pct_per_s"]))
            elif s["camera_move"] != "locked_off":
                pan.append(float(np.hypot(*s["cum_pan_px_1080p"])) / max(s["duration_s"], 0.1))
        moving_share.append(p["share_shots_with_camera_motion"])
        runs = dead_runs(rows, fps)
        dead_p95.append(float(np.percentile(runs, 95)) if runs else 0)
        dead_max.append(max(runs) if runs else 0)
        holds.append(p["animation_cadence"]["character_hold_share_in_action (non-pulldown frames)"])
        col = json.load(open(A / c / "color_data.json"))
        for s in col["scenes"]:
            bands_per_scene.append(len(s["shadow_bands"]))
            for b in s["shadow_bands"]:
                bands_L.append(b["L_drop_pct"]); bands_h.append(b["hue_shift_deg"])
            outline.append(s["lighting"]["outline_ratio_black_on_edges"])
            vign.append(s["lighting"]["vignette_corner_to_center_L"])
            grain.append(s["lighting"]["grain_std_flat"])
        m = json.load(open(A / c / "motion_events.json"))
        gest += [x["frames_at_60fps"] for x in m["actions"] if x["kind"] == "gesture"]
        blink += [x["closed_frames_at_60fps"] for x in m["blinks"] if x.get("likely_blink")]
        for h in sorted(glob.glob(str(A / c / "hero" / "hero_*s.png"))):
            hero.append(frame_stats(h))
    hs = {k: pct([h[k] for h in hero]) for k in hero[0]}
    bench = {
        "source": f"analysis/ ({', '.join(clips)}); regenerate with build_benchmarks.py",
        "shot_duration_s": pct(shot_s),
        "share_shots_with_camera_motion": pct(moving_share, (0, 50, 100)),
        "zoom_rate_pct_per_s": pct(zoom),
        "pan_px_per_s_1080p": pct(pan),
        "dead_static_run_frames60": {"per_clip_p95": [round(x) for x in dead_p95], "per_clip_max": dead_max},
        "character_hold_share": pct(holds, (0, 50, 100)),
        "gesture_frames60": pct(gest),
        "blink_closed_frames60": pct(blink),
        "shadow_band_L_drop_pct": pct(bands_L),
        "shadow_band_hue_shift_deg": pct(bands_h),
        "shadow_bands_per_scene": pct(bands_per_scene),
        "outline_ratio": pct(outline),
        "vignette_corner_to_center": pct(vign),
        "grain_std_flat": pct(grain),
        "hero_frame_stats": hs,
    }
    out = HERE / "benchmarks.json"
    out.write_text(json.dumps(bench, indent=2))
    print(json.dumps(bench, indent=1)[:3500])


if __name__ == "__main__":
    main()
