// Print a film's transition timeline as JSON (input for scripts/sfx_track.py, and handy for
// mapping a frame number to its shot). For a new film, change the import to that film's module.
//   npx esbuild scripts/trans_dump_elon.tsx --bundle --platform=node --outfile=out/trans_dump_elon.cjs --log-level=error
//   node out/trans_dump.cjs > out/trans.json
import { SHOTS, ELON_STARTS, ELON_TRANS, ELON_FRAMES } from "../src/films/elon/ElonFilm";

console.log(
  JSON.stringify({
    total: ELON_FRAMES,
    trans: ELON_TRANS.map((t, i) => ({ type: t.type, start: ELON_STARTS[i + 1], dur: t.dur, to: SHOTS[i + 1].id })),
  }),
);
