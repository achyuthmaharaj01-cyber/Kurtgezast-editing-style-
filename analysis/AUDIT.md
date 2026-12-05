# Phase 2: frame-by-frame art and motion audit

Source: the four reference clips (`1205_11`, `1205_12`, `1205_14`, `1205_15`), 298 s, 140
shots. Every claim below is either **measured** (number + method + evidence path) or
**observed** (seen in the frames listed). Where a reading turned out wrong on a closer look,
the correction is recorded. Frame counts are given at **60 fps** unless marked "src"
(source frames: 24 fps for 1205_11, 30 fps with pulldown for the others; content is always 24 fps).

Evidence paths are relative to `analysis/`. "hero" = `<clip>/hero/hero_NN_*.png`,
"burst" = `<clip>/bursts/<dir>/sheet.jpg` (+ `crop_sheet.jpg`, `onion.jpg`, `spacing.png`).

> This style is **not Kurzgesagt** despite the repo name. It is a soft-shaded, cut-paper-like
> 2.5D cartoon: big heads, fused googly eyes, no outlines, warm desaturated rooms. Everything
> below describes the craft so we can reproduce it with original characters only.

---

## 1. Art style and detailing

**Construction**
- Everything is built from flat filled shapes with **no outlines** (measured black-on-edge ratio
  0.006–0.035, `summary.json`). Edges are defined purely by value/hue contrast between fills.
- Two surface languages coexist:
  - **Characters and soft props:** rounded silhouettes (egg heads, tube limbs, A-line coats)
    with **soft gradient shading**: a broad form-shadow on the side away from the key light, low
    contrast, wide falloff. Looks like a 2.5D render more than cel shading (heroes 1205_11/13,
    1205_12/04, 1205_15/11).
  - **Environment and hard props:** **faceted low-poly planes**: each facet one flat value,
    light facets vs shadow facets (tent flaps, rocks, mountains, crates, trees as stacked
    triangles with snow caps; `*/hero/crops/*shading_bands.jpg`, 1205_15 heroes 09–11).
- **Interior line detail is tonal, never black:** seams, cloth folds, stitching, hair strands,
  wood grain and finger separations are thin lines 1–2 px @720p in a darker (or lighter) tone of
  the fill they sit on (heroes 1205_11/13 shirt folds, 1205_15/09 hair strands).
- **Detail density:** rooms are packed with small props (shelves, bottles, tools, bunting,
  posters, gears) but the character always wins by value contrast: light shirt or face against
  a mid-value room (1205_15 heroes 15–16 workshop).

**Depth**
- Depth comes from **scale, overlap and atmospheric fade** (far mountains lighter, bluer, lower
  contrast: 1205_14 camp, 1205_15 snow), plus **parallax** when the camera trucks (the
  foreground flames slide faster than the mountains: burst 1205_15/04).
- **No depth-of-field blur** was observed on backgrounds or foregrounds.
- Paper-diorama feel: layers read as stacked cut-outs; characters get a **soft contact shadow**
  (ellipse, darker than floor, soft edge) under the feet (1205_12 heroes 00, 03).

**Light effects (the only places with real blur/glow)**
- **Light shafts:** semi-transparent pale trapezoids from windows, soft edges, roughly 15–30 %
  lift over the wall, a soft elliptical **light pool** where they hit the floor, and **floating
  dust specks** (1–2 px pale dots) drifting inside the beam (1205_12 heroes 00–05).
- **Emissive glow:** halo blur only around light sources: lanterns, windows at night, magic
  (purple hand glow + sparkle particles: 1205_11 hero 08), glowing eyes and mouth (burst
  1205_15/04). Fire itself is **not** blurred: 4 flat jagged tones (deep orange → orange →
  yellow → pale core).
- **Ambient particles:** snowfall (small white dots, slow drift), stars (dots and 4-point
  diamonds), dust in beams, a puff of grey cloud blobs on a vanish (burst 1205_15/05).
- The automatic "glow" crop picked bright flat areas instead of real glows; use the heroes
  above as glow references.

**Texture / grain**
- **No film grain or noise overlay.** At 6× contrast the flattest areas show only video
  codec blocking and gradient banding (`*/hero/crops/*grain_x6contrast.png`; residual std
  ≈ 0.85–1.0). Surfaces are clean flat fills and smooth gradients.

## 2. Colour and mood

**Mood families** (Lab k-means of 136 scene palettes, `color_data.json`):

| mood | background | base fill | shadow band | accent | mean L\* | vignette (corner/centre L) |
|---|---|---|---|---|---|---|
| bright open day | `#C0C4B1` | `#969C8D` | `#82836E` | `#BA9773` | 68 | 0.98 (none) |
| warm daylight / beige rooms | `#AA9472` | `#9A856D` | `#635745` | `#B7795B` | 58 | 0.84 |
| neutral grey exterior | `#737A7C` | `#7C7571` | `#534C47` | `#5B8A54` | 49 | 0.86 |
| warm lamplit interior (wood) | `#6C5240` | `#8E6E56` | `#4B3126` | `#BD6D44` | 43 | 0.70 |
| cold dim interior (cell) | `#44424D` | `#6B6367` | `#3C3235` | `#A8705E` | 38 | 0.73 |
| night / space | `#0D1625` | `#4C4C5D` | `#2B292A` | `#915B61` | 16 | 0.36 (strong) |

**Rules (measured)**
- **Shadow bands are same-hue darkening:** median L\* drop **22–32 %** (IQR ≈ 16–40 %),
  hue shift only **−2° to −5°**, chroma −0.3 to −2 (290+ adjacent pairs per clip,
  `color_data.json → shadow_band_stats`). Shadows are not greyed or blackened.
- **Highlights are never pure white:** `#DBD9D5`–`#E8DEC8` (warm off-white). Eye whites
  `#F7F2ED`.
- **Darkest values are tinted, never black:** maroon `#3B2121`, navy `#202033`, plum
  `#2E1B28`; pupils/hair `#18171E` / `#261C18`.
- **Saturation is kept low** in large areas; saturated colour is reserved for small accents
  (a red vest, a green cloak, potion bottles, fire).
- **Scene light grades everything, characters included.** The same skin measures
  `#EAA879` (L\* 74) under warm lamplight, `#C09375` (L\* 64) in the cold cell and
  `#CB9A78` in snow. Mood is a per-scene grade (multiply/colour tint), not a per-object recolour.
- **Skin ramp** (k-means on face pixels, 4 close-ups): highlight L\* 78–90 (small) → lit base
  L\* 70–74 → soft shadow L\* 60–63 (−15–18 %) → core/occlusion L\* ≈ 48, hue steady 53–61°.
- **Vignette** is mood-dependent: none in open daylight, 0.70–0.86 in rooms, strong (0.36) at night.

**Sampled character colours** (1205_11 hero 13, 5×5 median): skin `#DFA988`, eye white
`#F7F2ED`, pupil `#18171E`, dark hair `#261C18`, red shirt `#983D33`, cream shirt `#EFE2CC`,
rust vest `#B2623B`, charcoal trousers `#45444B`, wood wall `#6A4A34`, plum rug `#59383D`.

## 3. Character design and proportions

Measured with pixel rulers on native 720p heroes (1205_11 heroes 13 and 17).

| | child | adult |
|---|---|---|
| height in heads | **≈ 2.7** (head 158 px / 426 px) | **≈ 3.6–4.5** (head 105–130 px / ~465 px) |
| head width | 140 px (≈ 0.89 × head height) | ≈ 0.85–0.95 × head height |
| legs | ≈ 25–30 % of height, short tubes | same proportion; shoes dark ovals |
| shoulders | ≈ 1.0 × head width | ≈ 1.2 × head width; coats A-line (widest at hem) |

**Head and face**
- Head: rounded egg / rounded rectangle, slightly flat crown, soft jaw. **Ears**: small C or
  semicircle shapes on the sides at or just below eye level.
- **Eyes: one fused white shape** (two overlapping circles) spanning **≈ 85–90 % of head
  width**, centre ≈ **54 %** down the head (crown → chin). Each eye ≈ 0.45 × head width.
- **Iris ≈ 1/3 of eye diameter**, a coloured ring (blue-grey or brown) with a dark pupil and a
  tiny specular dot. Pupils sit low/inward by default; **shrinking pupils to dots** = shock/fear.
- **Brows**: thick dark bean or tapered strokes floating just above the eyes, often touching
  the top of the white. Expression is carried by brow angle plus **skin-coloured lid shapes
  that cut into the eye white**: flat lid = tired/sad, V-wedge = angry, slanted = worried.
- **No nose** in front view. A tiny bump appears only in 3/4 view.
- **Mouth** at ≈ **84 %** down the head. Three families: (a) a single tapered dark curve
  (neutral/smile/frown); (b) a gritted-teeth grimace (white teeth row with vertical
  separators inside a dark shape); (c) an open mouth (dark red interior, tongue, upper teeth).
- Facial hair: flat grey or brown shapes over the lower face; stubble as small dots.
- Hair: chunky silhouettes (spiky, swept, buns) with a few lighter strand lines.

**Body, hands, feet**
- Torso: tapered rectangle or trapezoid; clothing carries the detail (collars, buttons,
  pockets, vests, aprons) in tonal steps.
- Arms: thin tubes with sleeves; a soft bend replaces a visible elbow. They hang to hip level.
- **Hands: four fingers + thumb**, mitten-like with finger separations as tonal lines, roughly
  40 % of head width, palms lighter. Common hand poses: open spread palms (fear, greeting,
  presenting), fist on chest (emotion), hands clasped at the belly (idle, sad, waiting),
  arms crossed (cold).
- Feet: small dark oval shoes; legs mostly straight.

**Silhouette readability:** characters are separated from busy backgrounds by value (light
face/shirt on mid-value room, or dark coat on light snow), never by an outline.

## 4. Personality and acting

- **Pose-to-pose, limited animation.** Characters hold a pose, then change quickly to the next.
  Most acting is upper body: head, eyes, brows, mouth, one or two arms. Legs rarely move.
- **Replacement drawings for faces:** mouth shapes and brow/lid sets **swap in one frame** with
  no in-betweens (burst 1205_15/05: grimace → open mouth at frame 401; fear → worried
  with dot pupils at 426).
- **Eyes lead:** pupils dart in 1–2 drawings before or without a head move (burst 1205_15/06,
  frames 583–600). In head turns the eyes shift first, then the head swaps to 3/4.
- **Never fully still:** during holds, the head and torso drift a few pixels and the pupils
  shift, so a held pose still reads as alive (bursts 1205_15/06, 1205_12/05).
- **Blinks:** eyes are replaced by skin-coloured closed lids with a darker curved lash line
  (burst 1205_12/05, frames 418–422). Closed for a median of **10 frames** (IQR 8–12;
  116 likely blinks, `motion_events.json`), about 4 drawings. Roughly one blink every
  **2.5–3 s** of screen time (across all characters; the detector is approximate).
- **Comedy and emotion beats:** laughs are rhythmic head bobs every ≈ 11 frames with the mouth
  opening and closing in sync (burst 1205_15/04). Fear = palms up beside the head plus a small
  tremble. Grief = hand to chest, brows up in the middle, frown. Exit = **vanish in one frame,
  leaving a grey cloud-puff** that drifts up and fades over ≈ 26 frames (burst 1205_15/05,
  frames 434–447 src).

## 5. Hand, arm and leg kinematics

| motion | measurement | evidence |
|---|---|---|
| gesture beat (any) | median **18 f** (IQR 12–29); attack ≈ **10 f**, settle ≈ **10 f** (IQR 5–14); time-to-peak ratio 0.50 (IQR 0.29–0.67) | `motion_events.json` (4 clips) |
| hand to chest | ≈ **14 f** (7 src) to contact, then hold | burst 1205_15/06 |
| hand to temple + other arm out | ≈ **12 f** (6 src) | burst 1205_15/05 |
| animation cadence | characters **on twos** (hold share 0.32–0.42 inside action); camera on ones | `pacing.json → animation_cadence` |
| walk | screen speed ≈ **250 px/s** @1080p (13 % of width per second); position steps on twos/threes; body bob **±10 px @1080p**, period ≈ **0.5 s** (30 f), short shuffling steps | burst 1205_12/06, tracked headscarf |
| pop-in (object scale-up) | 0 → peak in ≈ **22 f**, overshoot **+8.4 %**, undershoot **−2.5 %**, settled by ≈ **36 f** → damped spring ζ ≈ 0.62, ωₙ ≈ 10.9 rad/s ≈ Remotion `spring({mass:1, stiffness:120, damping:13.5})` | 1205_14 frames 3–19 src, globe width tracked |
| landing recoil | when an object lands on another, the base dips **5 %** of its size in ≈ **6 f** and recovers in ≈ **8 f** | 1205_14 frames 19–25 src |
| drop-in | a secondary object starts dropping ≈ **10 f** after the first reaches full size and lands in ≈ **8 f**, then emits a sideways dust/cloud puff | burst 1205_14/00 |

Observations:
- Arms rotate from the shoulder with an implied elbow bend (two-segment), no visible joint.
  Hands swap between a small set of drawn poses rather than articulating fingers.
- Moves are **fast-in, soft-settle** (ease-out). There is little visible anticipation in this
  limited style; the snap and settle carry the energy. Overshoot appears on pop-ins and
  props, rarely on limbs.
- Legs stay planted in most shots. Walking is a bob plus a slide with small alternating steps;
  big leg poses are rare (one squat/kneel: 1205_15 hero 12).

## 6. Camera choreography

- **84–91 % of shots move.** Moves: push-in 49, pull-out 32, tilt 22, pan 19, locked-off 18
  (of 140 shots, `pacing.json`).
- **Zoom rate** median **2.1 %/s** (p10–p90: 0.6–4.4 %/s); over a ~2 s shot that is ~4 % scale.
- **Pan/tilt speed** median **24 px/s** @1080p (p10–p90: 14–49 px/s): a slow drift, never a whip.
- **Constant velocity within a shot**: the rate in the first and last fifth matches the middle
  (median ratios 0.97 / 1.03, 28 long push/pull shots). Shots are cut **mid-move**, so the
  camera is never seen starting or stopping.
- **Direction flips across cuts:** the most common shot-to-shot pairs are push-in → pull-out (14)
  and pull-out → push-in (11); repeating the same move is less common (10 % of pairs).
- **Composition:** main faces sit in a central band: x 0.30–0.64, y 0.34–0.50 (median 0.47,
  0.40), so the eyes are near the upper third.
- Shot length median **1.9–2.2 s (112–131 f)**; 25–31 shots per minute.
- Parallax appears whenever the camera trucks sideways (foreground layers move faster).

## 7. Transition grammar

| type | count | description |
|---|---|---|
| hard cut, camera moving on both sides (`motion_bridged_cut`) | 67 | the default: single-frame cut, the camera is drifting/pushing before and keeps moving after |
| hard cut, at least one side static | 61 | plain cut, usually between a locked-off and a moving shot |
| layout-matched cut | 8 | horizon line / big shapes hold position across the cut (savanna → ocean: burst 1205_14/02) |
| dissolve / wipe / zoom-through / morph | **0** | none found |
| in-shot change (not a cut) | 2 | a power-glow flare brightens the whole frame (8 frames src); city windows switch off (8 frames src) |

- **Every shot change is a 1-frame hard cut.** Smoothness comes from continuous camera motion,
  steady composition and a short, even rhythm, not from transition effects.
- **Eye-trace continuity is occasional, not systematic.** Some cuts keep the same character
  on the same screen spot (burst 1205_15/01, campfire → ritual circle), but across 69 measured
  cuts the main face jumps a median 0.24 of the frame vs 0.29 by chance.
- **Within-shot entrances and exits replace transitions:** objects pop in with a spring and
  characters vanish with a cloud puff, rather than the shot changing.
- **Project decision** (see `CLAUDE.md`): camera-bridged cuts are our default; the Phase 4
  custom transitions are reserved for section changes.

## 8. Typography and information design

- **Name labels:** lowercase geometric sans, heavy weight, **x-height 7.8–11.5 % of frame
  height** (55–83 px @720p), near-black `#14121A`–`#19161A` on light backgrounds, white on dark
  ones. A **hand-drawn curved arrow** (tapered stroke + small arrowhead), about 2.5× the
  x-height wide, points from the word to the character's head. The label sits in the empty space
  beside the head (hero 1205_11/02 "max", 1205_11/15 "magda", 1205_14 "victor", "the baron",
  "cynthia").
- **Labels have no build-in animation:** they are fully present from the shot's first frame
  (cut-on) and stay fixed in screen space while the camera pushes (strip of 1205_11 frames 626–643).
- **Map labels:** white heavy sans with a dark pin marker on a globe (1205_14 "Latveria").
- **Diegetic text** carries period flavour: a typewriter passport, a serif tombstone
  (1205_11 hero 01, 1205_15). No on-screen captions or bullet text; information is shown
  through props, maps and character acting, with generous negative space around labels.

## 9. Audio-visual sync

- The soundtrack is **narration-led** (speech from frame 1; integrated loudness −10.4 to
  −11.6 LUFS).
- **No measurable sound-effect sync.** High-frequency onsets fall within ±6 f of a cut or
  motion peak no more often than chance (0.24–0.31 observed vs 0.26–0.33 chance), and on the
  pop-in sequence the onsets line up with speech sibilants, not the visual peaks. Any SFX are
  quiet under the voice. (The Phase 1 README number is corrected accordingly.)
- **Cuts favour narration pauses:** cuts land in or near a pause (≥ 120 ms) **2–3× more often
  than chance** (0.18–0.39 vs 0.06–0.21), typically **≈ 0.1 s (≈ 6 f) after the voice
  stops**. Still, most cuts happen mid-sentence, on the next idea.

---

## 10. Brief vs reference: where they differ

| brief item | what the references do | recommendation for Phase 3 |
|---|---|---|
| zero hard cuts | 100 % hard cuts, bridged by camera motion | **decided:** camera-bridged cuts by default, custom transitions only at section changes |
| micro-grain/noise overlay | none visible | grain off, or ≤ 2 % opacity if used at all |
| no linear tweens | camera drift is constant-velocity (linear) inside each shot | apply the rule to objects and characters; camera moves start before and end after the visible shot (linear in view) |
| rim lighting | soft key-side gradient; no crisp rim lines | soft side gradient; rim only from strong practical lights |
| feGaussianBlur glows everywhere | blur only on emissive sources and light shafts | glow reserved for light sources |
| SFX on apex frames | no measurable sync in the mix | our own choice: soft SFX ≤ 2 f before an apex, mixed under narration |
| 3-layer parallax | yes when trucking; mostly push-ins | keep, with 3–4 layers |
| smooth 60 fps character motion | characters on twos (12 drawings/s), camera on ones | offer a `characterStep` option (hold every 5 frames at 60 fps) to match the stepped feel, while the camera stays smooth |

## 11. Measured values to carry into tokens (Phase 3)

- `popIn` spring ≈ `{mass: 1, stiffness: 120, damping: 13.5}` (overshoot ≈ 8 %, peak ≈ 22 f).
- `heavyLanding`: base dip 5 % in 6 f, recover in 8 f.
- `limbSnap`: attack ≈ 10 f, settle ≈ 10 f, total gesture 12–29 f.
- `blink`: closed 10 f (8–12), interval ≈ 2.5–3 s, with jitter.
- `walk`: bob ±10 px @1080p, period 30 f, speed ≈ 250 px/s, stepped on twos.
- `camera`: zoom 1.2–2.9 %/s (median 2.1), pan 17–31 px/s (median 24), constant within a shot,
  direction flip on most cuts.
- `shot`: median 120 f (1.9–2.2 s); cut ≈ 6 f after a narration pause where one is near.
- Shadow band L\* −22–32 %, hue shift ≤ 5°; highlights `#E5DFD4`-ish, never `#FFF`;
  darkest tinted, never `#000`.
- Character: child ≈ 2.7 heads, adult ≈ 3.6–4.5; eyes ≈ 0.87 head width at 54 % height;
  iris = 1/3 eye; mouth at 84 %; hands ≈ 0.4 head width, 4 fingers + thumb.
- Labels: x-height ≈ 8–11 % frame height, `#16141A`, curved arrow, cut-on.

## 12. Limits of this audit
- Proportions come from a handful of characters; costumes (long coats, hats) blur some
  measurements.
- Blink, gesture and locomotion counts come from heuristics (see `README.md`), spot-checked
  visually but not hand-labelled.
- Idle sway amplitude and period were seen but not tracked; estimate them in Phase 3 and verify
  in Phase 5 against `bursts/*` sheets.
- Audio was analysed from the mix; quiet SFX under narration cannot be separated.
