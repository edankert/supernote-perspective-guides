---
type: "[[task]]"
id: TASK-0079
title: "A Line width row with Thin, Medium and Thick on the guides and fan screens"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
parent: "[[FEAT-0010-Line-Width]]"
effort: "M"
due: ""
depends: ["[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]"]
blocks: ["[[TASK-0080-Run-Line-Width-On-Device]]"]
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0010-Line-Width-On-Device]]"]
---

# A Line width row with Thin, Medium and Thick on the guides and fan screens

## Definition of Done
- [ ] `src/plan.ts` has `PEN_WIDTH_THIN = 100`, `PEN_WIDTH_MEDIUM = 200`, `PEN_WIDTH_THICK = 300` and `WIDTH_CHOICES` with the labels Thin, Medium, Thick, as ADR-0001 states and as Figure Guides names them.
- [ ] A "Line width" row (`RowKey` `width`) shows after "Line colour" on the guides screen (`guidesRows`) and the fan screen (`FAN_ROWS`). Its description is "How wide the guides are drawn. Thin stays out of the way of the drawing." It starts on Thin and is remembered while the plugin runs.
- [ ] `paintGuides` and `paintCurves` take the line width in place of the fixed `GUIDE_WIDTH`, and the three draw calls in `App.tsx` pass it in place of `PEN_WIDTH_MIN`. Unit tests show each width reaches every kind of line (guide, vertical, grid, horizon).
- [ ] `horizonWidth` gives one step wider than the line width when the Horizon row is on Thick (200, 300, 400 for Thin, Medium, Thick lines), and the line width when it is on Thin. 400 is a constant of its own, for example `HORIZON_WIDTH_WIDEST = 400`, and is not in `WIDTH_CHOICES`. Unit tests for all six cases.
- [ ] `isPluginGuide`'s pen rule for untagged lines stays at widths 100 and 200 in a guide colour. A horizon at 400 is known as a guide only by its `pg1` tag, like Medium and Thick guides. Unit tests: a tagged 400 line is a guide; untagged 300 and 400 lines are not.
- [ ] On the device, a horizon at 400 goes in without an error, and `getElements` reports it at 400. If the SDK refuses 400, use the widest width it accepts above 300 and record it here and in ADR-0001.
- [ ] README: a "Line width" bullet; the paragraph "The plugin draws its guides in the thinnest pen width…" and the "Line colour" sentence say that new guides carry a hidden tag, and that a line of the user's in the thinnest pen in black or grey is still taken for an old guide. The "Horizon" bullet says Thick is one step wider than the lines, and with Thick lines the horizon gets an extra-wide pen used only for it.
- [ ] [[RISK-0005-Drawing-On-A-Users-Layer]] states that Replace removes tagged lines first and untagged guide-pen lines second.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass; a build is made with `npm run build:plugin`, installed with `npm run install:device`, and its version goes in this note.

## Steps
- [ ] Constants and choices; row key and description.
- [ ] Thread the width through painting and drawing.
- [ ] Horizon width rule.
- [ ] README, RISK-0005, build.

## Notes
- Figure Guides' row is the reference: `WIDTH_CHOICES` in `/Users/Edwin/Dev/repos/supernote-figure-guides/src/plan.ts` (around line 676) and its description in `ROW_DESCRIPTIONS.width`.
- `PEN_UNITS_PER_PX` is 96, so the three widths draw about 1, 2 and 3 page pixels.
