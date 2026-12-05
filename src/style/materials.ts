/**
 * Set materials. [M] = sampled from reference heroes (5×5 median), [C] = our choice.
 * Combine with facet tones (lit/base/band/core) and the scene grade; never use them as flat fills.
 */
export const MATERIALS = {
  workshop: {
    wallUpper: "#C5B590", // [M] 1205_11/13 plaster-plank wall (daylight)
    wainscot: "#6B4B35", // [M]
    rail: "#4F3524", // [M]
    floor: "#7F5A3D", // [M]
    benchTop: "#6B4831", // [M]
    benchFront: "#47301E", // [M]
    pegboard: "#84563C", // [M]
    duskSky: "#C98A6B", // [C] warm dusk outside the window
    duskSkyTop: "#7C6A7E", // [C]
    jarGreen: "#5E7F62", // [C] small accent
    jarAmber: "#B9773E", // [C] small accent
    paper: "#E3D6BC", // [C]
  },
  snow: {
    lit: "#C4CCD8", // [M] 1205_15/11 day snow
    shade: "#9BA6BC", // [D] between the two measured snows
    pineDark: "#384951", // [M]
    pineSnow: "#D8DDE8", // [M]
    sky: "#515870", // [M]
    mountainFar: "#9C949F", // [M] pink-grey far range
    rockLit: "#6A7282", // [M]
    rockShade: "#434859", // [M]
    post: "#483E31", // [M]
  },
  snowNight: {
    lit: "#B1BEDB", // [M] 1205_15/09 dusk snow
    shade: "#8A96B6", // [M]
    pineDark: "#1A2436", // [M] lifted from #0F1826 so it never reads as black
    pineSnow: "#717C99", // [M]
    sky: "#313D5F", // [M]
    mountain: "#333F61", // [M]
    rock: "#2B3350", // [M]
    rockTop: "#848EAC", // [M]
    moon: "#EFE6CF", // [C] off-white, never #FFF
    star: "#E8E2D2", // [C]
  },
} as const;
