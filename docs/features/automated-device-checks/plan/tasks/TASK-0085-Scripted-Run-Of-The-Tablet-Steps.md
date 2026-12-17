---
type: "[[task]]"
id: TASK-0085
title: "A scripted run of the 24 tablet steps that writes its results into the checks"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "M"
due: ""
depends: ["[[TASK-0083-State-Lines-In-The-Device-Log]]", "[[TASK-0084-Device-Check-Script]]"]
blocks: []
related: []
tests: []
---

# A scripted run of the 24 tablet steps that writes its results into the checks

## Definition of Done
- [ ] Before any note carries a tablet command, `SNAPSHOT.yaml` has `ci.suite_command: "npm test"` and `prepush.skip_needs: [network, device]`.
- [ ] One command runs the 24 B steps of `plan/PLAN.md` in the run sheet's order on the scratch note, its PDF and its recognition note. Each step uses the read-back its row names.
- [ ] It writes a dated Evidence block into TST-0003, TST-0004 and TST-0005: for each B step a result, the measured numbers and the build version; A steps name the Jest test note; C steps are left for Edwin.
- [ ] The first run happens with Edwin by the tablet, so he can stop it. Its result is in the test note below.
- [ ] A test note for the run is made with `tools/skills/test-authoring/SKILL.md`, with the command and `needs: [device]`, and linked from this task and from the feature.

## Steps
- [ ] Add the CI and pre-push settings.
- [ ] Write the run on top of the script's commands.
- [ ] Run it in the background and check it every four minutes (`LIFECYCLE.md`, "Execution").

## Notes
The run draws the "Sketch" guides of step 55 in black and the "Guides" guides in light grey, so the two sets can be told apart; that is the one place it changes a row the run sheet leaves alone.
