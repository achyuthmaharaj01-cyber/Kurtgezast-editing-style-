# Generation log: "The Clockmaker's Apprentice" (demo film)

Scored with `docs/CRITIC_RUBRIC.md`. Weighted average uses the rubric weights.

## Gen 0: character sheet only
- A 6: eyes/brows on-model, but glasses bridge formed an ugly loop between overlapping lenses;
  shoulders showed sleeve-cap bumps; adult legs were thin sticks; clothing gradient too glossy.
- B 6: "chest" gesture put the hand on the chin.
- Fixes -> Gen 1: glasses rebuilt (lenses at eye centres, short arched bridge, temple arms),
  eye spacing widened for glasses wearers, legs 20 -> 25 units, shoulder pivots moved in and down,
  hands +15%, a separate softer cloth gradient, chest gesture lowered.

## Gen 1: first full assembly (5 shots, 4 transitions)
| Cat | Score | Notes |
|---|---|---|
| A Character | 8 | On-model and readable. Clasp gesture made a white sleeve "U" loop. |
| B Acting | 7.5 | Alive, blinks, overshoot. Lena's clasp is wrong; label arrows missed the heads. |
| C Scene | 7 | Workshop staging good. Night village a single flat row of identical-height houses. |
| D Background | 7 | Workshop rich; meadow sparse (no props at edges); watch skeleton window covered the VI numeral. |
| E Colour/light | 8 | Muted palette, warm lamp vs cool night window, glows motivated. |
| F Motion/camera | 6 | Zoom blur blurred the whole frame during the opening pull-out (blocker). |
| G Transitions | 6 | Moon to clock match works. Wide to MCU dissolve was a ghosted double exposure (major). |
| H Type | 7 | Labels on style, arrows pointed at props instead of faces. |
Weighted ~7.0. Top fixes: kill zoom blur; replace the dissolve with an exact zoom-match;
layer the village; furnish the meadow.

## Gen 2
- Camera: zoom blur limited to violent zooms; camera no longer clips its planes (fixes a black
  edge revealed during the zoom-match).
- New `zoomMatch` transition: Otto's head is locked between the wide and the MCU and the frame
  zooms by the exact camera ratio (3.13x), so sizes match on every frame. Anchors are computed
  from the camera keys, not guessed.
- Night: back row of smaller cooler houses + pines on a rising hill, staggered front-row heights,
  street lamps with glow.
- Meadow: round-canopy tree, barrels, crates; tighter CU start so the reveal pull-out is bigger.
- Clasp fixed (hands meet at the belly), label arrows retargeted to the heads, wide two-shot
  reframed (less empty floor), watch window moved off the numeral.

| Cat | Score | Notes |
|---|---|---|
| A 8.5 | B 8 | C 8 | D 8 | E 8 | F 8.5 | G 8.5 | H 8 |
Weighted ~8.3 (stills). Full render + automated critic below.

## Gen 3
- Render pipeline: `scripts/render.mjs` (4 separate browsers x 1 tab + lossless concat). Gen 2's
  36 single-frame tiled "pops" came from several tabs sharing one Chromium; they are gone.
- Camera layers are screen-sized SVGs with native SVG blur filters; workshop wall shadows and
  floorboards; meadow birds and a final group cheer with hops; MCU depth of field 16.

Automated critic: **all 14 checks PASS** (0 hard cuts, 0 duplicates, judder 0.044, longest calm
1.0 s, soft gradient 0.415, palette dE 5.3).

| Cat | Score | Notes |
|---|---|---|
| A 8.5 | B 8.5 | C 8.5 | D 8.5 | E 8.5 | F 9 | G 7.5 | H 8.5 |
- G (major): the push into the pocket watch was a ghosted double watch. The anchor ignored the
  character scale (50 vs 50 x 1.55) and the watch's swing, and the two watches never overlapped.
Weighted ~8.4. Top fix: rebuild the watch transition as an exact zoom-match.

## Gen 4
- Watch transition is now a `zoomMatch`. Otto stops the watch swinging as he shows it
  (`mcuWatchAmp`). The MCU camera stops zooming 60 frames before the end. The anchor is the true
  face centre (`watchWorld`: palm + scale x rotated (0,50)), and the ratio is 330 / on-screen face
  radius, so the small watch becomes the big one with exact size and position on every frame.
- `zoomMatch` reveals B through a soft circle around the locked subject (`r`) that grows to the
  full frame, so B's rectangular edge never shows while it is small (it was visible in both
  zoom-matches). The circle is capped at the anchor's distance to B's nearest edge and only
  opens to the full frame once B is above 99% scale (first Gen-4 render still showed a faint box
  for about 5 frames at f1530-1535; fixed and re-rendered).
- The watch glow is now centred on the face (it sat 28 px too high).
- The critic then flagged a 3-frame periphery swap at 25.6 s (the frame corners changed from apron
  to watch background in 3 frames). Fix: in the last 38% of a zoomMatch, A fades onto a blurred
  full-frame copy of B, so the periphery changes over about 16 frames as zoom blur.
- Acting continuity: Otto waved in the wide but held the watch in the MCU, which ghosted an arm
  during the zoom-match. He now settles into the MCU's opening pose (hold, earnest, turn -0.25,
  look at camera) from frame 776 of the wide, and the MCU continues the wide's watch-swing phase.

| Cat | Score | Notes |
|---|---|---|
| A 8.5 | B 8.5 | C 8.5 | D 8.5 | E 8.5 | F 9 | G 9 | H 8.5 |
Weighted ~8.7. Ship bar met (all >= 8, avg >= 8.5, automated PASS: see below).
Next ideas: narration + SFX pass; a second set of characters' turnarounds (full profile view);
a scripted cloth/hair secondary-motion layer for wind in the meadow.

## Gen 5: user notes "the girl character's eyes are overlapping" / "other characters too"
- Rule change (bible §4.2, rubric A): **eyes never overlap or touch, on any character**. This is a
  deliberate change from the references. New design field `eyes` defaults to `"apart"`.
- Before: Lena and Bruno/Mira's eye whites were centred at ±13.5 with half-widths of 19 to 21.3,
  so they overlapped by 11 to 16 units. Otto's glasses eyes (±18 x 0.92, rx 17.5) overlapped by about 2.
- Now: taller ovals (17 x 19 units x eyeSize) centred at ±(rx + 2.5), with a 5-unit skin gap
  (about 9% of face width). The far eye narrows and moves in on 3/4 turns so both stay inside the
  head; brows are centred over each eye; iris size unchanged. Glasses wearers: 15.5 x 16.5 eyes
  centred in each lens (±19), gap at the bridge.
- Checked on the character sheet (all 4, Lena/Otto expressions), in the workshop 3/4 turns and
  in the meadow close shot.
