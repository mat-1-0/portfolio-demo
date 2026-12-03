// @ts-check
// The gate manifest (tests/gate-manifest.json) and the pages of a build folder, shared by the
// gate scripts and the end-to-end tests.
import { readdirSync, readFileSync, existsSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const MANIFEST_PATH = path.join(REPO, 'tests', 'gate-manifest.json');

/**
 * @typedef {{ path: string, name?: string, lighthouse?: boolean, budgets?: boolean,
 *   stage?: string }} ManifestPage
 * @typedef {{ id: string, gate: number, stage?: string, what?: string }} ManifestCheck
 * @typedef {{ pages: ManifestPage[], checks: ManifestCheck[] }} Manifest
 */

/**
 * Reads and validates the manifest; throws with every problem found.
 * @param {string} [file]
 * @returns {Manifest}
 */
export function readManifest(file = MANIFEST_PATH) {
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const problems = [];
  if (!Array.isArray(data.pages)) problems.push('"pages" must be a list');
  if (!Array.isArray(data.checks)) problems.push('"checks" must be a list');
  const seenPages = new Set();
  for (const p of data.pages ?? []) {
    if (typeof p.path !== 'string' || !p.path.startsWith('/')) {
      problems.push(`page ${JSON.stringify(p)}: "path" must start with /`);
    } else if (seenPages.has(p.path)) problems.push(`page ${p.path} listed twice`);
    seenPages.add(p.path);
  }
  const seenChecks = new Set();
  for (const c of data.checks ?? []) {
    if (typeof c.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(c.id)) {
      problems.push(`check ${JSON.stringify(c)}: "id" must be lowercase letters, digits, hyphens`);
    } else if (seenChecks.has(c.id)) problems.push(`check ${c.id} listed twice`);
    if (c.gate !== 3 && c.gate !== 6) problems.push(`check ${c.id}: "gate" must be 3 or 6`);
    seenChecks.add(c.id);
  }
  if (problems.length) throw new Error(`${file}: ${problems.join('; ')}`);
  return { pages: data.pages, checks: data.checks };
}

/**
 * Every file under a folder, as paths relative to it with forward slashes, sorted.
 * @param {string} root
 * @returns {string[]}
 */
export function listFiles(root) {
  /** @type {string[]} */
  const out = [];
  const walk = (/** @type {string} */ dir, /** @type {string} */ rel) => {
    for (const e of readdirSync(dir, { withFileTypes: true })) {
      const r = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(dir, e.name), r);
      else if (e.isFile()) out.push(r);
    }
  };
  walk(root, '');
  return out.sort();
}

/**
 * The URL path a built HTML file is served at: index.html files at their folder with a trailing
 * slash, other HTML files at their own path.
 * @param {string} rel
 */
export function urlPathOf(rel) {
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return `/${rel.slice(0, -'index.html'.length)}`;
  return `/${rel}`;
}

/**
 * The file that serves a URL path, or null (the rules of scripts/serve-dist.mjs).
 * @param {string} dist
 * @param {string} urlPath decoded, without query or fragment
 */
export function fileForUrlPath(dist, urlPath) {
  const tries = urlPath.endsWith('/')
    ? [`${urlPath}index.html`]
    : [urlPath, `${urlPath}/index.html`, `${urlPath}.html`];
  for (const t of tries) {
    const full = path.resolve(dist, '.' + t);
    if (full !== path.resolve(dist) && !full.startsWith(path.resolve(dist) + path.sep)) continue;
    if (existsSync(full) && statSync(full).isFile()) return full;
  }
  return null;
}

/**
 * The HTML pages of a build folder, as URL paths, sorted.
 * @param {string} dist
 */
export function listPages(dist) {
  return listFiles(dist)
    .filter((f) => f.endsWith('.html'))
    .map(urlPathOf)
    .sort();
}

/**
 * The build folder the gates read: PORTFOLIO_DIST, else PORTFOLIO_TARGET\dist.
 * @returns {string}
 */
export function distFromEnv() {
  const dist =
    process.env.PORTFOLIO_DIST ||
    (process.env.PORTFOLIO_TARGET ? path.join(process.env.PORTFOLIO_TARGET, 'dist') : '');
  if (!dist) {
    throw new Error(
      'PORTFOLIO_DIST (or PORTFOLIO_TARGET) is not set; run the gates through scripts\\verify.ps1',
    );
  }
  return path.resolve(dist);
}
