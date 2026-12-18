---
type: "[[plan]]"
title: "Undo a drawing with one tap: plan"
status: draft
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
implements: ["[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]"]
related: ["[[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]]", "[[FEAT-0012-Guide-Lines-Carry-A-Tag]]", "[[FEAT-0010-Line-Width]]", "[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]"]
---

# Undo a drawing with one tap: plan

## Delivery sequence
1. [[TASK-0107-Guides-Go-On-The-Page-As-One-Sticker]]: the sticker route in `drawSegments` (`src/supernote.ts`) for both draw buttons, the new progress steps in `src/plan.ts`, the tests and the README.
2. [[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]: Replace and the fan screen's Replace take tagged old guides away with the lasso.
3. [[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]]: one build; in the early tablet sitting Edwin first runs supernote-composition-guides' undo check, then [[TST-0017-Undo-A-Drawing-On-Device]] steps 1 to 9.
4. [[TASK-0110-Run-Undo-Of-A-Drawing-On-Device]]: all of TST-0017 in the final 1.3.0 tablet session.

## Dependencies
- **Hard:** each step after the one before it.
- **Hard, across features in 1.3.0:** step 1 after [[TASK-0073-Guide-Lines-Carry-A-Tag]] (FEAT-0012, the tag the lasso check reads), [[TASK-0079-Line-Width-Lists-Every-Pen-Size]] (FEAT-0010, the width, same function), [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]] (FEAT-0013, the fan on a user's layer) and [[TASK-0104-A-Recognition-Note-Draws-Guides-As-A-PDF-Does]] (FEAT-0008, the PDF branch of the same function). The whole 1.3.0 order is in the plan of [[FEAT-0013-Fixes-From-The-1-2-0-Release-Test]].
- **Outside this repo:** supernote-composition-guides' undo check (its TST-0004). Step 3 runs it first.
- **Gate:** if step 3 shows that one undo does not take the guides away, or that the user's earlier strokes can no longer be undone, the sticker route is switched off and Edwin decides whether this feature moves to 1.3.1.

## Open questions
- [[FEAT-0015-Undo-A-Drawing-With-One-Tap]] open questions 1 and 4 have recommendations that are built unless Edwin says otherwise. Questions 2 and 3 are answered by step 3.
