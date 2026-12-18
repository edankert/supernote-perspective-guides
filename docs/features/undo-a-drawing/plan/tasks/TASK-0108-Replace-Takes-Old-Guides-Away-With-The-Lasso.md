---
type: "[[task]]"
id: TASK-0108
title: "Replace takes the old guides away with the lasso, so the second undo brings them back"
status: backlog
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
- [ ] `__tests__/device-checks/draw.test.tsx`: with only tagged guides in the rectangle, the draw lassoes, reads, deletes with the lasso, then places the sticker, and calls no `deleteElements` or `reloadFile`. With a user's stroke in the rectangle, or an untagged guide, it deletes nothing with the lasso, goes the old way, and shows the sentence. No test case ever deletes an element without the plugin's tag.
- [ ] The same tests for the fan screen's Replace.
- [ ] `npm test`, `npx tsc --noEmit` and eslint on the changed files pass.

## Notes
- Not known, and tried in [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]], the one 1.3.0 tablet session: whether `lassoElements` takes only the open layer. If it takes every layer, the rectangle around the guides will nearly always hold the user's marks too, and Replace will nearly always go the old way. Keep, and a first draw, are not affected.
- [[RISK-0005-Drawing-On-A-Users-Layer]]: step 4 is what keeps the user's lines safe. The read in step 2 decides, never the rectangle alone.
