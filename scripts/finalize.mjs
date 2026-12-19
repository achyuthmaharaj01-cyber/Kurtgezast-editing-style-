// Build the delivery file from rendered segments plus optional re-rendered patch ranges.
//   node scripts/finalize.mjs <segDir> <patchDir|-> <audio> <out.mp4> <totalFrames> [crf=18] [preset=medium]
// segDir holds seg_<a>_<b>.mp4 files (inclusive frame numbers) that tile 0..total-1.
// patchDir holds seg_<a>_<b>.mp4 files that replace those frames (rendered after a fix, so a
// small fix never needs a whole segment re-rendered). The timeline is cut into pieces (base
// minus patches), each piece is trimmed frame-exactly and encoded with identical x264 settings,
// then the pieces are concatenated losslessly and the audio is muxed as AAC 256k.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [segDir, patchDir, audio, out, totalArg, crfArg = "18", preset = "medium"] = process.argv.slice(2);
if (!segDir || !patchDir || !audio || !out || !totalArg) {
  console.error("usage: node scripts/finalize.mjs <segDir> <patchDir|-> <audio> <out.mp4> <totalFrames> [crf] [preset]");
  process.exit(1);
}
const total = Number(totalArg);
const list = (dir) =>
  dir === "-" || !fs.existsSync(dir)
    ? []
    : fs
        .readdirSync(dir)
        .map((f) => /^seg_(\d+)_(\d+)\.mp4$/.exec(f))
        .filter(Boolean)
        .map((m) => ({ file: path.resolve(dir, m[0]), a: Number(m[1]), b: Number(m[2]) }))
        .sort((x, y) => x.a - y.a);

const base = list(segDir);
let next = 0;
for (const s of base) {
  if (s.a !== next) throw new Error(`segments do not tile: expected frame ${next}, got ${s.file}`);
  next = s.b + 1;
}
if (next !== total) throw new Error(`segments end at ${next}, expected ${total}`);
const patches = list(patchDir);
for (let i = 1; i < patches.length; i++)
  if (patches[i].a <= patches[i - 1].b) throw new Error(`patches overlap: ${patches[i - 1].file} / ${patches[i].file}`);

// owner of every frame: patch if one covers it, else base
const pieces = [];
const push = (src, a, b) => {
  const p = pieces[pieces.length - 1];
  if (p && p.src === src && p.b + 1 === a) p.b = b;
  else pieces.push({ src, a, b });
};
for (let f = 0; f < total; ) {
  const pt = patches.find((p) => f >= p.a && f <= p.b);
  if (pt) {
    push(pt, f, pt.b);
    f = pt.b + 1;
    continue;
  }
  const bs = base.find((s) => f >= s.a && f <= s.b);
  const np = patches.find((p) => p.a > f);
  const end = Math.min(bs.b, np ? np.a - 1 : Infinity);
  push(bs, f, end);
  f = end + 1;
}

const tmp = fs.mkdtempSync(path.join(path.dirname(path.resolve(out)), ".finalize-"));
const enc = ["-c:v", "libx264", "-crf", crfArg, "-preset", preset, "-pix_fmt", "yuv420p", "-r", "60", "-x264-params", "keyint=240:min-keyint=1"];
const jobs = pieces.map((p, i) => ({ ...p, out: path.join(tmp, `p_${String(i).padStart(3, "0")}.mp4`) }));
const par = Math.max(1, Math.min(4, os.cpus().length));
const t0 = Date.now();
let idx = 0;
const { spawn } = await import("node:child_process");
const run = (j) =>
  new Promise((res, rej) => {
    const s = j.a - j.src.a;
    const e = j.b - j.src.a + 1;
    const pr = spawn("ffmpeg", ["-v", "error", "-y", "-i", j.src.file, "-vf", `trim=start_frame=${s}:end_frame=${e},setpts=PTS-STARTPTS`, "-an", ...enc, j.out]);
    pr.stderr.on("data", (d) => process.stderr.write(d));
    pr.on("close", (c) => (c === 0 ? res() : rej(new Error(`ffmpeg failed on ${j.out}`))));
  });
await Promise.all(
  Array.from({ length: par }, async () => {
    while (idx < jobs.length) {
      const j = jobs[idx++];
      await run(j);
      console.log(`piece ${path.basename(j.out)} frames ${j.a}-${j.b} from ${path.basename(j.src.file)} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
  }),
);
// every piece must have exactly the frames it owns
for (const j of jobs) {
  const n = Number(
    execFileSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", j.out]).toString().trim(),
  );
  if (n !== j.b - j.a + 1) throw new Error(`${j.out}: ${n} frames, expected ${j.b - j.a + 1}`);
}
const lst = path.join(tmp, "list.txt");
fs.writeFileSync(lst, jobs.map((j) => `file '${j.out}'`).join("\n"));
execFileSync(
  "ffmpeg",
  ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-i", audio, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", path.resolve(out)],
  { stdio: "inherit" },
);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${out}: ${pieces.length} pieces (${patches.length} patches), ${total} frames, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
