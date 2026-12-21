# Soft-diorama video studio

This repo makes narrated cartoon explainer videos in one house style: big-eyed outline-free
characters, layered diorama sets, Poppins captions, 60 fps and zero hard cuts. It uses Remotion
(React + SVG).

**For any video work, use the `soft-diorama-animator` skill** (`.claude/skills/soft-diorama-animator/`):
- `SKILL.md`: rules, engine APIs and the critique loop;
- `NARRATED_FILM.md`: voiceover → aligned shots → segment render → mix → delivery;
- `TASTE_NOTES.md`: the client's own rules from past revisions. Read it before writing any caption.

Key facts:
- Worked examples: `src/films/buffett/` (a 12-minute narrated film) and `src/films/clockmaker/` (a short).
- Style: `docs/DESIGN_BIBLE.md`. Review: a strict creative director signs off every stage
  (`.claude/skills/soft-diorama-animator/CREATIVE_DIRECTOR.md`, `docs/DIRECTOR_RUBRIC.md`,
  `scripts/director.py`, `scripts/audit.mjs` for overlaps).
- Fresh container:
  ```bash
  npm ci
  ```
  ```bash
  pip install -q opencv-python-headless scikit-learn pillow numpy
  ```
  Chromium is at `/opt/pw-browsers/chromium`.
- `out/`, `references/` and `public/*/*.wav` are git-ignored. Renders and voiceovers are not in
  git, so ask the user for the voiceover again in a new session.
- Original characters only. No real logos. Every name, date and number on screen must be verified.
