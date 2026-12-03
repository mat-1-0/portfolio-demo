// Reads custom property declarations (`--name: value;`) out of the tokens file and the motion
// module, with the blocks they sit in, so TypeScript can use the same values as the CSS
// (./tokens.ts, ./motion.ts). Holds no values itself.

/** One custom property declaration, and the at-rules and selectors around it, outermost first. */
export interface Declaration {
  name: string;
  value: string;
  context: string[];
}

/**
 * Every `--name: value` declaration in a stylesheet, in order, Tailwind's namespace resets
 * (`--color-*: initial`) included. Comments are skipped.
 */
export function readDeclarations(css: string): Declaration[] {
  const text = css.replace(/\/\*[\s\S]*?\*\//g, ' ');
  const out: Declaration[] = [];
  const stack: string[] = [];
  let buffer = '';
  const flush = () => {
    const m = /^\s*(--[\w-]*\*?)\s*:\s*([\s\S]*?)\s*$/.exec(buffer);
    if (m) out.push({ name: m[1], value: m[2].replace(/\s+/g, ' '), context: [...stack] });
    buffer = '';
  };
  for (const ch of text) {
    if (ch === '{') {
      stack.push(buffer.trim().replace(/\s+/g, ' '));
      buffer = '';
    } else if (ch === '}') {
      flush();
      stack.pop();
    } else if (ch === ';') {
      flush();
    } else {
      buffer += ch;
    }
  }
  return out;
}

/** The values a stylesheet gives inside `@theme` (Tailwind's theme), skipping `initial` resets. */
export function themeValues(css: string): Map<string, string> {
  const values = new Map<string, string>();
  for (const d of readDeclarations(css)) {
    if (d.context[0]?.startsWith('@theme') && d.value !== 'initial') values.set(d.name, d.value);
  }
  return values;
}

/** The values a stylesheet overrides for the dark scheme (`prefers-color-scheme: dark`). */
export function darkValues(css: string): Map<string, string> {
  const values = new Map<string, string>();
  for (const d of readDeclarations(css)) {
    if (d.context.some((c) => /prefers-color-scheme:\s*dark/.test(c))) values.set(d.name, d.value);
  }
  return values;
}
