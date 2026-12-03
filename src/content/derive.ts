// Values the pages derive from content rather than store: the project count in the stats row
//, the placeholders in site.yaml's templates, and the prototype's date forms.
import { PROJECT_COUNT } from './schema';

/** A stat as stats.yaml holds it: a number, or "project-count". */
export interface StoredStat {
  value: number | typeof PROJECT_COUNT;
  suffix: string;
  label: string;
}

/** The stats row with every value a number. `projectCount` is the size of the projects collection. */
export function resolveStats(
  items: readonly StoredStat[],
  projectCount: number,
): { value: number; suffix: string; label: string }[] {
  return items.map((item) => ({
    ...item,
    value: item.value === PROJECT_COUNT ? projectCount : item.value,
  }));
}

/**
 * Fills a site.yaml template: "Project {i} of {n}" with { i: 2, n: 8 } gives "Project 2 of 8".
 * Throws when the template names a placeholder that has no value (the schema has already rejected
 * unknown ones).
 */
export function fill(template: string, values: Readonly<Record<string, string | number>>): string {
  return template.replace(/\{([^{}]*)\}/g, (_match, name: string) => {
    const value = values[name];
    if (value === undefined) throw new Error(`No value for {${name}} in "${template}"`);
    return String(value);
  });
}

/** The legal pages (privacy note, imprint) the build may write: none until `publish` is true. */
export function publishedLegal(legal: { publish: boolean }): ('privacy' | 'imprint')[] {
  return legal.publish ? ['privacy', 'imprint'] : [];
}

const dayMonth = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const dayMonthYear = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** "3 Nov": the prototype's form on cards and peak labels. */
export const shortDate = (date: Date): string => dayMonth.format(date);

/** "3 Nov 2026": the prototype's form on a project page ("started 3 Nov 2026"). */
export const longDate = (date: Date): string => dayMonthYear.format(date);
