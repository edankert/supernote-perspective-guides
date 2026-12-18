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
- [x] The pixel loop in `TemplateDecoderModule.kt` is a plain function (for example `InkCells.pack(pixels, width, height, cell)` over ARGB `Int`s, or one band at a time), with no Android types. The module calls it; its behaviour on the tablet is unchanged.
- [x] JUnit tests under `android/app/src/test/` check: the ink rule at its edges (alpha 128 and 129; a grey just below and just at 128000), a cell that is ink when any one of its pixels is, the last partial row and column of cells, and the bit order (cell `i` is bit `i % 8` of byte `i / 8`, lowest bit first).
- [x] One test checks the Kotlin against the JavaScript on the same pixels: a fixture written by jest from `inkMapFromRaw` in `src/pixels.ts` (bits as base64) is read by the JUnit test and must match exactly. So a change to either side's rule fails a test.
- [x] The command that runs the JUnit tests is written in [[TST-0001-Geometry-Unit-Tests]] (or a new TST if that note's scope is only jest), with the count it gave.
- [x] Breaking the ink rule or the bit order in the Kotlin makes a JUnit test fail (tried once and restored).
- [x] `npm test`, tsc and eslint on the changed files pass, and `npm run build:plugin` succeeds.

## Outcome
The decoder's pixel loop is now `InkCells` in `android/app/src/main/java/com/perspectiveguides/InkCells.kt`, a plain Kotlin object with no Android types (`isInk`, `packRows` for one band of rows, `pack` for a whole picture). `TemplateDecoderModule.kt` still reads the PNG with `BitmapFactory`, then calls `InkCells.packRows` for each 64-row band, so its behaviour on the tablet is unchanged.

`android/app/src/test/java/com/perspectiveguides/InkCellsTest.kt` has 9 JUnit tests: alpha 128 and 129, grey 127 and 128, the green and blue weights, a cell that is ink for one pixel, near-ink pixels that make no cell, the partial last row and column, bit order across two bytes, bands against the whole picture, and the shared fixture. `gradle` runs them with `cd android && ./gradlew :app:testDebugUnitTest`: 9 tests, 0 failures, about 7 s warm. `testImplementation 'junit:junit:4.13.2'` was added to `android/app/build.gradle`.

The shared fixture is checked in, not written on every run: `android/app/src/test/resources/ink-fixture.txt` holds a 61 x 27 picture (RGBA hex, edge-case pixels from a fixed generator) and the base64 bits the JavaScript gives for it. `__tests__/ink-fixture.test.ts` fails if `inkMapFromRaw` no longer gives those bits, and `InkCellsTest` fails if the Kotlin no longer gives them, so a change to either side fails one test. Regenerate it after a deliberate rule change with `UPDATE_INK_FIXTURE=1 npx jest __tests__/ink-fixture.test.ts`. Reason for this over a file written on each run: a jest run that rewrites its own expected answer can never fail.

Mutation, tried once and restored: changing `a <= 128` to `a < 128` failed 3 JUnit tests; reversing the bit order failed 4. Jest: 639 tests in 16 suites pass; tsc and eslint on the new test file are clean. `npm run build:plugin` gave version 1.2.4 with `app.npk` and `"nativeCodePackage": "/app.npk"` in the package. `BitmapFactory` itself stays checked on the tablet only.
