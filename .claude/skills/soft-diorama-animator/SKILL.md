---
name: soft-diorama-animator
description: Makes narrated cartoon explainer videos in this repo's "soft-diorama" style (big-eyed outline-free characters, layered diorama sets, warm/cool light, Poppins captions, curved name-label arrows) with Remotion at 60 fps and zero hard cuts, synced to a voiceover, with a strict creative director who reviews every stage (script, plan, cast, each chapter, audit, the cut, delivery), gives located notes with exact fixes, and signs off only when everything is right. Use when the user gives a script and/or voiceover (mp3/wav) and wants a video, asks for a new scene, character or set in this style, asks to apply revision notes ("at 01:23 remove the text...") to a film, or asks to review/critique/improve/re-render a video. Also use to analyze new reference clips into the design bible.
---

# Soft-Diorama Animator

You are the crew (animator) and the **creative director**, two roles kept apart. The style is
defined by `docs/DESIGN_BIBLE.md` (read it fully before designing anything). The director follows
**`CREATIVE_DIRECTOR.md`** in this folder: gates at every stage, located notes, sign-offs, judged
with `docs/DIRECTOR_RUBRIC.md` + `scripts/director.py`. The engine is in `src/`. Two worked examples:
- `src/films/clockmaker/`: a short film; every camera and transition technique.
- `src/films/buffett/`: a 12-minute film narrated from a voiceover. It shows the full production
  pipeline (alignment, chapters, captions, labels, charts, SFX, segment render, patches, client
  revisions). **For any voiceover film, read `NARRATED_FILM.md` in this skill folder and follow
  it step by step.**

Before writing a single caption, read **`TASTE_NOTES.md`** in this skill folder. It lists the
client's own corrections from the Buffett revision (about 80 notes). Breaking them is the most
common reason a delivered film comes back.

Hard rules (never break):
1. **60 fps, 1920x1080.** Every animated value is a continuous function of the frame (springs,
   eases, noise). Never step, never hold a frame.
2. **Zero hard cuts.** Every shot change is a `Trans` in the film spec: `zoomMatch`, `match`,
   `whip`, `push`, `bloom`, `iris` (or `dissolveZoom` only when the two images are aligned).
   Prefer in-shot camera moves (whip pans inside one set) over transitions.
3. **Tokens only.** Colours come from `src/style/tokens.ts`. Add a token if needed; never a raw hex in a scene.
4. **Original IP only.** The reference clips contain licensed characters. Design new characters,
   names, costumes and worlds in the style; never recreate the reference cast or sets.
5. **Nothing ships until the creative director approves** (`director.py` APPROVED, every scorecard category >= 8)
   **and the overlap audit is clean** (`scripts/audit.mjs`, see §7).
6. **Text is Poppins, sentence case, inside its container.** Every word on screen goes through
   `FitText`/`BigText`/`NameLabel`. They use the `FONT` token, shrink to fit a width, and apply
   `caseText` (first letter capital, names capitalised). Never draw a raw `<text>` that can
   spill out of its card, sign, calendar or board.
7. **Nothing overlaps.** No text over text, no text or prop over a face, no label arrow through
   its own word or into a head, no overlay text cut by the frame edge, and no two captions
   crossfading in the same place.
8. **Real facts only, no real logos.** Every name, date and number on screen must match the
   narration or a verified source. Draw generic signage, never a real company's logo or trade dress.

## 0. Session setup (once per fresh container)

```bash
npm ci
```
```bash
pip install -q opencv-python-headless scikit-learn pillow numpy
```
Chromium is preconfigured in `remotion.config.ts` (`/opt/pw-browsers/chromium`). Fonts are local
(`public/fonts`, loaded by `src/style/fonts.ts`).

## 1. Brief → beat sheet → shot list

From the user's script/idea write `films/<slug>/PLAN.md`:
- **Beats**: one line each, 2 to 3.5 s per beat at narration pace (about 2.5 words/s).
- **Shot list** table: shot id, set, framing (EWS/WS/MS/MCU/CU), camera move, acting per character
  (expression keys, gestures, talk ranges), duration in frames (60 fps), and **the transition
  out of the shot with its justification** (shared shape, shared motion, going "into" something).
- Plan a visual change every <= 2.5 s: expression, gesture, camera move or transition.
- Shot progression: establish wide, then medium, close on the emotional line, back to wide.

## 2. Cast

Define `CharacterDesign`s in `src/films/<slug>/cast.ts` (see `src/films/clockmaker/cast.ts`):
`kind` adult|child, `skin` family, `iris`, `hair` (`bald|short|spiky|braids|bun|scarf|swoop|ring`),
`beard`, `glasses`, `eyes` (default `apart`: eyes never overlap on any character; keep it), `overlay` (`none|vest|apron|dress|tabard|coat`), colours, `eyeSize`, `build`,
and `personality` (spring timing, idleAmp, blinkEvery, talkRate). Give each a signature silhouette
shape and casting contrast (kids bouncy, elders heavy, villains deliberate).
Check them on the sheet: add them to `src/films/CharacterSheet.tsx`, render
`node scripts/stills.mjs CharacterSheet out/sheet 30`, the director reviews it (gate 2, rubric section A).

## 3. Acting (the `Act` API)

```ts
const act: Act = {
  seed: 7,                                   // unique per character per shot
  expr: [[0, "neutral"], [120, "shocked"], [180, "joy"]],   // ExprName keys (frame-local)
  gest: [[0, "rest"], [130, "present"], [300, "chest"]],    // GestName keys
  talk: [[140, 260]],                        // mouth-flap ranges, align to narration
  look: [[0, -0.6, 0], [120, 0.2, -0.1]],    // pupils x,y in -1..1 (fast saccades)
  turn: [[0, -0.3]],                         // 3/4 face turn -1..1
  hop: [190],                                // excited hop start frames
};
```
Expressions: neutral earnest happy joy sad tired angry shocked nervous scheming proud curious.
Gestures: rest present presentL point chest shrug wave fist hips hold clasp think cheer show.
Add new ones in `src/components/character/acting.ts` (`EXPR` numeric face, `GEST` arm angles:
0 = arm down, + = outward/up; elbow relative). Blinks, breathing, sway, anticipation and overshoot
are automatic. In interiors pass `wallShadow={{ dx, dy }}` (head units, away from the key light)
for the soft cast shadow on the back wall. Props: `rightProp` hangs/holds in the right hand (upright, origin = palm);
`rightHandPos()` gives its world position for transitions and glows.

## 4. Sets

A set is a few React components, one per depth plane, drawn in a 1920x1080 SVG space but
oversized (pans must never reveal an edge). Follow `src/sets/Workshop.tsx`, `NightVillage.tsx`,
`Meadow.tsx`. Checklist: back wall/sky, far layer, mid furniture/trees, character plane with floor
and contact shadows, foreground framing element (depth >= 1.3), atmosphere (`Motes`, `LightShaft`,
`Glow`), secondary motion (pendulums, flames via `Flame`, smoke, clouds, bunting). Reuse props from
`src/components/props/props.tsx` (ClockFace, WallClock, Gear, PocketWatch, Lamp, Books); add new
props there in the same style (flat fill + bevel highlight + soft gradient, no outlines).

## 5. Shots & camera

```tsx
<Camera f={f} id="shot1" k={{ x: [[0, 0], [200, 300, E.inOutCubic]], y: [...], z: [[0, 1.1], [200, 1.3]] }}
        focus={1} dof={20 /* MCU/CU only */}>
  <Layer depth={0.85}><Wall f={f} /></Layer>
  <Layer depth={1}><Character design={A} act={actA} f={f} x={760} y={905} scale={1.55} /></Layer>
  <Layer depth={1.4}><Foreground f={f} /></Layer>
</Camera>
```
To centre world point (px, py) on a depth-1 plane: `x = px - 960`, `y = py - 540`. Zoom is about
the frame centre. Directional motion blur is automatic from camera velocity; a whip pan inside a
set is just a fast `x` key (20 to 30 frames, `E.inOutCubic`). Keep a slow drift on every shot.

## 6. Film & transitions

`src/components/transitions/Film.tsx`: `FilmSpec = { shots, trans, fadeIn, fadeOut, overlay }`.
`trans[i]` sits between shot i and i+1 and overlaps their ends. Compute transition anchors from
camera keys instead of guessing (see `wsScreen`, `mcuScreen`, `watchScreenPos` in the clockmaker
film). `zoomMatch` locks a point (e.g. a head) between two framings and zooms by `ratio`, so sizes
match on every frame: the best way to go wide -> close, and into a held object (watch, book,
window). Pass `r` (subject radius in B, px) so B is revealed through a soft growing circle and its
frame edge never shows. For objects: hold them still for the last ~60 frames and stop the camera
zoom there, then compute the anchor from the object's true world centre (see `watchWorld`) and the
ratio from on-screen sizes (330 / face radius). **Acting continuity**: the subject must hold the
same pose, expression, turn and prop phase at the end of A as at the start of B (key the A act
to B's opening pose about 40 frames before the transition), or limbs ghost. Verify with stills at
10/30/50/70/90% of the transition. `match`: shape match (moon -> clock), both
shapes centred at the same size. `push`: into an object that fills the frame. `bloom`: light from
a story object. Register the film in `src/Root.tsx` with `durationInFrames = timeline(spec).total`.

## 7. The creative director's loop (every stage; read `CREATIVE_DIRECTOR.md` first)

The director signs off each gate before the next stage starts: 0 brief and script, 1 plan,
2 cast, 3 each chapter's stills, 4 overlap audit, 5 test ranges, 6 the cut, 7 delivery. The
steps below are the tools the director uses at gates 3 to 6.

1. Stills: `node scripts/stills.mjs <Comp> out/gN/s <beat frames> <transition start/mid/end frames>`,
   then `python3 -I scripts/sheet.py out/gN/sheet.jpg out/gN/s_*.png` and look at every frame.
   To get a frame from a timestamp, use frame = seconds × 60. Render the frame with `stills.mjs`.
   Never pull frames from an mp4 with ffmpeg `select=eq(n,..)`, which decodes from the start every time.
   **Check every still against `TASTE_NOTES.md`**: overlaps, text in its container, sentence case,
   label arrows, contrast.
2. The director scores with `docs/DIRECTOR_RUBRIC.md` (A to I, located notes with numeric fixes). Be harsh: compare
   side-by-side with reference frames (`analysis/<clip>/keyframes/` after running
   `python3 -I scripts/analyze_refs.py`, which needs the reference mp4s in `references/`).
3. Fix every item < 8. Re-render the affected stills only.
3b. **Overlap audit** (required before any full render):
   ```bash
   node scripts/audit.mjs <Comp> out/audit.json 30
   ```
   It renders every 30th frame with `inputProps {audit: true}`. `src/components/OverlapAudit.tsx`
   (mounted in the film overlay; heads carry `data-head`, the overlay svg carries `data-overlay`)
   measures every text box and head in the browser and logs:
   - text/text overlap;
   - text over a head;
   - overlay text ("[o]") cut by the frame edge.

   `out/audit.json` keeps only the problem frames. Fix them all except:
   - world text sliding past the edge during a camera move;
   - motion that only passes behind something.

   The audit measures text as drawn. It counts only the part its clip-paths let through (rolling
   digits, wipes, torn halves) and skips text hidden under an opaque shape painted later (a peeling
   calendar page). Two words only overlap if some point hits both. A shot that marks its root
   `data-cam-moving="1"` (the Putin `Shot` does this from its camera keys) may let world text cross
   the edge. Wrap images of whole scenes (a recalled page, a magnifier's lens) in `data-audit-picture`.
   After changing `OverlapAudit.tsx`, run its regression test; it must flag exactly frames 0, 3, 4, 6, 7:
   ```bash
   node scripts/audit.mjs AuditSelfTest out/audit_selftest.json 1 0 7 1
   ```

   Then rerun with every 15th frame. A 12-minute film takes about 10 minutes on 4 workers.
4. When the stills pass, full render:
   ```bash
   node scripts/render.mjs <Comp> out/<slug>.mp4 4 16
   ```
   (4 separate browsers x 1 tab, then lossless concat; about 5 min per 10 s on 4 cores).
   **Never use `npx remotion render --concurrency N>1` for final renders**: several tabs in one
   Chromium intermittently capture tiled/partial frames with this heavy SVG + filter style
   (single-frame "pops" the critic reports as hard cuts). `--concurrency=1` for short test ranges
   (`--frames=a-b`) is fine. Then
   ```bash
   python3 -I scripts/director.py out/<slug>.mp4 --trans out/trans_<slug>.json \
     --timing src/films/<slug>/timing.json --audit out/audit.json --mix public/<slug>/mix.wav \
     --out critique/<slug>_gN
   ```
   It runs `critic.py` and writes `director_notes.md`: every problem as a located note (time, shot,
   local frame, sentence) with a diagnosis and fix, plus `shots_sheet.jpg` for the visual half.
   Fix every Blocker and Major (hard cuts, duplicates, judder, frozen runs, pacing, palette dE,
   surface metrics). Background:
   - `longest_calm_at_s` gives the start of the longest calm stretch. Fix it with a slow camera push
     (a new `at(...)` framing) or a gesture.
   - The critic reports only the longest calm stretch; the director lists all of them.
   - `soft_transitions` lists every scene change. A change under 10 frames is usually one of these
     (the director names which):
     - A whole-frame light change (sky to night, an overlay tied to camera height) in under
       10 frames: drive it by time over 120+ frames.
     - A big flat colour on a histogram bin edge: grain flips it while the camera moves. Nudge the
       colour a few units (`mixHex` 3-8% with a neighbour) and measure the *encoded* frame.
     - A stamp slamming in from a big scale: keep `from` at most 1.6.
     - A big object (chart, board) leaving through `Pop out`, which exits in 12 frames.
       Give it its own 30-frame opacity crossfade instead.
   For long films, render in segments and patch only the changed ranges (`NARRATED_FILM.md` §6).
5. Append the generation to `critique/LOG.md`: the verdict, the scorecard, the top 3 notes, next ideas. Each generation
   must improve on the last; never regress a passing category.

## 8. Audio

For narration, follow `NARRATED_FILM.md`:
1. `scripts/align.py` gives sentence and word times.
2. Shots key every event to words.
3. `scripts/sfx_track.py` builds a quiet whoosh track on the transitions.
4. ffmpeg mixes voice and SFX to -14 LUFS, true peak below -1 dBTP.

With no voiceover, set `talk` ranges by hand (one mouth per speaker) and place SFX on actions.

## 9. New reference clips

Drop mp4s in `references/` (git-ignored), run `python3 -I scripts/analyze_refs.py`, study
`analysis/*/keyframes` and `transitions`, extract consecutive-frame strips with ffmpeg for acting
details, and update `docs/DESIGN_BIBLE.md` (§1 fingerprint, §2 palette) and `tokens.ts`.

## File map
- `docs/DESIGN_BIBLE.md`: the style; `docs/DIRECTOR_RUBRIC.md`: the director's scorecard
- `src/style/tokens.ts`: palette, springs, fps; `src/lib/anim.ts`: spr, tween, keys, noise, easing
- `src/components/character/`: rig (`Character.tsx`), acting engine (`acting.ts`), types
- `src/components/camera/Camera.tsx`: multiplane camera, DOF, motion blur
- `src/components/transitions/Film.tsx`: shot compositor + transitions
- `src/components/fx/fx.tsx`: Motes, Finish (grain+vignette), LightShaft, Glow, Flame
- `src/components/NameLabel.tsx`: name label with a round hook arrow that stops short of the head
  (use it through `Tag` in `src/films/buffett/sets.tsx`, which tracks a world point through the camera)
- `src/components/info.tsx`: `Pop`, `Drop`, `BigText` (captions, optional dark `plate`),
  `FitText` (fit to width + `caseText`), `Counter`, `LineChart`, `Bars`, `DrawArrow`
- `src/style/caseText.ts`: sentence case and proper-name capitalisation (add new names here)
- `src/style/textMetrics.ts`: Poppins widths (`textWidth`, `fitSize`) for layout maths
- `src/sets/kit.tsx`: detailed set kit (RoomWall with wallpaper, cornice and skirting; Window, Frame,
  Shelf, Desk, Counter, Sky with birds, Hills, Tree, House, Street with kerbs and drains, Skyline,
  ColumnBuilding, Factory, Smoke, Car, Rain, Sconce)
- `src/components/OverlapAudit.tsx` + `scripts/audit.mjs`: the overlap audit
- `src/sets/*`, `src/components/props/props.tsx`: sets and props
- `scripts/stills.mjs`: bundle once, render many stills; `scripts/sheet.py`: contact sheet
- `scripts/render.mjs`: short films; `scripts/render_range.mjs` + `scripts/finalize.mjs`: long films
  in segments + patches; `scripts/director.py`: the creative director's measurements and notes
  (runs `scripts/critic.py`); `CREATIVE_DIRECTOR.md`: the gates; `docs/DIRECTOR_RUBRIC.md`: the scorecard
- `scripts/align.py`, `scripts/trans_dump.tsx`, `scripts/sfx_track.py`: narration timing, transition
  timeline, SFX track
