# Design bible: soft-shaded cut-paper explainer style

This is the production spec for every frame we make. It turns the measurements in
[`analysis/AUDIT.md`](analysis/AUDIT.md) into rules and recipes. Values live in
[`src/style/tokens.ts`](src/style/tokens.ts) (tagged **[M]** measured, **[D]** derived, **[C]** our choice).
When this file and the tokens disagree, the tokens win; fix this file.

All frame counts are at **60 fps**. The look is 24 fps animation: one drawing = 2.5 frames,
"on twos" = 5 frames (`FORMAT.characterStepFrames`).

**Originality rule.** We reproduce craft, never content. No reference character, costume,
face, story or location is copied, renamed or traced. Every character, prop and set is
designed fresh from our own scripts. The wardrobe colours in `CHARACTER.cloth` are a starting
set to mix, not outfits to rebuild.

---

## 1. Art style and construction

| rule | value | token |
|---|---|---|
| Outlines | **none.** Edges come from value/hue contrast between fills. Black-on-edge ratio must stay ≤ reference p90 (0.088). | `IMAGE_LIMITS.outlineRatioMax` |
| Interior lines | tonal only: seams, folds, hair strands, finger separations in a darker (or lighter) version of the fill they sit on, 1.5–3 px @1080p | `RAMP.interiorLine`, `RAMP.interiorLineWidth` |
| Characters and soft props | rounded silhouettes with **soft gradient** form shading: one broad shadow on the side away from the key light, wide falloff, low contrast | `RAMP.softShadow` |
| Environments and hard props | **faceted low-poly planes**: each facet one flat value, lit facets vs shadow facets | `RAMP.band` |
| Depth | scale, overlap, atmospheric fade (far layers lighter, cooler, lower contrast) and 3–4 parallax layers when trucking. **No depth-of-field blur.** | `CAMERA.parallax` |
| Grounding | soft contact-shadow ellipse under every standing figure and prop, darker than the floor, soft edge | `RAMP.contact` |
| Glow | **only emissive sources** (lamps, night windows, magic, glowing eyes) and light shafts. Fire is never blurred: 4 flat jagged tones | `LIGHTS` |
| Light shafts | pale trapezoid at 15–30 % lift with soft edges, an elliptical light pool on the floor, 1–2 px dust specks drifting inside | `LIGHTS.shaftOpacity` |
| Particles | snow dots, stars (dots + 4-point diamonds), beam dust, grey puff blobs on vanish | `MOTION.vanish` |
| Grain / noise | **off.** The references are clean fills and smooth gradients | `IMAGE_LIMITS.grainStdMax` |
| Detail density | sets are packed with small props, but the character always wins by **value contrast** (light face/shirt on a mid-value room, dark coat on light snow) | — |

## 2. Colour and mood

Pick **one mood per scene** from `MOODS`. The mood sets background, surfaces, vignette, label
ink and a **grade that also applies to characters**: the same skin reads `#EAA879` in lamplight,
`#C09375` in a cold cell and `#CB9A78` in snow. Never recolour a character by hand per scene;
apply `MOODS[m].grade` in `LightingOverlay`.

| mood | bg | surface | shadow | highlight | accent | vignette |
|---|---|---|---|---|---|---|
| `brightDay` | `#C0C4B1` | `#969C8D` | `#82836E` | `#F1E8D3` | `#BA9773` | 0.98 |
| `warmDay` | `#AA9472` | `#9A856D` | `#635745` | `#EFE5D1` | `#B7795B` | 0.84 |
| `greyExterior` | `#737A7C` | `#7C7571` | `#534C47` | `#E2DCCF` | `#5B8A54` | 0.86 |
| `lamplit` | `#6C5240` | `#8E6E56` | `#4B3126` | `#E7D2AF` | `#BD6D44` | 0.70 |
| `coldDim` | `#44424D` | `#6B6367` | `#3C3235` | `#D5CBC4` | `#A8705E` | 0.73 |
| `night` | `#0D1625` | `#4C4C5D` | `#2B292A` | `#B9A591` | `#915B61` | 0.36 |

**Shading rules**
1. **Same-hue darkening.** Every shadow is `shade(fill, k)` from `src/style/color.ts`: L\* × k,
   hue −3° (stay within ±5°), chroma × 0.95. Never a black/grey overlay, never `brightness()`.
   - character soft shadow k = 0.85, environment band k = 0.75, core/occlusion k = 0.66,
     contact shadow k = 0.60 of the floor.
2. **Highlights** are `lift(fill, 12)` or the mood `highlight`: warm off-white, **never `#FFF`**.
3. **Darkest values are tinted** (`deep`: maroon, navy, plum…), **never `#000`**.
4. **Saturation budget.** Large areas stay under Lab chroma ≈ 35. Saturated colour (a red
   vest, potion bottles, fire, a green cloak) covers small areas only: at most 6 % of the frame
   above chroma 50 on a typical frame (`IMAGE_LIMITS.highChromaShareMax`). A whole-frame saturated
   beat (fire, a red sky) is an occasional accent: ≤ 10 % of frames.
5. **Skin ramp** (L\*): highlight 78–90 (small) → lit base 70–74 → soft shadow 60–63 → core ≈ 48;
   hue steady.
6. Backgrounds carry a gentle **vertical gradient** (`bgTop` → `bgBottom`) plus the mood
   vignette (radial, corner/centre luminance = `vignette`).

## 3. Character design

Proportions are fractions of head size (`PROPORTIONS`).

| | child | adult |
|---|---|---|
| height | ≈ 2.7 heads | 3.6–4.5 heads |
| head width | 0.85–0.95 × head height | same |
| legs | 25–30 % of height, short tubes, dark oval shoes | same |
| shoulders | 1.0 × head width | 1.2 × head width; coats A-line (widest at hem) |

**Face construction (front view)**
- Head: rounded egg or rounded rectangle, slightly flat crown, soft jaw. Small C-shaped ears at
  50–60 % height.
- **Eyes: one fused white shape** (two overlapping circles, `CHARACTER.eyeWhite`) spanning
  **0.87 of head width**, centred at **54 %** of head height. Each eye ≈ 0.45 head width.
- **Iris = 1/3 of the eye**: a coloured ring, dark pupil (`CHARACTER.pupil`), tiny off-white
  specular dot. Pupils rest low and slightly inward. **Pupils shrink to dots** for shock/fear.
- **Brows**: thick dark beans or tapered strokes floating just above the eyes.
- **Lids**: skin-coloured shapes that cut into the eye white carry the expression: flat lid =
  tired/sad, V-wedge = angry, slanted inner-up = worried. Brow angle + lid shape = the emotion.
- **No nose** in front view; a tiny bump only in 3/4.
- **Mouth at 84 %** of head height, from three families: (a) a single tapered dark curve,
  (b) gritted teeth (off-white row with vertical separators in a dark shape), (c) open mouth
  (`CHARACTER.mouthInterior`, tongue, upper teeth).
- Hair: chunky silhouettes with 2–4 lighter or darker strand lines. Facial hair: flat shapes;
  stubble as dots.

**Body**: tapered torso, detail in clothing (collars, buttons, pockets, vests, aprons) as tonal
steps. Arms are thin tubes that hang to the hip, with a soft bend instead of a visible elbow.
**Hands: 4 fingers + thumb**, mitten-like, ≈ 0.4 head width, lighter palms, separations as
tonal lines. Hands swap between drawn poses: open spread palms, fist on chest, clasped at belly,
arms crossed, pointing.

**Readability**: separate the figure from the set by value, never by outline. Check the
silhouette in a 1-bit threshold: the pose must read.

## 4. Acting

- **Pose-to-pose, limited animation.** Hold a pose, change fast to the next. Acting lives in
  the head, eyes, brows, mouth and one or two arms; legs mostly stay planted.
- **Replacement faces swap in one frame.** Mouth shapes, brow/lid sets and pupil sizes are
  discrete drawings (`mood` prop on the rig), switched on a frame with no in-between.
- **Eyes lead.** Pupils move 3–5 f (1–2 drawings) before the head (`MOTION.eyeLead`). In a head
  turn the eyes shift first, then the head swaps to 3/4.
- **Never fully still.** Held poses drift: head/torso ±3 px over ≈ 150 f, a pupil shift every
  40–90 f (`MOTION.idle`). No run of fully static frames longer than **18 f**
  (`MOTION.maxStaticFrames`).
- **Blinks**: eyes swap to skin lids with a darker curved lash line for **10 f** (8–12), once
  every 150–180 f with ±30 f jitter; never synchronised between characters.
- **Emotion beats**: laugh = head bob every 11 f with the mouth opening in sync; fear = palms up
  beside the head + 2 px tremble every 5 f; grief = hand to chest, brows up in the middle, frown;
  exit = vanish in one frame leaving a grey puff that rises and fades over 26 f.
- **Entrances and exits replace transitions inside a shot**: props pop in with `SPRINGS.popIn`,
  characters vanish in a puff, secondary props drop in.

## 5. Limb kinematics and rigging

**Rig contract** (`src/components/rigs/CharacterRig.tsx`, pose type in `src/lib/acting.ts`):

| prop | unit | notes |
|---|---|---|
| `leftArmAngle`, `rightArmAngle` | degrees from hanging, at the shoulder | + = outward/up for both sides (left = screen-left) |
| `leftElbow`, `rightElbow` | degrees | + folds the forearm toward the chest (hand to chest ≈ arm −12°, elbow 115°); a raised arm folds up toward the head with a **negative** elbow (fear palms ≈ arm 125°, elbow −55°). The forearm also drags behind the upper arm (follow-through, below) |
| `leftLegAngle`, `rightLegAngle` | degrees at the hip | + = outward; small range (±25°); legs stay straight |
| `headTilt` | degrees | ±12° typical; pivot at the chin |
| `eyeTarget` | `{x, y}` in −1…1 | pupils move inside the fused white; leads the head |
| `blinkState` | 0 open … 1 closed | rendered as a swap above 0.5 (no squash in-betweens) |
| `mood` | replacement-face key | `neutral smile laugh worried sad angry determined shock fear curious`: swaps brows, lids, mouth and pupil size in one frame |
| `leftHand`, `rightHand` | `relaxed open fist point` | drawn hand poses, swapped 8 f after the arm key (after the arm lands) |
| `turn` | −1, 0, 1 | replacement 3/4 head (features shift, far ear hides, nose bump appears), swapped after the eyes |
| `bodyY`, `lean` | rig units, degrees | walk bob / landing; torso lean around the hips |

Animate a rig with `useActing(keys, { seed })`: keys are `{ at, pose }` pose-to-pose targets. It evaluates on
twos, adds idle drift, pupil darts and jittered blinks, and applies eye lead and follow-through.

**Kinematic rules**
1. Rotate limbs from the shoulder/hip with `SPRINGS.limbSnap` (90 % at 10 f, settled by 21 f).
   Gesture beats are 12–29 f, median 18 f (`MOTION.gesture`).
2. **Fast-in, soft-settle.** Little anticipation; the snap and the settle carry the energy.
   Overshoot belongs to props and pop-ins, rarely to limbs.
3. **Secondary motion follows 4–8 f behind** the primary (`MOTION.followThroughLag`): the forearm's
   absolute angle trails the upper arm by 6 f (60 % drag), explicit elbow keys are lagged 6 f, and hand-pose
   swaps land 8 f after the arm key.
4. **Characters on twos.** Quantise character animation time to `characterStepFrames` (5 f):
   `stepped = Math.floor(frame / 5) * 5`, then evaluate springs at `stepped`. The camera, particles
   and light effects stay on ones.
5. Named beats: hand to chest 14 f, hand to temple 12 f.
6. **Walk**: body bob ±10 px with a 30 f period, ≈ 250 px/s across screen, short alternating
   steps, positions stepped on twos. Mostly a bob-and-slide, not a full stride cycle.
7. **Pop-in**: scale 0 → 1 with `SPRINGS.popIn` (peak at 22 f, +8.6 %). **Landing**: the base
   object dips 5 % in 6 f (`EASE.dip`) and recovers with `SPRINGS.heavyLanding` in 8 f.
   **Drop-in**: starts 10 f after the first object settles, falls in 8 f with `EASE.fall`, then
   emits a small sideways puff.
8. Only ever animate with `spring()` or `interpolate()` + an `EASE` preset. `Easing.linear` is for
   camera drift only.

## 6. Camera choreography

1. **Almost every shot moves** (target ≥ 85 %). Choose push-in, pull-out, tilt, pan or a gentle
   truck with parallax. Locked-off shots are rare and are never adjacent to a cut on both sides.
2. **Slow, constant drift**: zoom 1.2–2.9 %/s (median 2.1; hard limits 0.6–4.4), pan/tilt
   17–31 px/s (median 24; hard limits 14–49). A ~2 s shot changes scale by ≈ 4 %.
3. **The camera is never seen starting or stopping.** `CameraRig` pre-rolls the move 30 f before
   the shot and post-rolls 30 f after, so inside the visible shot the velocity is constant.
4. **Flip direction across cuts**: push-in → pull-out, pull-out → push-in. Repeat the same move on
   consecutive shots in at most 15 % of cuts.
5. **Composition**: the main face sits in the band x 0.30–0.64, y 0.34–0.50 (median 0.47, 0.40):
   eyes near the upper third, slightly left of centre. Labels go in the empty space beside it.
6. **Shot length**: 70–198 f (median 118 f, 1.97 s). Outside 48–330 f only as a rare accent (the references have 2 of 140 under 48 f); at most 5 % of shots. Aim for 25–31 shots/min.

## 7. Transition grammar

### 7.1 Default: the camera-bridged cut (inside a section)

Every shot change inside a section is a **single-frame cut**. The smoothness comes from the camera,
never from an effect.

Recipe (one cut between shot A and shot B):
1. A's camera is mid-move on its last frame (pre/post-roll guarantees non-zero velocity).
2. B's camera is mid-move on its first frame.
3. **Flip the move** (A push-in → B pull-out) or keep a pan in the same screen direction.
4. **Hold the layout** where possible: horizon line, floor line or the main mass in the same screen
   position (a layout-matched cut). Eye-trace matching is welcome but not required.
5. Place the cut **6 f after a narration pause** when one is within ~0.5 s; otherwise cut on the next
   idea.
6. Never cut between two locked-off shots (a "dead" cut). Never cross-dissolve inside a section.

### 7.2 Section transitions (only at section changes)

A section change = new chapter, place or time. These are the only places a visible transition is
allowed (`EDIT.section`). All use `EASE.inOut`, and the camera keeps moving through them.

| recipe | frames | build |
|---|---|---|
| **Zoom-through portal** | 36 | Push A into a shape that reads as a frame (a window, a doorway, a pupil, a hole). Scale accelerates through 2.5×–4× while the shape's interior reveals B; B starts already pushing in, then eases to its normal drift by frame 36. Motion follows `EASE.inOut` on log-scale. |
| **Foreground wipe** | 30 | A near-camera element (a passing character, a wall edge, a tree, a cloud) crosses the frame on its own parallax layer at ≥ 1.45× depth; B is revealed behind it. The wiping object is a real set element, shaded like everything else, never a flat panel. |
| **Flubber morph** | 45 | A key shape in A (a globe, a coin, a lantern) morphs into a key shape in B with `flubber.interpolate`, sampled at `maxSegmentLength ≈ 8`. Background crossfades under the shape in Lab space (`mixLab`) behind it; both cameras keep drifting. Use it when the two shapes share meaning. |

## 8. Typography and information design

- **Name labels**: Inter Display ExtraBold, **lowercase**, x-height 7.8–11.5 % of frame height
  (default 9.5 % = 199 px font size), tracking −0.02 em. Ink `#16141A` on light backgrounds;
  `#F4EFE6` on dark (mood `ink` picks it).
- **Curved arrow**: a hand-drawn tapered stroke ≈ 2.5 × x-height wide, stroke 0.11 × x-height at the
  tail tapering to the head, small arrowhead, pointing from the word to the character's head.
- **Cut-on, no animation.** The label is present from the shot's first frame and fixed in screen
  space while the camera drifts. It sits in empty space beside the head, ≥ 40 px from it, inside
  title-safe (96 px).
- **Map labels**: white heavy sans with a dark pin marker.
- **Diegetic text** (signs, documents, tombstones) carries period flavour and is shaded like any prop.
- **No captions, bullet points or info-graphic panels.** Information is shown through props, maps,
  diagrams built as set pieces, and acting. Generous negative space around any text.

## 9. Audio-visual sync

- Narration leads. Loudness target −11 LUFS integrated (reference −10.4 to −11.6).
- Cuts favour pauses: **6 f after the voice stops** when a pause is near.
- The references show no measurable SFX sync. **Our choice**: soft SFX land ≤ 2 f before a visual
  apex (pop-in peak, landing frame, vanish frame), mixed well under the voice. Nothing louder than
  the narration.

## 10. Zero-slop / anti-generic checklist

Run before every render. Any "no" is a fail; fix it or justify it with `// taste-ok: reason`.

**Surface**
- [ ] No outlines; edges come from value contrast.
- [ ] Every filled shape has at least one same-hue shade or highlight (no flat unshaded shapes).
- [ ] Shadows are `shade()` results (same hue), not black/grey overlays or opacity.
- [ ] No `#000` and no `#FFF` anywhere on screen.
- [ ] Saturated colour stays under the budget; big areas are desaturated.
- [ ] Glow only on emissive sources; no decorative blur, no depth-of-field.
- [ ] No grain or noise overlay.
- [ ] Every figure and prop on a floor has a contact shadow.

**Motion**
- [ ] No linear tweens on characters or objects (`Easing.linear` only in `CameraRig`).
- [ ] No run of fully static frames over 18 f; held poses drift and blink.
- [ ] Characters on twos (5 f steps); camera, particles and lights on ones.
- [ ] Secondary motion lags 4–8 f behind its primary.
- [ ] Eyes lead head turns.
- [ ] Face changes are one-frame swaps, not cross-fades.

**Camera and edit**
- [ ] ≥ 85 % of shots have a moving camera, within the zoom/pan ranges.
- [ ] The camera never starts or stops on screen.
- [ ] Every cut inside a section is camera-bridged; consecutive moves mostly flip direction.
- [ ] Custom transitions appear only at section boundaries.
- [ ] Shot lengths sit within 70–198 f; ≤ 5 % outside 48–330 f.
- [ ] Main face inside the composition band.

**Anti-generic**
- [ ] No stock-vector look: no perfect circles-and-rectangles characters, no flat corporate
      illustration people, no isometric icon grids, no gradient-mesh blobs.
- [ ] No centred title cards, lower-thirds, bullet lists, progress bars or emoji.
- [ ] No symmetric "hero in the middle" layout on every shot; vary framing within the face band.
- [ ] Sets are specific and lived-in (props tell the story), not empty backdrops.
- [ ] Characters are original: no reference character, costume, face or story is reproduced.
- [ ] Labels are lowercase, cut-on, with the curved arrow; no typing or bounce animation.

## 11. Production system (Phase 4)

| layer | where | what it does |
|---|---|---|
| tokens | `src/style/tokens.ts`, `cast.ts`, `materials.ts`, `color.ts` | every number and colour; the only place hex literals live |
| primitives | `src/components/primitives/` | `ShadedPath` (soft same-hue form shading oriented by the scene `KeyLight`), `Facet` (one value per plane: lit/base/band/core), `PlaneGradient`, `ContactShadow`, `TonalLine` |
| rigs | `src/components/rigs/` | `CharacterRig` (contract above), `Head` (replacement faces), `Hand`; `useActing` in `src/lib/acting.ts` |
| world | `src/components/world/` | `CameraRig` + `Layer` (framing, pre/post-rolled constant drift, parallax depth), `LightingOverlay` (mood grade incl. characters + vignette), `LightShaft`, `Glow`, particles (`Snowfall`, `Stars`, `Puff`), props, sets (`Workshop`, `Snowfield`), `NameLabel` |
| motion | `src/lib/motion.ts` | `popIn`, `dropIn`, `landingScaleY`, `ease` |
| transitions | `src/transitions/sectionTransitions.tsx` | `zoomThrough`, `foregroundWipe`, `flubberMorph` presentations + `sectionTiming` |
| timeline | `src/timeline/` | a JSON plan (sections → shots with frames, camera, framing, mood) + `Timeline`, which builds the `TransitionSeries`: adjacent shots = camera-bridged cuts; `transitionIn` only at section changes. `taste_audit.py --timeline <plan.json>` reads the same file |
| compositions | `src/compositions/` | `Phase4Demo` (8 shots, 4 sections, all three section transitions), `RigSheet` (every face and hand pose) |

**Making a new video:** write a plan JSON (shot frames 70–198, flip camera moves across cuts, one mood per
section), a `World` (and optional `Overlay` for labels) per shot built from sets, props and rigs, the section
presentations, and a composition that renders `<Timeline>`. Then lint, render, audit, look.

**Camera and transition rules learned building Phase 4:**
- A push/pull is mostly global (`CAMERA.zoomGlobalShare` 0.75) with residual depth parallax; pans and trucks
  keep full depth parallax. Full depth parallax on scale made far layers barely zoom, so the measured push
  rate came out 30 % under the plan.
- A section transition that hands a subject across (the portal of a zoom-through, the shape of a flubber
  morph) takes its screen position from `cameraAt(shot, frame)` + `projectWorld(...)`, the same maths the
  layers use. Never hand-tune it: the hand-over then lands on the pixel.
- Remotion keeps the entering scene inside the presentation for the rest of its sequence at progress 1:
  every presentation returns its children untouched at `p >= 1` (otherwise a clip mask or overlay stays on
  screen for the whole next shot).
- The outgoing shot hides the handed-over subject when the transition starts. The overlay shape is ungraded, so
  over the last quarter of the move (`MORPH_HANDOVER`) it dissolves into the incoming shot's own, graded copy.

## 12. How this is enforced

- `.claude/skills/taste-skill/scripts/taste_lint.py`: static checks on `src/` (linear easing, un-eased `interpolate`, hex literals
  outside `src/style/`, raw SVG primitives outside rig/world primitives, CSS blur outside lights).
- `.claude/skills/taste-skill/scripts/taste_audit.py`: runs the Phase 1 forensic analysis on a render and compares it with
  `.claude/skills/taste-skill/benchmarks.json` (shot lengths, camera motion share and rates, static
  runs, outline ratio, pure black/white, saturation, grain, vignette).
- `.claude/skills/taste-skill/SKILL.md`: the review procedure and rubric for every iteration.
