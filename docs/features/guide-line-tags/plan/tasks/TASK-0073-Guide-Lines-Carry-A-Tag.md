---
type: "[[task]]"
id: TASK-0073
title: "Every guide line carries a tag that names its drawing and its part"
status: done
phase:
owner: unassigned
created: 2026-12-16
updated: 2026-12-18
source: ["Edwin, 2026-12-16, in the Layer Tools project: \"We can update the other plugins, please suggest\"; and to the question whether Tone Fill and Perspective Guides take the shared tag: \"1. yes\""]
parent: "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]"
effort: "M"
due: ""
depends: []
blocks: ["[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]", "[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]"]
related: ["[[FEAT-0004-Guides-Screen-Redesign]]", "[[TASK-0096-Run-The-Fixes-On-The-Tablet]]", "[[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]"]
---

# Every guide line carries a tag that names its drawing and its part

Today the plugin knows its own guides only by their pen: width 100 or 200, in black, dark grey or light grey (`isPluginGuide` in `src/marks.ts`). A line the user or another plugin drew with that pen looks the same. With this task every new guide line says that it is one, which drawing it belongs to, and what kind of line it is. The Layer Tools plugin can then offer to move or remove only some of the guides.

Planned for 1.3.0 (Edwin, 2026-12-17, cockpit card 99d4db789a1d). It is built after the four fixes of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]] and before [[FEAT-0010-Line-Width]], which needs it. A line gets its tag when it is drawn, so guides already in notes stay without one.

## The form
`pg1|<drawing id>|<part>`, written into the element's `userData` text.
- **Mark and version:** `pg1`.
- **Drawing id:** six characters of 0-9 and a-z, new for each tap on the draw button.
- **Part:** what the line is, in one plain word.

Figure Guides writes the same form with the mark `fg1`. Its `src/tag.ts` is the working example, and the code may be copied: `/Users/Edwin/Dev/repos/supernote-figure-guides/src/tag.ts`. The form is explained in the Layer Tools repository, `docs/reference/REF-0001-Tagging-What-A-Plugin-Draws.md`, and the reason in its FEAT-0005 ("Move or remove only the guides or the tone on a layer").

| Part | Which lines |
| --- | --- |
| `horizon` | The horizon |
| `guide` | The lines to a vanishing point, straight or curved, and the lines of the fan |
| `vertical` | The vertical lines, also when they lean with a tilted horizon |
| `grid` | The floor grid |

## What must keep working
- **Guides without a tag.** "Old guides: Replace" goes on removing them by their pen, as today. Otherwise the old guides in existing notes would pile up.
- **Reading the marks.** `getLassoGeometries` gives no `userData`, so the lasso's own reading of marks goes on using the pen.
- **PDFs.** The lines go in through `insertPageElements` and carry the same tag. Whether a PDF keeps it is not known, and nothing depends on it.

## Lines Replace must spare
Figure Guides draws thin lines in light grey by default: width 100, colour 201. That is this plugin's own pen, so "Old guides: Replace" removes a figure's lines when they lie on the same layer inside the area drawn. This follows from the code and has not been seen on the Supernote. A line whose `userData` has the shared form with another mark, such as `fg1|…` or `tf1|…`, is therefore left alone, whatever its pen.

## Definition of Done
- [x] A pure file writes and reads the tag, with unit tests: a round trip, an empty or foreign text, another plugin's tag.
- [x] Every line of one tap on "Draw guides" or "Draw fan" carries `pg1`, one id for the whole draw, and its part; straight and curved guides both.
- [x] `guideElementsToRemove` removes a line with the `pg1` tag, removes an untagged line in the guide pen as today, and leaves a line with another plugin's tag alone; unit tests for all three.
- [x] The device log says after a draw with Replace how many of the removed lines had the tag.
- [x] A computer test in `__tests__/device-checks/draw.test.tsx` (TST-0013): after "Draw guides" and after "Draw fan", every element in the in-memory note carries `pg1`, one id per draw, and the right part. A second draw with Replace removes the tagged lines of the first and leaves an `fg1` line on the same layer.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- The look on the Supernote (draw twice with Replace on a layer that also holds a figure guide) is in [[TASK-0096-Run-The-Fixes-On-The-Tablet]], so this task can be done on the computer.

## Steps
- [x] `guideLines` and `curvedGuides` give two lists, `horizons` and `others`, and `others` mixes three kinds of line. Keep the kind with each line, through the cutting to a panel (`cutGuides`, `cutCurves`) and the colouring (`paintGuides`, `paintCurves`).
- [x] Pass the parts to `drawSegments` beside the colours and widths, from its three calls in `App.tsx`, and set `userData` in `makeElements` in `src/supernote.ts`.
- [x] Extend `guideElementsToRemove` in `src/plan.ts`.

## Notes
- The fan screen on its own "Guides" layer empties that whole layer (`clear-layer`), whatever is on it. This task does not change that.
- Whether the plugin stops removing untagged lines by their pen one day is open; Edwin has not decided it.

## Outcome
Every guide line the plugin draws now carries `pg1|<drawing id>|<part>` in its `userData`, and "Old guides: Replace" removes by tag as well as by pen. Build 1.2.10; not installed.

- `src/tag.ts` (new, pure): `writeTag`, `readTag`, `newDrawingId`, `isOtherPluginTag`. It is a trimmed copy of Figure Guides' `src/tag.ts` with the mark `pg` and no recipe.
- `src/guides.ts`: `GuideLines` and `CurvedLines` gain `parts`, the part of each line of `others` (horizons are always `horizon`). Straight guides: upright lines are `vertical`, fans `guide`, the floor grid `grid`. Curves: fish-eye arcs across the horizon and the spokes are `guide`, arcs top to bottom `vertical`, extra arcs of the floor grid `grid`; four-point likewise; the box's circles around the upright direction are `vertical`, the others `guide`. `paintGuides` and `paintCurves` hand the part on.
- `src/plan.ts`: `cutGuideLines` and `cutCurvedLines` cut to the panel and keep each piece's part. `guideElementsToRemove` removes a `pg1` line (any pen), an untagged line in the guide pen as before, and leaves a line with another plugin's shared-form tag alone. `taggedAmong` counts the tagged lines among those removed.
- `src/supernote.ts` and `App.tsx`: `drawSegments` takes `extra.parts`, makes one drawing id per call and sets `userData` in `makeElements`; the three draw calls pass the parts. After a Replace the device log gets `PGLOG removed N old guides, M with the pg1 tag`.
- Tests: `npm test` gives 17 suites and 700 tests passing; `npx tsc --noEmit` is clean; eslint on `src`, `App.tsx` and `__tests__` has 0 errors (4 old warnings). `npm run lint` over the whole repo still reports 34 errors, all in `tools/cockpit`, none in this task's files. New tests: `__tests__/tag.test.ts`, the tag cases in `__tests__/plan.test.ts` and `__tests__/guides.test.ts`, and four tests in `__tests__/device-checks/draw.test.tsx` (Draw guides, curved with floor grid, Draw fan, and a second draw with Replace that spares an `fg1` line and logs the count).
- Risk scan: no new dependency, environment variable or path. The tag is a new contract with the Layer Tools plugin; its form is the shared one in its REF-0001, so no new RISK note.

### Decided where the note was silent
- A line with a `pg1` tag is removed whatever its pen, but only when it lies inside the area on the chosen layer, as untagged guides are.
- "Another plugin's tag" is any text of the form `xx1|<six characters>|<part>` whose mark is not `pg`. An `fg1` or `tf1` line is left alone even in the guide pen. A `pg1` text with a bad id counts as untagged.
- The fan's horizon is part `horizon`; its rays are `guide`. On the curved screen the floor grid's extra arcs are `grid`.
- The existing fixture checks in `guides.test.ts` now compare the lines without `parts`, since the fixtures were saved before it existed.

### Left for the tablet (TASK-0096)
Draw twice with Replace on a layer that also holds a Figure Guides figure: the second draw must remove only the first draw's lines, the figure stays, and the log must show the `PGLOG removed … with the pg1 tag` line with the same count twice. Whether a PDF keeps `userData` is not known and nothing depends on it.
