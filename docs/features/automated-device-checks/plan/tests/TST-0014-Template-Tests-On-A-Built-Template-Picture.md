---
type: "[[test]]"
id: TST-0014
title: "Template tests on a template picture built in the test: 3 tablet steps run on the computer"
status: active
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
scope: feature
level: integration
entrypoint: "__tests__/device-checks/template.test.tsx"
command: "npm test -- __tests__/device-checks/template.test.tsx"
last_verified: 2026-12-17
covers: ["[[FEAT-0011-Automated-Device-Checks]]"]
issues: []
tasks: ["[[TASK-0088-Template-Tests-On-A-Built-Template-Picture]]"]
artifacts: []
adequacy: "Each kind of check was broken once in the plugin and the matching tests failed: the template cache, the step's label, the cut at the box, the None shortcut and the box the marks start from. One check, the 8 px piece length, did not fail when its source was broken. See Adequacy."
mutation_score: ""
reviewed_by: ""
review_date: ""
review_verdict: ""
review_round: ""
related: ["[[TST-0011-Device-Checks-Run-By-Command]]", "[[TST-0013-Draws-Against-An-In-Memory-Note]]", "[[TST-0004-Curved-Guides-On-Device]]", "[[TST-0005-Redesigned-Guides-Screen-On-Device]]"]
---

# Template tests on a template picture built in the test: 3 tablet steps run on the computer

## Purpose
Runs steps 36, 44 and 46 of the tablet run sheet (`docs/tests/acceptance/RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0.md`) on the computer. These steps check how the plugin reads the page template and keeps the guides inside one box. The Supernote SDK stand-in (`test-support/sdk.ts`) hands the plugin a picture of the 4-panel comic template that `test-support/template.ts` builds in code, with 8 px lines from x 157 to 1834; no picture from the tablet is in the repository. Step 36 keeps a manual part: whether the tablet's real template picture matches the built one.

> **Status is evidence, not intent.** Who writes a test's status, and what a `command:` changes, is stated once in `tools/instructions/STATUSES.md` `[[test]]`; `python3 tools/scripts/run-tests.py --filter TST-0014` reproduces an executable test's run locally without writing anything.

## Procedure
- Run `npm test -- __tests__/device-checks/template.test.tsx`. It takes about 9 seconds.

## Expected results
- All 5 tests pass: the built picture reads back as four boxes; step 36 (TST-0004.13, TST-0005.9); step 44 (TST-0005.10) and its other side (a restart asks for the picture again); step 46 (TST-0005.12).
- Step 36: the screen shows "Reading the template" with a bar that starts nearly empty and ends fuller; one picture is requested and its file is deleted after the read; every inserted guide lies in the second box (x 168 to 1824, y 700 to 1252, give or take 2 px), reaches its edges, and is at least 8 px long.
- Step 44: a second draw on a page with the same md5, in the same module memory, makes no `generateNoteTemplatePng` call and never shows "Reading the template"; the guides stay in the box.
- Step 46: with "Panel edges" on "None", no template call is made, and the guides span the page and cross the box lines.
- The plugin's source (`App.tsx`, `index.js`, `src/`) is unchanged.

## Evidence (fill after running)
- 2026-12-17, `npm test -- __tests__/device-checks/template.test.tsx`: 1 suite, 5 tests passed.
- 2026-12-17, `npm test`: 14 suites, 629 tests passed (624 earlier, 5 template tests). `npx tsc --noEmit` is clean, and `npx eslint` reports nothing for the new and changed files.

## Adequacy (who verifies this test?)
Each kind of check was broken once in the plugin's code, the template tests were run, and `src/` was restored with `git checkout`.

| Kind | Break | Tests that failed |
| - | - | - |
| The template cache | `inkMaps.get(key)` always misses | step 44 |
| The label on the screen | `TEMPLATE_STEP` is "Working" | step 36 and step 44's other side |
| The cut at the box | `prepareTemplateRegion` returns no target | steps 36 and 44 |
| The None shortcut | `stopAt.kind === 'none'` never matches | step 46 |
| The box the marks start from | the start cell is 400 px lower | steps 36 and 44 |
| The 8 px piece length | `MIN_PIECE_PX` set to 0 | none: these inputs never cut a piece under 8 px, so that assertion guards against a short piece but is not shown to catch one |

## Assumptions the tests make
- **The stand-in's file.** `generateNoteTemplatePng` is assumed to write a file at the path the plugin gives it, which `fetch('file://' + path)` returns; the plugin deletes it after the read. The tablet's own picture is the manual part of step 36.
- **Panel edges.** Steps 36 and 44 use the default "Main Layer". The X's own lines are on that layer and do not close the panel.
- **Seeing the screen mid-draw.** `pressWatching` (`test-support/screen.ts`) presses outside React's `act`, so the bar and label can be sampled between timer rounds. How many samples show the label depends on the timers, so the test asks only for the label, a bar of the right length, and a fuller bar at the end than at the start.
- **Float tolerance.** Points are compared inside the box with 2 px of give, because the plugin rounds each point to a whole pixel.
