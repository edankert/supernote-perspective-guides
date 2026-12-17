---
type: "[[task]]"
id: TASK-0082
title: "Jest screen tests with the Supernote SDK mocked"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "M"
due: ""
depends: []
blocks: []
related: []
tests: []
---

# Jest screen tests with the Supernote SDK mocked

## Definition of Done
- [ ] A mock of `sn-plugin-lib` answers each call with data set per test and records every call: `insertElements`, `insertPageElements`, `deleteElements`, `insertLayer`, `clearLayerElements`, `closePluginView`. A helper presses the lasso button or the toolbar button through the listener `App.tsx` registers.
- [ ] The mock's lasso shapes, layer lists and element lists are shaped like what the tablet returns (`__tests__/fixtures`, the state lines of [[TASK-0083-State-Lines-In-The-Device-Log]]).
- [ ] One test for each of the 41 A steps listed in `plan/PLAN.md`, named by its check step, such as "TST-0003.1". A step with two check steps names both.
- [ ] Each test fails when the behaviour it names is broken: checked by breaking it once per kind of assertion (a row, a sentence, a disabled button, an inserted colour) and recording the result in the test note's "Adequacy".
- [ ] `npm test` passes, locally and in CI on Node 20.
- [ ] A test note for these tests is made with `tools/skills/test-authoring/SKILL.md`, with `command: "npx jest __tests__/screen"`, and linked from this task and from the feature.

## Steps
- [ ] Render `App.tsx` with `react-test-renderer` 19.0.0 under the `react-native` Jest preset; add the mock under `__mocks__/`.
- [ ] Reset module memory (the remembered choices) with `jest.isolateModules` where a step starts a fresh plugin, and keep it where a step tests what is remembered.
- [ ] Write the 41 tests.

## Notes
React 19 marks `react-test-renderer` as deprecated but it still works; if it does not under React Native 0.79, use `@testing-library/react-native` and record the new dev dependency in the feature's risk scan.
