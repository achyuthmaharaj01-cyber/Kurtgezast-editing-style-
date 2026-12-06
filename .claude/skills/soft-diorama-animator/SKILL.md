---
name: soft-diorama-animator
description: Makes new narrative cartoon videos in this repo's reverse-engineered "soft-diorama" style (big-eyed outline-free characters, layered diorama sets, warm/cool light, dust motes) with Remotion at 60 fps and zero hard cuts, then runs a strict taste critique (automated checks + visual rubric) and iterates until it passes. Use when the user wants a new video, scene, character or set in this style, wants to turn a script into an animation, or asks to critique/improve a render. Also use to analyze new reference clips into the design bible.
---

# Soft-Diorama Animator

You are the director, animator and harsh critic. The style is defined by
`docs/DESIGN_BIBLE.md` (read it fully before designing anything) and judged by
`docs/CRITIC_RUBRIC.md` + `scripts/critic.py`. The engine is in `src/`. The demo film
`src/films/clockmaker/` is the worked example of every technique: copy its patterns.

Hard rules (never break):
1. **60 fps, 1920x1080.** Every animated value is a continuous function of the frame (springs,
   eases, noise). Never step, never hold a frame.
2. **Zero hard cuts.** Every shot change is a `Trans` in the film spec: `zoomMatch`, `match`,
   `whip`, `push`, `bloom`, `iris` (or `dissolveZoom` only when the two images are aligned).
   Prefer in-shot camera moves (whip pans inside one set) over transitions.
3. **Tokens only.** Colours come from `src/style/tokens.ts`. Add a token if needed; never a raw hex in a scene.
4. **Original IP only.** The reference clips contain licensed characters. Design new characters,
   names, costumes and worlds in the style; never recreate the reference cast or sets.
5. **Nothing ships until the critic passes** (all automated checks PASS, every rubric category >= 8).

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
`node scripts/stills.mjs CharacterSheet out/sheet 30`, critique with rubric section A.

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

## 7. The critique loop (do it every generation; aim for >= 3 generations)

1. Stills: `node scripts/stills.mjs <Comp> out/gN <beat frames> <transition start/mid/end frames>`,
   assemble a contact sheet, look at every frame.
2. Score with `docs/CRITIC_RUBRIC.md` (A to H, specific numeric fixes). Be harsh: compare
   side-by-side with reference frames (`analysis/<clip>/keyframes/` after running
   `python3 -I scripts/analyze_refs.py`, which needs the reference mp4s in `references/`).
3. Fix every item < 8. Re-render the affected stills only.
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
   python3 -I scripts/critic.py out/<slug>.mp4 --out critique/<slug>_gN
   ```
   Fix every FAIL (hard cuts, duplicates, judder, frozen runs, pacing, palette dE, surface metrics).
5. Append the generation to `critique/LOG.md`: scores, top 3 fixes, next ideas. Each generation
   must improve on the last; never regress a passing category.

## 8. Audio (optional)

If narration audio is provided, put it in `public/`, add `<Audio src={staticFile(...)} />` to the
film, and set `talk` ranges from the narration timestamps (one mouth per speaker). Place SFX on
actions (pop for labels, whoosh on whips, sparkle on magic). Master around -14 LUFS.

## 9. New reference clips

Drop mp4s in `references/` (git-ignored), run `python3 -I scripts/analyze_refs.py`, study
`analysis/*/keyframes` and `transitions`, extract consecutive-frame strips with ffmpeg for acting
details, and update `docs/DESIGN_BIBLE.md` (§1 fingerprint, §2 palette) and `tokens.ts`.

## File map
- `docs/DESIGN_BIBLE.md`: the style; `docs/CRITIC_RUBRIC.md`: the taste rubric
- `src/style/tokens.ts`: palette, springs, fps; `src/lib/anim.ts`: spr, tween, keys, noise, easing
- `src/components/character/`: rig (`Character.tsx`), acting engine (`acting.ts`), types
- `src/components/camera/Camera.tsx`: multiplane camera, DOF, motion blur
- `src/components/transitions/Film.tsx`: shot compositor + transitions
- `src/components/fx/fx.tsx`: Motes, Finish (grain+vignette), LightShaft, Glow, Flame
- `src/components/NameLabel.tsx`: lowercase label + drawn arrow
- `src/sets/*`, `src/components/props/props.tsx`: sets and props
- `scripts/stills.mjs`: bundle once, render many stills; `scripts/render.mjs`: glitch-free parallel render;
  `scripts/critic.py`: automated critic
