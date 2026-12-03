// The gallery's image sizes:
// every screenshot is rendered by Astro's <Picture> as AVIF and WebP, at most 1600 px wide, and
// never wider than its source (no upscaling). The browser picks a width from `sizes`, which follow
// the page's layout tokens, so a change of the column width or the gutter in
// src/styles/tokens.css reaches them.
import { token } from '../../styles/tokens';

/** The widths offered for a screenshot at least 1600 px wide, in px. */
export const SHOT_WIDTHS = [400, 800, 1200, 1600];

/** The widest image the build makes. */
export const SHOT_MAX_WIDTH = 1600;

/** The formats of every screenshot, best first. */
export const SHOT_FORMATS: ('avif' | 'webp')[] = ['avif', 'webp'];

/**
 * Spacing units (the tokens' --spacing, 0.25rem) between the frame's edge and its image: the
 * `inset-6` in Gallery.astro. Change both together.
 */
export const FRAME_INSET_UNITS = 6;

/** A thumbnail's width in spacing units: the `w-28` in Gallery.astro. Change both together. */
export const THUMB_WIDTH_UNITS = 28;

/** CSS px per rem in `sizes`, where rem is the browser's initial font size. */
const PX_PER_REM = 16;

/** A token's value in rem, as a number; throws when it is not written in rem. */
function rem(name: `--${string}`): number {
  const value = token(name);
  const match = /^(\d+(?:\.\d+)?)rem$/.exec(value);
  if (!match) throw new Error(`src/styles/tokens.css: ${name} is "${value}", not a rem value`);
  return Number(match[1]);
}

const unit = rem('--spacing');
const page = rem('--container-page');
const gutter = rem('--spacing-gutter');
const inset = FRAME_INSET_UNITS * unit;

/** The width of the fallback <img>, and the widest variant: the source's own, up to 1600 px. */
export const fallbackWidth = (sourceWidth: number): number => Math.min(SHOT_MAX_WIDTH, sourceWidth);

/**
 * The widths generated for a screenshot `sourceWidth` px wide: the standard widths below it, then
 * its own width capped at 1600 px. Never a width above the source.
 */
export function shotWidths(sourceWidth: number): number[] {
  if (!Number.isInteger(sourceWidth) || sourceWidth <= 0) {
    throw new RangeError(
      `a screenshot's width must be a positive whole number, not ${sourceWidth}`,
    );
  }
  const top = fallbackWidth(sourceWidth);
  return [...SHOT_WIDTHS.filter((w) => w < top), top];
}

/**
 * The main image's `sizes`: the column minus the frame's insets once the screen is wider than the
 * column and its gutters, otherwise the screen minus the gutters and the insets; and never more
 * than the source's own width, so a narrow screenshot is shown at its native size or smaller
 * (with `w-auto h-auto`, the slot is the image's intrinsic width). The cap is written only for
 * sources narrower than the widest slot.
 */
export function mainSizes(sourceWidth: number): string {
  const wide = `${page - 2 * inset}rem`;
  const narrow = `calc(100vw - ${2 * gutter + 2 * inset}rem)`;
  if (sourceWidth >= (page - 2 * inset) * PX_PER_REM) {
    return `(min-width: ${page + 2 * gutter}rem) ${wide}, ${narrow}`;
  }
  const native = `${sourceWidth}px`;
  return `(min-width: ${page + 2 * gutter}rem) min(${wide}, ${native}), min(${narrow}, ${native})`;
}

/** A thumbnail's `sizes`: its fixed width. */
export const THUMB_SIZES = `${THUMB_WIDTH_UNITS * unit}rem`;
