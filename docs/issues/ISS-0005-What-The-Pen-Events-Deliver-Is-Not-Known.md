---
type: "[[issue]]"
id: ISS-0005
title: "What the pen events deliver on the Supernote is not known (Event Probe plugin, later)"
status: fixed
phase:
owner: user:edwin
created: 2026-12-15
updated: 2026-12-18
source: ["Edwin, 2026-12-13: \"Can we discuss the events a little more, for instance using the drawing events, what type of drawing aids could we introduce, could we create some snap to guide layer while drawing a line functionality for instance?\"", "Edwin, 2026-12-15, cockpit card d737781aece4: \"But later, do not build this now, just document that this is what we should be doing.\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
reported_by: "user:edwin"
question: ""
severity: low
component: ""
parent: ""
related: ["[[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
tests: []
verification_waiver: "A question about the device, answered by measurement in another repo: supernote-event-probe TST-0002 (run by Edwin on 2026-12-17), written up in supernote-plugins-common REF-0010. This plugin changed no code for it."
waiver_expires: 2027-03-18
---

# What the pen events deliver on the Supernote is not known (Event Probe plugin, later)

Answered: the Event Probe plugin was built in its own repo and run on Edwin's A5 X2 on 2026-12-17, and it answered all three questions below. Set to `fixed` on 2026-12-18, after Edwin said "I think we should have enough information now for ISS-0005".

## The answers
The facts are in `../supernote-plugins-common/docs/reference/REF-0010-Pen-And-Touch-Events.md`, measured in supernote-event-probe TST-0002 (two runs by Edwin, versions 0.0.1 and 0.0.2). They are linked here, not copied.
1. **What does each event deliver?** Answered. `motion_event` arrives about every 32 ms during a stroke, with the position, pressure, pen or finger, and down, move or up. `event_pen_up` arrives 24 to 88 ms after the pen lifts, with one element per stroke; the stroke's points are in `element.stroke.points`, in page pixels, at 150 to 450 points a second. A lasso loop and a Smart Straight Line arrive as pen-up events too. REF-0010 has the fields.
2. **Do the events arrive with the plugin's screen closed?** Answered: yes, both, once the plugin has registered its listeners.
3. **Do movement events arrive while drawing on a note page?** Answered: yes.

## Still not known
None of these was asked by this issue; they matter to whoever builds a drawing aid. All are in REF-0010, "Not known", and `../supernote-plugins-common/docs/reference/REF-0004-Notes-Lasso-And-SDK-Behaviour.md`.
- Whether the events arrive in a PDF or in a real-time recognition note.
- Whether JavaScript timers run while the plugin's screen is closed. Until that is measured, code that runs with the screen closed must not wait on a timer.
- Changing a stroke after it is drawn: `modifyPageElements` switches undo off (supernote-event-probe TST-0012). A line that snaps to a guide after the pen lifts would cost the user their undo, unless it goes through the sticker route of [[FEAT-0015-Undo-A-Drawing-With-One-Tap]].

## Where the evidence lives
REF-0010 is a new file in supernote-plugins-common that is not committed there yet, and the supernote-event-probe repo has no commits at all. The links above work on Edwin's Mac today; they hold for others once those repos are committed.

## Problem
Drawing aids such as snapping a line to a guide depend on two events a plugin can listen to: the pen-up event (`event_pen_up`) and the pen-movement event (`motion_event`). Nobody has seen what they deliver on Edwin's Supernote. Nor is it known whether they still arrive when the plugin has no screen open. The SDK docs leave both open; what they do say is in [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]] ("Drawing aids from the pen events").

## Decision
Edwin, 2026-12-15, on cockpit card d737781aece4, accepted the recommended option and parked it: "Yes, own throwaway plugin ... But later, do not build this now, just document that this is what we should be doing."

## What was asked for
- Build a throwaway plugin called "Event Probe" in its own repo, not in this one. Nothing else depends on it.
- It has one sidebar button that switches logging on and off.
- It logs everything each event hands over, with a time stamp.
- One run on the Supernote, read over USB with `adb logcat`, answers three questions. What does each event deliver? Do the events arrive with the plugin's screen closed? Do movement events arrive while drawing on a note page?

## What the answer decides
A plugin cannot change a line while the pen moves, because neither event lets the plugin answer. The pen-up event does arrive with no screen open, so a line could snap to a guide right after the pen lifts, with the cost to undo named above. The same goes for mirror drawing, guides that appear on their own for a line or circle, and sending each pen's lines to one layer.
