---
name: "ScreensaverShoal"
slug: "screensavershoal"
kind: "Simulation"
start: "2026-11-19"
stack: "Rust · Direct2D"
tags: ["flocking", "simulation", "systems"]
usage_points: 12.4
summary: "A stylised aquarium screensaver with schooling fish, shrimp and predators, built to a strict CPU and memory budget."
facts:
  - label: "CPU budget"
    value: "3.09 % of one core (v1.0.2) vs a 5 % hard limit"
  - label: "Latest"
    value: "v1.0.2, 26 Nov"
shots:
  - file: ../../assets/shots/screensavershoal/01-planted-tank.webp
    caption: "Planted tank"
    alt: "A dark aquarium scene with tall green plants, a school of orange-and-white fish, a large spotted gourami, angelfish and a small blue shrimp over dark sand."
  - file: ../../assets/shots/screensavershoal/02-river-stones.webp
    caption: "River stones"
    alt: "An aquarium of grey and tan river stones on pebbly sand, with a school of silvery striped fish, gold-and-black barbs, red shrimp and a green predator fish under shafts of light."
  - file: ../../assets/shots/screensavershoal/03-blackwater.webp
    caption: "Blackwater"
    alt: "A dark brown aquarium with fallen branches, green plants and floating leaves at the top; a spotted gourami, red-and-blue neon tetras, a cyan betta and yellow shrimp swim among them."
  - file: ../../assets/shots/screensavershoal/04-geometric-planted.webp
    caption: "The same planted tank in the geometric art style"
    alt: "A teal aquarium drawn in flat angular shapes: faceted green plants, a large spotted gourami, a school of black-headed fish, angelfish, small guppies with coloured tails and a grey rock on a brown gravel floor."
story:
  headline: "A living aquarium in about 3 % of one CPU core."
  problem: "A screensaver runs for hours on machines people want to keep cool and quiet. It had to look alive and cost almost nothing."
  highlights:
    - title: "Fish that school"
      text: "Flocking and steering behaviours, predators that hunt, and shrimp that graze the bottom."
    - title: "A day in the tank"
      text: "The light changes through the day, and there's a feeding time."
    - title: "Depth and styles"
      text: "A 2.5D depth look, three tanks (planted, river stones and blackwater) and three switchable art styles: soft, geometric and painted."
    - title: "A measured budget"
      text: "Every release passes a soak test and a measured CPU check against a hard limit of 5 % of one core."
  flow:
    - step: "Simulate"
      note: "schooling and hunting"
    - step: "Light"
      note: "day cycle"
    - step: "Render"
      note: "Direct2D, 2.5D"
    - step: "Measure"
      note: "CPU and soak"
  numbers:
    - value: "2 days"
      label: "first commit to v1.0"
    - value: "3.09 %"
      label: "CPU of one core in v1.0.2, against a hard limit of 5 %"
    - value: "3"
      label: "releases in a week"
    - value: "250"
      label: "commits"
order: 5
---
A Windows screensaver in Rust and Direct2D. Fish school, shrimp graze, predators hunt, and the light changes through the day, all within a hard limit of 5 % of one CPU core.

It went from first commit to v1.0 in two days, then gained a 2.5D depth look (v1.0.1) and switchable art styles (v1.0.2). Each release passed a soak test and a measured CPU budget.
