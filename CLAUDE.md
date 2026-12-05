# Project: cartoon explainer style system (Remotion)

Goal: reverse-engineer the animation craft of the reference clips and build a Remotion
(React + TypeScript, 1920×1080, 60 fps) production system that reproduces that craft with
**original** characters and scenes. Never recreate the reference characters or stories.

## Reference material (read before any style decision)
- `analysis/AUDIT.md`: Phase 2 audit, the measured rules for all 9 dimensions. Start here.
- `analysis/README.md`: Phase 1 findings, measured numbers, file layout, known detector limits.
- `analysis/<slug>/overview.jpg`: whole clip at a glance; `hero/*.png`: lossless stills for colour
  sampling; `bursts/*/sheet.jpg`: every consecutive frame of acting beats and cuts.
- `analysis/<slug>/{pacing,motion_events,color_data,audio_sync}.json`: telemetry.
- The source videos are NOT in the repo (`references/` is gitignored). With the videos placed in
  `references/`, `npm run forensic` regenerates `analysis/`.
- The style is NOT Kurzgesagt, despite the repo name. It is a soft-shaded, cut-paper-like cartoon:
  big heads, fused white eyes with dark/brown pupils, no black outlines, same-hue shadow bands
  (L* −22–32 %), warm desaturated palettes, lowercase name labels with a curved arrow.

## Decisions
1. **Transitions:** the default between shots is a **camera-bridged cut**: a single-frame cut with
   the camera moving on both sides (push-in/pull-out/pan continuing across it), ideally with the
   layout/horizon held. Custom transitions (zoom-through, foreground wipe, flubber morph) are used
   **only at section changes**. No cuts between two locked-off shots.
2. Timing reference: 24 fps animation; the camera moves every frame, characters animate mostly on
   twos. Report and design frame counts at 60 fps.

## Phases
1. Forensic extraction: done (`scripts/forensic_extract.py`).
2. Frame-by-frame art and motion audit: done (`analysis/AUDIT.md`).
3. Next: `DESIGN_BIBLE.md`, `src/style/tokens.ts`, taste-skill guardrails.
4. Remotion rigs, camera/world system, timeline.
5. Render → compare with `analysis/` → `ITERATION_LOG.md` → patch → repeat.
