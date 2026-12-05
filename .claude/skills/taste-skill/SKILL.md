---
name: taste-skill
description: Art-direction guardrails for this repo's Remotion cartoon explainer style (soft-shaded, cut-paper, no outlines, camera-bridged cuts). Use before writing or changing any scene, rig, camera, transition, colour or timing code in src/, before every render, and when reviewing a render or logging an iteration in ITERATION_LOG.md. Enforces the measured rules in DESIGN_BIBLE.md and src/style/tokens.ts with a static linter and a render auditor.
---

# taste-skill

The taste of this project is **measured**, not invented: every rule traces to the reference
analysis in `analysis/` (see `analysis/AUDIT.md`). This skill keeps the code and the renders
inside those measurements and blocks generic "AI explainer" output.

Sources of truth, in order:
1. `src/style/tokens.ts`: values (tagged [M] measured, [D] derived, [C] choice)
2. `DESIGN_BIBLE.md`: rules, recipes, the Zero-Slop checklist
3. `analysis/`: the reference frames themselves (heroes, bursts, overview sheets)
4. `.claude/skills/taste-skill/benchmarks.json`: reference ranges the auditor compares against

## Hard guardrails (a violation is a FAIL)

| # | guardrail | enforced by |
|---|---|---|
| G1 | **No dead cuts.** Every cut inside a section is a 1-frame camera-bridged cut (camera moving on both sides). Visible transitions (zoom-through, foreground wipe, flubber morph) only at section boundaries. | audit: `no dead cuts`, `visible transitions only at section changes` |
| G2 | **No flat unshaded shapes.** Every filled shape gets a same-hue shade or highlight via `shade()` / `lift()` / `RAMP`. Raw SVG shapes only inside `src/components/{primitives,rigs,world}/`. | lint: `flat-shape`, `unshaded-file`; review |
| G3 | **No linear tweens** on characters or objects: `spring()` with `SPRINGS.*` or `interpolate()` with `EASE.*`. `Easing.linear` only for camera drift inside `CameraRig`. | lint: `linear-tween`, `uneased-interpolate` |
| G4 | **No static dead frames.** No run of fully static frames over 18 f @60. Held poses drift, blink and shift pupils. | audit: `longest fully static run` |
| G5 | **No generic stock-vector layouts**: no centred title cards, lower-thirds, bullet lists, icon grids, flat corporate people, isometric scenes, emoji. | review (checklist §10 Anti-generic) |
| G6 | **No `#000`, no `#FFF`**; darkest values tinted, highlights off-white. No colour literals outside `src/style/`. | lint: `pure-black-white`, `hex-outside-tokens`, `rgb-outside-tokens`; audit: pure black/white share |
| G7 | **No outlines.** Edges by value contrast; tonal interior lines only. | audit: `outline ratio` |
| G8 | **Saturation budget**: chroma > 50 on ≤ 6 % of a typical frame. | audit: `chroma>50 share` |
| G9 | **Grain off; glow and blur only on emissive sources and light shafts.** | lint: `grain`, `decorative-blur`; audit: grain std |
| G10 | **Original content only.** No reference character, costume, face, story or location is reproduced, renamed or traced. | review |
| G11 | **Deterministic renders**: no `Math.random`, use `random(seed)`. | lint: `nondeterministic` |

Soft targets (WARN when outside): shot median 82–158 f, ≥ 84 % moving shots, zoom 1.2–2.9 %/s,
pan 17–31 px/s, same move on consecutive shots ≤ 15 %, characters on twos (hold share 0.14–0.42),
vignette per mood.

## Procedure

### Before writing scene code
1. Read the relevant section of `DESIGN_BIBLE.md` and the tokens you will use. Never type a number
   that exists as a token.
2. Look at the matching reference: `analysis/<clip>/hero/` for colour and construction,
   `analysis/<clip>/bursts/*/sheet.jpg` for timing. Decide what you take from it (craft) and what
   must be different (content).
3. Pick one mood per scene (`MOODS`), the camera move for each shot (flip direction across cuts),
   and mark the section boundaries in the timeline.

### Before every render
```bash
python3 -I .claude/skills/taste-skill/scripts/taste_lint.py
```
```bash
npx tsc --noEmit
```
Both must be clean. A `// taste-ok: <reason>` suppression needs a real reason and is reviewed.

### After a render
1. Stills at the frames that matter (a hold, a gesture apex, both sides of every cut):
   ```bash
   npx remotion still <CompId> out/stills/<name>-<frame>.png --frame=<frame>
   ```
2. Audit the video (pass the section boundaries when there are any):
   ```bash
   python3 -I .claude/skills/taste-skill/scripts/taste_audit.py out/<video>.mp4 --timeline out/<video>.timeline.json
   ```
3. Compare stills side by side with the closest reference hero (same mood, similar shot size).
   Score the rubric below.
4. Append an entry to `ITERATION_LOG.md` (template below) with the **top 3 weaknesses**, each
   tied to evidence (audit line, still path, reference path).
5. Patch the cause, not the symptom: a wrong value goes into `tokens.ts`; a missing rule goes into
   `DESIGN_BIBLE.md`; a recurring mistake becomes a new guardrail here or a lint/audit check.
   Re-render and repeat until no FAIL remains and the rubric average is ≥ 2.5.

## Rubric (score each 0–3 against the reference)

| dimension | 3 = matches the reference | 0 = generic |
|---|---|---|
| Art construction | soft-gradient characters, faceted sets, no outlines, contact shadows | flat vector shapes, outlines, clip-art |
| Colour | mood palette, same-hue shadows, tinted darks, accents small | saturated defaults, grey/black shadows |
| Character design | proportions within tokens, fused eyes, lids/brows carry emotion | generic mascot, separate dot eyes, nose |
| Acting | pose-to-pose, eyes lead, one-frame face swaps, never frozen | puppet sliding, constant motion or dead holds |
| Kinematics | limbSnap timing, 4–8 f follow-through, on twos | linear or floaty, everything on ones |
| Camera | constant slow drift, never starts/stops on screen, flips across cuts | locked-off, or fast moves that start and stop |
| Transitions | camera-bridged cuts; custom transitions only at sections | dissolves/wipes everywhere, or dead cuts |
| Typography | lowercase heavy label, curved arrow, cut-on, empty-space placement | captions, bullets, animated type |
| Sync | cuts near narration pauses; SFX under the voice | cuts ignore the voice; loud SFX |

## ITERATION_LOG.md entry template

```markdown
## Iteration N — YYYY-MM-DD — <composition / commit>
Audit: PASS|WARN|FAIL (fails: …)   Rubric: art _/3, colour _/3, character _/3, acting _/3,
kinematics _/3, camera _/3, transitions _/3, type _/3, sync _/3 (avg _)

Top 3 weaknesses
1. <what> — evidence: <audit line / out/stills/... vs analysis/...> — cause: <token/rule/code>
2. …
3. …

Patches
- tokens.ts: …
- DESIGN_BIBLE.md: …
- taste-skill: …
```

## Maintenance
- Regenerate the benchmarks after re-running the forensic extraction:
  `python3 -I .claude/skills/taste-skill/scripts/build_benchmarks.py`
- The auditor was calibrated on the references themselves: all four reference clips audit as PASS/WARN,
  except one dead cut in 1205_15 (G1 is our policy and deliberately stricter than the references). If you tighten a threshold, re-check that a reference clip still passes
  (`taste_audit.py references/<clip>.mp4`, needs the source videos in `references/`).
