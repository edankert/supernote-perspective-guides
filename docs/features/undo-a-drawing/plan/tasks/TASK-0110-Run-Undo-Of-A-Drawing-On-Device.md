---
type: "[[task]]"
id: TASK-0110
title: "Run undo of a drawing on the Supernote, in the 1.3.0 tablet session"
status: backlog
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0015-Undo-A-Drawing-With-One-Tap]]"
effort: "S"
due: ""
depends: ["[[TASK-0109-Try-Undo-Of-A-Drawing-On-The-Tablet-Early]]", "[[TASK-0108-Replace-Takes-Old-Guides-Away-With-The-Lasso]]"]
blocks: []
related: ["[[TASK-0096-Run-The-Fixes-On-The-Tablet]]"]
tests: ["[[TST-0017-Undo-A-Drawing-On-Device]]"]
---

# Run undo of a drawing on the Supernote, in the 1.3.0 tablet session

Edwin runs every step of [[TST-0017-Undo-A-Drawing-On-Device]] on the one 1.3.0 build, in the same session as [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. This closes [[FEAT-0015-Undo-A-Drawing-With-One-Tap]].

## Definition of Done
- [ ] Every step of TST-0017 on the build of TASK-0096, with one ledger entry in `docs/releases/ledgers/WORKING-supernote.json`.
- [ ] Step 10, a full page where the guides go on the user's layer, is run on the page TASK-0096 uses for [[TASK-0095-New-Layer-Only-When-The-Page-Has-Room]].
- [ ] Anything that does not hold is fixed in this feature, or filed as an issue when its cause is not known.

## Notes
- The release test section "Guides on the tablet" gets TST-0017 before the session, as TASK-0096 says for its own checks.
