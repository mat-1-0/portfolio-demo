// The site's font files, self-hosted from the @fontsource packages: the weights the prototype uses, Latin subset only, `font-display: swap` (Fontsource's
// own @font-face rules). The families' names and fallbacks are tokens in ./tokens.css.
//
// The base layout imports this module: Vite bundles the @font-face rules into the site's CSS and
// copies the files into the build, so no request ever leaves the site's origin. The
// layout also preloads PRELOAD_FONTS, the two faces the first screen needs, so text does not
// swap fonts late.
//
// Latin covers every character in src/content but three in site.yaml (the spectrum's "∝", "⁻" and
// "→"), which no subset of these fonts holds; the browser draws those from the fallback fonts, as
// it did for the prototype with Google Fonts.
import '@fontsource/bricolage-grotesque/latin-500.css';
import '@fontsource/bricolage-grotesque/latin-700.css';
import '@fontsource/ibm-plex-sans/latin-400.css';
import '@fontsource/ibm-plex-sans/latin-500.css';
import '@fontsource/ibm-plex-sans/latin-600.css';
import '@fontsource/ibm-plex-mono/latin-400.css';
import '@fontsource/ibm-plex-mono/latin-500.css';
import plexSans400 from '@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2?url';
import bricolage700 from '@fontsource/bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff2?url';

/** Font files the base layout preloads: body text, and the display face of the page's h1. */
export const PRELOAD_FONTS: readonly string[] = [plexSans400, bricolage700];
