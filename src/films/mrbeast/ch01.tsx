// Chapter 1, the hook (sentences 0-5): the Earth of screens, the city of light, the counter at
// 525,000,000, the bedroom and the secondhand laptop, the empty webcam counter, four silent
// years, the warehouse, the money that leaves, and the mogul in the doorway.
import React from "react";
import { E, clamp, rand, shade, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { Beats } from "./beat";
import { Callout } from "../putin/callout";
import { PillCharacter, pillHead, stroll } from "../putin/rig";
import { stage } from "../putin/sets";
import { Bloom, Motes2, Shot, drift, path, zAt } from "../putin/shot";
import { CREW, J2, J6 } from "./cast";
import { WGlobe } from "./geo";
import { gview } from "../putin/globe";
import { CH, P } from "./palette";
import { Bill, Calendar, CashStack, FitWord, FlyingBills, Odometer, flipStack, roll } from "./props";
import { BED, bedroom, counterStage, screenInsert, tableTop, warehouse } from "./sets";

const H = CH.hook;

// ------------------------------------------------------------------ shared pieces
/** The odometer on its plinth at (x, y) = the wheels' centre. */
export const CounterOnPlinth: React.FC<{ x: number; y: number; s?: number; value: number | null; digits?: number; prefix?: string; id: string; glow?: number; nudge?: number; housing?: string }> = ({ x, y, s = 1, value, digits = 9, prefix, id, glow = 0, nudge = 0, housing }) => (
  <g transform={`translate(${x},${y}) scale(${s})`}>
    <rect x={-120} y={150} width={240} height={260} fill="#1D2347" />
    <rect x={-170} y={400} width={340} height={40} rx={8} fill="#2A3160" />
    <rect x={-120} y={150} width={40} height={260} fill="#FFFFFF" opacity={0.05} />
    <g transform={`translate(0,${nudge * -6}) rotate(${nudge * 0.6})`}>
      <Odometer id={id} value={value} digits={digits} prefix={prefix} glow={glow} housing={housing} />
    </g>
  </g>
);

/** A cinema camera body facing right (lens centre returned). Origin = body centre. */
export const FilmCamera: React.FC<{ f: number }> = ({ f }) => (
  <g>
    {[-90, 70].map((x, i) => (
      <g key={i} transform={`translate(${x},-190) rotate(${f * (i ? 2.2 : 1.6)})`}>
        <circle r={95} fill="#2A2E38" />
        <circle r={70} fill="#3A3F52" />
        {[0, 1, 2].map((k) => <circle key={k} cx={Math.cos((k * 2 * Math.PI) / 3) * 40} cy={Math.sin((k * 2 * Math.PI) / 3) * 40} r={16} fill="#22252E" />)}
        <circle r={12} fill={P.brass} />
      </g>
    ))}
    <rect x={-200} y={-110} width={360} height={220} rx={24} fill="#30343F" />
    <rect x={-200} y={-110} width={360} height={30} rx={14} fill="#454B5A" />
    <rect x={-150} y={-40} width={90} height={60} rx={8} fill="#22252E" />
    <circle cx={-105} cy={-10} r={14} fill="#E2574C" opacity={0.5 + 0.5 * Math.sin(f / 10)} />
    <rect x={160} y={-70} width={120} height={140} rx={12} fill="#22252E" />
    <path d="M280,-90 L380,-130 L380,130 L280,90 Z" fill="#1A1C24" />
    <ellipse cx={380} cy={0} rx={22} ry={130} fill="#111318" />
    <ellipse cx={380} cy={0} rx={12} ry={70} fill="#36C2F0" opacity={0.35} />
    <rect x={-140} y={110} width={40} height={180} fill="#22252E" />
    <rect x={60} y={110} width={40} height={180} fill="#22252E" />
  </g>
);

/** A tiny device in the city of light: a phone or a TV with a glowing screen. Origin = base. */
const Device: React.FC<{ kind: number; on: number; hue: string }> = ({ kind, on, hue }) =>
  kind % 3 === 0 ? (
    <g>
      <rect x={-50} y={-70} width={100} height={64} rx={6} fill="#1B2140" />
      <rect x={-44} y={-64} width={88} height={52} rx={4} fill={hue} opacity={0.25 + 0.75 * on} />
      <rect x={-6} y={-8} width={12} height={8} fill="#1B2140" />
      <rect x={-26} y={-2} width={52} height={4} rx={2} fill="#1B2140" />
    </g>
  ) : (
    <g>
      <rect x={-17} y={-62} width={34} height={60} rx={7} fill="#1B2140" />
      <rect x={-13} y={-57} width={26} height={48} rx={4} fill={hue} opacity={0.25 + 0.75 * on} />
    </g>
  );

const DEVICE_HUES = [H.cyan, "#BFEFFF", H.gold, "#F4EBD9", H.cyan];

export const CH01: Beats = {
  // 0:00 night Earth: screens switch on across every continent
  s0: (lf, { dur }) => {
    const v = gview(lf, [[0, -55, 22, 360], [dur + 40, -20, 30, 470]], E.inOutSine);
    return <WGlobe f={lf} {...v} sparks={clamp((lf - 10) / 140)} id="g-s0" />;
  },

  // a city of light made of phones and TVs; every beam converges on one point
  "s0.watch": (lf, { dur }) => {
    const S = stage(lf, "cl0", { top: H.night, bottom: H.indigo, floor: "#141A3A", cards: ["#1E2754", "#182046"], spot: [960, 160], spotColor: H.cyan, skyline: "none", floorY: 600 });
    const k = drift(dur, [960, 760, 1.12], [960, 520, 1.0], E.inOutSine);
    const conv: [number, number] = [960, 150];
    const rows = [0, 1, 2, 3, 4];
    const beamOn = (i: number) => clamp((lf - 12 - (i % 23) * 2.2) / 30);
    const devs: { x: number; y: number; s: number; i: number }[] = [];
    rows.forEach((r) => {
      const y = 640 + r * 95;
      const s = 0.55 + r * 0.22;
      const step = 120 * s;
      const n = Math.ceil(2600 / step);
      for (let c = 0; c < n; c++) devs.push({ x: -340 + c * step + (r % 2) * step * 0.5 + rand(c, r + 2) * 20, y, s, i: r * 40 + c });
    });
    const orb = clamp((lf - 60) / 50);
    return (
      <Shot f={lf} k={k} id="cl0" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={30} o={0.35} color="#BFEFFF" />}>
        {/* beams first so devices sit on top */}
        <g>
          {devs.map((d) => {
            const b = beamOn(d.i);
            if (b <= 0 || d.i % 2) return null;
            const x1 = d.x + (conv[0] - d.x) * b;
            const y1 = d.y - 40 * d.s + (conv[1] - d.y + 40 * d.s) * b;
            return <line key={d.i} x1={d.x} y1={d.y - 40 * d.s} x2={x1} y2={y1} stroke={DEVICE_HUES[d.i % 5]} strokeWidth={1.6} opacity={0.22} />;
          })}
        </g>
        <Bloom id="cl0-orb" x={conv[0]} y={conv[1]} r={260 + 40 * Math.sin(lf / 12)} color={H.cyan} o={0.7 * orb} />
        <g transform={`translate(${conv[0]},${conv[1]}) scale(${0.6 + 0.4 * orb})`} opacity={orb}>
          <circle r={64} fill="#F4EBD9" />
          <path d="M-18,-28 L32,0 L-18,28 Z" fill={H.night} />
        </g>
        {devs.map((d) => (
          <g key={d.i} transform={`translate(${d.x},${d.y}) scale(${d.s})`}>
            <Device kind={d.i} on={clamp((lf - (d.i % 17) * 3) / 20) * (0.8 + 0.2 * Math.sin(lf / 9 + d.i))} hue={DEVICE_HUES[d.i % 5]} />
          </g>
        ))}
      </Shot>
    );
  },

  // motif C planted: the odometer rolls up and settles on 525,000,000
  s1: (lf, { dur, T }) => {
    const S = counterStage(lf, "cs1");
    const k = drift(dur, [960, 520, 0.98], [960, 500, 1.06]);
    const t0 = T.find(1, "525") - 30;
    const v = Math.round(roll(lf, t0, t0 + 120, 0, 525000000));
    const settle = clamp((lf - t0 - 110) / 30);
    return (
      <Shot f={lf} k={k} id="cs1" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={24} o={0.3} />}>
        <CounterOnPlinth x={960} y={460} s={1.1} value={v} id="od1" glow={settle} />
      </Shot>
    );
  },

  // motif A planted: the bedroom at night, the chunky laptop glowing, the boy hunched
  s2: (lf, { dur }) => {
    const S = bedroom(lf, "bd2", { mode: "night", screen: <rect x={-150} y={-200} width={300} height={190} fill="#2C3E66" /> });
    const k = drift(dur, [960, 560, 1.0], [1000, 600, 1.14]);
    return (
      <Shot f={lf} k={k} id="bd2" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={18} o={0.25} color="#BFEFFF" />}>
        {S.laptop}
        <PillCharacter d={J2} f={lf} x={BED.chairX} y={BED.floor} scale={1.25} sit={1} facing={-1} tint={[H.cyan, 0.12]}
          act={{ seed: 21, expr: [[0, "neutral"], [120, "curious"]], gest: [[0, "type"]], look: [[0, 0.7, 0.35], [140, 0.6, 0.3]], turn: [[0, 0.25]] }} />
        {S.deskFront}
      </Shot>
    );
  },

  // webcam view of the 13-year-old; the view counter beside it is empty
  "s2.run": (lf, { dur }) => {
    const S = screenInsert(lf, "si2");
    const k = drift(dur, [960, 500, 1.0], [960, 490, 1.06]);
    const cam = { x: 200, y: 140, w: 860, h: 640 };
    return (
      <Shot f={lf} k={k} id="si2" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <defs>
          <clipPath id="si2-cam">
            <rect x={cam.x} y={cam.y} width={cam.w} height={cam.h} rx={18} />
          </clipPath>
        </defs>
        <rect x={cam.x - 8} y={cam.y - 8} width={cam.w + 16} height={cam.h + 16} rx={24} fill="#2C3E66" />
        <g clipPath="url(#si2-cam)">
          <rect x={cam.x} y={cam.y} width={cam.w} height={cam.h} fill="#26335A" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={cam.x + i * 90} y={cam.y} width={30} height={cam.h} fill="#1F2A4C" opacity={0.5} />)}
          <rect x={cam.x + 520} y={cam.y + 60} width={240} height={220} fill="#0B1028" />
          <rect x={cam.x + 636} y={cam.y + 60} width={8} height={220} fill="#3A4670" />
          <Bloom id="si2-face" x={cam.x + 430} y={cam.y + 380} r={420} color={H.cyan} o={0.25} />
          <PillCharacter d={J2} f={lf} x={cam.x + 430} y={cam.y + 1080} scale={2.3} sit={0.2} tint={[H.cyan, 0.1]}
            act={{ seed: 22, expr: [[0, "happy"], [80, "neutral"], [110, "nervous"]], gest: [[0, "rest"], [8, "wave"], [76, "rest"]], look: [[0, 0, 0.1], [90, 0.5, 0]] }} />
        </g>
        <circle cx={cam.x + 40} cy={cam.y + 40} r={12} fill="#E2574C" opacity={0.6 + 0.4 * Math.sin(lf / 8)} />
        {/* the empty view counter */}
        <g transform="translate(1440,420)">
          <rect x={-300} y={-200} width={600} height={400} rx={24} fill="#1A2238" />
          <g transform="translate(-190,-100)">
            <ellipse cx={0} cy={0} rx={46} ry={28} fill="none" stroke="#9AA3B5" strokeWidth={8} />
            <circle cx={0} cy={0} r={13} fill="#9AA3B5" />
          </g>
          <g transform="translate(40,60) scale(0.62)">
            <Odometer id="si2-od" value={null} digits={4} housing="#2C3E66" />
          </g>
        </g>
      </Shot>
    );
  },

  // four years flip past; the counter barely moves (one lonely tick)
  s3: (lf, { dur }) => {
    const S = counterStage(lf, "cs3", { top: "#0B0F26", bottom: "#1E2754" });
    const k = drift(dur, [880, 520, 1.04], [1080, 510, 1.08]);
    const fs = flipStack(lf, 14, 42, [["2012"], ["2013"], ["2014"], ["2015"]]);
    const nudge = Math.max(0, Math.sin(clamp((lf - 160) / 18) * Math.PI));
    return (
      <Shot f={lf} k={k} id="cs3" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={14} o={0.2} />}>
        <CounterOnPlinth x={760} y={470} s={0.95} value={null} id="od3" nudge={nudge} />
        <g transform="translate(1540,230) scale(1.05)">
          <Calendar lines={fs.lines} under={fs.under} flip={fs.flip} head={H.peri} />
        </g>
      </Shot>
    );
  },

  // today: a huge production warehouse, lit like a cathedral
  s4: (lf, { dur }) => {
    const S = warehouse(lf, "wh4", { door: 0.25 });
    const k = drift(dur, [960, 500, 0.96], [960, 560, 1.08]);
    const fl = S.floor;
    const w1 = stroll(lf, 0, dur, 200, 800, 70);
    const w2 = stroll(lf, 20, dur, 1700, 1250, 70);
    return (
      <Shot f={lf} k={k} id="wh4" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={40} o={0.3} />}>
        <PillCharacter d={CREW(0)} f={lf} x={w1.x} y={fl + 4} scale={0.5} facing={w1.facing} walk={w1.walk} act={{ seed: 41, gest: [[0, "carry"]] }} />
        <PillCharacter d={CREW(1)} f={lf} x={w2.x} y={fl + 10} scale={0.52} facing={w2.facing} walk={w2.walk} act={{ seed: 42 }} />
        <PillCharacter d={CREW(2)} f={lf} x={560} y={fl - 330} scale={0.44} act={{ seed: 43, gest: [[0, "point"], [120, "hold"]], look: [[0, 0.6, 0]] }} />
        <PillCharacter d={CREW(3)} f={lf} x={1420} y={fl + 6} scale={0.5} facing={-1} act={{ seed: 44, gest: [[0, "explain"], [90, "point"]] }} />
        <PillCharacter d={CREW(4)} f={lf} x={1180} y={fl + 2} scale={0.48} act={{ seed: 45, gest: [[0, "hold"]], look: [[0, 0.8, -0.3]] }} />
        <PillCharacter d={CREW(5)} f={lf} x={2000} y={fl - 300} scale={0.42} facing={-1} act={{ seed: 46, gest: [[0, "wave"], [70, "rest"]] }} />
      </Shot>
    );
  },

  // a stack of cash slides off a ledger page marked "media" into a red arrow
  "s4.videos": (lf, { dur }) => {
    const S = tableTop(lf, "tt4");
    const k = drift(dur, [960, 540, 1.05], [1010, 580, 1.12]);
    const sl = E.inOutCubic(clamp((lf - 18) / 60));
    const arrow = clamp((lf - 40) / 40);
    return (
      <Shot f={lf} k={k} id="tt4" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(560,200) rotate(-3)">
          <rect x={10} y={14} width={820} height={660} fill="#000" opacity={0.2} />
          <rect width={820} height={660} fill="#F7F1E3" />
          <rect width={820} height={110} fill="#E9DFC5" />
          <FitWord x={60} y={76} text="media" w={300} size={56} color={P.ink} weight={800} anchor="start" />
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={40} y={150 + i * 48} width={740} height={2} fill="#C9BFA6" />)}
          {[300, 560].map((x) => <rect key={x} x={x} y={110} width={2} height={550} fill="#C9BFA6" />)}
          {Array.from({ length: 8 }, (_, i) => <rect key={i} x={60} y={170 + i * 48} width={160 + rand(i, 4) * 60} height={10} rx={5} fill="#B9AE92" />)}
        </g>
        {/* red arrow down the right side */}
        <path d={`M1430,280 L1430,${280 + 520 * arrow}`} stroke="#E2574C" strokeWidth={34} strokeLinecap="round" />
        {arrow > 0.9 && <path d="M1360,760 L1430,850 L1500,760 Z" fill="#E2574C" opacity={clamp((arrow - 0.9) * 10)} />}
        <g transform={`translate(${900 + sl * 520},${520 + sl * 280}) rotate(${-8 + sl * 50})`}>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i} transform={`translate(${i * 4},${-i * 5}) rotate(${(rand(i, 2) - 0.5) * 6})`}>
              <Bill w={300} h={140} />
            </g>
          ))}
          <rect x={-20} y={-90} width={40} height={160} fill="#E9DFC5" />
        </g>
      </Shot>
    );
  },

  // bills fly out of a film camera's lens like confetti and vanish
  "s4.lose": (lf, { dur }) => {
    const S = stage(lf, "fc4", { top: "#120F26", bottom: "#2A1E40", floor: "#1A1530", cards: ["#2A2350", "#221C42"], spot: [760, 420], spotColor: "#E2574C", skyline: "none" });
    const k = drift(dur, [900, 500, 1.1], [960, 480, 1.18]);
    return (
      <Shot f={lf} k={k} id="fc4" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(560,560)">
          <FilmCamera f={lf} />
        </g>
        <FlyingBills f={lf} t0={6} x={950} y={560} n={34} seed={4} spread={1.1} fade={70} />
        <FlyingBills f={lf} t0={22} x={950} y={560} n={24} seed={9} spread={0.8} fade={60} />
      </Shot>
    );
  },

  // the present-day creator in the warehouse doorway, backlit, turning to camera
  s5: (lf, { dur, T }) => {
    const S = warehouse(lf, "wh5", { door: 1, sets: false });
    const k = path([[0, 960, 560, 1.0], [dur, 960, 520, 1.32, E.inOutSine]]);
    const x = 960, y = S.floor + 10, sc = 1.28;
    const hd = pillHead(J6, x, y, sc);
    const tN = T.find(5, "MrBeast");
    const light = clamp((lf - 30) / 70);
    return (
      <Shot f={lf} k={k} id="wh5" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={50} o={0.45} color="#FFE9B8" />}>
        <ellipse cx={x} cy={y} rx={320} ry={34} fill="#FFE9B8" opacity={0.2} />
        <PillCharacter d={J6} f={lf} x={x} y={y} scale={sc} tint={["#1B1E2B", 0.45 * (1 - light) + 0.1]}
          act={{ seed: 51, expr: [[0, "neutral"], [70, "proud"]], gest: [[0, "rest"], [90, "clasp"]], look: [[0, -0.7, 0], [60, 0, 0]], turn: [[0, -0.8], [60, 0]] }} />
        <Callout f={lf} at={tN} text="mrbeast" x={hd.wx} y={hd.wy} r={hd.r} side={1} z={zAt(k, tN)} />
      </Shot>
    );
  },
};

