// @ts-check
// Reads Cloudflare Pages' `_headers` file format, so the gates' local server (scripts/serve-dist.mjs)
// sends the headers the production site will send.
//
// Format (Cloudflare Pages documentation, "Headers"): a line starting in column 1 is a URL
// pattern; the indented lines under it are `Name: value` headers to add, or `! Name` to remove a
// header that an earlier matching rule added. `#` starts a comment line. A pattern may hold one
// splat `*` (any characters, value available as `:splat`) and placeholders `:name` (one path
// segment). When several rules match, their headers are combined; the same header from two rules
// is joined with ", ". Patterns with a scheme and host (https://host/path) apply only on that
// host; the local server never matches them, and says so.

/**
 * @typedef {{ pattern: string, host: string | null, regex: RegExp | null,
 *   set: [string, string][], detach: string[], line: number }} HeaderRule
 */

/**
 * @param {string} pattern
 * @returns {RegExp}
 */
function patternToRegex(pattern) {
  let re = '^';
  let splat = false;
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i];
    if (c === '*') {
      re += splat ? '.*' : '(?<splat>.*)';
      splat = true;
    } else if (c === ':' && /[A-Za-z]/.test(pattern[i + 1] ?? '')) {
      const name = /^[A-Za-z]\w*/.exec(pattern.slice(i + 1))?.[0] ?? '';
      re += `(?<${name}>[^/]+)`;
      i += name.length;
    } else {
      re += c.replace(/[.+?^${}()|[\]\\]/g, '\\$&');
    }
  }
  return new RegExp(re + '$');
}

/**
 * @param {string} text the contents of a _headers file
 * @returns {{ rules: HeaderRule[], errors: string[] }}
 */
export function parseHeadersFile(text) {
  /** @type {HeaderRule[]} */
  const rules = [];
  /** @type {string[]} */
  const errors = [];
  /** @type {HeaderRule | null} */
  let current = null;
  text.split(/\r?\n/).forEach((raw, index) => {
    const line = index + 1;
    if (raw.trim() === '' || raw.trim().startsWith('#')) return;
    if (!/^\s/.test(raw)) {
      const pattern = raw.trim();
      const hostMatch = /^https?:\/\/([^/]+)(\/.*)?$/.exec(pattern);
      current = {
        pattern,
        host: hostMatch ? hostMatch[1] : null,
        regex: hostMatch ? patternToRegex(hostMatch[2] ?? '/') : patternToRegex(pattern),
        set: [],
        detach: [],
        line,
      };
      if (!hostMatch && !pattern.startsWith('/'))
        errors.push(`line ${line}: pattern "${pattern}" must start with / or a URL`);
      rules.push(current);
      return;
    }
    const body = raw.trim();
    if (!current) {
      errors.push(`line ${line}: header before any URL pattern`);
      return;
    }
    if (body.startsWith('!')) {
      current.detach.push(body.slice(1).trim().toLowerCase());
      return;
    }
    const colon = body.indexOf(':');
    if (colon <= 0) {
      errors.push(`line ${line}: expected "Name: value"`);
      return;
    }
    current.set.push([body.slice(0, colon).trim(), body.slice(colon + 1).trim()]);
  });
  if (rules.length > 100) errors.push(`${rules.length} rules; Cloudflare Pages allows 100`);
  return { rules, errors };
}

/**
 * The headers the rules give a request path (the local server has no host-specific rules).
 * @param {HeaderRule[]} rules
 * @param {string} pathname
 * @returns {Map<string, { name: string, value: string }>} keyed by lowercased name
 */
export function headersFor(rules, pathname) {
  /** @type {Map<string, { name: string, value: string }>} */
  const out = new Map();
  for (const rule of rules) {
    if (rule.host !== null || !rule.regex) continue;
    const m = rule.regex.exec(pathname);
    if (!m) continue;
    for (const name of rule.detach) out.delete(name);
    for (const [name, rawValue] of rule.set) {
      const value = rawValue.replace(/:([A-Za-z]\w*)/g, (s, key) => m.groups?.[key] ?? s);
      const key = name.toLowerCase();
      const prev = out.get(key);
      out.set(key, prev ? { name: prev.name, value: `${prev.value}, ${value}` } : { name, value });
    }
  }
  return out;
}
