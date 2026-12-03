---
name: "VoxelGame"
slug: "voxelgame"
kind: "Game engine"
start: "2026-11-03"
stack: "Rust · wgpu"
tags: ["GPU graphics", "WGSL", "performance"]
usage_points: 299.3
usage_uncovered:
  points: 160.6
  weeks: ["2026-11-02", "2026-11-09"]
  source: "estimate from session transcripts"
summary: "A native Windows voxel sandbox with infinite streamed worlds, shadows, weather, survival systems and a whole ocean of biomes. Releases pass an automated in-game screenshot test."
facts:
  - label: "Size"
    value: "~351k lines incl. tests"
  - label: "Commits"
    value: "2,434 in November"
  - label: "Latest"
    value: "v0.4.1, 26 Nov"
shots:
  - file: ../../assets/shots/voxelgame/01-aerial-coast.webp
    caption: "Rocky coast, from the release tour"
    alt: "A blocky voxel seabed seen from above, with pale coral clusters and kelp in shallow blue water, and a sandy island with one pine tree at the upper right."
  - file: ../../assets/shots/voxelgame/02-twilight-reef.webp
    caption: "Twilight reef biome"
    alt: "A dark underwater voxel reef floor of orange and brown blocks, with tall red coral stalks and orange coral fans, fading into deep blue darkness."
  - file: ../../assets/shots/voxelgame/03-glass-sponge-grounds.webp
    caption: "Glass sponge grounds"
    alt: "Tall cream-coloured lattice columns rise from a speckled sandy voxel floor inside a dim cavern."
  - file: ../../assets/shots/voxelgame/04-rocky-coast-reef.webp
    caption: "Rocky coast with flame coral"
    alt: "A close view of a rocky underwater coast: purple and grey stone blocks, white-and-orange fan corals and a staircase of dark blue ore blocks under sunlit water."
  - file: ../../assets/shots/voxelgame/05-biome-map.webp
    caption: "Biome map of one generated world"
    alt: "A top-down map of a generated world in flat colours: green forests and white snow caps on land, yellow sand, pink reef zones and dark blue deep ocean."
story:
  headline: "An infinite world, tested like a product."
  problem: "A game this size breaks in ways you only see by playing: a rendering regression, a corrupted save, a hitch as new terrain streams in. I wanted every release checked before I ever launched it."
  highlights:
    - title: "Infinite streamed worlds"
      text: "Terrain generates and meshes in the background as you move. Edits persist, and saves are atomic, so a crash never corrupts a world."
    - title: "A full renderer"
      text: "Shadows, ambient occlusion, a day and night cycle, water and weather, written in WGSL on wgpu."
    - title: "Survival and engineering"
      text: "Crafting, tools with tiers and wear, smelting, health and hunger, and creatures that hunt by line of sight and path finding."
    - title: "A release that tests itself"
      text: "Every release flies an automated tour through generated worlds and saves screenshots of each biome."
  flow:
    - step: "Generate"
      note: "biomes and terrain"
    - step: "Mesh"
      note: "in the background"
    - step: "Render"
      note: "shadows, water, weather"
    - step: "Tour"
      note: "screenshots every release"
  numbers:
    - value: "~351k"
      label: "lines of Rust, incl. tests"
    - value: "2,434"
      label: "commits in November"
    - value: "v0.4.1"
      label: "latest release, 26 Nov"
    - value: "51"
      label: "preview screenshots across three worlds"
  numbers_note: "The process I later packaged as {agent-kit} grew out of this project."
order: 1
---
My first and largest project, and the one the whole agent process grew out of. It is a voxel sandbox written in Rust on wgpu, with infinite worlds that generate and mesh in the background as you move, persistent edits and atomic saves.

The renderer has shadows, ambient occlusion, a day and night cycle, water and weather. On top sit survival systems (crafting, tools with tiers and wear, smelting, health and hunger, creatures with line-of-sight path finding) and engineering mechanics. The 0.4 release added an ocean with its own biomes, from reefs to ice shelves.

Every release runs an automated in-game tour that flies through generated worlds and saves screenshots, so a rendering regression shows up before I play it.
