// Which projects get the standard project page. The one
// list of exceptions: a project named here has a dedicated page of its own under
// src/pages/projects/ instead, so [slug].astro leaves its path out and Astro never sees two routes
// for one URL. Every project stays in the ordering all the same: its
// neighbours' Earlier / Later links, its card and its peak still point at /projects/<slug>/, and
// the end-to-end tests check only that such a page exists.

/** Slugs whose /projects/<slug>/ is a dedicated page, not the standard one. None at present. */
export const DEDICATED_PAGES: readonly string[] = [];

/** True when the project's page is the standard one built by [slug].astro. */
export const hasStandardPage = (slug: string): boolean => !DEDICATED_PAGES.includes(slug);
