#!/usr/bin/env python3
"""Render auditor: run the Phase 1 forensic analysis on OUR render and compare it with the
reference benchmarks (benchmarks.json, built from analysis/ by build_benchmarks.py).

Usage:
  python3 -I .claude/skills/taste-skill/scripts/taste_audit.py out/video.mp4 \
      [--timeline out/timeline.json] [--out out/audit] [--stills 3]

--timeline (optional) is JSON: {"sections": [frame, ...]} with section-boundary frames at the
render's fps. Visible (gradual) transitions are allowed only within ±45 f of a boundary; every
other shot change must be a 1-frame camera-bridged cut.

Writes <out>/<stem>/audit.json and audit.md. Exit code: 0 = pass/warn only, 1 = any FAIL.
Very short renders (< 3 shots) skip the editing checks and only run image + motion checks.
"""
import argparse
import json
import math
import sys
from pathlib import Path

import cv2
import numpy as np

SKILL = Path(__file__).resolve().parent.parent
REPO = SKILL.parent.parent.parent
sys.path.insert(0, str(REPO / "scripts"))
import forensic_extract as fx  # noqa: E402

SECTION_TOLERANCE_F60 = 45   # longest section transition (EDIT.section.flubberMorph)


class Report:
    def __init__(self):
        self.items = []

    def add(self, check, status, value, target, note=""):
        self.items.append({"check": check, "status": status, "value": value, "target": target, "note": note})

    def band(self, check, value, lo, hi, hard_lo=None, hard_hi=None, note="", fmt="{:.3g}"):
        """PASS inside [lo, hi]; WARN inside hard limits; FAIL outside hard limits."""
        if value is None:
            return self.add(check, "SKIP", None, f"{lo}–{hi}", note or "not measurable")
        hard_lo = lo if hard_lo is None else hard_lo
        hard_hi = hi if hard_hi is None else hard_hi
        status = "PASS" if lo <= value <= hi else ("WARN" if hard_lo <= value <= hard_hi else "FAIL")
        self.add(check, status, round(float(value), 4), f"{lo}–{hi} (hard {hard_lo}–{hard_hi})", note)

    @property
    def failed(self):
        return any(i["status"] == "FAIL" for i in self.items)


def dead_runs(rows, fps):
    """Same definition as build_benchmarks.dead_runs (rows here hold numbers, not strings)."""
    runs, cur = [], 0
    for r in rows:
        still_cam = r["cam_ok"] and abs(r["zoom"] - 1) < 0.0004 and abs(r["pan_x"]) < 0.4 and abs(r["pan_y"]) < 0.4
        if r["dup"] or (still_cam and r["resid"] < 0.15):
            cur += 1
        else:
            if cur:
                runs.append(cur)
            cur = 0
    if cur:
        runs.append(cur)
    return [round(c * 60 / fps) for c in runs]


def image_stats(frame):
    lab = cv2.cvtColor(frame, cv2.COLOR_BGR2LAB).astype(np.float32)
    C = np.hypot(lab[..., 1] - 128, lab[..., 2] - 128)
    mx, mn = frame.max(2), frame.min(2)
    light = fx.frame_light(frame)
    return {"pure_black": float((mx <= 8).mean()), "pure_white": float((mn >= 250).mean()),
            "chroma_gt_50": float((C > 50).mean()), "chroma_gt_35": float((C > 35).mean()),
            "outline_ratio": light["outline_ratio_black_on_edges"], "grain_std_flat": light["grain_std_flat"],
            "vignette": light["vignette_corner_to_center_L"]}


# section transition lengths at 60 fps (EDIT.section in src/style/tokens.ts)
SECTION_FRAMES_F60 = {"zoomThrough": 36, "foregroundWipe": 30, "flubberMorph": 45}


def section_boundaries(tl, fps):
    """Accepts {"sections": [frame, ...]} or a timeline plan ({"sections": [{"shots": [...],
    "transitionIn": {"kind": ...}}]}, src/timeline/*.plan.json). Returns boundary frames at the
    render's fps (the middle of each section transition)."""
    secs = tl.get("sections", [])
    if not secs or not isinstance(secs[0], dict):
        return [float(x) for x in secs]
    k = fps / tl.get("fps", 60)
    out, t = [], 0.0
    for i, sec in enumerate(secs):
        tr = sec.get("transitionIn")
        if tr and i > 0:
            n = SECTION_FRAMES_F60[tr["kind"]]
            t -= n
            out.append((t + n / 2) * k)
        t += sum(sh["frames"] for sh in sec["shots"])
    return out


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--timeline")
    ap.add_argument("--out", default="out/audit")
    ap.add_argument("--stills", type=int, default=3, help="frames per shot sampled for image checks")
    a = ap.parse_args()

    B = json.loads((SKILL / "benchmarks.json").read_text())
    src = Path(a.video)
    out = Path(a.out) / src.stem
    out.mkdir(parents=True, exist_ok=True)
    src_fps = fx.probe(src)["fps"]
    path = src
    if src_fps > 30.5:
        # The references were measured at their 24 fps content rate. At 60 fps a slow camera drift
        # changes too little per frame and characters on twos look "held" between steps, so audit
        # renders at the same 24 fps cadence for a like-for-like comparison.
        path = out / f"{src.stem}_24fps.mp4"
        r = fx.run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-vf", "fps=24", "-an", "-c:v", "libx264",
                    "-crf", "16", "-pix_fmt", "yuv420p", str(path)])
        if r.returncode:
            sys.exit(r.stderr)
    pr = fx.probe(path)
    fps = pr["fps"]
    rows, thumbs, _grid = fx.frame_pass(path)
    events = fx.detect_transitions(rows, thumbs, fps)
    shots = fx.build_shots(events, rows, fps)
    motion = fx.detect_motion_events(rows, events, fps)
    cadence = fx.animation_cadence(rows, motion, fps)
    bnd = [e for e in events if e["type"] not in ("camera_reframe", "in_shot_lighting_shift")]
    R = Report()

    sections = []
    if a.timeline:
        sections = section_boundaries(json.loads(Path(a.timeline).read_text()), fps)
    tol = SECTION_TOLERANCE_F60 * fps / 60
    # shots that overlap a section transition carry the transition's motion: keep them out of camera stats
    in_transition = lambda sh: any(sh["start_frame"] - tol <= b <= sh["end_frame"] + tol for b in sections)
    cam_shots = [sh for sh in shots if not in_transition(sh)] or shots

    # ---------- editing and camera
    if len(shots) >= 3:
        # a custom section transition splits into short detector "shots" (portal, wipe, morph): not edits
        is_frag = lambda s: in_transition(s) and s["frames_at_60fps"] < 48
        frag = [s for s in shots[1:-1] if is_frag(s)]
        f60s = [s["frames_at_60fps"] for s in shots[1:-1] if not is_frag(s)] or [s["frames_at_60fps"] for s in shots]
        sb = B["shot_duration_s"]
        R.band("shot length median (f@60)", float(np.median(f60s)), round(sb["p25"] * 60), round(sb["p75"] * 60),
               round(sb["p10"] * 60), round(sb["p90"] * 60))
        short = [f for f in f60s if f < 48]
        long_ = [f for f in f60s if f > 330]
        out_share = (len(short) + len(long_)) / max(1, len(f60s))
        R.add("shots inside 48–330 f", "PASS" if not out_share else ("WARN" if out_share <= 0.05 else "FAIL"),
              {"too_short": short, "too_long": long_}, "≤ 5 % outside (reference: 2 of 140)",
              f"first/last shot excluded; {len(frag)} transition fragment(s) excluded")
        moving = float(np.mean([s["camera_move"] != "locked_off" for s in cam_shots]))
        R.band("share of shots with camera motion", moving, B["share_shots_with_camera_motion"]["p0"], 1.0, 0.7, 1.0)
        zr = [abs(s["zoom_rate_pct_per_s"]) for s in cam_shots if s["camera_move"] in ("push_in", "pull_out")]
        if zr:
            zb = B["zoom_rate_pct_per_s"]
            R.band("zoom rate median (%/s)", float(np.median(zr)), zb["p25"], zb["p75"], zb["p10"], zb["p90"])
            R.add("zoom rates inside p10–p90", "PASS" if all(zb["p10"] <= z <= zb["p90"] for z in zr) else "WARN",
                  [round(z, 2) for z in zr], f"{zb['p10']}–{zb['p90']}")
        pr_ = [math.hypot(*s["cum_pan_px_1080p"]) / max(s["duration_s"], 0.1) for s in cam_shots
               if s["camera_move"] not in ("push_in", "pull_out", "locked_off")]
        if pr_:
            pb = B["pan_px_per_s_1080p"]
            R.band("pan speed median (px/s @1080p)", float(np.median(pr_)), pb["p25"], pb["p75"], pb["p10"], pb["p90"])
        # consecutive pairs inside a section only (a section change may repeat a move)
        # and only between shots whose camera was not carrying a transition's motion
        pairs = [(x, y) for x, y in zip(shots, shots[1:])
                 if not any(x["end_frame"] - tol <= b <= y["start_frame"] + tol for b in sections)
                 and not in_transition(x) and not in_transition(y)]
        rep = float(np.mean([x["camera_move"] == y["camera_move"] for x, y in pairs])) if pairs else 0.0
        R.band("same camera move on consecutive shots", rep, 0.0, 0.15, 0.0, 0.3)

        # cuts
        dead, one_side, inside_fx = [], [], []
        for e in bnd:
            near = any(abs(e["start"] - s) <= tol for s in sections)
            if e["kind"] == "gradual" and not near:
                inside_fx.append((e["time_s"], e["type"]))
            if e["kind"] == "hard_cut" and not near:
                bm, am = e["camera_before"]["moving"], e["camera_after"]["moving"]
                if not bm and not am:
                    dead.append(e["time_s"])
                elif not (bm and am):
                    one_side.append(e["time_s"])
        R.add("no dead cuts (locked-off both sides)", "FAIL" if dead else "PASS", dead, "none")
        R.add("cuts with camera moving on both sides", "PASS" if not one_side else "WARN", one_side,
              "every cut camera-bridged", "times (s) of cuts with one static side; cuts inside section transitions excluded")
        R.add("visible transitions only at section changes", "FAIL" if inside_fx else "PASS", inside_fx,
              "none inside sections", f"{len(sections)} section boundaries given")
    else:
        R.add("editing checks", "SKIP", len(shots), ">= 3 shots", "render too short for editing statistics")

    # ---------- life: static runs, cadence
    runs = dead_runs(rows, fps)
    ref_max = max(B["dead_static_run_frames60"]["per_clip_max"])
    R.band("longest fully static run (f@60)", max(runs) if runs else 0, 0, ref_max, 0, ref_max)
    hold = cadence["character_hold_share_in_action (non-pulldown frames)"]
    hb = B["character_hold_share"]
    acting = [m for m in motion if m["kind"] in ("gesture", "locomotion")]
    R.band("character hold share in action (on twos ≈ 0.3–0.4)", hold if acting else None, hb["p0"], hb["p100"],
           0.05, 0.7, note="" if acting else "no acting beats detected")

    # ---------- image: sample frames per shot
    cap = cv2.VideoCapture(str(path))
    stats = []
    for s in shots:
        a_, b_ = s["start_frame"], s["end_frame"]
        for p in np.linspace(0.2, 0.8, a.stills):
            cap.set(cv2.CAP_PROP_POS_FRAMES, int(a_ + p * (b_ - a_)))
            ok, f = cap.read()
            if ok:
                stats.append(image_stats(f))
    cap.release()
    if stats:
        hs = B["hero_frame_stats"]
        mx = lambda k: float(np.max([x[k] for x in stats]))
        med = lambda k: float(np.median([x[k] for x in stats]))
        p95 = lambda k: float(np.percentile([x[k] for x in stats], 95))
        R.band("pure black share (p95 frame)", p95("pure_black"), 0, 0.0005, 0, 0.002,
               note=f"darkest frame {mx('pure_black'):.4f}")
        R.band("pure white share (p95 frame)", p95("pure_white"), 0, 0.0005, 0, 0.002,
               note=f"brightest frame {mx('pure_white'):.4f}")
        R.band("chroma>50 share (median frame)", med("chroma_gt_50"), 0, hs["chroma_gt_50"]["p75"], 0, hs["chroma_gt_50"]["p90"])
        p90 = float(np.percentile([x["chroma_gt_50"] for x in stats], 90))
        R.band("chroma>50 share (p90 frame)", p90, 0, 0.124, 0, 0.28,
               note="reference frames: p90 0.124; the most saturated clip's p90 is 0.28")
        ob = B["outline_ratio"]
        R.band("outline ratio (median frame)", med("outline_ratio"), 0, ob["p75"], 0, ob["p90"])
        gb = B["grain_std_flat"]
        R.band("flat-area grain std (median frame)", med("grain_std_flat"), 0, gb["p90"], 0, 2 * gb["p90"],
               note="above the reference codec floor = added noise")
        vb = B["vignette_corner_to_center"]
        R.band("vignette corner/centre (median frame)", med("vignette"), vb["p10"], vb["p90"], 0.3, 1.2,
               note="compare with the mood's MOODS[m].vignette")

    result = {"video": str(src), "analysed_at_fps": fps, "shot_moves": [(s["start_s"], s["camera_move"], s["zoom_rate_pct_per_s"]) for s in shots],
              "static_runs_f60": sorted(runs)[-5:], "fps": fps, "frames": len(rows), "shots": len(shots),
              "transitions": [{k: e.get(k) for k in ("time_s", "kind", "type", "frames_at_60fps", "camera_before", "camera_after")} for e in bnd],
              "camera_moves": [s["camera_move"] for s in shots], "cadence": cadence,
              "checks": R.items, "verdict": "FAIL" if R.failed else ("WARN" if any(i["status"] == "WARN" for i in R.items) else "PASS")}
    (out / "audit.json").write_text(json.dumps(result, indent=2, default=str))
    md = [f"# Taste audit: `{src.name}`", "",
          f"{len(rows)} frames @ {fps} fps, {len(shots)} shots. Verdict: **{result['verdict']}**", "",
          "| check | status | value | target | note |", "|---|---|---|---|---|"]
    for i in R.items:
        md.append(f"| {i['check']} | {i['status']} | {i['value']} | {i['target']} | {i['note']} |")
    (out / "audit.md").write_text("\n".join(md) + "\n")
    print("\n".join(md))
    print(f"\n-> {out}/audit.md", file=sys.stderr)
    sys.exit(1 if R.failed else 0)


if __name__ == "__main__":
    main()
