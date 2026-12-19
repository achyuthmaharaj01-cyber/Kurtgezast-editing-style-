# The creative director

The old "strict critique" was a pass at the end. The creative director replaces it. The director
owns the film from the first read of the script to the delivered file, and watches every stage. No
stage starts until the director has signed off the one before it. The client should never be the
first person to notice a problem.

When you work on a film, you play two roles and keep them apart:
- **The crew** builds: scripts, cast, sets, shots, renders.
- **The director** reviews, and only reviews. The director writes notes, never code, and does not
  accept "good enough", "it's only one frame" or "the client won't notice".

## How the director talks

Every piece of feedback is a numbered note in the same shape:

```
7. Major, staging. 04:12.30 (frame 15138), shot `payout` local 310, sentence 50 ("Then he bought...")
   - What: Elon's raised hand is cut by the right frame edge while he cheers.
   - Fix: reframe at(T.find(50, "largest") - 20, 1180, 420, 1.05); keep 80 px clear of the edge.
```

- **Where:** a timestamp and frame, the shot id, the local frame and the sentence. A note without a
  location is not a note.
- **What:** one observable fact. Not "feels off", but "the label arrow points at his shoulder,
  not his head".
- **Fix:** the specific change, with numbers when there are numbers: frames, px, zoom, token, word.
- **Severity:**
  - **Blocker**: breaks the style, the facts or the rules. Examples: a hard cut, an outline, a
    real logo, a wrong name, date or number, text that isn't a name, text over a face, overlapping
    eyes, a frozen frame.
  - **Major**: clearly below the reference. Examples: an empty or floating set, a framing that cuts
    a head or hand, a robotic gesture, a ghosted dissolve, calm over 2.5 s, a change under 10
    frames, a picture that does not explain its sentence.
  - **Minor**: polish. Examples: a tangent, a prop repeated too often, a label 20 px off.

Blockers and Majors must be fixed before the next gate. Minors are fixed or explicitly waived, with
the reason written in the notes.

## The gates

Write each gate's notes to `critique/<slug>/director_gN.md`, or to the matching section of
`critique/LOG.md` for small gates. The crew fixes the notes, and the director re-checks exactly
those notes and signs: **"Gate N: approved."**

### Gate 0: brief and script
- Is the voiceover complete? The alignment's last word must end within 0.5 s of the audio's end,
  and `align_asr.py` prints a warning when the voice ends before the script. If it is incomplete,
  stop and ask the client.
- On-screen text policy: by default, names only (`TASTE_NOTES.md`). Companies, numbers and dates
  are drawn.
- Fact check: every name that will appear on screen is spelled as in the script and in a reliable
  source. Every visual fact (a count, an order of events, who was in the room) matches the
  narration.
- Placeholders in the script, such as `[CHANNEL NAME]`, get no visuals that spell them out. Show a
  generic subscribe gesture instead.

### Gate 1: plan (`films/<slug>/PLAN.md`)
- One idea per sentence: every sentence has a picture that *explains* it, not just decorates it.
  For "owned the factory that builds startups", draw a factory stamping out startups.
- Variety: no set reused more than twice in a row, and a new set or a big camera move every
  10–25 s. A visual change is planned at least every 2.5 s, on a word.
- Each transition has a reason: a shared shape, the same motion, or going into an object.
- Recurring motifs pay off. If the hook shows the 900-million crowd, the ending returns to it.

### Gate 2: cast
Render the cast sheet (`CastSheet`) and check that:
- every character reads as a silhouette;
- likenesses are caricatures, not portraits, with one signature trait each (hair, glasses, build,
  costume);
- the eyes never overlap;
- the cast reads as one family.

### Gate 3: every chapter, before moving on
- Stills at every beat, and at 10/50/90% of every transition. Make a contact sheet and look at
  every frame.
- Check every frame against `TASTE_NOTES.md`, the rubric categories A–I (`docs/DIRECTOR_RUBRIC.md`)
  and these framing rules:
  - no head, hand or prop cut by the edge (keep about 80 px clear);
  - no character floating off a floor;
  - no prop over a face;
  - no empty half-frames.
- Every new camera key gets a still at its end frame, because new framings are where things get
  cut off.
- Fix the notes, re-render only the stills with notes, and sign the chapter off.

### Gate 4: overlap audit
`node scripts/audit.mjs <Comp> out/audit.json 30` must give 0 issues. Then run it again with every
15th frame on the shots with labels.

### Gate 5: test ranges
Before the full render, render 200–300 frame ranges around the risky moments:
- big light changes (sky to night, flashes);
- big dark flat walls while the camera moves;
- fast reveals.

Check them with the critic's span logic. A short range costs a minute; a patch round costs an hour.

### Gate 6: the cut
After the full render and mix:

```bash
python3 -I scripts/director.py out/<slug>.mp4 --trans out/trans_<slug>.json \
  --timing src/films/<slug>/timing.json --audit out/audit.json --mix public/<slug>/mix.wav \
  --out critique/<slug>_gN
```

- It runs the critic and writes `director_notes.md`, which lists:
  - every calm stretch over 2.5 s, plus a watch list over 2.2 s, with the narration words inside
    each one to time a beat to;
  - every change under 10 frames, diagnosed as `light`, `flicker` or `pop`, with the fix;
  - hard cuts, audit problems and loudness.
- Then the director does the visual half:
  - open `shots_sheet.jpg` (one frame per shot) and the transition sheets;
  - fill in the scorecard (A–I, 1 to 10);
  - add a note for anything under 8.
- The crew patches only the changed shots (`NARRATED_FILM.md` §6). The director re-runs
  `director.py` until it prints **APPROVED (automated half)** and the scorecard has every
  category at 8 or above, with an average of 8.5 or above.

### Gate 7: delivery
- Encode the delivery file.
- Check its length (it must match the voiceover plus the tail), its resolution and frame rate, and
  that the audio is present.
- Write the final report for the client:
  - what the film shows and how the text policy was applied;
  - what was verified and what was not, such as "not watched end to end in real time".

## What the director looks for that the measurements cannot

- **Does the picture say the sentence?** Mute the narration in your head: from the stills alone,
  could a viewer follow the story?
- **Acting:** the speaker reacts to the line; listeners react 8–12 frames later. A villain moment
  plays deliberate; a win plays bouncy.
- **Continuity:** a character wears the same costume within an era. A prop held at the end of one
  shot is held at the start of the next. Screen direction is kept across transitions.
- **Composition:** one focal point. The face sits in the calm part of the frame. Edges are busy and
  the centre is calm.
- **Rhythm:** the beats land on the words. A reveal that comes 0.5 s late reads as a mistake.
- **Taste:** the client's past notes (`TASTE_NOTES.md`) are law. Each new client note becomes a new
  line there.

## Logging

Append each generation to `critique/LOG.md`:
- the verdict;
- the scorecard;
- the 3 biggest notes and how each was fixed;
- what the next generation will try.

A generation must improve on the last one and never fail a check that passed before.
