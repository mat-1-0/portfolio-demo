// A project's place in the one ordering (src/content/order.ts, sortProjects; spec 3.2 as amended by
//): its position for "Project i of n", and the projects before and after it for the Earlier
// and Later links. The first project has no Earlier, the last no Later.

export interface Place<T> {
  /** The project just before it in start-date order; undefined for the first. */
  earlier: T | undefined;
  /** The project just after it; undefined for the last. */
  later: T | undefined;
  /** 1 for the first project. */
  position: number;
  /** How many projects there are. */
  total: number;
}

/**
 * The place of `sorted[index]`. `sorted` must already be in sortProjects order. Throws when `index`
 * is outside the list.
 */
export function placeOf<T>(sorted: readonly T[], index: number): Place<T> {
  if (!Number.isInteger(index) || index < 0 || index >= sorted.length) {
    throw new RangeError(`index ${index} is outside a list of ${sorted.length} projects`);
  }
  return {
    earlier: index > 0 ? sorted[index - 1] : undefined,
    later: index < sorted.length - 1 ? sorted[index + 1] : undefined,
    position: index + 1,
    total: sorted.length,
  };
}
