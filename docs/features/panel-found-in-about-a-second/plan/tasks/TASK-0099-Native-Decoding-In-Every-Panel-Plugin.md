---
type: "[[task]]"
id: TASK-0099
title: "Use the native decode for good, and carry it to Composition Guides and Comic Panels"
status: done
phase:
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, answering the proposal on cockpit card 8507d776400e to probe native PNG decoding: \"Make it so.\"", "Edwin, 2026-12-18, cockpit card 8c18a0df0ab1: \"Finish, into 1.3.0 ... Do TASK-0099 now ... ship it in 1.3.0. Drop TASK-0100\""]
parent: "[[FEAT-0016-Panel-Found-In-About-A-Second]]"
effort: "S"
due: ""
depends: ["[[TASK-0098-Run-The-Native-Decode-On-The-Tablet]]"]
blocks: []
related: ["[[RISK-0004-Png-Decoding-Dependency]]", "[[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]"]
tests: ["[[TST-0015-Panel-Found-In-About-A-Second-On-Device]]"]
---

# Use the native decode for good, and carry it to Composition Guides and Comic Panels

Only if [[TASK-0098-Run-The-Native-Decode-On-The-Tablet]] passes. The plugin stops running the JavaScript decode beside the native one, and the other panel plugins get the same module.

## Definition of Done
- [x] The debug comparison (decoding both ways on the first read) is removed. The JavaScript decode stays only as the fallback when the native module is missing or fails.
- [x] A shared note in `supernote-plugins-common` describes the module: the method, the ink rule, the bitset format, the `ReactPackage` registration, and the build check (`app.npk` and `nativeCodePackage`). It links `/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0012-Picking-A-Panel.md`, which holds the shared panel rules. Written on 2026-12-18 as `REF-0013-Native-Code-In-A-Plugin` (`/Users/Edwin/Dev/repos/supernote-plugins-common/docs/reference/REF-0013-Native-Code-In-A-Plugin.md`, commit 1fba1d8 there). It names REF-0012-Picking-A-Panel in plain text, because that note is not committed yet.
- [x] [[RISK-0004-Png-Decoding-Dependency]] is closed or rewritten to the native decode, and [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]]'s speed section is updated.
- [x] `npm test` passes and `npm run build:plugin` succeeds.

## Steps
- [x] Remove the comparison code from `src/supernote.ts`.
- [x] Ask for the shared note in `supernote-plugins-common` (a step for a session in that repo), and link it here and in the feature note. This session wrote it (REF-0013), as it already worked in that repo.
- [x] Update the risks.

## Notes
Composition Guides and Comic Panels each get their own task in their own repo when Edwin asks; this task only makes the shared note exist.

## Outcome
The first template read no longer runs the JavaScript decode beside the native one: the comparison block, its flag and its ink-count helper are gone from `src/supernote.ts`, and the JavaScript decode stays as the fallback with its "native decode unavailable" log line. [[RISK-0004-Png-Decoding-Dependency]] is rewritten to the native decode and [[RISK-0008-Panel-Found-From-The-Page-May-Be-Wrong-Or-Slow]] carries the measured times. `npm test` passed 632 tests in 14 suites, tsc and eslint were clean, and `npm run build:plugin` made version 1.2.2 with `app.npk` in the package and `nativeCodePackage` in `PluginConfig.json`. The shared note is `REF-0013-Native-Code-In-A-Plugin` in `supernote-plugins-common`.
