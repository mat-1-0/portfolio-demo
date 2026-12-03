---
name: "portfolio"
slug: "portfolio"
kind: "Personal website"
start: "2026-11-30"
stack: "Astro · React · Tailwind CSS"
tags: ["static site", "content collections", "TypeScript"]
usage_points: 9.35
summary: "This website. Its specification was written on 30 November 2026 from a working prototype, and it was built with agent-kit. Version 1.0.0 was released on 1 December 2026."
facts:
  - label: "Status"
    value: "released: v1.0.0 on 1 December 2026, v1.0.1 on 2 December"
  - label: "Process"
    value: "agent-kit: conductor, mainline, auditor"
shots:
  - file: ../../assets/shots/portfolio/01-home-spectrum-light.webp
    caption: "The home page at desktop width, light theme: the spectrum of the nine projects and the stats row"
    alt: "The top of this site's home page in the light theme: a small badge, the name Mathieu Servan-Schreiber, a short introduction, then an infrared-style spectrum with one labelled peak per project from VoxelGame on 3 November to kitview on 30 November, and below it four figures: 9 projects, 4,252 commits, 2,086 public spectra files parsed and 351k lines of Rust in VoxelGame."
  - file: ../../assets/shots/portfolio/02-home-phone-dark.webp
    caption: "The home page at phone width, dark theme: the peak labels turn to read upwards"
    alt: "The home page on a 390 pixel wide screen in the dark theme: the badge, the name on two lines, the introduction, the spectrum with its nine peak labels written vertically, and the stats row as a two by two grid of figures."
  - file: ../../assets/shots/portfolio/04-project-page-pitch-layout.webp
    caption: "A project page in the pitch layout, here VoxelGame's: its headline, tags and buttons, The problem, and the screenshot gallery with five thumbnails"
    alt: "VoxelGame's page in the dark theme, from the top: the back link and Project 1 of 9, its kind and start date, the headline An infinite world, tested like a product, a short summary, four tags, two buttons, See 5 screenshots and How it works, then a section called The problem with one paragraph beside its heading. Below it is the screenshot gallery: a large image of a sandy shore with one tree above a blue underwater reef, its caption Rocky coast, from the release tour, and a row of five thumbnails with the first selected."
story:
  headline: "A portfolio that checks itself before it ships."
  problem: "A personal site is only worth reading if what it says is true and its pages load fast. I wanted every word to come from a file I can check, and every change to pass the same tests before it reaches a visitor."
  highlights:
    - title: "Every word from a file"
      text: "All text and numbers live in Markdown and YAML files that a schema checks when the site is built, so a missing or misspelt field stops the build."
    - title: "Eight gates before a release"
      text: "Format and lint, types and the content schema, unit tests, the build, a link check, browser tests in light and dark, performance budgets and a privacy check must all pass."
    - title: "Static, with small islands"
      text: "Astro builds plain pages and React runs only where something moves or responds, so every page reads with JavaScript turned off."
    - title: "Built with agent-kit"
      text: "A conductor plans the stages, a mainline builds them with parallel builders, and an independent auditor checks finished stages."
  flow:
    - step: "Write"
      note: "content files, checked by a schema"
    - step: "Build"
      note: "static pages with Astro"
    - step: "Gate"
      note: "eight checks must pass"
    - step: "Deploy"
      note: "Cloudflare Pages, by script"
  numbers:
    - value: "11 h"
      label: "first commit to v1.0.0"
    - value: "8"
      label: "gates every release passes"
    - value: "100"
      label: "Lighthouse score on the home page, in all four categories"
    - value: "79.1 KB"
      label: "JavaScript on the home page, gzipped, against a 300 KB budget"
order: 8
---
portfolio is this website. Its specification was written on 30 November 2026, from my requests and a working prototype of the home page and one project page, and building started the same day.

It is built with agent-kit, as PeakScan, paperwatch, ScreensaverShoal and FolioWise were: a conductor plans the stages, a mainline builds them with parallel builders, and an independent auditor reviewed the specification before the build began.

Every word and number on the site lives in Markdown and YAML files that a schema checks when the site is built, so a missing or misspelt field stops the build instead of reaching a page.

Every change has to pass eight gates: format and lint, types and the content schema, unit tests, the build, a link check, browser tests in light and dark, performance budgets and a privacy check. Version 1.0.0 was released on 1 December 2026 and version 1.0.1 on 2 December.
