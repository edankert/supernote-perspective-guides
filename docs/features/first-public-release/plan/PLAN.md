---
type: "[[plan]]"
title: "First public release: delivery plan"
status: active
owner: user:edwin
created: 2026-12-10
updated: 2026-12-10
source: ["Edwin, 2026-12-10: \"what else do we need to do now for us to publish this?\"", "Edwin, 2026-12-10, on the five-step publishing plan: \"GitHub, MIT, keep my name, go ahead\""]
implements: ["[[FEAT-0005-First-Public-Release]]"]
related: ["[[REL-0001-v1.0.0]]"]
---

# First public release: delivery plan

## Delivery sequence
1. [[TASK-0033-Remove-Developer-Only-Parts]]: take out the "Probe curves" toolbar button, the "Inspect shapes" lasso button and the developer read-out after a draw. Can start now.
2. [[TASK-0034-User-Guide-Licence-And-Version]]: README as a user guide, `LICENSE`, the plugin description, the exact-version build option, and the `SECURITY.md` and `ROADMAP.md` corrections. Can start now, beside step 1.
3. Edwin's device checks on a build with steps 1 and 2 in it: [[TST-0004-Curved-Guides-On-Device]], [[TST-0005-Redesigned-Guides-Screen-On-Device]], [[TST-0003-Guides-From-Marks-On-Device]]. Before that build is installed, Edwin taps "4 Clean up" on the probe screen of the current build, or erases the probe's lines by hand ([[TASK-0021-Probe-Curves-From-Straight-Pieces]]).
4. Close-out of [[FEAT-0002-Two-And-Three-Point]], [[FEAT-0003-Curved-Guides]], [[FEAT-0004-Guides-Screen-Redesign]] and [[ISS-0001-Curved-Guides-For-Four-Point-And-Fish-Eye]], each with its change note and independent review.
5. [[TASK-0035-Clean-History-For-Publishing]]: remove `.cockpit/` from every commit, ignore it, sweep the tree for private material, fix the notes that cite old commit ids. Best done once steps 1 and 2 are committed, so later notes cite the final commit ids. Nothing is pushed.
6. [[TASK-0036-Publish-On-GitHub]]: the release build (1.0.0), the release note [[REL-0001-v1.0.0]], then, after Edwin's explicit go, the public repository, the merge into `main`, the push and release v1.0.0. Then [[TST-0006-Install-Published-Release-On-Device]] and this feature's own close-out.

## Dependencies
- **Hard:** the device checks (step 3) before the push (step 6). Edwin's explicit go before the repository is created and anything is pushed. [[TASK-0035-Clean-History-For-Publishing]] before [[TASK-0036-Publish-On-GitHub]].
- **Soft:** steps 1 and 2 before the device build Edwin tests, so the device checks cover what ships.

## Open questions
- The three questions in [[FEAT-0005-First-Public-Release]], "Open questions": whether `docs/` is published, pictures in the README, and black guides.
