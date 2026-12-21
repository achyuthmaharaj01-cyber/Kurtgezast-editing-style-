// The globe for the MrBeast film: the Putin engine's vector Earth with no country singled out,
// world city lights (screens switching on) and the places this story visits.
import React from "react";
import { clamp, rand } from "../../lib/anim";
import { GArc, GPin, Globe, LL, Proj } from "../putin/globe";

/** Verified coordinates (lon, lat). */
export const MB_PLACE: Record<string, LL> = {
  greenville: [-77.37, 35.61], // Greenville, North Carolina
  wichita: [-97.34, 37.69],
  stockholm: [18.07, 59.33],
  delhi: [77.21, 28.61],
  ghana: [-1.02, 7.95],
  la: [-118.24, 34.05],
  vegas: [-115.14, 36.17],
  nyc: [-74.0, 40.71],
};

/** Major cities on every continent (approximate, unlabelled): the screens of the hook. */
export const WORLD: LL[] = [
  [-74.0, 40.7], [-118.2, 34.1], [-87.6, 41.9], [-95.4, 29.8], [-122.4, 37.8], [-80.2, 25.8], [-77.0, 38.9], [-71.1, 42.4], [-112.1, 33.4], [-122.3, 47.6],
  [-104.9, 39.7], [-84.4, 33.7], [-79.4, 43.7], [-73.6, 45.5], [-123.1, 49.3], [-99.1, 19.4], [-103.3, 20.7], [-100.3, 25.7], [-90.5, 14.6], [-79.5, 9.0],
  [-74.1, 4.7], [-77.0, -12.0], [-70.7, -33.4], [-58.4, -34.6], [-46.6, -23.5], [-43.2, -22.9], [-47.9, -15.8], [-38.5, -12.97], [-66.9, 10.5], [-78.5, -0.2],
  [-0.1, 51.5], [2.35, 48.86], [13.4, 52.5], [-3.7, 40.4], [12.5, 41.9], [4.9, 52.4], [18.1, 59.3], [21.0, 52.2], [16.4, 48.2], [28.98, 41.0],
  [37.6, 55.8], [30.5, 50.4], [23.7, 38.0], [-9.1, 38.7], [9.2, 45.5], [31.2, 30.0], [3.4, 6.5], [36.8, -1.3], [28.0, -26.2], [18.4, -33.9],
  [-7.6, 33.6], [-0.2, 5.6], [32.6, 0.3], [38.7, 9.0], [15.3, -4.3], [46.7, 24.7], [55.3, 25.2], [51.4, 35.7], [44.4, 33.3], [67.0, 24.9],
  [72.9, 19.1], [77.2, 28.6], [88.4, 22.6], [80.3, 13.1], [77.6, 12.97], [90.4, 23.8], [100.5, 13.8], [106.8, -6.2], [103.8, 1.35], [101.7, 3.1],
  [121.0, 14.6], [105.8, 21.0], [106.7, 10.8], [116.4, 39.9], [121.5, 31.2], [113.3, 23.1], [114.1, 22.4], [104.1, 30.6], [126.98, 37.6], [139.7, 35.7],
  [135.5, 34.7], [151.2, -33.9], [144.96, -37.8], [153.0, -27.5], [115.9, -31.95], [174.8, -36.8], [-157.9, 21.3], [-149.9, 61.2], [-97.7, 30.3], [-81.7, 41.5],
];

/** A neutral night/day globe: land in one tone, sparks of light, optional pins and arcs. */
export const WGlobe: React.FC<{
  f: number;
  lon: number;
  lat: number;
  R: number;
  night?: boolean;
  /** 0..1: how many of the world's screens are on */
  sparks?: number;
  /** a country to tint, e.g. { "840": "#..." } */
  hl?: Record<string, string>;
  pins?: GPin[];
  arcs?: GArc[];
  extra?: (pr: Proj, R: number) => React.ReactNode;
  id: string;
  cx?: number;
  cy?: number;
}> = ({ f, lon, lat, R, night = true, sparks = 0, hl = {}, pins, arcs, extra, id, cx, cy }) => {
  const land = night ? "#24365A" : "#3E5A7A";
  return (
    <Globe
      f={f}
      lon={lon}
      lat={lat}
      R={R}
      cx={cx}
      cy={cy}
      night={night}
      edge={0}
      lights={0}
      hl={{ "643": land, ...hl }}
      pins={pins}
      arcs={arcs}
      id={id}
      extra={(pr, RR) => (
        <g>
          {sparks > 0 &&
            WORLD.map((ll, i) => {
              const q = pr(ll);
              if (q.z < 0.05) return null;
              const on = clamp(sparks * 1.6 - rand(i, 3) * 0.6);
              if (on <= 0) return null;
              const rr = (2.4 + rand(i, 5) * 2.6) * (RR / 430) ** 0.6;
              const tw = 0.8 + 0.2 * Math.sin(f / 7 + i * 1.9);
              // a few satellites of light around each city
              return (
                <g key={i} opacity={on * tw * clamp(q.z * 3)}>
                  <circle cx={q.x} cy={q.y} r={rr * 3.2} fill="#36C2F0" opacity={0.16} />
                  <circle cx={q.x} cy={q.y} r={rr} fill="#BFEFFF" />
                  {[0, 1, 2].map((k) => (
                    <circle key={k} cx={q.x + (rand(i * 3 + k, 7) - 0.5) * rr * 9} cy={q.y + (rand(i * 3 + k, 8) - 0.5) * rr * 7} r={rr * 0.45} fill="#FFE2A0" opacity={clamp(on * 2 - k * 0.3)} />
                  ))}
                </g>
              );
            })}
          {extra?.(pr, RR)}
        </g>
      )}
    />
  );
};
