# Critic report: `altman.mp4`

56379 frames @ 60.0 fps (939.6 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 0.9999 | >= 0.98 | PASS |
| outline_ratio | 0.0184 | <= 0.04 | PASS |
| soft_gradient_share | 0.4029 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.01 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.1275 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.423 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 6.69 | <= 14.0 | PASS |
| max_static_run_s | 0.12 | <= 0.5 | PASS |
| longest_calm_s | 2.75 | <= 2.5 | FAIL |
| hard_cuts | 0 | <= 0 | PASS |
| duplicate_frame_share | 0.0001 | <= 0.02 | PASS |
| judder_score | 0.074 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 1 | 0 | FAIL |

## Automated feedback

- Pacing sags: 2.75 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- 1 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
