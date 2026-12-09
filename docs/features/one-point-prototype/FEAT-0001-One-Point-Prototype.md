---
type: "[[feature]]"
id: FEAT-0001
title: "One-point perspective prototype"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: "2026-12-09"
source:
  - "obsidian-supernote-sync FEAT-0004, decision record 2026-12-09: build a small prototype in a new repo"
goal: "A Supernote plugin button draws a one-point perspective fan on the open page, so we learn how the device stores a straight line and how fast lines insert."
requirements: []
tasks: ["[[TASK-0001]]", "[[TASK-0002]]", "[[TASK-0003]]", "[[TASK-0004]]", "[[TASK-0005]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: "user:edwin"
review_date: 2026-12-09
review_verdict: approved
review_round: 1
related: []
---

# One-point perspective prototype

## Goal
A Supernote plugin button draws a one-point perspective fan on the open page. The prototype exists to answer two questions on a real device before building 2- and 3-point perspective ([[FEAT-0002-Two-And-Three-Point]]): how does the device store a straight line, and how fast do lines go in?

## Scope
In scope:
- A toolbar button, "Perspective", in notes and documents. It opens a screen where the user picks 12, 24 or 48 lines and draws them in light grey.
- The vanishing point is fixed: centred horizontally, 40% of the way down the page.
- After drawing, the screen reports lines inserted, lines failed, the first error, total time and the slowest line.
- A lasso button, "Inspect shapes", that shows the selected shapes as raw JSON.
- A plugin icon.

Out of scope: placing the vanishing point, 2- and 3-point perspective, choosing a layer.

## Acceptance
- On a Supernote, tapping "Perspective" and then "Draw fan in light grey" with 24 lines puts 24 light-grey lines on the current layer. They start at one point and end at the page edges.
- The report on the plugin screen shows the inserted count, the failed count and the total time.
- Lassoing a straight line drawn with the device's own shape tool and tapping "Inspect shapes" shows that line's stored fields.

## Verification
`npm test`, 2026-12-09: 8 passed. The device check [[TST-0002-Fan-Draws-On-Device]] was run on a Supernote Nomad on 2026-12-09 and passed; its Evidence section has the timings and the stored form of a straight line. Edwin reviewed the feature himself and approved it on 2026-12-09: "Mark it as done, I have reviewed."

## Links
- Tasks: [[TASK-0001-Scaffold-And-Fan]], [[TASK-0002-Plugin-Icon]], [[TASK-0003-Run-On-Device]]
- Tests: [[TST-0001-Geometry-Unit-Tests]], [[TST-0002-Fan-Draws-On-Device]]
- Code: `src/perspective.ts`, `src/supernote.ts`, `App.tsx`, `index.js`

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-09 (user:edwin)
> All five prototype tasks are done. What should I do next with FEAT-0001 and the uncommitted work?
> → Accept — Just commit and close, I have done the review and am happy with the solution.
