# Critic report: `clockmaker_g5.mp4`

2358 frames @ 60.0 fps (39.3 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.0005 | <= 0.04 | PASS |
| soft_gradient_share | 0.4097 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0163 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.185 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.283 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 5.19 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 1.0 | <= 2.5 | PASS |
| hard_cuts | 0 | <= 0 | PASS |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.044 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 0 | 0 | PASS |

## Automated feedback

- All automated checks pass. Proceed to the visual rubric (docs/CRITIC_RUBRIC.md).

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
