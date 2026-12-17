---
type: "[[task]]"
id: TASK-0086
title: "A short run sheet with only the steps that need the tablet"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: ["[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]","[[TASK-0087-Draw-Tests-Against-An-In-Memory-Note]]","[[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]"]
blocks: []
related: []
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# A short run sheet with only the steps that need the tablet

The last task of [[FEAT-0011-Automated-Device-Checks]]. Once the computer tests pass, Edwin gets a run sheet with only the 18 steps whose result shows on the tablet alone.

## Definition of Done
- [ ] A new run sheet in `docs/tests/acceptance/` holds the shared setup and the manual steps only: 6, 7, 8, 9, 10, 11, 12, 14, 19, 23, 36, 42, 53, 55, 57, 62, 65, 67. Each line says what to do, what to look for, its check step and old run-sheet step, and a one-line reason it is on the tablet. The order in `plan/PLAN.md`, "The short run sheet", is the starting point.
- [ ] If a computer test showed that a step cannot be checked on the computer, that step is on the sheet, and the plan's table and the feature's counts say so.
- [ ] Each step of TST-0003, TST-0004 and TST-0005 that a computer test covers names its test note, so the person running the check skips it.
- [ ] TASK-0012, TASK-0024 and TASK-0031 say their device run is met by the three test notes plus the new run sheet.
- [ ] [[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]] says it is replaced by the new sheet.
- [ ] `bash tools/scripts/validate-docs.sh` and `python3 tools/scripts/release-test.py --check` are OK.

## Steps
- [ ] Write the new run sheet.
- [ ] Edit the three checks, the three tasks and the old run sheet.

## Notes
None.
