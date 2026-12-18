---
type: "[[test]]"
id: TST-0001
title: "Geometry unit tests"
status: active
owner: user:edwin
created: 2026-12-09
updated: 2026-12-15
source: ["__tests__/perspective.test.ts", "__tests__/pixels.test.ts", "__tests__/comic-page.test.ts", "__tests__/plan.test.ts", "__tests__/progress.test.ts", "__tests__/grid.test.ts", "__tests__/guides.test.ts", "__tests__/marks.test.ts", "__tests__/fanOverRect.test.ts", "__tests__/native-decode.test.ts", "__tests__/ink-fixture.test.ts", "android/app/src/test/java/com/perspectiveguides/InkCellsTest.kt"]
scope: feature
level: unit
entrypoint: "__tests__/"
command: "npm test"
last_verified: 2026-12-15
covers: ["[[FEAT-0001-One-Point-Prototype]]", "[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]", "[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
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
- All tests under `__tests__/` pass. For [[FEAT-0006-Panels-Drawn-On-The-Page]] these include the panel search (`__tests__/pixels.test.ts`, and `__tests__/comic-page.test.ts` on Edwin's page), which page elements count as panel edges (`pageStrokeKind` in `__tests__/plan.test.ts`), and the progress bar (`__tests__/progress.test.ts`). For [[FEAT-0016-Panel-Found-In-About-A-Second]] they include `unpackInkBits` (`__tests__/pixels.test.ts`) and the native branch of the template read, driven through a fake native module (`__tests__/native-decode.test.ts`): the module's answer is used with no fetch and no JavaScript decode, a missing, rejecting or mismatched module falls back and logs "native decode unavailable", and the bar plans 1 s for the native read and 26 s for the fallback. The Kotlin pixel loop (`InkCells.kt`) is checked on the computer by 9 JUnit tests, run with `cd android && ./gradlew :app:testDebugUnitTest` (9 run, 0 failed, 2026-12-18); one of them reads `android/app/src/test/resources/ink-fixture.txt`, the answer the JavaScript gives for the same pixels, and `__tests__/ink-fixture.test.ts` fails if the JavaScript stops giving it. Only Android's own PNG reading (`BitmapFactory`) is checked on the tablet alone, in [[TST-0015-Panel-Found-In-About-A-Second-On-Device]].

## Adequacy (who verifies this test?)
- 2026-12-18 (TASK-0102): changing the Kotlin alpha test from `a <= 128` to `a < 128` failed 3 JUnit tests, and reversing the bit order failed 4; both were restored. `npm test`: 639 tests in 16 suites.
- Run 2026-12-15 (close-out of FEAT-0007 review round 1): `npm test` passed, 544 tests in 10 suites, including `grid`, `guides`, `marks` and `fanOverRect`.
- The off-page test failed before `roundPoint` turned -0 into 0, so the suite does catch output that is wrong in a small way.
- FEAT-0006 review, 2026-12-11: a reviewer broke three guards in the panel code (dark freehand strokes as walls, white strokes as walls, the in-panel check when removing old guides); each made `npm test` fail (3, 11 and 1 failures).
