---
type: "[[task]]"
id: TASK-0086
title: "The run sheet keeps only the steps that need Edwin"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: ["[[TASK-0082-Screen-Tests-With-The-SDK-Mocked]]", "[[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]"]
blocks: []
related: []
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# The run sheet keeps only the steps that need Edwin

## Definition of Done
- [ ] A new run sheet in `docs/tests/acceptance/` lists the one-time setup and only the C steps, each with its check step.
- [ ] TST-0003, TST-0004 and TST-0005 carry the tablet command with `needs: [device]`, and `hand_steps:` lists their C steps (TST-0005: steps 19 and 33). A check with no C step carries no `hand_steps:`.
- [ ] TASK-0012, TASK-0024 and TASK-0031 say their device run is met by the scripted Evidence plus the C steps.
- [ ] `bash tools/scripts/validate-docs.sh` and `python3 tools/scripts/release-test.py --check` are OK.

## Steps
- [ ] Write the new run sheet; mark the run sheet of 2026-12-17 as replaced by it.
- [ ] Edit the three checks and the three tasks.

## Notes
If the probe found that `uiautomator dump` reads the Layers panel, step 53 is B by then and only step 67 stays with Edwin.
