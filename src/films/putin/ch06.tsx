// Chapter 6, the bargain is set: September 1999 to March 2000 (sentences 66-81).
// Sensitive: the bombings are shown only as distant flash, smoke and memorial candles. The disputed claims get balanced visuals.
import React from "react";
import { E, clamp, rand, shade, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { Beats } from "./beat";
import { JOURNALIST, OFFICIAL, OLIG1, OLIG2, OLIG3, P6, VOTER, YELTSIN, YELTSIN_FRAIL } from "./cast";
import { Globe, LL, PLACE, gview } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter } from "./rig";
import { Crack, Planes, crackPaths, deskTop, mapTable, mapWall, pulse, stage, ussrFill } from "./sets";
import { BigDesk, kremlinOffice, pressRoom } from "./ch05";
import { Tank } from "./ch04";
import { Bloom, Dossier, Embers, Floor, MiniClock, Motes2, Sheet, Shot, StampMark, VGrad, Wall, Word, YearCard, drift, path, shaken } from "./shot";
import { Bust, Citizen, CITIZEN_COLORS, GenericBust, HAIRS, InsertHand } from "./things";

const U = CH.understood;
const BUYNAKSK: LL = [47.12, 42.82];
const VOLGODONSK: LL = [42.15, 47.52];

// ------------------------------------------------------------------ kit
const nightBlocks = (f: number, id: string, opt: { flash?: number; smoke?: number; tv?: number } = {}): Planes => {
  const { flash = 0, smoke = 0, tv = 0 } = opt;
  return {
    bg: "#0E1220",
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-900} h={2000} top="#0B0F1C" bottom="#2B2E4A" />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={rand(i, 2) * 2400 - 200} cy={rand(i, 3) * 400 - 100} r={1.4} fill={P.star} opacity={0.4} />)}
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${-900 + i * 560},${640})`}>
            <rect x={0} y={-420 - (i % 3) * 60} width={460} height={700} fill="#1A1E2E" />
            {Array.from({ length: 8 }, (_, r) => Array.from({ length: 6 }, (_, c) => (rand(i * 60 + r * 7 + c, 5) > 0.6 ? <rect key={`${r}${c}`} x={24 + c * 72} y={-390 - (i % 3) * 60 + r * 64} width={36} height={34} fill="#E2B04A" opacity={0.7} /> : null)))}
          </g>
        ))}
      </g>
    ),
    back: (
      <g>
        {smoke > 0 && Array.from({ length: 12 }, (_, i) => {
          const t = ((f * 0.6 + i * 40) % 480) / 480;
          return <circle key={i} cx={1200 + 60 * Math.sin(i + f / 60) + t * 140} cy={520 - t * 900} r={(60 + t * 220) * smoke} fill="#3A3640" opacity={0.75 * (1 - t) * smoke} />;
        })}
        {flash > 0 && (
          <g>
            <Bloom id={`${id}-fl`} x={1200} y={520} r={600 * flash + 100} color="#C0392B" o={0.8 * (1 - flash * 0.6)} />
            <path d={Array.from({ length: 16 }, (_, j) => { const a = (j / 16) * Math.PI * 2; const r = (j % 2 ? 90 : 200) * (0.4 + flash); return `${j ? "L" : "M"}${1200 + Math.cos(a) * r},${520 + Math.sin(a) * r}`; }).join(" ") + " Z"} fill="#E0463A" opacity={0.85 * (1 - flash)} />
          </g>
        )}
        <rect x={-1200} y={860} width={4600} height={700} fill="#141824" />
      </g>
    ),
    mid: (
      <g>
        <rect x={-1200} y={940} width={4600} height={600} fill="#1E2230" />
        {tv > 0 && [300, 900, 1500].map((x, i) => <Bloom key={x} id={`${id}-tv${i}`} x={x} y={700} r={500} color="#9EC5E8" o={0.35 * tv * (0.85 + 0.15 * Math.sin(f / 3 + i))} />)}
      </g>
    ),
  };
};

const Candle: React.FC<{ x: number; y: number; f: number; h?: number; seed?: number }> = ({ x, y, f, h = 60, seed = 1 }) => (
  <g transform={`translate(${x},${y})`}>
    <rect x={-12} y={-h} width={24} height={h} rx={4} fill="#F2E3C6" />
    <rect x={-12} y={-h} width={24} height={8} rx={4} fill="#FFF4DC" />
    <ellipse cx={0} cy={-h - 16 + Math.sin(f / 4 + seed)} rx={7} ry={15} fill="#FFB25A" />
    <ellipse cx={0} cy={-h - 12} rx={3.5} ry={8} fill="#FFF4DC" />
    <Bloom id={`cnd-${seed}`} x={0} y={-h - 16} r={90} color="#FFB25A" o={0.45} />
  </g>
);

const Flowers: React.FC<{ x: number; y: number; seed?: number; s?: number }> = ({ x, y, seed = 1, s = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${(rand(seed, 2) - 0.5) * 40}) scale(${s})`}>
    <path d="M0,0 L-30,-110 L30,-110 Z" fill="#E8E2D6" />
    {Array.from({ length: 5 }, (_, i) => <circle key={i} cx={-24 + i * 12} cy={-120 - (i % 2) * 14} r={14} fill={["#C0392B", "#E8E2D6", "#E0A458", "#C0392B", "#F2D98C"][(i + seed) % 5]} />)}
    {[-14, 10].map((dx) => <ellipse key={dx} cx={dx} cy={-96} rx={10} ry={5} fill="#5A7A4A" />)}
  </g>
);

const livingRoom = (f: number, id: string, tvOn: number): Planes => ({
  bg: "#1A1418",
  far: <rect x={-1200} y={-800} width={4600} height={2400} fill="#2A2026" />,
  back: (
    <g>
      <Wall id={`${id}-w`} y0={-400} floor={900} color="#5A3E3E" kind="paper" />
      <rect x={-1200} y={-800} width={4600} height={2400} fill="#0E0A10" opacity={0.5} />
      {/* the tree */}
      <g transform="translate(300,900)">
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M${-220 + i * 40},${-120 - i * 150} L0,${-330 - i * 150} L${220 - i * 40},${-120 - i * 150} Z`} fill="#2E5E4E" />)}
        <rect x={-20} y={-120} width={40} height={120} fill="#5A3B2A" />
        {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(rand(i, 3) - 0.5) * 300 * (1 - (i / 14) * 0.6)} cy={-160 - (i / 14) * 520} r={10} fill={["#E0463A", "#F2D16B", "#9EC5E8"][i % 3]} opacity={0.6 + 0.4 * Math.sin(f / 8 + i)} />)}
        <path d="M0,-720 L10,-694 L38,-694 L16,-678 L24,-652 L0,-668 L-24,-652 L-16,-678 L-38,-694 L-10,-694 Z" fill="#F2D16B" />
      </g>
      <g transform="translate(1500,200)"><MiniClock r={70} hour={11.92} /></g>
      <Bloom id={`${id}-tv`} x={1200} y={600} r={900} color="#9EC5E8" o={0.35 * tvOn * (0.9 + 0.1 * Math.sin(f / 3))} />
    </g>
  ),
  mid: <Floor id={`${id}-f`} y={900} color="#3A2A26" kind="carpet" />,
});

const TVSet: React.FC<{ f: number; s?: number; children?: React.ReactNode; id: string }> = ({ f, s = 1, children, id }) => (
  <g transform={`scale(${s})`}>
    <rect x={-260} y={-200} width={520} height={400} rx={40} fill="#3A3330" />
    <rect x={-220} y={-170} width={440} height={330} rx={30} fill="#141820" />
    <clipPath id={`${id}-clip`}><rect x={-220} y={-170} width={440} height={330} rx={30} /></clipPath>
    <g clipPath={`url(#${id}-clip)`}>
      {children}
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-220} y={-170 + i * 11 + (f % 11)} width={440} height={2} fill="#FFFFFF" opacity={0.05} />)}
    </g>
    <rect x={-220} y={-170} width={440} height={330} rx={30} fill="#9EC5E8" opacity={0.08} />
    <rect x={-120} y={200} width={240} height={30} rx={8} fill="#2A2420" />
  </g>
);

export const Chessboard: React.FC<{ n?: number; size?: number; persp?: number }> = ({ n = 8, size = 100, persp = 0.45 }) => (
  <g transform={`scale(1,${persp})`}>
    <rect x={-n * size / 2 - 30} y={-n * size / 2 - 30} width={n * size + 60} height={n * size + 60} rx={14} fill="#4A2E1C" />
    {Array.from({ length: n * n }, (_, i) => {
      const r = Math.floor(i / n), c = i % n;
      return <rect key={i} x={-n * size / 2 + c * size} y={-n * size / 2 + r * size} width={size} height={size} fill={(r + c) % 2 ? "#6E4A30" : "#E8D9B8"} />;
    })}
  </g>
);

export const Piece: React.FC<{ kind: "pawn" | "king" | "fat"; color: string; s?: number }> = ({ kind, color, s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={6} rx={60} ry={16} fill={P.contact} opacity={0.4} />
    <path d="M-56,0 L56,0 L46,-30 L-46,-30 Z" fill={shade(color, -0.2)} />
    {kind === "pawn" && <><path d="M-30,-30 L30,-30 L18,-110 L-18,-110 Z" fill={color} /><circle cx={0} cy={-140} r={36} fill={color} /></>}
    {kind === "fat" && <><path d="M-46,-30 L46,-30 L36,-150 L-36,-150 Z" fill={color} /><ellipse cx={0} cy={-180} rx={52} ry={42} fill={color} /><rect x={-46} y={-230} width={92} height={22} rx={8} fill={shade(color, 0.2)} /></>}
    {kind === "king" && <><path d="M-40,-30 L40,-30 L28,-200 L-28,-200 Z" fill={color} /><rect x={-44} y={-226} width={88} height={30} rx={10} fill={color} /><rect x={-8} y={-300} width={16} height={80} fill={color} /><rect x={-30} y={-280} width={60} height={16} fill={color} /></>}
    <path d="M-50,-30 L-40,-30 L-30,-100" stroke="#FFFFFF" strokeWidth={6} opacity={0.2} fill="none" />
  </g>
);

const MapPin: React.FC<{ x: number; y: number; t: number; f: number; label: string; side?: 1 | -1 }> = ({ x, y, t, f, label, side = 1 }) => {
  const p = f < t ? 0 : spr(f, t, SPR.bouncy);
  return (
    <g transform={`translate(${x},${y})`} opacity={clamp(p * 2)}>
      <ellipse cx={0} cy={4} rx={16} ry={6} fill="#000" opacity={0.3} />
      <g transform={`scale(${p})`}>
        <path d="M0,0 C-22,-30 -30,-44 -30,-60 A30,30 0 1 1 30,-60 C30,-44 22,-30 0,0 Z" fill="#B23A3A" />
        <circle cx={0} cy={-60} r={11} fill="#F4EBD9" />
      </g>
      <Word x={side * 44} y={-50} text={label} size={44} anchor={side > 0 ? "start" : "end"} color="#2A1E16" o={clamp((f - t - 6) / 12)} />
    </g>
  );
};

// ------------------------------------------------------------------ beats
export const CH06: Beats = {
  // a gold trajectory bends sharply
  s66: (lf, { dur }) => {
    const v = gview(lf, [[0, 70, 40, 420], [dur, 80, 52, 520]], E.inOutSine);
    const pts: LL[] = Array.from({ length: 24 }, (_, i) => (i < 14 ? [10 + i * 4, 30 + i * 0.6] : [62 + (i - 14) * 2.5, 38 + (i - 14) * 3.4]) as LL);
    return <Globe f={lf} {...v} night edge={0.8} id="g-s66" lines={[{ pts, t0: 10, t1: dur - 20, color: "#F2D16B", width: 6, glow: 1 }]} />;
  },

  // September 1999: a distant flash and a column of smoke (no people)
  s67: (lf, { dur }) => {
    const fl = clamp((lf - 40) / 50);
    const S = nightBlocks(lf, "nb67", { flash: lf > 40 ? fl : 0, smoke: clamp((lf - 50) / 60) });
    const k = shaken(drift(dur, [960, 520, 1.05], [1100, 500, 1.15]), lf, 42, 10, 26);
    return <Shot f={lf} k={k} id="nb67" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Embers f={lf} n={lf > 50 ? 20 : 0} x0={1000} x1={1500} y0={300} y1={700} color="#E07A3F" o={0.5} />} />;
  },

  // Buynaksk, Moscow, Volgodonsk
  "s67.buynaksk": (lf, { dur, T }) => {
    const center: LL = [42, 49.5];
    const scale = 3000;
    const tb = T.find(67, "Buynaksk"), tm = T.find(67, "Moscow"), tv = T.find(67, "Volgodonsk");
    const S = mapTable(lf, "mt67", {
      center, scale,
      extra: (pr) => {
        const b = pr(BUYNAKSK), m = pr(PLACE.moscow), v = pr(VOLGODONSK);
        return (
          <g>
            <MapPin x={b[0]} y={b[1]} t={tb} f={lf} label="buynaksk" side={1} />
            <MapPin x={m[0]} y={m[1]} t={tm} f={lf} label="moscow" side={1} />
            <MapPin x={v[0]} y={v[1]} t={tv} f={lf} label="volgodonsk" side={-1} />
          </g>
        );
      },
    });
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.06]);
    return <Shot f={lf} k={k} id="mt67" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // more than 300 civilians: candles and flowers on rubble
  "s67.killing": (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.15], [960, 640, 1.3]);
    return (
      <Shot f={lf} k={k} id="mem67" bg="#100E14"
        far={<g><VGrad id="mem67-s" y={-600} h={1500} top="#0B0F1C" bottom="#2A2430" /><Bloom id="mem67-g" x={960} y={800} r={1100} color="#FFB25A" o={0.25} /></g>}
        back={
          <g>
            {[[-200, 900, 380], [260, 860, 300], [700, 900, 420], [1250, 870, 340], [1700, 900, 400], [2150, 880, 320]].map(([x, y, w], i) => (
              <path key={i} d={`M${x - w / 2},${y + 80} L${x - w / 3},${y - 60} L${x},${y - 110 - 30 * rand(i, 2)} L${x + w / 4},${y - 50} L${x + w / 2},${y + 80} Z`} fill={["#3A3640", "#2E2A34", "#423C46"][i % 3]} />
            ))}
            <rect x={-1200} y={960} width={4600} height={600} fill="#1E1A22" />
          </g>
        }
        air={<Motes2 f={lf} n={20} color="#FFD7A0" o={0.3} />}>
        {Array.from({ length: 16 }, (_, i) => <Candle key={i} x={180 + i * 104 + 20 * rand(i, 3)} y={1000 + (i % 3) * 30} f={lf} h={40 + 40 * rand(i, 4)} seed={i} />)}
        {Array.from({ length: 7 }, (_, i) => <Flowers key={i} x={260 + i * 230} y={1080 + (i % 2) * 20} seed={i} s={1.1} />)}
      </Shot>
    );
  },

  // officials blame Chechen separatists
  s68: (lf, { dur }) => {
    const S = pressRoom(lf, "pr68");
    const k = drift(dur, [960, 560, 1.15], [960, 560, 1.25]);
    return (
      <Shot f={lf} k={k} id="pr68" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(1260,180)">
          <rect x={-10} y={-10} width={620} height={440} fill="#E8E2D6" />
          <path d="M20,300 L120,220 L200,260 L320,180 L440,230 L560,160 L590,360 L20,400 Z" fill="#C9B89A" />
          <path d="M260,240 L340,200 L380,250 L340,300 L270,290 Z" fill="#C0504D" opacity={0.85} />
          <path d="M40,340 L100,260 L160,330 L240,250 L330,320 L430,240 L560,330" stroke="#8A7A62" strokeWidth={6} fill="none" />
          <Word x={300} y={60} text="north caucasus" size={44} color="#2A1E16" />
        </g>
        <g transform="translate(700,880)">
          <rect x={-120} y={0} width={240} height={200} fill="#3A4250" />
          <rect x={-140} y={-16} width={280} height={24} rx={6} fill="#4A5260" />
          {[-40, 0, 40].map((x) => <rect key={x} x={x - 4} y={-110} width={8} height={100} fill="#1E1E24" />)}
        </g>
        <PillCharacter d={OFFICIAL} f={lf} x={700} y={1050} scale={1.2} act={{ seed: 681, expr: [[0, "angry"]], gest: [[0, "rest"], [30, "point"]], look: [[0, 0.8, -0.2]], turn: [[0, 0.3]], talk: [[10, 130]] }} />
      </Shot>
    );
  },

  // the Second Chechen War: mountains, smoke, helicopters, a column (no combat shown)
  "s68.launched": (lf, { dur }) => {
    const k = drift(dur, [800, 560, 1.05], [1100, 560, 1.1]);
    return (
      <Shot f={lf} k={k} id="cc68" bg="#5A5048"
        far={
          <g>
            <VGrad id="cc68-s" y={-600} h={1500} top="#6A6058" bottom="#C8A07A" />
            <path d="M-1200,640 L-700,220 L-300,520 L200,120 L700,480 L1100,180 L1600,520 L2100,240 L2800,600 L3400,300 L3400,900 L-1200,900 Z" fill="#8A7E78" />
            <path d="M-500,300 L-400,360 L-560,360 Z M200,120 L120,200 L280,200 Z M1100,180 L1020,250 L1180,250 Z" fill="#E8E2D6" opacity={0.8} />
            {Array.from({ length: 10 }, (_, i) => {
              const t = ((lf * 0.5 + i * 50) % 500) / 500;
              return <ellipse key={i} cx={300 + (i % 3) * 600 + t * 260} cy={600 - t * 700} rx={90 + t * 320} ry={50 + t * 140} fill="#8A807A" opacity={0.28 * (1 - t)} />;
            })}
            {[0, 1].map((i) => {
              const x = ((lf * (3 + i) + i * 900) % 3200) - 900;
              return (
                <g key={i} transform={`translate(${x},${180 + i * 90}) scale(${0.8 - i * 0.2})`}>
                  <ellipse cx={0} cy={0} rx={90} ry={34} fill="#2A2830" />
                  <rect x={60} y={-10} width={140} height={14} fill="#2A2830" />
                  <rect x={-8} y={-50} width={16} height={20} fill="#2A2830" />
                  <rect x={-160 * Math.cos(lf / 2)} y={-54} width={320 * Math.abs(Math.cos(lf / 2))} height={6} fill="#2A2830" />
                </g>
              );
            })}
          </g>
        }
        back={<g><path d="M-1200,800 Q400,700 1200,780 Q2200,860 3400,760 L3400,1400 L-1200,1400 Z" fill="#6A6050" /></g>}
        mid={<g>{[0, 1, 2, 3, 4].map((i) => <g key={i} transform={`translate(${-200 + i * 520 + ((lf * 1.2) % 520)},${900 + i * 4})`}><Tank f={lf} s={0.45} seed={i + 3} /></g>)}</g>}
        air={<Motes2 f={lf} n={30} color="#C8A07A" o={0.35} />}
      />
    );
  },

  // journalists question the inquiry: corkboard, red string, a question mark
  s69: (lf, { dur }) => {
    const S = stage(lf, "st69", { top: "#2A2430", bottom: "#4A3E46", floor: "#2A2026", cards: ["#3A3040", "#2E2834"], spot: [700, 400], skyline: "none" });
    const k = path([[0, 960, 560, 1.12], [80, 960, 560, 1.15, E.inOutSine], [130, 960, 545, 1.28, E.inOutCubic], [dur, 960, 540, 1.31, E.inOutSine]]);
    const pins = [[1180, 220], [1460, 200], [1300, 420], [1560, 440], [1180, 560]];
    const draw = tween(lf, 20, 150, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="st69" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <rect x={1080} y={120} width={600} height={560} rx={10} fill="#B58C57" />
        {Array.from({ length: 60 }, (_, i) => <circle key={i} cx={1100 + rand(i, 2) * 560} cy={140 + rand(i, 3) * 520} r={3} fill="#9A7448" />)}
        {pins.map(([x, y], i) => (
          <g key={i}>
            <rect x={x - 60} y={y - 46} width={120} height={92} fill="#E8E2D6" transform={`rotate(${(rand(i, 4) - 0.5) * 10},${x},${y})`} />
            <rect x={x - 50} y={y - 36} width={100} height={60} fill={["#5A6070", "#3A3E46", "#6E7480"][i % 3]} transform={`rotate(${(rand(i, 4) - 0.5) * 10},${x},${y})`} />
            <circle cx={x} cy={y - 40} r={9} fill={P.stampRed} />
          </g>
        ))}
        {pins.slice(1).map(([x, y], i) => {
          const [px, py] = pins[i];
          const t = clamp(draw * 4 - i);
          return <path key={i} d={`M${px},${py - 40} L${px + (x - px) * t},${py - 40 + (y - py) * t}`} stroke="#C0392B" strokeWidth={4} />;
        })}
        <g transform="translate(1610,300)" opacity={clamp((lf - 120) / 20)}>
          <Word x={0} y={0} text="?" size={160} weight={800} color={P.stampRed} />
        </g>
        <PillCharacter d={JOURNALIST} f={lf} x={700} y={1020} scale={1.3} act={{ seed: 691, expr: [[0, "curious"], [80, "nervous"]], gest: [[0, "think"]], look: [[0, 0.9, -0.4]], turn: [[0, 0.4]] }} />
        <rect x={360} y={880} width={700} height={30} rx={8} fill="#5A4A3E" />
        <rect x={380} y={910} width={660} height={200} fill="#4A3A30" />
      </Shot>
    );
  },

  // a dossier with a question mark beside a shadowy building photo
  "s69.official": (lf, { dur }) => {
    const S = deskTop(lf, "dt69", { wood: "#4A3E34", leather: "#3E3A44" });
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.2]);
    const tap = Math.max(0, Math.sin((lf / 24) * Math.PI)) ** 4;
    return (
      <Shot f={lf} k={k} id="dt69" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(400,200) rotate(-4)"><Dossier w={560} h={680} label="inquiry" /></g>
        <g transform="translate(1100,240) rotate(5)">
          <rect width={460} height={360} fill="#E8E2D6" />
          <rect x={20} y={20} width={420} height={280} fill="#2A2830" />
          <rect x={120} y={80} width={200} height={220} fill="#141418" />
          {Array.from({ length: 4 }, (_, r) => Array.from({ length: 3 }, (_, c) => <rect key={`${r}${c}`} x={140 + c * 60} y={100 + r * 50} width={30} height={26} fill="#3A3840" />))}
        </g>
        <Word x={1330} y={830} text="?" size={260} weight={800} color={P.stampRed} />
        <InsertHand x={760} y={620 - tap * 30} rot={-160} sleeve="#5D6B57" cuff="#E8E2D6" shape="point" s={1.1} />
      </Shot>
    );
  },

  // the Kremlin denies it: a hand slaps the dossier away
  s70: (lf, { dur }) => {
    const S = deskTop(lf, "dt70", { wood: "#5A3A24", leather: "#2E4A3E" });
    const tS = 40;
    const k = shaken(drift(dur, [960, 540, 1.12], [960, 540, 1.2]), lf, tS, 14, 18);
    const push = tween(lf, tS + 20, tS + 70, 0, 1, E.inOutCubic);
    const hy = lf < tS ? 300 + (lf / tS) * 260 : 560;
    return (
      <Shot f={lf} k={k} id="dt70" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${700 + push * 1700},${300 - push * 60}) rotate(${-4 + push * 20})`}><Dossier w={520} h={620} label="inquiry" /></g>
        <InsertHand x={960 + push * 1700} y={hy} rot={180} sleeve={P.navy} cuff={P.shirt} shape="flat" s={1.4} />
        <g transform="translate(470,700) rotate(-8)"><StampMark text="denied" w={360} size={64} /></g>
      </Shot>
    );
  },

  // terror and anger in a TV-lit courtyard
  s71: (lf, { dur }) => {
    const S = nightBlocks(lf, "nb71", { tv: 1 });
    const k = drift(dur, [960, 640, 1.25], [960, 620, 1.35]);
    const people = [0, 1, 2, 3, 4, 5];
    return (
      <Shot f={lf} k={k} id="nb71" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {people.map((i) => (
          <PillCharacter key={i} d={VOTER(20 + i)} f={lf} x={360 + i * 240} y={1040 + (i % 2) * 30} scale={1.05} tint={["#9EC5E8", 0.18]}
            act={{ seed: 710 + i, expr: [[0, i % 2 ? "nervous" : "angry"], [100 + i * 10, i % 2 ? "angry" : "sad"]], gest: [[0, i % 3 === 0 ? "fist" : i % 3 === 1 ? "clasp" : "fold"]], look: [[0, 0, -0.2]] }} />
        ))}
      </Shot>
    );
  },

  // Putin before the microphones
  s72: (lf, { dur }) => {
    const S = pressRoom(lf, "pr72");
    const k = drift(dur, [960, 600, 1.15], [960, 560, 1.32]);
    const w = Math.min(1, lf / 50);
    const fl = (s: number) => pulse(lf, 58, s * 29, 6, 10);
    return (
      <Shot f={lf} k={k} id="pr72" bg={S.bg} far={S.far} back={S.back}
        air={<rect width={1920} height={1080} fill="#FFFFFF" opacity={0.06 * Math.max(fl(0), fl(1))} />}
        fg={<g>{Array.from({ length: 6 }, (_, i) => <g key={i} transform={`translate(${-100 + i * 420},1240)`}><ellipse cx={0} cy={-120} rx={80} ry={90} fill="#14161C" /><path d="M-130,140 Q-130,-20 0,-20 Q130,-20 130,140 Z" fill="#14161C" /><rect x={-60} y={-220} width={120} height={80} rx={10} fill="#22242C" />{fl(i % 2) > 0.02 && <Bloom id={`pr72-f${i}`} x={0} y={-190} r={220} color="#FFFFFF" o={0.7 * fl(i % 2)} />}</g>)}</g>}>
        <g transform="translate(960,870)">
          {Array.from({ length: 9 }, (_, i) => <g key={i} transform={`rotate(${(i - 4) * 9})`}><rect x={-4} y={-150} width={8} height={140} fill="#1E1E24" /><ellipse cx={0} cy={-156} rx={14} ry={20} fill={["#1E1E24", "#C0392B", "#2F5D8A", "#1E1E24"][i % 4]} /></g>)}
          <rect x={-100} y={0} width={200} height={220} fill="#3A4250" />
        </g>
        <PillCharacter d={P6} f={lf} x={960 + (1 - w) * 200} y={1060} scale={1.35} walk={{ phase: lf / 9, amt: 1 - w }} act={{ seed: 721, expr: [[0, "neutral"], [60, "angry"]], gest: [[0, "rest"], [60, "explain"]], look: [[0, 0, 0]], talk: [[70, dur]] }} />
      </Shot>
    );
  },

  // "hunt down the attackers": stern half-lids, finger jabs
  "s72.vowing": (lf, { dur, T }) => {
    const tH = T.find(72, "hunt");
    const k = shaken(drift(dur, [960, 520, 1.0], [960, 510, 1.04]), lf, tH, 6, 12);
    return (
      <Shot f={lf} k={k} id="pr72v" bg="#2E3440" far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#3D5A80" /><Bloom id="pr72v-b" x={700} y={300} r={900} color="#E8F0FF" o={0.25} /></g>}>
        <PillCharacter d={P6} f={lf} x={960} y={1640} scale={3.6} shadow={false} act={{ seed: 722, expr: [[0, "angry"]], gest: [[0, "rest"], [tH - 8, "point"]], look: [[0, 0, 0]], talk: [[0, dur]] }} />
      </Shot>
    );
  },

  // frail vs decisive: the split diorama
  s73: (lf, { dur }) => {
    // frail (left), then decisive (right): the camera visits each half
    const k = path([[0, 960, 580, 1.1], [40, 960, 580, 1.12, E.inOutSine], [85, 540, 610, 1.3, E.inOutCubic], [130, 550, 610, 1.32, E.inOutSine], [180, 1380, 610, 1.3, E.inOutCubic], [dur, 1390, 600, 1.33, E.inOutSine]]);
    return (
      <Shot f={lf} k={k} id="sp73" bg="#141018"
        far={
          <g>
            <rect x={-1200} y={-800} width={2160} height={2400} fill="#3A2A22" />
            <rect x={960} y={-800} width={2400} height={2400} fill="#2B3E6B" />
            <Bloom id="sp73-w" x={480} y={300} r={600} color="#E2B04A" o={0.35} />
            <Bloom id="sp73-c" x={1440} y={300} r={700} color="#C9E0FF" o={0.45} />
          </g>
        }
        back={<g><rect x={950} y={-800} width={20} height={2400} fill="#0E0C10" /><rect x={-1200} y={940} width={4600} height={600} fill="#1E1A22" /></g>}>
        <g transform="translate(480,180)">
          <rect x={-6} y={0} width={12} height={180} fill="#2A2420" />
          <path d="M-90,180 Q-90,120 0,120 Q90,120 90,180 Z" fill="#5A4A3E" />
          <Bloom id="sp73-lamp" x={0} y={200} r={300} color="#E2B04A" o={0.35 * (0.8 + 0.2 * Math.sin(lf / 9))} />
        </g>
        <g transform={`rotate(${2 + 2 * Math.sin(lf / 50)},480,950)`}>
          <PillCharacter d={YELTSIN_FRAIL} f={lf} x={480} y={950} scale={1.3} act={{ seed: 731, expr: [[0, "tired"]], gest: [[0, "rest"]], look: [[0, -0.2, 0.7]] }} />
        </g>
        <PillCharacter d={P6} f={lf} x={1440} y={950} scale={1.25} act={{ seed: 732, expr: [[0, "neutral"], [120, "proud"]], gest: [[0, "rest"]], look: [[0, 0, 0]] }} />
      </Shot>
    );
  },

  // the poll bar rises 2% -> 42%
  s74: (lf, { dur, T }) => {
    const S = deskTop(lf, "dt74", { wood: "#4A3E34", leather: "#3E4A3E" });
    const k = drift(dur, [960, 560, 1.15], [1060, 560, 1.3]);
    const t42 = T.find(74, "42");
    const v = 2 + 40 * tween(lf, t42 - 50, t42, 0, 1, E.inOutCubic);
    const H = 560;
    return (
      <Shot f={lf} k={k} id="dt74" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(360,120) rotate(-2)">
          <rect width={1200} height={860} fill="#EDE6DA" />
          <rect x={40} y={40} width={1120} height={110} fill="#DCD3C2" />
          {[0, 1, 2].map((i) => <rect key={i} x={60} y={60 + i * 30} width={600 - i * 120} height={14} fill="#8A8478" />)}
          {Array.from({ length: 14 }, (_, i) => <rect key={i} x={60} y={210 + i * 40} width={320} height={10} fill="#B8B0A0" />)}
          <g transform="translate(460,760)">
            <rect x={0} y={0} width={660} height={4} fill="#3A3E46" />
            <rect x={80} y={-H * 0.02 - 6} width={160} height={H * 0.02 + 6} fill="#8A8478" />
            <Word x={160} y={-40} text="2%" size={54} weight={800} color="#5A5650" />
            <Word x={160} y={60} text="august" size={40} color="#3A3E46" />
            <rect x={400} y={-H * (v / 100) * 1.6 - 6} width={160} height={H * (v / 100) * 1.6 + 6} fill={U.crimson} />
            <Word x={480} y={-H * (v / 100) * 1.6 - 30} text={`${Math.round(v)}%`} size={60} weight={800} color={U.crimson} />
            <Word x={480} y={60} text="november" size={40} color="#3A3E46" />
          </g>
        </g>
      </Shot>
    );
  },

  // 50% by December: the crowd turns, half lights gold
  "s74.and": (lf, { dur }) => {
    const S = stage(lf, "st74", { top: "#1C2550", bottom: "#3B4A86", floor: "#1A2048", cards: ["#26346B", "#1F2A5C"], spot: [960, 380], skyline: "kremlin" });
    const k = drift(dur, [960, 600, 1.1], [960, 600, 1.0]);
    const cols = 14, rows = 4;
    return (
      <Shot f={lf} k={k} id="st74" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        {Array.from({ length: cols * rows }, (_, n) => {
          const i = n % cols, j = Math.floor(n / cols);
          const turn = clamp((lf - 10 - i * 4) / 14);
          const gold = i < cols / 2 && turn > 0.5;
          const x = 180 + i * 112 + (j % 2) * 40, y = 760 + j * 80;
          return (
            <g key={n} transform={`translate(${x},${y})`}>
              {gold && <Bloom id={`st74-${n}`} x={0} y={-50} r={70} color={U.gold} o={0.4} />}
              <Citizen s={0.95 + j * 0.08} f={lf} seed={n * 3} color={gold ? U.gold : CITIZEN_COLORS[n % CITIZEN_COLORS.length]} hair={HAIRS[n % HAIRS.length]} skin={P.skinFair[n % 3]} look={-1 + 2 * turn * (x < 960 ? 1 : -1) * 0.5} />
            </g>
          );
        })}
        <g transform="translate(1560,300)" opacity={clamp((lf - 60) / 20)}>
          <rect x={-170} y={-120} width={340} height={240} rx={16} fill={U.cream} />
          <rect x={-170} y={-120} width={340} height={40} rx={16} fill={U.gold} />
          <Word x={0} y={30} text="50%" size={110} weight={800} color={U.tv} />
          <Word x={0} y={96} text="december" size={34} color="#3A3E46" />
        </g>
      </Shot>
    );
  },

  // New Year's Eve: the old president on TV
  s75: (lf, { dur }) => {
    const S = livingRoom(lf, "lv75", 1);
    const k = drift(dur, [1100, 600, 1.1], [1100, 580, 1.2]);
    return (
      <Shot f={lf} k={k} id="lv75" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(1320,620)">
          <rect x={-300} y={220} width={600} height={300} fill="#3A2A26" />
          <TVSet f={lf} id="lv75tv">
            <rect x={-220} y={-170} width={440} height={330} fill="#3D5A80" />
            <g transform="translate(-150,-150)"><Bust d={YELTSIN} f={lf} w={300} h={260} expr="neutral" /></g>
          </TVSet>
        </g>
        {[0, 1, 2].map((i) => (
          <PillCharacter key={i} d={VOTER(30 + i)} f={lf} x={620 + i * 230} y={1180} scale={1.5} back act={{ seed: 750 + i, expr: [[0, "neutral"]], gest: [[0, "rest"]] }} tint={["#0E0A10", 0.55]} />
        ))}
      </Shot>
    );
  },

  // resigned on television
  "s75.resigned": (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.04]);
    const nod = tween(lf, 10, 50, 0, 1, E.inOutSine);
    return (
      <Shot f={lf} k={k} id="tv75" bg="#0E0A10" far={<Bloom id="tv75-b" x={960} y={540} r={1100} color="#9EC5E8" o={0.25} />}>
        <g transform="translate(960,520) scale(2.1)">
          <TVSet f={lf} id="tv75s">
            <rect x={-220} y={-170} width={440} height={330} fill="#3D5A80" />
            <g transform={`translate(-150,${-150 + nod * 14}) rotate(${nod * 4},150,260)`}><Bust d={YELTSIN} f={lf} w={300} h={260} expr={nod > 0.5 ? "neutral" : "earnest"} look={nod * 0.4} /></g>
          </TVSet>
        </g>
      </Shot>
    );
  },

  // acting president: the chair is slightly too big
  s76: (lf, { dur }) => {
    const S = kremlinOffice(lf, "ko76");
    const k = drift(dur, [960, 600, 1.2], [960, 590, 1.32]);
    const sit = tween(lf, 6, 40, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="ko76" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(960,960)">
          <rect x={-200} y={-620} width={400} height={520} rx={60} fill="#5A2A22" />
          <rect x={-170} y={-590} width={340} height={460} rx={44} fill="#6A3428" />
          <rect x={-230} y={-160} width={460} height={70} rx={20} fill="#6A3428" />
          {[-200, 200].map((x) => <rect key={x} x={x - 30} y={-300} width={60} height={220} rx={20} fill="#5A2A22" />)}
        </g>
        <PillCharacter d={P6} f={lf} x={960} y={960 - 60 * sit} scale={1.1} sit={sit} fidget={lf > 50 && lf < 80 ? 1 : 0} act={{ seed: 761, expr: [[0, "neutral"]], gest: [[0, "rest"], [50, "clasp"]], look: [[0, 0.4, 0], [60, -0.4, 0], [90, 0, 0]] }} />
        <g transform="translate(960,900)"><BigDesk w={1000} /></g>
      </Shot>
    );
  },

  // the decree, signed and sealed
  s77: (lf, { dur }) => {
    const S = deskTop(lf, "dt77", { wood: "#5A3A24", leather: "#2E4A3E" });
    const k = drift(dur, [960, 560, 1.1], [960, 560, 1.2]);
    const sig = clamp((lf - 20) / 60);
    const seal = lf < 110 ? 0 : spr(lf, 110, SPR.snap);
    const sp = (u: number) => [1040 + u * 340, 720 + 20 * Math.sin(u * 16) - 20 * Math.sin(u * 4)];
    const pts = Array.from({ length: 50 }, (_, i) => sp((i / 49) * sig));
    const tip = sp(sig);
    return (
      <Shot f={lf} k={k} id="dt77" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(540,120) rotate(-1)">
          <Sheet w={880} h={820} lines={11} seed={7} />
          <rect x={60} y={50} width={760} height={60} fill="#E8E2D6" />
          <Word x={440} y={96} text="decree" size={48} color="#3A2A14" />
        </g>
        <path d={`M${pts.map((p) => p.join(",")).join(" L")}`} stroke="#1E2A4A" strokeWidth={6} fill="none" strokeLinecap="round" />
        {lf < 100 && <InsertHand x={tip[0] + 70} y={tip[1] - 110} rot={-40} sleeve={P6.cloth} cuff={P6.shirt} shape="pinch" s={1.1} />}
        {seal > 0 && (
          <g transform={`translate(760,820) scale(${seal})`}>
            <circle r={70} fill="#9E2A2B" />
            <circle r={52} fill="#B23A3A" />
            <path d="M0,-30 L9,-9 L30,-9 L13,4 L19,25 L0,12 L-19,25 L-13,4 L-30,-9 L-9,-9 Z" fill="#7A1E1E" />
          </g>
        )}
      </Shot>
    );
  },

  // immunity: a glass shield rises over the family photo
  "s77.immunity": (lf, { dur }) => {
    const S = deskTop(lf, "dt77b", { wood: "#5A3A24", leather: "#2E4A3E" });
    const k = drift(dur, [960, 540, 1.15], [960, 540, 1.25]);
    const up = tween(lf, 10, 70, 0, 1, E.outCubic);
    return (
      <Shot f={lf} k={k} id="dt77b" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(560,220)">
          <rect x={-20} y={-20} width={840} height={600} fill={P.brass} />
          <rect width={800} height={560} fill="#C9B89A" />
          {[0, 1, 2, 3].map((i) => <g key={i} transform={`translate(${60 + i * 180},${120 + (i % 2) * 30})`}><GenericBust w={170} h={210 - (i === 0 ? 0 : 20)} seed={10 + i} bg="#C9B89A" /></g>)}
        </g>
        <g transform={`translate(0,${(1 - up) * 700})`} opacity={0.9}>
          <path d="M480,180 L1440,180 L1440,700 Q1440,860 960,920 Q480,860 480,700 Z" fill="#C9E0FF" opacity={0.28} />
          <path d="M480,180 L1440,180 L1440,700 Q1440,860 960,920 Q480,860 480,700 Z" fill="none" stroke="#E8F4FF" strokeWidth={10} opacity={0.8} />
          <path d="M560,240 L700,240 L560,520 Z" fill="#FFFFFF" opacity={0.25} />
        </g>
      </Shot>
    );
  },

  // March 2000: the ballot drops
  s78: (lf, { dur }) => {
    const k = drift(dur, [960, 600, 1.15], [960, 600, 1.25]);
    const drop = tween(lf, 60, 90, 0, 1, E.inCubic);
    return (
      <Shot f={lf} k={k} id="pl78" bg="#3A3E46"
        far={<rect x={-1200} y={-800} width={4600} height={2400} fill="#C9C2B4" />}
        back={
          <g>
            <Wall id="pl78-w" y0={-400} floor={930} color="#C9C2B4" kind="wainscot" lower="#8A9AA8" />
            {[300, 640].map((x, i) => (
              <g key={x} transform={`translate(${x},180)`}>
                <rect x={-10} y={-10} width={300} height={400} fill="#E8E2D6" />
                <g transform="translate(15,20)"><Bust d={P6} f={lf} w={250} h={260} expr="neutral" seed={i + 4} /></g>
                <rect x={0} y={300} width={280} height={80} fill="#2F5D8A" />
              </g>
            ))}
            <g transform="translate(1560,300)">
              <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#8A8478" />
              <g transform="translate(-150,-110)"><YearCard year="2000" sub="march" w={300} h={220} color={CH.setback.red} /></g>
            </g>
          </g>
        }
        mid={<Floor id="pl78-f" y={930} color="#8A7A62" kind="tile" />}>
        <g transform="translate(1160,1000)">
          <rect x={-130} y={-300} width={260} height={300} rx={10} fill="#E8E2D6" />
          <rect x={-130} y={-300} width={260} height={40} rx={10} fill="#C0392B" />
          <rect x={-60} y={-306} width={120} height={14} rx={6} fill="#3A3E46" />
          <rect x={-90} y={-200} width={180} height={60} rx={10} fill="#2F5D8A" />
        </g>
        {drop < 1 && <rect x={1120} y={600 + drop * 110} width={80} height={110 * (1 - drop * 0.8)} fill="#F4F0E6" transform="rotate(4,1160,650)" />}
        <PillCharacter d={VOTER(40)} f={lf} x={880} y={1010} scale={1.25} act={{ seed: 781, expr: [[0, "neutral"], [90, "happy"]], gest: [[0, "show"], [70, "rest"]], look: [[0, 0.7, 0.3]], turn: [[0, 0.3]] }} />
      </Shot>
    );
  },

  // the old court places a small pawn with his face
  s79: (lf, { dur }) => {
    const k = drift(dur, [960, 560, 1.1], [960, 580, 1.22]);
    const place = tween(lf, 40, 100, 0, 1, E.inOutCubic);
    const court = [OLIG1, OLIG2, YELTSIN, OLIG3];
    return (
      <Shot f={lf} k={k} id="ch79" bg="#1E1612"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#3A2A1E" /><Bloom id="ch79-l" x={960} y={200} r={900} color="#FFD7A0" o={0.35} /></g>}
        back={<g><rect x={-1200} y={-800} width={4600} height={1300} fill="#4A3426" />{Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={-800} width={6} height={1300} fill="#3A2818" />)}</g>}>
        {court.map((d, i) => (
          <PillCharacter key={i} d={d} f={lf} x={360 + i * 400} y={880} scale={1.15} facing={i < 2 ? 1 : -1} act={{ seed: 790 + i, expr: [[0, "scheming"], [80 + i * 10, "proud"]], gest: [[0, i === 2 ? "point" : "fold"]], look: [[0, 0, 0.6]] }} />
        ))}
        <g transform="translate(960,900)">
          <rect x={-560} y={0} width={1120} height={40} rx={10} fill="#5A3A24" />
          <rect x={-520} y={40} width={1040} height={260} fill="#4A2E1C" />
          <g transform="translate(0,-10)"><Chessboard size={90} persp={0.3} /></g>
          {[-280, -150, 200, 310].map((x, i) => <g key={x} transform={`translate(${x},${-20 + (i % 2) * 40})`}><Piece kind="fat" color="#C9A227" s={0.7} /></g>)}
          <g transform={`translate(${60},${-200 + place * 180})`}>
            <Piece kind="pawn" color="#E8E2D6" s={0.75} />
            <g transform="translate(0,-108) scale(0.18)"><Bust d={P6} f={lf} w={260} h={260} expr="neutral" /></g>
          </g>
        </g>
      </Shot>
    );
  },

  // top-down: the small pawn among fat gold pieces
  "s79.to": (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.12]);
    return (
      <Shot f={lf} k={k} id="ch79b" bg="#1E1612" far={<rect x={-1200} y={-800} width={4600} height={2400} fill="#2A1E16" />}>
        <g transform="translate(960,540)"><Chessboard size={130} persp={1} /></g>
        {[[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]].map(([dx, dy], i) => (
          <g key={i} transform={`translate(${960 + dx * 150},${540 + dy * 150})`}>
            <circle r={62} fill="#000" opacity={0.3} transform="translate(6,8)" />
            <circle r={62} fill="#C9A227" /><circle r={42} fill="#E0B84A" /><circle r={18} fill="#F2D98C" />
          </g>
        ))}
        <g transform="translate(960,540)">
          <circle r={36} fill="#000" opacity={0.3} transform="translate(5,6)" />
          <circle r={36} fill="#E8E2D6" /><circle r={22} fill="#F4F0E6" />
        </g>
      </Shot>
    );
  },

  // the pawn's shadow grows into a king
  s80: (lf, { dur }) => {
    const g = tween(lf, 10, dur - 20, 0, 1, E.inOutCubic);
    const k = drift(dur, [960, 600, 1.4], [960, 560, 1.2]);
    return (
      <Shot f={lf} k={k} id="ch80" bg="#141018"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#2A1E16" /><Bloom id="ch80-l" x={500} y={500} r={700} color="#FFD7A0" o={0.4} /></g>}>
        <g transform="translate(960,900)"><Chessboard size={150} persp={0.35} /></g>
        <g transform={`translate(1000,880) skewX(-50) scale(1,${0.45 + g * 0.55})`} opacity={0.75}>
          <g transform={`scale(${1.2 + g * 1.6})`}>
            <g opacity={1 - g}><Piece kind="pawn" color="#0A0808" /></g>
            <g opacity={g}><Piece kind="king" color="#0A0808" /></g>
          </g>
        </g>
        <g transform="translate(960,900)"><Piece kind="pawn" color="#E8E2D6" s={1.1} /></g>
      </Shot>
    );
  },

  // a restorer of state power: the clamp pulls the crack closed
  s81: (lf, { dur }) => {
    const center: LL = [80, 58];
    const scale = 820;
    const rect: [number, number, number, number] = [160, 60, 1600, 900];
    const close = tween(lf, 20, dur - 20, 0, 1, E.inOutSine);
    const S = mapWall(lf, "mw81", {
      center, scale, rect, hl: { "643": "#C9705A" },
      extra: (pr) => {
        const m = pr(PLACE.moscow);
        const cr = crackPaths(m[0], m[1], -0.1, 900, 7, 4);
        return <g opacity={1 - close * 0.95}><Crack paths={cr} prog={1} color="#2A1E1A" w={6} /></g>;
      },
    });
    const k = drift(dur, [960, 560, 1.15], [960, 560, 1.22]);
    return (
      <Shot f={lf} k={k} id="mw81" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <g transform="translate(1160,420)">
          <rect x={-40} y={-260} width={80} height={520} rx={16} fill="#5A6070" />
          <rect x={-200} y={-280} width={400} height={60} rx={16} fill="#6E7480" />
          <rect x={-200} y={220} width={400} height={60} rx={16} fill="#6E7480" />
          <g transform={`rotate(${close * 720})`}><rect x={-160} y={-14} width={320} height={28} rx={12} fill="#8A8F99" /><circle r={30} fill="#6E7480" /></g>
        </g>
        <PillCharacter d={P6} f={lf} x={900} y={1120} scale={1.6} back act={{ seed: 811, expr: [[0, "angry"]], gest: [[0, "raise"]] }} />
      </Shot>
    );
  },
};

