---
type: "[[feature]]"
id: FEAT-0002
title: "Two- and three-point perspective"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: "2026-12-17"
source: ["Edwin, 2026-12-09: \"Mark it as done, I have reviewed. Next steps\""]
goal: "The user places vanishing points on the page and the plugin draws 1-, 2- or 3-point perspective guides from them."
requirements: []
tasks: ["[[TASK-0006]]", "[[TASK-0007]]", "[[TASK-0008]]", "[[TASK-0009]]", "[[TASK-0010]]", "[[TASK-0011]]", "[[TASK-0012]]", "[[TASK-0013]]", "[[TASK-0014]]", "[[TASK-0015]]", "[[TASK-0016]]", "[[TASK-0017]]", "[[TASK-0018]]", "[[TASK-0019]]", "[[TASK-0020]]", "[[TASK-0021]]"]
verification_waiver: "Edwin, 2026-12-17, after TST-0003 step 10 failed in the release test of 1.2.0 (the guides stop at the X's crossbar, ISS-0007, left open): \"We have created an issue associated with TST-0003 step 10, so mark as failed but the feature can now be marked done.\" TST-0003 stays a fail in the ledger until ISS-0007 is fixed and the check is run again."
waiver_expires: 2027-03-17
release: ""
acceptance_exception: ""
acceptance: ""
design: ""
reviewed_by: ["independent-reviewer (claude-opus-5-5, fresh context, reviewer 1)", "independent-reviewer (claude-opus-5-5, fresh context, reviewer 2)", "independent-reviewer (claude-opus-5-5, fresh context, round 2)"]
review_date: 2026-12-17
review_verdict: approved
review_round: 2
related: ["[[FEAT-0001-One-Point-Prototype]]", "[[FEAT-0003-Curved-Guides]]", "[[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]]"]
---

# Two- and three-point perspective

## Goal
The user places vanishing points on the page and the plugin draws 1-, 2- or 3-point perspective guides from them. The prototype ([[FEAT-0001-One-Point-Prototype]]) proved on a Supernote how a straight line is stored and how fast lines go in; this feature builds on that.

## Proposed direction (confirmed by Edwin, 2026-12-09 and 2026-12-10; see Decisions)
This is the recommendation given to Edwin on 2026-12-09. He has not confirmed it, so the tasks are ordered so that the parts that hold under any choice come first.
1. **Placing points by drawing marks.** The user draws marks with the device's shape tool, lassos them and taps the plugin's lasso button. A small circle is a point at its centre, on the page only. Two straight lines are a point where they cross, on or off the page. For 2-point, a horizon line plus one receding line per point.
2. **Off-page points.** The N lines are spread over only the angles that reach the target rectangle, instead of one every 360/N degrees.
3. **Panels.** A rectangle drawn with the shape tool, inside the lasso selection, limits the guide lines to that rectangle. The lasso's own bounding box is not the panel.
4. **A layer for guides.** Guides go on a layer of their own so they can be hidden or deleted together. Batch insert (`insertElements`) is tried for speed.
5. **Fish-eye** is a separate later feature, [[FEAT-0003-Curved-Guides]].

In scope as well, from the original scope: vertical lines for 1- and 2-point, and a third vanishing point for 3-point.

Out of scope: fish-eye perspective; dragging points on a picture of the page (Edwin chose marks on 2026-12-09). The toolbar "Perspective" button keeps drawing the prototype's fixed fan, but from [[TASK-0011-Guides-On-Own-Layer]] on it draws it the same fast way, onto the guides layer (Edwin agreed on 2026-12-09: "In that case, can you start building the rest please?").

## Scope
Earlier ideas, kept for the record:
- How the user places vanishing points. One option: draw small circles, lasso them and tap the plugin's lasso button, which reads their centres. Another: drag points on a preview inside the plugin screen.
- Vanishing points off the page, which 2-point perspective usually needs.
- Vertical lines for 1- and 2-point; a third vanishing point above or below the page for 3-point.

Options discussed with Edwin on 2026-12-09, after the prototype first drew on the device. Edwin asked: "how can we influence where the points go and what do we do with points off the screen and what do we do with having this for only a section of the screen (for a panel)?" and then "And how do we handle fish eye?". Nothing below is decided yet.
- Placing a point: the user draws marks with the device's own shape tool, lassos them and taps the plugin's lasso button. A small circle marks a point on the page; its centre is the vanishing point. Two straight lines mark a point anywhere, on or off the page: the plugin extends them, and where they cross is the vanishing point. A horizon line plus one receding line per point gives 2-point perspective. The other option is dragging points on a picture of the page inside the plugin screen (`generateNotePng`), with a margin around it for off-page points.
- Points off the page: the line maths already works for a point off the page, because each line is cut off at the edge. The problem is spacing. Lines go out every 360/N degrees, so a far-away point gets only one or two lines across the page. The fix is to spread the N lines over only the angles that reach the page or panel, or to space them evenly along its far edge.
- Panels: lasso a rectangle drawn with the shape tool, and cut the lines off at that rectangle instead of the page edge (`clipToPage` generalised to any rectangle). The lasso box itself is not the panel, because the lasso may also include vanishing-point marks outside it.
- What the prototype measured ([[TST-0002-Fan-Draws-On-Device]], 2026-12-09): inserting one line takes about 300–360 ms, so 48 lines take about 17 seconds. Undo removes one line per tap, so a fan cannot be undone in one step. A line drawn with the shape tool is stored as `straightLine` with two points, exactly like an inserted one, so marks the user draws can be read back as lines. Two ideas follow: draw guides on their own layer so they can be hidden or deleted together, and try `insertElements`, which takes many strokes in one call, to see whether it is faster.
- Fish-eye (curvilinear) perspective: moved to its own feature, [[FEAT-0003-Curved-Guides]], with the notes that were here.

## Acceptance
- On a Supernote, lassoing a small X (two short crossing lines) drawn with the shape tool and tapping "Draw guides" draws a one-point fan from the point where the X crosses, plus vertical lines, all ending at the page edges.
- Lassoing two straight lines that cross off the page and tapping "Draw guides" draws a fan from their crossing point in which every fan line crosses the page: the lines are spread over the angles that reach it. (A point gets about half again the "Number of lines" chosen, `FAN_LINES_FACTOR` in `src/perspective.ts`, so "every one of the chosen number" no longer applies as worded.)
- Lassoing a horizon line and two lines that cross it draws 2-point guides: the horizon, a fan from each crossing point, and vertical lines.
- Marks that give three points draw a fan from each of the three points.
- When the lasso also holds four lines that close into a rectangle, every guide line lies inside that rectangle. With two such frames in the lasso, each gets its own guides from the same points.
- Lassoing a frame that already holds guides, plus new marks, draws from the new marks only.
- The guides land on a layer of their own; hiding or deleting that layer in the device's layer panel removes all of them at once.
- Marks that give no point, or parallel lines, show a sentence saying what is wrong, and draw nothing. With "Lines" on "Straight", marks that give four or more points draw a fan from every point (on "Curved" they get the "Curved guides need one point" sentence): Edwin asked on 2026-12-10 why the plugin stops at three, and [[TASK-0015-Any-Number-Of-Points]] removed the limit and its message.
- `npm test` passes, with unit tests for reading marks, the rectangle clip, the line spreading and each guide set.

## Verification
TST-0003 was run on the tablet in the release test of 1.2.0 on 2026-12-17 and is recorded as a fail in `docs/releases/ledgers/WORKING-supernote.json`, because of step 10: the guides stop at the X's crossbar ([[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]], open, not fixed for now). Steps 2 to 8, 15 and 19 passed. Edwin accepted the failure and said the feature can be marked done; that is the `verification_waiver` above. `npm test` on 2026-12-17: 14 suites, 629 tests passed (local; CI run 50039268632 on aa0e26a was green with the same tests).

## Review

Round 1, 2026-12-17: two independent reviewers, each in a fresh context, on packet review-packet-FEAT-0002-r1 (code range e3ed3dc..v1.2.0, about 10,000 lines shared with the features released alongside). Combined verdict: **changes-requested**.

| # | Criterion | Combined verdict | Evidence |
|---|---|---|---|
| 1 | One-point fan from a lassoed X | holds (both) | Ledger: TST-0003 step 2 passed on 1.2.0; TST-0013 "TST-0003.2" |
| 2 | Off-page crossing: every one of the chosen number of lines crosses the page | holds for upright points (reviewer 1); partly checked (reviewer 2) | Breaking `fanOverRect` failed 9 tests. A point gets about 1.5 times "Number of lines" (`FAN_LINES_FACTOR`), so "the chosen number" did not match the code |
| 3 | 2-point guides from a horizon and two crossing lines | holds; the device fail is waived | TST-0013 "TST-0003.10"; tablet step 10 failed on ISS-0007, under the waiver |
| 4 | Three points, three fans | holds on the computer (reviewer 2) | TST-0013 "TST-0003.18" |
| 5 | Guides stay inside one or two drawn frames | holds on the computer (reviewer 2) | TST-0013 "TST-0003.11" to ".13" |
| 6 | A frame with guides plus new marks draws from the new marks only | holds (both) | Making `isPluginGuide` always false failed 11 and 18 tests |
| 7 | Guides on their own layer; hiding or deleting it removes them | holds; hiding rests on Edwin's report only | Ledger: step 8 seen by the agent; steps 3 to 7 Edwin's report |
| 8 | No point, parallel lines or **more than three points** give a sentence and draw nothing | **refuted** for more than three points (both) | `readMarks` on four X marks returns 4 points and draws. [[TASK-0015-Any-Number-Of-Points]] removed that limit at Edwin's request on 2026-12-10, and the criterion was never updated |
| 9 | `npm test` passes | holds for the suites run (both) | 365 and 416 tests in targeted runs; the note recorded no dated full run |
| T3 | TST-0003 fails when its behaviour breaks | holds (reviewer 2) | The guard breaks failed device-check tests too |

Fixed after round 1, in the notes only:
- **Criterion 8** now says four or more points each get a fan, as TASK-0015 built at Edwin's request. TASK-0006's evidence line notes the later change.
- **Criterion 2** now says every fan line crosses the page, and that a point gets about half again the chosen number.
- **Verification** records a full `npm test` run: 14 suites, 629 tests, 2026-12-17.
- **Stale wording:** the "Proposed direction" and "Points off the page" headings now say they were decided, and TST-0003's "Not this check" no longer calls the off-page third point an open question.

Not changed:
- **The waiver's scope.** QUALITY.md describes a waiver for "a docs-only or config-only change"; this one waives a behaviour fail. It is recorded as the rule asks, and Edwin decided it.
- **TST-0003's step-to-test table** cites test names with older step numbers, such as "TST-0003.2 (step 6, …)". The names come from the 67-step run sheet; the `TST-0003.N` part matches.
- **Circles still read as points** in `readMarks`, though the Decisions section says marks are straight lines. That is extra input the plugin accepts, not a criterion.

Round 2, 2026-12-17: one independent reviewer in a fresh context, on packet review-packet-FEAT-0002-r2 (notes only; no source change since a54b93b). Verdict: **approved**. Criterion 8 is **fixed**: four or more points draw (`marks.test.ts` "reads four points without an error", `guides.test.ts` "four points … a fan from each"); no point and parallel lines still give a sentence. Criterion 2 is **fixed**: `FAN_LINES_FACTOR = 1.5`, and every drawn fan line is clipped to the page and kept only if part of it is on the page. 41 targeted tests passed. Its note that criterion 8 holds only with "Lines" on "Straight" is now in the criterion.

## Prior art (searched 2026-12-09)
- OverDraw (https://github.com/dheerajshenoy/OverDraw, GPL-3.0, created 2026-12-07) is a Supernote plugin with 34 patterns. One is a "Perspective Grid" with fixed points: one at the page centre, or two at the left and right page edges, with lines every 15 degrees. Its points cannot be placed, go off the page or form 3-point perspective. Its README says undo does not remove a pattern, so it advises a spare layer. Its code is GPL-3.0, so none of it is copied here.
- No other Supernote plugin draws perspective guides. Templates (supernotetemplates.com, reMarkable's built-in ones) have their points fixed. Atelier, Supernote's drawing app, has no perspective guides.
- Worth considering later, from desktop drawing apps: snapping a stroke toward the nearest vanishing point (Clip Studio Paint, Procreate, Krita); this likely needs stroke events the plugin SDK may not offer. Also a "fixed" third point that makes its lines parallel.

## Decisions
Edwin answered both open questions on 2026-12-09 (recorded in [[TASK-0006-Vanishing-Points-From-Marks]], Decision record):
- Points are placed by drawing marks with the shape tool and lassoing them. Dragging points on a picture of the page is not built.
- A third, off-page vanishing point comes from two lines steeper than 45 degrees. When the marks fit more than one reading, the plugin screen asks.
- Every mark is a straight line, because the Supernote's shape tool only draws lines (Edwin, 2026-12-09). A small X (two short crossing lines) marks a point on the page. Four lines closing into a rectangle mark a panel. Two longer lines meeting off the page still mark an off-page point ([[TASK-0014-Marks-From-Lines-Only]]).
- Multiple frames on one page: each frame is lassoed with its own marks and rectangle. Several rectangles in one lasso share one set of points. Lines the plugin drew are ignored as marks.

## First use on the device (Edwin, 2026-12-10, version 0.0.11)
Edwin: "It works but it seems if I try again the previous lines disappear ... not sure if this is a good thing yet, it might be but it would not allow to setup the points for each individual panel. Also, I cannot do 4 point yet, which would make sense and should be possible, why would we limit, we just draw the lines from that point? How do we now mark the points off the screen? Also, I normally have my template with the boxes ... can we not look at all the underlying layers and if there is a line or mark, the line cannot cross?"
- Redrawing removes the earlier guides because his marks had no four-line frame, so the draw covered the whole page and cleared the whole "Guides" layer. With a drawn frame, only that frame's guides are replaced.
- More than three points: allowed from [[TASK-0015-Any-Number-Of-Points]].
- Panels from the template's boxes, and guides that stop at the first line they meet: proposed to Edwin on 2026-12-10 and waiting on his answers (see Open questions).

## Template panels (Edwin, 2026-12-10)
Edwin answered both questions on 2026-12-10: "1. option, template only or all the layers underneath. 2. yes".
- Guides stop at the first line they meet. A setting on the plugin screen chooses what counts as a line: the template only, or the template plus every layer under the guides layer. The marks themselves and earlier guides never count.
- The panel is the template box that holds the marks. Guides are drawn only inside it, and redrawing one box leaves the guides in other boxes alone.
- How: the SDK renders the template alone (`PluginFileAPI.generateNoteTemplatePng`) or the whole page (`generateNotePng`) to a PNG file. The plugin reads that picture's pixels and walks outward from the marks to find the box. Whether the plugin can read the file and decode it quickly enough is unknown, so [[TASK-0016-Probe-Page-Pictures]] tests it first; [[TASK-0017-Guides-Stop-At-Template-Lines]] builds it.

## Points off the page (Edwin, 2026-12-10, decided: a box)
Edwin drew lines to mark points that lie off the page. The plugin answered with five readings to choose from, such as "Horizon 1, line 2 and line 3 meeting it, and lines 4 and 5 meeting each other". Edwin: "I then get this set of questions with numbered lines which do not make sense ... how about the user creates a box and using the box we can identify the different vanishing points? Also consider other options ... how do other applications handle this like CSP?"

The plugin cannot tell which lines belong together. Seven loose lines can be paired in many ways, and the numbers on the screen do not appear on the page.

How other apps handle it (searched 2026-12-10):
- Clip Studio Paint: you drag two guide lines, and the point where they cross becomes the vanishing point, also off the canvas. The app knows the two lines belong together because you make them one after the other in the ruler tool.
- Procreate: you tap to place up to three points, and drag a point off the canvas onto the grey area around it.
- Krita: the Perspective Grid takes four clicks as the corners of a square seen in perspective; the vanishing points follow from its opposite sides.

Options weighed:
1. A box seen in perspective (Edwin's idea, like Krita's grid). Four lines that meet at their ends but are not a straight-sided rectangle are one face of a box. Each pair of opposite sides meets at a vanishing point, so one face gives two points, with no question to ask. A level pair of sides gives one-point perspective. A drawn box corner (two or three faces sharing edges) can give the third point. A straight-sided rectangle stays a panel frame.
2. Pairs by pen colour: the two lines of one point in the same grey. Only three usable colours, and easy to get wrong.
3. Pairs by drawing order, as in Clip Studio Paint. Not known whether the lasso returns lines in the order they were drawn.
4. Keep the question but show small pictures of each reading instead of numbered text.

Recommendation: option 1, dropping the "lines meeting each other" readings for loose lines.

Decision (Edwin, 2026-12-10): "yes". One face gives two points and a corner with more faces gives three. Edwin's summary: "we can simply create crosses to create the guides in the panels/page, this would support 4 point perspective. And/or we can create a box with either number of faces showing and the vanishing points are calculated from this." Built in [[TASK-0019-Vanishing-Points-From-A-Box]]. Curved four-point and fish-eye guides are [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]].

## Links
- Prototype: [[FEAT-0001-One-Point-Prototype]]
- Plan: `docs/features/two-and-three-point/plan/PLAN.md`
- Tasks: [[TASK-0006-Vanishing-Points-From-Marks]], [[TASK-0007-Device-Probe-Shapes-And-Layers]], [[TASK-0008-Clip-And-Spread-Lines]], [[TASK-0009-Guide-Sets-For-Two-And-Three-Points]], [[TASK-0010-Draw-Guides-Lasso-Button]], [[TASK-0011-Guides-On-Own-Layer]], [[TASK-0012-Run-Guides-On-Device]]
- Tests: [[TST-0003-Guides-From-Marks-On-Device]]
- Risks: [[RISK-0002-Line-Insert-Speed]], [[RISK-0003-New-SDK-Calls]]
- Later: [[FEAT-0003-Curved-Guides]]

## Decision record

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> Three tablet-check boxes in the old tasks describe things 1.2.0 no longer does. TASK-0011: the line count and time show in a report (the screen now closes after a clean draw; times go to the log). TASK-0011: drawing again clears the whole Guides layer (the guides screen now removes only its own guides in the drawn area). TASK-0031: record the pen widths the tablet offers (done 2026-12-16; it is FEAT-0010's now). How should they be closed?
> → Accept — option 1: Mark them replaced: Recommended. Each box is annotated with what replaced it and treated as met, so the session can close the tasks.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> On page A, guides stop at the X's crossbar. The plugin counts every straight line on the "Panel edges" layer (Main Layer) as a wall, even a lone line that encloses nothing. Should the plugin let guides pass over a straight line that sits inside the panel and doesn't touch its edge?
> → Accept — option 1: Fix now (Recommended): Guides pass over a straight line that touches no panel edge. A line that touches an edge still splits the panel, as now. I write a task, an implementer adds the change with unit tests, and you get a new build to continue the release test. Record step 8 as fail for now.; I thought we already created an issue for this?

> [!note] Follow-up by agent:claude — 2026-12-17
> This card was filed before Edwin said, at 14:15, "Create an issue for this, do not fix." That became [[ISS-0007-Guides-Stop-At-A-Lone-Straight-Line-Inside-The-Panel]], still open. The card could not be withdrawn from the agent's shell. The two answers disagree, so nothing is fixed until Edwin confirms which one stands.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-17 (user:edwin)
> Your answer to the older card said "Fix now", but at 14:15 you said "Create an issue for this, do not fix". The issue exists: ISS-0007, open, with no code changed. Which one stands?
> → Accept — option 1: Do not fix: ISS-0007 stays open for a later release, and the 1.2.0 release test carries on unchanged. How to record TST-0003 step 10 stays your call.
