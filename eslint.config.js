// Lint half of gate 1.
// Lints the site (src), the gate and helper scripts (scripts), the tests and the configuration
// files. The reference prototype, the documents, the agents' worktrees and every generated folder
// are ignored.
//
import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import astro from 'eslint-plugin-astro';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import globals from 'globals';

const project = defineConfig(
  globalIgnores([
    'reference/**',
    'docs/**',
    '.claude/**',
    '.mcp.json',
    '.astro/**',
    'dist/**',
    'node_modules/**',
    'design-refs/**',
    'design-work/**',
  ]),
  js.configs.recommended,
  tseslint.configs.strict,
  // Astro components: the plugin's recommended rules and its strict jsx-a11y set, which runs
  // eslint-plugin-jsx-a11y's rules over Astro templates.
  astro.configs['flat/recommended'],
  astro.configs['flat/jsx-a11y-strict'],
  // React islands: eslint-plugin-jsx-a11y's own strict rules. The plugin itself is registered,
  // for every file, by the Astro a11y set above; registering it again (jsxA11y.flatConfigs.strict
  // carries a second copy) stops ESLint with "Cannot redefine plugin" on the first .tsx file.
  {
    files: ['**/*.{jsx,tsx}'],
    languageOptions: jsxA11y.flatConfigs.strict.languageOptions,
    rules: jsxA11y.flatConfigs.strict.rules,
  },
  {
    files: ['src/**/*.{js,mjs,ts,tsx,jsx,astro}'],
    languageOptions: { globals: { ...globals.browser } },
  },
  {
    files: ['scripts/**/*.{js,mjs,cjs,ts}', 'tests/**/*.{js,mjs,ts}', '*.{js,mjs,cjs,ts}'],
    languageOptions: { globals: { ...globals.node } },
  },
);

export default project;
