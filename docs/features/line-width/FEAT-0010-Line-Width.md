---
type: "[[feature]]"
id: FEAT-0010
title: "A Line width choice with every Supernote pen size, plus two thinner ones"
status: planned
phase:
owner: user:edwin
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\"", "Edwin, 2026-12-16, in chat: \"In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width.\""]
goal: "The guides screen and the fan screen let the user draw the guides at any Supernote pen size from 0.1 to 2.0, or at two thinner sizes, 0.05 and 0.075, and the plugin recognises its own lines by their tag instead of by the thinnest pen."
requirements: []
tasks: ["[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]", "[[TASK-0079-Line-Width-Lists-Every-Pen-Size]]", "[[TASK-0080-Run-Line-Width-On-Device]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[RISK-0003-New-SDK-Calls]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
---

# A Line width choice with every Supernote pen size, plus two thinner ones

## Goal
Planned for 1.3.0 (Edwin, 2026-12-17, cockpit card 99d4db789a1d). The build order across all of 1.3.0 is in the plan of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]: this feature comes after the fixes and [[FEAT-0012-Guide-Lines-Carry-A-Tag]], and before [[FEAT-0009-Panel-Edges-From-Several-Layers]].

The user can choose how wide the guide lines are drawn, from the same sizes the Supernote's pens offer (0.1 to 2.0), plus two sizes thinner than any pen: 0.05 and 0.075. Each size is drawn as wide on the page as the Supernote pen of that size. The list is the shared standard of Edwin's drawing plugins, version 2. It lives in supernote-plugins-common ADR-0001, and [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]] links to it. Because guides may now be as wide as a user's own lines, the plugin stops relying on the thinnest pen to know its own lines and uses the tag every guide gets from [[TASK-0073-Guide-Lines-Carry-A-Tag]].

> [!quote] As requested (Edwin, 2026-12-16)
> Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).

> [!quote] The sizes (Edwin, 2026-12-16, in chat)
> In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width.

## What happens today
- **Every guide is drawn at pen width 100**, about 1 page pixel, thinner than the thinnest Supernote pen (0.1, 2 px). The horizon is 200 when the Horizon row is on Thick (`GUIDE_WIDTH`, `HORIZON_WIDTH_THICK` in `src/marks.ts`). The fan screen and the three draw calls in `App.tsx` pass `PEN_WIDTH_MIN` (100).
- **The width is how the plugin knows its own lines.** `isPluginGuide` in `src/marks.ts` accepts a line of width 100 or 200 in black, dark grey or light grey. Three places use it: "Old guides: Replace" removes such lines (`guideElementsToRemove`), the panel search skips them (`pageStrokeKind`), and the lasso skips them as marks (`readMarks`, `markCentre`). README line 35 tells the user this.
- **The other plugins.** Figure Guides has a "Line width" row: Thin 100, Medium 200, Thick 300. Tone Fill's "Size" row sets line width and spacing together. Layer Tools draws no lines.

## Scope
In scope:
1. **A "Line width" row on the guides screen and the fan screen.** It shows the chosen size, for example "0.05", and a tap opens a "Line width" sub-page that lists every size, thinnest first, with a tick on the chosen one, like the "Layer" and "Panel edges" pages. A tap picks a size and goes back. Fourteen sizes do not fit one row of buttons, so the row is not a set of buttons.
2. **The sizes and how wide each is drawn.** The labels are the Supernote's own (0.1, 1.0, 1.5), plus 0.05 and 0.075. Each size is drawn at the measured pixel width of the Supernote pen of that size, times 96 pen units a pixel (`PEN_UNITS_PER_PX`). The measured widths are used rather than 1150 × size, because the thin pens are drawn wider than their number (ADR-0001, "Measured").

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

3. **It starts on 0.05**, today's guide width, so guides look as they do in 1.2.0. The choice is remembered while the plugin runs.
4. **Every guide line uses the chosen size**: straight and curved guides, verticals, the floor grid and the fan.
5. **The horizon.** With "Horizon: Thick" the horizon is drawn one size step wider than the lines: 0.075 with 0.05 lines, 0.1 with 0.075 lines, and so on. With 2.0 lines it stays at 2.0 and differs only by its darker shade. With "Horizon: Thin" it has the line width. Edwin's earlier answer on card 6689fa2a51b5 ("One step wider: A fourth width above Thick, only for the horizon") is now carried by the size list itself: there is always a wider size, except at 2.0, and no extra width is needed. At the start value the Thick horizon becomes 144 units (0.075), a little thinner than today's 200.
6. **The plugin's own lines are known by their tag** (`pg1|…` in `userData`, [[TASK-0073-Guide-Lines-Carry-A-Tag]]), at any of these widths:
   - "Old guides: Replace" removes tagged lines; TASK-0073 already does this.
   - The panel search skips tagged lines as walls (`pageStrokeKind`).
   - The lasso skips tagged lines as marks. `getLassoGeometries` gives no `userData`, so marks are matched against `getLassoElements`, as Figure Guides does in `readLassoMarks` ([[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]).
7. **Untagged lines keep today's rule**: width 100 or 200 in a guide colour, so guides drawn by 1.2.0 and earlier are still removed by Replace and skipped as marks. None of the new unit values is added to it. 144 (0.075), 192 (0.1) and every wider size are recognised only by the tag, so a user's own line at those widths is never mistaken for a guide. 100 (0.05) is in both: a tagged 0.05 guide is known by its tag, and an untagged line at 100 still by the old rule.
8. README: the paragraph under the marks ("The plugin draws its guides in the thinnest pen width…") and the "Line colour" sentence are rewritten for the tag; a "Line width" bullet is added, and the "Horizon" bullet says Thick is one size wider.

Out of scope:
- Changing Figure Guides, Tone Fill or Layer Tools. Their follow-ups are listed in ADR-0001 and are done in sessions in their own repositories.
- Dropping the pen rule for untagged lines. [[TASK-0073-Guide-Lines-Carry-A-Tag]] leaves that open for Edwin.
- A width per kind of line (for example thinner verticals).
- The shared docs repo supernote-plugins-common, which now holds the standard and the device facts (Edwin, 2026-12-16, cockpit card 5d3e9fb4be70). It was set up outside this feature.

## Assumptions
- **Where the row goes.** After "Line colour" and before "Horizon", on both screens, so the style rows sit together.
- **One more row on the compact screen.** The guides screen fits about nine rows in 1075 of 1365 units ([[FEAT-0004-Guides-Screen-Redesign]], build 1.1.10). A tenth row may push the last rows below the fold, where "▼ More below" shows. That is the existing behaviour for a long list, so no row is removed.
- **0.075 at 144 units.** A pen width of 144 is above the SDK's minimum of 100. Whether the Supernote draws it visibly between 0.05 and 0.1 is not known; the device check compares them.

## Open questions
All are answered; Edwin's words are under "Decision record".
1. **How does "Horizon: Thick" behave when the lines are already Thick?** Answered on card 6689fa2a51b5: one step wider. With the size list this is one size step, and 2.0 stays at 2.0 (Scope item 5).
2. **Where should the shared standard live?** First answered on card 21b72c6528d1: a full, identical copy in every plugin repository. Replaced on cockpit card 5d3e9fb4be70 (2026-12-16): the standard lives in supernote-plugins-common ADR-0001, and this repository's ADR-0001 links to it instead of holding a copy.
3. **Should Tone Fill's Size row follow the standard?** Answered on card 21b72c6528d1: no, Tone Fill keeps its Size row.
4. **Which widths does the Line width choice offer?** Answered in chat on 2026-12-16: every pen size, with 0.05 and 0.075 added. This replaces Thin, Medium and Thick (100, 200, 300).

## Acceptance
- The guides screen and the fan screen show a "Line width" row that reads "0.05" when the screen first opens. Tapping it opens a list of the fourteen sizes, 0.05 to 2.0, with a tick on the chosen one.
- With 0.05 the guides look as in 1.2.0.
- A guide drawn at a size from 0.1 to 2.0 is as wide on the page as a line drawn with the Supernote pen of that size, side by side.
- 0.075 is visibly wider than 0.05 and thinner than 0.1.
- With "Horizon: Thick" the horizon is one size wider than the lines, and at 2.0 the same width.
- Drawing again with "Old guides: Replace" removes guides of any size drawn by this build, and removes untagged guides drawn by 1.2.0.
- A lasso that holds marks and wide guides from an earlier draw reads only the marks.
- A wide guide on a layer ticked under "Panel edges" does not split the panel.
- A line of the user's in grey at any pen size from 0.1 up, with no tag, is read as a mark and is never removed by Replace.

## Verification
Not built yet. [[TST-0010-Line-Width-On-Device]] is the acceptance check; [[TST-0001-Geometry-Unit-Tests]] (`npm test`) covers the pure parts.

## Spec-ambiguity check (2026-12-16)
- Terms: "pen size" is the number the Supernote's pen menu shows (0.1 to 2.0); the pen width the SDK takes is in units of 1/96 page pixel. ADR-0001 lists both for each size.
- Observable: the acceptance lines compare guides with pen lines of the same size on the page, and name lines removed or kept.
- Bounded: other repositories, per-line widths, dropping the old pen rule and a common plugin area are out of scope.
- Verifiable: [[TST-0010-Line-Width-On-Device]] is written.
- Conflicts: the README's promise that guides are always the thinnest pen, and RISK-0005's mitigation that recognises guides by pen, both change. See Impact.
- No requirement note is made, as in the other features of this project.
- Sibling search: no earlier issue about line width or thickness (searched `docs/issues/` for "width", "thick", "thin").

## Impact
Checked: [[FEAT-0004-Guides-Screen-Redesign]] (`doing`) with [[TASK-0073-Guide-Lines-Carry-A-Tag]] (`backlog`), [[TASK-0064-Old-Guides-Row-Replace-Or-Keep]], [[TASK-0065-Compact-Guides-Screen-Old-Guides-First]] and its open question 1 on black guides; [[FEAT-0006-Panels-Drawn-On-The-Page]] (`pageStrokeKind`); [[FEAT-0009-Panel-Edges-From-Several-Layers]]; [[RISK-0005-Drawing-On-A-Users-Layer]]; [[RISK-0003-New-SDK-Calls]]; README lines 33 to 35 and the "Line colour" and "Horizon" bullets. Tensions:
- **The width is how the plugin finds its own lines (material).** Every new size except 0.05 breaks Replace, the panel search and the lasso unless the lines carry a tag. This feature therefore depends on [[TASK-0073-Guide-Lines-Carry-A-Tag]], which is planned for 1.3.0 under [[FEAT-0012-Guide-Lines-Carry-A-Tag]] and not yet built. It must land first.
- **The lasso has no tags.** TASK-0073's notes say the lasso goes on using the pen because `getLassoGeometries` gives no `userData`. With wide guides that is not enough: a wide guide inside the lasso would be read as a mark. [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] reads `getLassoElements` as well. TASK-0073 itself is not edited.
- **Guides can now be as wide as the user's own lines.** From 0.1 up a guide is as wide as a pen line, so only the tag and the colour tell them apart. The tag rules this out for recognition, but a user looking at the page may not.
- **README promises the thinnest pen.** Line 35 becomes false for every size but 0.05 and is rewritten.
- **RISK-0005's mitigation names the pen.** With this feature the tag comes first and the pen only for untagged lines.
- **FEAT-0004 open question 1 (black guides) is not reopened.** Untagged black lines at width 100 are still taken for guides, as Edwin decided on 2026-12-12.
- **The Thick horizon at the start value gets thinner.** 0.075 (144 units) in place of 200. Visible on the device; TST-0010 looks at it.
- **One more row on the compact screen.** See Assumptions.
- **Phases.** No active phase; nothing depends on PHASE-999.

## Risks
- [[RISK-0003-New-SDK-Calls]]: `getLassoElements` is new to this plugin. Figure Guides uses it on the device and falls back to the geometries when it fails; the same fallback is planned.
- [[RISK-0005-Drawing-On-A-Users-Layer]]: Replace now trusts the tag first.
- Risk scan: a new configuration surface (the row and its sub-page) and a contract shared with other repositories (ADR-0001) apply, and are covered above. Wide lines may take longer for the Supernote to draw; the device run notes the draw time at 2.0. No new dependency, environment variable, artifact path or licence exposure.

## Links
- Decision: [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]
- Plan: `docs/features/line-width/plan/PLAN.md`
- Tasks: [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]], [[TASK-0079-Line-Width-Lists-Every-Pen-Size]], [[TASK-0080-Run-Line-Width-On-Device]]
- Tests: [[TST-0010-Line-Width-On-Device]], [[TST-0001-Geometry-Unit-Tests]]
- Code: `src/marks.ts` (`GUIDE_WIDTH`, `HORIZON_WIDTH_THICK`, `isPluginGuide`, `readMarks`), `src/plan.ts` (`horizonWidth`, `ROW_DESCRIPTIONS`, `guidesRows`, `FAN_ROWS`, `pageStrokeKind`, `markCentre`), `src/guides.ts` (`paintGuides`, `paintCurves`), `src/supernote.ts` (`PEN_WIDTH_MIN`, `readLassoShapes`), `src/pixels.ts` (`PEN_UNITS_PER_PX`), `App.tsx`, `README.md`

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> 4 questions
> → Accept:
> 4. Line width (FEAT-0010): with the lines set to Thick, what should "Horizon: Thick" do? → One step wider: A fourth width above Thick, only for the horizon.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-16 (user:edwin)
> 2 questions
> → Accept:
> 1. Where should the shared line-width standard for all drawing plugins (Thin 100, Medium 200, Thick 300, starting on Thin, as Figure Guides has) be kept? → Copy in each repo: The full text in every plugin repo; each copy must be kept the same.
> 2. Should Tone Fill's "Size" row follow the line-width standard? → No, keep Size: Recommended. Size sets line width and spacing together, so it is not a pure line-width row. Outlines it draws use the three widths. — We might need more sizes though ... review and suggest.

> [!note] Decided in chat — 2026-12-16 (user:edwin)
> In general I think we should introduce new pen sizes 0.05 and 0.075 instead and allow all the pen sizes to be specified for the guides line width.
