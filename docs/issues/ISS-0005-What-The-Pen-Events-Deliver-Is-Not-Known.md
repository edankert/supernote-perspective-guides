---
type: "[[issue]]"
id: ISS-0005
title: "What the pen events deliver on the Supernote is not known (Event Probe plugin, later)"
status: deferred
phase: "[[PHASE-999-Parking-Lot]]"
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-13: \"Can we discuss the events a little more, for instance using the drawing events, what type of drawing aids could we introduce, could we create some snap to guide layer while drawing a line functionality for instance?\"", "Edwin, 2026-12-15, cockpit card d737781aece4: \"But later, do not build this now, just document that this is what we should be doing.\""]
reported_by: "user:edwin"
question: ""
severity: low
component: ""
parent: ""
related: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: []
---

# What the pen events deliver on the Supernote is not known (Event Probe plugin, later)

## Problem
Drawing aids such as snapping a line to a guide depend on two events a plugin can listen to: the pen-up event (`event_pen_up`) and the pen-movement event (`motion_event`). Nobody has seen what they deliver on Edwin's Supernote. Nor is it known whether they still arrive when the plugin has no screen open. The SDK docs leave both open; what they do say is in [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] ("Drawing aids from the pen events").

## Decision
Edwin, 2026-12-15, on cockpit card d737781aece4, accepted the recommended option and parked it: "Yes, own throwaway plugin ... But later, do not build this now, just document that this is what we should be doing."

## What to do when it is picked up
- Build a throwaway plugin called "Event Probe" in its own repo, not in this one. Nothing else depends on it.
- It has one sidebar button that switches logging on and off.
- It logs everything each event hands over, with a time stamp.
- One run on the Supernote, read over USB with `adb logcat`, answers three questions. What does each event deliver? Do the events arrive with the plugin's screen closed? Do movement events arrive while drawing on a note page?

## What the answer decides
A plugin cannot change a line while the pen moves, because neither event lets the plugin answer. If the pen-up event arrives with no screen open, a line could snap to a guide right after the pen lifts. The same goes for mirror drawing, guides that appear on their own for a line or circle, and sending each pen's lines to one layer.
