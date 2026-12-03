// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import sitemap from './src/integrations/sitemap.ts';

// The site's one address, its canonical URL.
// Sitemap, canonical and Open Graph URLs read it, and the release check asserts it.
// Change it here and nowhere else.
export const SITE = 'https://portfolio.mat2s.com';

// Astro builds into the ignored in-tree dist/.
export default defineConfig({
  site: SITE,
  output: 'static',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});
