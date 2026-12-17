---
type: "[[task]]"
id: TASK-0084
title: "A device-check script that draws, taps, takes screenshots and checks pixels"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "M"
due: ""
depends: ["[[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]"]
blocks: []
related: []
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# A device-check script that draws, taps, takes screenshots and checks pixels

## Definition of Done
- [ ] The script lives in `scripts/device-check/`, is written in Node, and adds no dependency (PNG decoding with Node's built-in `zlib`).
- [ ] Commands: `guard`, `draw-line`, `draw-cross`, `draw-frame`, `draw-box-face`, `draw-corner`, `scribble`, `lasso`, `tap <name>`, `type <text>`, `screenshot`, `pixels` (count in a grey band inside a rectangle, or sample along logged segments), `log` (the PGSTATE and PGTIME lines since a mark), `awake on|off`.
- [ ] `guard` passes only when "PG Device Check" is the open file: the title area of a screenshot matches the reference saved in the probe, and, once the state lines exist, the last logged file path names that note. Every command that draws or taps runs `guard` first and stops with a reason when it fails.
- [ ] Run with "PG Device Check Other" open, every drawing command stops before any input.
- [ ] Tap positions (lasso tool, undo, redo, Layers panel, toolbar buttons) live in one calibration file in the repo, with the date and firmware they were measured on.
- [ ] Screenshots go to `build/device-check/`, which git ignores.
- [ ] `awake off` restores the stay-on setting the tablet had before `awake on`.

## Steps
- [ ] Write the commands on top of `adb shell sendevent`, `adb shell input` and `adb exec-out screencap -p`.
- [ ] Measure the tap positions from screenshots and fill the calibration file.
- [ ] Try the guard with both notes open in turn.

## Notes
Stop only a process the script started, by its pid; never by pattern (Edwin's rule after 2026-09-07).
