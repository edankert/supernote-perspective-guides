---
type: "[[task]]"
id: TASK-0081
title: "Probe: one injected pen stroke on a scratch note"
status: cancelled
phase:
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
parent: "[[FEAT-0011-Automated-Device-Checks]]"
effort: "S"
due: ""
depends: []
blocks: []
related: []
tests: ["[[TST-0011-Device-Checks-Run-By-Command]]"]
---

# Probe: one injected pen stroke on a scratch note

> [!note] Cancelled on 2026-12-17
> Edwin said: "I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer." Nothing drives the tablet by command now. [[FEAT-0011-Automated-Device-Checks]] tests on the computer instead, and Edwin keeps the steps only the tablet can show. No box below was ticked, and nothing was built or injected.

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

