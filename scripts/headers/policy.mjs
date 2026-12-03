// @ts-check
// The response-header rules of spec 3.7, in one place. Used three ways:
// scripts/headers/write-headers.mjs checks every _headers it generates against them, the unit tests
// pin them with must-fail fixtures (tests/headers/), and gate 6 holds the headers the gates' server
// really sends for every page and every /_astro/ file to them (tests/e2e/headers.spec.ts).
//
// Headers are passed as a plain object, names lowercased: { 'content-security-policy': '...' }.

/** A CSP hash source: 'sha256-<base64>' (or sha384, sha512). */
export const HASH_SOURCE = /^'sha(?:256|384|512)-[A-Za-z0-9+/]+={0,2}'$/;

/** The Cache-Control of /_astro/ files, whose names carry a content hash. */
export const ASSET_CACHE = 'public, max-age=31536000, immutable';

/** The longest max-age, in seconds, that still counts as a short cache for pages. */
export const SHORT_CACHE_MAX = 600;

const REFERRER_POLICIES = new Set([
  'no-referrer',
  'same-origin',
  'strict-origin',
  'strict-origin-when-cross-origin',
]);

/**
 * Splits a Content-Security-Policy value into its directives. A repeated directive is ignored by
 * browsers after its first occurrence; it is reported here.
 * @param {string} value
 * @returns {{ directives: Map<string, string[]>, duplicates: string[] }}
 */
export function parseCsp(value) {
  /** @type {Map<string, string[]>} */
  const directives = new Map();
  /** @type {string[]} */
  const duplicates = [];
  for (const part of value.split(';')) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) continue;
    const name = tokens[0].toLowerCase();
    if (directives.has(name)) duplicates.push(name);
    else directives.set(name, tokens.slice(1));
  }
  return { directives, duplicates };
}

/**
 * Turns the map that scripts/gates/headers-lib.mjs's headersFor returns into a plain object.
 * @param {Map<string, { name: string, value: string }>} map
 * @returns {Record<string, string>}
 */
export function headersObject(map) {
  /** @type {Record<string, string>} */
  const out = {};
  for (const [key, { value }] of map) out[key] = value;
  return out;
}

/**
 * @param {string[] | undefined} sources
 * @param {string[]} expected
 */
const exactly = (sources, expected) =>
  sources !== undefined &&
  sources.length === expected.length &&
  expected.every((e) => sources.includes(e));

/**
 * The problems with a Content-Security-Policy value against spec 3.7's "strict".
 * @param {string | undefined} value
 * @returns {string[]}
 */
export function cspProblems(value) {
  if (!value) return ['no Content-Security-Policy'];
  /** @type {string[]} */
  const out = [];
  // Commas separate several policies in one header: what a rule matched twice and joined gives.
  if (value.includes(',')) out.push('Content-Security-Policy holds a comma (two policies joined)');
  const { directives, duplicates } = parseCsp(value);
  for (const d of duplicates) out.push(`CSP directive ${d} given twice`);
  const show = (/** @type {string} */ name) =>
    directives.has(name) ? `"${name} ${(directives.get(name) ?? []).join(' ')}"` : 'missing';
  if (!exactly(directives.get('default-src'), ["'self'"]))
    out.push(`default-src must be 'self': ${show('default-src')}`);
  const script = directives.get('script-src');
  if (!script || !script.includes("'self'")) {
    out.push(`script-src must hold 'self': ${show('script-src')}`);
  }
  for (const s of script ?? []) {
    if (s !== "'self'" && !HASH_SOURCE.test(s))
      out.push(`script-src may hold only 'self' and hashes, not ${s}`);
  }
  for (const d of ['script-src-elem', 'script-src-attr']) {
    if (directives.has(d)) out.push(`${d} must not be set (it would replace script-src)`);
  }
  if (!exactly(directives.get('object-src'), ["'none'"]))
    out.push(`object-src must be 'none': ${show('object-src')}`);
  if (!exactly(directives.get('base-uri'), ["'self'"]))
    out.push(`base-uri must be 'self': ${show('base-uri')}`);
  if (!exactly(directives.get('frame-ancestors'), ["'none'"]))
    out.push(`frame-ancestors must be 'none': ${show('frame-ancestors')}`);
  const style = directives.get('style-src');
  if (!style || !style.includes("'self'")) {
    out.push(`style-src must be stated and hold 'self': ${show('style-src')}`);
  }
  for (const s of style ?? []) {
    if (s !== "'self'" && s !== "'unsafe-inline'" && !HASH_SOURCE.test(s))
      out.push(`style-src may hold only 'self', 'unsafe-inline' and hashes, not ${s}`);
  }
  // No directive may admit another origin.
  for (const [name, sources] of directives) {
    for (const s of sources) {
      if (s.startsWith("'")) continue;
      if (s === 'data:' || s === 'blob:') {
        if (['default-src', 'script-src', 'object-src', 'base-uri', 'style-src'].includes(name))
          out.push(`${name} must not hold ${s}`);
        continue;
      }
      out.push(`${name} admits another origin: ${s}`);
    }
  }
  return out;
}

/**
 * The security headers every response carries (pages and files alike).
 * @param {Record<string, string>} h
 * @returns {string[]}
 */
export function securityHeaderProblems(h) {
  const out = [...cspProblems(h['content-security-policy'])];
  const hsts = h['strict-transport-security'];
  const m = /^max-age=(\d+)$/i.exec((hsts ?? '').trim());
  if (!m || Number(m[1]) <= 0) {
    out.push(
      `Strict-Transport-Security must be max-age only, no includeSubDomains or preload: ${hsts ?? 'missing'}`,
    );
  }
  if ((h['x-content-type-options'] ?? '').trim().toLowerCase() !== 'nosniff')
    out.push(`X-Content-Type-Options must be nosniff: ${h['x-content-type-options'] ?? 'missing'}`);
  if (!REFERRER_POLICIES.has((h['referrer-policy'] ?? '').trim().toLowerCase()))
    out.push(`Referrer-Policy must be a strict policy: ${h['referrer-policy'] ?? 'missing'}`);
  const pp = (h['permissions-policy'] ?? '').trim();
  const features = pp ? pp.split(',').map((f) => f.trim()) : [];
  if (features.length === 0) out.push('no Permissions-Policy');
  for (const f of features) {
    if (!/^[a-z][a-z0-9-]*=\(\)$/.test(f))
      out.push(`Permissions-Policy entries must deny a feature, as name=(): ${f}`);
  }
  return out;
}

/**
 * The headers of a page (an HTML response): the security headers and a short cache.
 * @param {Record<string, string>} h
 * @returns {string[]}
 */
export function pageHeaderProblems(h) {
  const out = securityHeaderProblems(h);
  const cc = (h['cache-control'] ?? '').toLowerCase();
  const ages = [...cc.matchAll(/(?:^|[\s,])max-age=(\d+)/g)].map((x) => Number(x[1]));
  if (ages.length !== 1 || ages[0] > SHORT_CACHE_MAX || /\bimmutable\b/.test(cc)) {
    out.push(
      `Cache-Control of a page must be one short max-age (<= ${SHORT_CACHE_MAX} s), never immutable: ${h['cache-control'] ?? 'missing'}`,
    );
  }
  return out;
}

/**
 * The headers of an /_astro/ file: the security headers and the long immutable cache.
 * @param {Record<string, string>} h
 * @returns {string[]}
 */
export function assetHeaderProblems(h) {
  const out = securityHeaderProblems(h);
  if ((h['cache-control'] ?? '').trim().toLowerCase() !== ASSET_CACHE)
    out.push(
      `Cache-Control of an /_astro/ file must be "${ASSET_CACHE}": ${h['cache-control'] ?? 'missing'}`,
    );
  return out;
}
