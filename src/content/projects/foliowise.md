---
name: "FolioWise"
slug: "foliowise"
kind: "Personal finance"
start: "2026-11-24"
stack: "Python · SQLite · MCP"
tags: ["finance", "data engineering", "MCP"]
usage_points: 15.6
summary: "A private, advisory-only investment tool. It imports my broker's statements, measures returns, risk, costs and tax, and lets my Claude app advise from the same figures."
facts:
  - label: "Commits"
    value: "275"
  - label: "Release"
    value: "v1.0, 26 Nov"
  - label: "Privacy"
    value: "data never leaves my PC"
shots:
  - file: ../../assets/shots/foliowise/02-holdings.webp
    caption: "Holdings in each half, valued at the latest close (sample data)"
    alt: "The Holdings tab on sample data: one table per half listing invented holdings named Demo, with quantity, latest close, value, cost, unrealised gain and weight, then cash and a total, and a footer saying FolioWise never places orders."
  - file: ../../assets/shots/foliowise/01-overview.webp
    caption: "The window's overview of both halves, on sample data"
    alt: "The FolioWise window's Overview tab: totals in Swiss francs for a long-term half and a trading half, each half's return over the last three months and since the start, two line charts, and a table of the long-term half's allocation against its target. All holdings and figures are invented sample data."
  - file: ../../assets/shots/foliowise/03-recommendation.webp
    caption: "A recommendation with its reasoning and dated evidence (sample data)"
    alt: "One recommendation on sample data, to invest the next 800 francs of savings in a demo world equity fund: a trade table, a Why paragraph, an evidence table with source and date, a chart of the fund's daily closes marking when the buy was advised, and a side panel for the owner's decision and the outcome. The content is invented."
  - file: ../../assets/shots/foliowise/04-goals-projection.webp
    caption: "Goals and a projection that gives a range, not a forecast (sample data)"
    alt: "The Goals tab on sample data: a profile with horizon, risk tolerance, savings and target allocation; two invented goals with the share of simulated paths that reach each and the range of outcomes; and a chart of projected value up to 2041 with median and spread lines."
  - file: ../../assets/shots/foliowise/05-trading-risk-limits.webp
    caption: "The trading half's risk limits, enforced by code (sample data)"
    alt: "The Trading tab's risk limits on sample data, with invented holdings: bars for drawdown from peak, largest position and open positions against their limits, a note that a recommendation breaking a limit is refused, and a settings table for the drawdown lock, largest position, open positions, largest loss at the stop and a required stop and exit plan."
story:
  headline: "An investment advisor that can't place a trade."
  problem: "Broker statements, Swiss tax rules and fees make it hard to know how a portfolio is really doing after costs. And I wanted AI advice without giving AI the keys."
  highlights:
    - title: "Imports the paperwork"
      text: "Reads Swissquote's contract notes and position exports, and re-imports safely."
    - title: "Every number traceable"
      text: "Tax rules and fees live in dated, sourced data files. Exact decimals, one valuation path."
    - title: "Real analytics"
      text: "Returns after costs, drift and rebalancing, risk, a Monte Carlo goal projection and a tax estimate."
    - title: "Advice without access"
      text: "A local MCP server gives my Claude app read-only figures. Nothing places an order, and the code never calls a model."
  flow:
    - step: "Import"
      note: "broker documents"
    - step: "Value"
      note: "exact, in CHF"
    - step: "Analyse"
      note: "returns, risk, tax"
    - step: "Advise"
      note: "read-only, via MCP"
  numbers:
    - value: "2 days"
      label: "first commit to v1.0"
    - value: "275"
      label: "commits"
    - value: "201"
      label: "names in the trading universe"
    - value: "0"
      label: "orders it can place"
order: 7
---
FolioWise reads Swissquote's contract notes and position exports, keeps exact decimal accounts in SQLite, and values the portfolio against my goals. Swiss tax rules and the broker's fee schedule live in dated, sourced data files, so every number can be traced.

On top sit time- and money-weighted returns after costs, drift and rebalancing, risk figures, a Monte Carlo goal projection and a tax estimate. A local MCP server gives my Claude app read access to the figures. Nothing in it places or prepares an order, and no code in it calls a model. It reached v1.0 in two days.
