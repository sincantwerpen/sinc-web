import localFont from "next/font/local";

/**
 * Arimo Bold: only for the homepage title. It has the shapes and widths of Helvetica and Arial, and
 * the title's S, I, & and C turn into the logo from this font's own outlines
 * (scripts/build-logo-morph.py), so it has to be the same font on every device.
 */
export const titleFont = localFont({
  src: "./fonts/arimo-bold.woff2",
  weight: "700",
  variable: "--font-title",
  fallback: ["Helvetica", "Arial", "sans-serif"],
});
