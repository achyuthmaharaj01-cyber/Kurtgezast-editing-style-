# Critic report: `putin_delivery.mp4`

49723 frames @ 60.0 fps (828.7 s)

| Check | Value | Target | Verdict |
|---|---|---|---|
| share_frames_with_motion | 0.9986 | >= 0.98 | PASS |
| outline_ratio | 0.0009 | <= 0.04 | PASS |
| soft_gradient_share | 0.3084 | >= 0.26 & <= 0.42 | PASS |
| edge_density | 0.0101 | >= 0.01 & <= 0.045 | PASS |
| grain_std | 1.052 | >= 1.0 & <= 2.4 | PASS |
| negative_space_ratio | 0.459 | >= 0.18 & <= 0.45 | FAIL |
| palette_mean_dE | 7.06 | <= 14.0 | PASS |
| max_static_run_s | 0.33 | <= 0.5 | PASS |
| longest_calm_s | 3.73 | <= 2.5 | FAIL |
| hard_cuts | 339 | <= 0 | FAIL |
| duplicate_frame_share | 0.0005 | <= 0.02 | PASS |
| judder_score | 0.041 | <= 0.25 | PASS |
| fps | 60.0 | 60 | PASS |
| soft transitions < 10 frames | 314 | 0 | FAIL |

## Automated feedback

- **Render glitches** (73 single-frame pops: a frame differs from both neighbours, e.g. 114.383s). This is a renderer artefact, not an edit: re-render with `node scripts/render.mjs` (separate browsers, concurrency 1).
- **Hard cuts found** at 2.817s, 6.583s, 9.05s, 13.367s, 16.483s, 18.2s, 22.733s, 25.75s, 28.467s, 33.467s, 40.583s, 43.817s, 46.45s, 49.433s, 51.15s, 54.983s, 58.833s, 62.217s, 63.833s, 67.9s, 69.333s, 71.783s, 74.983s, 76.933s, 79.9s, 87.433s, 90.667s, 92.183s, 94.483s, 103.833s, 106.717s, 110.533s, 113.3s, 113.733s, 115.867s, 118.783s, 122.217s, 123.75s, 126.133s, 128.217s, 129.517s, 132.5s, 135.483s, 142.65s, 144.983s, 145.333s, 146.533s, 151.467s, 153.517s, 161.083s, 163.05s, 165.133s, 175.233s, 176.867s, 179.15s, 181.517s, 188.45s, 191.867s, 195.417s, 197.083s, 198.7s, 200.217s, 205.183s, 206.85s, 209.667s, 211.367s, 214.117s, 216.383s, 222.533s, 224.517s, 227.15s, 230.517s, 232.033s, 233.1s, 235.533s, 238.383s, 241.117s, 244.2s, 248.0s, 250.6s, 255.083s, 258.067s, 259.8s, 260.15s, 260.217s, 260.567s, 260.633s, 260.983s, 261.05s, 264.117s, 266.0s, 269.383s, 276.767s, 280.667s, 285.533s, 288.117s, 290.533s, 293.883s, 297.267s, 300.517s, 304.233s, 306.433s, 306.5s, 306.783s, 306.85s, 308.533s, 310.183s, 314.417s, 319.017s, 321.417s, 324.417s, 325.55s, 327.617s, 331.083s, 333.267s, 336.867s, 340.983s, 343.317s, 345.5s, 347.817s, 350.45s, 354.017s, 357.417s, 360.033s, 362.8s, 365.05s, 369.117s, 372.817s, 376.817s, 378.067s, 381.317s, 384.117s, 389.183s, 393.067s, 394.067s, 397.65s, 402.783s, 406.4s, 411.1s, 413.133s, 416.717s, 419.317s, 421.783s, 423.867s, 426.717s, 429.567s, 440.45s, 445.033s, 447.517s, 448.883s, 452.75s, 454.867s, 458.217s, 461.617s, 464.467s, 468.567s, 473.05s, 477.05s, 478.867s, 482.133s, 484.417s, 486.85s, 493.567s, 498.283s, 499.733s, 501.583s, 509.35s, 511.633s, 514.467s, 517.283s, 520.133s, 525.217s, 529.367s, 534.067s, 539.1s, 545.567s, 548.217s, 553.283s, 555.383s, 559.733s, 563.0s, 564.983s, 569.583s, 572.283s, 574.4s, 579.233s, 586.2s, 590.867s, 594.117s, 595.55s, 597.1s, 600.983s, 602.917s, 605.933s, 607.483s, 609.733s, 612.417s, 613.533s, 616.633s, 623.717s, 624.983s, 628.333s, 631.917s, 637.717s, 640.25s, 643.083s, 647.767s, 649.433s, 653.767s, 655.65s, 658.983s, 660.117s, 662.933s, 664.817s, 667.5s, 670.333s, 674.45s, 677.283s, 679.733s, 681.583s, 685.517s, 688.933s, 692.167s, 694.95s, 698.817s, 701.817s, 704.15s, 707.217s, 713.567s, 716.083s, 718.817s, 723.567s, 726.217s, 730.35s, 733.417s, 736.567s, 740.383s, 743.4s, 744.767s, 748.233s, 751.017s, 754.783s, 756.417s, 757.833s, 760.033s, 763.083s, 765.083s, 768.067s, 770.883s, 773.883s, 776.917s, 779.783s, 787.817s, 791.533s, 792.883s, 795.817s, 797.933s, 801.067s, 802.783s, 805.983s, 808.033s, 811.167s, 813.6s, 817.967s, 820.05s, 824.05s. Replace each with a match cut, whip pan, push-through or zoom-match (bible §7).
- Pacing sags: 3.73 s without a notable visual change. Add an expression change, gesture, camera move or cutaway.
- Frames are sparse: add set dressing at frame edges and a foreground framing element.
- 314 scene change(s) shorter than 10 frames: lengthen to 14 to 36 frames.

Visual review material: `sheet_overview.jpg`, `sheet_transition_*.jpg`.
