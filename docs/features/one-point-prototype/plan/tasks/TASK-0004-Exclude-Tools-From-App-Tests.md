---
type: "[[task]]"
id: TASK-0004
title: "Keep project-os's own tests out of npm test and tsc"
status: done
phase:
owner: user:edwin
created: 2026-12-09
updated: 2026-12-09
source: []
parent: "[[FEAT-0001-One-Point-Prototype]]"
effort: "XS"
due: ""
depends: []
blocks: []
related: ["[[TST-0001-Geometry-Unit-Tests]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Keep project-os's own tests out of npm test and tsc

## Definition of Done
- [x] `npm test` runs only the app's tests and passes (2026-12-09: 1 suite, 8 tests passed).
- [x] `npx tsc --noEmit` reports no errors (2026-12-09: clean).

## Steps
- [x] Add `/tools/` to `testPathIgnorePatterns` in `jest.config.js`.
- [x] Exclude `tools` in `tsconfig.json`.

## Notes
`npm test` failed because jest also found `tools/adapters/claude-code/plugin/tests/project-os.test.ts`, which belongs to the project-os template and cannot resolve its imports in this app. `tsc` reported dozens of type errors from the same file. Neither tool should look inside `tools/`, which holds project-os scripts and no app code.
