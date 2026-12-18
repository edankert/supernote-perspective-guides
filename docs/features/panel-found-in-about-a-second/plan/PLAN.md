---
type: "[[plan]]"
title: "The panel is found in about a second plan"
status: draft
owner: user:edwin
created: 2026-12-18
updated: 2026-12-18
source: ["Edwin, 2026-12-18, answering the proposal on cockpit card 8507d776400e to probe native PNG decoding: \"Make it so.\""]
implements: ["[[FEAT-0016-Panel-Found-In-About-A-Second]]"]
related: ["[[RISK-0004-Png-Decoding-Dependency]]"]
---

# The panel is found in about a second plan

## Delivery sequence
1. Build the probe: the Kotlin module with `inkMapFromPng`, its `ReactPackage` registered in `MainApplication.kt`, the wrapper in `src/supernote.ts` with the JavaScript fallback, a computer test of the unpacking, and a working `npm run build:plugin` that ships `app.npk` ([[TASK-0097-Probe-Native-Template-Decoding]]). Starts now.
2. Edwin installs the build and draws on a template page after a plugin restart; the PGTIME lines say whether the native decode loaded, how long it took, and whether it found the same ink cells as the JavaScript decode ([[TASK-0098-Run-The-Native-Decode-On-The-Tablet]], check [[TST-0015-Panel-Found-In-About-A-Second-On-Device]]).
3. Only if step 2 passes: switch for good, and write the shared note that carries the module to Composition Guides and Comic Panels ([[TASK-0099-Native-Decoding-In-Every-Panel-Plugin]]).

## Dependencies
- **Hard:** step 2 needs the build from step 1. Step 3 needs step 2 to pass.
- **Soft, across features:** [[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]] (FEAT-0009) calls `readTemplateInkMap`, whose decode this feature changes. They meet at one call; whichever lands second rebases.
- **Release:** none set. If the probe passes, the feature is a candidate for 1.3.0, and the tablet run of step 2 can join the 1.3.0 tablet session ([[TASK-0096-Run-The-Fixes-On-The-Tablet]]). Edwin decides.

## Open questions
- Whether PluginHost on the tablet loads a plugin's native package at all. Step 2 answers it; if it does not, the feature stops at the probe and the JavaScript decode stays.
