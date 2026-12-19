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

# Film 2: "How Warren Buffett actually built his empire" (`BuffettFilm`, 12:03, 43,388 frames)

Narration: the user's 721.3 s voiceover, aligned word by word (`scripts/align.py` →
`src/films/buffett/timing.json`). There are 45 shots in 8 chapters, every shot start sits in a sentence gap,
and there are 44 transitions (31 whips, 4 dissolveZooms, 3 pushes, 3 irises, 3 blooms) with no hard cuts. The
transition SFX bed comes from `trans.json` (`scripts/sfx_track.py`: a whoosh per whip and a soft swell on
the others), sitting about 25 LU under the voice. Rendering was done in 4 muted segments plus frame-exact
patch ranges, joined by `scripts/finalize.mjs`.

## Gen 1 (per-segment critic, then full film)
Segment critics failed: 9 soft changes under 10 frames, 3 calm stretches of 3.2 to 5.4 s, and 1 hard cut.
- Season time-lapses (Omaha street, the 1958 house) flipped colours in about 8 frames. They now run on a linear clock
  with each change eased over about 2/3 of its slot, and the house runs one cycle instead of twelve.
- The iris grew on inOutCubic, so its histogram change was packed into 6 to 8 frames.
- Pacing: the partnership chart (4 s on a held frame) now pushes into the curve, Warren cheers and hops on "$1.7 million",
  and the camera pushes to the Dow bar. On the 2000 crash, the loss bar hangs below a baseline (new
  `Bars` negative values) and pops on "lost", with the camera following each bar. The hearing gets a push-in on the
  "ruthless" line, and the bet card gets the fund managers' fist-pump.
- The end-card dim started linearly, which read as a hard cut at 43,098. It is now eased over 44 frames.
- Patching lesson: a new camera key flips the hold-drift direction of every later key, and it also changes the
  hold before the new key. A patch has to start at the previous key's end, or else at the shot start. Two
  seams jumped (gray diff 3.4 vs 0.1) until the patches were re-rendered from there.
Full film G1: everything passed except longest calm (4.18 s) and two soft changes under 10 frames.

## Gen 2
Added a push onto the Munger ✓, a push on the bet card at "million", a push on the 99% curve, and a slow push
on the night house while the upstairs light dims. The stage iris got a wider feather.
Result: calm 2.50 s PASS, still 3 soft changes under 10 frames (the stage iris, plus the lessons board fade crossing a histogram
bin edge).

## Gen 3
The iris now grows its revealed area evenly (r ~ sqrt(ease)), and the lessons board lifts away instead of
fading in place. **All automated checks PASS**: 0 hard cuts, 0 soft changes under 10 frames, calm 2.50 s,
judder 0.09, palette dE 6.6.
Visual review (contact sheets every 10 s) found one legibility flaw: the "1999" chart title collided with the
headline. The title was removed and that range re-rendered (G4 report).

| A 8.5 | B 8.5 | C 8.5 | D 8.5 | E 8.5 | F 8.5 | G 9 | H 8.5 |
Weighted ~8.6. Ship bar met.
Next ideas: a music bed under the narration; turnaround poses for the long walk-and-talk beats; denser
background life (traffic, birds) in the exterior street shots; a CI step that runs `calm.py`/`hd.py` on
patch seams automatically.

## Gen 4 to 5
- G4 (title removed): the full-film calm check came back at 2.77 s on "what's wrong, Warren?" (he stood behind
  the paper for 2.8 s). The seam scan also found a one-frame pop at 30,918: the newspaper vanished
  from his hand. Both were in earlier renders too.
- G5: on "wrong" he lowers the paper to his side with a sad face (the first try, "chest", lifted the paper over his
  face, so it was rejected from stills), and the paper now fades out over 20 frames.
**All automated checks PASS** (calm 2.50 s, 0 hard cuts, 0 soft changes under 10 frames, judder 0.09). Seams verified on
every patch boundary. Delivered as `out/buffett_delivery.mp4` (CRF 21, 244 MB). The master `out/buffett.mp4` is CRF 18.

## Revision 2 (client notes)
Client notes, about 80 timestamped fixes plus four global requests, all applied:
- Poppins everywhere, with text that fits its container. Sentence case and capitalised names come from `caseText`.
- Removed the captions the client listed, retimed after cutting 11:13–11:18 from the audio, and added more detail to every set kit (wallpaper, cornices, street furniture, skyline, birds).
- New overlap audit (`OverlapAudit` + `scripts/audit.mjs`). It measures every text box and head in the browser and flags:
  - text over text;
  - text over a face;
  - overlay text going off-screen.
  Two audit passes cleared stamps over words, counters over signs, captions over heads and crossfading captions.
- Name labels: the arrow leaves from the side of the word when the target is level with it, so it never crosses its own word.

First full render: two critic FAILs.
- Longest calm was 3.07 s, over four held moments: the Cities Service chart, the 1962 mill, the empty wall after the winnings cheque, and the night house.
- Four soft changes were under 10 frames:
  - three stamp slams starting at 2.4–3× scale;
  - the line chart vanishing with the faster 12-frame Pop exit.

Fixes, and the critic now reports `longest_calm_at_s`:
- slow camera pushes on those beats;
- stamps start at 1.6×;
- a 30-frame chart-to-bars crossfade.

Eight patch ranges were re-rendered.

**All automated checks PASS**: 0 hard cuts, 0 soft changes under 10 frames, calm 2.25 s, judder 0.09, palette dE 6.6.

## Jensen documentary (15:28, 60 fps)
Built from the client voiceover and script. The only on-screen text is names. It adds new detailed set layers, the elbow-joint arm rig, a redesigned leather jacket and personality-driven acting.

Overlap audit fixes:
- moved the Jen-Hsun Huang label off his head;
- re-timed the falling "I" in the naming scene.

Critic generations:
1. 23 "hard cuts", a 5.22 s calm stretch and 2 short transitions.
   - Two cuts were real: the Toronto sky and the storm sky both flipped modes in one frame. Fixed with the new `SkyMix` crossfade in `src/sets/kit.tsx`.
   - The other cuts were false positives: a 1/255 drift in dark, flat scenes crossed a histogram bin edge. The critic now also requires a real local pixel jump before it counts a cut or a soft change.
   - The 5-frame on/off lightning became the smooth `flashAt` pulse.
2. 1 cut (a lightning attack), 9 short transitions (the Toronto time-lapse crossfade was too fast) and 4.9 s of calm in the boom shot. Fixed with a slower flash attack, a night crossfade held through training, and a paced boom opening (creep plus think-to-present gesture).
3. Only calm failed (3.82 s). The scan found 11 stretches over 2.5 s, so I added slow pushes in 9 shots. Stills showed three of them aimed badly (an empty stage, a cropped face, a cropped walker), so I retargeted those three.
4. Only calm failed again (4.6 s at 240.5 s). The calm threshold is relative, so motion added elsewhere raised it. I added narration-timed beats in 10 shots: pushes on key words, the scale piles building while each figure is spoken, and the gallery drifting between frames.
5. **All automated checks PASS**: 0 hard cuts, 0 short transitions, calm 2.37 s, judder 0.07, palette dE 6.98.

### Jensen revision: name-label arrows
Client note: the arrows under the names were neither curved nor pointing at the person. I measured the reference labels (1205_11) and rebuilt `NameLabel`/`Tag` to match them:
- a thick round-capped stroke drops from under the word;
- it turns one tight quarter circle;
- it runs level into the side of the face at cheek height;
- it ends in a solid triangle just short of the face.

The tip now always points into the face. Crowded frames use `drop`/`lock`, and five names changed side or height (Chris, Curtis, Shoichiro, the AlexNet trio, Larry). The Curtis and Jensen holds are shorter so their labels clear the camera moves.

Results:
- Overlap audit of every label window (every 6th frame): 0 issues.
- 11 label ranges were re-rendered.
- Critic: **all automated checks PASS** (0 hard cuts, 0 short transitions, calm 2.37 s, judder 0.07, palette dE 6.98).

## Elon Musk documentary (15:38, 60 fps)
Built from the client voiceover (936 s) and the 197-sentence script: 73 shots in 11 chapters, all transitions narration-timed (whip, push, bloom, iris). The client's Jensen rule holds: the only on-screen text is names. Companies, numbers and dates are drawn (coin towers, launch boards, calendars, a crown), never written. No real logos: the social network, the rival carmaker and every company are generic.

Overlap audit (every 15th frame):
- the first pass found only currency letters: "$" on stacked bills and "¢" on coins overlapping each other or cut by the frame edge. Films with a names-only rule now wrap themselves in `MoneyGlyphs.Provider value={false}` (`src/components/props/biz.tsx`), which draws a seal in place of the letter;
- a magazine the young Elon holds covered his face: lowered and moved out;
- second pass: 0 issues.

Critic generations:
1. 4 hard cuts, 14 short transitions, 6.68 s of calm, negative space 0.477.
   - The cuts were the storm flashes in `storms`: on/off sky flashes. Now one smooth `pulse` (10-frame rise, exponential fade).
   - Short transitions: a dial and three pedestals that sprang in under 10 frames (now 30 to 40-frame eases), a rocket that changed opacity in one step, a camera climb in Kwajalein (now 150 frames), a red alarm tint pulsing over a whole factory wall, and a crew rocket that vanished at the station (now fades as the capsule glides in).
   - Calm: the Mars Oasis screen hold got three narration-timed pushes.
   - Negative space: dark stage rooms got wainscot and ceiling lamps, and this film's vignette starts at 40% instead of 55% (`Finish inner`). Simulated on the 1 fps samples first: 0.47 to 0.43 from the vignette alone.
2. 0 hard cuts, negative space 0.445, palette dE 6.69, judder 0.068: PASS. Two checks failed: 5.97 s of calm (the advertisers' walk in `chaos`) and 12 short transitions.
   - Short transitions: the Pretoria bloom (36 to 60 frames), the whips into `trillion` and `critics` (26 to 40), and the camera climb in Kwajalein (150 to 210 frames). Slower eases on these: the SpaceX dial, the master-plan pedestals, the Model 3 spotlight, the crew rocket's fade and the payout camera. The storm flash is now 22 percent with a 22-frame rise.
   - Calm: the calm scan listed 11 stretches over 2.2 s. Each got one or two camera beats timed to narration words. Examples: "hardest" and "plan" in `model3`; "Hertz" and "order" in `trillion`; "OpenAI", "nonprofit", "build" and "chatbot" in `fronts`; "moderation" (the camera follows the advertisers out), "estimated" and "debt" in `chaos`; "social" and "roof" in `dataengine`; "stunned" and "engineers" in `catch`; "Tesla", "valued" and "merger" in `trillionaire`; and "never" and "products" in the finale. Stills were checked for faces or props cut by the frame edge, and 6 framings were corrected.
   - Only the 17 changed shots were re-rendered as patches (17,368 frames). The SFX track and mix were rebuilt for the new transition times (-14.5 LUFS, -1.4 dBTP).
3. Calm 4.3 s and 4 short changes. All 4 were light changes that were too fast, not cuts:
   - the payout dawn (now 300 frames instead of 120);
   - the Kwajalein climb into space: the dark overlay followed the camera height, so the whole sky dimmed in about 30 frames. It is now time-based: 200 frames in, 120 frames out;
   - the Crew rocket's sky going to night: now an inOutSine fade, and the camera's return to the ground takes 100 frames.

   The calm scan then showed 7 more stretches just over 2.5 s (the critic reports only the longest). Each got a beat on a narration word: flight home ("tiny", "sticker"), fronts ("rival", "2023"), the buyout ("echoing", "1999"), the trillionaire ("2026", "SpaceX", "Tesla"), critics ("person", "satellites", "global"), Washington ("Government", "billion", "single"). Stills were checked and 3 framings fixed: a passenger and a critic cut by the left edge, and a coin tower crowding a zoom.
4. Calm 2.9 s at the opening of `dataengine`, and 2 short changes:
   - The critics' night wall: grain flipped a large flat area across a hue bin edge (OpenCV hue 120) while the camera moved. A 3% plum mix moves the encoded hue to 115, the middle of its bin.
   - The Crew sky darkening, which was still a little fast: now 200 frames, at most 85% night.
   - Two narration-timed beats were added at the dataengine opening ("treat", "ad").

   Before each master, the new patches were checked with the critic's own span logic.
5. **All automated checks PASS**: 0 hard cuts, 0 short transitions, calm 2.48 s, negative space 0.449, palette dE 6.70, judder 0.07, static run 0.08 s.

## Sam Altman film (`out/altman.mp4`, 15:39, 56,379 frames)

Built from the client voiceover (937.8 s) and the 189-sentence script: 73 shots in 15 chapters, every transition narration-timed. Names-only text rule kept; no real logos.

Before the master: every chapter passed the creative director's still review (gate 3). The full overlap audit found one tag ("Jerry") carried off-screen by a whip, now ended before the whip. A pass for black windows found seven daytime rooms with no sky behind the glass; each got a sky (night sky for the dorm). Mix: -14.5 LUFS, -1.2 dBTP (compressor, then gain and limiter, because the voice is peaky).

Director generations:
1. 10 major, 3 minor. Four short changes: the scramble runners wrapped round with a modulo (now pace back and forth) under a fast red alarm (slowed); payday's "It was not." dim (now 130 frames, inOutSine); the restructure whip to the pie (now 50 frames). Nine calm stretches got camera beats on narration words. Visual pass: the White House line-up tags were white on white (portico toned to grey-blue) and the Trump hook crossed its word (tag flipped).
2. 1 major, 3 minor. Three of them were shots whose patch was never rendered: the patch list had no trailing newline, so `while read` dropped the last range. Rendered, plus a Worldcoin beat.
3. 2 major: 2.75 s calm on the Sequoia line (beat added) and a one-frame flicker on the dark Sky stage wall (wall lifted 10% toward slate).
4. **APPROVED**: all automated checks PASS (0 hard cuts, 0 short changes, calm 2.17 s, negative space 0.423, palette dE 6.68, judder 0.074), visual scorecard all >= 8.

### Revision 2 (client notes: tags must stay locked through camera moves; worlds were too vague)

- Tags: `Tag` now follows the world point by default, so the name and hook arrow move and scale with the set during pushes and whips.
- Detail: new dressing kit `src/films/altman/dress.tsx` (interior auto-layout by theme, street furniture, pavement, far city with parallax, countryside, birds, planes, ground detail). All 73 shots were redressed and reviewed chapter by chapter with before and after sheets.
- Full overlap audit (every 30th frame) clean after shortening the Jan Leike tag, which a push carried off-frame.

5. Not approved: 0 blockers, 2 major, 1 minor, all calm stretches (carriers 4.07 s, restructure 3.98 s, factory 2.40 s). A camera beat was added on a narration word in each ("persuading", "restructured", "biggest") and the three shots were patched.
6. **APPROVED**: all automated checks PASS (0 blockers, 0 major, 0 minor), visual scorecard all >= 8 (background detail 9, staging 9, labels 9).


## Putin film (`out/putin_delivery.mp4`, 13:49, 49,723 frames)

Built from the client voiceover (826.9 s) and the script with its claim ledger: 294 beats in 14 chapters on the pill rig, about 80% planned hard cuts, lowercase callouts and diegetic years, no subtitles. Underscore and sound design are synthesized in code (`scripts/putin_sound.py`), ducked under the voice.

Director generations:
1. 86 blockers: one-frame flashes (lamp flicker, furnace, press cameras, the "named" beat, the stage lights) and seven calm stretches. Flashes became smooth pulses (`pulse()` in sets.tsx); calm stretches got camera beats; negative space was 0.459.
2. 0 blockers, 3 major, 3 minor: two light changes still 8 frames (now 30 to 70), the "august 1999" overlap, three near-limit calms, edge density 0.0097. Fixed with a film-wide additive key light, desk seams and creases, and new beats. The overlap auditor was also tightened (clip paths, SVG-only occluders, hidden-point checks) with an 8-frame self-test (`AuditSelfTest`).
   - Client note between passes: arms should be curved at the shoulder edge. The limb segment's end caps curved inward and left two spikes at the shoulder; both caps now bulge outward. A first attempt bowed the whole upper arm and was undone.
3. APPROVED (automated): 0 blocker, 0 major, 2 minor (calms of 2.33 s and 2.48 s at s114 and s161.alleged). Overlap audit: 0 frames with issues.
4. **APPROVED**: camera pushes on both shots, patched. All automated checks PASS (planned cuts excluded): calm 2.05 s, negative space 0.439, edge density 0.0103, palette dE 7.05. Visual scorecard all >= 8.
