import { loadFont } from "@remotion/google-fonts/NotoSansMyanmar";

const loadedMyanmar = loadFont("normal", {
  weights: ["400", "500", "600", "700", "800"],
  subsets: ["myanmar", "latin"],
});

export const MYANMAR_FONT_FAMILY = `"Pyidaungsu", ${loadedMyanmar.fontFamily}, "Padauk", system-ui, -apple-system, sans-serif`;

export const RELIABLE_MYANMAR_FONT = `${loadedMyanmar.fontFamily}, "Pyidaungsu", "Padauk", system-ui, -apple-system, sans-serif`;
