// Render one frame range of a long composition (muted) as a segment, with N separate browsers:
//   node scripts/render_range.mjs <CompId> <outDir> <firstFrame> <lastFrame> [workers=4] [crf=16]
// Writes <outDir>/seg_<first>_<last>.mp4. Long films are rendered segment by segment (so finished
// chapters can render while later ones are still being made) and joined + muxed with
// scripts/assemble.mjs. Segment edges must sit inside a shot, not inside a transition... any frame
// is fine technically (frames are pure functions of the frame number), this is only for re-renders.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [comp, outDir, aArg, bArg, workersArg = "4", crfArg = "16"] = process.argv.slice(2);
if (!comp || !outDir || aArg === undefined || bArg === undefined) {
  console.error("usage: node scripts/render_range.mjs <CompId> <outDir> <first> <last> [workers] [crf]");
  process.exit(1);
}
const workers = Number(workersArg);
const crf = Number(crfArg);
const browserExecutable = "/opt/pw-browsers/chromium";
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
const first = Number(aArg);
const last = Math.min(Number(bArg), composition.durationInFrames - 1);
const total = last - first + 1;
fs.mkdirSync(outDir, { recursive: true });
const name = `seg_${String(first).padStart(6, "0")}_${String(last).padStart(6, "0")}`;
const tmp = path.resolve(outDir, `.chunks-${name}`);
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

const size = Math.ceil(total / workers);
const ranges = [];
for (let i = 0; i < workers; i++) {
  const a = first + i * size;
  const b = Math.min(last, a + size - 1);
  if (a <= b) ranges.push([a, b]);
}
const done = new Array(ranges.length).fill(0);
let lastLog = 0;
const report = () => {
  const n = done.reduce((s, x) => s + x, 0);
  if (Date.now() - lastLog > 30000 || n === total) {
    lastLog = Date.now();
    console.log(`${name}: ${n}/${total} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }
};

await Promise.all(
  ranges.map(([a, b], i) =>
    renderMedia({
      serveUrl,
      composition,
      codec: "h264",
      crf,
      muted: true,
      frameRange: [a, b],
      concurrency: 1,
      outputLocation: path.join(tmp, `chunk_${String(i).padStart(2, "0")}.mp4`),
      browserExecutable,
      chromiumOptions: { gl: "angle" },
      imageFormat: "png",
      timeoutInMilliseconds: 120000,
      onProgress: ({ renderedFrames }) => {
        done[i] = renderedFrames;
        report();
      },
    }),
  ),
);
const list = path.join(tmp, "list.txt");
fs.writeFileSync(list, ranges.map((_, i) => `file 'chunk_${String(i).padStart(2, "0")}.mp4'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", path.resolve(outDir, `${name}.mp4`)]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${name}.mp4: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
