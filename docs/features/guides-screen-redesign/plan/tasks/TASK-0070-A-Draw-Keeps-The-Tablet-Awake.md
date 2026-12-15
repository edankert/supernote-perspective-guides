---
type: "[[task]]"
id: TASK-0070
title: "A draw asks the tablet to stay awake until it ends"
status: done
phase:
owner: unassigned
created: 2026-12-14
updated: 2026-12-15
source: ["Edwin, 2026-12-14, in the Tone Fill project, after its build 0.1.15 ran on the tablet: \"Btw. the fix seems to work. Can you read the logs and update the other plugins with the same fix?\""]
parent: "[[FEAT-0004-Guides-Screen-Redesign]]"
effort: "S"
due: ""
depends: []
blocks: []
related: ["[[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]", "[[TASK-0046-Show-Progress-While-Drawing]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: ["[[TST-0001-Geometry-Unit-Tests]]"]
---

# A draw asks the tablet to stay awake until it ends

While the plugin draws guides, it asks the tablet's vibration service to play one silent pattern, and the tablet stays awake until the draw ends. Without it the Supernote goes to sleep 20 seconds after the last touch, with the plugin's screen still showing, and the draw stands still until the next touch ([[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]).

## Why this works
The tablet's vibration service holds a wake lock (a request to keep the processor running) while it plays a pattern. A pattern that waits a long time and then vibrates for 1 ms therefore keeps the tablet awake. The Supernote has no vibration motor, so nothing is felt or heard. The pattern ends by itself, so a hold is never left behind for long if the plugin's code dies.

Edwin's Tone Fill plugin proved this on the tablet on 2026-12-14 (build 0.1.15, USB cable out): during three fills the service's wake lock was held for the whole fill (patterns of 302 s, 265 s and 224 s), and the kernel suspended only between and after them. The full record is in that repo: `/Users/Edwin/Dev/repos/supernote-tone-fill/docs/features/tone-fill-first-version/plan/tasks/TASK-0035-A-Fill-Keeps-The-Tablet-Awake.md`. It has since run with Perspective Guides on the tablet (2026-12-15, see Outcome).

## What the plugin does
- **The call.** `Vibration.vibrate([holdMs, 1])` from `react-native`, a pattern: wait `holdMs`, then vibrate 1 ms. A single duration holds nothing. `Vibration.cancel()` stops the pattern. Both calls sit in `src/supernote.ts` inside try/catch: a failure is logged and never fails or delays the draw. No new dependency.
- **One long pattern.** Each new request replaces the one playing, and a gap between two patterns is unproven, so the plugin asks for one long pattern rather than many short ones.
- **How long.** Where the plugin can estimate the draw's time, it asks for twice that plus 30 s, at least 60 s and at most 10 min. Where it cannot, it asks for 5 min.
- **Asking again.** A timer checks every 5 s and asks again only when less than 30 s of the pattern is left.
- **When.** The plugin asks before the first device call of the draw, and stops the pattern in every ending: a clean draw, a draw that stops early with a message, and a draw that throws.
- **The rules are pure functions** in `src/plan.ts` with unit tests; the two device calls live in `src/supernote.ts`.

## Which draws are held
The steps the issue lists as longer than the 20 s awake (template read, page strokes, removing and drawing the guides, reloading the note) all run inside the two draw buttons:
- **"Draw guides"** on the guides screen (`drawGuides` in `App.tsx`, which also runs `drawCurved` for curved guides). Its first device call is the template read in `prepareTemplateRegion`, and the number of guides is known only after it, so the plugin cannot estimate the draw's time when it asks: it asks for 5 min.
- **"Draw fan"** on the screen of the toolbar's "Perspective" button (`draw` in `App.tsx`). The number of lines is known before the first device call, so the plugin estimates the time from the step lengths the progress bar uses (`DRAW_STAGES`, `src/plan.ts`).

Opening a screen reads the page, the lasso and the layers; these are short calls and need no hold.

## Log lines
In this plugin's device log format (logcat, tag ReactNativeJS, prefix PGTIME):
- `PGTIME awake: asked for <n> s`
- `PGTIME awake: asking failed: <message>`
- `PGTIME awake: released`
- `PGTIME awake: release failed: <message>`

## Out of scope
No sleep clock (noticing and measuring the time asleep), no notice on the screen, and no change to the progress bar. Those are the rest of [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]'s suggested fix and wait for its triage.

## Definition of Done
- [x] The hold rules (`HOLD_MIN_MS`, `HOLD_MAX_MS`, `HOLD_UNKNOWN_MS`, `HOLD_REARM_MS`, `HOLD_CHECK_MS`, `holdMs`, `fanDrawSeconds`, `holdPattern`, `asksAgain` and the log lines) are pure functions in `src/plan.ts` with unit tests in `__tests__/plan.test.ts`.
- [x] `src/supernote.ts` asks, asks again and stops the pattern, never throwing; "Draw guides" and "Draw fan" each hold the tablet from before their first device call to their end.
- [x] The README says in a short paragraph that the tablet sleeps after 20 s without a touch, that the plugin asks it to stay awake during a draw, and that switching off "No Load Shutdown" stops the sleep at the cost of battery.
- [x] `npm test`, `npx tsc --noEmit` and `npm run lint` pass.
- [x] On the tablet, cable out: a long draw runs to its end without a touch, and the device log shows "PGTIME awake: asked for" at the start and "PGTIME awake: released" at the end. Edwin ran it on 2026-12-15 and the log shows both lines around each of four draws (see Outcome). The log does not record whether the cable was out or whether the screen was touched; that part rests on Edwin's word that it ran.

## Steps
- [x] Port the rules and their tests.
- [x] Add the two device calls and the hold around a draw in `src/supernote.ts`; wrap both draw buttons in `App.tsx`.
- [x] README paragraph.
- [x] Run a build on the tablet with the cable out and read the device log.

## Outcome
Built and unit-tested on 2026-12-14. Edwin ran it on the tablet on 2026-12-15, and the task is `done`.

- **Run on the tablet, 2026-12-15.** Edwin, in his words: "Both the stay awake and tghe floor-grid have been run on the tablet, so remove any references to this. Do not change the cross rule, mark for future. ... I have done the device run." The tablet's log (`adb logcat -d -s ReactNativeJS`, filtered for PGTIME, read with nothing tapped) shows four draws. Each has `PGTIME awake: asked for 300 s` before its first step and `PGTIME awake: released` after its last, and none has an `asking failed` or `release failed` line. Draw 1: `17:45:14.423 PGTIME awake: asked for 300 s`, a template read of 26.3 s (`PGTIME panel: template 26324 ms`), `PGTIME draw: insertElements 75 6919 ms`, `17:45:52.034 PGTIME awake: released`, 38 s in all. Draw 2: asked at 17:50:55.884, `insertElements 60 7715 ms`, released at 17:51:11.617. Draw 3: asked at 18:02:49.257, `insertElements 49 5136 ms`, released at 18:03:00.528. Draw 4: asked at 18:03:44.337, `insertElements 101 10463 ms`, released at 18:03:59.875. Draw 1 ran 38 s through a 26 s decoding step, which is longer than the tablet's 20 s idle delay, and shows no pause. The request was 300 s every time, so these were draws from marks ("Draw guides"); no "Draw fan" draw is in the log.

- **What is held.** Both draw buttons. "Draw guides" (straight and curved) calls `whileAwake` (`src/supernote.ts`) before its first device call, the template read, and the hold covers the template read, the page strokes, removing old guides, drawing and reloading the note, up to the screen closing. "Draw fan" calls it just before `drawSegments`, whose `ensurePermission` is its first device call.
- **For how long.** "Draw guides" asks for 5 min (`HOLD_UNKNOWN_MS`), because the number of guides is known only after the template read. "Draw fan" asks for `holdMs(fanDrawSeconds(lines))`: 0.5 s to save, 2 s to clear the layer and 0.175 s a line, doubled, plus 30 s, between 60 s and 10 min. A fan of about 145 lines (96 lines, the horizon getting one and a half times as many) asks for about 86 s. A timer checks every 5 s and asks again when less than 30 s of the pattern is left, so a draw longer than its estimate stays held. The pattern is stopped when the draw ends, also when it throws or stops early with a message.
- **Log lines.** `PGTIME awake: asked for <n> s`, `PGTIME awake: asking failed: <message>`, `PGTIME awake: released`, and `PGTIME awake: release failed: <message>` when the cancel call throws. "Released" is written only when a request was taken during the draw.
- **What else changed.** `drawSegments` takes its expected times for clearing the layer and inserting a guide from the new constants `CLEAR_LAYER_SECONDS` and `INSERT_SECONDS_PER_GUIDE` (`src/plan.ts`); the values are the same as before. The README has a section "A long draw and the tablet's sleep".
- **Not covered, and why.** Opening a screen (reading the page, the lasso and the layers) is not held: those calls are short. The sleep clock, a notice on the screen and a progress bar that counts awake time are not built: this task brings the hold only, and the rest of [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]] waits for its triage. Unlike Tone Fill, the screen is not told whether asking succeeded, since it shows no sleep notice.
- **Checks.** `npm test`: 10 suites, 544 tests, all passed, exit 0. `npx tsc --noEmit`: exit 0. `npx eslint` on the four changed code files: exit 0, no problems. `npm run lint` on the whole repo exits 1, from 34 errors in `tools/cockpit/` static scripts that this task did not touch.
