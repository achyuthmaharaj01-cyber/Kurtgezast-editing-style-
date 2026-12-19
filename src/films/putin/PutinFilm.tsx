// "Vladimir Putin: The Entire History": 294 storyboard beats (films/putin/STORYBOARD.md) cut to the
// voiceover. Unlike the house films this one is cut like the reference: ~84% hard cuts, with
// dissolves for time skips and mood, globe fly-ins for geography and composition match cuts.
import React from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { OverlapAudit } from "../../components/OverlapAudit";
import { Finish } from "../../components/fx/fx";
import { InfoDefs } from "../../components/info";
import { E, clamp, tween } from "../../lib/anim";
import { FONT } from "../../style/tokens";
import { AUDIO_SEC, BEATS, fr, makeT } from "./tl";
import { BeatFn, Beats } from "./beat";
import { CHAPTER_BEATS } from "./chapters";

export const TAIL = 110;
export const PUTIN_FRAMES = Math.max(fr(AUDIO_SEC) + TAIL, BEATS[BEATS.length - 1].t1);

const DISSOLVE = 30;
const GLOBE = 24;

const REG: Beats = CHAPTER_BEATS;

const Placeholder: BeatFn = (lf, { id }) => {
  const b = BEATS.find((x) => x.id === id)!;
  return (
    <AbsoluteFill style={{ background: "#2A2D38", color: "#EEE", fontFamily: FONT, padding: 80, fontSize: 42 }}>
      <div style={{ fontWeight: 700, fontSize: 64 }}>
        {b.id} · {b.scale} · {b.set}
      </div>
      <div style={{ marginTop: 30, opacity: 0.8 }}>{b.vo}</div>
      <div style={{ marginTop: 30, opacity: 0.5 }}>{Math.round(lf)}</div>
    </AbsoluteFill>
  );
};

/** In and out windows of each beat (frames, global). */
export const WINDOWS = BEATS.map((b, i) => {
  const next = BEATS[i + 1];
  const inPad = b.trans === "DISSOLVE" ? DISSOLVE / 2 : b.trans === "GLOBE" ? GLOBE / 2 : 0;
  const outPad = next ? (next.trans === "DISSOLVE" ? DISSOLVE / 2 : next.trans === "GLOBE" ? GLOBE / 2 : 0) : 0;
  return { a: b.t0 - inPad, b: b.t1 + outPad, inPad };
});

/** Global frames of every hard cut (CUT, MATCH, SNAP): the planned-cut list for the director. */
export const PLANNED_CUTS = BEATS.slice(1).filter((b) => ["CUT", "MATCH", "SNAP"].includes(b.trans)).map((b) => b.t0);

const missing = BEATS.filter((b) => !REG[b.id]).map((b) => b.id);
if (missing.length && missing.length < BEATS.length) console.warn(`[putin] ${missing.length} beats use the placeholder`);
const extra = Object.keys(REG).filter((k) => !BEATS.find((b) => b.id === k));
if (extra.length) throw new Error(`[putin] renderers for unknown beats: ${extra.join(", ")}`);

export const PutinFilm: React.FC<{ audit?: boolean }> = () => {
  const F = useCurrentFrame();
  const layers: React.ReactNode[] = [];
  BEATS.forEach((b, i) => {
    const w = WINDOWS[i];
    if (F < w.a || F >= w.b) return;
    const lf = F - b.t0;
    const fn = REG[b.id] ?? Placeholder;
    let opacity = 1;
    let scale = 1;
    if (w.inPad > 0 && F < b.t0 + w.inPad) {
      const t = clamp((F - w.a) / (2 * w.inPad));
      opacity = E.inOutSine(t);
      if (b.trans === "GLOBE") scale = 1.06 - 0.06 * E.outCubic(t);
    }
    layers.push(
      <AbsoluteFill key={b.id} style={{ opacity, transform: scale !== 1 ? `scale(${scale})` : undefined }}>
        {fn(lf, { dur: b.t1 - b.t0, id: b.id, T: makeT(b.t0), t0: b.t0 })}
      </AbsoluteFill>,
    );
  });
  const fadeIn = clamp(F / 40);
  const fadeOut = 1 - clamp(tween(F, PUTIN_FRAMES - 90, PUTIN_FRAMES - 10, 0, 1, E.inOutSine));
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fadeIn * fadeOut }}>{layers}</AbsoluteFill>
      <AbsoluteFill>
        <svg width={0} height={0} style={{ position: "absolute" }}>
          <InfoDefs />
        </svg>
        {/* film-wide key light: a soft pool from the upper left falling into shade at the lower right,
            so flat backgrounds read as lit space rather than empty colour */}
        <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 75% 75% at 30% 20%, rgba(255,246,232,0.08) 0%, rgba(255,246,232,0.052) 25%, rgba(255,246,232,0.028) 50%, rgba(255,246,232,0.01) 75%, rgba(255,246,232,0) 100%)" }} />
        <AbsoluteFill style={{ pointerEvents: "none", background: "radial-gradient(ellipse 95% 95% at 30% 20%, rgba(14,11,16,0) 37%, rgba(14,11,16,0.15) 100%)" }} />
        <Finish f={F} vignette={0.3} inner={45} grain={0.045} />
        <OverlapAudit />
      </AbsoluteFill>
      <Audio src={staticFile("putin/voice.wav")} />
    </AbsoluteFill>
  );
};
