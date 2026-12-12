# Critic report: `jensen.mp4`

55662 frames @ 60.0 fps (927.7 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.0202 | <= 0.04 | PASS |
| soft_gradient_share | 0.3755 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0167 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.3935 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.367 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 6.98 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 5.22 | <= 2.5 | FAIL |
| hard_cuts | 23 | <= 0 | FAIL |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.072 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 2 | 0 | FAIL |

## Automated feedback

- **Render glitches** (2 single-frame pops: a frame differs from both neighbours, e.g. 744.717s). This is a renderer artefact, not an edit: re-render with `node scripts/render.mjs` (separate browsers, concurrency 1).
- **Hard cuts found** at 636.283s, 692.017s, 693.95s, 741.85s, 744.4s, 745.05s, 745.133s, 745.267s, 758.467s, 759.717s, 759.933s, 843.633s, 844.183s, 852.917s, 853.533s, 855.7s, 856.35s, 859.233s, 859.75s, 863.1s, 863.767s. Replace each with a match cut, whip pan, push-through or zoom-match (bible §7).
- Pacing sags: 5.22 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- 2 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
