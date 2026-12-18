---
type: "[[task]]"
id: TASK-0102
title: "Test the Kotlin decoder's ink rule and bit order on the Mac with JUnit"
status: doing
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, cockpit card 3a6802a6ac0e: \"Add a small test: ... Move the decoder's pixel loop into a plain Kotlin function and test it on the Mac with JUnit (gradle), so the ink rule and bit order are checked by a test; only Android's own PNG reading stays tablet-only.\""]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "S"
due: ""
depends: ["[[TASK-0101-Fix-The-Review-Findings-Of-The-Native-Decode]]"]
blocks: []
related: ["[[RISK-0004-Png-Decoding-Dependency]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# Test the Kotlin decoder's ink rule and bit order on the Mac with JUnit

The review of [[FEAT-0016-Panel-Found-In-About-A-Second]] found that no computer test runs the Kotlin decoder. Its ink rule and the order of bits in its answer are checked only on the tablet. This task moves the decoder's pixel loop into a plain Kotlin function, with no Android classes in it, and tests that function on the Mac with JUnit through gradle. Only Android's own PNG reading (`BitmapFactory`) stays checked on the tablet alone.

## Definition of Done
- [ ] The pixel loop in `TemplateDecoderModule.kt` is a plain function (for example `InkCells.pack(pixels, width, height, cell)` over ARGB `Int`s, or one band at a time), with no Android types. The module calls it; its behaviour on the tablet is unchanged.
- [ ] JUnit tests under `android/app/src/test/` check: the ink rule at its edges (alpha 128 and 129; a grey just below and just at 128000), a cell that is ink when any one of its pixels is, the last partial row and column of cells, and the bit order (cell `i` is bit `i % 8` of byte `i / 8`, lowest bit first).
- [ ] One test checks the Kotlin against the JavaScript on the same pixels: a fixture written by jest from `inkMapFromRaw` in `src/pixels.ts` (bits as base64) is read by the JUnit test and must match exactly. So a change to either side's rule fails a test.
- [ ] The command that runs the JUnit tests is written in [[TST-0001-Geometry-Unit-Tests]] (or a new TST if that note's scope is only jest), with the count it gave.
- [ ] Breaking the ink rule or the bit order in the Kotlin makes a JUnit test fail (tried once and restored).
- [ ] `npm test`, tsc and eslint on the changed files pass, and `npm run build:plugin` succeeds.
