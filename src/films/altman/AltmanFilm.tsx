// "The Entire History of Sam Altman": narration-synced documentary film.
// Shots start at sentence boundaries; each transition is centred in the pause before its first
// sentence, so the change lands on the breath.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Film, FilmSpec, Trans } from "../../components/transitions/Film";
import { MoneyGlyphs } from "../../components/props/biz";
import { OverlapAudit } from "../../components/OverlapAudit";
import { Finish } from "../../components/fx/fx";
import { InfoDefs } from "../../components/info";
import { AUDIO_SEC, SENT, fr, makeT } from "./tl";
import { EShot } from "./shot";
import { CH1 } from "./ch1";
import { CH2 } from "./ch2";
import { CH3 } from "./ch3";
import { CH4 } from "./ch4";
import { CH5 } from "./ch5";
import { CH6 } from "./ch6";
import { CH7 } from "./ch7";
import { CH8 } from "./ch8";
import { CH9 } from "./ch9";
import { CH10 } from "./ch10";
import { CH11 } from "./ch11";
import { CH12 } from "./ch12";
import { CH13 } from "./ch13";
import { CH14 } from "./ch14";
import { CH15 } from "./ch15";

export const SHOTS: EShot[] = [...CH1, ...CH2, ...CH3, ...CH4, ...CH5, ...CH6, ...CH7, ...CH8, ...CH9, ...CH10, ...CH11, ...CH12, ...CH13, ...CH14, ...CH15];

export const TAIL = 110;
export const ALTMAN_FRAMES = fr(AUDIO_SEC) + TAIL;

const defaultTrans = (i: number): Trans => ({ type: "whip", dur: 26, dir: i % 2 ? 1 : -1 });

const build = (): { spec: FilmSpec; starts: number[] } => {
  const n = SHOTS.length;
  const starts: number[] = [];
  const trans: Trans[] = [];
  const pauseMid = (k: number) => (SENT[k - 1].end + SENT[k].start) / 2;
  for (let i = 0; i < n; i++) starts.push(i === 0 ? 0 : fr(pauseMid(SHOTS[i].first)) - Math.round(defaultTrans(i).dur / 2));
  for (let i = 1; i < n; i++) {
    const t = SHOTS[i].trans ? SHOTS[i].trans!({ T: makeT(starts[i - 1]), f: starts[i] - starts[i - 1] }) : defaultTrans(i);
    starts[i] = fr(pauseMid(SHOTS[i].first)) - Math.round(t.dur / 2);
    trans.push(t);
  }
  for (let i = 1; i < n; i++) if (SHOTS[i].trans) trans[i - 1] = SHOTS[i].trans!({ T: makeT(starts[i - 1]), f: starts[i] - starts[i - 1] });
  const shots = SHOTS.map((s, i) => {
    const end = i + 1 < n ? starts[i + 1] + trans[i].dur : ALTMAN_FRAMES;
    const T = makeT(starts[i]);
    return { id: s.id, dur: end - starts[i], render: (f: number) => s.render(f, T) };
  });
  return {
    starts,
    spec: {
      shots,
      trans,
      fadeIn: 30,
      fadeOut: 80,
      overlay: (F) => (
        <>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <InfoDefs />
          </svg>
          <Finish f={F} vignette={0.34} inner={40} />
          <OverlapAudit />
        </>
      ),
    },
  };
};

const BUILT = build();
export const ALTMAN_STARTS = BUILT.starts;
export const ALTMAN_TRANS = BUILT.spec.trans;

export const AltmanFilm: React.FC = () => (
  <AbsoluteFill>
    {/* names-only rule: no currency letters on bills and coins */}
    <MoneyGlyphs.Provider value={false}>
      <Film spec={BUILT.spec} />
    </MoneyGlyphs.Provider>
    <Audio src={staticFile("altman/voice.wav")} />
  </AbsoluteFill>
);
