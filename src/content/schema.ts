// The content schemas. src/content.config.ts wires them to the
// files under src/content/, and tests/content/ runs these same functions against the real content
// and against broken fixtures.
//
// Every object is strict: a misspelt or unknown key fails the build just as a missing or mistyped
// one does. Text fields must be non-empty. Fields beyond spec 3.2's list exist only to hold the
// visible strings typed into the prototype's page.
import { z } from 'astro/zod';
import type { SchemaContext } from 'astro:content';

/** A non-empty piece of text, trimmed. */
const text = z.string().trim().min(1, 'must not be empty');

/** Lowercase words joined by hyphens: the form of every project slug in spec 3.2. */
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const slug = z.string().regex(SLUG, 'must be lowercase letters and digits joined by hyphens');

/** True when `value` is a real calendar date written YYYY-MM-DD. */
function isCalendarDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
  );
}

/**
 * An ISO date, quoted in the YAML ("2026-11-03"), checked against the calendar and given to the
 * pages as a Date at midnight UTC. It must be quoted because YAML reads an unquoted 2026-11-03 as
 * a timestamp, and its parser rolls an impossible date such as 2026-11-31 over into the next month
 * instead of rejecting it.
 */
export const isoDate = z
  .string({
    invalid_type_error:
      'must be an ISO date in quotes, such as "2026-11-03" (without quotes YAML reads it as a timestamp)',
  })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be an ISO date, YYYY-MM-DD, such as "2026-11-03"')
  .refine(isCalendarDate, 'is not a real calendar date')
  .transform((value) => new Date(`${value}T00:00:00Z`));

/** An ISO date kept as its text (the same checks as `isoDate`, without the Date). */
const isoDateText = z
  .string({ invalid_type_error: 'must be an ISO date in quotes, such as "2026-11-02"' })
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'must be an ISO date, YYYY-MM-DD, such as "2026-11-02"')
  .refine(isCalendarDate, 'is not a real calendar date');

/**
 * Text with placeholders in braces, such as "Project {i} of {n}", filled in by the page
 * (src/content/derive.ts, `fill`). An unknown placeholder fails (a typo would otherwise be printed);
 * each required one must appear exactly once.
 */
function template(allowed: readonly string[], required: readonly string[] = []) {
  return text.superRefine((value, ctx) => {
    const found = [...value.matchAll(/\{([^{}]*)\}/g)].map((match) => match[1] ?? '');
    for (const name of found) {
      if (!allowed.includes(name)) {
        const list = allowed.map((a) => `{${a}}`).join(', ') || 'no placeholders';
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `unknown placeholder {${name}}; this text may use ${list}`,
        });
      }
    }
    for (const name of required) {
      if (found.filter((f) => f === name).length !== 1) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `must contain {${name}} exactly once`,
        });
      }
    }
  });
}

/** A line the owner can switch off (`show: false`) or reword without a code change. */
const switchable = z.object({ show: z.boolean(), text }).strict();

const link = z
  .object({
    label: text,
    url: z.string().url().startsWith('https://', 'must start with https://'),
  })
  .strict();

const eyebrowAndHeading = z.object({ eyebrow: text, heading: text }).strict();

/** A pipeline box of spec 3.6: its label and, for some boxes, a sub-label. */
const node = z.object({ label: text, sub: text }).strict();

/**
 * The slugs a track-record note may link to. The placeholders are project slugs ({voxelgame}); the
 * page fills each with a link to that project's page, so each must appear at most once.
 */
const notePlaceholders = text.superRefine((value, ctx) => {
  const found = [...value.matchAll(/\{([^{}]*)\}/g)].map((match) => match[1] ?? '');
  for (const name of found) {
    if (!SLUG.test(name)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `placeholder {${name}} must be a project slug`,
      });
    }
  }
  if (new Set(found).size !== found.length) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'names a project twice' });
  }
});

/** `src/content/site.yaml`: the site's own words, under its one top-level key `site`. */
export const siteSchema = z
  .object({
    name: text,
    /** The pages' meta description (reference/prototype/index.html). */
    description: text,
    /** The skip link's text, the first thing a keyboard reaches. */
    skip_link: text,
    badge: switchable,
    lede: text,
    /** The meta line under the lede: content.ts's role, where and langs, shown in that order. */
    meta: z.object({ role: text, where: text, langs: text }).strict(),
    spectrum: z
      .object({
        caption: text,
        figure: text,
        /** The axis line under the spectrum: left end, title, right end. */
        axis_start: text,
        axis_title: text,
        axis_end: text,
        /** The figure's accessible name (Spectrum.tsx, aria-label). */
        description: text,
        /** Peak labels that differ from the project's name, by slug. */
        short_labels: z.record(slug, text),
      })
      .strict(),
    projects: z
      .object({
        eyebrow: text,
        heading: text,
        intro: text,
        /** The card's link line: without screenshots, with one, with several. */
        read_more: template([]),
        read_more_shots_one: template(['n'], ['n']),
        read_more_shots_other: template(['n'], ['n']),
      })
      .strict(),
    method: z
      .object({
        eyebrow: text,
        heading: text,
        trust: text,
        /** {agent-kit} becomes a link to the agent-kit project page, named as that project is (3.6). */
        text: template(['agent-kit'], ['agent-kit']),
        pipeline: z
          .object({
            spec_builder: node,
            conductor: node,
            builder: z.object({ label: text }).strict(),
            auditor: node,
          })
          .strict(),
      })
      .strict(),
    background: eyebrowAndHeading,
    contact: z
      .object({
        eyebrow: text,
        heading: text,
        /** The label of the link to the imprint, which shows the address. */
        imprint_link: text,
      })
      .strict(),
    links: z.object({ linkedin: link, github: link }).strict(),
    /**
     * Public repositories that may be linked, as "mat-1-0/<name>". Empty until the owner names one;
     * gate 5 fails on any other github.com/mat-1-0/... link.
     */
    public_repositories: z
      .array(z.string().regex(/^mat-1-0\/[A-Za-z0-9._-]+$/, 'must be "mat-1-0/<repository>"'))
      .refine((list) => new Set(list).size === list.length, 'lists a repository twice'),
    project_page: z
      .object({
        kicker: template(['kind', 'date']),
        position: template(['i', 'n'], ['i', 'n']),
        earlier: text,
        later: text,
        /** The skip link's text (the base layout's skipLabel); S4a. */
        skip: text,
        /** The accessible name of the screenshot gallery and its thumbnails; S4a. */
        gallery: text,
        /** The labels of the story layout. */
        story: z
          .object({
            /** The kicker, with the project's name, kind and start date. */
            kicker: template(['name', 'kind', 'date'], ['name', 'kind', 'date']),
            buttons: z
              .object({
                /** The gallery button; {n} is the number of screenshots (one, and many). */
                shots_one: template(['n'], ['n']),
                shots_many: template(['n'], ['n']),
                flow: text,
              })
              .strict(),
            problem: z.object({ heading: text }).strict(),
            highlights: z.object({ eyebrow: text, heading: text }).strict(),
            flow: z.object({ eyebrow: text, heading: text }).strict(),
            hood: z.object({ eyebrow: text, heading: text }).strict(),
            numbers: z
              .object({
                eyebrow: text,
                /** The line under the figures unless the story has its own; {agent-kit} is a link. */
                note: notePlaceholders,
              })
              .strict(),
            next: z.object({ heading: text }).strict(),
          })
          .strict(),
      })
      .strict(),
    /** The 404 page. */
    not_found: z
      .object({ title: text, description: text, heading: text, text, home: text })
      .strict(),
    /** The Open Graph images' alt text: home's and each project's. */
    og_image: z
      .object({
        home_alt: template(['name', 'description']),
        project_alt: template(['name', 'summary']),
      })
      .strict(),
    footer: template(['name']),
    /** The words of the footer's two links, to the privacy note and the imprint. */
    legal_links: z.object({ privacy: text, imprint: text }).strict(),
  })
  .strict();

/** `src/content/cv.yaml`: Education and experience, in the order shown. */
export const cvSchema = z
  .object({
    entries: z
      .array(z.object({ when: text, what: text, note: text }).strict())
      .min(1, 'needs at least one entry'),
  })
  .strict();

/** The stats value that stands for the number of project files, counted at build time. */
export const PROJECT_COUNT = 'project-count';

/** `src/content/stats.yaml`: the stats row, in the order shown. */
export const statsSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            value: z.union([z.number().finite().nonnegative(), z.literal(PROJECT_COUNT)], {
              errorMap: () => ({
                message: `must be a number or "${PROJECT_COUNT}"`,
              }),
            }),
            suffix: z.string().default(''),
            label: text,
          })
          .strict(),
      )
      .min(1, 'needs at least one stat'),
  })
  .strict();

/**
 * `src/content/projects/<slug>.md`: exactly spec 3.2's frontmatter. The Markdown body is the
 * write-up. `shots[].file` goes through Astro's image(), so a missing image fails the build.
 */
export const projectSchema = ({ image }: SchemaContext) =>
  z
    .object({
      name: text,
      slug,
      kind: text,
      start: isoDate,
      stack: text,
      tags: z.array(text).min(1, 'needs at least one tag'),
      /** Claude usage in weekly-meter points; scripts/usage.ts refreshes it. */
      usage_points: z.number().finite().nonnegative(),
      /**
       * Usage in weeks the pace CSV does not cover: scripts/usage.ts adds `points`
       * to the CSV sum and marks the total as an estimate. It reads this field and never writes it.
       */
      usage_uncovered: z
        .object({
          points: z.number().finite().positive(),
          /** The week-start dates (ISO, quoted) of the uncovered weeks. */
          weeks: z.array(isoDateText).min(1, 'needs at least one week'),
          /** Where the figure comes from, for the reader of the usage_points comment. */
          source: text,
        })
        .strict()
        .optional(),
      summary: text,
      facts: z
        .array(z.object({ label: text, value: text }).strict())
        .min(1, 'needs at least one fact'),
      shots: z.array(z.object({ file: image(), caption: text, alt: text }).strict()),
      /**
       * The pitch layout's copy: the common shape of every project's story.
       * A project without it keeps the standard page.
       */
      story: storySchema.optional(),
      /** Breaks ties between projects with the same start date (src/content/order.ts). */
      order: z.number().int().positive(),
    })
    .strict();

/** A title and its sentence: a card, a checklist item, a deliverable, a reason to choose me. */
const titled = z.object({ title: text, text }).strict();

/** One project's story (stories.ts's `Story`): the copy of the pitch layout. */
export const storySchema = z
  .object({
    headline: text,
    problem: text,
    highlights: z.array(titled).length(4, 'must hold exactly four highlights'),
    flow: z
      .array(z.object({ step: text, note: text }).strict())
      .length(4, 'must hold exactly four flow steps'),
    numbers: z
      .array(z.object({ value: text, label: text }).strict())
      .length(4, 'must hold exactly four figures'),
    /** Replaces site.yaml's project_page.story.numbers.note for this project; {slug} is a link. */
    numbers_note: notePlaceholders.optional(),
    /** What's next; the section is left out when it is missing. */
    next: text.optional(),
  })
  .strict();

/** A host name in lower case, without scheme or port: "fonts.example.com". */
const hostName = z
  .string()
  .regex(
    /^[a-z0-9]+(?:[a-z0-9.-]*[a-z0-9])?$/,
    'must be a lower-case host name, such as "example.com"',
  );

/** A storage entry as the privacy list names it: "localStorage:key", "sessionStorage:key" or "indexedDB:name". */
const storageEntry = z
  .string()
  .regex(
    /^(?:localStorage|sessionStorage|indexedDB):\S+$/,
    'must be "localStorage:<key>", "sessionStorage:<key>" or "indexedDB:<name>"',
  );

/**
 * The privacy note's list: what the site is allowed to set or contact. Gate 6 fails
 * on any cookie, storage write or third-party host the built site shows that this list does not
 * hold. Empty today, so the gate is as strict as it can be.
 */
export const privacyListSchema = z
  .object({
    /** Cookie names. */
    cookies: z.array(text),
    /** Storage writes: "localStorage:<key>", "sessionStorage:<key>", "indexedDB:<name>". */
    storage: z.array(storageEntry),
    /** Hosts other than the site's own that a page may request. */
    third_party_hosts: z.array(hostName),
  })
  .strict();

/** The marker of a value the owner still has to supply; the schema refuses it once `publish` is true. */
export const OWNER_MARKER = '[OWNER:';

const legalSection = z
  .object({ heading: text, text: z.array(template(['site_url'])).min(1) })
  .strict();

const legalDocument = z
  .object({
    /** The page's <title> (the page adds the site's name) and meta description. */
    title: text,
    description: text,
    heading: text,
    sections: z.array(legalSection).min(1),
  })
  .strict();

/**
 * `src/content/legal.yaml`, under its one top-level key `legal`: the
 * privacy note's list, and the drafts of the privacy note and the imprint. Neither page is built
 * while `publish` is false (the owner's yes switches it), and a draft that still holds an
 * "[OWNER: ...]" placeholder cannot be published.
 */
export const legalSchema = z
  .object({
    publish: z.boolean(),
    privacy_list: privacyListSchema,
    privacy: legalDocument,
    imprint: legalDocument,
  })
  .strict()
  .superRefine((legal, ctx) => {
    if (!legal.publish) return;
    const strings: string[] = [];
    for (const doc of [legal.privacy, legal.imprint]) {
      strings.push(doc.title, doc.description, doc.heading);
      for (const section of doc.sections) strings.push(section.heading, ...section.text);
    }
    if (strings.some((s) => s.includes(OWNER_MARKER))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['publish'],
        message: `cannot be true while a text still holds an ${OWNER_MARKER} ...] placeholder`,
      });
    }
  });
