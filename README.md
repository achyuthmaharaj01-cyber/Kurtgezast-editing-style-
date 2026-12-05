# Kurzgesagt-style motion system

Reverse-engineers the animation grammar of reference videos from measured frame
data, then rebuilds it as an original production system.

## Phase 1 - forensic extraction

`scripts/forensic_extract.py` writes `analysis/<video_slug>/` per reference video:

| output | what it holds |
|---|---|
| `pacing.json` | shots, every transition (type, exact frames, fitted easing curve, camera lead-in/out), camera moves (push/pull/pan + easing), frame-hold cadence (ones vs twos), narration beats, audio onsets and onset-to-cut sync |
| `color_data.json` | per-scene CIELAB K-means palettes split into base fill / shadow bands / highlight bands (dL, chroma and hue shift), soft glows (core, halo, radius), background gradients, vignette, grain; global palette and measured shading rules |
| `bursts/` | every consecutive frame (1.5-3 s) around transitions, character actions, micro-expressions (blinks, mouth, pupils) and periodic cycles, each with a labelled contact sheet and a 2x zoom sheet on the moving region |
| `transition_strips.jpg` | one row per soft transition, sampled across its frames |
| `hero/`, `hero_1080/`, `crops/` | 18 sharp, calm frames spread over the timeline + 2x crops (subject, glow, background) |
| `frame_metrics.csv.gz` | the raw per-frame signals everything above is derived from |
| `SUMMARY.md` | digest |

Detection is heuristic and logs its raw signals; Phase 2 confirms it visually.
Verified on a synthetic clip with known ground truth: crossfade, wipe (direction),
zoom-through, fade-through-black and hard cuts located within 0-3 frames, easing
families recovered, blinks isolated from continuous limb motion, burst exports
frame-exact.

### Run it on Windows (where the reference files live)

Install Python 3.10+ and ffmpeg (`winget install Gyan.FFmpeg`), then from the repo folder:

```
py -m pip install -r requirements.txt
py -I scripts\forensic_extract.py
```

With no arguments it reads `references/sources.json`. Paths can also be passed
directly (quote them; spaces are fine). `--no-burst-frames` keeps only the
contact sheets; `--help` lists the detection thresholds.
Raw burst frames and upscaled heroes are git-ignored; everything else under
`analysis/` is small enough to commit.
