---
type: "[[task]]"
id: TASK-0079
title: "The Line width row lists every pen size, 0.05 to 2.0, on the guides and fan screens"
status: backlog
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\"", "Edwin, 2026-12-16, in chat: \"In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width.\""]
parent: "[[FEAT-0010-Line-Width]]"
effort: "M"
due: ""
depends: ["[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]", "[[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]"]
blocks: ["[[TASK-0080-Run-Line-Width-On-Device]]"]
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0012-Screen-Tests-With-The-SDK-Mocked]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0010-Line-Width-On-Device]]"]
---

# The Line width row lists every pen size, 0.05 to 2.0, on the guides and fan screens

## Definition of Done
- [ ] `src/plan.ts` has one list of sizes, each with its label and pen units, as in the standard, version 2, in supernote-plugins-common ADR-0001 (linked from [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]):

| Size | Width on the page | Pen units |
|---|---|---|
| 0.05 | about 1 px (the plugins' own size) | 100 |
| 0.075 | about 1.5 px (the plugins' own size) | 144 |
| 0.1 | 2 px | 192 |
| 0.2 | 3 px | 288 |
| 0.3 | 4 px | 384 |
| 0.4 | 5 px | 480 |
| 0.5 | 6 px | 576 |
| 0.6 | 7 px | 672 |
| 0.7 | 9 px | 864 |
| 0.8 | 10 px | 960 |
| 0.9 | 11 px | 1056 |
| 1.0 | 12 px | 1152 |
| 1.5 | 18 px | 1728 |
| 2.0 | 24 px | 2304 |

  Units are the measured pixels of the Supernote pen × `PEN_UNITS_PER_PX` (96), not 1150 × size. A comment names the ADR section the numbers come from. Unit test: the list is in order, thinnest first, and every value is at least 100.
- [ ] A "Line width" row (`RowKey` `width`) shows after "Line colour" on the guides screen (`guidesRows`) and the fan screen (`FAN_ROWS`). It shows the chosen size, for example "0.05", and a tap opens a "Line width" sub-page (‹ back, the same `SettingRow` and `<Tick />` as the "Layer" page) listing the fourteen sizes. A tap picks one and goes back. It starts on 0.05 and is remembered while the plugin runs. Its one-line description fits `ROW_DESCRIPTION_MAX`; suggested: "How wide the guides are drawn, as the Supernote's pen sizes. 0.05 is the thinnest."
- [ ] The computer tests follow the new row: in `__tests__/device-checks/screen.test.tsx` the guides screen's row list (today ending "Panel edges", "Layer") has "Line width" after "Line colour"; the "Line width" page shows only ‹ (TASK-0093) and fourteen sizes with a tick on "0.05"; picking "1.0" goes back and the row reads "1.0". In `__tests__/plan.test.ts`, `FAN_ROWS` and `fanRows` (including the Layer row flag from TASK-0095) have "width" after "colour". In `draw.test.tsx`, a fan and a guides draw at "1.0" insert every line at 1152 units, and the Thick horizon at 1728.
- [ ] `paintGuides` and `paintCurves` take the chosen units in place of the fixed `GUIDE_WIDTH`, and the three draw calls in `App.tsx` pass them in place of `PEN_WIDTH_MIN`. Unit tests show the width reaches every kind of line (guide, vertical, grid, horizon).
- [ ] `horizonWidth` gives the next size in the list when the Horizon row is on Thick, and the same size at 2.0; the line's own size when it is on Thin. Unit tests: 0.05 gives 0.075, 1.0 gives 1.5, 2.0 gives 2.0, and Thin gives the line size.
- [ ] `isPluginGuide`'s pen rule for untagged lines stays at 100 and 200 in a guide colour. Every other size is a guide only by its `pg1` tag. Unit tests: a tagged line at 144 is a guide; untagged lines at 144, 192 and 2304 are not; an untagged line at 100 still is.
- [ ] On the device, every size goes in without an error and `getElements` reports the units drawn. If the SDK refuses or rounds a value (144 in particular), record what it does here and in supernote-plugins-common REF-0001, "Pen sizes and pen units".
- [ ] README: a "Line width" bullet listing the sizes and the start value; the paragraph "The plugin draws its guides in the thinnest pen width…" and the "Line colour" sentence say that new guides carry a hidden tag, and that a line of the user's in the thinnest pen in black or grey is still taken for an old guide. The "Horizon" bullet says Thick is one size wider than the lines, and the same at 2.0.
- [ ] [[RISK-0005-Drawing-On-A-Users-Layer]] states that Replace removes tagged lines first and untagged guide-pen lines (100 or 200) second.
- [ ] `npm test`, `npx tsc --noEmit` and `npm run lint` pass; a build is made with `npm run build:plugin`, installed with `npm run install:device`, and its version goes in this note.

## Steps
- [ ] The size list and the row key; the sub-page, copied from the "Layer" page.
- [ ] Thread the units through painting and drawing.
- [ ] Horizon rule and `isPluginGuide` tests.
- [ ] README, RISK-0005, build.

## Notes
- Depends on [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]], which adds a "Layer" row and sub-page to the same fan screen and changes `fanRows`. Copy the sub-page from the "Layer" page as it is after TASK-0095.
- This replaces the earlier plan of Thin, Medium and Thick (100, 200, 300) and a 400 horizon; Edwin chose the pen-size list in chat on 2026-12-16.
- `PEN_UNITS_PER_PX` (96) was measured from plugin lines in TASK-0040. What the Supernote stores as the width of a user's own pen stroke was not read, so the side-by-side check in [[TST-0010-Line-Width-On-Device]] is the real test of "as wide as the pen".
