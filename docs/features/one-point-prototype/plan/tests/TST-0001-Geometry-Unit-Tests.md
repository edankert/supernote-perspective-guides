---
type: "[[test]]"
id: TST-0001
title: "Geometry unit tests"
status: active
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: ["__tests__/perspective.test.ts"]
scope: feature
level: unit
entrypoint: "__tests__/perspective.test.ts"
command: "npm test"
last_verified: ""
covers: ["[[FEAT-0001-One-Point-Prototype]]"]
issues: []
tasks: ["[[TASK-0001-Scaffold-And-Fan]]"]
artifacts: []
adequacy: ""
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: []
---

# Geometry unit tests

## Purpose
Checks the line maths in `src/perspective.ts` without a device: lines are cut off at the page edge, every fan line starts at the vanishing point and ends on the edge, the horizon is part of the fan, and rays that miss the page are left out when the vanishing point is off the page.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-####` reproduces an executable test's run locally without writing anything.

## Procedure
- Run `npm test`.

## Expected results
- All tests in `__tests__/perspective.test.ts` pass.

## Adequacy (who verifies this test?)
- The off-page test failed before `roundPoint` turned -0 into 0, so the suite does catch output that is wrong in a small way.
