// Content collections: every word and number on the site comes from
// these files. The schemas are in src/content/schema.ts, shared with the tests in tests/content/.
// A file that breaks its schema fails `astro build` (and `astro check`, which syncs content first).
import { defineCollection } from 'astro:content';
import { file, glob, type Loader } from 'astro/loaders';
import {
  cvSchema,
  legalSchema,
  projectSchema,
  siteSchema,
  statsSchema,
} from './content/schema';

/**
 * Loads a YAML file that holds one entry under one top-level key (`site:` in site.yaml), so the
 * whole file is checked against one schema. Astro's file() loader only logs a missing file or a
 * YAML syntax error, and then keeps whatever the content cache held from the last build; this
 * wrapper empties the collection first and fails the build when the file did not load.
 */
function singleEntry(fileName: string, id: string): Loader {
  const inner = file(fileName);
  return {
    name: `single-entry-${id}`,
    load: async (context) => {
      context.store.clear();
      await inner.load(context);
      const ids = [...context.store.keys()];
      if (ids.length !== 1 || ids[0] !== id) {
        const found = ids.length ? ids.join(', ') : 'nothing readable (see the error above)';
        throw new Error(
          `${fileName} must hold exactly one top-level key, "${id}:"; found ${found}`,
        );
      }
    },
  };
}

/**
 * Loads a collection afresh on every build. Astro 5.18.2's glob() loader keeps the last build's
 * entries in its cache and warns "Duplicate id" when it replaces one whose file has changed since,
 * so every edit to a project file would put a warning into the next build.
 */
function fresh(loader: Loader): Loader {
  return {
    ...loader,
    load: async (context) => {
      context.store.clear();
      await loader.load(context);
    },
  };
}

export const collections = {
  /** One Markdown file per project, named after its slug; the body is the write-up. */
  projects: defineCollection({
    loader: fresh(glob({ pattern: '*.md', base: './src/content/projects' })),
    schema: projectSchema,
  }),
  site: defineCollection({
    loader: singleEntry('src/content/site.yaml', 'site'),
    schema: siteSchema,
  }),
  legal: defineCollection({
    loader: singleEntry('src/content/legal.yaml', 'legal'),
    schema: legalSchema,
  }),
  cv: defineCollection({ loader: singleEntry('src/content/cv.yaml', 'cv'), schema: cvSchema }),
  stats: defineCollection({
    loader: singleEntry('src/content/stats.yaml', 'stats'),
    schema: statsSchema,
  }),
};
