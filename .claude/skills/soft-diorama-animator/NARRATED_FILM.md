# Narrated film pipeline (voiceover → finished mp4)

This is the production path used for the 12-minute Buffett film (`src/films/buffett/`). Copy its
files as the starting point for a new film (`src/films/<slug>/`), then replace the content.
Everything here is at 60 fps; frame = seconds × 60.

## 1. Inputs and alignment

1. Put the voiceover in `public/<slug>/voice.wav`. Convert it if needed:
   ```bash
   ffmpeg -i voice.mp3 -ar 48000 -ac 1 public/<slug>/voice.wav
   ```
   `public/<slug>/*.wav` is git-ignored, so keep the user's original file safe.
2. Save the exact narration as `src/films/<slug>/script.txt`. Separate paragraphs with a blank line.
3. Align with speech-recognition anchors (`pip install pocketsphinx`; its model ships in the wheel):
   ```bash
   python3 -I scripts/align_asr.py src/films/<slug>/script.txt public/<slug>/voice.wav src/films/<slug>/timing.json
   ```
   It matches the script to recognised words, so it doesn't drift when numbers are read
   differently or the read is fast. It warns when the voice ends before the script: that means
   the voiceover is incomplete, so ask the client for the full file (creative director gate 0).
   `scripts/align.py` (pause-based, no recognition) is the fallback; it can drift on fast reads.
   Spot-check a few sentences by ear against the stills.
4. `tl.ts` (copy it) exposes `SENT` and a per-shot helper `T`:
   - `T.s(k)` and `T.e(k)` give the shot-local start and end frame of sentence k.
   - `T.find(k, "word")` gives the shot-local frame of a word in that sentence.

   **Key every event to a word** (`at={T.find(37, "buying") - 4}`), never to a hard-coded frame.
   Then a retimed voiceover moves everything with it.
5. **Trimming the audio later** (the client asks to "cut 11:13–11:18"):
   - Cut `voice.wav` with ffmpeg (`atrim` + `concat`).
   - In `timing.json`, shift every later time by the cut length.
   - Collapse a fully cut sentence to zero length (`start = end`) instead of deleting it, so
     sentence indices stay stable.
   - Remove that sentence's visuals.
   - Remember that the client's later timestamps were measured on the old cut.

## 2. Shots and chapters

- A shot is a `BShot` (`shot.tsx`) with these fields:
  - `id`;
  - `first`: the index of its first sentence;
  - `render(f, T)`;
  - optional `trans`: the transition *into* the shot, built from the previous shot's `T`.
- Chapters `ch1.tsx … ch8.tsx` each export a shot list. `BuffettFilm.tsx` concatenates them.
- Each transition is centred on the pause between sentence `first-1` and `first`.
- `BUFFETT_FRAMES` = audio length + a 110-frame tail. Register the film in `src/Root.tsx` with that duration.
- Plan the shot list first in `films/<slug>/PLAN.md`:
  - about 30–45 shots for 12 minutes;
  - a new set or a major camera move every 10–25 s;
  - a visual change every ≤ 2.5 s.
- Camera: `moves([at(f, wx, wy, z, dur?), ...])`.
  - `at` centres world point (wx, wy) at zoom z, easing over `dur` frames (default 54).
  - Between framings the camera keeps drifting, so it is never locked.
  - Add a framing to the shot's `...K` function on a key word.
  - `scr(k, f, wx, wy, depth)` gives the screen position of a world point (labels, anchors).
- Layers: sky 0.06, far 0.45, wall 0.85, room or street 1, air 1.05. Characters go on depth 1.
  - Head centre = `headAt(x, y, scale)`, which is y − 252·scale for adults and y − 196·scale for children.
  - Head radius is about 52·scale.
- Screen-space text goes in `<Overlay>` (from `sets.tsx`). It is marked `data-overlay` for the audit.
  World text (signs, boards, cards) goes in a layer, so it moves with the set.

## 3. On-screen words (see TASTE_NOTES.md for the client rules)

| Need | Component | Notes |
|---|---|---|
| Caption / title | `BigText` (`info.tsx`) | `at`/`out` frames. Size 64–110 at y 100–220, or in clear wall space. `plate` adds a dark backing on light busy backgrounds. |
| Word inside a card, sign, board, calendar | `FitText` | `w` = inner width of the container minus padding. It shrinks the font until the text fits. For wrapped sentences, case the first line and pass `noCase` to the rest. |
| Name of a person | `Tag` (`sets.tsx`) → `NameLabel` | `{...headAt(x, y, scale)}`, `dx`/`dy` = label offset (screen px), `r` = gap from the head. The arrow is a round hook ending beside the head. Put the label below or beside, never over another head. |
| Number that counts | `Counter` | `format` with `fmtMoney`. Give it its own clear spot; never over a sign. |
| Chart | `LineChart`, `Bars` | Labels are clamped inside the board. Hand one chart to the next with a ≥ 30-frame opacity crossfade. |
| Stamp | `Pop` + `Stamp` | `from` ≤ 1.6, `cfg={SPR.snap}`. It lands on empty space or its object, never on words or hands. |
| Appear / disappear | `Pop` | `out` = exit frame. The exit is 12 frames so captions in the same place never crossfade. Start the next caption ≥ 8 frames after the previous `out`. |

`caseText` capitalises the first letter and known names. Add every new proper noun (people,
companies, places, titles) to its `PROPER` list in `src/style/caseText.ts`, multi-word names first.
`Stamp` and the business props (cheque, certificate, newspaper, ledger) are in
`src/components/props/biz.tsx`.

## 4. Characters and props

- Cast lives in `cast.ts` (`CharacterDesign`). Older versions of the same person share a design
  with changed hair, glasses and suit. Preview the cast on the `BuffettCast` composition
  (`CastSheet.tsx`).
- Acting is keyed to words: `talk` ranges = the sentences the character speaks. Change the expression
  and gesture on key words.
- Hand props: `rightProp` renders on the screen-right hand. To hold a prop up (an umbrella, a sign),
  add a gesture whose forearm is raised (`acting.ts`, e.g. `brolly: [R(9, 6), R(28, 132, "fist", 0)]`).
  Keep the prop beside the face, not over it.
- Vehicles: put the driver inside with `DRIVER` offsets, and scale them so the whole face shows in the window.

## 5. Sets need micro-detail

Plain walls read as unfinished. Use the kit (`src/sets/kit.tsx`):
- `RoomWall`: wallpaper pattern, cornice and dentils, picture rail, wainscot, skirting.
- Something on each wall: a `Window`, `Frame` (painting or certificate), `Shelf` with items, or a
  board.
- Street, outdoor and background detail:
  - `Street`: kerb joints, drains, manholes.
  - `Skyline`: lit sides, water towers, antennas.
  - `Sky`: birds.
  - `Hills`: ridge trees.

Never put readable words on a wall where captions will appear. Leave clear wall space for the
captions you plan.

## 6. Rendering a long film

1. Stills while building: `node scripts/stills.mjs BuffettFilm out/x/s <frames...>`, then
   `python3 -I scripts/sheet.py out/x/sheet.jpg out/x/s_*.png`.
2. Overlap audit: `node scripts/audit.mjs BuffettFilm out/audit.json 30` (SKILL.md §7). It must be clean.
3. Full render in four background segments at about 8 frames/s on 4 cores. 43k frames take about 90 min.
   Run them with `run_in_background`, not a monitor that prints every progress line:
   ```bash
   node scripts/render_range.mjs BuffettFilm out/segs 0 10799 4 16
   ```
   Repeat for 10800–21599, 21600–32399 and 32400–end.
4. Audio:
   - Dump the transition timeline:
     ```bash
     npx esbuild scripts/trans_dump.tsx --bundle --platform=node --outfile=out/trans_dump.cjs --log-level=error
     ```
     ```bash
     node out/trans_dump.cjs > out/trans.json
     ```
   - Build the SFX track:
     ```bash
     python3 scripts/sfx_track.py out/trans.json out/sfx.wav
     ```
   - Mix with the voice:
     ```bash
     ffmpeg -i public/<slug>/voice.wav -i out/sfx.wav -filter_complex "[0:a][1:a]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.97:level=false" -ar 48000 -c:a pcm_s16le public/<slug>/mix.wav
     ```
   - Target -14 LUFS integrated. Check it with:
     ```bash
     ffmpeg -nostats -i public/<slug>/mix.wav -af loudnorm=print_format=summary -f null -
     ```
5. Assemble the master:
   ```bash
   node scripts/finalize.mjs out/segs - public/<slug>/mix.wav out/<slug>.mp4 <totalFrames> 18 medium
   ```
6. Creative director (gate 6, see `CREATIVE_DIRECTOR.md`):
   ```bash
   python3 -I scripts/director.py out/<slug>.mp4 --trans out/trans_<slug>.json --timing src/films/<slug>/timing.json --audit out/audit.json --mix public/<slug>/mix.wav --out critique/<slug>_gN
   ```
7. **Patches:** after a fix, re-render only the changed ranges into `out/patch/` with `render_range.mjs`.
   - Map a frame to its shot with `out/trans.json`.
   - A changed camera framing changes the rest of that shot, so re-render to the shot's end.
   - Run `finalize.mjs out/segs out/patch ...` again. Patches must not overlap each other.
8. Delivery:
   ```bash
   ffmpeg -i out/<slug>.mp4 -c:v libx264 -crf 21 -preset slow -pix_fmt yuv420p -c:a copy -movflags +faststart out/<slug>_delivery.mp4
   ```
   Check the frame count with ffprobe, then send the file with `SendUserFile` (`display: attach`).
9. Log the generation in `critique/LOG.md`, then commit and push. `out/` is git-ignored.

## 7. Applying a client's revision list

Clients send timestamped notes ("00:36 the date is going out of the calendar").
1. Turn the list into a checklist. A note's frame = timestamp × 60, shifted if the audio was trimmed.
2. Find the code with `grep -n "<caption text>" src/films/<slug>/*.tsx`. Captions are stored lower case;
   `caseText` capitalises them.
3. Make bulk edits with a small Python script: a list of (old, new) replacements, each asserting
   `count == 1`. Save it in the scratchpad.
4. Render stills at every noted timestamp, plus frames on either side. Tick each note off on the
   contact sheet.
5. Run the overlap audit again. Moving one thing often creates a new collision.
6. Full render, critic, delivery. Tell the client which interpretive choices you made.
