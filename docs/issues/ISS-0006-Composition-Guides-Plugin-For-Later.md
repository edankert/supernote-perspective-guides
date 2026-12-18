---
type: "[[issue]]"
id: ISS-0006
title: "Composition guides go in their own plugin, later (Composition Guides)"
status: fixed
phase:
owner: user:edwin
created: 2026-12-16
updated: 2026-12-18
source: ["Edwin, 2026-12-16: \"Another idea, not a perspective guide but still a drawing guide, introduce different ideal composition guides, like the golden rule and I just saw Frazetta squares, there might be more? Should this be its own plugin?\"", "Edwin, 2026-12-16, cockpit card 6f839c6beb40: \"Own plugin, later\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
reported_by: "user:edwin"
question: ""
severity: low
component: ""
parent: ""
related: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
tests: []
verification_waiver: "Nothing changes in Perspective Guides: the composition guides were never in this plugin, and the new plugin is built in its own repo, supernote-composition-guides, which tracks its own device checks."
waiver_expires: 2027-03-18
---

# Composition guides go in their own plugin, later (Composition Guides)

Done for Perspective Guides: the Composition Guides plugin exists in its own repo, `/Users/Edwin/Dev/repos/supernote-composition-guides`, and nothing in this plugin has to change. Set to `fixed` on 2026-12-18, after Edwin said "ISS-0006 has also been implemented now?".

## Where it stands (2026-12-18)
- **The plugin is built.** That repo holds a whole plugin (`App.tsx`, `src/`, tests) and four features: the first version (rule of thirds, golden section, golden spiral, squares from each end), picking a panel on the page, undo of a drawing with one tap, and more guides and settings. Version 0.0.4 is built as `build/outputs/CompositionGuides.snplg` and, by that repo's `ROADMAP.md`, copied to `MyStyle`.
- **It has not run on a Supernote yet.** Its acceptance checks (its TST-0002 to TST-0005) are all `draft`, and its first version is `doing`.
- **Its repo has no commits.** Everything in it is on Edwin's Mac only. Committing it is that repo's business, not this one's.
- **Nothing to remove here.** No composition guide was ever built in Perspective Guides: a search of `src/`, `App.tsx` and the tests finds none. The guides named below are kept as the record of what Edwin asked for; the other repo's `ROADMAP.md` says which of them are built.
- Further work on Composition Guides is tracked in that repo.

## Problem
Edwin wants composition guides on the Supernote, such as the golden section and the squares from each end of the frame. These guides are not perspective guides. They need only a frame, no vanishing points, so this plugin's marks reading does not apply and its guides screen is already full.

## Decision
Edwin, 2026-12-16, on cockpit card 6f839c6beb40, chose "Own plugin, later": a future plugin called "Composition Guides", in its own repo, written down now and built later. Nothing is built.

## What was asked for
- Create the plugin in its own repo, set up like Figure Guides, Tone Fill and Layer Tools.
- It reuses two parts of Perspective Guides by copying them. One is the panel finding: template boxes, and panels drawn or split on the page. The other is the draw on the "Guides" layer, with Replace or Keep for old guides. Sharing that layer keeps the Supernote's five-layer limit in check.
- Entry point suggested: lasso anything inside a panel, or its border, and tap a lasso button; the guides fill that panel.
- First version suggested: rule of thirds, golden section, golden spiral, and the squares from each end with diagonals. Each gets one line of description on the screen.

## Guides named so far
- **Rule of thirds:** a 3 × 3 grid.
- **Golden section:** the same grid at 0.382 and 0.618.
- **Golden spiral:** a Fibonacci spiral with its rectangles; a choice of corner and direction gives 8 orientations.
- **Squares from each end, with diagonals.** The common term for laying a square in from each end of the frame is rabatment; this guide adds each square's diagonals and centre lines. Edwin, 2026-12-16: "If this is not a common way to address these compositions then I don't think we should use the term Frazetta's squares." The name "Frazetta's squares" is used only by the video it came from ("Frazetta's Squares" by Phil Stein, https://www.youtube.com/watch?v=OeErwrZ6Igc, read from its thumbnail diagram on 2026-12-16; no transcript could be fetched), so the plugin does not use it. For a portrait frame:
  - a square the width of the frame, laid in from the top, and another laid in from the bottom; each square's inner edge is a line across the frame;
  - both diagonals of each square, which cross at the square's centre;
  - a line across through each of those two centres;
  - the vertical centre line of the frame.
  That is 2 + 4 + 2 + 1 = 9 lines inside the frame. In the diagram the two squares overlap, because the frame is less than twice as tall as it is wide. For a landscape frame the same is turned on its side: squares from the left and right ends, and the horizontal centre line.
- **Dynamic symmetry:** the two main diagonals, plus lines from the other corners that meet each diagonal at right angles.
- **Armature of the rectangle:** the diagonals, the centre cross and the half-diagonals, 14 lines in all.
- **Golden triangles:** one diagonal plus the right-angle lines to it from the two other corners.
- **Centre cross and quarters.**
- **Phi grid with diagonals.**
