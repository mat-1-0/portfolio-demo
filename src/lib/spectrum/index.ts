// The spectrum: buildSpectrum turns the projects into the figure's
// data, spectrumHtml turns the data into the home page's figure (HTML labels around an SVG trace),
// spectrumSvg into a standalone SVG for the Open Graph image. All are pure.
export {
  amplitude,
  buildSpectrum,
  peakWavenumbers,
  type Peak,
  type Sample,
  type Spectrum,
  type SpectrumOptions,
  type SpectrumProject,
} from './generate';
export {
  ACCENT_EXCEPTION,
  ROWS,
  TOUCH_TARGET_EXCEPTION,
  VERTICAL_PARTS,
  spectrumHtml,
  type HtmlOptions,
  type SpectrumWords,
} from './html';
export {
  BREAKPOINTS_REM,
  LABEL_TOKENS,
  NARROWEST_SCREEN_REM,
  labelLayout,
  labelMetrics,
  type Breakpoint,
  type LabelLayout,
  type LabelMetrics,
} from './labels';
export { CSS_PAINT, SPECTRUM_TOKENS, type Paint } from './paint';
export { spectrumSvg, traceSvg, type SvgOptions, type TraceOptions } from './svg';
