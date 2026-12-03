// The one ordering of projects. "Start-date order" means: by `start`, then by `order`. The cards on home, the peaks of
// the spectrum and the Earlier / Later links all use sortProjects and nothing else. Two projects
// that share both `start` and `order` make it throw, so the order is always strict and total and
// the build fails rather than picking one at random.

/** What sortProjects needs from a project entry (a CollectionEntry<'projects'> has it). */
export interface Orderable {
  id: string;
  data: { start: Date; order: number };
}

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/** Returns a new array of the projects in start-date order; throws on a tie. */
export function sortProjects<T extends Orderable>(projects: readonly T[]): T[] {
  const sorted = [...projects].sort(
    (a, b) => a.data.start.getTime() - b.data.start.getTime() || a.data.order - b.data.order,
  );
  for (let i = 1; i < sorted.length; i++) {
    const before = sorted[i - 1];
    const after = sorted[i];
    if (
      before &&
      after &&
      before.data.start.getTime() === after.data.start.getTime() &&
      before.data.order === after.data.order
    ) {
      throw new Error(
        `Projects "${before.id}" and "${after.id}" share start ${isoDay(after.data.start)} and ` +
          `order ${after.data.order}; give one of them a different order.`,
      );
    }
  }
  return sorted;
}
