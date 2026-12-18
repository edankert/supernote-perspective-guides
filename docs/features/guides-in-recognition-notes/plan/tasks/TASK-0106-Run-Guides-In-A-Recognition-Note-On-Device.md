---
type: "[[task]]"
id: TASK-0106
title: "Run guides in a recognition note on the Supernote, in the 1.3.0 tablet session"
status: backlog
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
parent: "[[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]]"
effort: "S"
due: ""
depends: ["[[TASK-0105-Try-Guides-In-A-Recognition-Note-On-The-Tablet-Early]]"]
blocks: []
related: ["[[TASK-0096-Run-The-Fixes-On-The-Tablet]]"]
tests: ["[[TST-0016-Guides-In-A-Recognition-Note-On-Device]]"]
---

# Run guides in a recognition note on the Supernote, in the 1.3.0 tablet session

Edwin runs every step of [[TST-0016-Guides-In-A-Recognition-Note-On-Device]] on the one 1.3.0 build, in the same session as [[TASK-0096-Run-The-Fixes-On-The-Tablet]]. This closes [[FEAT-0008-Guides-In-Real-Time-Recognition-Notes]].

## Definition of Done
- [ ] Every step of TST-0016 on the build of TASK-0096, with one ledger entry in `docs/releases/ledgers/WORKING-supernote.json`.
- [ ] Step 6, undo, is judged against the answer Edwin gave to FEAT-0008 open question 4.
- [ ] Anything that does not hold is fixed in this feature, or filed as an issue when its cause is not known.

## Notes
- The release test section "Guides on the tablet" (`docs/tests/acceptance/release-test/guides-on-the-tablet.md`) gets TST-0016 before the session, as TASK-0096 says for its own checks.
