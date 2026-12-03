---
name: "paperwatch"
slug: "paperwatch"
kind: "Client work"
start: "2026-11-15"
stack: "Python · GitHub Actions"
tags: ["PubMed API", "data pipelines", "CI"]
usage_points: 21.6
usage_uncovered:
  points: 0.27
  weeks: ["2026-11-09"]
  source: "estimate from session transcripts"
summary: "An unattended weekly bot for a nutrition-science public figure's team. It tracks the papers behind a science page and publishes a weekly report of new related research."
facts:
  - label: "Runs"
    value: "weekly, unattended"
  - label: "Commits"
    value: "302"
shots:
  - file: ../../assets/shots/paperwatch/01-most-recent.webp
    caption: "The weekly report's start page: new papers, newest first (sample data)"
    alt: "A web page headed NEW PAPERS on a dark blue banner, updated 16 November 2026 with 8 papers listed and 3 new, showing paper cards under a November 2026 heading; each card has a pink NEW mark, its PubMed entry date, a topic tag and the earlier papers it is linked to. The papers are invented sample data."
  - file: ../../assets/shots/paperwatch/02-abstract-open.webp
    caption: "A paper unfolded to its full abstract, with the papers it is linked to (sample data)"
    alt: "One paper card opened to show a structured abstract with Background, Methods, Results and Conclusions, then its PubMed entry date, its topic, and a line naming the earlier papers it cites or resembles. The study is invented."
  - file: ../../assets/shots/paperwatch/03-by-topic-filter.webp
    caption: "The By topic page and its topic filter (sample data)"
    alt: "The By topic page with its Filter topics panel open: a search box, five topic checkboxes with two ticked, a Show all button and the line 2 of 5 shown, above the first topic heading."
  - file: ../../assets/shots/paperwatch/04-status-tuning-table.webp
    caption: "The status page: a tuning table, a warning and unmatched references (sample data)"
    alt: "The status page: a table showing, week by week, how many papers each alternative setting of rules A, B and C would have selected, then an orange warning box and a list of references that could not be matched to PubMed. All figures are invented."
story:
  headline: "A research feed that runs itself."
  problem: "A science communicator's page cites hundreds of papers. Keeping up with new research around each of them by hand isn't possible."
  highlights:
    - title: "Reads the citations"
      text: "Parses a science page and pulls out every paper it cites."
    - title: "Matches each to PubMed"
      text: "Finds each citation's PubMed record, with rules for the ones that don't match cleanly."
    - title: "Finds what's new"
      text: "Each week, looks for new papers that cite the client's sources or closely resemble them."
    - title: "Publishes, unattended"
      text: "GitHub Actions rebuilds a weekly report with no one in the loop."
  flow:
    - step: "Read"
      note: "the science page"
    - step: "Match"
      note: "to PubMed"
    - step: "Search"
      note: "citing and similar"
    - step: "Publish"
      note: "a weekly report"
  numbers:
    - value: "Weekly"
      label: "runs unattended"
    - value: "21"
      label: "planned stages, each audited"
    - value: "302"
      label: "commits"
    - value: "1"
      label: "real client"
order: 4
---
paperwatch reads the citations on a science page, matches each one to its PubMed record, and every week looks for new papers that cite them or closely resemble them.

The results go onto a weekly report, rebuilt by GitHub Actions with no one in the loop. It was planned in 21 stages, and each stage closed with its own tests and an audit.

paperwatch began as a client project, built for Glucose Goddess and her team, who now use it.
