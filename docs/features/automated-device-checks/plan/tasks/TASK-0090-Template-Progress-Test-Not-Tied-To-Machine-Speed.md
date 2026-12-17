---
type: "[[task]]"
id: TASK-0090
title: "The template progress test no longer depends on machine speed"
status: done
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["CI run 50037429260 on commit 7b4e464: TST-0004 and TST-0005 each had one failing test (Ubuntu x64, Node 20)."]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: ["[[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]"]
blocks: []
related: []
tests: ["[[TST-0014-Template-Tests-On-A-Built-Template-Picture]]"]
---

# The template progress test no longer depends on machine speed

The step 36 test in `__tests__/device-checks/template.test.tsx` (TST-0004.13, TST-0005.9) failed on CI, because it required the first progress bar it saw to have at most 2 of 10 blocks filled. The test samples the screen on a timer, so on a slower machine its first sample comes later and the bar is already at 7. A defect in the test of code this feature changed, so it is fixed here (QUALITY.md).

## Definition of Done
- [x] The test asks that the bar never goes back and that the last bar is fuller than the first, not that the first is nearly empty.
- [x] Reproduced on Node 20 x64 before the fix (7 filled blocks) and passing after.
- [x] `npm test`, both `-t` commands, `npx tsc --noEmit` and eslint pass.
- [x] No file under `src/`, `App.tsx` or `index.js` changes.

## Outcome
Reproduced with a Node 20.20.2 x64 binary (the darwin-x64 tarball from nodejs.org, run under Rosetta): the first sampled bar had 7 of 10 blocks filled, so `toBeLessThanOrEqual(2)` failed. The test now checks that the bar never decreases and that the last bar is fuller than the first. On Node 20 x64: `npm test` 14 suites, 629 tests passing; both `-t` commands pass (TST-0004: 16 passed, TST-0005: 30 passed, none failed); `npx tsc --noEmit` and eslint on the file are clean. Only `__tests__/device-checks/template.test.tsx` changed in code.
