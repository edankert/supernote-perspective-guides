---
type: "[[task]]"
id: TASK-0077
title: "Run panel edges from several layers on the Supernote"
status: backlog
phase:
owner: user:edwin
created: 2026-12-16
updated: 2026-12-17
source: ["Edwin, 2026-12-16: \"Create the following features: We need to be able to select the layers (including the template layer) used for the panels. This also means that we need to be able to ignore the template layer as well. We need to be able to specify the thickness of the lines (this needs to be standardised across the plugins).\""]
parent: "[[FEAT-0009-Panel-Edges-From-Several-Layers]]"
effort: "S"
due: ""
depends: ["[[TASK-0075-Panel-Read-From-The-Ticked-Layers-In-Layer-Order]]", "[[TASK-0076-Panel-Edges-Page-With-Ticks]]"]
blocks: []
related: ["[[TASK-0096-Run-The-Fixes-On-The-Tablet]]"]
tests: ["[[TST-0009-Panel-Edges-From-Several-Layers-On-Device]]"]
---

# Run panel edges from several layers on the Supernote

## Definition of Done
- [ ] Before the session, [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]] is set from `draft` to `active`, its steps match the page TASK-0076 built, and its `readiness_for` excuse for 1.2.0 is removed.
- [ ] Edwin runs every step of [[TST-0009-Panel-Edges-From-Several-Layers-On-Device]] on the 1.3.0 build of [[TASK-0096-Run-The-Fixes-On-The-Tablet]], in the same session, and its Evidence holds what he saw, with the build version.
- [ ] [[TST-0007-Drawn-Panels-On-Device]] still passes on the same build with the starting choice ("Background Layer", "Main Layer").
- [ ] Anything that does not hold is fixed in this feature, or filed as an issue when its cause is not known.

## Steps
- [ ] Hand Edwin the build version and the TST-0009 steps.
- [ ] Record his results in TST-0009.

## Notes
None yet.
