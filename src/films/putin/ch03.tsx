// Chapter 3, the forced pivot: Dresden (sentences 23-38). Oppression in steel blue, then fire.
import React from "react";
import { E, clamp, noise1, rand, shade, spr, tween } from "../../lib/anim";
import { SPR } from "../../style/tokens";
import { Flame } from "../../components/fx/fx";
import { Beats } from "./beat";
import { COMMANDER, COLLEAGUE, P4, P4coat, STASI, VOTER } from "./cast";
import { Globe, PLACE, gview, mapProjector } from "./globe";
import { CH, P } from "./palette";
import { PillCharacter, pillHead } from "./rig";
import { Crack, Planes, crackPaths, deskTop, mapWall, pulse, ussrFill } from "./sets";
import { OfficeDesk, dresdenOffice } from "./ch01";
import { Bloom, Dossier, Embers, Floor, Motes2, Plate, RotaryPhone, Shot, SnowFall, StampMark, TallWindow, VGrad, Wall, Word, YearCard, drift, path, shaken } from "./shot";
import { Citizen, CITIZEN_COLORS, HAIRS, InsertHand } from "./things";

const D = CH.dresden;

// ------------------------------------------------------------------ sets
const berlinSplit = (f: number, id: string): Planes => ({
  bg: D.charcoal,
  far: (
    <g>
      <rect x={-1200} y={-800} width={1960} height={2400} fill="#3E4A6C" />
      <rect x={760} y={-800} width={3000} height={2400} fill={D.charcoal} />
      <Bloom id={`${id}-glow`} x={300} y={500} r={900} color="#FFD27A" o={0.35} />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={900 + rand(i, 2) * 1800} cy={rand(i, 3) * 500} r={1.5} fill={P.star} opacity={0.5 + 0.4 * Math.sin(f / 20 + i)} />)}
      <circle cx={1700} cy={180} r={40} fill="#E7E3DA" opacity={0.8} />
    </g>
  ),
  back: (
    <g>
      <rect x={-1200} y={760} width={4600} height={900} fill="#2A3040" />
      {/* the two plinths */}
      <rect x={-260} y={720} width={1020} height={90} rx={12} fill="#5A6070" />
      <rect x={1100} y={720} width={1020} height={90} rx={12} fill="#4A5060" />
    </g>
  ),
  mid: (
    <g>
      {/* Berlin: bright towers, a TV-tower-like needle, windows */}
      {[[-180, 300], [-40, 420], [120, 260], [280, 380], [430, 330], [580, 450]].map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={720 - h} width={120} height={h} fill={["#4E5E86", "#5B6BB0", "#465680"][i % 3]} />
          {Array.from({ length: Math.floor(h / 40) }, (_, r) =>
            [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x + 14 + c * 36} y={740 - h + r * 40} width={22} height={18} fill="#FFD98C" opacity={0.4 + 0.5 * ((Math.floor(f / 40) + r * 3 + c + i) % 5 > 1 ? 1 : 0.2)} />),
          )}
        </g>
      ))}
      <g transform="translate(360,720)">
        <rect x={-8} y={-640} width={16} height={640} fill="#8E97A4" />
        <circle cx={0} cy={-560} r={44} fill="#B9C2CE" />
        <rect x={-3} y={-760} width={6} height={130} fill="#B9C2CE" />
        <circle cx={0} cy={-762} r={6} fill="#E0463A" opacity={0.5 + 0.5 * Math.sin(f / 8)} />
      </g>
      {/* Dresden: one lamp, a duck pond, low roofs */}
      {[[1200, 120], [1380, 150], [1820, 110]].map(([x, h], i) => (
        <g key={i}>
          <rect x={x} y={720 - h} width={160} height={h} fill="#3A4050" />
          <path d={`M${x - 10},${720 - h} L${x + 80},${640 - h} L${x + 170},${720 - h} Z`} fill="#2E3442" />
        </g>
      ))}
      <ellipse cx={1660} cy={700} rx={150} ry={26} fill="#3E4A5C" />
      <g transform={`translate(${1620 + 30 * Math.sin(f / 80)},690)`}>
        <ellipse cx={0} cy={0} rx={16} ry={9} fill="#E7E3DA" />
        <circle cx={12} cy={-8} r={6} fill="#E7E3DA" />
        <path d="M17,-8 L24,-6 L17,-5 Z" fill="#E0A458" />
      </g>
      <g transform="translate(1560,720)">
        <rect x={-5} y={-200} width={10} height={200} fill="#1E2330" />
        <rect x={-20} y={-220} width={40} height={30} rx={6} fill="#1E2330" />
        <Bloom id={`${id}-lmp`} x={0} y={-190} r={130} color="#FFE2A0" o={0.5} />
      </g>
      <g transform="translate(250,790)"><Plate text="berlin" w={240} h={60} size={36} bg="#C9CED6" /></g>
      <g transform="translate(1610,790)"><Plate text="dresden" w={260} h={60} size={36} bg="#C9CED6" /></g>
    </g>
  ),
});

export const monument = (f: number, id: string, opt: { frost?: number; year?: string; strings?: number } = {}): Planes => {
  const { frost = 0, year, strings = 0 } = opt;
  const stone = frost ? "#7E8C9E" : "#4E5868";
  return {
    bg: D.steel,
    far: (
      <g>
        <VGrad id={`${id}-sky`} y={-1400} h={2600} top={frost ? "#6B7A8F" : "#5A6678"} bottom={frost ? "#C3CAD3" : "#A9B4C2"} />
        {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={-300 + ((i * 600 + f * 0.4) % 3000)} cy={-300 + (i % 3) * 120} rx={400} ry={60} fill="#C3CAD3" opacity={0.25} />)}
      </g>
    ),
    back: (
      <g>
        {/* slab housing blocks */}
        {Array.from({ length: 6 }, (_, i) => (
          <g key={i}>
            <rect x={-900 + i * 700} y={360 + (i % 2) * 60} width={520} height={700} fill={shade("#7C8794", -0.05 * (i % 3))} />
            {Array.from({ length: 10 }, (_, r) => Array.from({ length: 6 }, (_, c) => <rect key={`${r}${c}`} x={-870 + i * 700 + c * 84} y={390 + (i % 2) * 60 + r * 64} width={50} height={30} fill="#5A6370" />))}
          </g>
        ))}
        {year && (
          <g transform="translate(1560,620)">
            <rect x={-170} y={-130} width={340} height={260} rx={10} fill="#3A4050" />
            <g transform="translate(-150,-110)"><YearCard year={year} w={300} h={220} color={D.crimson} /></g>
          </g>
        )}
      </g>
    ),
    mid: (
      <g>
        <rect x={-1200} y={940} width={4600} height={600} fill="#6B7480" />
        {/* the giant worker statue: one arm raised with a hammer */}
        <g transform="translate(860,940) scale(0.72)">
          <rect x={-260} y={-120} width={520} height={120} fill="#5A6370" />
          <rect x={-200} y={-240} width={400} height={130} fill="#6B7480" />
          <rect x={-90} y={-560} width={70} height={330} rx={30} fill={stone} />
          <rect x={20} y={-560} width={70} height={330} rx={30} fill={shade(stone, -0.1)} />
          <rect x={-130} y={-900} width={260} height={380} rx={80} fill={stone} />
          <rect x={-130} y={-900} width={90} height={380} rx={40} fill={shade(stone, 0.1)} />
          <ellipse cx={0} cy={-990} rx={90} ry={100} fill={stone} />
          <path d="M100,-860 L260,-1120 L300,-1100 L150,-840 Z" fill={stone} />
          <rect x={250} y={-1220} width={40} height={140} fill={shade(stone, -0.15)} transform="rotate(30,270,-1150)" />
          <rect x={230} y={-1240} width={120} height={60} fill={shade(stone, -0.2)} transform="rotate(30,270,-1150)" />
          <path d="M-110,-860 L-220,-620 L-180,-600 L-80,-820 Z" fill={stone} />
          {frost > 0 && (
            <g opacity={frost}>
              <path d="M-88,-1010 Q-88,-1090 0,-1090 Q88,-1090 88,-1010 Q44,-1040 0,-1030 Q-44,-1040 -88,-1010 Z" fill="#F4F6F8" />
              <path d="M-130,-900 L130,-900 L120,-880 L-120,-880 Z" fill="#F4F6F8" />
              <rect x={-200} y={-245} width={400} height={14} fill="#F4F6F8" />
            </g>
          )}
          {strings > 0 &&
            [[-200, -610], [270, -1130], [0, -1080]].map(([x, y], i) => (
              <path key={i} d={`M${x},${y} Q${x + 30 * Math.sin(f / 50 + i)},${(y - 2400) / 2} ${x + 40},-2400`} stroke="#E8E2D6" strokeWidth={4} fill="none" opacity={0.7 * strings} />
            ))}
        </g>
      </g>
    ),
  };
};

const villa = (f: number, id: string, opt: { crowd?: number; torch?: number } = {}): Planes => ({
  bg: "#141824",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-900} h={2000} top="#141824" bottom="#3E4A5C" />
      <circle cx={1500} cy={140} r={46} fill="#E7E3DA" opacity={0.85} />
      {Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={-200 + ((i * 700 + f * 0.3) % 3000)} cy={200 + (i % 2) * 60} rx={420} ry={50} fill="#3E4A5C" opacity={0.6} />)}
      {/* baroque roofline across the river */}
      <path d="M-1200,560 L-600,560 L-560,420 Q-520,360 -480,420 L-440,560 L200,560 L240,380 Q300,300 360,380 L400,560 L2000,560 L2040,460 L2100,460 L2140,560 L3400,560 L3400,700 L-1200,700 Z" fill="#232836" />
    </g>
  ),
  back: (
    <g>
      {/* the villa */}
      <rect x={560} y={240} width={900} height={560} fill="#A9A08E" />
      <path d="M520,250 L1010,90 L1500,250 Z" fill="#5E4A3E" />
      {Array.from({ length: 2 }, (_, r) =>
        Array.from({ length: 5 }, (_, c) => {
          const lit = (r + c) % 3 === 0;
          return (
            <g key={`${r}${c}`}>
              {lit && <Bloom id={`${id}-w${r}${c}`} x={660 + c * 175} y={380 + r * 210} r={110} color="#FFD98C" o={0.4} />}
              <rect x={620 + c * 175} y={320 + r * 210} width={80} height={130} fill={lit ? "#FFD98C" : "#3A3E46"} />
            </g>
          );
        }),
      )}
      <rect x={-1200} y={800} width={4600} height={600} fill="#2E3442" />
    </g>
  ),
  mid: (
    <g>
      {/* iron fence and gate */}
      <rect x={-1200} y={740} width={4600} height={10} fill="#141820" />
      <rect x={-1200} y={880} width={4600} height={10} fill="#141820" />
      {Array.from({ length: 80 }, (_, i) => {
        const x = -1200 + i * 60;
        if (x > 880 && x < 1140) return null;
        return <path key={i} d={`M${x},920 L${x},700 L${x - 8},712 L${x},690 L${x + 8},712 L${x},700`} stroke="#141820" strokeWidth={8} fill="#141820" />;
      })}
      <rect x={870} y={660} width={30} height={260} fill="#141820" />
      <rect x={1130} y={660} width={30} height={260} fill="#141820" />
      <rect x={-1200} y={920} width={4600} height={600} fill="#3A3E46" />
    </g>
  ),
});

/** a crowd of glyph citizens with candles and torches. */
export const CandleCrowd: React.FC<{ f: number; x0: number; x1: number; y: number; rows?: number; s?: number; advance?: number; seed?: number; o?: number }> = ({ f, x0, x1, y, rows = 3, s = 1, advance = 0, seed = 1, o = 1 }) => (
  <g opacity={o}>
    {Array.from({ length: rows }, (_, j) => {
      const n = Math.round((x1 - x0) / (60 * s));
      return Array.from({ length: n }, (_, i) => {
        const x = x0 + i * 60 * s + (j % 2) * 30 * s + 10 * noise1(f / 80 + i, seed + j);
        const yy = y + j * 50 * s - advance * (1 + j * 0.2);
        const torch = (i + j * 3 + seed) % 5 === 0;
        return (
          <g key={`${j}-${i}`} transform={`translate(${x},${yy})`}>
            <Citizen s={s * (0.85 + j * 0.12)} f={f} seed={seed + i * 7 + j} color={shade(CITIZEN_COLORS[(i + j) % CITIZEN_COLORS.length], -0.35)} skin={shade(P.skinFair[1], -0.2)} hair={HAIRS[(i * 3 + j) % HAIRS.length]} look={-0.3} />
            <g transform={`translate(${24 * s},${-70 * s})`}>
              <rect x={-2} y={0} width={4} height={torch ? 60 * s : 20 * s} fill={torch ? "#5A3B2A" : "#F2E3C6"} />
              <Flame x={0} y={0} s={torch ? 0.9 * s : 0.4 * s} f={f + i * 5} seed={i + j} />
              <Bloom id={`cc-${seed}-${j}-${i}`} x={0} y={-6} r={(torch ? 90 : 40) * s} color="#FFB25A" o={0.35} />
            </g>
          </g>
        );
      });
    })}
  </g>
);

const garrison = (f: number, id: string): Planes => ({
  bg: "#2A2E26",
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-600} h={1500} top="#5A6678" bottom="#A9B4C2" />
      <rect x={-1200} y={560} width={4600} height={800} fill="#6B6A55" />
      {[200, 700, 1300, 1800].map((x, i) => (
        <g key={i} transform={`translate(${x},${640 + (i % 2) * 20}) scale(0.8)`}>
          <rect x={-150} y={-60} width={300} height={70} rx={20} fill="#4E5A3E" />
          <rect x={-70} y={-110} width={150} height={60} rx={18} fill="#56603F" />
          <rect x={70} y={-94} width={200} height={16} fill="#4E5A3E" />
          {Array.from({ length: 4 }, (_, k) => {
            const t = ((f + k * 15 + i * 9) % 60) / 60;
            return <circle key={k} cx={-160 - t * 60} cy={-20 - t * 40} r={8 + t * 14} fill="#8A8F99" opacity={0.4 * (1 - t)} />;
          })}
        </g>
      ))}
    </g>
  ),
  back: (
    <g>
      <path fillRule="evenodd" fill="#6E7458" d="M-1200,-800 L3400,-800 L3400,900 L-1200,900 Z M140,200 L1060,200 L1060,700 L140,700 Z" />
      <rect x={130} y={190} width={940} height={520} fill="none" stroke="#4E5440" strokeWidth={22} />
      <rect x={590} y={200} width={14} height={500} fill="#4E5440" />
      {/* the map with a line to Moscow */}
      <rect x={1300} y={160} width={520} height={380} fill="#D9D0BE" />
      <path d="M1360,460 Q1500,300 1760,240" stroke={D.crimson} strokeWidth={6} fill="none" strokeDasharray="14 10" />
      <circle cx={1360} cy={460} r={10} fill={D.crimson} />
      <circle cx={1760} cy={240} r={14} fill={D.crimson} />
      <rect x={-1200} y={900} width={4600} height={600} fill="#5A5446" />
    </g>
  ),
  fg: (
    <g>
      {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={1980 + (i % 3) * 40} cy={1060 + Math.floor(i / 3) * 40} r={14} fill={[D.crimson, "#2F5D8A", "#C9A227"][i % 3]} />)}
    </g>
  ),
});

const basement = (f: number, id: string, opt: { heat?: number; day?: number } = {}): Planes => {
  const { heat = 0.5, day = 0 } = opt;
  return {
    bg: "#1A1210",
    far: (
      <g>
        <rect x={-1200} y={-800} width={4600} height={2400} fill="#2A1C18" />
        <rect x={1400} y={40} width={300} height={140} fill={day > 0.5 ? "#C3CAD3" : "#1E2330"} />
        <rect x={1400} y={40} width={300} height={140} fill="none" stroke="#3A2A24" strokeWidth={16} />
        {[1475, 1550, 1625].map((x) => <rect key={x} x={x} y={40} width={8} height={140} fill="#3A2A24" />)}
      </g>
    ),
    back: (
      <g>
        <Wall id={`${id}-w`} y0={-400} floor={900} color="#6E3A2E" kind="brick" />
        <path d="M-1200,-100 Q960,-400 3400,-100 L3400,-800 L-1200,-800 Z" fill="#3A2420" />
        {/* pipes */}
        <rect x={-1200} y={60} width={4600} height={36} fill="#5A5048" />
        <rect x={-1200} y={110} width={4600} height={22} fill="#4A4038" />
        {[300, 1200, 2100].map((x) => <rect key={x} x={x} y={40} width={50} height={76} rx={8} fill="#6A6058" />)}
      </g>
    ),
    mid: (
      <g>
        <Floor id={`${id}-f`} y={900} color="#4A3A32" kind="concrete" />
        <Bloom id={`${id}-heat`} x={960} y={640} r={900} color="#FF7A3A" o={0.25 + 0.35 * heat} />
      </g>
    ),
    fg: (
      <g>
        {/* coal shovel and file boxes */}
        <g transform="translate(-60,1200) rotate(-30)">
          <rect x={-10} y={-500} width={20} height={460} fill="#5A3B2A" />
          <path d="M-70,-40 L70,-40 L60,80 L-60,80 Z" fill="#3A3E46" />
        </g>
        {[1800, 2040].map((x, i) => (
          <g key={x} transform={`translate(${x},${1200 - i * 30})`}>
            <rect x={-120} y={-200} width={240} height={200} rx={6} fill="#B58C57" />
            <rect x={-120} y={-200} width={240} height={34} fill="#9E7848" />
            <rect x={-40} y={-140} width={80} height={36} fill={P.paper} />
          </g>
        ))}
      </g>
    ),
  };
};

/** the furnace (act plane). Origin = floor centre. */
const Furnace: React.FC<{ f: number; heat: number; burst?: number; strain?: number }> = ({ f, heat, burst = 0, strain = 0 }) => {
  const sh = strain * 2 * Math.sin(f * 1.7);
  const fl = 0.85 + 0.15 * Math.sin(f / 3) + 0.05 * noise1(f / 2, 3);
  return (
    <g transform={`translate(${sh},0)`}>
      <rect x={-300} y={-560} width={600} height={560} rx={30} fill="#2A2420" />
      <rect x={-300} y={-560} width={600} height={560} rx={30} fill="#FF5A2A" opacity={0.12 * heat * fl} />
      <rect x={-80} y={-1200} width={160} height={660} fill="#2A2420" />
      {[-460, -300, -160].map((y) => <rect key={y} x={-310} y={y} width={620} height={18} rx={9} fill="#3A322C" />)}
      {/* the mouth */}
      <rect x={-180} y={-400} width={360} height={240} rx={20} fill="#140C0A" />
      <rect x={-160} y={-380} width={320} height={200} rx={14} fill="#FF7A2A" opacity={0.6 + 0.4 * heat * fl} />
      <rect x={-130} y={-350} width={260} height={150} rx={10} fill="#FFD27A" opacity={0.5 * heat * fl} />
      {Array.from({ length: 6 }, (_, i) => (
        <Flame key={i} x={-120 + i * 48} y={-200} s={0.9 + 0.5 * heat} f={f + i * 7} seed={i} />
      ))}
      {/* the door (swings open on burst) */}
      <g transform={`translate(180,-400) rotate(${burst * -100},0,0) translate(-180,400)`}>
        <rect x={-180 + 360 * 0} y={-400} width={360} height={240} rx={20} fill="#3A322C" opacity={burst > 0 ? 1 : 0} />
      </g>
      <Bloom id="furn" x={0} y={-280} r={500} color="#FF8A3A" o={0.45 * heat * fl} />
    </g>
  );
};

const facadeSet = (f: number, id: string, collapse: number): Planes => ({
  bg: D.charcoal,
  far: (
    <g>
      <VGrad id={`${id}-sky`} y={-1400} h={2600} top="#2A2E3A" bottom="#7A6A62" />
      <Bloom id={`${id}-dust`} x={960} y={600} r={1100} color="#C9B49A" o={0.35 * collapse} />
    </g>
  ),
  back: (
    <g>
      {/* hollow interior collapsing: floors drop, dust plumes */}
      {Array.from({ length: 5 }, (_, i) => {
        const drop = clamp((collapse - i * 0.12) * 2.4);
        return <rect key={i} x={420} y={220 + i * 130 + drop * (600 - i * 120)} width={1080} height={26} fill="#4A4040" transform={`rotate(${drop * (i % 2 ? 8 : -8)},960,${230 + i * 130})`} opacity={1 - drop * 0.6} />;
      })}
      {Array.from({ length: 14 }, (_, i) => {
        const t = clamp(collapse * 1.4 - i * 0.04);
        return <circle key={`d${i}`} cx={460 + rand(i, 3) * 1000} cy={860 - t * 300 * rand(i, 4)} r={40 + t * 160} fill="#B9A890" opacity={0.4 * t * (1 - t * 0.5)} />;
      })}
    </g>
  ),
  mid: (
    <g>
      {/* the facade: columns and a pediment, openings show the collapse behind */}
      <path fillRule="evenodd" fill="#B9B2A4" d={`M260,100 L1660,100 L1660,980 L260,980 Z ${Array.from({ length: 6 }, (_, i) => `M${380 + i * 200},${240} L${470 + i * 200},240 L${470 + i * 200},900 L${380 + i * 200},900 Z`).join(" ")}`} />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} x={300 + i * 200} y={180} width={60} height={800} fill="#CFC8BA" />)}
      <path d="M200,110 L960,-140 L1720,110 Z" fill="#A9A294" />
      <rect x={200} y={100} width={1520} height={40} fill="#CFC8BA" />
      <rect x={160} y={980} width={1600} height={60} fill="#8A8478" />
      <rect x={-1200} y={1040} width={4600} height={500} fill="#5A5650" />
      {/* the red star dims */}
      <g transform="translate(960,-20)">
        <Bloom id={`${id}-star`} x={0} y={0} r={160} color="#FF5A4A" o={0.5 * (1 - collapse)} />
        <path d="M0,-60 L16,-18 L60,-18 L24,8 L38,52 L0,26 L-38,52 L-24,8 L-60,-18 L-16,-18 Z" fill={collapse > 0.7 ? "#5A2A2A" : "#C0392B"} opacity={1 - collapse * 0.5} />
      </g>
    </g>
  ),
  fg: (
    <g>
      {[[-100, 1150], [400, 1200], [1500, 1180], [2000, 1160]].map(([x, y], i) => <path key={i} d={`M${x - 160},${y + 100} L${x - 90},${y - 30} L${x},${y - 60} L${x + 110},${y - 10} L${x + 170},${y + 100} Z`} fill={["#4A4642", "#5A5650", "#3E3A36"][i % 3]} />)}
    </g>
  ),
});

// ------------------------------------------------------------------ beats
export const CH03: Beats = {
  // sealed orders: dresden
  s23: (lf, { dur }) => {
    const S = deskTop(lf, "dt23", { wood: "#5E6773", leather: "#3E4A5C", light: "#DDE4EC" });
    const k = drift(dur, [960, 540, 1.05], [960, 560, 1.2]);
    const slide = tween(lf, 4, 50, 1, 0, E.outCubic);
    const st = spr(lf, 78, SPR.snap);
    return (
      <Shot f={lf} k={k} id="dt23" bg={S.bg} far={S.far} back={S.back}>
        <g transform={`translate(${700 + slide * 1200},300) rotate(${-4 + slide * 10})`}>
          <rect x={10} y={14} width={620} height={420} fill={P.contact} opacity={0.3} />
          <rect width={620} height={420} rx={6} fill="#D9C9A0" />
          <path d="M0,0 L310,220 L620,0" fill="none" stroke="#B8A880" strokeWidth={6} />
          <circle cx={310} cy={220} r={46} fill={D.crimson} />
          <circle cx={310} cy={220} r={30} fill={shade(D.crimson, -0.2)} />
          {lf > 76 && (
            <g transform={`translate(330,330) scale(${0.7 + 0.3 * st})`}>
              <StampMark text="dresden" w={330} size={58} rot={-8} />
            </g>
          )}
        </g>
        <InsertHand x={700 + slide * 1200 + 720} y={560} rot={-80} sleeve={P.grey} cuff={P.shirt} shape="flat" s={0.9} />
      </Shot>
    );
  },

  // arc Leningrad -> Dresden
  s24: (lf, { dur }) => {
    const v = gview(lf, [[0, 30, 58, 1500], [Math.round(dur * 0.8), 20, 54, 2300]]);
    return (
      <Globe f={lf} {...v} id="g-s24" edge={0.5}
        arcs={[{ from: PLACE.leningrad, to: PLACE.dresden, t0: 10, t1: 120 }]}
        pins={[{ at: PLACE.leningrad, t: -20, label: "leningrad", side: 1, flag: "su" }, { at: PLACE.dresden, t: 120, label: "dresden", label2: "east germany", t2: 150, flag: "gdr", side: -1 }]} />
    );
  },

  // Berlin vs Dresden
  s25: (lf, { dur }) => {
    const S = berlinSplit(lf, "bs25");
    const k = path([[0, 380, 520, 1.25], [Math.round(dur * 0.35), 420, 520, 1.25], [dur, 1560, 540, 1.25, E.inOutCubic]]);
    return <Shot f={lf} k={k} id="bs25" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Motes2 f={lf} n={18} o={0.25} />} />;
  },

  // passing folders to the East German counterpart
  s26: (lf, { dur }) => {
    const S = dresdenOffice(lf, "do26");
    const k = drift(dur, [960, 560, 1.12], [960, 540, 1.24]);
    const pass = tween(lf, 60, 110, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="do26" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P4} f={lf} x={640} y={1010} scale={1.4} act={{ seed: 261, expr: [[0, "neutral"], [70, "earnest"]], gest: [[0, "rest"], [50, "present"], [120, "rest"]], look: [[0, 0.8, 0.1]], turn: [[0, 0.4]] }} />
        <PillCharacter d={STASI} f={lf} x={1300} y={1010} scale={1.45} facing={-1} act={{ seed: 262, expr: [[0, "neutral"]], gest: [[0, "fold"], [90, "present"], [140, "fold"]], look: [[0, -0.8, 0.1]], turn: [[0, 0.3]] }} />
        <g transform="translate(960,880)"><OfficeDesk w={700} /></g>
        <g transform={`translate(${760 + pass * 300},800) rotate(-4)`}><Dossier w={180} h={60} color="#D9B877" /></g>
        <g transform="translate(960,850)"><RotaryPhone s={0.62} /></g>
      </Shot>
    );
  },

  // the statue; years flip 1985 -> 1988
  s27: (lf, { dur }) => {
    const years = ["1985", "1986", "1987", "1988"];
    const y = years[Math.min(3, Math.floor(lf / (dur / 4)))];
    const S = monument(lf, "mn27", { year: y });
    const k = path([[0, 960, 640, 1.08], [dur, 960, 500, 1.02, E.inOutSine]]);
    return <Shot f={lf} k={k} id="mn27" bg={S.bg} far={S.far} back={S.back} mid={S.mid} />;
  },

  // then history intervened: the lamp flickers
  s28: (lf, { dur }) => {
    // the flicker is a smooth dip-and-recover (never a one-frame step)
    const env = E.inOutSine(clamp((lf - 12) / 30)) * (1 - E.inOutSine(clamp((lf - 60) / 70)));
    const dip = env * (0.5 + 0.5 * Math.sin(lf / 5));
    const S = dresdenOffice(lf, "do28", { light: 1 - 0.3 * dip });
    const k = drift(dur, [960, 500, 2.1], [960, 490, 2.2]);
    const fl = 0.12 * dip;
    return (
      <Shot f={lf} k={k} id="do28" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<rect width={1920} height={1080} fill="#000" opacity={fl} />}>
        <PillCharacter d={P4} f={lf} x={900} y={1010} scale={1.6} act={{ seed: 281, expr: [[0, "neutral"], [40, "shocked"], [90, "nervous"]], look: [[0, 0, 0.5], [44, 0.9, -0.3]], turn: [[44, 0.4]] }} />
        <g transform="translate(960,860)"><OfficeDesk /></g>
        <g transform="translate(1260,830)">
          <rect x={-50} y={-14} width={100} height={14} rx={6} fill="#2A2E36" />
          <rect x={-6} y={-150} width={12} height={140} fill="#2A2E36" />
          <path d="M-90,-120 Q-90,-200 0,-200 Q90,-200 90,-120 Z" fill="#2F5A44" /><rect x={-94} y={-126} width={188} height={12} rx={6} fill="#C9A227" />
          <Bloom id="do28-l" x={0} y={-130} r={200} color="#FFE2A0" o={0.6 * (1 - fl * 2.5)} />
        </g>
      </Shot>
    );
  },

  // the Wall falls: november 1989
  s29: (lf, { dur }) => {
    const k = drift(dur, [960, 520, 1.02], [960, 500, 1.14]);
    const hit = (s: number) => (Math.sin(lf / 7 + s) > 0.6 ? 1 : 0);
    return (
      <Shot f={lf} k={k} id="wl29" bg="#0E1220"
        far={
          <g>
            <VGrad id="wl29-s" y={-800} h={1900} top="#0E1220" bottom="#2B3E6B" />
            {[0, 1, 2, 3].map((i) => {
              const t = ((lf + i * 37) % 90) / 90;
              return (
                <g key={i} transform={`translate(${300 + i * 420},${180 + (i % 2) * 90})`} opacity={1 - t}>
                  {Array.from({ length: 14 }, (_, j) => {
                    const a = (j / 14) * Math.PI * 2;
                    return <circle key={j} cx={Math.cos(a) * 170 * t} cy={Math.sin(a) * 170 * t + 60 * t * t} r={6} fill={["#F2D16B", "#E07A3F", "#F4F6F8", "#9EC5B8"][i]} />;
                  })}
                </g>
              );
            })}
            {[200, 1700].map((x, i) => <path key={x} d={`M${x},1000 L${x + 600 * Math.sin(lf / 80 + i) - 60},-200 L${x + 600 * Math.sin(lf / 80 + i) + 60},-200 Z`} fill="#DDE4EC" opacity={0.1} />)}
          </g>
        }
        back={
          <g>
            <rect x={-1200} y={560} width={4600} height={420} fill="#B9B2A4" />
            <rect x={-1200} y={540} width={4600} height={50} rx={25} fill="#C9C3B6" />
            {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-1200 + i * 160} y={560} width={4} height={420} fill="#8E887C" />)}
            {Array.from({ length: 10 }, (_, i) => <path key={`g${i}`} d={`M${-1000 + i * 470},${700 + 60 * rand(i, 3)} q60,-40 130,0 q40,40 110,-10`} stroke={["#C0504D", "#2F6FB0", "#E0A458"][i % 3]} strokeWidth={14} fill="none" opacity={0.7} />)}
            <g transform="translate(-400,560)">
              <rect x={-60} y={-420} width={120} height={420} fill="#7E8796" />
              <rect x={-90} y={-500} width={180} height={90} fill="#8E97A4" />
              <rect x={-70} y={-480} width={140} height={40} fill="#FFE2A0" opacity={0.6} />
            </g>
            <g transform="translate(1560,420)">
              <rect x={-210} y={-50} width={420} height={100} fill="#F4F0E6" />
              <path d="M-210,-50 L-260,-80 M210,-50 L260,-80" stroke="#8E887C" strokeWidth={4} />
              <Word x={0} y={18} text="november 1989" size={50} weight={800} color={D.crimson} />
            </g>
          </g>
        }
        fg={
          <g>
            {Array.from({ length: 22 }, (_, i) => (
              <g key={i} transform={`translate(${-200 + i * 110},${1130 + 20 * rand(i, 2) - (i % 4 === 0 ? 30 * Math.abs(Math.sin(lf / 9 + i)) : 0)})`}>
                <ellipse cx={0} cy={0} rx={56} ry={62} fill="#141820" />
                <path d="M-80,120 Q-80,40 0,40 Q80,40 80,120 Z" fill="#141820" />
                {i % 4 === 0 && <rect x={30} y={-150 - 30 * Math.abs(Math.sin(lf / 9 + i))} width={20} height={120} rx={10} fill="#141820" />}
              </g>
            ))}
          </g>
        }>
        {[760, 1060].map((x, i) => (
          <g key={x}>
            <PillCharacter d={VOTER(i + 2)} f={lf} x={x} y={545} scale={0.75} facing={i ? -1 : 1} act={{ seed: 291 + i, expr: [[0, "joy"]], gest: [[0, "show"], [10 + i * 7, "stampDn"], [20 + i * 7, "show"], [30 + i * 7, "stampDn"], [40 + i * 7, "show"], [50 + i * 7, "stampDn"], [60 + i * 7, "show"], [70 + i * 7, "stampDn"], [80 + i * 7, "show"], [90 + i * 7, "stampDn"], [100 + i * 7, "cheer"]] }}
              rightProp={<g transform="rotate(180)"><rect x={-6} y={-60} width={12} height={70} fill="#6E4E3A" /><rect x={-22} y={-74} width={44} height={22} rx={4} fill="#3A3E46" /></g>} />
            {hit(i * 2) > 0 && <circle cx={x + (i ? -60 : 60)} cy={560} r={8} fill="#F2D16B" />}
          </g>
        ))}
      </Shot>
    );
  },

  // the candle crowd approaches the villa
  s30: (lf, { dur }) => {
    const S = villa(lf, "vl30");
    const k = drift(dur, [960, 560, 1.0], [1010, 600, 1.16]);
    return (
      <Shot f={lf} k={k} id="vl30" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Embers f={lf} n={30} y0={500} color="#FFB25A" o={0.6} />}>
        <CandleCrowd f={lf} x0={-300} x1={2300} y={1050} rows={2} s={1.5} advance={Math.min(lf, 200) * 0.12} seed={3} />
      </Shot>
    );
  },

  // angelikastraße
  "s30.on": (lf, { dur }) => {
    const k = path([[0, 960, 560, 1.0, E.inOutSine], [dur, 960, 520, 1.06, E.inOutSine]]);
    const fl = 0.85 + 0.15 * noise1(lf / 4, 2);
    return (
      <Shot f={lf} k={k} id="as30" bg="#141824"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#3A3E46" />{Array.from({ length: 12 }, (_, i) => <rect key={i} x={-1200} y={-800 + i * 200} width={4600} height={8} fill="#2E3238" />)}</g>}
        back={<Bloom id="as30-t" x={1500} y={900} r={1000} color="#FF9A4A" o={0.5 * fl} />}
        fg={<g><rect x={1580} y={500} width={30} height={900} fill="#5A3B2A" /><Flame x={1595} y={500} s={2.6} f={lf} /></g>}>
        <g transform="translate(860,480) rotate(-2)">
          <rect x={-520} y={-120} width={1040} height={240} rx={14} fill="#F4F0E6" />
          <rect x={-500} y={-100} width={1000} height={200} rx={8} fill="none" stroke="#1E2330" strokeWidth={8} />
          <Word x={0} y={36} text="angelikastraße" size={104} weight={700} color="#1E2330" />
          <rect x={-520} y={-120} width={1040} height={240} rx={14} fill="#FF9A4A" opacity={0.18 * fl} />
        </g>
      </Shot>
    );
  },

  // his own account: a memoir opens
  s31: (lf, { dur }) => {
    const S = deskTop(lf, "dt31", { wood: "#5A4A3E", leather: "#3E4A5C" });
    const k = drift(dur, [960, 540, 1.1], [960, 540, 1.2]);
    const open = tween(lf, 10, 60, 0, 1, E.inOutCubic);
    return (
      <Shot f={lf} k={k} id="dt31" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560)">
          <rect x={-560} y={-360} width={1120} height={720} rx={10} fill={P.contact} opacity={0.3} />
          <rect x={0} y={-350} width={540} height={700} rx={8} fill={P.paper} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={50} y={-280 + i * 52} width={420 * (0.6 + 0.4 * rand(i, 3))} height={8} rx={4} fill={P.paperShade} />)}
          <g transform={`scale(${Math.cos(open * Math.PI)},1)`}>
            <rect x={0} y={-350} width={540} height={700} rx={8} fill={open < 0.5 ? "#3E4A5C" : P.paper} />
            {open >= 0.5 && Array.from({ length: 12 }, (_, i) => <rect key={i} x={70} y={-280 + i * 52} width={400 * (0.6 + 0.4 * rand(i + 20, 3))} height={8} rx={4} fill={P.paperShade} />)}
          </g>
          {Array.from({ length: 4 }, (_, i) => {
            const t = clamp((lf - 50 - i * 14) / 24);
            if (t <= 0 || t >= 1) return null;
            return <rect key={i} x={0} y={-350} width={540} height={700} rx={8} fill={shade(P.paper, -0.05)} transform={`scale(${Math.cos(t * Math.PI)},1)`} />;
          })}
        </g>
      </Shot>
    );
  },

  // stepping outside to calm the crowd
  "s31.stepping": (lf, { dur }) => {
    const S = villa(lf, "vl31");
    const k = drift(dur, [1010, 640, 1.5], [1010, 620, 1.62]);
    return (
      <Shot f={lf} k={k} id="vl31" bg={S.bg} far={S.far} back={S.back} mid={S.mid}>
        <PillCharacter d={P4coat} f={lf} x={1010} y={920} scale={1.05} act={{ seed: 311, expr: [[0, "neutral"]], gest: [[0, "explain"], [50, "present"], [90, "explain"]], look: [[0, 0, 0.4]] }} />
        <CandleCrowd f={lf} x0={-300} x1={800} y={1070} rows={1} s={1.4} seed={5} />
        <CandleCrowd f={lf} x0={1230} x1={2400} y={1070} rows={1} s={1.4} seed={9} />
      </Shot>
    );
  },

  // "translator": flashlight beams, a thin smile
  "s31.calling": (lf, { dur }) => {
    const x = 960, y = 1560, sc = 3.6;
    const k = drift(dur, [960, 540, 1.0], [960, 530, 1.06]);
    return (
      <Shot f={lf} k={k} id="vl31c" bg="#141824"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#141824" /><Bloom id="vl31c-b" x={960} y={600} r={1000} color="#3E4A5C" o={0.6} /></g>}
        near={<g>{[[-400, 200], [2300, 400]].map(([bx, by], i) => <path key={i} d={`M${bx},${by} L${880 + i * 80},${420 + i * 60} L${980 + i * 60},${640 + i * 40} Z`} fill="#F4F0E6" opacity={0.18 + 0.04 * Math.sin(lf / 5 + i)} />)}</g>}>
        <PillCharacter d={P4} f={lf} x={x} y={y} scale={sc} shadow={false} tint={["#DDE4EC", 0.12]} act={{ seed: 312, expr: [[0, "earnest"], [18, "happy"]], look: [[0, 0, 0], [20, -0.7, 0], [44, 0.6, 0], [60, 0, 0]] }} />
      </Shot>
    );
  },

  // the black phone, finger in the dial
  s32: (lf, { dur }) => {
    const S = deskTop(lf, "dt32", { wood: "#5E6773", leather: "#3E4A5C", light: "#DDE4EC" });
    const k = drift(dur, [960, 560, 1.4], [960, 560, 1.55]);
    const dial = ((lf % 50) / 50) * 140;
    return (
      <Shot f={lf} k={k} id="dt32" bg={S.bg} far={S.far} back={S.back}>
        <g transform="translate(960,560) scale(2.4)">
          <ellipse cx={0} cy={6} rx={140} ry={110} fill={P.contact} opacity={0.3} />
          <rect x={-130} y={-100} width={260} height={200} rx={60} fill={P.phone} />
          <g transform={`rotate(${dial})`}>
            <circle r={78} fill="#2E2D34" />
            {Array.from({ length: 10 }, (_, i) => {
              const a = (i / 10) * Math.PI * 1.6 - Math.PI * 1.25;
              return <circle key={i} cx={Math.cos(a) * 54} cy={Math.sin(a) * 54} r={13} fill="#E8E2D6" />;
            })}
          </g>
          <circle r={24} fill="#E8E2D6" />
          <rect x={-150} y={-150} width={300} height={56} rx={28} fill={P.phone} />
        </g>
        <InsertHand x={960 + Math.cos(((-60 + dial) * Math.PI) / 180) * 130} y={560 + Math.sin(((-60 + dial) * Math.PI) / 180) * 130 + 60} rot={-20 + dial * 0.3} sleeve={P.grey} cuff={P.shirt} shape="point" s={1.1} />
      </Shot>
    );
  },

  // the garrison: nothing without orders from Moscow
  s33: (lf, { dur, T }) => {
    const S = garrison(lf, "gr33");
    const k = drift(dur, [800, 560, 1.05], [1200, 560, 1.08]);
    const tM = T.find(33, "Moscow");
    return (
      <Shot f={lf} k={k} id="gr33" bg={S.bg} far={S.far} back={S.back} fg={S.fg}>
        <PillCharacter d={COMMANDER} f={lf} x={1100} y={1010} scale={1.3} act={{ seed: 331, expr: [[0, "nervous"], [40, "sad"]], gest: [[0, "shrug"], [tM - 10, "raise"]], look: [[0, -0.2, 0], [tM - 10, 0.3, -0.7]] }} />
        <g transform="translate(1100,880)"><OfficeDesk w={760} color="#4E5440" top="#5E6450" /></g>
        <g transform="translate(1340,850)"><RotaryPhone s={0.6} color="#3A4030" /></g>
      </Shot>
    );
  },

  // and Moscow was silent
  "s33.and": (lf, { dur }) => {
    const x = 960, y = 1560, sc = 3.6;
    const h = pillHead(P4, x, y, sc);
    const rx = h.wx + h.r * 0.98, ry = h.wy + h.r * 0.15;
    const k = drift(dur, [960, 540, 1.0], [960, 540, 1.03]);
    const coil = Array.from({ length: 9 }, (_, i) => `q${18},${14} 0,${28}`).join(" ");
    return (
      <Shot f={lf} k={k} id="do33" bg="#0E1018"
        far={<g><rect x={-1200} y={-800} width={4600} height={2400} fill="#141824" /><Bloom id="do33-b" x={700} y={500} r={900} color="#6B7A8F" o={0.35} /></g>}>
        <PillCharacter d={P4} f={lf} x={x} y={y} scale={sc} shadow={false} act={{ seed: 333, expr: [[0, "neutral"], [70, "sad"]], gest: [[0, "rest"]], look: [[0, -0.4, 0.15], [80, -0.2, 0.3]], turn: [[0, -0.25]] }} />
        <path d={`M${rx - 60},${ry + 280} ${coil} C${rx + 120},${ry + 600} ${rx + 400},${ry + 500} 2400,${ry + 700}`} stroke="#4A4A58" strokeWidth={10} fill="none" strokeLinecap="round" />
        <g transform={`translate(${rx},${ry - h.r * 0.05}) rotate(22) scale(${h.r / 170})`}>
          <rect x={-40} y={-90} width={80} height={380} rx={36} fill={P.phone} />
          <ellipse cx={-10} cy={-70} rx={58} ry={66} fill={P.phone} />
          <ellipse cx={-10} cy={280} rx={58} ry={66} fill={P.phone} />
          <rect x={-24} y={-40} width={12} height={300} rx={6} fill="#5A5A66" opacity={0.5} />
          <rect x={30} y={150} width={130} height={420} rx={50} fill={P4.cloth} />
          <ellipse cx={30} cy={110} rx={70} ry={88} fill={P4.skin[0]} />
          <ellipse cx={16} cy={90} rx={40} ry={14} fill={P4.skin[2]} opacity={0.5} />
        </g>
      </Shot>
    );
  },

  // burning the files
  s34: (lf, { dur }) => {
    const S = basement(lf, "bm34", { heat: 0.6 });
    const k = drift(dur, [960, 600, 1.1], [960, 580, 1.22]);
    const throwT = (i: number) => 30 + i * 60;
    return (
      <Shot f={lf} k={k} id="bm34" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Embers f={lf} n={40} x0={700} x1={1300} y0={200} y1={800} />}>
        <g transform="translate(960,940)"><Furnace f={lf} heat={0.6} /></g>
        {[0, 1, 2].map((i) => {
          const t = clamp((lf - throwT(i)) / 30);
          if (t <= 0 || t >= 1) return null;
          return (
            <g key={i} transform={`translate(${700 + t * 260},${800 - Math.sin(t * Math.PI) * 90}) rotate(${t * 200}) scale(${1 - t * 0.5})`}>
              <Dossier w={120} h={150} />
            </g>
          );
        })}
        <PillCharacter d={P4} f={lf} x={560} y={1010} scale={1.25} tint={["#FF7A3A", 0.15]} act={{ seed: 341, expr: [[0, "tired"]], gest: [[0, "carry"], [30, "present"], [60, "carry"], [90, "present"], [120, "carry"], [150, "present"]], look: [[0, 0.8, 0]] }} />
        <PillCharacter d={COLLEAGUE} f={lf} x={1440} y={1010} scale={1.25} facing={-1} tint={["#FF7A3A", 0.15]} act={{ seed: 342, expr: [[0, "nervous"]], gest: [[0, "carry"]], look: [[0, -0.8, 0]] }}
          rightProp={<g transform="translate(-45,-60)"><Dossier w={90} h={110} /></g>} />
      </Shot>
    );
  },

  // day and night: files curl in the flame
  "s34.day1": (lf, { dur }) => {
    const day = Math.floor(lf / 22) % 2;
    const S = basement(lf, "bm34b", { heat: 0.8, day });
    const k = drift(dur, [960, 520, 2.0], [980, 520, 2.15]);
    return (
      <Shot f={lf} k={k} id="bm34b" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<Embers f={lf} n={30} />}>
        <g transform="translate(960,940)"><Furnace f={lf} heat={0.9} /></g>
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${880 + i * 70},${680 - i * 10}) rotate(${-20 + i * 25 + lf * 0.6})`} opacity={1 - clamp((lf - i * 20) / 70)}>
            <rect x={-40} y={-50} width={80} height={100} fill="#D9B877" />
            <path d={`M-40,${50 - lf * 0.6} Q0,${30 - lf} 40,${50 - lf * 0.4}`} stroke="#1A1210" strokeWidth={8} fill="none" />
          </g>
        ))}
      </Shot>
    );
  },

  // so many papers: the furnace strains
  s35: (lf, { dur }) => {
    const S = basement(lf, "bm35", { heat: 0.9 });
    const k = drift(dur, [960, 560, 1.0], [960, 560, 1.12]);
    const strain = clamp((lf - 40) / 80);
    return (
      <Shot f={lf} k={k} id="bm35" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Embers f={lf} n={50} />}>
        <g transform="translate(960,940)"><Furnace f={lf} heat={0.9 + strain * 0.3} strain={strain} /></g>
        <PillCharacter d={P4} f={lf} x={500 - strain * 60} y={1010} scale={1.1} tint={["#FF7A3A", 0.18]} act={{ seed: 351, expr: [[0, "tired"], [60, "nervous"]], gest: [[0, "rest"], [60, "explain"]], look: [[0, 0.8, 0]] }} />
        <PillCharacter d={COLLEAGUE} f={lf} x={1420 + strain * 60} y={1010} scale={1.1} facing={-1} tint={["#FF7A3A", 0.18]} act={{ seed: 352, expr: [[0, "nervous"]], gest: [[0, "rest"], [70, "explain"]], look: [[0, -0.8, 0]] }} />
      </Shot>
    );
  },

  // the furnace burst
  "s35.that2": (lf, { dur }) => {
    const S = basement(lf, "bm35b", { heat: 1 });
    const tB = 20;
    const k = shaken(drift(dur, [760, 500, 1.6], [760, 500, 1.66]), lf, tB, 22, 30);
    const b = E.inOutSine(clamp((lf - tB) / 20));
    return (
      <Shot f={lf} k={k} id="bm35b" bg={S.bg} far={S.far} back={S.back} mid={S.mid}
        air={
          <g>
            {lf > tB && <rect width={1920} height={1080} fill="#FFB25A" opacity={0.2 * E.inOutSine(clamp((lf - tB) / 24)) * (1 - E.inOutSine(clamp((lf - tB - 24) / 50)))} />}
            {lf > tB && Array.from({ length: 60 }, (_, i) => {
              const t = (lf - tB) / 40;
              const a = rand(i, 2) * Math.PI * 2;
              const r = t * (300 + rand(i, 3) * 900);
              return <circle key={i} cx={1300 + Math.cos(a) * r} cy={560 + Math.sin(a) * r * 0.7} r={3 + rand(i, 4) * 6 * (1 + t)} fill={["#FFD27A", "#FF8A3A", "#FFB25A"][i % 3]} opacity={clamp(1 - t * 0.7)} />;
            })}
          </g>
        }>
        <g transform="translate(1300,940)"><Furnace f={lf} heat={1 + b * 0.4} burst={b} strain={lf < tB ? 1 : 0} /></g>
        <PillCharacter d={P4} f={lf} x={620 - b * 40} y={1010} scale={1.6} tint={["#FF7A3A", 0.25 * b]} act={{ seed: 353, expr: [[0, "nervous"], [tB, "shocked"]], gest: [[0, "rest"], [tB, "explainHi"]], look: [[0, 0.8, 0], [tB, 0.9, -0.1]], turn: [[tB, -0.4]] }} />
      </Shot>
    );
  },

  // motif B: the crack across the USSR wall map
  s36: (lf, { dur }) => {
    const center: [number, number] = [70, 58];
    const scale = 900;
    const rect: [number, number, number, number] = [160, 60, 1600, 900];
    const pr = mapProjector(center, scale, rect[0] + rect[2] / 2, rect[1] + rect[3] / 2);
    const m = pr(PLACE.moscow);
    const cracks = crackPaths(m[0], m[1], -0.15, 980, 7, 5);
    const prog = clamp((lf - 10) / (dur - 30));
    const S = mapWall(lf, "mw36", {
      center, scale, rect, hl: ussrFill("#C9705A"),
      extra: () => (
        <g>
          <circle cx={m[0]} cy={m[1]} r={12} fill={P.stampRed} />
          <Crack paths={cracks} prog={prog} color="#2A1E1A" w={6} />
        </g>
      ),
    });
    const k = path([[0, m[0] + 60, m[1] + 40, 1.35], [dur, m[0] + 420, m[1] - 40, 1.45, E.inOutSine]]);
    return <Shot f={lf} k={k} id="mw36" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} />;
  },

  // paralysis of power: the statue frozen, strings slack
  "s36.paralysis": (lf, { dur }) => {
    const S = monument(lf, "mn36", { frost: 1, strings: 1 });
    const k = path([[0, 960, 520, 1.0], [dur, 960, 470, 1.08, E.inOutSine]]);
    return <Shot f={lf} k={k} id="mn36" bg={S.bg} far={S.far} back={S.back} mid={S.mid} air={<SnowFall f={lf} n={60} seed={5} o={0.7} />} />;
  },

  // at the villa window, fireworks over Berlin far off
  s37: (lf, { dur }) => {
    const k = drift(dur, [960, 540, 1.05], [960, 520, 1.14]);
    return (
      <Shot f={lf} k={k} id="vw37" bg="#141824"
        far={
          <g>
            <VGrad id="vw37-s" y={-600} h={1600} top="#0E1220" bottom="#2B3E6B" />
            {[0, 1, 2].map((i) => {
              const t = ((lf + i * 41) % 100) / 100;
              return (
                <g key={i} transform={`translate(${780 + i * 220},${330 + (i % 2) * 40})`} opacity={0.8 * (1 - t)}>
                  {Array.from({ length: 10 }, (_, j) => {
                    const a = (j / 10) * Math.PI * 2;
                    return <circle key={j} cx={Math.cos(a) * 60 * t} cy={Math.sin(a) * 60 * t} r={3} fill={["#F2D16B", "#E07A3F", "#9EC5B8"][i]} />;
                  })}
                </g>
              );
            })}
            <rect x={-1200} y={560} width={4600} height={800} fill="#141820" />
          </g>
        }
        back={
          <g>
            <path fillRule="evenodd" fill="#4A4038" d="M-1200,-800 L3400,-800 L3400,1600 L-1200,1600 Z M560,120 L1360,120 L1360,880 L560,880 Z" />
            <TallWindow id="vw37w" x={560} y={120} w={800} h={760} frame="#6E5A4A" view={null} cols={2} rows={3} glass={0.06} curtain="#5A2A2A" f={lf} />
          </g>
        }>
        <PillCharacter d={P4} f={lf} x={960} y={1260} scale={1.9} back act={{ seed: 371, expr: [[0, "neutral"]], gest: [[0, "rest"]] }} tint={["#2B3E6B", 0.3]} />
      </Shot>
    );
  },

  // a superpower collapses from within
  s38: (lf, { dur }) => {
    const S = facadeSet(lf, "fs38", clamp(lf / (dur * 0.9)));
    const k = drift(dur, [960, 480, 1.4], [960, 520, 1.0]);
    return <Shot f={lf} k={k} id="fs38" bg={S.bg} far={S.far} back={S.back} mid={S.mid} fg={S.fg} air={<Motes2 f={lf} n={40} color="#C9B49A" o={0.5} />} />;
  },
};
