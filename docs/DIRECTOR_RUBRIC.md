# Creative director's scorecard (visual half)

The creative director (`.claude/skills/soft-diorama-animator/CREATIVE_DIRECTOR.md`) scores every
chapter's stills (gate 3) and every cut (gate 6) with this sheet. The automated half is
`scripts/director.py` (which runs `scripts/critic.py`). Be strict: the bar is "best-looking
animation on the platform", not "acceptable". Every score under 8 comes with a located note
(time, shot, sentence) and a specific fix.

## Procedure (every generation)

1. Render keyframe stills (`node scripts/stills.mjs <Comp> out/gN <frames...>`): one per beat,
   plus 3 per transition (start, middle, end), plus a character sheet if any character changed.
2. Run the director's measurements on the full render: `python3 -I scripts/director.py out/<film>.mp4 --trans ... --timing ... --out critique/<film>_gN`.
3. Open every still and score each category below 1 to 10. Write the scores and **specific,
   actionable** notes ("Lena's clasped hands sit at the neck: lower to belly, sh -5 el -80"), never
   vague ones ("make it better").
4. Fix everything scored < 8, re-render only the affected stills, re-score. Repeat.
5. Ship only when: every automated check PASSes, every category >= 8, average >= 8.5.
6. Log the generation in `critique/LOG.md` (scores, the 3 biggest fixes, what to try next).

## Categories and checklists

### A. Character design (weight 2)
- [ ] Silhouette reads in solid black; each character has one signature shape (glasses, braids, hood, beard).
- [ ] Proportions: adult ~3 heads, child ~2.4 heads; head widest at the cheeks; stubby tube limbs.
- [ ] Eyes: two big whites, small iris with ring + pupil + one specular dot, pupils slightly converged.
      **Eyes never overlap or touch on any character** (clear skin gap, also on 3/4 turns, behind
      glasses and in every expression). Overlapping eyes = Blocker.
- [ ] Lids crop the eye with a straight/curved edge in skin tone, with a crease line; the lid angle sells the emotion.
- [ ] Brows thick, tapered, ink-dark (or hair-coloured); clearly separated from the eye.
- [ ] No outlines on silhouettes; interior lines only, in a darker local tone.
- [ ] Soft volume gradient on head, torso, garments; key light direction consistent with the set.
- [ ] Costume: 2 to 3 garment colours + 1 accent; buttons/belt/collar detail present.
- [ ] Hands: mittens with thumb, readable gesture; never swallowed by the body.
- [ ] Cast reads as a family: same construction rules, varied skin, hair, build, palette.

### B. Acting & personality (weight 2)
- [ ] Every character is alive on every frame (sway, breath, blinks, micro-saccades).
- [ ] Expressions change pose-to-pose with overshoot; they match the line/beat.
- [ ] Gestures have anticipation, action, settle; no robotic linear moves; arcs, not straight lines.
- [ ] Eyelines: characters look at the subject/each other; listeners react 8 to 12 frames late.
- [ ] Timing per personality: kids bouncy, elders heavy, villains deliberate.
- [ ] Mouth flaps follow speech rhythm with closures; no constant open-close metronome.

### C. Scene design & staging (weight 1.5)
- [ ] Diorama staging: floor visible, horizon/back wall at 35 to 45%, characters on the floor line.
- [ ] At least 5 depth planes incl. a foreground element crossing the frame edge.
- [ ] Rule of thirds / clear focal point; the face sits in the calmest area of the frame.
- [ ] Busy edges, calm centre; no tangents (objects kissing edges or heads).
- [ ] Shot progression wide, medium, close, wide makes spatial sense; screen direction preserved.

### D. Background design & detailing (weight 1.5)
- [ ] Set tells the story (clocks for a clockmaker); props are specific, not generic filler.
- [ ] Detail density: recurring set dressing (shelves of book spines, tools, lamps, bunting, barrels).
- [ ] Bevel highlights on props; contact shadows under everything grounded.
- [ ] Atmospheric perspective: each layer back is lighter/bluer/lower contrast.
- [ ] Secondary motion in sets: pendulums, flames, smoke, clouds, bunting, motes, stars.
- [ ] No repeated stamps that read as copy-paste (vary size, colour, rotation, spacing).

### E. Colour & light (weight 1.5)
- [ ] Muted earthy base + exactly one saturated accent family per shot.
- [ ] Clear warm key vs cool shadow; glows/shafts motivated by a visible source.
- [ ] Faces are the brightest warm area near the focal point.
- [ ] No pure black / pure white; ink is warm dark brown.
- [ ] Grain + vignette present and subtle.

### F. Motion & camera (weight 1.5)
- [ ] 60 fps, all properties continuous (no stepping, no duplicate frames).
- [ ] Camera never locked: slow push/drift + float; moves eased (inOutSine/Cubic), 1.5 to 4 s.
- [ ] Parallax on every move; motion blur on fast moves (whip pans) only.
- [ ] Depth of field on MCU/CU only; focal plane crisp.

### G. Transitions & edit (weight 2)
- [ ] Zero hard cuts. Every change is a match cut, zoom-match, whip, push-through, bloom or iris.
- [ ] Match cuts truly match: same screen position, same size, same motion direction at the seam.
- [ ] No ghosted double exposures: a dissolve is only allowed when the two images are aligned.
- [ ] Transition length 14 to 44 frames; energy of the transition matches the beat.
- [ ] Pacing: a meaningful visual change at least every 2 to 2.5 s.

### I. Story & clarity (weight 2)
- [ ] Every sentence has a picture that explains it (muted, the stills still tell the story).
- [ ] Beats land on their words (a reveal more than 0.3 s late reads as a mistake).
- [ ] Facts on screen match the narration: counts, order of events, who is in the room.
- [ ] Motifs set up early pay off later (the hook's image returns in the ending).
- [ ] Names only as on-screen text unless the client says otherwise; numbers and dates are drawn.

### H. Typography & graphics (weight 0.5)
- [ ] Lowercase rounded heavy sans, cream with soft shadow; arrow draws on and points at the head.
- [ ] Label never covers a face; pops with overshoot, exits softly.

## Severity language for notes
- **Blocker**: breaks the style or the illusion (hard cut, outline, frozen frame, off-model face, wrong palette).
- **Major**: clearly below reference quality (empty set, flat lighting, robotic gesture, ghosted dissolve).
- **Minor**: polish (tangent, label offset, prop variety).

## Score sheet template

```
Generation N: <film> <date>
A Character design   x/10  notes
B Acting             x/10  notes
C Scene design       x/10  notes
D Background detail  x/10  notes
E Colour & light     x/10  notes
F Motion & camera    x/10  notes
G Transitions        x/10  notes
H Typography         x/10  notes
I Story & clarity    x/10  notes
Weighted average: x.x   Automated: PASS/FAIL (list)
Top 3 fixes for N+1:
1. ...
```
