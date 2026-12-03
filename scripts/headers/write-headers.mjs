// @ts-check
// Writes the build's _headers file for Cloudflare Pages.
//
// `npm run build` runs it right after `astro build`, on the in-tree dist/:
//
//   astro build && node scripts/headers/write-headers.mjs
//
// It reads every built page, takes the SHA-256 hash of each inline script the browser would run
// (whatever Astro emitted: island runtime, client directives, inlined or is:inline scripts), puts
// the sorted hashes into the template's script-src (scripts/headers/headers.template), and checks
// the result against spec 3.7 (scripts/headers/policy.mjs) and Cloudflare's limits before writing.
// It stops the build, listing every problem, when a page holds an inline event handler or a
// javascript: URL (a hash cannot admit those), when the template is malformed, when a CSP line
// grows past Cloudflare's 2,000 characters, or when dist/_headers already exists (the template is
// the one source; nothing goes into public/_headers).
//
//   node scripts/headers/write-headers.mjs [dist folder]     default: <repo>/dist
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { headersFor, parseHeadersFile } from '../gates/headers-lib.mjs';
import { parseHtml } from '../gates/html-lib.mjs';
import { listFiles } from '../gates/manifest-lib.mjs';
import { assetHeaderProblems, headersObject, pageHeaderProblems } from './policy.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
export const TEMPLATE_PATH = path.join(HERE, 'headers.template');
export const PLACEHOLDER = '__SCRIPT_HASHES__';
/** Cloudflare Pages: at most 2,000 characters on a line of _headers. */
export const MAX_LINE = 2000;

/**
 * The CSP source for a script's text: 'sha256-<base64>'. The browser hashes the element's text
 * as UTF-8, after the HTML parser turned CRLF and CR into LF.
 * @param {string} text
 */
export function scriptHash(text) {
  const normalized = text.replace(/\r\n?/g, '\n');
  return `'sha256-${createHash('sha256').update(normalized, 'utf8').digest('base64')}'`;
}

/**
 * The texts of a page's inline scripts that the CSP governs: every <script> without src, except
 * JSON data blocks (application/ld+json, application/json, ...), which never run. Classic and
 * module scripts, import maps and speculation rules all need a hash.
 * @param {string} html
 * @returns {string[]}
 */
export function inlineScripts(html) {
  return parseHtml(html)
    .scripts.filter(({ attrs }) => !attrs.has('src'))
    .filter(({ attrs }) => {
      const type = (attrs.get('type') ?? '').split(';')[0].trim().toLowerCase();
      return !type.endsWith('json');
    })
    .map(({ content }) => content);
}

/**
 * Inline code no hash can admit: event handler attributes (onclick=...) and javascript: URLs.
 * @param {string} html
 * @returns {string[]}
 */
export function inlineCodeProblems(html) {
  /** @type {string[]} */
  const out = [];
  for (const tag of parseHtml(html).tags) {
    for (const [name, value] of tag.attrs) {
      if (/^on[a-z]+$/.test(name)) out.push(`<${tag.name} ${name}=...>: an inline event handler`);
      if (
        ['href', 'src', 'action', 'formaction', 'xlink:href'].includes(name) &&
        /^\s*javascript:/i.test(value)
      )
        out.push(`<${tag.name} ${name}="javascript:...">: a javascript: URL`);
    }
  }
  return out;
}

/**
 * The _headers text for a set of script hashes: the template's comment lines left out, the
 * placeholder replaced by the hashes (sorted, unique), blank lines collapsed.
 * @param {string} template
 * @param {string[]} hashes CSP hash sources, such as 'sha256-...'
 */
export function renderHeaders(template, hashes) {
  const text = template
    .split(/\r?\n/)
    .filter((l) => !l.trimStart().startsWith('#'))
    .map((l) => l.replace(/\s+$/, ''))
    .join('\n')
    .replace(/^\n+/, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\n*$/, '\n');
  const count = text.split(` ${PLACEHOLDER}`).length - 1;
  if (count !== 1)
    throw new Error(`the template's rules must hold " ${PLACEHOLDER}" once, not ${count} times`);
  const sorted = [...new Set(hashes)].sort();
  return text.replace(` ${PLACEHOLDER}`, () => sorted.map((h) => ` ${h}`).join(''));
}

/**
 * The problems with a generated _headers text: the reader's errors, Cloudflare's line limit, a
 * placeholder left over, and spec 3.7's rules for a page and for an /_astro/ file.
 * @param {string} text
 * @returns {string[]}
 */
export function headersFileProblems(text) {
  const { rules, errors } = parseHeadersFile(text);
  const out = [...errors];
  text.split('\n').forEach((line, i) => {
    if (line.length > MAX_LINE)
      out.push(`line ${i + 1}: ${line.length} characters; Cloudflare Pages allows ${MAX_LINE}`);
  });
  if (text.includes(PLACEHOLDER)) out.push(`${PLACEHOLDER} left in the file`);
  for (const page of ['/', '/projects/example/', '/404.html']) {
    for (const p of pageHeaderProblems(headersObject(headersFor(rules, page))))
      out.push(`${page}: ${p}`);
  }
  for (const p of assetHeaderProblems(headersObject(headersFor(rules, '/_astro/example.css'))))
    out.push(`/_astro/example.css: ${p}`);
  return out;
}

/**
 * Generates and writes <dist>/_headers. Throws, listing every problem, without writing.
 * @param {string} dist
 * @param {string} [templatePath]
 * @returns {{ file: string, text: string, hashes: string[], pages: number, pagesWithScripts: number,
 *   longestLine: number }}
 */
export function writeHeaders(dist, templatePath = TEMPLATE_PATH) {
  const file = path.join(dist, '_headers');
  /** @type {string[]} */
  const problems = [];
  if (!existsSync(dist)) throw new Error(`${dist} does not exist; run astro build first`);
  if (existsSync(file)) {
    problems.push(
      `${file} already exists (from public/_headers?); scripts/headers/headers.template is the one source`,
    );
  }
  const pages = listFiles(dist).filter((f) => f.endsWith('.html'));
  /** @type {Set<string>} */
  const hashes = new Set();
  let pagesWithScripts = 0;
  for (const rel of pages) {
    const html = readFileSync(path.join(dist, rel), 'utf8');
    for (const p of inlineCodeProblems(html)) problems.push(`${rel}: ${p}; the CSP blocks it`);
    const scripts = inlineScripts(html);
    if (scripts.length) pagesWithScripts++;
    for (const s of scripts) hashes.add(scriptHash(s));
  }
  let text = '';
  try {
    text = renderHeaders(readFileSync(templatePath, 'utf8'), [...hashes]);
    problems.push(...headersFileProblems(text));
  } catch (e) {
    problems.push(`${templatePath}: ${e instanceof Error ? e.message : String(e)}`);
  }
  if (problems.length) throw new Error(problems.join('\n'));
  writeFileSync(file, text, { encoding: 'utf8' });
  return {
    file,
    text,
    hashes: [...hashes].sort(),
    pages: pages.length,
    pagesWithScripts,
    longestLine: Math.max(...text.split('\n').map((l) => l.length)),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = path.resolve(process.argv[2] ?? path.join(HERE, '..', '..', 'dist'));
  try {
    const r = writeHeaders(dist);
    console.log(
      `write-headers: ${r.file}: ${r.hashes.length} inline-script hashes from ${r.pagesWithScripts} of ${r.pages} pages; longest line ${r.longestLine} characters`,
    );
  } catch (e) {
    for (const line of String(e instanceof Error ? e.message : e).split('\n'))
      console.error(`write-headers: FAIL ${line}`);
    process.exit(1);
  }
}
