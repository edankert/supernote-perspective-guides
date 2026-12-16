---
type: "[[feature]]"
id: FEAT-0010
title: "A Line width row, with widths shared by the drawing plugins"
status: planned
phase:
owner: user:edwin
created: 2026-12-16
updated: 2026-12-16
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
goal: "The guides screen and the fan screen get a Line width row with Thin, Medium and Thick, the same names and pen widths Figure Guides uses, and the plugin recognises its own lines by their tag instead of by the thinnest pen."
requirements: []
tasks: ["[[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]]", "[[TASK-0079-Line-Width-Row-Thin-Medium-Thick]]", "[[TASK-0080-Run-Line-Width-On-Device]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0004-Guides-Screen-Redesign]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[RISK-0003-New-SDK-Calls]]", "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"]
---

# A Line width row, with widths shared by the drawing plugins

## Goal
The user can choose how wide the guide lines are drawn: Thin, Medium or Thick. The names and pen widths are the ones Figure Guides already offers, recorded for all of Edwin's drawing plugins in [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]. Because a guide may now be drawn in any of those widths, the plugin stops relying on the thinnest pen to know its own lines, and uses the tag every guide gets from [[TASK-0073-Guide-Lines-Carry-A-Tag]].

> [!quote] As requested (Edwin, 2026-12-16)
> Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).

## What happens today
- **Every guide is drawn in the thinnest pen, width 100.** The horizon is 200 when the Horizon row is on Thick (`GUIDE_WIDTH`, `HORIZON_WIDTH_THICK` in `src/marks.ts`). The fan screen and the three draw calls in `App.tsx` pass `PEN_WIDTH_MIN` (100).
- **The width is how the plugin knows its own lines.** `isPluginGuide` in `src/marks.ts` accepts a line of width 100 or 200 in black, dark grey or light grey. Three places use it: "Old guides: Replace" removes such lines (`guideElementsToRemove`), the panel search skips them (`pageStrokeKind`), and the lasso skips them as marks (`readMarks`, `markCentre`). README line 35 tells the user this.
- **The other plugins.** Figure Guides has a "Line width" row: Thin 100, Medium 200, Thick 300, starting on Thin. Tone Fill has no line-width row; its "Size" row sets line width and spacing together (about 1, 2 or 4 pixels). Layer Tools draws no lines.

## Scope
In scope:
1. **A "Line width" row** on the guides screen and on the fan screen, with Thin, Medium and Thick, drawn as pen widths 100, 200 and 300 (ADR-0001). It starts on Thin, so guides look as they do today. Its one-line description is Figure Guides' text: "How wide the guides are drawn. Thin stays out of the way of the drawing." (71 characters).
2. **Every guide line uses the chosen width**: straight and curved guides, verticals, the floor grid and the fan.
3. **The horizon stays one step wider when the Horizon row is on Thick**: Thin lines get a Medium horizon (200, as today), Medium lines a Thick horizon (300), and Thick lines a horizon at 400. That fourth width is this plugin's horizon only; it is not offered in the row and is not one of the shared widths ([[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]). Edwin chose this on 2026-12-16 (open question 1). The SDK documents no upper limit on `penWidth`, and Tone Fill already draws Coarse lines at about 384 on the device, so 400 is expected to work; the device run confirms it.
4. **The plugin's own lines are known by their tag** (`pg1|…` in `userData`, [[TASK-0073-Guide-Lines-Carry-A-Tag]]), at any width:
   - "Old guides: Replace" removes tagged lines; TASK-0073 already does this.
   - The panel search skips tagged lines as walls (`pageStrokeKind`).
   - The lasso skips tagged lines as marks. `getLassoGeometries` gives no `userData`, so marks are matched against `getLassoElements`, as Figure Guides does in `readLassoMarks` (`supernote-figure-guides/src/supernote.ts`).
5. **Untagged lines keep the old rule.** A line of width 100 or 200 in a guide colour with no tag is still treated as a guide, so guides drawn by 1.2.0 and earlier are still removed by Replace and skipped as marks. The pen rule is not widened to 300 or 400: Medium and Thick guides and the 400 horizon are known only by their tag, so a user's own line at 300 or 400 is never mistaken for a guide. Every build that draws those widths also writes the tag.
6. README: the paragraph under the marks ("The plugin draws its guides in the thinnest pen width…") and the "Line colour" sentence are rewritten for the tag; a "Line width" bullet is added.

Out of scope:
- Changing Figure Guides, Tone Fill or Layer Tools. Their follow-ups are listed in ADR-0001 and are done in their own repositories.
- Dropping the pen rule for untagged lines. [[TASK-0073-Guide-Lines-Carry-A-Tag]] leaves that open for Edwin.
- A width per kind of line (for example thinner verticals).

## Assumptions
- **The row is remembered while the plugin runs**, like Horizon and the other style rows. Line colour and Number of lines reset each time the screen opens; Line width does not.
- **Where the row goes.** After "Line colour" and before "Horizon", on both screens, so the three style rows sit together.
- **One more row on the compact screen.** The guides screen fits about nine rows in 1075 of 1365 units ([[FEAT-0004-Guides-Screen-Redesign]], build 1.1.10). A tenth row may push the last rows below the fold, where "▼ More below" shows. That is the existing behaviour for a long list, so no row is removed.

## Open questions
All three were answered by Edwin on 2026-12-16; his words are under "Decision record".
1. **How does "Horizon: Thick" behave when the lines are already Thick?** Options: (a) the horizon is one step wider than the lines, up to Thick, so at Thick it is only darker; (b) the horizon may go one step beyond the standard (400) at Thick; (c) the Horizon row loses Thick and Thin and the horizon always uses the line width, darker. Recommendation was (a). **Answered 2026-12-16: (b), "One step wider: A fourth width above Thick, only for the horizon."** The value is 400, one step of 100 above Thick. Scope item 3 and [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]] follow.
2. **Where should the shared standard live?** Options: (a) the full text in ADR-0001 here, and each other plugin records its own ADR that points to it; (b) a reference note in the Layer Tools repository beside its REF-0001 on tags, the existing home of cross-plugin conventions, with each plugin's ADR pointing to it; (c) a copy of the same reference note in each repository. Recommendation was (b). **Answered 2026-12-16: (c), "Copy in each repo: The full text in every plugin repo; each copy must be kept the same."** ADR-0001 is this repository's copy; its version line and the same-session rule keep the copies the same. The other repositories' copies are follow-ups there.
3. **Should Tone Fill's Size row follow the standard?** Its Fine, Medium and Coarse set the line width (about 1, 2 and 4 pixels) and the spacing together, so it is not a pure line-width row. Options: (a) leave Size as it is, outside the standard; (b) map its widths to 100, 200 and 300, which makes Coarse tone lighter; (c) add a separate Line width row to Tone Fill. Recommendation: (a). The standard is for rows that set only how wide lines are. **Answered 2026-12-16: (a), "No, keep Size".** Edwin added that Tone Fill may need more sizes; that review happens in the Tone Fill repository.

## Acceptance
- The guides screen and the fan screen show a "Line width" row with Thin, Medium and Thick, starting on Thin.
- With Thin the guides look as in 1.2.0. With Medium and Thick every guide line is visibly wider; the device's `getElements` reports pen widths 200 and 300.
- With "Horizon: Thick" the horizon is one step wider than the lines: 200, 300 or 400 for Thin, Medium or Thick lines. The device accepts 400.
- Drawing again with "Old guides: Replace" removes Medium and Thick guides drawn by this build, and removes untagged guides drawn by 1.2.0.
- A lasso that holds marks and Thick guides from an earlier draw reads only the marks.
- A Thick guide on a layer ticked under "Panel edges" does not split the panel.
- A line of the user's drawn at width 300 in grey, with no tag, is read as a mark and is never removed by Replace.

## Verification
Not built yet. [[TST-0010-Line-Width-On-Device]] is the acceptance check; [[TST-0001-Geometry-Unit-Tests]] (`npm test`) covers the pure parts.

## Spec-ambiguity check (2026-12-16)
- Terms: "thickness" is the pen width the SDK takes (`penWidth`, at least 100; 96 units draw about one page pixel). "Standardised across the plugins" is read as: the same row name, choice names, pen widths and description in every plugin that has a line-width row. ADR-0001 states it.
- Observable: the acceptance lines name widths on the page and lines removed or kept.
- Bounded: other repositories, per-line widths and dropping the old pen rule are out of scope.
- Verifiable: [[TST-0010-Line-Width-On-Device]] is written.
- Conflicts: the README's promise that guides are always the thinnest pen, and RISK-0005's mitigation that recognises guides by pen, both change. See Impact.
- No requirement note is made, as in the other features of this project.
- Sibling search: no earlier issue about line width or thickness (searched `docs/issues/` for "width", "thick", "thin").

## Impact
Checked: [[FEAT-0004-Guides-Screen-Redesign]] (`doing`) with [[TASK-0073-Guide-Lines-Carry-A-Tag]] (`backlog`), [[TASK-0064-Old-Guides-Row-Replace-Or-Keep]], [[TASK-0065-Compact-Guides-Screen-Old-Guides-First]] and its open question 1 on black guides; [[FEAT-0006-Panels-Drawn-On-The-Page]] (`pageStrokeKind`); [[FEAT-0009-Panel-Edges-From-Several-Layers]]; [[RISK-0005-Drawing-On-A-Users-Layer]]; [[RISK-0003-New-SDK-Calls]]; README lines 33 to 35 and the "Line colour" and "Horizon" bullets. Tensions:
- **The width is how the plugin finds its own lines (material).** Any width other than 100 and 200 breaks Replace, the panel search and the lasso unless the lines carry a tag. This feature therefore depends on [[TASK-0073-Guide-Lines-Carry-A-Tag]], which is `backlog` under FEAT-0004 and not yet built. It must land first.
- **The lasso has no tags.** TASK-0073's notes say the lasso goes on using the pen because `getLassoGeometries` gives no `userData`. With wider guides that is not enough: a Thick guide inside the lasso would be read as a mark and change the vanishing points. [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]] reads `getLassoElements` as well. This changes TASK-0073's stated reading of marks; TASK-0073 itself is not edited.
- **README promises the thinnest pen.** Line 35 says "The plugin draws its guides in the thinnest pen width… That is how it recognises its own lines". It becomes false for Medium and Thick and is rewritten.
- **RISK-0005's mitigation names the pen.** "Remove only lines that `isPluginGuide` accepts". With this feature the tag comes first and the pen only for untagged lines. A line is added to the risk.
- **FEAT-0004 open question 1 (black guides) is not reopened.** Untagged black lines at width 100 are still taken for guides, as Edwin decided on 2026-12-12.
- **One more row on the compact screen.** See Assumptions.
- **Phases.** No active phase; nothing depends on PHASE-999.

## Risks
- [[RISK-0003-New-SDK-Calls]]: `getLassoElements` is new to this plugin. Figure Guides uses it on the device and falls back to the geometries when it fails; the same fallback is planned. A line is added to the risk.
- [[RISK-0005-Drawing-On-A-Users-Layer]]: Replace now trusts the tag first. A line is added to the risk.
- Risk scan: a new configuration surface (the row) and a contract shared with other repositories (ADR-0001) apply, and are covered above. No new dependency, environment variable, artifact path, runtime increase or licence exposure.

## Links
- Decision: [[ADR-0001-Line-Widths-Shared-By-The-Drawing-Plugins]]
- Plan: `docs/features/line-width/plan/PLAN.md`
- Tasks: [[TASK-0078-Marks-And-Panel-Edges-Skip-Tagged-Guides]], [[TASK-0079-Line-Width-Row-Thin-Medium-Thick]], [[TASK-0080-Run-Line-Width-On-Device]]
- Tests: [[TST-0010-Line-Width-On-Device]], [[TST-0001-Geometry-Unit-Tests]]
- Code: `src/marks.ts` (`GUIDE_WIDTH`, `HORIZON_WIDTH_THICK`, `isPluginGuide`, `readMarks`), `src/plan.ts` (`horizonWidth`, `ROW_DESCRIPTIONS`, `guidesRows`, `FAN_ROWS`, `pageStrokeKind`, `markCentre`), `src/guides.ts` (`paintGuides`, `paintCurves`), `src/supernote.ts` (`PEN_WIDTH_MIN`, `readLassoShapes`), `App.tsx`, `README.md`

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
