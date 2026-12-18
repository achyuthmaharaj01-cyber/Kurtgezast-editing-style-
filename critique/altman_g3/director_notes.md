# Creative director's notes: `altman.mp4`

**Verdict: NOT APPROVED**: 0 blocker(s), 2 major, 0 minor. Automated checks failing: longest_calm_s, soft transitions < 10 frames.

The visual half is still mine to sign: open `shots_sheet.jpg` and the transition sheets, score every category of `docs/DIRECTOR_RUBRIC.md` below, and add a note for anything under 8.

1. **Major, calm** at 02:30.13 (frame 9008), shot `dream` local 447, sentence 37: "Sam raised roughly $30 million to $39 million from elite venture firms, including Sequoia "
   - What: 2.75 s without a notable visual change.
   - Fix: add a camera beat or gesture keyed to a word inside: "Sequoia" (s37), "Capital" (s37), "Enterprise" (s37).
2. **Major, short change (flicker)** at 14:02.15 (frame 50529), shot `sky` local 1094, sentence 172: "OpenAI paused Sky, apologized for poor communication, and insisted a different actress was"
   - What: scene change of 1 frames (< 10).
   - Fix: grain flips a big flat area between histogram bins while the camera moves; the largest flat colour (HSV 113,108,28, 32% of the frame): shift that colour a few units (e.g. mixHex with a neighbour token at 3-8%) and re-measure the encoded frame.

## Visual scorecard (director fills in)

| Category | Score | Notes |
|---|---|---|
| A Character design |  |  |
| B Acting & personality |  |  |
| C Scene design & staging |  |  |
| D Background detail |  |  |
| E Colour & light |  |  |
| F Motion & camera |  |  |
| G Transitions & edit |  |  |
| H Typography & labels |  |  |
| I Story & clarity |  |  |
