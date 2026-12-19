// Glitch-free parallel render: node scripts/render.mjs <CompId> <out.mp4> [workers=4] [crf=16]
//
// Why: Remotion's --concurrency N renders N tabs inside ONE Chromium; with heavy SVG + filters
// some frames were captured as tiled/partial rasters (single-frame "pops"). N separate browsers,
// each with concurrency 1, are clean. We bundle once, render N frame ranges in parallel (each
// renderMedia call launches its own browser), then join the chunks losslessly with ffmpeg.
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [comp, out, workersArg = "4", crfArg = "16"] = process.argv.slice(2);
if (!comp || !out) {
  console.error("usage: node scripts/render.mjs <CompId> <out.mp4> [workers] [crf]");
  process.exit(1);
}
const workers = Number(workersArg);
const crf = Number(crfArg);
const browserExecutable = "/opt/pw-browsers/chromium";
const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable });
const total = composition.durationInFrames;
const tmp = path.resolve(path.dirname(out), `.chunks-${comp}`);
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

const size = Math.ceil(total / workers);
const ranges = [];
for (let i = 0; i < workers; i++) {
  const a = i * size;
  const b = Math.min(total - 1, a + size - 1);
  if (a <= b) ranges.push([a, b]);
}
const done = new Array(ranges.length).fill(0);
const report = () => process.stdout.write(`\r${done.reduce((s, x) => s + x, 0)}/${total} frames`);

await Promise.all(
  ranges.map(([a, b], i) =>
    renderMedia({
      serveUrl,
      composition,
      codec: "h264",
      crf,
      frameRange: [a, b],
      concurrency: 1,
      outputLocation: path.join(tmp, `chunk_${String(i).padStart(2, "0")}.mp4`),
      browserExecutable,
      chromiumOptions: { gl: "angle" },
      imageFormat: "png",
      onProgress: ({ renderedFrames }) => {
        done[i] = renderedFrames;
        report();
      },
    }),
  ),
);
const list = path.join(tmp, "list.txt");
fs.writeFileSync(list, ranges.map((_, i) => `file 'chunk_${String(i).padStart(2, "0")}.mp4'`).join("\n"));
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", "-movflags", "+faststart", path.resolve(out)]);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`\n${out}: ${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s`);
