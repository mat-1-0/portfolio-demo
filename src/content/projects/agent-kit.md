---
name: "agent-kit"
slug: "agent-kit"
kind: "Process"
start: "2026-11-08"
stack: "Claude Code"
tags: ["AI agents", "LLM tooling", "QA design"]
usage_points: 4
summary: "My reusable multi-agent process: a conductor that plans, a mainline that builds with parallel subagents, and an independent auditor. PeakScan, paperwatch, ScreensaverShoal and FolioWise all started from it."
facts:
  - label: "Used by"
    value: "PeakScan, paperwatch, ScreensaverShoal, FolioWise"
  - label: "Roles"
    value: "conductor, mainline, auditor"
shots:
  - file: ../../assets/shots/agent-kit/01-how-a-build-runs.webp
    caption: "How a build runs: spec builder, conductor, mainline, three builders and auditor"
    alt: "A diagram: a spec builder, which writes the spec and tests with me, hands over to a conductor that plans the stages and builds nothing, then to a mainline that starts three builders, each in its own worktree and build slot, whose work goes to an auditor that checks the evidence. Under each role are the files it writes; three notes below read: files are the record, gates on every change, done means checked."
  - file: ../../assets/shots/agent-kit/02-one-stage-end-to-end.webp
    caption: "One stage, end to end, across the conductor, mainline, builders and auditor"
    alt: "A swimlane diagram with lanes for conductor, mainline, builders and auditor and seven numbered steps: the conductor plans the stage, the mainline starts a builder in its own worktree, the builder builds it and runs the gates at the end, the mainline merges and writes the handoff, the conductor reviews it against the spec, a fresh auditor audits it, and the conductor closes it in STATE.md."
order: 2
---
agent-kit is the setup I extracted from VoxelGame after its first week, with the lessons built in. A new project is a copy of the kit plus a written specification.

The conductor reads the spec, writes a staged plan and starts two sessions of its own: a mainline that builds with up to three subagents at once, and an auditor in its own worktree whose first job is to review the spec and plan before much is built. Files are the record and messages are the nudge.

Every change passes the project's gate script (formatting, lint, types, tests), every stage closes with a handoff note and evidence, and a stage only counts as done once the auditor has checked it.
