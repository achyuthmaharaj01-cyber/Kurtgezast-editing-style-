import { continueRender, delayRender, staticFile } from "remotion";

let loaded = false;
export const ensureFonts = () => {
  if (loaded || typeof document === "undefined") return;
  loaded = true;
  const handle = delayRender("fonts");
  // Poppins: weight 900/700 -> Poppins Bold, 800/600 -> Poppins SemiBold (scenes use 900 and 800).
  const bold = `url(${staticFile("fonts/poppins-latin-700-normal.woff2")})`;
  const semi = `url(${staticFile("fonts/poppins-latin-600-normal.woff2")})`;
  const faces = [
    new FontFace("PoppinsK", bold, { weight: "900" }),
    new FontFace("PoppinsK", bold, { weight: "700" }),
    new FontFace("PoppinsK", semi, { weight: "800" }),
    new FontFace("PoppinsK", semi, { weight: "600" }),
  ];
  Promise.all(faces.map((f) => f.load()))
    .then((fs) => fs.forEach((f) => document.fonts.add(f)))
    .catch(() => undefined)
    .finally(() => continueRender(handle));
};
