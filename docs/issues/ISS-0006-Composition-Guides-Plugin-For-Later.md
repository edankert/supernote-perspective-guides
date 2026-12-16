---
type: "[[issue]]"
id: ISS-0006
title: "Composition guides go in their own plugin, later (Composition Guides)"
status: deferred
phase: "[[PHASE-999-Parking-Lot]]"
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Another idea, not a perspective guide but still a drawing guide, introduce different ideal composition guides, like the golden rule and I just saw Frazetta squares, there might be more? Should this be its own plugin?\"", "Edwin, 2026-12-16, cockpit card 6f839c6beb40: \"Own plugin, later\""]
reported_by: "user:edwin"
question: ""
severity: low
component: ""
parent: ""
related: ["[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"]
tests: []
---

# Composition guides go in their own plugin, later (Composition Guides)

## Problem
Edwin wants composition guides on the Supernote, such as the golden section and "Frazetta squares". These guides are not perspective guides. They need only a frame, no vanishing points, so this plugin's marks reading does not apply and its guides screen is already full.

## Decision
Edwin, 2026-12-16, on cockpit card 6f839c6beb40, chose "Own plugin, later": a future plugin called "Composition Guides", in its own repo, written down now and built later. Nothing is built.

## What to do when it is picked up
- Create the plugin in its own repo, set up like Figure Guides, Tone Fill and Layer Tools.
- It reuses two parts of Perspective Guides by copying them. One is the panel finding: template boxes, and panels drawn or split on the page. The other is the draw on the "Guides" layer, with Replace or Keep for old guides. Sharing that layer keeps the Supernote's five-layer limit in check.
- Entry point suggested: lasso anything inside a panel, or its border, and tap a lasso button; the guides fill that panel.
- First version suggested: rule of thirds, golden section, golden spiral, and the squares from each end. Each gets one line of description on the screen.

## Guides named so far
- **Rule of thirds:** a 3 × 3 grid.
- **Golden section:** the same grid at 0.382 and 0.618.
- **Golden spiral:** a Fibonacci spiral with its rectangles; a choice of corner and direction gives 8 orientations.
- **Squares from each end:** a square swung in from each short side of the frame, with its diagonals. Artists call this rabatment. A web search on 2026-12-16 found no source for a method named "Frazetta squares"; this is the best guess for what Edwin saw and should be checked with him.
- **Dynamic symmetry:** the two main diagonals, plus lines from the other corners that meet each diagonal at right angles.
- **Armature of the rectangle:** the diagonals, the centre cross and the half-diagonals, 14 lines in all.
- **Golden triangles:** one diagonal plus the right-angle lines to it from the two other corners.
- **Centre cross and quarters.**
- **Phi grid with diagonals.**
