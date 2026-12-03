// The spectrum's look: every colour the SVG trace uses is a
// theme token from the tokens file (src/styles/tokens.css). This file names the tokens; it holds no
// values. The page draws with CSS_PAINT; a renderer that has no CSS, such as the Open Graph image
//, passes the tokens' resolved values instead (src/styles/tokens.ts, `colors`). The HTML
// around the trace (./html.ts) uses the same tokens through Tailwind classes.

/** The tokens the SVG uses, by role. */
export const SPECTRUM_TOKENS = {
  /** The trace. */
  trace: '--color-accent',
  /** The baseline, its tick marks and the dashed lines down to the peaks. */
  axis: '--color-line-strong',
} as const;

export type Paint = Record<keyof typeof SPECTRUM_TOKENS, string>;

/** Each token as a CSS variable reference: the page's paint. */
export const CSS_PAINT: Paint = Object.fromEntries(
  Object.entries(SPECTRUM_TOKENS).map(([role, token]) => [role, `var(${token})`]),
) as Paint;
