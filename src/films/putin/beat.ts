// A beat renderer: lf = frame local to the beat start (may be negative or past the end during a
// dissolve), ctx.dur = beat length in frames, ctx.T = word timing local to the beat start.
import React from "react";
import { T } from "./tl";

export type BeatCtx = { dur: number; id: string; T: T; t0: number };
export type BeatFn = (lf: number, ctx: BeatCtx) => React.ReactNode;
export type Beats = Record<string, BeatFn>;
