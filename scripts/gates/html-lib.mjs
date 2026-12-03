// @ts-check
// A small HTML tokenizer for the gates that read the built pages (5: links, 8: privacy), so they
// need no HTML-parser dependency. Astro writes well-formed HTML; this reads tags, attributes,
// text, and the contents of <script> and <style>. It is not a full HTML5 parser, and the unit
// tests in tests/gates/html.test.ts pin what it handles.

/** @typedef {{ name: string, attrs: Map<string, string>, index: number }} Tag */
/**
 * @typedef {object} ParsedHtml
 * @property {Tag[]} tags start tags in document order, names lowercased
 * @property {string} text the text a reader sees: text nodes (and <title>), entity-decoded,
 *   block boundaries as newlines, inline elements joined without a break
 * @property {string[]} styles contents of <style> elements
 * @property {{ attrs: Map<string, string>, content: string }[]} scripts <script> elements
 * @property {string[]} comments the text of HTML comments
 */

const RAW_TEXT = new Set(['script', 'style']);
// Elements that do not break a line of text: their boundaries join text without a newline.
const INLINE = new Set(
  'a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong sub sup time u var wbr'.split(
    ' ',
  ),
);

const NAMED = /** @type {Record<string, string>} */ ({
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  middot: '·',
  hellip: '…',
  copy: '©',
  reg: '®',
  trade: '™',
  laquo: '«',
  raquo: '»',
  lsquo: '‘',
  rsquo: '’',
  ldquo: '“',
  rdquo: '”',
  times: '×',
  minus: '−',
  deg: '°',
  euro: '€',
  pound: '£',
  shy: '­',
  prop: '∝',
  sup1: '¹',
  rarr: '→',
  larr: '←',
});

/**
 * Decodes HTML character references: numeric ones and the common named ones above. Unknown
 * names stay as written.
 * @param {string} s
 */
export function decodeEntities(s) {
  if (!s.includes('&')) return s;
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (m, ref) => {
    if (ref[0] === '#') {
      const code =
        ref[1] === 'x' || ref[1] === 'X' ? parseInt(ref.slice(2), 16) : parseInt(ref.slice(1), 10);
      return Number.isFinite(code) && code <= 0x10ffff ? String.fromCodePoint(code) : m;
    }
    return NAMED[ref.toLowerCase()] ?? m;
  });
}

/**
 * @param {string} html
 * @returns {ParsedHtml}
 */
export function parseHtml(html) {
  /** @type {Tag[]} */
  const tags = [];
  /** @type {string[]} */
  const styles = [];
  /** @type {{ attrs: Map<string, string>, content: string }[]} */
  const scripts = [];
  /** @type {string[]} */
  const comments = [];
  let text = '';
  let i = 0;
  const n = html.length;
  const boundary = (/** @type {string} */ name) => {
    if (!INLINE.has(name) && !text.endsWith('\n')) text += '\n';
  };
  while (i < n) {
    const lt = html.indexOf('<', i);
    if (lt === -1) {
      text += decodeEntities(html.slice(i));
      break;
    }
    if (lt > i) text += decodeEntities(html.slice(i, lt));
    i = lt;
    if (html.startsWith('<!--', i)) {
      const end = html.indexOf('-->', i + 4);
      comments.push(html.slice(i + 4, end === -1 ? n : end));
      i = end === -1 ? n : end + 3;
      continue;
    }
    if (html[i + 1] === '!' || html[i + 1] === '?') {
      const end = html.indexOf('>', i);
      i = end === -1 ? n : end + 1;
      continue;
    }
    const isEnd = html[i + 1] === '/';
    const nameMatch = /^[a-zA-Z][a-zA-Z0-9:-]*/.exec(html.slice(i + (isEnd ? 2 : 1), i + 64));
    if (!nameMatch) {
      // A lone "<" in text.
      text += '<';
      i++;
      continue;
    }
    const name = nameMatch[0].toLowerCase();
    let j = i + (isEnd ? 2 : 1) + nameMatch[0].length;
    /** @type {Map<string, string>} */
    const attrs = new Map();
    // Attributes, up to the closing ">" outside quotes.
    while (j < n) {
      while (j < n && /[\s/]/.test(html[j])) j++;
      if (j >= n || html[j] === '>') break;
      const an = /^[^\s"'<>/=]+/.exec(html.slice(j, j + 256));
      if (!an) {
        j++;
        continue;
      }
      j += an[0].length;
      while (j < n && /\s/.test(html[j])) j++;
      let value = '';
      if (html[j] === '=') {
        j++;
        while (j < n && /\s/.test(html[j])) j++;
        const q = html[j];
        if (q === '"' || q === "'") {
          const close = html.indexOf(q, j + 1);
          const end = close === -1 ? n : close;
          value = html.slice(j + 1, end);
          j = end + 1;
        } else {
          const uv = /^[^\s>]*/.exec(html.slice(j, j + 4096))?.[0] ?? '';
          value = uv;
          j += uv.length;
        }
      }
      const key = an[0].toLowerCase();
      if (!attrs.has(key)) attrs.set(key, decodeEntities(value));
    }
    i = j + 1;
    boundary(name);
    if (isEnd) continue;
    tags.push({ name, attrs, index: lt });
    if (RAW_TEXT.has(name)) {
      const closer = new RegExp(`</${name}`, 'gi');
      closer.lastIndex = i;
      const close = closer.exec(html)?.index ?? -1;
      const end = close === -1 ? n : close;
      const content = html.slice(i, end);
      if (name === 'style') styles.push(content);
      else scripts.push({ attrs, content });
      const gt = close === -1 ? n : html.indexOf('>', close);
      i = gt === -1 ? n : gt + 1;
      boundary(name);
    }
  }
  return { tags, text, styles, scripts, comments };
}

/**
 * The ids a fragment can point at: every id attribute and every <a name>.
 * @param {ParsedHtml} parsed
 */
export function fragmentTargets(parsed) {
  const ids = new Set();
  for (const t of parsed.tags) {
    const id = t.attrs.get('id');
    if (id) ids.add(id);
    if (t.name === 'a' && t.attrs.get('name')) ids.add(t.attrs.get('name'));
  }
  return ids;
}
