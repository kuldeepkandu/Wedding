import {
  Cormorant_Garamond,
  Great_Vibes,
  Jost,
  Noto_Serif_Devanagari,
  Playfair_Display,
  Poppins,
} from "next/font/google";

/**
 * next/font needs statically declared fonts, so the fonts available to
 * wedding.json (theme.headingFont etc.) are registered here. To add one,
 * declare it below and add its name to `fontStacks`.
 */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-poppins",
  display: "swap",
});
const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jost-variable",
  display: "swap",
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});
const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-great-vibes",
  display: "swap",
});
const notoDeva = Noto_Serif_Devanagari({
  subsets: ["devanagari", "latin"],
  weight: ["400", "600"],
  variable: "--font-noto-deva",
  display: "swap",
});

export const fontClassNames = [
  cormorant.variable,
  poppins.variable,
  jost.variable,
  playfair.variable,
  greatVibes.variable,
  notoDeva.variable,
].join(" ");

const fontStacks: Record<string, string> = {
  "Cormorant Garamond": "var(--font-cormorant), Georgia, serif",
  "Playfair Display": "var(--font-playfair), Georgia, serif",
  Poppins: "var(--font-poppins), system-ui, sans-serif",
  Jost: "var(--font-jost-variable), sans-serif",
  "Great Vibes": "var(--font-great-vibes), cursive",
  "Noto Serif Devanagari": "var(--font-noto-deva), serif",
};

export function resolveFont(name: string | undefined, fallback: string): string {
  return (name && fontStacks[name]) || fallback;
}
