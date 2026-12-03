# portfolio

**Personal website** · started 30 November 2026 · Astro · React · Tailwind CSS

### A portfolio that checks itself before it ships.

This website. Its specification was written on 30 November 2026 from a working prototype, and it was built with agent-kit. Version 1.0.0 was released on 1 December 2026.

## The problem

A personal site is only worth reading if what it says is true and its pages load fast. I wanted every word to come from a file I can check, and every change to pass the same tests before it reaches a visitor.

## Screenshots

![The top of this site's home page in the light theme: a small badge, the name Mathieu Servan-Schreiber, a short introduction, then an infrared-style spectrum with one labelled peak per project from VoxelGame on 3 November to kitview on 30 November, and below it four figures: 9 projects, 4,252 commits, 2,086 public spectra files parsed and 351k lines of Rust in VoxelGame.](screenshots/01-home-spectrum-light.webp)
*The home page at desktop width, light theme: the spectrum of the nine projects and the stats row*

![The home page on a 390 pixel wide screen in the dark theme: the badge, the name on two lines, the introduction, the spectrum with its nine peak labels written vertically, and the stats row as a two by two grid of figures.](screenshots/02-home-phone-dark.webp)
*The home page at phone width, dark theme: the peak labels turn to read upwards*

![VoxelGame's page in the dark theme, from the top: the back link and Project 1 of 9, its kind and start date, the headline An infinite world, tested like a product, a short summary, four tags, two buttons, See 5 screenshots and How it works, then a section called The problem with one paragraph beside its heading. Below it is the screenshot gallery: a large image of a sandy shore with one tree above a blue underwater reef, its caption Rocky coast, from the release tour, and a row of five thumbnails with the first selected.](screenshots/04-project-page-pitch-layout.webp)
*A project page in the pitch layout, here VoxelGame's: its headline, tags and buttons, The problem, and the screenshot gallery with five thumbnails*

## What it does

- **Every word from a file.** All text and numbers live in Markdown and YAML files that a schema checks when the site is built, so a missing or misspelt field stops the build.
- **Eight gates before a release.** Format and lint, types and the content schema, unit tests, the build, a link check, browser tests in light and dark, performance budgets and a privacy check must all pass.
- **Static, with small islands.** Astro builds plain pages and React runs only where something moves or responds, so every page reads with JavaScript turned off.
- **Built with agent-kit.** A conductor plans the stages, a mainline builds them with parallel builders, and an independent auditor checks finished stages.

## How it works

**Write** (content files, checked by a schema) → **Build** (static pages with Astro) → **Gate** (eight checks must pass) → **Deploy** (Cloudflare Pages, by script)

## Under the hood

portfolio is this website. Its specification was written on 30 November 2026, from my requests and a working prototype of the home page and one project page, and building started the same day.

It is built with agent-kit, as PeakScan, paperwatch, ScreensaverShoal and FolioWise were: a conductor plans the stages, a mainline builds them with parallel builders, and an independent auditor reviewed the specification before the build began.

Every word and number on the site lives in Markdown and YAML files that a schema checks when the site is built, so a missing or misspelt field stops the build instead of reaching a page.

Every change has to pass eight gates: format and lint, types and the content schema, unit tests, the build, a link check, browser tests in light and dark, performance budgets and a privacy check. Version 1.0.0 was released on 1 December 2026 and version 1.0.1 on 2 December.

## By the numbers

| | |
|---|---|
| **11 h** | first commit to v1.0.0 |
| **8** | gates every release passes |
| **100** | Lighthouse score on the home page, in all four categories |
| **79.1 KB** | JavaScript on the home page, gzipped, against a 300 KB budget |

## In this repository

- The site's full source: Astro 5 with React islands, Tailwind CSS 4 and Magic UI components. `npm ci`, then `npm run dev` to run it locally or `npm run build` for the static site in `dist/`.
- [THIRD_PARTY.md](THIRD_PARTY.md): the third-party code and fonts it uses and their licences.

## About this repository

This repository holds the site's full source.

More on the project: [https://portfolio.mat2s.com/projects/portfolio/](https://portfolio.mat2s.com/projects/portfolio/)

Built by Mat ([GitHub](https://github.com/mat-1-0)). All rights reserved unless a LICENSE file says otherwise.
