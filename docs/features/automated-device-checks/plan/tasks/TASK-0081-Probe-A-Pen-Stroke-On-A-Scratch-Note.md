---
type: "[[task]]"
id: TASK-0081
title: "Probe: one injected pen stroke on a scratch note"
status: backlog
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# Probe: one injected pen stroke on a scratch note

## Definition of Done
- [ ] Every injected stroke and tap lands on "PG Device Check", a note Edwin made for testing, never on one of his own notes. Before the first injection the agent has looked at a screenshot showing that note open.
- [ ] One stroke injected with `sendevent` on `/dev/input/event7` shows on a blank page. The mapping from pen units to screen pixels is written below: which axis is which, any flip, and the scale. Screenshots confirm it to within 5 px at the four corners and the centre.
- [ ] A straight stroke held still at its end becomes a Smart Straight Line. Evidence: a lasso loop injected around an injected X brings up "Draw guides" in the lasso menu, and the plugin's screen says "Found 1 vanishing point." (screenshot).
- [ ] The grey bands of a screenshot are measured for black, dark grey (157) and light grey (201) guide lines drawn by the plugin.
- [ ] Answered and written below: does `adb shell uiautomator dump` list the plugin screen's text and the names in the Layers panel; does `dumpsys input_method` show when the keyboard is up; does `input swipe --source stylus` draw ink; does `svc power stayon usb` keep the screen on, and how is it restored.
- [ ] The tablet facts that hold for every plugin (pen mapping, grey bands, what uiautomator reads) are written in `../supernote-plugins-common` and linked from here, not copied.
- [ ] If an injected stroke cannot become a mark the plugin reads, the work stops here and Edwin is asked how to go on; the B steps then stay with him.

## Steps
- [ ] Ask Edwin to make the scratch notes and open "PG Device Check" on a blank page.
- [ ] Inject a short horizontal stroke, then a vertical one, and compare screenshots.
- [ ] Inject an X with a hold at each stroke's end; select the lasso tool by tap; inject a loop around the X; tap "Draw guides"; screenshot.
- [ ] Record the findings below and in the shared repo.

## Notes
Nothing in the plugin changes in this task. The pen reports ABS_X 0 to 16224 and ABS_Y 0 to 21632, and the screen is 1920 × 2560, so both axes are 8.45 units a pixel; the finger panel reports 2559 × 1919, so it is probably turned. A stroke needs BTN_TOOL_PEN, BTN_TOUCH, pressure and a SYN_REPORT after each point.

## Handoff (2026-12-17)

- **Done:** FEAT-0011 and TASK-0081 to TASK-0086 were planned on 2026-12-17 (commit fa6592b), after Edwin asked "Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated." Read-only probes over USB found the pen device `/dev/input/event7` ("Wacom-pen", mode crw-rw-rw-, ABS_X 0–16224, ABS_Y 0–21632, ABS_PRESSURE 0–4095), the `sendevent` tool, and the adb shell in group `input`. Nothing has been injected yet, and no box is ticked.
- **Waiting on Edwin:** card 727c47773f64 was answered on 2026-12-17: no reboot, and a log-only 1.2.x build counts. Both are recorded in FEAT-0011's Decision record. Still waiting:
  - (1) Create the notes "PG Device Check" and "PG Device Check Other", plus a scratch real-time recognition note, and open "PG Device Check" on a blank page.
  - (2) Answer cockpit card 727c47773f64. It asks whether the script may restart the tablet with `adb reboot` (recommended: no), and whether a 1.2.x build with log-only lines counts as evidence for the 1.2.0 checks (recommended: yes).
- **Next:** take a screenshot and confirm "PG Device Check" is open. Then inject one stroke with `sendevent` and work through the boxes above in order. If an injected stroke does not become a mark, stop and ask Edwin.
- **Set aside:** none yet. If the pen device refuses injection, `input stylus swipe` is the fallback to try.
- **Edwin's decisions so far:** "Device checks first" (card d8410d1c0b94). The manual 67-step run sheet stays valid until FEAT-0011 is built.
