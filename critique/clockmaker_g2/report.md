# Critic report: `clockmaker_g2.mp4`

2362 frames @ 60.0 fps (39.4 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 1.0 | >= 0.98 | PASS |
| outline_ratio | 0.0004 | <= 0.04 | PASS |
| soft_gradient_share | 0.4221 | >= 0.26 & <= 0.42 | FAIL |
| edge_density | 0.0163 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.168 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.373 | >= 0.18 & <= 0.45 | PASS |
| palette_mean_dE | 5.1 | <= 14.0 | PASS |
| max_static_run_s | 0.0 | <= 0.5 | PASS |
| longest_calm_s | 2.65 | <= 2.5 | FAIL |
| hard_cuts | 36 | <= 0 | FAIL |
| duplicate_frame_share | 0.0 | <= 0.02 | PASS |
| judder_score | 0.067 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 130 | 0 | FAIL |

## Automated feedback

- **Hard cuts found** at 2.6s, 3.033s, 3.083s, 3.167s, 3.2s, 3.75s, 5.533s, 10.683s, 16.483s, 16.6s, 16.667s, 16.7s, 17.1s, 17.7s, 17.967s, 18.483s, 18.583s, 18.633s, 19.067s, 21.417s, 21.867s, 21.983s, 22.017s, 22.2s, 22.233s, 22.533s, 22.917s, 23.667s, 23.733s, 23.767s, 24.067s, 24.183s, 24.217s, 28.233s, 28.283s, 30.117s. Replace each with a match cut, whip pan, push-through or zoom-match (bible §7).
- Pacing sags: 2.65 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- Too soft/blurry: reduce DOF or glow strength; keep focal plane crisp.
- 130 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
