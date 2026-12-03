// Shared by the Magic UI islands: whether they may move, and a pause while off
// screen. An island renders its final state on the server and in a browser without JavaScript;
// only this check, run after hydration, lets it start moving.

/** True only for a visitor who has not asked for reduced motion. */
export function motionAllowed(): boolean {
  return window.matchMedia('(prefers-reduced-motion: no-preference)').matches;
}

/** Calls `visible(true)` while `el` is on screen and `visible(false)` while it is not. */
export function whileVisible(el: Element, visible: (on: boolean) => void): () => void {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) visible(entry.isIntersecting);
  });
  observer.observe(el);
  return () => observer.disconnect();
}
