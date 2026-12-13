import { Inter, Noto_Sans_KR, Noto_Sans_SC, Plus_Jakarta_Sans } from "next/font/google";

/**
 * One font stack for all three apps (foundations.md → Typography).
 * Plus Jakarta Sans for Latin; the others fill in by script through the
 * --font-sans fallback order set in globals.css. CJK fonts are not preloaded:
 * the browser fetches only the unicode-range slices a page actually uses.
 */

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

/** Cyrillic only: Russian / Mongolian UI. Latin stays on Jakarta. */
const inter = Inter({
  subsets: ["cyrillic", "cyrillic-ext"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-inter",
  display: "swap",
});

const notoKr = Noto_Sans_KR({
  weight: ["400", "500", "700", "800"],
  variable: "--font-noto-kr",
  display: "swap",
  preload: false,
});

const notoSc = Noto_Sans_SC({
  weight: ["500", "700"],
  variable: "--font-noto-sc",
  display: "swap",
  preload: false,
});

/** Put on <html> in every root layout. */
export const fontVariables = [
  jakarta.variable,
  inter.variable,
  notoKr.variable,
  notoSc.variable,
].join(" ");
