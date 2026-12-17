---
type: "[[risk]]"
id: RISK-0009
title: "Driving Edwin's Supernote by command may draw on, tap or photograph the wrong note"
status: closed
owner: user:edwin
created: 2026-12-17
updated: 2026-12-17
source: ["Edwin, 2026-12-17: \"Can you recheck the tests and make sure all of them need me and cannot be automated, ideally I would like to have as many as possible automated.\"", "Edwin, 2026-12-17: \"I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer.\""]
likelihood: medium
impact: high
mitigation: ["[[TASK-0081-Probe-A-Pen-Stroke-On-A-Scratch-Note]]", "[[TASK-0084-Device-Check-Script]]", "[[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]"]
related: ["[[FEAT-0011-Automated-Device-Checks]]", "[[RISK-0006-Private-Material-In-A-Public-Repo]]", "[[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]"]
---

# Driving Edwin's Supernote by command may draw on, tap or photograph the wrong note

> [!note] Closed on 2026-12-17: no longer applies
> Edwin said: "I can do the manual tests on the supernote, the ask is for you to automate as much as possible on the computer." Nothing drives the tablet by command now, so no injected stroke, tap or screenshot can reach his notes. The tasks that would have driven it (TASK-0081, TASK-0083, TASK-0084, TASK-0085) are cancelled, and [[FEAT-0011-Automated-Device-Checks]] tests on the computer instead. The text below describes the plan that was dropped.

## Description
The device-check script injects pen strokes and taps into Edwin's own Supernote and takes screenshots of it. Four things can go wrong:
- **Strokes land on one of Edwin's notes.** If another note is open when a run starts, or the tablet switches note during a run, injected crosses, frames and lasso loops are drawn on his work. A lasso followed by a tap could even move or delete his strokes.
- **Taps land on the wrong control.** Tap positions come from screenshots of one firmware. After an update a tap meant for the Layers panel could delete a layer, change a setting or open another file.
- **A screenshot captures a private note.** The repository is public ([[RISK-0006-Private-Material-In-A-Public-Repo]]). A committed screenshot, or a log line with a file name, could publish private content.
- **The screen stays on.** The run sets the tablet to stay awake while on USB. If the setting is not restored, the battery drains, and [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]] is hidden in later manual tests.

## Mitigation
- Before every stroke or tap the script checks that "PG Device Check" is the open file, by the title area of a screenshot and by the file path in the plugin's state line. It stops with a reason when the check fails ([[TASK-0084-Device-Check-Script]]).
- The acceptance check opens "PG Device Check Other" and expects the run to stop before any input ([[TST-0011-Device-Checks-Run-By-Command]]).
- The calibration file records the firmware its tap positions were measured on, and the script refuses to run on another firmware until they are measured again.
- Screenshots stay in `build/device-check/`, which git ignores; notes hold only numbers and verdicts.
- The script restores the stay-on setting it found, also when a run fails.
- The first scripted run happens with Edwin by the tablet ([[TASK-0085-Scripted-Run-Of-The-Tablet-Steps]]).

## Triggers
- A stroke or lasso loop that the script made appears on a note other than "PG Device Check".
- A tap opens a screen the script did not expect: the guard fails, or a screenshot does not match.
- A screenshot or a private file name shows up in `git status`.
- The tablet stays awake after a run.
