# Critic report: `elon.mp4`

56271 frames @ 60.0 fps (937.9 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 0.9998 | >= 0.98 | PASS |
| outline_ratio | 0.0045 | <= 0.04 | PASS |
| soft_gradient_share | 0.4069 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0101 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.0775 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.45 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 6.71 | <= 14.0 | PASS |
| max_static_run_s | 0.08 | <= 0.5 | PASS |
| longest_calm_s | 2.9 | <= 2.5 | FAIL |
| hard_cuts | 0 | <= 0 | PASS |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.07 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 2 | 0 | FAIL |

## Automated feedback

- Pacing sags: 2.9 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- 2 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
