// Join rendered segments (in frame order) and mux the narration:
//   node scripts/assemble.mjs <segDir> <audio> <out.mp4> [totalFrames]
// Checks that segments tile the frame range with no gap or overlap, then concatenates them
// losslessly and adds the audio as AAC 256k (video stream copied).
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [segDir, audio, out, totalArg] = process.argv.slice(2);
if (!segDir || !audio || !out) {
  console.error("usage: node scripts/assemble.mjs <segDir> <audio> <out.mp4> [totalFrames]");
  process.exit(1);
}
const segs = fs
  .readdirSync(segDir)
  .map((f) => /^seg_(\d+)_(\d+)\.mp4$/.exec(f))
  .filter(Boolean)
  .map((m) => ({ file: m[0], a: Number(m[1]), b: Number(m[2]) }))
  .sort((x, y) => x.a - y.a);
let next = 0;
for (const s of segs) {
  if (s.a !== next) throw new Error(`segments do not tile: expected frame ${next}, got ${s.file}`);
  next = s.b + 1;
}
if (totalArg && next !== Number(totalArg)) throw new Error(`segments end at ${next}, expected ${totalArg}`);
const list = path.resolve(segDir, "list.txt");
fs.writeFileSync(list, segs.map((s) => `file '${s.file}'`).join("\n"));
execFileSync(
  "ffmpeg",
  ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", path.resolve(out)],
  { stdio: "inherit" },
);
console.log(`${out}: ${segs.length} segments, ${next} frames`);
