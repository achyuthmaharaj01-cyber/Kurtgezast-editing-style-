// Print a film's transition timeline as JSON (input for scripts/sfx_track.py, and handy for
// mapping a frame number to its shot). For a new film, change the import to that film's module.
//   npx esbuild scripts/trans_dump.tsx --bundle --platform=node --outfile=out/trans_dump.cjs --log-level=error
//   node out/trans_dump.cjs > out/trans.json
import { SHOTS, BUFFETT_STARTS, BUFFETT_TRANS, BUFFETT_FRAMES } from "../src/films/buffett/BuffettFilm";

console.log(
  JSON.stringify({
    total: BUFFETT_FRAMES,
    trans: BUFFETT_TRANS.map((t, i) => ({ type: t.type, start: BUFFETT_STARTS[i + 1], dur: t.dur, to: SHOTS[i + 1].id })),
  }),
);
