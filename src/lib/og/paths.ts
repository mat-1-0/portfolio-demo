// Where each page's Open Graph image lives. The one mapping both sides use: a page asks for
// its image's path with ogImagePath(its own path), and the endpoint (src/pages/og/[...page].png.ts)
// builds a file at each such path. No list of pages is kept here: a page's image follows its path.

/** The image's path for a page's path: "/" gives "/og/home.png", "/projects/x/" gives "/og/projects/x.png". */
export function ogImagePath(pagePath: string): string {
  if (!pagePath.startsWith('/')) {
    throw new Error(`ogImagePath: "${pagePath}" is not a path on the site`);
  }
  const trimmed = pagePath.replace(/^\/+|\/+$/g, '');
  return trimmed === '' ? '/og/home.png' : `/og/${trimmed}.png`;
}

/** The endpoint's `page` route parameter for a page's path: "/" gives "home", "/projects/x/" gives "projects/x". */
export function ogParam(pagePath: string): string {
  return ogImagePath(pagePath).slice('/og/'.length, -'.png'.length);
}
