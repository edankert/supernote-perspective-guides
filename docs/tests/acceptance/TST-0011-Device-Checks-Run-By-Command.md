---
type: "[[test]]"
id: TST-0011
title: "The tablet checks run by command, and the run sheet keeps only the steps that need Edwin"
status: draft
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
scope: feature
level: acceptance
entrypoint: "scripts/device-check/"
command: ""
last_verified: ""
covers: ["[[FEAT-0011-Automated-Device-Checks]]"]
issues: []
tasks: ["[[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]", "[[TASK-0084-Device-Check-Script]]", "[[TASK-0086-Run-Sheet-Keeps-Only-The-Steps-That-Need-Edwin]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0]]"]
area: "Drawing guides"
after: ["[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# The tablet checks run by command, and the run sheet keeps only the steps that need Edwin

## Purpose
Shows that the 65 tablet steps classed A or B run without Edwin, that the script never draws on a note other than the scratch note, and that the run sheet left for Edwin holds only the steps that need him.

## Setup
- The Supernote is connected by USB, with the build from [[TASK-0083-State-Lines-In-The-Device-Log]] installed.
- The notes "PG Device Check" and "PG Device Check Other" exist, as described in [[FEAT-0011-Automated-Device-Checks]], "Assumptions".
- Nobody uses the tablet while the run goes on.

## Steps
1. Run `npm test`.
2. Open "PG Device Check Other" on the tablet and start the tablet run.
3. Open "PG Device Check" and start the tablet run again.
4. Open TST-0003, TST-0004 and TST-0005 and the new run sheet.

## Expect
- Step 1: every test passes, and there is one test named for each of the 41 A steps.
- Step 2: the run stops before any stroke or tap and says the open note is not the scratch note. Nothing changed on "PG Device Check Other".
- Step 3: the run finishes, and only "PG Device Check", its PDF and its recognition note were drawn on.
- Step 4: each check has an Evidence block dated today with a result and a measured number for each of its B steps. The new run sheet lists only the C steps and the one-time setup.

## Not this check
- Whether the guides are right: TST-0003, TST-0004 and TST-0005 say that, and the run fills their Evidence.
- The Jest tests' own adequacy: the test note [[TASK-0082-Screen-Tests-With-The-SDK-Mocked]] makes.
