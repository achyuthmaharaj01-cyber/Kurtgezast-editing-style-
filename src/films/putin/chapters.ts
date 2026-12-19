// Every chapter's beat renderers, keyed by beat id (beats.json).
import { Beats } from "./beat";
import { CH01 } from "./ch01";
import { CH02 } from "./ch02"; import { CH03 } from "./ch03"; import { CH04 } from "./ch04"; import { CH05 } from "./ch05"; import { CH06 } from "./ch06"; import { CH07 } from "./ch07"; import { CH08 } from "./ch08"; import { CH09 } from "./ch09"; import { CH10 } from "./ch10"; import { CH11 } from "./ch11";
import { CH12 } from "./ch12";
import { CH13 } from "./ch13";
import { CH14 } from "./ch14";

export const CHAPTER_BEATS: Beats = { ...CH01, ...CH02, ...CH03, ...CH04, ...CH05, ...CH06, ...CH07, ...CH08, ...CH09, ...CH10, ...CH11, ...CH12, ...CH13, ...CH14 };
