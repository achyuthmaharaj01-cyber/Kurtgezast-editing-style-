# Critic report: `seg_035336_043387.mp4`

8052 frames @ 60.0 fps (134.2 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.0017 | <= 0.04 | PASS |
| soft_gradient_share | 0.3444 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0109 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.2485 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.424 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 7.64 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 3.15 | <= 2.5 | FAIL |
| hard_cuts | 1 | <= 0 | FAIL |
| duplicate_frame_share | 0.0001 | <= 0.02 | PASS |
| judder_score | 0.108 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 1 | 0 | FAIL |

## Automated feedback

- **Hard cuts found** at 129.367s. Replace each with a match cut, whip pan, push-through or zoom-match (bible §7).
- Pacing sags: 3.15 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- 1 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
