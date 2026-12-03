// The spectrum's geometry: the trace's viewBox,
// the wavenumber axis and the vertical scale, in SVG user units. Geometry is data, not look:
// colours and type are theme tokens. The labels are HTML around the trace (./html.ts), laid out by
// ./labels.ts. Values marked "prototype" are those of reference/prototype/src/Spectrum.tsx.

/**
 * The trace's viewBox. The page stretches it to the figure's width and the plot's height
 * (preserveAspectRatio="none"), so its x runs exactly edge to edge: 4000 cm⁻¹ at x = 0 and 400 cm⁻¹
 * at x = VIEW_WIDTH, under the axis line's two ends.
 */
export const VIEW_WIDTH = 1000;
export const VIEW_HEIGHT = 200;

/** The wavenumber axis, in cm⁻¹, drawn left to right. */
export const AXIS_FROM = 4000;
export const AXIS_TO = 400;
/** The peaks are spaced evenly between these wavenumbers, in start-date order. */
export const PEAK_FROM = 3500;
export const PEAK_TO = 700;
/** The trace is sampled every SAMPLE_STEP cm⁻¹, from AXIS_FROM down to AXIS_TO (prototype). */
export const SAMPLE_STEP = 2;
/** Tick marks under the baseline of the standalone SVG (./svg.ts), and their length (prototype). */
export const TICKS: readonly number[] = [4000, 3500, 3000, 2500, 2000, 1500, 1000, 500];
export const TICK_LENGTH = 5;

/**
 * The baseline (zero absorbance). The noise dips below it, to -0.053 at the lowest sample (the
 * bands and ripple of ./noise.ts do not depend on the content, and peaks only add), so at
 * MAX_SCALE the trace stays above y = 199: inside the viewBox.
 */
export const BASE_Y = 190;
/** The clamp line: the highest the trace can ever be drawn. */
export const CLAMP_Y = 8;
/** The tallest sample stays at least this far below the clamp line. */
export const HEADROOM = 2;
/**
 * Units per unit of absorbance. The prototype drew 124 px per unit over the 133 px between its
 * baseline and its labels; the same share of this plot's 182 units is about 170, and 166 keeps the
 * real content's tallest sample (1.032) at y = 18.7. The scale is reduced only when the content's
 * tallest sample would otherwise come within HEADROOM of the clamp line, so the tallest peak never
 * clips.
 */
export const MAX_SCALE = 166;

/** Peak half widths, in cm⁻¹, taken in turn by the projects in order (prototype). */
export const PEAK_HALF_WIDTHS: readonly number[] = [55, 22, 34, 30, 18, 26, 32];

/** The amplitude of spec 3.3: h = 0.18 + 0.7 × sqrt(usage / max_usage). */
export const AMPLITUDE_FLOOR = 0.18;
export const AMPLITUDE_RANGE = 0.7;

/** The x coordinate of a wavenumber: high wavenumbers on the left, the axis's ends at the edges. */
export const xOf = (wavenumber: number): number =>
  ((AXIS_FROM - wavenumber) / (AXIS_FROM - AXIS_TO)) * VIEW_WIDTH;
