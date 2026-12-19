---
type: "[[task]]"
id: TASK-0074
title: "Copy the shared panel files, and make the panel edge choice a set of ticks"
status: done
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-19
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\"", "Edwin, 2026-12-18, cockpit card d3f206582ddb: \"Wait in 1.3.0: Keep it in 1.3.0 and wait until the shared picker files are finished, then build on them\"; condition met 2026-12-18"]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "M"
due: ""
depends: ["[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]"]
blocks: ["[[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]", "[[TASK-0076-Panel-Edges-Page-With-Ticks]]"]
related: ["[[TASK-0043-Stop-At-Chooses-A-Layer]]", "[[TASK-0092-A-Line-That-Closes-Nothing-Off-Does-Not-Stop-Guides]]", "[[RISK-0010-Copied-Panel-Files-May-Change-In-Their-Own-Repos]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Copy the shared panel files, and make the panel edge choice a set of ticks

This plugin takes the panel code that Composition Guides and Comic Panels share, so the three plugins pick panels by the same rules. Today "Panel edges" holds one value (`StopAt` in `src/plan.ts`). After this task it holds the shared set of ticks: whether the template is ticked, and which layers are ticked. This task changes only pure code and its tests; the draw and the screen follow in TASK-0075 and TASK-0076.

The shared files are `src/panels.ts` (378 lines) and `src/pixels.ts` (797 lines) in `../supernote-composition-guides`; the copies in `../supernote-comic-panels` are byte-identical (checked 2026-12-18, sha256 `385f034f…` and `9f53debb…`). The rules behind them are in `../supernote-plugins-common/docs/reference/REF-0012-Picking-A-Panel.md`. Never edit those repos from here.

## Definition of Done
- [x] `src/panels.ts` is a byte copy of the shared `panels.ts`, and `src/pixels.ts` is replaced by a byte copy of the shared `pixels.ts`. The shared `pixels.ts` grew out of this plugin's, and holds every function this plugin calls today (`unpackInkBits` for the native decode, `fillInkIslands`, `floodFill`, `applyPageStrokes`, `cutSegment`, `cutPolyline` and the rest).
- [x] A new `src/geometry.ts` holds only `export type {Point, Rect, Segment, Size} from './perspective';`. The shared files import their types from `./geometry`, so this one line keeps the copies unchanged.
- [x] A computer check keeps the copies honest, in `__tests__/shared-files.test.ts`, run by `npm test`: (a) the sha256 of each copy equals a hash written in the test, with the date it was copied, so CI fails when someone edits a copy here; (b) when `../supernote-composition-guides/src/` or `../supernote-comic-panels/src/` exists on this computer, each copy is byte-identical to the file there, and the failure message says which repo differs and to copy the file again or list the difference. The sibling part skips with a printed line when the repo is missing (CI has neither). The list of deliberate differences is empty; if one is ever needed, it goes in the test as a named exception with its reason, and in FEAT-0009's "Shared picking code".
- [x] Every existing test passes on the shared `pixels.ts`. The shared file changes three things here: `fillInkIslands` also fills a patch of ink holding up to 4 empty cells (`WEDGE_CELLS`), `floodFill` fills a row at a time, and `cutSegment` and `cutPolyline` keep a point on the far edge of the last column or row (`cutColumn`, `cutRow`). A test of this plugin that fails because of one of these is examined: if the shared rule is right, the test's expectation changes and the task's Notes say why; if the shared rule is wrong, the copy stays as it is, the test is marked with the reason, and the fault goes in the report as a follow-up for the other two plugins. TASK-0092's tests (a lone line and an X do not stop the guides; a closed square does) must pass unchanged.
- [x] `StopAt`, `stopAtChoices`, `sameStopAt`, `defaultStopAt` and `resolveStopAt` in `src/plan.ts` are replaced by the shared `PanelSources`, `panelChoices`, `choiceKey`, `choiceLabel`, `isTicked`, `toggleChoice`, `startingSources`, `sourcesAfterRemember` and `sourcesSummary`. `plan.ts` keeps only what the shared file lacks: the hidden layers (the layer the guides go on, and any layer named "Guides") passed to `panelChoices`. Their tests in `__tests__/plan.test.ts` move to the shared names; the shared behaviour is what they check.
- [x] `pageStrokeKind` in `src/plan.ts` takes the set of ticked layer ids and calls the shared `wallKind` for the layer, guides-layer and tag rules. Before that it still skips what only this plugin knows: a line that is one of the lassoed marks (`isMarkLine`), and an untagged line in the guide pen (`isPluginGuide`, guides drawn before the `pg1` tag). TASK-0078's tests that still hold pass unchanged; one new test shows a line on a second ticked layer counts while a line on an unticked layer is skipped.
- [x] A line tagged by another plugin follows the shared rule: a guide tag (`cg`, `fg`, `tf`, `tone-fill`) is never a wall, and a Comic Panels border (`cp` and digits) is a wall. This replaces TASK-0078's rule that another plugin's tagged line counts as the user's own line. The TASK-0078 tests for that case are changed to the shared rule, and the change is written in this task's Notes. A tagged line in the lasso still counts as a mark, as TASK-0078 built; only the panel walls change.
- [x] `panelSentence` names the sources: "from the template and Main Layer, Sketch", "from Main Layer, Sketch", "from the template". Unit tests.
- [x] `ROW_DESCRIPTIONS.stopAt` is reworded for ticks and stays within `ROW_DESCRIPTION_MAX` (85). Suggested: "The guides stay in one panel. Tick the layers and template that make its edges." (79 characters).
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.

## Steps
- [x] Copy the two files and add `src/geometry.ts`; run the whole test suite before changing anything else, and sort out any failure as the Definition of Done says.
- [x] Add the shared-files test with the hashes of the copied files.
- [x] Replace `StopAt` and its helpers with the shared functions; change `pageStrokeKind` and `panelSentence`.

## Notes
- The shared starting ticks also tick a layer called "Panels" when the page has one (`STARTING_NAMES`). This plugin takes that rule with the file, so a page with a "Panels" layer starts with it ticked. On every other page the start is FEAT-0009's: "Background Layer" and Main Layer.
- The shared summary is cut at 40 characters (`SUMMARY_MAX`). TASK-0076 checks that this fits the row; a change goes back to the shared file as a follow-up, not into the copy.
- The shared file also holds what this plugin does not use: crosses (`findCrosses`, two short crossing lines a user draws as a mark), the tap picker (`togglePick`, `resolvePicks`) and `regionRectangles`. They are copied but not called. This plugin's marks come from the lasso.
- The template tick stays a boolean, not a fake layer with id -1: `modifyLayers` fails when id -1 is in a list (RISK-0003). The shared type already does this.
- If a shared file changes in its own repo before this task is done, copy it again and run the tests again (RISK-0010).

- TASK-0078's rule for another plugin's tagged line (it counts as the user's own line) is replaced by the shared rule in `pageStrokeKind`. A guide tag (`cg`, `fg`, `tf`, `tone-fill`, `pg`) is never a wall, and a Comic Panels border (`cp` and digits) is a wall. Edwin confirmed this rule on 2026-12-19 (cockpit card 7895cc9248c3: "Yes, shared rule"; his answer is under "Decision record" in the feature note). It had been copied unchanged on the recommendation to take it, so nothing in the code changes. The test "reads a line with another plugin's tag like the user's" became "never reads a line with another plugin's guide tag as a wall", plus a test that a `cp1` border is a wall and one that a lassoed `cp1` line is still a mark.
- Two tests of `__tests__/pixels.test.ts` changed because of the shared `pixels.ts`, and the shared rule is right in both. The closed square with one empty cell inside is now filled into the panel (`WEDGE_CELLS` is 4), so that test now uses a square with 9 empty cells inside, and a new test shows the one-cell square is filled. A cut along a line that runs up to the next box now ends on the far edge of the last column (`cutColumn`), so "does not cross into the next box" accepts an end of 40 and nothing past it. TASK-0092's tests passed unchanged.
- To keep the plugin running, `App.tsx` and `prepareTemplateRegion` already take `PanelSources`: the "Panel edges" page lists the shared choices and a tap ticks or unticks a row without closing the page, and the row shows `sourcesSummary`. The draw reads the strokes of every ticked layer in one pass and puts them in the page's drawing order; an unticked template is not read (the walls then start from an empty page). TASK-0075 puts the layers in layer order and TASK-0076 finishes the page (Back button behaviour, README, TST-0007).
- Lint: `npm run lint` reports 34 errors, all in `tools/cockpit/src/project_os_cockpit/static/*.js`, which this task did not touch. `eslint` on `App.tsx`, `src` and `__tests__` has no errors.

## Outcome
Built in 1.2.18. `src/panels.ts` and `src/pixels.ts` are byte copies of the shared files (sha256 `385f034f…` and `9f53debb…`, copied 2026-12-18), `src/geometry.ts` holds the one re-export line, and `__tests__/shared-files.test.ts` checks the hashes and, when the two sibling repos are next to this one, that the copies are identical to theirs. `StopAt` and its helpers are gone from `src/plan.ts`; `hiddenPanelLayers` is what stays. `pageStrokeKind` takes the set of ticked layer ids, `panelSentence` names the ticked sources, and the "Panel edges" row description is "The guides stay in one panel. Tick the layers and template that make its edges." (79 characters). `npm test`: 18 suites, 771 tests, all pass; `npx tsc --noEmit` is clean.

What the user sees: the "Panel edges" page now has ticks. It lists each layer except "Guides", then "Background Layer", with "Main Layer" and "Background Layer" ticked at the start, and a tap ticks or unticks a row without leaving the page. The row shows the ticked names. A page with a "Panels" layer starts with it ticked. Nothing on the tablet was run: the tablet checks of ticking two layers and of the draw following them belong to TASK-0096.
