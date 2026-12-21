// Every chapter's beat renderers, keyed by beat id (beats.json).
import { Beats } from "./beat";
import { CH01 } from "./ch01";
import { CH03 } from "./ch03";
import { CH02 } from "./ch02";

export const CHAPTER_BEATS: Beats = { ...CH01, ...CH02, ...CH03 };
