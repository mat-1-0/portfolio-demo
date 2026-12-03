/**
 * The class of a link inside a sentence, defined once for the project pages.
 *
 * Links in running text follow WCAG 2.5.8's inline exception (the specification
 * amendment): the link is an ordinary inline box, so the line holding it has the paragraph's
 * own line height and the sentence wraps like plain text. A pseudo-element grows its tap area above
 * and below (about 46 px with a text-sm sentence), and the underline is on the anchor itself. The
 * 44 px touch check exempts a link only when it is in a sentence: it carries `INLINE_LINK_MARKER`
 * (`inline-link`, the first class of the string, which Tailwind leaves without a rule) and its
 * block has text of its own beside it (tests/e2e/design/lib/page-fns.ts, `touchTargetProblems`).
 * It also reads that the link has the tap area, from the computed style: the link is
 * positioned (`relative`, below), its `::after` is a box (`content`), absolutely positioned,
 * covers the link's own box (`top` and `height`) and is at least 44 px tall: `after:absolute` with
 * `after:-inset-y-3.5` is 14 px above and 14 px below the link's own box (18 px high at text-sm),
 * 46 px in all. Take away `relative`, `after:absolute` or `after:-inset-y-3.5` and the check
 * reports the link instead of exempting it (the width, `after:inset-x-0`, is not read). Anything
 * else, such as a button, a navigation link, a row of links, a card or a link alone in its block,
 * keeps 44 px and does not take this class.
 */
export const INLINE_LINK_MARKER = 'inline-link';

export const inlineLink = `${INLINE_LINK_MARKER} relative text-accent underline underline-offset-link after:absolute after:inset-x-0 after:-inset-y-3.5`;
