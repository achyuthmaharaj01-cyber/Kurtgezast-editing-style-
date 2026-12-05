// Bundle once, render many stills: node scripts/stills.mjs <CompId> <outPrefix> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const [comp, prefix, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: comp, browserExecutable: "/opt/pw-browsers/chromium" });
for (const fr of frames) {
  const out = `${prefix}_${String(fr).padStart(4, "0")}.png`;
  await renderStill({ serveUrl, composition, frame: Number(fr), output: out, browserExecutable: "/opt/pw-browsers/chromium", chromiumOptions: { gl: "angle" } });
  console.log(out);
}
