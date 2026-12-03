---
name: "Daily Brief"
slug: "daily-brief"
kind: "Automation"
start: "2026-11-24"
stack: "Python · scheduled agents"
tags: ["ranking", "scheduling", "email"]
usage_points: 14
summary: "Reads a dozen newsletters and feeds every morning, compares what they agree on, and emails me an AI, tech, markets and science brief at 6:45, with a companion site."
facts:
  - label: "Sends"
    value: "every day at 6:45"
  - label: "Sources"
    value: "~12 newsletters and feeds"
shots:
  - file: ../../assets/shots/daily-brief/01-today-page.webp
    caption: "The companion site's Today page, Sunday 29 November (main column)"
    alt: "The main column of the Daily Brief website's Today page: an issue number and date, a headline about the Claude trust debate and Google moving agents onto MCP, a row of topic tags, a short summary and the start of the first story."
story:
  headline: "A dozen newsletters, read for me by 6:45."
  problem: "Following AI, tech, markets and science means a dozen newsletters a day, and most of them carry the same stories."
  highlights:
    - title: "Ranks by agreement"
      text: "Stories that several sources carry rise to the top. Duplicates merge into one item with every link."
    - title: "Says why it matters"
      text: "Each story gets a short note on why it matters, so I can read the issue in a few minutes."
    - title: "A site that remembers"
      text: "An archive, story threads that follow a topic across days, watchboards, a markets table and a weekly review."
    - title: "A sister digest"
      text: "Every Monday a second run scores new internships against my profile."
  flow:
    - step: "Collect"
      note: "~12 sources"
    - step: "Merge"
      note: "duplicates"
    - step: "Rank"
      note: "by agreement"
    - step: "Send"
      note: "email at 6:45"
  numbers:
    - value: "6:45"
      label: "every morning"
    - value: "~12"
      label: "newsletters and feeds"
    - value: "116"
      label: "stories read on 29 Nov"
    - value: "7"
      label: "issues by 29 Nov"
order: 6
---
Each morning a scheduled agent collects a hundred or so stories from about twelve sources, merges duplicates, ranks what several sources agree on, and writes a short issue with why each story matters. It also covers new tools for my agent setup and the stocks I follow.

A companion site keeps the archive, story threads that follow a topic across days, watchboards, a markets table and a weekly review. A sister digest scores new internships against my profile every Monday.
