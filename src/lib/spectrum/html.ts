// The spectrum as the home page's figure (the specification;
// redesign-1 S3): HTML labels around an SVG trace, as one string that src/components/Spectrum.astro
// inlines. Same data in, same bytes out; the end-to-end tests render the 12-project fixture with it
// too (tests/e2e/spectrum/).
//
// * The figure is wider than the text column, up to --container-wide, and never wider than the
//   screen less its gutters (--width-spectrum, centred by --margin-spectrum-bleed); nothing in it
//   scrolls sideways.
// * The trace runs exactly edge to edge, so the axis line's 4000 and 400 sit under its ends.
// * Each peak is a link to its page, <a href="/projects/<slug>/" data-project="<slug>"
//   data-spectrum-peak>: a column min(44 px, the distance between peaks) wide, from the top of the
//   label band down to just above the peak, holding the label (name, then date) and a dashed line.
//   At 390 px the column is 35 px: the one accepted exception to the 44 px touch-target rule
//.
// * Hover, keyboard focus and data-lit (set by the home page's script when the project's card is
//   pointed at; S2b) turn the name to the accent and underline it, and the dashed line to the
//   accent. No script of this module's: the figure needs none.
// * Labels stand in rows from the breakpoint ./labels.ts picks for the content, and vertical below
//   it. Tailwind reads class names from the source as whole words, so the classes for each
//   breakpoint are written out in full in ROWS; tests/spectrum/html.test.ts checks the sets match.
//
// Colours, type sizes and spacing are tokens only; positions are data, in style attributes
// as custom properties.
import type { Spectrum } from './generate';
import { labelLayout, type LabelLayout, type LabelMetrics } from './labels';
import { escapeAttribute, escapeText, fraction, percent } from './markup';
import { traceSvg } from './svg';

/** The figure's words, from site.yaml (spectrum). */
export interface SpectrumWords {
  caption: string;
  figure: string;
  axis_start: string;
  axis_title: string;
  axis_end: string;
  /** Read out by screen readers in place of the drawing. */
  description: string;
}

/**
 * The peak links: the one accepted exception to the 44 px touch-target rule (the spectrum's peaks). Each is a column 44 px wide, narrowing to the distance between
 * peaks where that is less: 35 px at 390 px with nine projects. The touch-target check lists
 * the elements matching `selector` as this exception.
 */
export const TOUCH_TARGET_EXCEPTION = {
  selector: 'a[data-spectrum-peak]',
  reason: 'spectrum peak columns: 44 px, narrowing to the distance between peaks (35 px at 390 px)',
} as const;

/**
 * The accent-use check: the accent is for actions only, and the spectrum's trace is the
 * one named exception. A peak's highlight lives inside its link, an
 * action. The check lists the elements matching `selector` as this exception.
 */
export const ACCENT_EXCEPTION = {
  selector: '[data-spectrum-plot] > svg',
  reason: "the spectrum's trace is drawn in the accent",
} as const;

/** The classes that set the labels in rows from a breakpoint on, one set per breakpoint. */
export const ROWS = {
  md: {
    plot: 'md:[--spectrum-labels:var(--spacing-spectrum-labels)] md:[--spectrum-plot:var(--spacing-spectrum-plot)]',
    label:
      'md:grid md:h-auto md:justify-items-center md:rotate-none md:leading-(--text-spectrum-label--line-height) md:[writing-mode:horizontal-tb]',
    lower:
      'md:mt-[calc(var(--text-spectrum-label)*2*var(--text-spectrum-label--line-height)+var(--spacing)*2)]',
  },
  lg: {
    plot: 'lg:[--spectrum-labels:var(--spacing-spectrum-labels)] lg:[--spectrum-plot:var(--spacing-spectrum-plot)]',
    label:
      'lg:grid lg:h-auto lg:justify-items-center lg:rotate-none lg:leading-(--text-spectrum-label--line-height) lg:[writing-mode:horizontal-tb]',
    lower:
      'lg:mt-[calc(var(--text-spectrum-label)*2*var(--text-spectrum-label--line-height)+var(--spacing)*2)]',
  },
  xl: {
    plot: 'xl:[--spectrum-labels:var(--spacing-spectrum-labels)] xl:[--spectrum-plot:var(--spacing-spectrum-plot)]',
    label:
      'xl:grid xl:h-auto xl:justify-items-center xl:rotate-none xl:leading-(--text-spectrum-label--line-height) xl:[writing-mode:horizontal-tb]',
    lower:
      'xl:mt-[calc(var(--text-spectrum-label)*2*var(--text-spectrum-label--line-height)+var(--spacing)*2)]',
  },
  none: { plot: '', label: '', lower: '' },
} as const;

/** The vertical labels' name and date: two columns (blocks), or one line (inline). */
export const VERTICAL_PARTS = { 'two-line': 'block', 'one-line': '' } as const;

const FIGURE = 'mx-spectrum-bleed w-spectrum';
const CAPTION = 'flex justify-between gap-x-4 font-mono text-xs text-muted';
/**
 * The plot: the label band over the trace, the axis line along its foot. Below the rows'
 * breakpoint the band is as tall as the longest vertical label (--spectrum-label-length, in ch of
 * the label font) and the trace is --spacing-spectrum-plot-narrow tall.
 */
// Below 360 px the two columns of a vertical label stand closer, the size staying 12 px:
// the leading is the token's, or less where the distance P between peaks leaves a text box (1.25 em
// wide, 1.3 em allowed) less than that between one peak's date column and the next peak's name column,
// so that L = P - --spacing-spectrum-label-box (1.3 em of the 12 px label). Neighbouring labels never overlap (at any width). One peak's own two columns stand at least
// --leading-spectrum-vertical times the label size apart from 360 px up (1.15 em, a text box being
// 1.25 em wide, so their boxes overlap by about 1.2 px by design), and at least 1.0 em apart
// below 360 px (the pitch is 12.39 px at 320 px); gate 6 measures both (spectrum-label-boxes).
const TIGHT = {
  'two-line':
    'max-narrow:leading-[min(calc(var(--leading-spectrum-vertical)*var(--text-spectrum-label)),calc(var(--width-spectrum)*var(--spectrum-step-share)-var(--spacing-spectrum-label-box)))]',
  'one-line': '',
} as const;
const PLOT =
  'relative my-2 h-[calc(var(--spectrum-labels)+var(--spectrum-plot))] border-b border-line-strong font-mono text-spectrum-label [--spectrum-labels:calc(var(--spectrum-label-length)+var(--spacing)*2)] [--spectrum-plot:var(--spacing-spectrum-plot-narrow)]';
const TRACE = 'absolute bottom-0 left-0 block h-(--spectrum-plot) w-full overflow-visible';
const PEAKS = 'absolute inset-0 list-none';
const PEAK =
  'group/peak absolute top-0 left-(--peak-x) flex h-[calc(var(--spectrum-labels)+var(--peak-y)*var(--spectrum-plot)-var(--spacing))] w-[min(var(--spacing-target),var(--spectrum-step))] -translate-x-1/2 flex-col items-center text-fg';
/**
 * Vertical, reading upwards from the peak, in a box one spacing unit taller than the longest label
 * so that no label touches the band's top; ROWS turns it upright from the breakpoint on.
 */
const LABEL =
  'block h-[calc(var(--spectrum-label-length)+var(--spacing))] shrink-0 rotate-180 text-start leading-spectrum-vertical whitespace-nowrap [writing-mode:vertical-rl]';
const NAME =
  'font-medium underline-offset-link group-hover/peak:text-accent group-hover/peak:underline group-focus-visible/peak:text-accent group-focus-visible/peak:underline group-data-lit/peak:text-accent group-data-lit/peak:underline';
const DATE = 'font-normal text-muted tabular-nums';
const LINE =
  'mt-1 w-0 flex-1 border-l border-dashed border-line-strong group-hover/peak:border-accent group-focus-visible/peak:border-accent group-data-lit/peak:border-accent';
const AXIS = 'flex justify-between gap-x-4 font-mono text-xs text-muted tabular-nums';

const classes = (...parts: string[]) => parts.filter(Boolean).join(' ');

export interface HtmlOptions {
  words: SpectrumWords;
  /** The label metrics from the tokens file (./labels.ts, labelMetrics). */
  metrics: LabelMetrics;
}

/** Renders `spectrum` as the home page's figure. */
export function spectrumHtml(spectrum: Spectrum, options: HtmlOptions): string {
  const layout: LabelLayout = labelLayout(spectrum, options.metrics);
  const rows = ROWS[layout.wide];
  const part = VERTICAL_PARTS[layout.vertical];
  const { words } = options;
  const span = (cls: string, text: string) =>
    `<span${cls ? ` class="${escapeAttribute(cls)}"` : ''}>${escapeText(text)}</span>`;

  const peaks = spectrum.peaks.map((peak) => {
    const style = `--peak-x: ${percent(peak.x / spectrum.width)}; --peak-y: ${fraction(peak.apexY / spectrum.height)}`;
    return [
      '<li>',
      `<a href="${escapeAttribute(peak.href)}" data-project="${escapeAttribute(peak.slug)}" data-spectrum-peak data-row="${peak.row}" class="${PEAK}" style="${style}">`,
      `<span class="${escapeAttribute(classes(LABEL, TIGHT[layout.vertical], rows.label, peak.row === 1 ? rows.lower : ''))}">`,
      span(classes(NAME, part), peak.label),
      ' ',
      span(classes(DATE, part), peak.date),
      '</span>',
      `<span class="${LINE}" aria-hidden="true"></span>`,
      '</a>',
      '</li>',
    ].join('');
  });

  const figureStyle = `--spectrum-step: ${percent(spectrum.step)}; --spectrum-label-length: ${layout.verticalLength}ch; --spectrum-step-share: ${fraction(spectrum.step)}`;
  return [
    `<figure data-spectrum data-labels-wide="${layout.wide}" data-labels-vertical="${layout.vertical}" class="${FIGURE}" style="${figureStyle}">`,
    `<figcaption class="${CAPTION}">${span('', words.caption)}${span('', words.figure)}</figcaption>`,
    `<p class="sr-only">${escapeText(words.description)}</p>`,
    `<div data-spectrum-plot class="${escapeAttribute(classes(PLOT, rows.plot))}">`,
    traceSvg(spectrum, { className: TRACE }),
    `<ol class="${PEAKS}">${peaks.join('')}</ol>`,
    '</div>',
    `<p class="${AXIS}">${span('', words.axis_start)}${span('', words.axis_title)}${span('', words.axis_end)}</p>`,
    '</figure>',
  ].join('');
}
