# Third-party code in the site

What is bundled into the built site (`<target>\dist`), with its licence. Development tools
(the gates, the build) are not shipped and are not listed here. Update this file in the stage that
adds or removes anything the build ships.

| Package | Version | Licence | Where it ends up |
|---|---|---|---|
| tailwindcss | 4.3.5 | MIT | the generated stylesheet (`_astro/*.css`, which names it in its header comment) |
| react | 18.3.1 | MIT | the React island runtime (`_astro/client.*.js`, emitted by @astrojs/react; no page loads it yet) |
| react-dom | 18.3.1 | MIT | as react |
| scheduler | 0.23.2 | MIT | as react (a react-dom dependency) |
| @astrojs/react | 4.4.2 | MIT | the island renderer, with react |
| astro | 5.18.2 | MIT | the island loader, once a page has an island |
| @fontsource/bricolage-grotesque | 5.3.0 | SIL OFL 1.1 (package licence field) | `_astro/*.woff2` and `@font-face` rules: Bricolage Grotesque 500, 700, Latin |
| @fontsource/ibm-plex-sans | 5.3.0 | SIL OFL 1.1 (package licence field) | as above: IBM Plex Sans 400, 500, 600, Latin |
| @fontsource/ibm-plex-mono | 5.3.0 | SIL OFL 1.1 (package licence field) | as above: IBM Plex Mono 400, 500, Latin |

| motion | 12.43.0 | MIT | `_astro/*.js`: the animation functions the islands in `src/components/magicui/` call |
| framer-motion | see `package-lock.json` | MIT | as motion (a motion dependency) |
| motion-dom | see `package-lock.json` | MIT | as motion (a dependency) |
| motion-utils | see `package-lock.json` | MIT | as motion (a dependency) |
| Magic UI components | copied from the `magicuidesign/magicui` repository on GitHub | MIT | `src/components/magicui/`: BlurFade, NumberTicker, BorderBeam, AnimatedBeam, DotPattern, adapted by S6 (the shine of AnimatedShinyText and the spotlight of MagicCard are written in the site's own CSS after their effect); not a package |

## Licence texts

The MIT licence of each package above is in its folder under `node_modules/` (`LICENSE`). Magic UI's
licence text, which spec 3.1 asks for here, is below.

### Magic UI

The components in `src/components/magicui/` are adapted from the `magicuidesign/magicui`
repository (MIT). Each file's header says what was changed (the HTML holds the final state, and
the motion starts after hydration).

```
MIT License

Copyright (c) Magic UI

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

motion is MIT too (Copyright (c) 2024 Motion B.V.); its licence is in
`node_modules/motion/LICENSE.md`.

### Fonts

Bricolage Grotesque (Copyright 2022 The Bricolage Grotesque Project Authors), IBM Plex Sans and
IBM Plex Mono (Copyright 2017 IBM Corp.) are licensed under the SIL Open Font License, Version 1.1,
which allows bundling and self-hosting with a website. The full licence text, with each font's
copyright line, is in `node_modules/@fontsource/<font>/LICENSE`, and at
https://openfontlicense.org. The fonts are not modified and not sold on their own.
