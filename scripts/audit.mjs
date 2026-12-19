// Layout audit: renders every Nth frame with inputProps {audit: true} and collects what
// src/components/OverlapAudit.tsx reports (text over text, text over a head, text cut by the edge).
//   node scripts/audit.mjs <CompId> <out.json> [everyNth=30] [first=0] [last=end] [workers=4]
import { bundle } from "@remotion/bundler";
import { renderFrames, selectComposition } from "@remotion/renderer";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [comp, outFile, nArg = "30", aArg = "0", bArg, wArg = "4"] = process.argv.slice(2);
const every = Number(nArg);
const browserExecutable = "/opt/pw-browsers/chromium";
const inputProps = { audit: true };
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable, inputProps });
const first = Number(aArg);
const last = bArg ? Math.min(Number(bArg), composition.durationInFrames - 1) : composition.durationInFrames - 1;
const frames = [];
for (let f = first; f <= last; f += every) frames.push(f);
const workers = Number(wArg);
const found = [];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "audit-"));
const t0 = Date.now();
let done = 0;
await Promise.all(
  Array.from({ length: workers }, async (_, w) => {
    const mine = frames.filter((_, i) => i % workers === w);
    // one renderFrames call per frame keeps each worker to its own browser
    for (const f of mine) {
      await renderFrames({
        serveUrl, composition, inputProps, browserExecutable, concurrency: 1,
        frameRange: [f, f], imageFormat: "jpeg", jpegQuality: 10,
        outputDir: path.join(tmp, String(w)),
        chromiumOptions: { gl: "angle" },
        onStart: () => {}, onFrameUpdate: () => {},
        onBrowserLog: (log) => {
          const t = log.text || "";
          if (t.startsWith("AUDIT ")) found.push(JSON.parse(t.slice(6)));
        },
      });
      done++;
      if (done % 50 === 0) console.log(`${done}/${frames.length} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
  }),
);
const seen = found.length;
found.sort((a, b) => a.frame - b.frame);
const bad = found.filter((x) => x.issues.length);
fs.writeFileSync(outFile, JSON.stringify(bad, null, 1));
fs.writeFileSync(outFile.replace(/\.json$/, ".all.json"), JSON.stringify(found));
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${bad.length} frames with issues; ${seen} of ${frames.length} frames reported -> ${outFile}`);
