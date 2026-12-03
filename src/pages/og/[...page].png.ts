// The Open Graph images, one per page: /og/home.png and /og/projects/<slug>.png,
// 1200 x 630, drawn at build time by src/lib/og/render.ts. The list follows the pages: home plus
// every project in the collection, so a project that gets a dedicated page later
// has its image already, at the address ogImagePath gives its page.
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection, getEntry } from 'astro:content';
import { fill, longDate } from '../../content/derive';
import { sortProjects } from '../../content/order';
import { ogParam } from '../../lib/og/paths';
import { renderCard, type Card } from '../../lib/og/render';
import { buildSpectrum } from '../../lib/spectrum';

export const getStaticPaths = (async () => {
  const projects = sortProjects(await getCollection('projects'));
  return [
    { params: { page: ogParam('/') }, props: { slug: null as string | null } },
    ...projects.map((p) => ({
      params: { page: ogParam(`/projects/${p.data.slug}/`) },
      props: { slug: p.data.slug as string | null },
    })),
  ];
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) => {
  const site = (await getEntry('site', 'site'))?.data;
  if (!site) throw new Error('src/content/site.yaml did not load (collection "site")');
  const projects = sortProjects(await getCollection('projects'));
  const spectrum = buildSpectrum(projects, { shortLabels: site.spectrum.short_labels });
  const slug = (props as { slug: string | null }).slug;
  let card: Card;
  if (slug === null) {
    card = {
      kind: 'home',
      role: site.meta.role,
      name: site.name,
      description: site.description,
      spectrum,
    };
  } else {
    const index = projects.findIndex((p) => p.data.slug === slug);
    const project = projects[index];
    if (!project) throw new Error(`og: no project "${slug}"`);
    const { data } = project;
    card = {
      kind: 'project',
      siteName: site.name,
      position: fill(site.project_page.position, { i: index + 1, n: projects.length }),
      kicker: fill(site.project_page.kicker, { kind: data.kind, date: longDate(data.start) }),
      name: data.name,
      summary: data.summary,
      stack: data.stack,
      tags: data.tags.join(' · '),
      spectrum,
      slug,
    };
  }
  const png = await renderCard(card);
  return new Response(new Uint8Array(png), { headers: { 'Content-Type': 'image/png' } });
};
