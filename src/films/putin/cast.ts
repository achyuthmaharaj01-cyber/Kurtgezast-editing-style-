// Cast of the Putin film (films/putin/BIBLE.md §1): eight era variants of Putin and the supporting
// cast. Original caricatures on the pill rig; one signature trait each.
import { SPR } from "../../style/tokens";
import { P } from "./palette";
import { PillDesign } from "./rig";

const calm = { timing: SPR.settle, idleAmp: 0.7, blinkEvery: 260, talkRate: 4 };
const still = { timing: SPR.heavy, idleAmp: 0.5, blinkEvery: 320, talkRate: 4 };
const kid = { timing: SPR.bouncy, idleAmp: 1.35, blinkEvery: 150, talkRate: 5 };
const open = { timing: SPR.gesture, idleAmp: 1.05, blinkEvery: 200, talkRate: 4.5 };

const putinBase: Omit<PillDesign, "id" | "hair" | "outfit" | "cloth" | "pants"> = {
  skin: P.skinPale,
  hairColor: P.hairSandy,
  hairShade: P.hairSandyShade,
  brow: P.hairSandyShade,
  iris: P.irisGreyBlue,
  shoes: P.shoe,
  build: 0.92,
  ears: 1.05,
  personality: calm,
};

export const P1: PillDesign = { ...putinBase, id: "p1", child: true, hair: "cowlick", outfit: "school", cloth: P.grey, pants: P.charcoal, neckerchief: P.pioneerRed, ears: 1.25, personality: kid };
export const P1coat: PillDesign = { ...P1, id: "p1c", hair: "ushanka", hairColor: P.brown, hairShade: P.shoeBrown, outfit: "coat", cloth: P.grey, neckerchief: undefined };
export const P2: PillDesign = { ...putinBase, id: "p2", hair: "short", outfit: "gi", cloth: P.giWhite, clothShade: "#D8D3C8", pants: P.giWhite, shoes: P.skinPale[2], belt: P.beltBlue, height: 0.9, build: 0.86, personality: { ...kid, idleAmp: 1.0, timing: SPR.snap } };
export const P3: PillDesign = { ...putinBase, id: "p3", hair: "side", outfit: "suit", cloth: P.brown, shirt: P.shirt, tie: P.steelTie, pants: P.brown, build: 0.88 };
export const P4: PillDesign = { ...putinBase, id: "p4", hair: "thinning", outfit: "suit", cloth: P.grey, shirt: P.shirt, tie: P.steelTie, pants: P.grey };
export const P4coat: PillDesign = { ...P4, id: "p4c", outfit: "coat", cloth: P.greyLight };
export const P5: PillDesign = { ...putinBase, id: "p5", hair: "thinning", outfit: "suit", cloth: P.navy, shirt: P.shirt, tie: P.maroon, pants: P.navy };
export const P6: PillDesign = { ...putinBase, id: "p6", hair: "receding", outfit: "suit", cloth: P.charcoal, shirt: P.paleBlueShirt, tie: P.steelTie, pants: P.charcoal, personality: still };
export const P7: PillDesign = { ...putinBase, id: "p7", hair: "receding", hairColor: P.hairSandyGrey, outfit: "suit", cloth: P.navy, shirt: P.shirt, tie: P.burgundy, pants: P.navy, jowls: 0.4, build: 0.96, personality: still };
export const P8: PillDesign = { ...putinBase, id: "p8", hair: "wisp", hairColor: P.hairSandyGrey, outfit: "suit", cloth: P.nearBlack, shirt: P.shirt, tie: P.steelTie, pants: P.nearBlack, jowls: 0.8, bags: 0.8, build: 1.0, headW: 1.06, personality: { ...still, idleAmp: 0.4, blinkEvery: 380 } };

export const FATHER: PillDesign = { id: "father", skin: P.skinFair, hair: "cap", hairColor: P.charcoal, brow: P.hairBrown, iris: P.irisBrown, outfit: "worker", cloth: P.olive, shirt: P.shirt, pants: P.charcoal, shoes: P.shoe, height: 1.12, build: 0.9, cane: true, limp: true, personality: still };
export const FATHER_SOLDIER: PillDesign = { ...FATHER, id: "fatherS", hair: "helmet", hairColor: P.olive, outfit: "uniform", cloth: P.olive, cane: false, limp: false };
export const MOTHER: PillDesign = { id: "mother", skin: P.skinFair, hair: "scarf", hairColor: P.maroon, brow: P.hairBrown, iris: P.irisBrown, outfit: "dress", cloth: P.brown, pants: P.charcoal, shoes: P.shoe, height: 0.92, build: 0.9, personality: calm };
export const MOTHER_SIEGE: PillDesign = { ...MOTHER, id: "motherS", hairColor: P.charcoal, cloth: P.charcoal, build: 0.82 };

export const STALIN: PillDesign = { id: "stalin", skin: P.skinOlive, hair: "swept", hairColor: "#4A4038", brow: "#3A302A", iris: P.irisBrown, outfit: "tunic", cloth: "#8C8A70", pants: "#8C8A70", shoes: P.shoe, moustache: "#3A302A", personality: still };
export const SOBCHAK: PillDesign = { id: "sobchak", skin: P.skinFair, hair: "swept", hairColor: P.hairGrey, brow: "#8E8880", iris: P.irisBlue, outfit: "suit", cloth: P.greyLight, shirt: P.shirt, tie: P.navy, pants: P.greyLight, shoes: P.shoe, height: 1.16, build: 1.0, personality: open };
export const YELTSIN: PillDesign = { id: "yeltsin", skin: P.skinRuddy, hair: "white", hairColor: P.hairWhite, hairShade: "#CFCBC3", brow: "#BDB8B0", iris: P.irisBlue, outfit: "suit", cloth: P.navy, shirt: P.shirt, tie: P.maroon, pants: P.navy, shoes: P.shoe, height: 1.2, build: 1.3, headW: 1.15, jowls: 0.6, personality: open };
export const YELTSIN_FRAIL: PillDesign = { ...YELTSIN, id: "yeltsinF", skin: P.skinPale, bags: 0.9, personality: { ...still, idleAmp: 0.9 } };
export const KHODORKOVSKY: PillDesign = { id: "khodor", skin: P.skinFair, hair: "crop", hairColor: P.hairGrey, brow: "#7E7A74", iris: P.irisBrown, outfit: "polo", cloth: P.polo, pants: P.charcoal, shoes: P.shoe, glasses: true, stubble: true, height: 1.04, personality: calm };
export const KHODORKOVSKY_PRISON: PillDesign = { ...KHODORKOVSKY, id: "khodorP", outfit: "prison", cloth: "#4C4F55" };
export const MEDVEDEV: PillDesign = { id: "medvedev", skin: P.skinPale, hair: "dark", hairColor: P.hairDark, brow: P.hairDark, iris: P.irisBrown, outfit: "suit", cloth: P.charcoal, shirt: P.shirt, tie: P.paleBlueShirt, pants: P.charcoal, shoes: P.shoe, height: 0.9, build: 0.9, headW: 1.04, personality: open };
export const YANUKOVYCH: PillDesign = { id: "yanuk", skin: P.skinRuddy, hair: "swept", hairColor: "#6E655C", brow: "#4E463F", iris: P.irisBrown, outfit: "suit", cloth: P.nearBlack, shirt: P.shirt, tie: P.maroon, pants: P.nearBlack, shoes: P.shoe, height: 1.2, build: 1.15, browThick: 1.4, personality: calm };
export const PRIGOZHIN: PillDesign = { id: "prig", skin: P.skinRuddy, hair: "bald", hairColor: P.skinRuddy[1], brow: "#5A4A40", browThick: 1.5, iris: P.irisBrown, outfit: "vest", cloth: P.polo, belt: P.khaki, pants: P.olive, shoes: P.shoe, height: 0.98, build: 1.18, headW: 1.05, personality: { ...open, timing: SPR.snap, idleAmp: 1.2 } };
export const NAVALNY: PillDesign = { id: "navalny", skin: P.skinFair, hair: "short", hairColor: P.hairBrown, brow: P.hairBrown, iris: P.irisBlue, outfit: "suit", cloth: P.navy, shirt: P.shirt, pants: P.navy, shoes: P.shoe, height: 1.18, personality: open };

// generic cast
const gen = (id: string, o: Partial<PillDesign>): PillDesign => ({
  id, skin: P.skinFair, hair: "short", hairColor: P.hairBrown, brow: P.hairBrown, iris: P.irisBrown, outfit: "suit",
  cloth: P.charcoal, shirt: P.shirt, pants: P.charcoal, shoes: P.shoe, personality: calm, ...o,
});
export const STASI = gen("stasi", { outfit: "uniform", cloth: "#6E7268", pants: "#6E7268", hair: "crop", hairColor: P.hairDark });
export const RECRUITER = gen("recruiter", { outfit: "coat", cloth: P.greyLight, hair: "cap", hairColor: P.grey, tie: P.charcoal });
export const COMMANDER = gen("commander", { outfit: "uniform", cloth: P.olive, pants: P.olive, hair: "cap", hairColor: P.olive, build: 1.2, moustache: P.hairBrown });
export const COLLEAGUE = gen("colleague", { outfit: "suit", cloth: P.grey, pants: P.grey, hair: "side", hairColor: P.hairDark, tie: P.charcoal });
export const OLIG1 = gen("olig1", { cloth: P.nearBlack, tie: P.brass, hair: "bald", build: 1.3, jowls: 0.6, skin: P.skinRuddy });
export const OLIG2 = gen("olig2", { cloth: "#4A3A5C", shirt: "#E7B7C4", hair: "swept", hairColor: P.hairDark, build: 1.1 });
export const OLIG3 = gen("olig3", { outfit: "coat", cloth: "#5E4A3A", tie: P.maroon, hair: "short", hairColor: P.hairGrey, glasses: true, build: 1.15 });
export const OFFICIAL = gen("official", { cloth: P.navy, pants: P.navy, tie: P.maroon, hair: "side", hairColor: P.hairGrey });
export const JOURNALIST = gen("journo", { outfit: "polo", cloth: "#5D6B57", pants: P.brown, hair: "short", hairColor: P.hairBrown, glasses: true });
export const SOLDIER = gen("soldier", { outfit: "uniform", cloth: "#56603F", pants: "#56603F", hair: "balaclava", hairColor: "#3E4434", hairShade: "#2E3326", iris: P.irisBrown, personality: still });
export const WORKER = gen("worker", { outfit: "worker", cloth: "#5A6470", hair: "cap", hairColor: "#3B4048" });
export const VOTER = (i: number) => gen(`voter${i}`, {
  outfit: (["coat", "suit", "polo", "worker"] as const)[i % 4],
  cloth: [P.brown, P.navy, "#6D5F7A", P.olive, "#8A4B3C", P.grey][i % 6],
  hair: (["short", "side", "scarf", "crop", "swept", "cap"] as const)[i % 6],
  hairColor: [P.hairBrown, P.hairDark, P.maroon, P.hairGrey, P.hairSandy][i % 5],
  skin: [P.skinFair, P.skinPale, P.skinRuddy, P.skinOlive][i % 4],
  height: 0.92 + (i % 5) * 0.05,
  build: 0.9 + (i % 3) * 0.1,
});
export const COACH = gen("coach", { outfit: "polo", cloth: "#2F5D8A", pants: "#2F5D8A", hair: "crop", hairColor: P.hairDark, build: 1.1, moustache: P.hairDark });
export const TEEN_OPP = gen("opp", { outfit: "gi", cloth: P.giWhite, pants: P.giWhite, shoes: P.skinFair[2], belt: "#C2392F", hair: "short", hairColor: P.hairDark, height: 1.12, build: 1.25 });
export const OFFICER_GREY = gen("officerGrey", { outfit: "suit", cloth: "#6E747C", pants: "#6E747C", tie: "#4A4E55", hair: "side", hairColor: "#5A4A3E" });
