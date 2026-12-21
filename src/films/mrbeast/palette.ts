// Colour tokens for the MrBeast film: the shared rig and prop colours (from the Putin engine) plus
// the locked chapter palettes of films/mrbeast/BIBLE.md §2. Scenes take colours from here.
import { P as BASE } from "../putin/palette";

export const P = {
  ...BASE,
  // signature colours
  beastBlue: "#2F80ED",
  beastBlueShade: "#2364C0",
  jerseyBlue: "#3C6FB4",
  greyHoodie: "#8A8F99",
  navyHoodie: "#2C3A5C",
  denim: "#3F5A82",
  denimShade: "#33496B",
  sweat: "#4A4F5C",
  jacket: "#1F2A3E",
  monitor: "#36C2F0",
  screenDark: "#121826",
  gold: "#FFD23F",
  goldDeep: "#E0A92E",
  money: "#3FA34D",
  moneyDark: "#2E5E4E",
  cream: "#F7F1E3",
  playGrey: "#5A606C",
  // hair
  hairJimmy: "#6B4A33",
  hairJimmyShade: "#523726",
  beardJimmy: "#5E412D",
  hairBlond: "#E2C27A",
  hairBlondShade: "#C3A15C",
  hairLightBrown: "#9C7650",
  // skin
  skinWarm: ["#F7D2B4", "#EDBE9C", "#D19C7B"] as [string, string, string],
  skinTan: ["#E7B98F", "#D7A277", "#B27E56"] as [string, string, string],
  skinBrown: ["#B9805A", "#A06A47", "#7F5134"] as [string, string, string],
  skinDeep: ["#8C5C3E", "#764B31", "#5A3824"] as [string, string, string],
};

/** Locked chapter palettes (films/mrbeast/BIBLE.md §2), in chapter order. */
export const CH = {
  hook: { night: "#0D1230", indigo: "#26346B", peri: "#5B6BB0", cyan: "#36C2F0", gold: "#FFD23F", cream: "#F4EBD9" },
  origin: { cream: "#F6E7C8", amber: "#E8A85B", grass: "#7BA05B", slate: "#6F7F95", frost: "#C9D3DE", blue: "#3C6FB4" },
  product: { night: "#141A33", navy: "#2C3E66", cyan: "#36C2F0", amber: "#F2B33D", paper: "#E9E2D0", red: "#E2574C" },
  grind: { night: "#121522", slate: "#2A2F45", steel: "#8A93A8", gold: "#FFD23F", cream: "#F7F1E3", green: "#3FA34D" },
  understood: { cream: "#F7E9C7", amber: "#F2B33D", green: "#3FA34D", deep: "#2E5E4E", rust: "#C96A3B", white: "#FFFFFF" },
  business: { blue: "#2F80ED", yellow: "#FFD23F", red: "#E2574C", green: "#3FA34D", cream: "#F7F1E3", ink: "#1D2333" },
  moat: { forest: "#2E7D4F", teal: "#1FA2A6", crimson: "#C7353A", indigo: "#26346B", gold: "#F2C14E", cream: "#F4EBD9" },
  midroll: { brown: "#3B2F2A", leather: "#8C5A3C", sand: "#E7CFA0", cream: "#F6EEDC", blue: "#2F80ED", red: "#C0504D" },
  rival: { night: "#0F1426", red: "#C7353A", blue: "#2F80ED", gold: "#F2C14E", paper: "#E9E2D0", purple: "#6B4FA0" },
  mistake: { neon: "#F25C54", peach: "#F7B267", soggy: "#7A7F87", choc: "#5B3A29", blue: "#2F80ED", cream: "#FFF4E0" },
  crisis: { storm: "#1E2230", slate: "#3C4256", steel: "#9AA3B5", crimson: "#B23A48", heat: "#E8A33D", paper: "#F1EFEA" },
  modern: { navy: "#14213D", blue: "#2F4B7C", gold: "#F2C14E", choc: "#5B3A29", silver: "#E5E5E5", green: "#3FA34D" },
  contro: { cool: "#3B5B7A", frost: "#D5DEE7", ink: "#2B2B2B", paper: "#F1EFEA", warm: "#E8A33D", green: "#3FA34D" },
  reflect: { peach: "#FBE3C3", rose: "#F6C6C7", lavender: "#CBB7E4", sky: "#A9D6E5", sun: "#FFD23F", night: "#141A33" },
};
