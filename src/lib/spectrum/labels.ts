// How the spectrum's HTML labels stand (the specification;
// redesign-1 S3). On wide screens each label is a name line over a date line, centred over its
// peak, the projects taking two rows in turn; on phones the labels stand vertical, reading upwards
// from their peak. Which of the two a screen gets depends on the content, worked out here at build
// time so that labels never overlap:
//
// * rows need the figure to be wide enough that labels on the same row clear each other, that a
//   lower-row label clears its neighbours' dashed lines, and that the outer labels stay inside the
//   figure. The figure is min(--container-wide, screen - 2 gutters) wide, so that gives the first of
//   Tailwind's breakpoints md, lg and xl from which rows fit ('none' when even the widest figure is
//   too narrow: vertical labels everywhere);
// * vertical labels show name and date as two columns when two columns fit between neighbouring
//   peaks on the narrowest phone (NARROWEST_SCREEN_REM, 360 px), and as one line otherwise.
//
// All lengths are in rem, read from the tokens file (src/styles/tokens.css) through
// labelMetrics, so the result does not depend on the reader's font size. This module holds the
// font's metrics and the breakpoints; the colours, sizes and spacing are tokens.
import type { Spectrum } from './generate';

/**
 * IBM Plex Mono: every glyph advances 0.6 em, and a line's glyph box (its content area,
 * the hhea and OS/2 win ascent 1.025 em plus descent 0.275 em) is 1.3 em tall.
 */
export const MONO_ADVANCE_EM = 0.6;
export const MONO_CONTENT_EM = 1.3;

/** Room left between two labels on the same row, in em of the label size. */
export const ROW_GAP_EM = 0.5;

/** Tailwind's default breakpoints, in rem (tailwindcss/theme.css; tokens.css keeps them). */
export const BREAKPOINTS_REM = { md: 48, lg: 64, xl: 80 } as const;
export type Breakpoint = keyof typeof BREAKPOINTS_REM;

/** The narrowest phone screen the vertical labels are laid out for: 360 px. */
export const NARROWEST_SCREEN_REM = 22.5;

/** The tokens the arithmetic reads, all in rem or unitless. */
export const LABEL_TOKENS = {
  /** The labels' font size (12 px at the default root size). */
  size: '--text-spectrum-label',
  /** Their leading in rows. */
  rowLeading: '--text-spectrum-label--line-height',
  /** Their leading when they stand vertical. */
  verticalLeading: '--leading-spectrum-vertical',
  /** The widest the figure gets. */
  wide: '--container-wide',
  /** The page's side gutter, on each side of the figure below its widest. */
  gutter: '--spacing-gutter',
} as const;

export type LabelMetrics = Record<keyof typeof LABEL_TOKENS, number>;

/** Reads the metrics from the tokens file's values (src/styles/tokens.ts, `lightTokens`). */
export function labelMetrics(tokens: ReadonlyMap<string, string>): LabelMetrics {
  const out = {} as LabelMetrics;
  for (const [role, name] of Object.entries(LABEL_TOKENS) as [keyof LabelMetrics, string][]) {
    const raw = tokens.get(name);
    const m = raw === undefined ? null : /^(\d*\.?\d+)(rem)?$/.exec(raw.trim());
    const unitless = role === 'rowLeading' || role === 'verticalLeading';
    if (!m || (unitless ? m[2] !== undefined : m[2] !== 'rem')) {
      throw new Error(
        `src/styles/tokens.css: ${name} must be ${unitless ? 'a plain number' : 'in rem'} for the spectrum's labels, not ${raw ?? 'missing'}`,
      );
    }
    out[role] = Number(m[1]);
  }
  return out;
}

export interface LabelLayout {
  /** The breakpoint from which the labels stand in rows, or 'none' (vertical everywhere). */
  wide: Breakpoint | 'none';
  /** Below it, the vertical labels' form: name and date as two columns, or one line. */
  vertical: 'two-line' | 'one-line';
  /** The longest vertical label, in characters: the label band's height there, in ch. */
  verticalLength: number;
  /** The narrowest figure, in rem, in which the rows fit. */
  rowsFrom: number;
  /** The narrowest gap between neighbouring peaks' centres on a 360 px screen, in rem. */
  narrowStep: number;
}

/** The figure's width, in rem, on a screen `screen` rem wide. */
export const figureWidth = (screen: number, m: LabelMetrics): number =>
  Math.min(m.wide, screen - 2 * m.gutter);

/** The characters in a string, as the label shows it. */
const length = (text: string): number => [...text].length;

/** Works out how the labels of `spectrum` stand. */
export function labelLayout(spectrum: Spectrum, m: LabelMetrics): LabelLayout {
  const { peaks, step } = spectrum;
  const char = MONO_ADVANCE_EM * m.size;
  const gap = ROW_GAP_EM * m.size;
  const at = peaks.map((p) => p.x / spectrum.width);
  // In rows a label is as wide as the longer of its two lines.
  const width = peaks.map((p) => Math.max(length(p.label), length(p.date)) * char);

  // Each condition is "distance as a share of the figure, times the figure's width, is at least
  // so much": the figure must be at least so much / share wide.
  const needs: number[] = [0];
  peaks.forEach((peak, i) => {
    const w = width[i] ?? 0;
    const x = at[i] ?? 0;
    needs.push(w / 2 / x, w / 2 / (1 - x));
    const sameRow = i + 2 < peaks.length ? i + 2 : -1;
    if (sameRow >= 0) {
      needs.push(((w + (width[sameRow] ?? 0)) / 2 + gap) / ((at[sameRow] ?? 1) - x));
    }
    if (peak.row === 1) {
      // A lower-row label sits beside its neighbours' dashed lines, which run down past it.
      for (const j of [i - 1, i + 1]) {
        if (j >= 0 && j < peaks.length) needs.push((w / 2 + gap) / Math.abs((at[j] ?? 0) - x));
      }
    }
  });
  const rowsFrom = Math.max(...needs);
  const wide =
    (Object.keys(BREAKPOINTS_REM) as Breakpoint[]).find(
      (bp) => figureWidth(BREAKPOINTS_REM[bp], m) >= rowsFrom,
    ) ?? 'none';

  // Vertical: two columns of verticalLeading each, the glyph boxes reaching a little past the
  // outer two; they fit when that clears the neighbouring peak on the narrowest screen.
  const narrowStep = step * figureWidth(NARROWEST_SCREEN_REM, m);
  const twoColumns = (2 * m.verticalLeading + MONO_CONTENT_EM - m.verticalLeading) * m.size;
  const vertical = peaks.length < 2 || twoColumns <= narrowStep ? 'two-line' : 'one-line';
  const verticalLength = Math.max(
    0,
    ...peaks.map((p) =>
      vertical === 'two-line'
        ? Math.max(length(p.label), length(p.date))
        : length(p.label) + 1 + length(p.date),
    ),
  );
  return { wide, vertical, verticalLength, rowsFrom, narrowStep };
}
