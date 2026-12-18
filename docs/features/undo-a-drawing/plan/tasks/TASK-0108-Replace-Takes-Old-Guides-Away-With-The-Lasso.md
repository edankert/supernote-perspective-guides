---
type: "[[task]]"
id: TASK-0108
title: "Replace takes the old guides away with the lasso, so the second undo brings them back"
status: doing
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]"
effort: "M"
due: ""
depends: ["[[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]]"]
blocks: []
related: ["[[RISK-0005-Drawing-On-A-Users-Layer]]", "[[TASK-0073-Guide-Lines-Carry-A-Tag]]"]
tests: ["[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0017-Undo-A-Drawing-On-Device]]"]
---

# Replace takes the old guides away with the lasso, so the second undo brings them back

With "Old guides: Replace", the first undo after a draw takes the new guides away and the second brings back the guides the draw replaced. The user's strokes from before the draw can still be undone after that. Today the old guides are removed through the file (`deleteElements`, then `reloadFile`), which empties the undo list.

## The route
From `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`, "Undo" (supernote-event-probe TST-0008): old lines come back with undo only when they go with the lasso, before the new ones come in.
1. Find the old guides by their `pg1` tag in the page's elements, and the rectangle around them.
2. With the guides' layer open, `lassoElements` on that rectangle, then read what it caught with `getLassoElements`.
3. When the lasso holds exactly the old guides, and nothing else, `deleteLassoElements`. Then the new guides go in as a sticker ([[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]]).
4. When it holds anything else, such as a stroke of the user's, nothing is deleted with the lasso. The old guides go the old way, through the file, and the screen says that undo will not take this drawing away.
5. Old guides with no tag (drawn by 1.2.0 or earlier) always go the old way, with the same sentence (FEAT-0015 open question 4).

The fan screen's Replace uses the same rule. Today it empties its whole "Guides" layer with `clearLayerElements`; on a page where it draws on a user's layer ([[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]]) it removes only the plugin's guides.

## Definition of Done
- [x] `__tests__/device-checks/draw.test.tsx` (describe "TASK-0108", 8 cases): with only tagged guides in the rectangle, the draw lassoes, reads, deletes with the lasso, then places the sticker, and calls no `deleteElements` or `reloadFile`. With a user's stroke in the rectangle, or an untagged guide, it deletes nothing with the lasso, goes the old way, and shows the sentence. No test case ever deletes an element without the plugin's tag.
- [x] The same tests for the fan screen's Replace (3 cases in the same describe: tagged only, a stroke of the user's, an untagged guide).
- [x] `npm test` (17 suites, 754 tests), `npx tsc --noEmit` and eslint on the changed files pass.

## Notes
- Not known, and tried in [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]], the one 1.3.0 tablet session: whether `lassoElements` takes only the open layer. If it takes every layer, the rectangle around the guides will nearly always hold the user's marks too, and Replace will nearly always go the old way. Keep, and a first draw, are not affected.
- [[RISK-0005-Drawing-On-A-Users-Layer]]: step 4 is what keeps the user's lines safe. The read in step 2 decides, never the rectangle alone.

## Outcome
Built as 1.2.16. With "Old guides: Replace", a draw in a note now takes the old guides away with the lasso and then places the new guides as one sticker, so the first undo takes the new guides away and the second brings the old ones back. The computer tests prove the calls and their order; the tablet has not run it, so whether undo really brings the old guides back, and whether `lassoElements` takes only the open layer, wait for the one tablet session ([[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]], TASK-0096).

What the code does, in `drawSegments` (`src/supernote.ts`) with the rules in `src/plan.ts` (`oldGuidesLasso`, `lassoVerdict`):
- The new guides are made and written to the sticker file before any old guide goes, so the lasso is never used when the sticker cannot follow.
- The guides' layer is opened, `lassoElements` takes a rectangle 20 px wider than the old guides, `getLassoElements` is read, and `deleteLassoElements` runs only when the lasso holds exactly the old guides, each with this plugin's tag and one of the old drawings' ids. Otherwise the selection is closed and the old way runs (`deleteElements` or `clearLayerElements`, then `reloadFile`), and the screen stays open with "The Supernote's undo will not take this drawing away."
- An old guide with no tag never reaches the lasso. The fan screen reads its layer first: an empty layer is left alone, a layer whose every element is a tagged guide goes with the lasso, anything else is cleared the old way.
- If the sticker route is refused after the lasso deleted the old guides, the note is saved before the old-way insert, so the file holds the deletion.

Test stand-in: `test-support/sdk.ts` gained `lassoElements` (open layer only by default, `setLassoEveryLayer(true)` for the other reading) and a record of lasso deletions; `lastDeleted()` in `test-support/draw.ts` reports either kind of removal. Two existing tests (TST-0005.17, TST-0005.31) now expect the lasso instead of `deleteElements` and `clearLayerElements`.

Readings chosen: the fan screen's layer is cleared by lasso only when every element on it is a tagged guide; when the old way runs because of a user's stroke or an untagged guide, the same sentence as TASK-0107's is shown, although undo still takes the new guides away.

The task stays `doing`: TST-0017 has no tablet verdict yet (TASK-0096).

## Handoff (2026-12-18)
- **Done:** built in 1.2.16 (commit 7c2215e); every box is ticked. The status stays `doing` because the validator refuses `done` while [[TST-0017-Undo-A-Drawing-On-Device]] has no tablet verdict; [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]] runs it in [[TASK-0096-Run-The-Fixes-On-The-Tablet]].
- **Next in the 1.3.0 order:** steps 12 to 14 (FEAT-0009). Another session's uncommitted edit to the FEAT-0009 note says it should use the shared panel picker (supernote-plugins-common REF-0012), which is not finished. Edwin decides on cockpit card d3f206582ddb: move FEAT-0009 to 1.3.1, build it as planned, or wait.
- **Edwin's words:** "start building 1.3.0 in the planned order".
