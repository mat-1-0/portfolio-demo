// The spectrum's trace as SVG. Two forms, drawn from the same data, so the site
// draws one spectrum only:
//
// * traceSvg: the trace alone, for the home page's figure (./html.ts puts the HTML labels and the
//   peak links around it). It stretches to the plot (preserveAspectRatio="none"), with a stroke
//   that keeps its width (vector-effect), and is hidden from assistive technology: the peaks are
//   the HTML links.
// * spectrumSvg: a standalone drawing for the home page's Open Graph image: the baseline and
//   its ticks, the trace, and one dashed line down to each peak, inside a group per peak that holds
//   its slug (a link instead, with `links: true`). It carries no text: labels belong to the
//   renderer, from `spectrum.peaks`.
//
// Same data in, same bytes out.
import type { Spectrum } from './generate';
import { TICK_LENGTH } from './geometry';
import { escapeAttribute, num } from './markup';
import { CSS_PAINT, type Paint } from './paint';

/** The trace's stroke width. */
export const TRACE_STROKE = 1.5;
/** Between the bottom of a peak's dashed line and the trace at the peak (prototype). */
export const LEADER_APEX_GAP = 4;

export interface TraceOptions {
  /** The tokens' values; the page leaves this out and draws with CSS variables. */
  paint?: Paint;
  /** Classes for the <svg> element. */
  className?: string;
}

export interface SvgOptions extends TraceOptions {
  /**
   * The drawing's accessible name (site.yaml, spectrum.description), where it is shown as SVG;
   * without one the drawing is hidden from assistive technology (a raster image has its own alt).
   */
  label?: string;
  /** True draws each peak as a link to its page; an image has none (the default). */
  links?: boolean;
}

const tracePath = (spectrum: Spectrum, paint: Paint, extra = '') =>
  `<path d="${spectrum.path}" fill="none" stroke="${paint.trace}" stroke-width="${num(TRACE_STROKE)}" stroke-linejoin="round"${extra}/>`;

/** The trace alone, stretched to its box: the page's plot. */
export function traceSvg(spectrum: Spectrum, options: TraceOptions = {}): string {
  const paint = options.paint ?? CSS_PAINT;
  const className = options.className ?? 'block h-full w-full overflow-visible';
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(spectrum.width)} ${num(spectrum.height)}" preserveAspectRatio="none" class="${escapeAttribute(className)}" aria-hidden="true" focusable="false">`,
    tracePath(spectrum, paint, ' vector-effect="non-scaling-stroke"'),
    '</svg>',
  ].join('');
}

/** The standalone drawing: baseline, ticks, trace and a dashed line per peak. */
export function spectrumSvg(spectrum: Spectrum, options: SvgOptions = {}): string {
  const paint = options.paint ?? CSS_PAINT;
  const links = options.links ?? false;
  const className = options.className ?? 'spectrum-image';
  const { width, height, baseY } = spectrum;

  const axis = [
    `<line x1="0" x2="${num(width)}" y1="${num(baseY + 0.5)}" y2="${num(baseY + 0.5)}" stroke="${paint.axis}"/>`,
    ...spectrum.ticks.map(
      (tick) =>
        `<line x1="${num(tick.x)}" x2="${num(tick.x)}" y1="${num(baseY)}" y2="${num(baseY + TICK_LENGTH)}" stroke="${paint.axis}"/>`,
    ),
    tracePath(spectrum, paint),
  ];

  const peaks = spectrum.peaks.map((peak) => {
    const open = links
      ? `<a href="${escapeAttribute(peak.href)}" data-project="${escapeAttribute(peak.slug)}" class="spectrum-peak">`
      : `<g data-project="${escapeAttribute(peak.slug)}" class="spectrum-peak">`;
    const bottom = Math.max(0, peak.apexY - LEADER_APEX_GAP);
    return [
      open,
      `<line x1="${num(peak.x)}" x2="${num(peak.x)}" y1="0" y2="${num(bottom)}" stroke="${paint.axis}" stroke-dasharray="2 3"/>`,
      links ? '</a>' : '</g>',
    ].join('');
  });

  const name =
    options.label === undefined
      ? 'aria-hidden="true"'
      : `role="${links ? 'group' : 'img'}" aria-label="${escapeAttribute(options.label)}"`;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${num(width)} ${num(height)}" class="${escapeAttribute(className)}" ${name}>`,
    `<g aria-hidden="true">${axis.join('')}</g>`,
    ...peaks,
    '</svg>',
  ].join('');
}
