# Critic report: `buffett.mp4`

43118 frames @ 60.0 fps (718.6 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.0028 | <= 0.04 | PASS |
| soft_gradient_share | 0.3802 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0137 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.437 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.386 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 6.61 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 3.07 | <= 2.5 | FAIL |
| hard_cuts | 0 | <= 0 | PASS |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.094 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 4 | 0 | FAIL |

## Automated feedback

- Pacing sags: 3.07 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- 4 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
