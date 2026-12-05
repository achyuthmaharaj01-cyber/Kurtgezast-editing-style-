import { continueRender, delayRender, staticFile } from "remotion";

let loaded = false;
export const ensureFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("fonts");
  const faces = [
    new FontFace("NunitoK", `url(${staticFile("fonts/nunito-latin-900-normal.woff2")})`, { weight: "900" }),
    new FontFace("NunitoK", `url(${staticFile("fonts/nunito-latin-800-normal.woff2")})`, { weight: "800" }),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((fs) => fs.forEach((f) => document.fonts.add(f)))
    .catch(() => undefined)
    .finally(() => continueRender(handle));
};
