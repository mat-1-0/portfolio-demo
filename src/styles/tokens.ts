// The tokens' resolved values, for renderers that cannot read CSS: the theme-colour meta tags of
// the base layout, and the Open Graph images. Parsed at build time from ./tokens.css, the one
// place the values live; this module holds none. Pages and components never use it for
// styling: they use the Tailwind classes or `var(--...)`.
import css from './tokens.css?raw';
import { darkValues, themeValues } from './read-css';

/**
 * The colour tokens, by name without the `--color-` prefix (spec 3.5: Lab.tsx's `tokens` adjusted
 * by redesign-1's T1-T3: no accent-2; line-strong, on-accent and shadow added).
 */
export const COLOR_NAMES = [
  'bg',
  'surface',
  'fg',
  'muted',
  'line',
  'line-strong',
  'accent',
  'on-accent',
  'soft',
  'shadow',
  'scrim',
] as const;

export type ColorName = (typeof COLOR_NAMES)[number];
export type Palette = Record<ColorName, string>;

/** Every token's light value, by its full name (`--font-mono`, `--text-label` ...). */
export const lightTokens: ReadonlyMap<string, string> = themeValues(css);
/** The tokens the dark scheme overrides, by full name: every colour. */
export const darkTokens: ReadonlyMap<string, string> = darkValues(css);

function palette(values: ReadonlyMap<string, string>, scheme: string): Palette {
  const out = {} as Palette;
  for (const name of COLOR_NAMES) {
    const value = values.get(`--color-${name}`);
    if (!value) throw new Error(`src/styles/tokens.css: --color-${name} has no ${scheme} value`);
    out[name] = value;
  }
  return out;
}

/** The colours as written in tokens.css, for each scheme. */
export const colors: Readonly<Record<'light' | 'dark', Palette>> = {
  light: palette(lightTokens, 'light'),
  dark: palette(darkTokens, 'dark'),
};

/** A token's light value; throws when tokens.css does not define it. */
export function token(name: `--${string}`): string {
  const value = lightTokens.get(name);
  if (value === undefined) throw new Error(`src/styles/tokens.css does not define ${name}`);
  return value;
}
