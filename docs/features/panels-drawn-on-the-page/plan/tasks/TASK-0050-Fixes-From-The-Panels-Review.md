---
type: "[[task]]"
id: TASK-0050
title: "Fix what the independent review of panels drawn on the page found"
status: doing
phase:
owner: user:edwin
created: 2026-12-11
updated: 2026-12-11
source: ["Independent review of FEAT-0006, round 1, 2026-12-11: two reviewers, both changes-requested."]
parent: "[[FEAT-0006-Panels-Drawn-On-The-Page]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Fix what the independent review of panels drawn on the page found

Both reviewers of [[FEAT-0006-Panels-Drawn-On-The-Page]] asked for changes. The panel sentence ("The panel is the template box…") never reaches the screen after a good draw, because the screen closes. Three filters that decide which page strokes count as panel edges had no unit test. Some of the feature note's wording was out of date.

## Definition of Done
- [x] Criterion 6 says what happens: the panel sentence shows when no guide line fits the panel; after a good draw the screen closes, as Edwin accepted on the device. TST-0007's steps 1 and 8 say the same.
- [x] Which page elements count is decided by one pure function, `pageStrokeKind` in `src/plan.ts`, with a unit test for each case: another layer, the guides layer, the plugin's own guides, the lassoed marks, dark and white straight lines, dark and white freehand strokes. Removing any of its filters fails a test.
- [x] TST-0001's note names the panel test files and FEAT-0006.
- [x] The feature note says "Panel edges" for the row, and "the chosen layer" in Scope item 1; the Links name functions that exist and all eight tasks.
- [x] The unused `DrawReport.stopNotes` field and the doubled comment above `PageStroke` are gone.
- [x] `npm test`, `tsc` and eslint pass. 2026-12-11: 279 tests pass (7 new for `pageStrokeKind`).

## Steps
- [x] Code and tests.
- [x] Notes.
- [ ] Round-two review packet; one reviewer.
