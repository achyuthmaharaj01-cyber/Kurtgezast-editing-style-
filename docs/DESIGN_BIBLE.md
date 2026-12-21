# DESIGN BIBLE: "Soft-Diorama Cartoon" narrative style

Reverse-engineered from 4 reference clips (`references/1205_11|12|14|15.mp4`, 68 to 83 s each, 720p, 24/30 fps).
Measured numbers come from `scripts/analyze_refs.py` (output in `analysis/`) and from frame-by-frame
contact sheets. Wherever the references were limited (30 fps, hard cuts), this bible sets a **higher
target** (60 fps, zero hard cuts) and says so.

> Scope rule: this bible describes a *style*. Never reproduce the reference's specific characters
> (they include licensed comic-book characters), names, costumes or sets. Design new cast and worlds
> in this visual language.

---

## 0. The look in one paragraph

Flat-color vector cartoon built like a **miniature diorama**: chunky, rounded, outline-free shapes
with *soft* volume (a gentle radial gradient on every major form), lit by one clear key light with a
warm/cool temperature split, sitting in deep, layered sets with atmospheric perspective, contact
shadows, floating dust motes and a whisper of grain. Characters are big-headed, stubby-limbed,
pose-to-pose actors whose **giant, separate eye-whites** carry the whole performance. Nothing is
ever fully still: the camera breathes, characters sway and blink, particles drift.

## 1. Measured fingerprint (targets for every render)

| Metric (analysis/) | Reference median | Our target |
|---|---|---|
| Frames with any motion (`share_frames_with_motion`) | 0.98 | >= 0.98 (never freeze) |
| Outline ratio (`outline_ratio`, black lines at edges) | 0.005 to 0.03 | < 0.04 (no outlines) |
| Soft-gradient share (`soft_gradient_share`) | 0.31 to 0.36 | 0.28 to 0.40 |
| Edge density | 0.026 to 0.032 | 0.020 to 0.040 |
| Grain std on flat areas | 1.5 to 1.7 | 1.2 to 2.0 |
| Negative space ratio | 0.24 to 0.39 | 0.22 to 0.40 |
| Median shot length | 1.9 to 2.3 s | 2.0 to 3.5 s (we use transitions, not cuts) |
| Motion event time-to-peak | 0.29 to 0.49 | 0.30 to 0.45 (fast attack, long settle) |
| Median motion event length @60 | 53 to 91 frames | 45 to 90 frames |
| Hard cut ratio | 1.0 (all hard cuts) | **0.0**: every scene change is a designed transition |
| Frame rate | 24 / 30 | **60** |
| Loudness | -10.4 to -11.6 LUFS, LRA 2 to 3 | -14 LUFS for YouTube, true peak <= -1 dBTP |
| Accents per frame | 0 to 1 | at most 1 saturated accent family per frame |

## 2. Color

### 2.1 Philosophy
* **Muted, earthy, slightly desaturated base** (browns, sage greens, slate blues, parchment creams).
  The global k-means palette is dominated by mid-value, low-chroma hues.
* **One saturated accent family per shot** (fire orange, potion green, royal red, magic purple).
  It marks the story object. Measured: median 0 to 1 accents per frame.
* **Value structure first**: foreground character sits 3.5:1 to 6:1 contrast vs background
  (median max fg contrast 3.6 to 6.2). Faces are always the brightest warm area near frame center.
* **Temperature split**: warm key light (cream/amber) vs cool shadow/ambient (blue-violet), even
  indoors. Night = navy `#202550` sky with warm amber windows.
* No pure black and no pure white anywhere. Darkest ink is `#1F1511` (brows, mouth); brightest is
  sclera/parchment `#F6EEE2`.

### 2.2 Master palette (sampled hexes)

| Role | Hex | Source |
|---|---|---|
| Ink (brows, mouth, pupils) | `#1F1511` | close-up brows |
| Skin light (warm) | `#EEA06E` | lit face |
| Skin mid | `#DEA78B` / `#E2AE8C` | mid shots |
| Skin cool/shadow | `#C79877` | grey-lit face |
| Skin crease/ear inner | `#936C53` | ear |
| Sclera | `#F4EFE6` (warm-lit: `#F9DBBC`) | eyes |
| Iris blue-grey | `#6E86A6`, ring `#4C5F7A` | close-up |
| Iris brown | `#5A3A26` | close-up |
| Hair dark brown | `#3C281F` / `#261C18` | |
| Interior cream wall | `#B5AA8B` / `#EAE0D0` | workshop |
| Wainscot / wood | `#765138` / `#6B492F` / `#72503D` | |
| Dark wood | `#4E3A30` / `#3A2520` | |
| Slate cell wall | `#525051` / `#4A4C51` / `#5B6176` | |
| Sky day | `#98B5D3` / `#B0C2CF` | |
| Far mountain | `#95A7BF` | |
| Mid hill (sage) | `#83968F` / `#8FA0A2` | |
| Pine | `#425C47` / `#3C6D42` | |
| Grass | `#738059` / `#6E705B` / `#5A9A5E` | |
| Tent canvas | `#9C7E55` / `#84684F` / `#BD9253` | |
| Parchment | `#F6E3CA` / `#D9CAB3` | |
| Royal red | `#8B2E29` / `#993C32` / `#9E4830` | |
| Night navy | `#202550` / `#252C42` / `#0F121F` | |
| Ocean | `#1C6997` | |
| Fire accent | `#E05927` / `#F0B36E` | |

Encoded in `src/style/tokens.ts`. **Use tokens only; never type a raw hex in a scene.**

## 3. Rendering / surface treatment

1. **No outlines.** Shapes are separated by value and hue, never by a stroke. Exception: interior
   feature lines (brows, mouth, eyelid creases, ear C-curve, cloth folds) in a darker tone of the
   *local* color (skin crease `#936C53`, not black), 2 to 4 px at 1080p.
2. **Soft volume on every primary form**: radial gradient, highlight offset toward the key light by
   about 30% of the form size, falloff to 8 to 12% darker at the far edge. Heads get an extra
   lighter "top plane" (cranium bevel) and a slightly darker jaw.
3. **Ambient-occlusion contact shadows**: blurred dark ellipse under every grounded object and
   character (opacity 0.25 to 0.35, blur 6 to 10 px), plus soft cast shadows on walls behind
   characters in interiors (offset away from the key light, opacity about 0.18).
4. **Bevel highlights on props**: one lighter strip on the top/lit edge of furniture, crates, books.
5. **Atmospheric perspective**: every depth layer back gets lighter, bluer and lower in contrast
   (mountains: +12% value, -20% saturation per layer).
6. **Depth of field**: in medium close-ups and close-ups the background is blurred 2 to 6 px and
   slightly brighter. Wides are fully sharp.
7. **Particles always**: drifting dust motes / snow / embers (2 to 4 px soft dots, opacity
   0.3 to 0.7, slow drift 6 to 20 px/s, slight twinkle).
8. **Light shafts** in interiors: translucent lighter quads from windows, soft edges, motes inside.
9. **Grain**: subtle static film grain (std about 1.5) and a gentle vignette (edges about 8% darker).

## 4. Character design

### 4.1 Proportions (measured from mid shots)
* Adult: **3 heads tall**. Child: **2.4 heads tall**. Head width about 0.9 of head height.
* Head shape: soft **egg / rounded-rectangle**, widest at the cheeks (lower 40%), flat-ish crown.
* Torso: short trapezoid, slightly wider at the hem; arms reach mid-thigh.
* Limbs: **thick, tube-like, no elbows/knees drawn**; arms bend as smooth curves.
* Hands: mitten-style, 4 fingers (3 + thumb), oversized (about 0.35 head width), lighter skin.
* Legs: short, straight, slightly apart; chunky dark rounded shoes; often socks.
* Silhouette must read in pure black: each character gets one signature shape (spiky hair,
  braids, hood, round glasses, big beard, headscarf).

### 4.2 Face construction (the most important part)
* **Eyes** = two large white ellipses set at 45 to 55% of head height. **House rule: the eyes
  never overlap or touch, on any character** (a deliberate change from the references, whose
  whites overlap at the bridge).
  * Two separate, slightly taller ovals (width 17, height 19 units x eyeSize, about 38% of face
    width each) with a clear skin gap between the whites of about 9% of face width.
  * On 3/4 turns the far eye narrows and moves in so both stay inside the head outline, still
    with a gap.
  * Brows sit centred over each eye. Iris size is the same for every layout.
  * Glasses wearers: each eye sits inside its lens (eye 15.5 x 16.5 units in a lens of radius 18.5),
    separated by the bridge.
* **Iris** small (about 28% of eye width), blue-grey or brown with a darker ring; **pupil** black;
  **one white specular dot** up-left. Pupils converge slightly (gives the "earnest" look).
* **Eyelids** are skin-colored shapes that crop the eye-white with a *straight or slightly curved
  edge*: the lid angle is the emotion. Thin crease lines in skin-crease tone above and below.
* **Brows**: thick, tapered ink shapes, about 40% of eye width; they float above the eye and move
  independently with up to ±25° rotation and up to 12% head-height vertical travel.
* **Nose**: usually absent. Optional for adults: small rounded nub in skin-shadow tone.
* **Mouth**: simple ink shape in the lower third; library below.
* **Ears**: half-ellipses at eye height, inner C-curve in crease tone.

### 4.3 Expression library (eyes + brows + mouth)

| Expression | Lids | Brows | Mouth |
|---|---|---|---|
| Neutral / listening | upper lid crops 10% | relaxed, level | short flat line |
| Earnest / explaining | 0% crop, pupils centered | raised 5% | talking cycle |
| Happy | lower lid push-up 15% | raised, arched | wide smile / D-grin |
| Joy (eyes closed) | eyes become upward arcs | high arch | open D with tongue |
| Sad | upper lid tilts down-out 35% | inner ends up | small frown, low |
| Tired / unimpressed | upper lid flat 45% | flat, low | flat line, offset to side |
| Angry | upper lid tilts down-in 30%, straight crop | inner ends down 20°, low | gritted teeth grid |
| Shocked | 0% crop, eyes scale up 10 to 15%, pupils shrink | very high | small "o" |
| Nervous | 15% crop, pupils dart | inner up, wobble | wavy line / teeth grit |
| Scheming | upper lid 40% flat, lower lid 15% | one up, one down | one-sided smirk |

Mouth shapes are in `src/components/character/Mouth.tsx`: `line`, `smile`, `grin`, `frown`, `o`,
`open`, `teeth`, `smirk`, `wavy`, plus talking visemes `A`, `E`, `O`, `M`.

### 4.4 Personality through acting
* **Pose-to-pose, snappy**: expression switches take 4 frames at 30 fps (**8 to 10 frames at 60**)
  with a small overshoot: eyes pop 105% then settle, brows overshoot about 3°.
* **Always alive idle**: head drifts ±1.5° and ±4 px on a slow noise (period 3 to 5 s); body breathes
  (torso scaleY ±1%, 3.5 s); weight shifts every 4 to 6 s.
* **Blinks** every 2.5 to 5 s, randomized: close 3 frames, hold 2, open 4 (at 60 fps), with the
  brows dipping 2 px during the blink. Double blink 20% of the time.
* **Gestures** come from a small library and always have anticipation (6 to 8 frames opposite),
  action (8 to 14 frames, easeOutBack) and settle (20 to 30 frames, damped spring):
  `present` (open palm toward subject), `point`, `chest` (hand on chest), `shrug` (both palms up),
  `wave`, `fist`, `hips` (hands on hips, angry), `hold` (prop at chest height), `clasp` (nervous
  hands together).
* **Talking**: mouth cycles visemes about 8 to 10 shapes/s with jaw-dip on stressed syllables; the
  head nods 1 to 2° on beats; one hand gesture per sentence max.
* **Eyelines**: characters look at each other or at the subject; in a single they face 3/4 toward
  camera with pupils toward the screen-side subject. Listening characters react with a delay of
  8 to 12 frames.
* **Contrast in casting**: kids = bigger eyes, rounder heads, bouncy timing (springs with
  low damping); elders = smaller eyes, heavier lids, slower timing (higher damping, longer holds);
  villains = angular brows, straight lid crops, slower, deliberate moves.

### 4.5 Costume rules
* 2 to 3 flat garment colors plus one accent (a tie, a belt buckle, a diamond emblem).
* Layering reads as shape stacks: shirt, vest/apron/tabard, belt. Buttons are tiny dots.
* Garments get the same soft gradient as skin, about 8% darker at the bottom.

## 5. Environments (sets)

* **Diorama staging**: floor plane visible, back wall or horizon at 35 to 45% from top; characters
  stand on the floor line at 70 to 85% of frame height in wides.
* **Layer stack** (always at least 5 depths): sky/back wall, far layer (mountains/windows),
  mid (furniture/trees/tents), character plane, foreground framing element (curtain, plant,
  bunting, table edge) that crosses the frame edge.
* **Detail density**: busy edges, calm center. Props cluster near frame edges and at the back
  wall; the area around the face is quiet.
* **Shapes are geometric and rounded**: low-poly-ish mountains with lighter snow chevrons, pine
  trees as stacked triangles, rounded-rect furniture with bevel highlights, plank walls with
  vertical seams.
* **Recurring set dressing**: wall clocks with swinging pendulums, shelves of colored book spines,
  hanging tools, candles/lanterns with warm glow halos, bunting flags, barrels, crates, potion
  bottles with soft glow, rugs with simple diamond patterns.
* **Secondary motion in sets**: pendulums swing, flames flicker (3-layer flame shapes scaling on
  noise), smoke curls, bunting sways, clouds drift, stars twinkle.

## 6. Camera

* The camera is **never locked**: constant slow push-in or lateral drift of 0.5 to 1.5% frame per
  second, plus a sub-pixel handheld-free "float".
* Framing vocabulary: Extreme wide (establishing diorama), Wide, Medium (waist up), Medium
  close-up (chest up, face fills 35%), Close-up (face fills 60 to 70%).
* Shot progression per beat: establish wide, then medium, then close-up on the emotional line,
  then back to wide to reset.
* **Parallax** on every camera move: layers move at depth factors (sky 0.1, far 0.3, mid 0.6,
  character 1.0, foreground 1.4).
* Camera moves ease with `easeInOutSine` / `easeInOutCubic`, 1.5 to 4 s long.

## 7. Transitions (zero hard cuts: our upgrade over the references)

The references hard-cut every 2 to 3 s. We keep that **pace** but every change is a designed,
motion-continuous transition of 12 to 36 frames at 60 fps. Choose by intent:

| Transition | When | Mechanics |
|---|---|---|
| **Match cut (shape)** | two scenes share a shape (moon, clock, coin, eye, wheel) | outgoing camera pushes into shape A, incoming starts on shape B at the same screen position/size, 14 to 20 frame dissolve while both keep moving the same direction |
| **Match cut (action)** | a movement continues (a throw, a turn, a fall) | motion vector continues across the seam; cross 10 to 14 frames |
| **Whip pan** | same location, new angle; energetic beat | outgoing accelerates sideways with directional blur, incoming decelerates from the same direction; 16 to 22 frames, blur peaks at the seam |
| **Zoom-match** | wide to close on the same subject, or into a held object (watch, book) that becomes the next shot | the subject is locked at one screen point while both frames scale about one shared origin by the exact size ratio; the incoming frame is revealed through a soft circle that grows from the subject to the full frame. The object is held still and the camera stops zooming beforehand |
| **Push-through** | going "into" something (window, door, book, eye) | camera scales into a frame-filling object that becomes the next scene's background |
| **Pull-out reveal** | reset to a wide | incoming wide starts scaled up on the matching area and eases out |
| **Light wipe / iris** | time jump, flashback | soft-edged expanding circle or light bloom from the story object, 24 to 36 frames |
| **Morph dissolve** | same framing, new time (day to night) | only colors/lights change; geometry holds |

Never: straight crossfades without motion, slides without blur, or any 1-frame cut.

## 8. Typography & graphics

* **Name labels**: lowercase rounded bold sans (Nunito / Baloo / Quicksand Bold), cream-white
  `#FBF6EC` with a soft dark shadow, plus a **hand-drawn curved arrow** pointing at the character.
  The arrow is a compact hook: it drops straight down from under the head-side part of the word,
  turns one tight quarter circle, runs level into the side of the face at cheek height and ends
  in a solid triangle just short of it (`NameLabel`, placed by `Tag`).
  The label pops in with scale 0 to 108% to 100% (12 frames) and the arrow draws on (stroke-dashoffset,
  14 frames); it holds about 1.5 s and fades out.
* Documents/props carry their own typography (typewriter for papers), never floating captions.

## 9. Pacing & audio

* 2 to 3.5 s per shot; a visual change at least every 2 s (camera, expression, gesture or shot).
* Narration-led: the voice never stops long (median pause 460 to 800 ms). Music bed is constant.
* SFX on every action: pops for labels, whooshes on whip pans, soft thuds for landings, sparkles
  for magic.
* Master: dialog peaks around -12 dBFS; final mix about -14 LUFS integrated for YouTube.

## 10. 60 fps motion rules (our upgrade)

* Render at **60 fps**, 1920x1080. Every animated property is a continuous function of time
  (springs, eases, noise), never stepped, so all 60 frames are unique in-betweens.
* Easing presets (`src/lib/anim.ts`): `snap` (spring, damping 14, stiffness 170) for expressions;
  `gesture` (damping 12, stiffness 110); `heavy` (damping 20, stiffness 80) for elders/props;
  `camera` (easeInOutSine).
* Arcs: hands and heads travel on curves (rotate around a pivot), never straight lerps.
* Overlap & follow-through: hair, braids, capes, beards lag the head by 3 to 5 frames.
* Smear substitute at 60 fps: directional blur only on whip pans and fast throws.
* Judder check: camera pans must stay under 1/7 of the frame width per second unless motion-blurred.
