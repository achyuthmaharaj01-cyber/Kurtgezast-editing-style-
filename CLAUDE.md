# Project: cartoon explainer style system (Remotion)

Goal: reverse-engineer the animation craft of the reference clips and build a Remotion
(React + TypeScript, 1920×1080, 60 fps) production system that reproduces that craft with
**original** characters and scenes. Never recreate the reference characters or stories.

## Style system (Phase 3, use for every change in src/)
- `DESIGN_BIBLE.md`: the production spec: rules and recipes for all 9 dimensions, transition recipes,
  rig contract, Zero-Slop checklist.
- `src/style/tokens.ts`: every value (moods, springs, easings, timings, camera, type, proportions), tagged
  [M] measured / [D] derived / [C] choice. `src/style/color.ts`: Lab `shade()` / `lift()` / `mixLab()`.
  Colour literals are allowed only in `src/style/`.
- `.claude/skills/taste-skill/`: guardrails + rubric (`SKILL.md`), `npm run taste:lint` (static checks),
  `npm run taste:audit -- <video.mp4> [--timeline t.json]` (forensic audit of a render vs
  `benchmarks.json`), `npm run taste:bench` (rebuild benchmarks from `analysis/`).
- Fonts: `public/fonts/InterDisplay-ExtraBold.otf` (OFL, licence alongside).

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
3. Design system and guardrails: done (`DESIGN_BIBLE.md`, `src/style/`, `.claude/skills/taste-skill/`).
4. Production system: done (DESIGN_BIBLE §11). Primitives `src/components/primitives/`, rigs
   `src/components/rigs/` + `src/lib/acting.ts`, world `src/components/world/` (CameraRig, LightingOverlay,
   sets, props, particles, NameLabel), section transitions `src/transitions/`, plan-driven TransitionSeries
   `src/timeline/` (`demo.plan.json`), cast/materials in `src/style/`. Compositions: `Phase4Demo`, `RigSheet`.
   Render: `npx remotion render Phase4Demo out/phase4demo.mp4`, then
   `npm run taste:audit -- out/phase4demo.mp4 --timeline src/timeline/demo.plan.json` (60 fps renders are
   resampled to 24 fps before analysis).
5. Next: Render → compare with `analysis/` → `ITERATION_LOG.md` → patch → repeat.
