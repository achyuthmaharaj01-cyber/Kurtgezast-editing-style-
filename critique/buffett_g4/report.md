# Critic report: `buffett.mp4`

43388 frames @ 60.0 fps (723.1 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.0031 | <= 0.04 | PASS |
| soft_gradient_share | 0.379 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0123 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.259 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.385 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 6.62 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 2.77 | <= 2.5 | FAIL |
| hard_cuts | 0 | <= 0 | PASS |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.09 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 0 | 0 | PASS |

## Automated feedback

- Pacing sags: 2.77 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
