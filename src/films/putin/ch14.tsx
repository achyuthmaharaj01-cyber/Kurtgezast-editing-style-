// Chapter 14, reflect: the recap and the bookend (sentences 165-173). Peach, rose, lavender and
// sky for memory: each callback replays the original shot as a pastel cut-out page; the end
// returns to cold night light, the clamped map and the night Earth of the opening.
import React from "react";
import { AbsoluteFill } from "remotion";
import { E, clamp, rand, shade, tween } from "../../lib/anim";
import { BeatFn, Beats } from "./beat";
import { BEATS, makeT } from "./tl";
import { P8 } from "./cast";
import { Globe, LL, PLACE, gview, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, stroll } from "./rig";
import { Crack, corridor, crackPaths, kremlinExt, mapWall } from "./sets";
import { CH01 } from "./ch01";
import { CH02 } from "./ch02";
import { CH03 } from "./ch03";
import { CH06 } from "./ch06";
import { CH07 } from "./ch07";
import { InsertHand } from "./things";
import { Bloom, Chandelier, Embers, Shot, SnowFall, drift } from "./shot";

const R = CH.reflect;
const PASTEL = "saturate(0.55) brightness(1.13) contrast(0.84) sepia(0.12) hue-rotate(-6deg)";

// ------------------------------------------------------------------ recall
const REG: Record<string, BeatFn> = { ...CH01, ...CH02, ...CH03, ...CH06, ...CH07 };

/** Render an earlier beat at its own local frame `of`, with its own timing. */
const replay = (id: string, of: number) => {
  const b = BEATS.find((x) => x.id === id)!;
  return REG[id](of, { dur: b.t1 - b.t0, id, T: makeT(b.t0), t0: b.t0 });
};
const durOf = (id: string) => {
  const b = BEATS.find((x) => x.id === id)!;
  return b.t1 - b.t0;
};

/** A memory page: the replayed shot in pastel, inset like a cut-out card on a peach ground. */
const Page: React.FC<{ children: React.ReactNode; grow?: number; edge?: number; origin?: string }> = ({ children, grow = 1, edge = 1, origin = "50% 50%" }) => {
  const s = 1 - 0.045 * edge;
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 45%, ${R.peach} 0%, ${R.rose} 70%, ${R.lavender} 100%)` }}>
      <div style={{ position: "absolute", left: 960 - 960 * s, top: 540 - 540 * s, width: 1920, height: 1080, transform: `scale(${s})`, transformOrigin: "0 0", borderRadius: 22 / s, overflow: "hidden", boxShadow: "0 18px 40px rgba(60,30,40,0.35)" }}>
        <AbsoluteFill style={{ filter: PASTEL, transform: `scale(${grow})`, transformOrigin: origin }}>{children}</AbsoluteFill>
        <AbsoluteFill style={{ background: `linear-gradient(160deg, ${R.peach}, ${R.rose} 55%, ${R.lavender})`, mixBlendMode: "soft-light", opacity: 0.6 }} />
        <AbsoluteFill style={{ background: R.peach, opacity: 0.12 }} />
      </div>
    </AbsoluteFill>
  );
};

/** Stretch the original beat across this one: plays `id` from `from` to `to` of its own frames. */
const recallBeat = (id: string, from = 0, to?: number, opt: { grow?: (t: number) => number; origin?: string } = {}): BeatFn => (lf, { dur }) => {
  const end = to ?? durOf(id);
  const t = clamp(lf / dur);
  const of = from + (end - from) * Math.max(-0.2, Math.min(1.2, lf / dur));
  return <Page grow={opt.grow?.(t)} origin={opt.origin}>{replay(id, of)}</Page>;
};

// ------------------------------------------------------------------ kit
const Sunburst: React.FC<{ f: number }> = ({ f }) => (
  <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0 }}>
    <rect width={1920} height={1080} fill={R.peach} />
    <g transform={`translate(960,560) rotate(${f * 0.06})`}>
      {Array.from({ length: 24 }, (_, i) => <path key={i} d={`M0,0 L${Math.cos((i / 24) * Math.PI * 2) * 2000},${Math.sin((i / 24) * Math.PI * 2) * 2000} L${Math.cos(((i + 0.5) / 24) * Math.PI * 2) * 2000},${Math.sin(((i + 0.5) / 24) * Math.PI * 2) * 2000} Z`} fill={i % 2 ? R.rose : "#F9D4B8"} opacity={0.7} />)}
    </g>
    <circle cx={960} cy={560} r={260} fill={R.sun} opacity={0.35} />
  </svg>
);

const BannerCloth: React.FC<{ w?: number; h?: number; color?: string }> = ({ w = 220, h = 420, color = "#A02A26" }) => (
  <g>
    <rect x={-w / 2 - 20} y={-12} width={w + 40} height={16} rx={8} fill="#D9B45A" />
    <path d={`M${-w / 2},0 L${w / 2},0 L${w / 2},${h} L0,${h - 60} L${-w / 2},${h} Z`} fill={color} />
    <path d={`M${-w / 2},0 L${-w / 2 + 40},0 L${-w / 2 + 40},${h - 20} L${-w / 2},${h} Z`} fill={shade(color, -0.2)} />
    <rect x={-w / 2 + 30} y={40} width={w - 60} height={14} rx={6} fill="#D9B45A" opacity={0.7} />
    <rect x={-w / 2 + 30} y={h - 130} width={w - 60} height={14} rx={6} fill="#D9B45A" opacity={0.7} />
  </g>
);

/** A G-clamp (origin = the jaws' centre on the map). */
const Clamp: React.FC<{ turn: number; s?: number }> = ({ turn, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-140,-200 L120,-200 Q200,-200 200,-120 L200,120 Q200,200 120,200 L-140,200" stroke="#4A5060" strokeWidth={60} fill="none" />
    <rect x={-170} y={-230} width={60} height={60} rx={10} fill="#5A6070" />
    <rect x={-170} y={170} width={60} height={60} rx={10} fill="#5A6070" />
    <rect x={-160} y={200 - 40 * turn} width={40} height={260} fill="#8A98A8" />
    <g transform={`translate(-140,${470 - 40 * turn}) rotate(${turn * 400})`}><rect x={-110} y={-16} width={220} height={32} rx={14} fill="#2E3640" /></g>
  </g>
);

const MAPC: LL = [70, 58];
const MAPS = 900;
const MAPR: [number, number, number, number] = [160, 60, 1600, 900];
const mapPr = mapProjector(MAPC, MAPS, MAPR[0] + MAPR[2] / 2, MAPR[1] + MAPR[3] / 2);
const MOSCOW_PX = mapPr(PLACE.moscow);
const CRACK = crackPaths(MOSCOW_PX[0], MOSCOW_PX[1], -0.15, 980, 7, 5);

/** Russia's western edge, Arctic to the Sea of Azov (for the rift line). */
const WEST: LL[] = [[30.8, 69.6], [29.9, 67.6], [30.0, 63.8], [31.5, 62.9], [28.0, 60.5], [27.8, 57.6], [28.2, 56.1], [31.0, 55.6], [31.8, 53.8], [32.3, 52.3], [34.3, 51.3], [35.4, 50.5], [38.2, 49.9], [40.1, 49.4], [39.8, 47.8], [38.3, 47.1]];

// ------------------------------------------------------------------ beats
export const CH14: Beats = {
  // the sunburst: every era stacked like cut-out pages
  s165: (lf, { dur }) => {
    const pages: [string, number, number, number, number][] = [
      ["s2.postwar", 60, -560, -250, -8],
      ["s15.and", 110, 0, -300, 4],
      ["s32", 60, 560, -240, 7],
      ["s38", 150, -520, 230, 6],
      ["s6", 60, 20, 260, -4],
      ["s90", 120, 540, 250, -7],
    ];
    const zoom = 1 + 0.06 * clamp(lf / dur);
    return (
      <AbsoluteFill>
        <Sunburst f={lf} />
        <AbsoluteFill style={{ transform: `scale(${zoom})` }}>
          {pages.map(([id, of, x, y, rot], i) => {
            const t = E.outBack(clamp((lf - 6 - i * 12) / 26));
            const sc = 0.34;
            return (
              <div key={id} data-audit-picture="1" style={{ position: "absolute", left: 960 - 960 * sc + x, top: 540 - 540 * sc + y + (1 - t) * 900, width: 1920, height: 1080, transform: `rotate(${rot}deg) scale(${sc})`, transformOrigin: "0 0", opacity: clamp(t * 2) }}>
                <div style={{ position: "absolute", inset: -36, background: "#FFF8EE", borderRadius: 30, boxShadow: "0 30px 60px rgba(80,40,50,0.35)" }} />
                <AbsoluteFill style={{ overflow: "hidden", borderRadius: 12 }}>
                  <AbsoluteFill style={{ filter: PASTEL }}>{replay(id, of + lf * 0.3)}</AbsoluteFill>
                  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${R.peach}, ${R.rose} 55%, ${R.lavender})`, mixBlendMode: "soft-light", opacity: 0.6 }} />
                </AbsoluteFill>
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
    );
  },

  // match: the boy at the frosted window
  s166: recallBeat("s2.postwar"),
  // match: the throw
  "s166.judo": recallBeat("s15.and", 30, 100),
  // match: the silent black phone
  s167: recallBeat("s32"),
  // match: the hollow facade collapses
  "s167.weak": recallBeat("s38"),
  // match: the 2% card grows to fill the frame
  s168: recallBeat("s6", 10, 90, { grow: (t) => 1 + 1.4 * E.inOutCubic(t), origin: "90% 42%" }),
  // match: the pawn becomes a king
  "s168.into": recallBeat("s80", 10, durOf("s80")),
  // match: the banquet table
  s169: recallBeat("s90", 20, 220),

  // the table, the screens and the governors stack into a tower topped by the star
  "s169.built": (lf, { dur }) => {
    const pop = (t0: number) => E.outBack(clamp((lf - t0) / 18));
    const k = drift(dur, [960, 620, 1.0], [960, 440, 0.92]);
    const tiers: { y: number; t0: number; node: React.ReactNode }[] = [
      { y: 980, t0: 0, node: <g><rect x={-620} y={-90} width={1240} height={90} rx={14} fill="#B8845A" /><rect x={-620} y={-90} width={1240} height={22} rx={10} fill="#D9A878" />{[-560, 540].map((x) => <rect key={x} x={x} y={0} width={30} height={60} fill="#8A5E3E" />)}</g> },
      { y: 860, t0: 12, node: <g>{Array.from({ length: 5 }, (_, i) => <g key={i} transform={`translate(${-440 + i * 220},-150)`}><rect x={-96} y={0} width={192} height={140} rx={12} fill="#5A6478" /><rect x={-82} y={12} width={164} height={110} rx={8} fill={R.sky} /><circle cx={0} cy={66} r={26} fill={R.peach} /></g>)}</g> },
      { y: 690, t0: 24, node: <g>{Array.from({ length: 7 }, (_, i) => <g key={i} transform={`translate(${-330 + i * 110},0)`}><rect x={-40} y={-110} width={80} height={110} rx={30} fill={[R.night, "#5A6478", "#6E5A78"][i % 3]} /><circle cx={0} cy={-140} r={34} fill={R.peach} /><circle cx={-11} cy={-142} r={7} fill="#FFFFFF" /><circle cx={11} cy={-142} r={7} fill="#FFFFFF" /></g>)}</g> },
      { y: 510, t0: 36, node: <g><rect x={-200} y={-40} width={400} height={40} rx={10} fill="#C9705A" />{Array.from({ length: 3 }, (_, i) => <g key={i} transform={`translate(${-120 + i * 120},-50)`}><rect x={-34} y={-70} width={68} height={70} rx={24} fill={R.night} /><circle cx={0} cy={-96} r={28} fill={R.peach} /></g>)}</g> },
      { y: 350, t0: 48, node: <g><rect x={-90} y={-220} width={180} height={220} fill="#A23D30" /><path d="M-70,-220 L0,-400 L70,-220 Z" fill="#3F6B54" /></g> },
    ];
    const star = pop(66);
    return (
      <Shot f={lf} k={k} id="tw169" bg={R.peach}
        far={<g><rect x={-1400} y={-1200} width={4800} height={3600} fill={R.peach} />{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M960,300 L${960 + Math.cos(i / 3.18) * 3000},${300 + Math.sin(i / 3.18) * 3000} L${960 + Math.cos((i + 0.5) / 3.18) * 3000},${300 + Math.sin((i + 0.5) / 3.18) * 3000} Z`} fill={R.rose} opacity={0.45} />)}<rect x={-1400} y={1000} width={4800} height={800} fill={R.lavender} /></g>}>
        {tiers.map((t, i) => {
          const p = pop(t.t0);
          return <g key={i} transform={`translate(960,${t.y - 260 * (1 - p)})`} opacity={clamp(p * 3)}>{t.node}</g>;
        })}
        <g transform={`translate(960,${-80}) scale(${star}) rotate(${(1 - star) * 90})`}>
          <Bloom id="tw169-st" x={0} y={0} r={180} color={R.sun} o={0.6} />
          <path d={Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5; const r = i % 2 ? 34 : 80; return `${i ? "L" : "M"}${Math.cos(a) * r},${Math.sin(a) * r}`; }).join(" ") + " Z"} fill="#C0392B" />
        </g>
      </Shot>
    );
  },

  // Europe at night: a glowing rift opens along Russia's western border
  s170: (lf, { dur }) => {
    const v = gview(lf, [[0, 30, 54, 1500], [dur, 34, 56, 1900]], E.inOutSine);
    return (
      <Globe f={lf} {...v} night id="g-s170" edge={0.4}
        lines={[
          { pts: WEST, t0: 20, t1: 120, color: "#F28C28", width: 16, glow: 1 },
          { pts: WEST, t0: 30, t1: 130, color: "#FFE2A6", width: 5 },
        ]} />
    );
  },

  // motif B: the map crack widens, embers in it
  "s170.deepest": (lf, { dur }) => {
    const wide = tween(lf, 0, dur, 0.6, 1.6, E.inOutSine);
    const S = mapWall(lf, "mw170", { center: MAPC, scale: MAPS, rect: MAPR, hl: { "643": "#B85A4A" }, dark: 0.5, extra: () => <Crack paths={CRACK} prog={1} color="#2A1012" w={6 + 10 * wide} glow="#F28C28" /> });
    const k = drift(dur, [MOSCOW_PX[0] + 260, MOSCOW_PX[1] + 40, 1.5], [MOSCOW_PX[0] + 320, MOSCOW_PX[1] + 20, 1.7]);
    return (
      <Shot f={lf} k={k} id="mw170" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        air={<Embers f={lf} n={50} x0={400} x1={1500} y0={300} y1={900} color="#F28C28" />} />
    );
  },

  // the long corridor: blank banners of old slogans fall away behind him
  s171: (lf, { dur }) => {
    const w = stroll(lf, 0, dur, 0, 2900, 130);
    const S = corridor(lf, "cr171", { x0: -900, x1: 4200, arches: [600, 1800, 3000] });
    // the camera rides with him (locked to his x every frame)
    const kk = { x: [[0, w.x + 120 - 960]] as [number, number][], y: [[0, 680 - 540]] as [number, number][], z: [[0, 1.22]] as [number, number][] };
    const banners = [200, 1200, 2400, 3600];
    return (
      <Shot f={lf} k={kk} id="cr171" bg={S.bg} far={S.far}
        back={
          <g>
            {S.back}
            {banners.map((bx, i) => {
              const fall = clamp((w.x - bx - 120) / 140);
              const e = E.inCubic(fall);
              return (
                <g key={bx} transform={`translate(${bx},${60 + 900 * e}) rotate(${(i % 2 ? 1 : -1) * 70 * e})`} opacity={1 - clamp((fall - 0.7) / 0.3)}>
                  <BannerCloth color={["#A02A26", "#8E2A2A", "#B03A2E", "#962E28"][i]} />
                </g>
              );
            })}
          </g>
        }
        mid={S.mid} near={S.near}>
        <PillCharacter d={P8} f={lf} x={w.x} y={960} scale={1.25} walk={w.walk} gunslinger
          act={{ seed: 1711, expr: [[0, "neutral"]], gest: [[0, "rest"]], look: [[0, 0.9, 0]], turn: [[0, 0.5]] }} />
      </Shot>
    );
  },

  // his hands hold the cracked map together with clamps
  s172: (lf, { dur }) => {
    const S = mapWall(lf, "mw172", { center: MAPC, scale: MAPS, rect: MAPR, hl: { "643": "#B85A4A" }, extra: () => <Crack paths={CRACK} prog={1} color="#2A1E1A" w={7} /> });
    const turn = tween(lf, 10, dur - 10, 0, 1, E.inOutSine);
    const push = 18 * Math.sin(lf / 9) * (1 - turn * 0.6);
    const k = drift(dur, [MOSCOW_PX[0] + 220, MOSCOW_PX[1] + 80, 1.15], [MOSCOW_PX[0] + 220, MOSCOW_PX[1] + 80, 1.25]);
    return (
      <Shot f={lf} k={k} id="mw172" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform={`translate(${MOSCOW_PX[0] + 120},${MOSCOW_PX[1] - 60})`}><Clamp turn={turn} s={0.7} /></g>
        <g transform={`translate(${MOSCOW_PX[0] + 560},${MOSCOW_PX[1] + 110})`}><Clamp turn={clamp(turn * 1.2)} s={0.7} /></g>
        <InsertHand x={MOSCOW_PX[0] - 180 + push} y={MOSCOW_PX[1] + 40} rot={100} sleeve={P.nearBlack} cuff={P.shirt} shape="flat" s={1.2} len={1000} />
        <InsertHand x={MOSCOW_PX[0] + 860 - push} y={MOSCOW_PX[1] + 60} rot={-100} sleeve={P.nearBlack} cuff={P.shirt} shape="flat" s={1.2} len={1000} />
      </Shot>
    );
  },

  // motif C finale: at the Kremlin window, the clamped map behind him, snow
  "s172.a": (lf, { dur }) => {
    const k = drift(dur, [960, 520, 0.98], [960, 510, 0.9]);
    const M = mapWall(lf, "mw172a", { center: MAPC, scale: MAPS, rect: MAPR, hl: { "643": "#9A5A4A" }, lamp: 0.4, extra: () => <Crack paths={CRACK} prog={1} color="#2A1E1A" w={7} /> });
    return (
      <Shot f={lf} k={k} id="wn172" bg="#141A26"
        far={
          <g>
            <rect x={-900} y={-700} width={3800} height={2600} fill="#3A2A30" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-900 + i * 130} y={-700} width={40} height={2600} fill="#42303A" opacity={0.7} />)}
            <g transform="translate(980,40) scale(0.48)">
              {M.mid}
              <g transform={`translate(${MOSCOW_PX[0] + 120},${MOSCOW_PX[1] - 60})`}><Clamp turn={1} s={0.7} /></g>
              <g transform={`translate(${MOSCOW_PX[0] + 560},${MOSCOW_PX[1] + 110})`}><Clamp turn={1} s={0.7} /></g>
            </g>
            <Chandelier id="wn172-ch" x={420} y={-60} s={1.0} f={lf} lit={0.4} />
            <Bloom id="wn172-cold" x={960} y={400} r={1100} color="#A9C6E8" o={0.25} />
          </g>
        }
        fg={
          <g>
            <path fillRule="evenodd" fill="#B8B4AE" d="M-1100,-800 L3100,-800 L3100,2000 L-1100,2000 Z M60,-140 L1860,-140 L1860,1240 L60,1240 Z" />
            <rect x={940} y={-140} width={40} height={1380} fill="#B8B4AE" />
            <rect x={60} y={380} width={1800} height={30} fill="#B8B4AE" />
            {[[60, -140], [1860, -140], [60, 1240], [1860, 1240]].map(([x, y], i) => <Bloom key={i} id={`wn172-fr${i}`} x={x} y={y} r={400} color="#FFFFFF" o={0.6} />)}
            <rect x={-1100} y={-800} width={4200} height={2800} fill="#5A7AA8" opacity={0.12} />
          </g>
        }
        air={<SnowFall f={lf} n={110} seed={72} size={1.5} o={0.9} />}>
        <PillCharacter d={P8} f={lf} x={620} y={1360} scale={2.2} shadow={false} armsBack
          act={{ seed: 1721, expr: [[0, "neutral"]], gest: [[0, "behind"]], look: [[0, 0.05, -0.3], [150, 0.2, -0.35]], turn: [[0, 0.1]] }} />
      </Shot>
    );
  },

  // pull out from the Kremlin through the clouds to the night Earth (the bookend)
  s173: (lf, { dur }) => {
    const swap = clamp((lf - 90) / 50);
    const S = kremlinExt(lf, "ke173", { crows: 0 });
    const k = drift(140, [S.window.x, S.window.y + 10, 1.75], [960, 420, 0.75], E.inCubic);
    const v = gview(lf - 90, [[0, 37.6, 55.7, 9000], [dur - 90, 70, 62, 380]], E.outCubic);
    return (
      <AbsoluteFill>
        {swap < 1 && (
          <AbsoluteFill style={{ opacity: 1 - swap }}>
            <Shot f={lf} k={k} id="ke173" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<SnowFall f={lf} n={100} seed={73} o={0.8} />} />
          </AbsoluteFill>
        )}
        {swap > 0 && (
          <AbsoluteFill style={{ opacity: swap }}>
            <Globe f={lf} {...v} night id="g-s173" edge={clamp((lf - 120) / 80)} />
          </AbsoluteFill>
        )}
        {/* cloud layer the camera climbs through */}
        <svg width={1920} height={1080} viewBox="0 0 1920 1080" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <defs>
            <radialGradient id="cl173">
              <stop offset="0" stopColor="#E8EEF8" stopOpacity={0.95} />
              <stop offset="0.55" stopColor="#D4DDEE" stopOpacity={0.7} />
              <stop offset="1" stopColor="#C9D3E8" stopOpacity={0} />
            </radialGradient>
          </defs>
          {Array.from({ length: 14 }, (_, i) => {
            const t = clamp((lf - 60 - i * 4) / 70);
            const o = Math.sin(t * Math.PI);
            const y = 1400 - t * 1900 + 160 * rand(i, 2);
            return o > 0.01 ? <ellipse key={i} cx={-100 + i * 160 + 120 * rand(i, 5)} cy={y} rx={480 + 200 * rand(i, 3)} ry={260 + 80 * rand(i, 4)} fill="url(#cl173)" opacity={o} /> : null;
          })}
        </svg>
      </AbsoluteFill>
    );
  },
};
