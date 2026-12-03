// How home prints values from content. No words live here: each function only formats or
// splits text that comes from src/content/.

const thousands = new Intl.NumberFormat('en-US');

/**
 * A stat's number as the prototype's NumberTicker shows it once it has run: en-US digit groups
 * ("3,868"), so the HTML holds the final value.
 */
export const formatStat = (value: number): string => thousands.format(value);

/** The ISO day of a date at midnight UTC, for `<time datetime>`. */
export const isoDay = (date: Date): string => date.toISOString().slice(0, 10);

/**
 * A heading's words, so the page can keep each one on its line (redesign-1 C8: the h1 keeps
 * "Servan-Schreiber" whole). Lines then break only at spaces, never at a hyphen.
 */
export const words = (text: string): string[] => text.split(/\s+/).filter(Boolean);

/**
 * Splits a site.yaml template at its one `{name}` placeholder, for a placeholder the page renders
 * as an element (a link): "This is {agent-kit}." gives ["This is ", "."]. The schema has already
 * checked that the placeholder appears exactly once.
 */
export function splitAt(template: string, name: string): [string, string] {
  const marker = `{${name}}`;
  const at = template.indexOf(marker);
  if (at < 0) throw new Error(`"${template}" has no ${marker}`);
  return [template.slice(0, at), template.slice(at + marker.length)];
}

/** The pipeline's boxes as site.yaml holds them. */
export interface PipelineWords {
  spec_builder: { label: string; sub: string };
  conductor: { label: string; sub: string };
  builder: { label: string };
  auditor: { label: string; sub: string };
}
