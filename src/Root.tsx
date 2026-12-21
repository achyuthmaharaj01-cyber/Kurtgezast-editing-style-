import React from "react";
import { Composition } from "remotion";
import { BuffettCastSheet } from "./films/buffett/CastSheet";
import { BuffettFilm, BUFFETT_FRAMES } from "./films/buffett/BuffettFilm";
import { FPS, H, W } from "./style/tokens";
import { ensureFonts } from "./style/fonts";
import { JensenFilm, JENSEN_FRAMES } from "./films/jensen/JensenFilm";
import { JensenCastSheet } from "./films/jensen/CastSheet";
import { ElonCastSheet, ElonPropSheet } from "./films/elon/CastSheet";
import { ElonFilm, ELON_FRAMES } from "./films/elon/ElonFilm";
import { AltmanCastSheet } from "./films/altman/CastSheet";
import { PutinCastSheet } from "./films/putin/CastSheet";
import { PutinFilm, PUTIN_FRAMES } from "./films/putin/PutinFilm";
import { MrBeastFilm, MRBEAST_FRAMES } from "./films/mrbeast/MrBeastFilm";
import { MrBeastCastSheet } from "./films/mrbeast/CastSheet";
import { MrBeastProps } from "./films/mrbeast/PropSheet";
import { AltmanFilm, ALTMAN_FRAMES } from "./films/altman/AltmanFilm";
import { CharacterSheet } from "./films/CharacterSheet";
import { AuditSelfTest } from "./films/AuditSelfTest";
import { ClockmakerFilm, CLOCKMAKER_FRAMES } from "./films/clockmaker/ClockmakerFilm";

ensureFonts();

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="ClockmakerFilm" component={ClockmakerFilm} durationInFrames={CLOCKMAKER_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="BuffettFilm" component={BuffettFilm} durationInFrames={BUFFETT_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="BuffettCast" component={BuffettCastSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="JensenFilm" component={JensenFilm} durationInFrames={JENSEN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ElonFilm" component={ElonFilm} durationInFrames={ELON_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ElonProps" component={ElonPropSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="AltmanFilm" component={AltmanFilm} durationInFrames={ALTMAN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="PutinFilm" component={PutinFilm} durationInFrames={PUTIN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="PutinCast" component={PutinCastSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="MrBeastFilm" component={MrBeastFilm} durationInFrames={MRBEAST_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="MrBeastCast" component={MrBeastCastSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="MrBeastProps" component={MrBeastProps} durationInFrames={300} fps={FPS} width={W} height={H} />
    <Composition id="AltmanCast" component={AltmanCastSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="ElonCast" component={ElonCastSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="JensenCast" component={JensenCastSheet} durationInFrames={120} fps={FPS} width={W} height={H} />
    <Composition id="AuditSelfTest" component={AuditSelfTest} durationInFrames={8} fps={FPS} width={W} height={H} />
    <Composition id="CharacterSheet" component={CharacterSheet} durationInFrames={480} fps={FPS} width={W} height={H} />
  </>
);
