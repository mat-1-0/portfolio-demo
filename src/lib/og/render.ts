// The Open Graph images' renderer. Build time only: satori lays
// the card out (flexbox, wrapping, the site's own fonts turned into glyph paths) and sharp
// rasterises its SVG to a 1200 x 630 PNG. Colours and type come from tokens.css through
// src/styles/tokens.ts; every visible word is passed in from content.
//
// The spectrum on the cards is drawn from the same data as on home (buildSpectrum); it goes in as a
// nested image of a text-free SVG, so no label is ever set in a fallback font.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import satori from 'satori';
import sharp from 'sharp';
import { spectrumSvg, type Spectrum } from '../spectrum';
import { AXIS_FROM, AXIS_TO, VIEW_WIDTH } from '../spectrum/geometry';
import { colors, token } from '../../styles/tokens';

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

const palette = colors.light;
const familyOf = (name: `--${string}`) =>
  (token(name).split(',')[0] ?? '').replace(/['"]/g, '').trim();
const FAMILY = {
  display: familyOf('--font-display'),
  body: familyOf('--font-body'),
  mono: familyOf('--font-mono'),
};
const WEIGHT = {
  normal: Number(token('--font-weight-normal')),
  medium: Number(token('--font-weight-medium')),
  bold: Number(token('--font-weight-bold')),
};
const LEADING = {
  display: Number(token('--leading-display')),
  snug: Number(token('--leading-snug')),
};
const TRACKING_DISPLAY = token('--tracking-display');

// Geometry of the cards, in pixels of the 1200 x 630 image.
const PAD = 64;
const NAME_SIZE = 84;
const HOME_NAME_SIZE = 80;
const TEXT_SIZE = 30;
const SMALL_SIZE = 24;
const KICKER_SIZE = 20;
const BAND_HEIGHT = 100;
const TRACE_STROKE = 2.4;
const SUMMARY_LINES = 3;
const HIGHLIGHT_SPAN = 2.4;

interface FontFile {
  family: string;
  weight: 400 | 500 | 700;
  file: string;
}
// satori reads WOFF, not WOFF2: the same faces, from the same @fontsource packages as the site.
const FONT_FILES: FontFile[] = [
  {
    family: FAMILY.display,
    weight: 700,
    file: 'bricolage-grotesque/files/bricolage-grotesque-latin-700-normal.woff',
  },
  {
    family: FAMILY.body,
    weight: 400,
    file: 'ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff',
  },
  {
    family: FAMILY.body,
    weight: 500,
    file: 'ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff',
  },
  {
    family: FAMILY.mono,
    weight: 400,
    file: 'ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff',
  },
];
let fonts: { name: string; data: Buffer; weight: 400 | 500 | 700; style: 'normal' }[] | undefined;
function loadFonts() {
  fonts ??= FONT_FILES.map((f) => ({
    name: f.family,
    data: readFileSync(path.join(process.cwd(), 'node_modules', '@fontsource', f.file)),
    weight: f.weight,
    style: 'normal' as const,
  }));
  return fonts;
}

type Style = Record<string, string | number>;
interface Node {
  type: string;
  props: Record<string, unknown>;
}
const el = (style: Style, children: unknown): Node => ({
  type: 'div',
  props: { style: { display: 'flex', ...style }, children },
});
const dataUrl = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
const image = (svg: string, width: number, height: number): Node => ({
  type: 'img',
  props: { src: dataUrl(svg), width, height, style: { display: 'flex' } },
});

/** The words of the home card (all from content). */
export interface HomeCard {
  kind: 'home';
  role: string;
  name: string;
  description: string;
  spectrum: Spectrum;
}
/** The words of a project's card (all from content). */
export interface ProjectCard {
  kind: 'project';
  siteName: string;
  position: string;
  kicker: string;
  name: string;
  summary: string;
  stack: string;
  tags: string;
  spectrum: Spectrum;
  /** The slug of the project whose peak is lit. */
  slug: string;
}
export type Card = HomeCard | ProjectCard;

function homeTree(card: HomeCard): Node {
  const svg = spectrumSvg(card.spectrum, {
    paint: { trace: palette.accent, axis: palette['line-strong'] },
    links: false,
  });
  const bandHeight = Math.round((OG_WIDTH * card.spectrum.height) / card.spectrum.width);
  return el(
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      flexDirection: 'column',
      justifyContent: 'space-between',
      background: palette.bg,
      fontFamily: FAMILY.body,
      color: palette.fg,
    },
    [
      el({ flexDirection: 'column', padding: PAD, paddingBottom: 0 }, [
        el({ fontFamily: FAMILY.mono, fontSize: SMALL_SIZE, color: palette.muted }, card.role),
        el(
          {
            marginTop: 28,
            fontFamily: FAMILY.display,
            fontWeight: WEIGHT.bold,
            fontSize: HOME_NAME_SIZE,
            lineHeight: LEADING.display,
            letterSpacing: TRACKING_DISPLAY,
          },
          card.name,
        ),
        el(
          { marginTop: 28, maxWidth: 940, fontSize: TEXT_SIZE, lineHeight: LEADING.snug },
          card.description,
        ),
      ]),
      image(svg, OG_WIDTH, bandHeight),
    ],
  );
}

/** The trace for the project card: grey, with this project's peak drawn again in the accent. */
function bandSvg(spectrum: Spectrum, slug: string): string {
  const peak = spectrum.peaks.find((p) => p.slug === slug);
  const span = peak ? ((peak.halfWidth * VIEW_WIDTH) / (AXIS_FROM - AXIS_TO)) * HIGHLIGHT_SPAN : 0;
  const stroke = (colour: string, extra = '') =>
    `<path d="${spectrum.path}" fill="none" stroke="${colour}" stroke-width="${TRACE_STROKE}" stroke-linejoin="round"${extra}/>`;
  const lit = peak
    ? `<clipPath id="lit"><rect x="${(peak.x - span).toFixed(1)}" y="0" width="${(span * 2).toFixed(1)}" height="${spectrum.height}"/></clipPath>` +
      stroke(palette.accent, ' clip-path="url(#lit)"')
    : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${spectrum.width} ${spectrum.height}" preserveAspectRatio="none">` +
    stroke(palette['line-strong']) +
    lit +
    '</svg>'
  );
}

function projectTree(card: ProjectCard): Node {
  return el(
    {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      boxSizing: 'border-box',
      flexDirection: 'column',
      background: palette.bg,
      padding: PAD,
      fontFamily: FAMILY.body,
      color: palette.fg,
    },
    [
      el({ justifyContent: 'space-between', fontSize: SMALL_SIZE }, [
        el({ fontWeight: WEIGHT.medium, color: palette.accent }, card.siteName),
        el({ color: palette.muted }, card.position),
      ]),
      el(
        { marginTop: 32, fontFamily: FAMILY.mono, fontSize: KICKER_SIZE, color: palette.muted },
        card.kicker,
      ),
      el(
        {
          marginTop: 14,
          fontFamily: FAMILY.display,
          fontWeight: WEIGHT.bold,
          fontSize: NAME_SIZE,
          lineHeight: LEADING.display,
          letterSpacing: TRACKING_DISPLAY,
        },
        card.name,
      ),
      el(
        {
          marginTop: 22,
          maxWidth: 1000,
          fontSize: TEXT_SIZE,
          lineHeight: LEADING.snug,
          display: 'block',
          lineClamp: SUMMARY_LINES,
        },
        card.summary,
      ),
      el({ flexGrow: 1, minHeight: 20 }, ''),
      el({ fontSize: KICKER_SIZE, marginBottom: 16 }, [
        el({ fontWeight: WEIGHT.medium, marginRight: 14 }, card.stack),
        el({ color: palette.muted }, card.tags),
      ]),
      image(bandSvg(card.spectrum, card.slug), OG_WIDTH - 2 * PAD, BAND_HEIGHT),
    ],
  );
}

/** Renders a card to a 1200 x 630 PNG. */
export async function renderCard(card: Card): Promise<Buffer> {
  const tree = card.kind === 'home' ? homeTree(card) : projectTree(card);
  const svg = await satori(tree as never, {
    width: OG_WIDTH,
    height: OG_HEIGHT,
    fonts: loadFonts(),
  });
  return sharp(Buffer.from(svg)).png().toBuffer();
}
