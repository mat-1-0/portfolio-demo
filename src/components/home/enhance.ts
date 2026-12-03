// The home page's one script, loaded by src/pages/index.astro. Everything on home works and
// reads without it; it adds two things.
//
// 1. Peak and card light each other: pointing at
//    or focusing a peak of the spectrum sets data-lit on the card with the same data-project, and a
//    card does the same for its peak.
//
// 2. MagicCard's spotlight: the project cards' soft light follows the pointer.
//
// Same origin only: no request, no storage, no cookie.

function setUpHighlight(doc: Document): void {
  const hero = doc.querySelector('[data-hero]');
  if (!hero) return;
  const peaks = [...hero.querySelectorAll('[data-project]')];
  const cards = [...doc.querySelectorAll('[data-card][data-project]')];

  const pair = (sources: Element[], targets: Element[]) => {
    for (const source of sources) {
      const slug = source.getAttribute('data-project');
      const matching = targets.filter((t) => t.getAttribute('data-project') === slug);
      const lit = (on: boolean) => () => {
        for (const t of matching) t.toggleAttribute('data-lit', on);
      };
      source.addEventListener('pointerenter', lit(true));
      source.addEventListener('pointerleave', lit(false));
      source.addEventListener('focusin', lit(true));
      source.addEventListener('focusout', lit(false));
    }
  };
  pair(peaks, cards);
  pair(cards, peaks);
}

/**
 * MagicCard's spotlight: a project card's soft light follows the pointer. Only the pointer's
 * position is written here, as two custom properties on the card; the light itself, its size,
 * opacity and fade are the card's CSS, from the motion module.
 */
function setUpSpotlight(doc: Document): void {
  for (const card of doc.querySelectorAll<HTMLElement>('[data-card]')) {
    card.addEventListener('pointermove', (event) => {
      const box = card.getBoundingClientRect();
      card.style.setProperty('--spotlight-x', `${event.clientX - box.left}px`);
      card.style.setProperty('--spotlight-y', `${event.clientY - box.top}px`);
    });
  }
}

/** Wires up home's peak-and-card highlight and the cards' spotlight. */
export function enhanceHome(doc: Document = document): void {
  setUpHighlight(doc);
  setUpSpotlight(doc);
}
