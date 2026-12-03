---
name: "kitview"
slug: "kitview"
kind: "Agent tooling"
start: "2026-11-30"
stack: "Python · MCP"
tags: ["AI agents", "live view", "message bus"]
usage_points: 6.96
summary: "A live view and message bus for my agent-kit projects. The live view reads the files the kit already writes and serves a local page that shows every running session as a graph. The bus is a shared log through which builders tell each other what they are doing. Version 1.0.0 was released on 1 December 2026."
facts:
  - label: "Status"
    value: "version 1.0.0, released 1 December 2026"
  - label: "Parts"
    value: "live view (read model, local server, page) and message bus (kitbus server, hooks, installer): built"
shots:
  - file: ../../assets/shots/kitview/01-project-orbit-dark.webp
    caption: "kitview v1.0.0's page for one project, from made-up data: twelve agents on orbits round the conductor, the six states a node can be in, and two messages in flight"
    alt: "kitview version 1.0.0 in its dark theme, showing a made-up project called orbit12. Along the top are the tabs All and orbit12 and six tiles: week usage at 22 percent, points 4 of 20, the Codex meters, gate slots, a watchdog line and Waiting for you at 0. The graph has the conductor as a glowing sun in the middle, the mainline and auditor on an inner orbit, six builders on the next, and a Codex run and a Claude lane run on bands of the outer one. Each node carries its model, stage, progress and state: working, running gates, waiting for a gate slot, quiet, done, and a designer with no transcript found. Two short comets mark messages in flight, and on the right a log lists those two messages."
  - file: ../../assets/shots/kitview/02-builder-card-light.webp
    caption: "A builder's card in kitview v1.0.0, light theme, from made-up data: its progress, last tool calls, token counts and last gate result"
    alt: "kitview version 1.0.0 in its light theme with the card of one builder, builder slot1 of the made-up project orbit12, open over the dimmed orbit graph. The card gives its model, its stage S11, its state working and the time of its last write, a progress bar at 4 of 9 steps, its two latest tool calls by name, tokens in and out as 12 and 600 with the cache counts, and the result of its last gate, fail at 09:55:02. A line at the foot says the page shows tool names and file paths only, never contents or output. The tiles and the message log stay in view around it."
  - file: ../../assets/shots/kitview/03-all-projects-dark.webp
    caption: "The All tab of kitview v1.0.0, dark theme, from made-up data: the sessions that oversee the projects round the advisor, and the project orbit12 as one cluster"
    alt: "kitview version 1.0.0 in its dark theme on its All tab, from made-up data. The six tiles and the message log are the same as on a project tab. In the graph the advisor session, named Orrery, is the sun in the middle, with a steward, a consultant, a librarian, an overview session and an owner's helper on the orbits round it, most marked no transcript found. The made-up project orbit12 is one cluster at the top, labelled 12 agents, with its points figure of 4 against a cap of 20, and its twelve agents drawn as small nodes."
story:
  headline: "A live view and a message bus for a team of agents."
  problem: "With several builders and sessions running at once, the only way to see what the kit was doing was to open transcripts, and two builders colliding showed only when the mainline merged their work."
  highlights:
    - title: "A live view of the kit"
      text: "A local page draws every running session and builder of every kit project as a graph, with each one's stage, progress, gate state, usage and messages. It reads only files the kit and Claude Code already write, and calls no model."
    - title: "A message bus"
      text: "A local MCP server with five tools lets builders and sessions tell each other things while they work. Every message lands in one log per project that the conductor, the mainline and I can all read."
    - title: "Eight safety rules, each tested"
      text: "No private channel, no standing approval for one agent to direct another, no elevation, no way for an agent to change its own rules. Each rule has a test that fails if the rule is removed. Two rest on deny lists, which the specification records as a known limit."
    - title: "Local, private, with a kill switch"
      text: "The view listens on 127.0.0.1 only, behind a token, and writes only the STOP file. Pause all stops the bus and the agents' tools until I resume."
  flow:
    - step: "Read"
      note: "files the kit writes"
    - step: "Show"
      note: "a live local graph"
    - step: "Message"
      note: "one log per project"
    - step: "Pause"
      note: "by the owner only"
  numbers:
    - value: "v1.0.0"
      label: "released 1 December"
    - value: "8"
      label: "safety rules, each with its own test"
    - value: "957"
      label: "tests passed in the release gate"
    - value: "26 h"
      label: "first commit to v1.0.0"
  next: "Release 2.0 is outlined and not built: one session in the centre that sets the order of work across projects from my priorities, shares out the usage meter and the gate slots, and reads every bus."
order: 9
---
kitview is a pair of tools for my agent-kit projects. Its specification and staged plan were written on 30 November 2026, and version 1.0.0 was released on 1 December 2026.

The first tool is a live view: a local web page that shows every running session and builder of every kit project as a graph, with each one's stage, progress, gate state, usage and messages. It reads only files the kit and Claude Code already write, and calls no model.

The second is a bus: a local MCP server through which builders and sessions tell each other things while they work. Every message lands in one log per project that the conductor, the mainline and I can all read. The aim is that parallel builders stop colliding blind; before it, a collision only showed when the mainline merged their work. An installer switches the bus on in a project, and it is run by that project's own mainline.

The specification puts safety first: agents get no private channel, no standing approval to direct each other, no admin rights and no way to change their own rules. Each of its eight safety rules for release 1.0 has a test that fails if the rule is removed. Two of them, on elevation and on changing the agents' own rules, rest on deny lists, which the specification records as a known limit in 1.0: a variant command can get past a list, and the Windows admin prompt stays the real control for elevation.
