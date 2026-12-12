# Critic report: `seg_006485_019541.mp4`

13057 frames @ 60.0 fps (217.6 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.003 | <= 0.04 | PASS |
| soft_gradient_share | 0.3837 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0115 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.274 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.4175 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 6.55 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 3.68 | <= 2.5 | FAIL |
| hard_cuts | 0 | <= 0 | PASS |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.099 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 3 | 0 | FAIL |

## Automated feedback

- Pacing sags: 3.68 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- 3 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
