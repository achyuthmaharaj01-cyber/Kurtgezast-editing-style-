// Print a film's transition timeline as JSON (input for scripts/sfx_track.py, and handy for
// mapping a frame number to its shot). For a new film, change the import to that film's module.
//   npx esbuild scripts/trans_dump_jensen.tsx --bundle --platform=node --outfile=out/trans_dump_jensen.cjs --log-level=error
//   node out/trans_dump.cjs > out/trans.json
import { SHOTS, JENSEN_STARTS, JENSEN_TRANS, JENSEN_FRAMES } from "../src/films/jensen/JensenFilm";

console.log(
  JSON.stringify({
    total: JENSEN_FRAMES,
    trans: JENSEN_TRANS.map((t, i) => ({ type: t.type, start: JENSEN_STARTS[i + 1], dur: t.dur, to: SHOTS[i + 1].id })),
  }),
);
