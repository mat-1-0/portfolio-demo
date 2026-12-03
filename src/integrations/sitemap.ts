// The sitemap: /sitemap.xml, written when the build is done from the pages it
// actually built, so a page added later is listed with no edit here.
// It lists each page's own canonical URL (the one its <link rel="canonical"> names, under `site`)
// and leaves out every page that asks to be kept out of search results (the 404's noindex).
// Chosen over @astrojs/sitemap, which writes sitemap-index.xml and sitemap-0.xml (not the one
// address robots.txt and the spec name) and adds dependencies.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';

/** The sitemap's file name in the build, and the path robots.txt names it by. */
export const SITEMAP_FILE = 'sitemap.xml';

const NOINDEX = /<meta\s+name="robots"\s+content="[^"]*noindex/i;
const CANONICAL = /<link\s+rel="canonical"\s+href="([^"]+)"/i;

function htmlFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return htmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });
}

const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** The canonical URLs of the indexable pages in a build folder: home first, then sorted. */
export function indexableUrls(dist: string, site: string): string[] {
  const root = new URL('/', site).href;
  const urls = new Set<string>();
  for (const file of htmlFiles(dist)) {
    const html = readFileSync(file, 'utf8');
    if (NOINDEX.test(html)) continue;
    const canonical = CANONICAL.exec(html)?.[1];
    if (!canonical) throw new Error(`sitemap: ${file} has no canonical link`);
    if (!canonical.startsWith(root)) {
      throw new Error(`sitemap: ${file}'s canonical ${canonical} is not under ${root}`);
    }
    urls.add(canonical);
  }
  return [...urls].sort((a, b) => (a === root ? -1 : b === root ? 1 : a.localeCompare(b)));
}

/** The sitemap document for a list of URLs. */
export function sitemapXml(urls: readonly string[]): string {
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    urls.map((url) => `  <url><loc>${escapeXml(url)}</loc></url>\n`).join('') +
    '</urlset>\n'
  );
}

export default function sitemap(): AstroIntegration {
  let site = '';
  return {
    name: 'portfolio-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (!config.site) throw new Error('sitemap: astro.config.mjs sets no `site` (SITE)');
        site = config.site;
      },
      'astro:build:done': ({ dir }) => {
        const out = fileURLToPath(dir);
        writeFileSync(path.join(out, SITEMAP_FILE), sitemapXml(indexableUrls(out, site)), 'utf8');
      },
    },
  };
}
