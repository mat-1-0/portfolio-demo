// The track record's closing sentence (pitch.yaml, proof.note): a template whose {slug}
// placeholders each stand for a link to that project's page, named as the project is. No words live
// here; the function only splits text that comes from src/content/pitch.yaml.

export type NotePart = { text: string } | { slug: string };

/** The template's text and project links in reading order: "A {x} B" gives A, link x, B. */
export function noteParts(template: string): NotePart[] {
  const parts: NotePart[] = [];
  let last = 0;
  for (const match of template.matchAll(/\{([^{}]*)\}/g)) {
    const at = match.index ?? 0;
    if (at > last) parts.push({ text: template.slice(last, at) });
    parts.push({ slug: match[1] ?? '' });
    last = at + match[0].length;
  }
  if (last < template.length) parts.push({ text: template.slice(last) });
  return parts;
}
