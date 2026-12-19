// Print a film's transition timeline as JSON (input for scripts/sfx_track.py, and handy for
// mapping a frame number to its shot). For a new film, change the import to that film's module.
//   npx esbuild scripts/trans_dump_altman.tsx --bundle --platform=node --outfile=out/trans_dump_elon.cjs --log-level=error
//   node out/trans_dump.cjs > out/trans.json
import { SHOTS, ALTMAN_STARTS, ALTMAN_TRANS, ALTMAN_FRAMES } from "../src/films/altman/AltmanFilm";

console.log(
  JSON.stringify({
    total: ALTMAN_FRAMES,
    trans: ALTMAN_TRANS.map((t, i) => ({ type: t.type, start: ALTMAN_STARTS[i + 1], dur: t.dur, to: SHOTS[i + 1].id })),
  }),
);
