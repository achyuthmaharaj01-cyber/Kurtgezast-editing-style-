"""The creative director's review of a rendered film: every problem as a numbered, located note.

usage:
  python3 -I scripts/director.py <film.mp4> --trans out/trans_<slug>.json \
      --timing src/films/<slug>/timing.json --out critique/<slug>_gN \
      [--audit out/audit.json] [--mix public/<slug>/mix.wav] [--reuse]

It runs scripts/critic.py (--dump) unless --reuse finds a previous run in --out, then turns the
measurements into director's notes (director_notes.md + notes.json):
- every calm stretch over 2.5 s (not only the longest), with the narration words inside it to key
  a camera beat or gesture on, and a watch list of stretches over 2.2 s;
- every scene change under 10 frames, diagnosed:
    light   - the whole frame brightens/darkens too fast (sky, overlay, flash): spread it out;
    flicker - a big flat area sits on a histogram bin edge and grain flips it (one-frame spikes
              while little moves): nudge that colour's hue/value;
    pop     - something appears, vanishes or crossfades in under 10 frames: ease it over 30+;
- hard cuts, overlap-audit problems, mix loudness;
- shot-by-shot contact sheet (shots_sheet.jpg) for the visual review the director must still do.
Each note names the time (mm:ss.ff), the frame, the shot and its local frame, and the sentence.
Verdict: APPROVED only with every automated check passing and no Blocker or Major note open.
The visual scorecard (docs/DIRECTOR_RUBRIC.md) is filled by the director in the same file.
"""
import argparse
import bisect
import json
import subprocess
import sys
from pathlib import Path

import cv2
import numpy as np

HERE = Path(__file__).resolve().parent


def tc(fr, fps):
    s = fr / fps
    return f"{int(s // 60):02d}:{s % 60:05.2f}"


def runs_of(mask):
    out, i, n = [], 0, len(mask)
    while i < n:
        if mask[i]:
            j = i
            while j < n and mask[j]:
                j += 1
            out.append((i, j))
            i = j
        else:
            i += 1
    return out


def grab(video, frame, fps, w=480):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{frame / fps:.4f}", "-i", str(video), "-frames:v", "1",
                          "-vf", f"scale={w}:-2", "-f", "rawvideo", "-pix_fmt", "bgr24", "-"], capture_output=True).stdout
    h = len(raw) // (w * 3)
    return np.frombuffer(raw, np.uint8).reshape(h, w, 3).copy() if h else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--trans", required=True, help="transition dump: {total, trans:[{start,dur,to}]}")
    ap.add_argument("--timing", required=True, help="timing.json from align_asr.py / align.py")
    ap.add_argument("--out", required=True)
    ap.add_argument("--audit", default=None, help="overlap audit json (scripts/audit.mjs)")
    ap.add_argument("--mix", default=None, help="final mix wav, for loudness")
    ap.add_argument("--reuse", action="store_true", help="reuse metrics.json + frames.npz in --out")
    ap.add_argument("--first-shot", default="intro", help="id of the first shot (it has no incoming transition)")
    ap.add_argument("--planned", default=None, help="json list of frames where the edit cuts on purpose (films cut like the "
                    "reference, e.g. PLANNED_CUTS of the Putin film); a jump within 2 frames of one is not a fault")
    a = ap.parse_args()
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    if not (a.reuse and (out / "frames.npz").exists() and (out / "metrics.json").exists()):
        subprocess.run([sys.executable, "-I", str(HERE / "critic.py"), a.video, "--out", str(out), "--dump"], check=True)
    m = json.loads((out / "metrics.json").read_text())
    z = np.load(out / "frames.npz")
    d, hd, grey, fps = z["d"], z["hd"], z["grey"], float(z["fps"])
    n = len(d)

    tr = json.loads(Path(a.trans).read_text())["trans"]
    ids = [a.first_shot] + [t["to"] for t in tr]
    starts = [0] + [t["start"] for t in tr]

    def shot_of(fr):
        k = bisect.bisect_right(starts, fr) - 1
        return ids[k], fr - starts[k]

    tim = json.loads(Path(a.timing).read_text())["sentences"]
    words = [(k, w["w"], round(w["s"] * fps)) for k, s in enumerate(tim) for w in s["words"]]
    wfr = [w[2] for w in words]

    def sentence_at(fr):
        best = None
        for k, s in enumerate(tim):
            if s["start"] * fps <= fr + 30:
                best = k
        return best

    STOP = {"that", "this", "with", "from", "they", "were", "have", "been", "into", "their", "there", "which", "would", "about", "while", "when", "then", "than", "what", "just", "even", "also", "only", "over", "after"}

    def words_in(a0, b0):
        i, j = bisect.bisect_left(wfr, a0), bisect.bisect_right(wfr, b0)
        return words[i:j]

    notes = []

    def note(sev, kind, fr, what, fix, extra=None):
        sid, loc = shot_of(fr)
        k = sentence_at(fr)
        notes.append({"severity": sev, "kind": kind, "frame": int(fr), "time": tc(fr, fps), "shot": sid, "local": int(loc),
                      "sentence": k, "text": tim[k]["text"] if k is not None else "", "what": what, "fix": fix, **(extra or {})})

    # automated verdicts
    rep = (out / "report.md").read_text()
    fails = [ln.split("|")[1].strip() for ln in rep.splitlines() if ln.startswith("|") and ln.rstrip().endswith("FAIL |")]

    planned = sorted(json.loads(Path(a.planned).read_text())) if a.planned else []

    def is_planned(fr, before=2, after=2):
        k = bisect.bisect_left(planned, fr - after)
        return k < len(planned) and planned[k] <= fr + before

    # hard cuts (planned ones are the edit, not a fault)
    cuts = m.get("cut_list", [])
    unplanned = [c for c in cuts if not is_planned(c["frame"])]
    if planned:
        if not unplanned:
            fails = [x for x in fails if x != "hard_cuts"]
    for c in unplanned:
        note("Blocker", "hard cut", c["frame"], f"one-frame jump (histogram {c['jump']})",
             "replace with a transition or ease the change over 14+ frames")

    # calm stretches (same measure as critic.py)
    win = int(fps * 0.5)
    energy = np.convolve(d, np.ones(win), mode="same") / win
    thr = max(0.15, float(np.percentile(energy, 15)))
    for r0, r1 in runs_of(energy < thr):
        L = (r1 - r0) / fps
        if L <= 2.2:
            continue
        ws = [w for w in words_in(r0 + 20, r1 - 20) if len(w[1].strip(",.;:").lower()) > 3 and w[1].strip(",.;:").lower() not in STOP]
        cand = ", ".join(f'"{w[1].strip(",.;:")}" (s{w[0]})' for w in ws[:: max(1, len(ws) // 4)][:4]) or "no words: hold is in a pause"
        sev = "Major" if L > 2.5 else "Minor"
        note(sev, "calm", r0, f"{L:.2f} s without a notable visual change" + ("" if L > 2.5 else " (watch: close to the 2.5 s limit)"),
             f"add a camera beat or gesture keyed to a word inside: {cand}", {"length_s": round(L, 2), "end_frame": int(r1)})

    # short scene changes, diagnosed
    thr_h = 0.06
    i = 0
    while i < n:
        if hd[i] > thr_h:
            j = i
            while j < n and hd[j] > thr_h * 0.5:
                j += 1
            if hd[i:j].sum() > 0.6 and d[i:j].mean() > 1.5 and j - i < 10 and not is_planned(i, 3, 10):
                g0, g1 = float(grey[max(0, i - 3)]), float(grey[min(n - 1, j + 2)])
                spikes = sum(1 for q in range(i, j) if hd[q] > 0.3 and hd[max(0, q - 1)] < 0.15 and hd[min(n - 1, q + 1)] < 0.15)
                if abs(g1 - g0) > 6:
                    kind, fix = "light", (f"the whole frame goes {'darker' if g1 < g0 else 'brighter'} ({g0:.0f} to {g1:.0f} grey) in {j - i} frames: "
                                          "drive that light change by time and spread it over 120+ frames (inOutSine)")
                elif spikes:
                    f0 = grab(a.video, i + int(np.argmax(hd[i:j])), fps, 320)
                    hint = ""
                    if f0 is not None:
                        hsv = cv2.cvtColor(f0, cv2.COLOR_BGR2HSV).reshape(-1, 3).astype(int)
                        # the most common colour and how close it sits to a critic histogram bin edge
                        q = hsv[:, 0] // 3 * 1000000 + hsv[:, 1] // 8 * 1000 + hsv[:, 2] // 8
                        vals, cnt = np.unique(q, return_counts=True)
                        top = vals[np.argmax(cnt)]
                        sel = hsv[q == top]
                        hh, ss, vv = sel.mean(0)
                        edges = {"hue": (hh, 15), "saturation": (ss, 256 / 6), "value": (vv, 256 / 6)}
                        near = [f"{k} {x:.0f} (bin edge {round(x / w) * w:.0f})" for k, (x, w) in edges.items() if abs(x - round(x / w) * w) < 3]
                        hint = f"; the largest flat colour (HSV {hh:.0f},{ss:.0f},{vv:.0f}, {100 * cnt.max() / len(q):.0f}% of the frame)" + (
                            f" sits on {', '.join(near)}" if near else "")
                    kind, fix = "flicker", ("grain flips a big flat area between histogram bins while the camera moves" + hint +
                                            ": shift that colour a few units (e.g. mixHex with a neighbour token at 3-8%) and re-measure the encoded frame")
                else:
                    f0, f1 = grab(a.video, i, fps, 320), grab(a.video, j, fps, 320)
                    where = ""
                    if f0 is not None and f1 is not None:
                        dm = cv2.blur(np.abs(f1.astype(int) - f0.astype(int)).sum(2).astype(np.float32), (25, 25))
                        y, x = np.unravel_index(int(np.argmax(dm)), dm.shape)
                        where = f" around screen ({x * 6}, {y * 6})"
                    kind, fix = "pop", (f"something appears, vanishes or crossfades in {j - i} frames{where}: "
                                        "give it a 30+ frame ease (no outBack pops from large scales, no 12-frame exits)")
                note("Major", f"short change ({kind})", i, f"scene change of {j - i} frames (< 10)", fix, {"frames": int(j - i)})
            i = j
        else:
            i += 1

    if planned and not any(x["kind"].startswith("short change") for x in notes):
        fails = [x for x in fails if not x.startswith("soft transitions")]

    # overlap audit
    if a.audit and Path(a.audit).exists():
        au = json.loads(Path(a.audit).read_text())
        items = au if isinstance(au, list) else au.get("frames", au.get("issues", []))
        for it in items:
            fr = it.get("frame", it.get("f", 0)) if isinstance(it, dict) else 0
            iss = it.get("issues", it) if isinstance(it, dict) else it
            note("Major", "overlap", fr, f"overlap audit: {json.dumps(iss)[:160]}", "move the text, label or prop; re-audit the shot")

    # loudness
    if a.mix and Path(a.mix).exists():
        log = subprocess.run(["ffmpeg", "-nostats", "-i", a.mix, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
        try:
            I = float(log.split("I:")[-1].split("LUFS")[0])
            P = float(log.split("Peak:")[-1].split("dBFS")[0])
            if abs(I + 14) > 1 or P > -1.0:
                note("Major", "audio", 0, f"mix at {I:.1f} LUFS, true peak {P:.1f} dBTP", "two-pass loudnorm to -14 LUFS, TP -1.5")
        except ValueError:
            pass

    # shot-by-shot contact sheet: middle frame of every shot
    tiles = []
    for k, sid in enumerate(ids):
        s0 = starts[k]
        s1 = starts[k + 1] if k + 1 < len(starts) else n
        img = grab(a.video, (s0 + s1) // 2, fps, 384)
        if img is None:
            continue
        cv2.rectangle(img, (0, 0), (384, 20), (30, 30, 30), -1)
        cv2.putText(img, f"{k:02d} {sid} {tc((s0 + s1) // 2, fps)}", (4, 15), cv2.FONT_HERSHEY_SIMPLEX, 0.45, (235, 235, 235), 1, cv2.LINE_AA)
        tiles.append(img)
    if tiles:
        cols = 5
        h = tiles[0].shape[0]
        rows = [np.hstack(tiles[r:r + cols] + [np.zeros_like(tiles[0])] * (cols - len(tiles[r:r + cols]))) for r in range(0, len(tiles), cols)]
        cv2.imwrite(str(out / "shots_sheet.jpg"), np.vstack(rows), [cv2.IMWRITE_JPEG_QUALITY, 82])

    order = {"Blocker": 0, "Major": 1, "Minor": 2}
    notes.sort(key=lambda x: (order[x["severity"]], x["frame"]))
    blockers = sum(x["severity"] == "Blocker" for x in notes)
    majors = sum(x["severity"] == "Major" for x in notes)
    approved = not fails and blockers == 0 and majors == 0
    L = [f"# Creative director's notes: `{Path(a.video).name}`", "",
         f"**Verdict: {'APPROVED (automated half)' if approved else 'NOT APPROVED'}**: {blockers} blocker(s), {majors} major, "
         f"{sum(x['severity'] == 'Minor' for x in notes)} minor. Automated checks failing: {', '.join(fails) or 'none'}.", "",
         "The visual half is still mine to sign: open `shots_sheet.jpg` and the transition sheets, score every "
         "category of `docs/DIRECTOR_RUBRIC.md` below, and add a note for anything under 8.", ""]
    for q, x in enumerate(notes, 1):
        L += [f"{q}. **{x['severity']}, {x['kind']}** at {x['time']} (frame {x['frame']}), shot `{x['shot']}` local {x['local']}, "
               f"sentence {x['sentence']}: \"{x['text'][:90]}\"",
               f"   - What: {x['what']}.", f"   - Fix: {x['fix']}."]
    L += ["", "## Visual scorecard (director fills in)", "", "| Category | Score | Notes |", "|---|---|---|"]
    for c in ["A Character design", "B Acting & personality", "C Scene design & staging", "D Background detail",
              "E Colour & light", "F Motion & camera", "G Transitions & edit", "H Typography & labels", "I Story & clarity"]:
        L.append(f"| {c} |  |  |")
    (out / "director_notes.md").write_text("\n".join(L) + "\n")
    (out / "notes.json").write_text(json.dumps({"approved": approved, "fails": fails, "notes": notes}, indent=1))
    print(f"{'APPROVED (automated half)' if approved else 'NOT APPROVED'}: {blockers} blocker, {majors} major, "
          f"{len(notes) - blockers - majors} minor -> {out / 'director_notes.md'}")


if __name__ == "__main__":
    main()
