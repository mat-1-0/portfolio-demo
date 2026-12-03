/// <reference types="vitest/config" />
// Unit tests. Astro's Vite config, so tests can import modules that use astro:* virtual
// modules (for example the content schemas) as well as plain TypeScript.
import { getViteConfig } from 'astro/config';

export default getViteConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    // Vitest empties every CSS import unless told otherwise, `?raw` ones too. The tokens file and
    // the motion module are read as raw text (src/styles/tokens.ts and motion.ts, and the tests of
    // tests/styles/ and tests/spectrum/look.test.ts), so those keep their content.
    css: { include: [/\.css\?raw$/] },
  },
});
