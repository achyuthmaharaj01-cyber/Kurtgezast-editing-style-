// "How Warren Buffett Actually Built His Empire": narration-synced documentary film.
// Shots start at narration sentence boundaries; each transition is centred in the pause between
// paragraphs, so the cut lands on the breath and the new image is settled when the words start.
import React from "react";
import { AbsoluteFill, Audio, staticFile } from "remotion";
import { Film, FilmSpec, Trans } from "../../components/transitions/Film";
import { OverlapAudit } from "../../components/OverlapAudit";
import { Finish } from "../../components/fx/fx";
import { InfoDefs } from "../../components/info";
import { AUDIO_SEC, SENT, fr, makeT } from "./tl";
import { BShot } from "./shot";
import { CH1 } from "./ch1";
import { CH2 } from "./ch2";
import { CH3 } from "./ch3";
import { CH4 } from "./ch4";
import { CH5 } from "./ch5";
import { CH6 } from "./ch6";
import { CH7 } from "./ch7";
import { CH8 } from "./ch8";

export const SHOTS: BShot[] = [...CH1, ...CH2, ...CH3, ...CH4, ...CH5, ...CH6, ...CH7, ...CH8];

export const TAIL = 110;
export const BUFFETT_FRAMES = fr(AUDIO_SEC) + TAIL;

const defaultTrans = (i: number): Trans => ({ type: "whip", dur: 26, dir: i % 2 ? 1 : -1 });

const build = (): { spec: FilmSpec; starts: number[] } => {
  const n = SHOTS.length;
  const starts: number[] = [];
  const trans: Trans[] = [];
  // first pass: provisional transitions to get durations, then real ones (which may depend on
  // the previous shot's last frame)
  for (let i = 0; i < n; i++) {
    if (i === 0) {
      starts.push(0);
      continue;
    }
    const k = SHOTS[i].first;
    const mid = (SENT[k - 1].end + SENT[k].start) / 2;
    const prov = defaultTrans(i);
    starts.push(fr(mid) - Math.round(prov.dur / 2));
  }
  for (let i = 1; i < n; i++) {
    const prevT = makeT(starts[i - 1]);
    const t = SHOTS[i].trans ? SHOTS[i].trans!({ T: prevT, f: starts[i] - starts[i - 1] }) : defaultTrans(i);
    // keep the transition centred on the pause
    const k = SHOTS[i].first;
    const mid = (SENT[k - 1].end + SENT[k].start) / 2;
    starts[i] = fr(mid) - Math.round(t.dur / 2);
    trans.push(t);
  }
  // anchors may depend on starts: recompute once with final starts
  for (let i = 1; i < n; i++) {
    const prevT = makeT(starts[i - 1]);
    if (SHOTS[i].trans) trans[i - 1] = SHOTS[i].trans!({ T: prevT, f: starts[i] - starts[i - 1] });
  }
  const shots = SHOTS.map((s, i) => {
    const end = i + 1 < n ? starts[i + 1] + trans[i].dur : BUFFETT_FRAMES;
    const T = makeT(starts[i]);
    return { id: s.id, dur: end - starts[i], render: (f: number) => s.render(f, T) };
  });
  return {
    starts,
    spec: {
      shots,
      trans,
      fadeIn: 24,
      fadeOut: 70,
      overlay: (F) => (
        <>
          <svg width={0} height={0} style={{ position: "absolute" }}>
            <InfoDefs />
          </svg>
          <Finish f={F} />
          <OverlapAudit />
        </>
      ),
    },
  };
};

const BUILT = build();
export const BUFFETT_STARTS = BUILT.starts;
export const BUFFETT_TRANS = BUILT.spec.trans;

export const BuffettFilm: React.FC = () => (
  <AbsoluteFill>
    <Film spec={BUILT.spec} />
    <Audio src={staticFile("buffett/voice.wav")} />
  </AbsoluteFill>
);
