// "The Clockmaker's Apprentice" — demo film. 5 shots, 0 hard cuts.
import React from "react";
import { Film, FilmSpec, timeline } from "../../components/transitions/Film";
import { Finish } from "../../components/fx/fx";
import { FLOOR_Y, OTTO_X, ShotWorkshop, WORKSHOP_DUR, wsScreen } from "./ShotWorkshop";
import { MCU_DUR, MEADOW_DUR, NIGHT_DUR, ShotMeadow, ShotNight, ShotOttoMCU, ShotWatch, WATCH_DUR, watchScreenPos, mcuScreen } from "./Shots";

const PUSH_DUR = 40;
// zoom-match into the watch: the small watch in Otto's hand becomes the big watch (face r=330, centred)
const wp = watchScreenPos(MCU_DUR - PUSH_DUR / 2);
const ZM_DUR = 40;
const OTTO_HEAD = { x: OTTO_X, y: FLOOR_Y - 252 * 1.55 };
const zmA = wsScreen(WORKSHOP_DUR - ZM_DUR / 2, OTTO_HEAD.x, OTTO_HEAD.y);
const zmB = mcuScreen(ZM_DUR / 2, OTTO_HEAD.x, OTTO_HEAD.y);

export const clockmakerSpec: FilmSpec = {
  shots: [
    { id: "night", dur: NIGHT_DUR, render: (f) => <ShotNight f={f} /> },
    { id: "workshop", dur: WORKSHOP_DUR, render: (f) => <ShotWorkshop f={f} /> },
    { id: "mcu", dur: MCU_DUR, render: (f) => <ShotOttoMCU f={f} /> },
    { id: "watch", dur: WATCH_DUR, render: (f) => <ShotWatch f={f} /> },
    { id: "meadow", dur: MEADOW_DUR, render: (f) => <ShotMeadow f={f} /> },
  ],
  trans: [
    // moon -> wall clock: shape match cut (both centred, same radius)
    { type: "match", dur: 28, x: 960, y: 540, scaleA: 1.08, scaleB: 1.08 },
    // wide two-shot -> Otto MCU: Otto's head locked, frame zooms 3.13x = one continuous push
    { type: "zoomMatch", dur: ZM_DUR, x: zmA.x, y: zmA.y, x2: zmB.x, y2: zmB.y, ratio: zmB.z / zmA.z, r: 240 },
    // into the pocket watch: watch face locked, sizes match on every frame
    { type: "zoomMatch", dur: PUSH_DUR, x: wp.x, y: wp.y, x2: 960, y2: 540, ratio: 330 / wp.r, r: 360 },
    // watch light blooms into the sunny morning
    { type: "bloom", dur: 44, x: 960, y: 540 },
  ],
  fadeIn: 30,
  fadeOut: 50,
  overlay: (F) => <Finish f={F} />,
};

export const CLOCKMAKER_FRAMES = timeline(clockmakerSpec).total;

export const ClockmakerFilm: React.FC = () => <Film spec={clockmakerSpec} />;
