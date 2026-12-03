// robots.txt: everything may be crawled, and the sitemap is named by its full
// address, built from the site's one address (astro.config.mjs `site`).
import type { APIRoute } from 'astro';
import { SITEMAP_FILE } from '../integrations/sitemap';

export const GET: APIRoute = ({ site }) => {
  if (!site) throw new Error('robots.txt: astro.config.mjs sets no `site` (SITE)');
  const body = `User-agent: *\nAllow: /\n\nSitemap: ${new URL(`/${SITEMAP_FILE}`, site).href}\n`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
