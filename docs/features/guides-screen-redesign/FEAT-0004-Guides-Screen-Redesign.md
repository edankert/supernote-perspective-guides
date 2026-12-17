---
type: "[[feature]]"
id: FEAT-0004
title: "Redesigned guides screen: a form, more colours and a choice of layer"
status: doing
phase:
owner: user:edwin
created: 2026-12-10
updated: "2026-12-17"
source: ["Edwin, 2026-12-10: the 12-point list of changes to the guides screen, quoted under Goal", "Edwin, 2026-12-10, on the proposal: \"The default layer is a new layer or an existing layer called Guides (like now)\""]
goal: "The guides screen reads as a form, offers black as well as the two greys, lets the user pick or name the layer the guides go on, refuses notes without layers, and closes itself after a successful draw."
requirements: []
tasks: ["[[TASK-0029-Form-Layout-And-Controls]]", "[[TASK-0030-Choose-Or-Name-The-Layer]]", "[[TASK-0031-Run-Redesigned-Screen-On-Device]]", "[[TASK-0032-Supernote-Style-Screen-With-Descriptions]]", "[[TASK-0038-Recognition-Notes-And-PDF-Rows]]", "[[TASK-0048-Name-And-Description-Left-Controls-Right]]", "[[TASK-0049-One-Button-Style-And-One-Control-Width]]", "[[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]", "[[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]", "[[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]]", "[[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[FEAT-0002-Two-And-Three-Point]]", "[[FEAT-0003-Curved-Guides]]", "[[TASK-0011-Guides-On-Own-Layer]]", "[[TASK-0017-Guides-Stop-At-Template-Lines]]", "[[RISK-0003-New-SDK-Calls]]", "[[RISK-0005-Drawing-On-A-Users-Layer]]"]
---

# Redesigned guides screen: a form, more colours and a choice of layer

## Goal
The guides screen (the screen the "Draw guides" lasso button opens, `mode === 'guides'` in `App.tsx`) is rebuilt as a form: each label sits in a left column and its choices sit to the right on the same line. The user can draw in black as well as the two greys, choose which layer the guides go on or name a new one, and draw guides that ignore template lines. The screen closes by itself after a successful draw. Edwin listed the changes on 2026-12-10 and agreed the 12-point proposal below, with one change: the default layer is the existing "Guides" layer, or a new layer called "Guides" when the page has none.

> [!quote] As requested (Edwin, 2026-12-10)
> Now, on the perspective notes screen: 
> - Can we move to a form layout, label left, options right?
> - Number of lines suggest the widget to use
> - Line colour, can we support all the colours?
> - Lines: looks a bit boring, suggest
> - Two points : is this the right terminology
> - Stop at, needs a 3rd option not to stop at all
> - Can we either select the layer to add this to or capture this as a new layer and allow to specify the name?
> - Make sure to handle notes without layers (they cannot use this plugin)
> - Remove the "No panel" item since we are not sure, we need to check the template
> - When checking the template for the first time, remove the only the first time info.
> - Should we close this automatically after completion? 
> - Do we need the Draw button to take up the full width?

## Scope
In scope, numbered as in the agreed proposal:
1. **Form layout.** A fixed-width left column holds the labels. Each row's choices sit to the right of its label, on the same line.
2. **Draw button.** Normal width, lined up with the choices column, under the last row. It no longer spans the screen.
3. **Number of lines.** A stepper, "−  24  +", in steps of 4 from 4 to 96. It replaces the three buttons 12, 24 and 48. A slider was ruled out because sliders are hard to use on e-ink.
4. **Line colour.** "Black", "Dark grey" and "Light grey". The SDK's pen colours are black 0, dark grey 157, light grey 201 and white 254 (`PEN_COLOR` in `src/supernote.ts`). White is left out because it cannot be seen on a white page.
5. **Lines.** Two picture buttons in place of the words "Straight" and "Curved": a small fan of straight lines and a small fan of curved lines, each with a short caption under it. The pictures are small PNG files shipped inside the plugin. No new library.
6. **Type.** The row now called "Two points" is renamed "Type". Its choices are "2-point" (today's "Two directions") and "4-point" (today's "Both ends"). It shows in the same cases as today.
7. **Stop at.** A third choice, "Don't stop": the guides fill the panel or the page and do not stop at any lines. "Template lines" and "All layers below" stay.
8. **Layer.** A row lists the page's existing layers, read with `PluginFileAPI.getLayers` (each has `layerId`, `name`, `isCurrentLayer`, `isVisible`), plus "New layer…" with a field for its name. Each time the screen opens, the default is a layer called "Guides": the existing one if the page has it, otherwise a new layer of that name, as today. Drawing again removes only the plugin's own guides inside the panel, and only on the chosen layer.
9. **Notes without layers.** The screen says "This note has no layers, so Perspective Guides can't draw on it", and "Draw" is disabled. How such a note shows up in the `getLayers` answer is checked on the device first ([[TASK-0031-Run-Redesigned-Screen-On-Device]]).
10. **No panel sentence.** "No panel: drawing on the whole page." is removed from the screen. The screen says nothing about panels until the template has been read.
11. **Template message.** "Reading your template (only the first time)…" becomes "Reading your template…".
12. **Closing.** After a successful draw the plugin screen closes by itself. It stays open when something went wrong or a message needs reading.

Out of scope:
- The guides themselves. Which lines are drawn for a given set of marks does not change ([[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]]).
- White guides.
- Remembering the chosen layer between openings of the screen. The default is "Guides" every time.

## Assumptions
These readings are not spelled out in the agreed proposal. Each is the one the wording most directly supports. The implementer builds them unless Edwin says otherwise.
- **The fan screen.** The toolbar "Perspective" button's screen shares the "Number of lines" and "Line colour" rows with the guides screen (`options` in `App.tsx`). It gets the new stepper and the three colours too, but keeps its own layout, draws on "Guides" as today, and gets no layer row.
- **Remembered choices.** "Stop at", "Lines", "Spokes", "Type" and "Vertical lines" are remembered for as long as the plugin runs, as today. The line count opens at 24 and the colour at "Dark grey" each time, as today. Only the layer is reset to "Guides" on purpose.
- **Where "Stop at" shows.** It shows only when the lasso holds no drawn frame, as today. With "Don't stop" the plugin does not read the template at all, so "Reading your template…" never shows.
- **"No panel" text.** Only the "No panel" sentence goes. The sentence that gives a drawn frame's size ("Panel 800 × 600 px.") stays. The two unit tests in `__tests__/plan.test.ts` that expect the "No panel" sentence are updated.
- **The horizon.** The horizon stays dark grey whatever colour is chosen ([[TASK-0020-Always-A-Horizon-Line]]). With "Black" chosen, the horizon is lighter than the other guides.
- **Empty or repeated layer names.** "Draw" is disabled while "New layer…" is chosen and the name field is empty. A name the page already has draws on that existing layer instead of making a second layer with the same name.
- **Which lines are "the plugin's own".** A line counts as the plugin's when `isPluginGuide` in `src/marks.ts` says so: the thinnest technical pen (width 100) in one of the guide colours. Black (0) joins those colours. See the open question on black below.

## Open questions
These need Edwin. The work that does not depend on them is planned and can start.
1. **Black guides and black marks look the same to the plugin.** Today a line counts as a guide when it is drawn with the thinnest technical pen in dark or light grey. Adding black means a user's own black line drawn with that pen also counts as a guide. Two things follow: the plugin ignores it as a mark, and drawing again on the same layer may delete it. Options: (a) accept this, and say in the plugin's description that marks should not be drawn with the thinnest technical pen; (b) draw black guides one width step up, if the device has one, so they can be told apart; (c) drop black. Recommendation: (b) if [[TASK-0031-Run-Redesigned-Screen-On-Device]] finds a second technical pen width the user rarely picks, else (a). Until Edwin answers, [[TASK-0029-Form-Layout-And-Controls]] builds (a). [[RISK-0005-Drawing-On-A-Users-Layer]] holds the detail. **Answered 2026-12-12: the rule stays, the screen does not warn.** Edwin asked "Why is the Line colour black text there, is this not assured by allowing to select the layers and by allowing the user to select the layer of their guides?", then, on being offered a change to the rule, "The current functionality sounds to me like it is correct?", and on cockpit card 82977d401376 chose "Just remove the text". A line in the thinnest pen in black or either grey is still taken for a guide, and the README says so in one sentence.
2. **Closing hides the draw report.** The report (lines drawn, failures, total time, layer) is the only place the draw time shows. [[TST-0004-Curved-Guides-On-Device]] step 8 and [[RISK-0002-Line-Insert-Speed]] still need those times, and they have not been read yet. Options: (a) close anyway and time draws with a stopwatch; (b) close anyway, but run TST-0004 step 8 on 0.0.26 before this feature reaches the device; (c) keep the screen open when a "Show report" switch is on. Recommendation: (b). The plan builds the agreed behaviour (close after a successful draw) either way.
3. **PDF documents.** Today a PDF page has no layers, and the plugin draws on its current layer with `insertPageElements`, which works ([[TASK-0011-Guides-On-Own-Layer]]). Item 9 says notes without layers cannot use the plugin. Should PDFs be refused too, or keep drawing on the current layer with the layer row hidden? Recommendation: keep PDFs working as today, hide the layer row, and show "Guides go on the current layer of this document." The plan builds that until Edwin answers.

## Acceptance
- Every row on the guides screen has its label in a left column of fixed width and its choices on the same line to the right.
- "Draw" is normal width, lined up with the choices column, under the last row.
- "Number of lines" is a "−  n  +" stepper that moves in steps of 4 between 4 and 96 and opens at 24.
- "Line colour" offers "Black", "Dark grey" and "Light grey", and the guides are drawn in the chosen colour.
- "Lines" shows two picture buttons, a fan of straight lines and a fan of curved lines, each with a caption under it.
- The row that was "Two points" is labelled "Type" and offers "2-point" and "4-point", drawing what "Two directions" and "Both ends" drew.
- "Stop at" offers "Don't stop"; with it the guides fill the panel or page and cross template lines.
- The layer row lists the page's layers plus "New layer…" with a name field. "Guides" is chosen each time the screen opens, whether or not the page has that layer yet.
- Guides go on the chosen layer. A new layer gets the typed name. Drawing again removes only the plugin's guides inside the panel on that layer; the user's own strokes on that layer and guides on other layers stay.
- On a note with no layers, the screen says "This note has no layers, so Perspective Guides can't draw on it" and "Draw" is disabled.
- The screen never says "No panel: drawing on the whole page." and the template message reads "Reading your template…".
- After a successful draw the plugin screen closes by itself; after a failure or a message that needs reading, it stays open.
- From build 1.1.14 every row has the one-line text of the table in [[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]], the "Line colour" row shows one text for every colour, and the "Bend" button says "To vertical" where it said "To upright".

## What build 1.1.9 does
Build 1.1.9 (versionCode 68) adds an "Old guides" row, from [[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]. Edwin asked (2026-12-12): "currently the panel gets cleaned/erased before the new guide lines are added, can we have an option to not erase the panel, this would allow for interesting perspective guides to be created in the same panel/screen? Review and suggest". On cockpit card f4704cc39a7c he chose a new row "Old guides", and that Keep stays chosen while the plugin runs.
- The row offers Replace (the start value, as before) and Keep. With Keep nothing is removed before a draw, so new guides are added to the old ones in the same panel on the same layer. A later draw with Replace removes every set in the panel.
- It shows in notes with layers: on the guides screen after the Layer row, and on the fan screen as its last row. It does not show for a PDF or a note without layers.
- After a draw with Keep the screen stays open and says, for example, "Done. Kept 57 old guides in this panel. Close this screen to see the lines." Staying open is the implementer's choice, so that the line can be read. Edwin has not ruled on it.
- With Keep the fan screen no longer clears its "Guides" layer.
- Not yet tried on the device. It is one more thing for [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

## What build 1.1.10 does
Build 1.1.10 (versionCode 69) makes the guides screen compact, from [[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]. Edwin wrote on build 1.1.9 (2026-12-12): "Two issues on the guides page ... 1, it scrolls off the bottom and it is unclear that there is more detail below, 2. it should be at the top. I think we need to look at making the options smaller so more can fit onto the main screen. Review and suggest how to handle?" On cockpit card 30d7c9d8a125 he chose "One short line per row" and "Plain buttons" for the Lines row.
- "Old guides" is the first row on the guides screen and on the fan screen.
- Each row has one line of explanation of at most 85 characters, and the spacing is tighter. The long texts are in the README. All nine rows should fit: about 1075 of the 1365 units are used, worked out from the styles and a screenshot of build 1.1.9.
- The "Lines" row uses text buttons (Straight, Curved), like "Horizon". Its eight picture files under `assets/` are deleted.
- A line "▼ More below" shows over the bottom of any list that is longer than the screen and not scrolled to its end.
- While black is the line colour, the "Line colour" row showed a short warning in place of its usual line. This no longer holds: [[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]] (build 1.1.14) replaced it, and the row shows one text for every colour. Edwin, 2026-12-12, cockpit card 82977d401376: "Just remove the text".
- The "Old guides" line says "in this area", not "panel", because the fan screen has no panel.
- Not yet seen on the device: whether the nine rows fit and each text stays on one line is unchecked. The picture `docs/images/guides-screen.png` in the README still shows the old screen.

## What build 1.1.14 does
Build 1.1.14 (versionCode 73) rewords every row's line of explanation, removes the black warning and says "vertical" throughout, from [[TASK-0069-Row-Texts-Reworded-And-Vertical-Throughout]]. Edwin asked (2026-12-12): "Can you review the descriptions for each of these options? They sound a little strange I would for instance not mention 'the plugin' as part of these descriptions. Review carefully and suggest replacement texts." On cockpit card 9e5619491808 he chose "Yes, all as suggested" and added "But can we remove the specific black text ???", and chose "Vertical" as the one word for the screen. On card 82977d401376 he chose "Just remove the text". Both cards are answered and built; no cockpit card is open.
- Each of the twelve rows has a new one-line text of at most 83 characters, inside the 85-character limit. The texts are in the table of the task note and in `ROW_DESCRIPTIONS` in `src/plan.ts`.
- The "Line colour" row shows the same text for every colour. `BLACK_COLOUR_NOTE` and `rowDescription` are gone.
- The rule behind the warning is unchanged: a lassoed line in the thinnest pen in black or either grey is still skipped as a mark, and "Replace" removes such lines only on the guides layer. The README's "Line colour" bullet keeps one sentence about it ([[RISK-0005-Drawing-On-A-Users-Layer]]).
- The "Bend" button "To upright" is now "To vertical". The stored value in the code is still `'upright'`.
- Not seen on the device: whether each text stays on one line (the 85 limit comes from a screenshot of build 1.1.9). Edwin has not tried the build; it is one more thing for [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].

## Verification
[[TST-0005-Redesigned-Guides-Screen-On-Device]] is the acceptance check; [[TST-0001-Geometry-Unit-Tests]] (`npm test`) covers the pure parts in `src/plan.ts`.
- Full run, 2026-12-17: `npm test` 14 suites, 629 tests passed, 0 failed.
- On the device, 2026-12-17, release test of 1.2.0 (REL-0003): TST-0005 passes. Hand steps 7, 9, 19, 21, 23, 31, 32 and 33 passed; step 28 recorded the layer-limit error as the step asks. The result is in `docs/releases/ledgers/WORKING-supernote.json`. Edwin's findings during the run are filed for the next release: [[ISS-0008-Sub-Pages-Show-Close-As-Well-As-Back]], [[ISS-0009-New-Layer-Offered-When-The-Page-Has-No-Room]], [[ISS-0010-Fan-Screen-Stays-Open-After-A-Draw]], and the request on [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]].

## Spec-ambiguity check (2026-12-10)
- Terms: "notes without layers" can mean a `.note` page whose layer list is empty, or a PDF document, which has no layers. Open question 3.
- Observable: each of the 12 points names what the screen shows or does.
- Bounded: the guides' geometry is out of scope.
- Verifiable: [[TST-0005-Redesigned-Guides-Screen-On-Device]] is written.
- Conflicts: no requirements exist in this project. Three tensions with existing work are listed under "Impact" below.

## Impact
Checked: [[FEAT-0002-Two-And-Three-Point]] (`doing`), [[FEAT-0003-Curved-Guides]] (`doing`), their tasks that touch the screen or the layer ([[TASK-0011-Guides-On-Own-Layer]], [[TASK-0017-Guides-Stop-At-Template-Lines]], [[TASK-0018-Vertical-Lines-On-Off]], [[TASK-0023-Draw-Curves-And-Screen-Choices]]) and their acceptance checks. No `REQ-*` or `ADR-*` exists. Tensions:
- **A whole-layer clear would wipe a user's layer.** [[TASK-0011-Guides-On-Own-Layer]] clears the whole "Guides" layer with `clearLayerElements` when a draw has no panel. On a layer the user chose, that would delete their own drawing. This feature replaces the whole-layer clear with removing only the plugin's guides inside the area drawn, on every layer including "Guides".
- **Black guides look like marks.** See open question 1.
- **The draw report goes away.** [[TST-0003-Guides-From-Marks-On-Device]] and [[TST-0004-Curved-Guides-On-Device]] read draw times from the report, and TST-0004 names "Two points: Both ends" and "Two directions". Once this lands, those steps need the new names ("Type: 4-point", "Type: 2-point") and another way to read the time (open question 2).
- **The same files are still changing.** [[FEAT-0003-Curved-Guides]] has uncommitted changes to `App.tsx`, `src/plan.ts` and `src/guides.ts` on branch `curved-guides` (version 0.0.26). The probe code from [[TASK-0021-Probe-Curves-From-Straight-Pieces]] is also still in `App.tsx`. Committing 0.0.26 before starting [[TASK-0029-Form-Layout-And-Controls]] keeps the two changes apart.

## Risks
- [[RISK-0005-Drawing-On-A-Users-Layer]] (new): drawing on a layer the user picks may delete their own lines, a new layer may fail when the page is full, and a text field inside the plugin screen has not been tried on the device.
- [[RISK-0003-New-SDK-Calls]]: this feature makes layers with names the user types, and deletes elements on layers other than "Guides".
- The risk scan found nothing else. No new dependency: the pictures are PNG files in the existing `assets/` folder, which already ships the icon. No new setting outside the screen, no new artifact path, no slower step and no licence exposure.

## Links
- Plan: `docs/features/guides-screen-redesign/plan/PLAN.md`
- Tasks: [[TASK-0029-Form-Layout-And-Controls]], [[TASK-0030-Choose-Or-Name-The-Layer]], [[TASK-0031-Run-Redesigned-Screen-On-Device]]
- Tests: [[TST-0005-Redesigned-Guides-Screen-On-Device]], [[TST-0001-Geometry-Unit-Tests]]
- Code: `App.tsx`, `src/plan.ts`, `src/supernote.ts`, `src/marks.ts`, `assets/`

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> ISS-0008: the Layer and Panel edges pages show a ✕ next to the ‹, and you said only ‹ should show there. Should it be fixed now, or after the 1.2.0 release test?
> → Accept — option 1: After the test: Recommended. ISS-0008 stays open, and the release test carries on unchanged on 1.2.0. The fix goes into the next release with ISS-0007.
