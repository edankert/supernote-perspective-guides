---
type: "[[issue]]"
id: ISS-0003
title: "A draw stops while the Supernote sleeps, and the progress bar stands still until a touch"
status: fixed
phase:
owner: unassigned
created: 2026-12-14
updated: 2026-12-18
source: ["Edwin, 2026-12-14, in another plugin's project (Tone Fill), after its sleep fix: \"In that case we also need the sleep fix for the perspective guides, the figure guides and the leyer merge plugins. (can you create an issue in the respective projects and suggest the fix)\"", "Edwin, 2026-12-15: \"Both the stay awake and tghe floor-grid have been run on the tablet, so remove any references to this.\"", "Edwin, 2026-12-18: \"Can we include the open issues (I think ISS 0003 and 0001 are fixed?) and FEAT-0008 and FEAT-0015 into this release? I think we should have enough information now for ISS-0005 and ISS-0006 has also been implemented now?\""]
reported_by: "user:edwin"
question: ""
severity: medium
component: "src/supernote.ts (drawSegments, readTemplateInkMap, readPageStrokes, say), App.tsx (progress bar, finishDraw), src/plan.ts (drawShare, closesAfterDraw)"
parent: ""
related: ["[[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]", "[[FEAT-0006-Panels-Drawn-On-The-Page]]", "[[TASK-0046-Show-Progress-While-Drawing]]", "[[TASK-0044-One-Page-Read-Per-Draw]]", "[[RISK-0002-Line-Insert-Speed]]"]
tests: []
verification_waiver: "The fix is TASK-0070's keep-awake request, which has no automated device test. Edwin ran it on the tablet on 2026-12-15: four draws, the longest 38 s through a 26 s step, each with 'PGTIME awake: asked for 300 s' and 'PGTIME awake: released' and no pause. TASK-0096 repeats it with the USB cable out and adds a Draw fan."
waiver_expires: 2027-03-18
---

# A draw stops while the Supernote sleeps, and the progress bar stands still until a touch

Fixed: since 1.2.0 a draw asks the tablet to stay awake until it ends ([[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]), so the tablet no longer sleeps during a draw and the progress bar no longer stands still. Set to `fixed` on 2026-12-18, after Edwin asked "I think ISS 0003 and 0001 are fixed?".

## Outcome
- **The evidence.** On 2026-12-15 Edwin ran four draws on the tablet and said "Both the stay awake and tghe floor-grid have been run on the tablet, so remove any references to this." The tablet's log shows `PGTIME awake: asked for 300 s` before each draw and `PGTIME awake: released` after it, with no `asking failed` line. The longest draw ran 38 s, from 17:45:14 to 17:45:52, through a 26.3 s template read, which is longer than the tablet's 20 s idle delay; its step times show no pause. The full record is in TASK-0070, "Outcome", and [[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]].
- **Build 1.2.5 still asks.** Its log of 2026-12-18 shows `PGTIME awake: asked for 300 s` at 16:51:13.811 and `PGTIME awake: released` at 16:51:22.083 around one draw. That draw took 8 s, shorter than the idle delay, and the log was read live over USB, so it shows only that the request is still made.
- **Not shown by any log of this plugin.** That the 2026-12-15 run was made with the USB cable out: on the cable the tablet does not sleep at all, and the log does not record it. That part rests on Edwin's word and on Tone Fill's run with the cable out, where the same request held the tablet awake through three fills. Nor has a "Draw fan" been logged with the request. [[TASK-0096-Run-The-Fixes-On-The-Tablet]] checks both in the 1.3.0 session.
- **The progress bar** still counts wall-clock time. With the tablet awake that is the same as awake time, so it no longer stands still and jumps.
- **Not built, and no longer planned:** the sleep clock, the notice on the screen and the bar that counts awake time (steps 1 to 6 of "Suggested fix" below). They were the fix for a tablet that could not be kept awake. If a draw is ever seen to stall again, this issue is reopened.

## Problem
When Edwin taps "Draw guides" or "Draw fan" and then leaves the Supernote alone, the tablet goes to sleep about five seconds later and the draw stops until he touches the screen or brings the pen near. The progress bar stands still while the tablet sleeps, and then jumps. A draw takes about 19 s, and about 45 s when the template is read first, so most draws run long enough to be caught.

This was found in another plugin of Edwin's, Tone Fill, not in this one. Nothing in this note was run on the tablet with Perspective Guides. The fix below is suggested from Tone Fill's code and is unverified here.

> [!quote] As reported — 2026-12-14 (user:edwin, said in the Tone Fill project)
> In that case we also need the sleep fix for the perspective guides, the figure guides and the leyer merge plugins. (can you create an issue in the respective projects and suggest the fix)

## Repro
Not yet tried with this plugin. Expected to reproduce like this:
1. Lasso marks on a busy page whose template has not been read since the plugin started, and tap "Draw guides" with "Panel edges" set to read the template.
2. Put the pen down away from the screen and do not touch the tablet.
3. Watch the progress bar, and read the device log over USB (`adb logcat`, tag ReactNativeJS, prefix PGTIME).

## Expected
The screen says that the draw waits while the tablet sleeps and that keeping the pen near the screen keeps it going. The progress bar counts only the time the tablet was awake. The device log says how long the tablet slept during each step.

## Actual
In Tone Fill, with the same plugin library (`sn-plugin-lib` 0.2.5) on the same tablet, the screen showed nothing about sleep, the bar stood still, and the steps took several times longer than awake. In this plugin the bar is filled by wall-clock time (`Date.now() - step.since` in `drawBar`, `App.tsx`), so after a sleep it jumps by the whole time asleep.

## Evidence

### What Tone Fill found
The evidence lives in the Tone Fill repo, at `/Users/Edwin/Dev/repos/supernote-tone-fill`:
- `/Users/Edwin/Dev/repos/supernote-tone-fill/docs/features/tone-fill-first-version/plan/tasks/TASK-0033-A-Fill-And-The-Sleep-Of-The-Tablet.md`, "What the device log showed": the tablet goes to sleep about five seconds after the last pen event, with the plugin's screen still showing. The kernel log shows "Disabling non-boot CPUs" at that moment. Nothing runs while it sleeps: not the plugin's JavaScript, not its timers, and not the note app's work on a call the plugin waits for. A touch or the pen coming near wakes it.
- The same note: a fill of 1,823 lines took 12 min 53 s, of which the tablet slept about 10 min. `reloadFile` alone took 212.8 s, 193 s of it silent. A USB cable plugged in did not stop the sleep.
- The same note, Outcome, "Keeping the tablet awake": no way was found for a plugin to keep the tablet awake. The plugin API docs name none. `setFullAuto` is an empty method in the host app. The host's own wake lock (`setSystemDormancyState`) has no caller a plugin can reach. That note's Outcome also holds a report text for Supernote. This plugin uses the same `sn-plugin-lib` 0.2.5 and the same host app, so the finding applies here as it stands.
- Commit `34c26d5` in that repo is the fix. The sleep rule is pure code in `/Users/Edwin/Dev/repos/supernote-tone-fill/src/plan.ts` (`SLEEP_TICK_MS`, `SLEEP_GAP_MS`, `asleepBetween`, `startSleepClock`, `tickSleepClock`, `awakeSince`, `sleepLine`, `sleptSentence`, `SLEEP_NOTICE`), with tests in `/Users/Edwin/Dev/repos/supernote-tone-fill/__tests__/plan.test.ts` ("the tablet's sleep during a fill"). The clock that runs during the device calls is `startFillClock` in `/Users/Edwin/Dev/repos/supernote-tone-fill/src/supernote.ts`.

### Where the sleep would hold up this plugin
Each step below takes longer than the five seconds the tablet stays awake. The times are from this repo's notes, measured on the device before anyone knew about the sleep.
- **Reading the template** (`readTemplateInkMap` and `decodeTemplate` in `src/supernote.ts`): `generateNoteTemplatePng`, then about 26 s of the plugin's own decoding, the first time a template is read ([[TASK-0046-Show-Progress-While-Drawing]]). The decoding runs in parts with `setTimeout(0)` between them, and a sleeping tablet runs none of them.
- **Reading the page's strokes** (`readPageStrokes`): one `getElements` call, about 6.5 s on a busy page ([[TASK-0044-One-Page-Read-Per-Draw]]).
- **Removing old guides and drawing** (`drawSegments`): `deleteElements` at about 0.065 s a guide, then `insertElements` at about 0.175 s a guide. A full page at 96 lines has 335 to 375 guides ([[RISK-0002-Line-Insert-Speed]]), so about a minute awake.
- **Reloading the note** (`reloadFile` at the end of `drawSegments`): not timed in this plugin and not shown as a step of its own. In Tone Fill this call slept longest.
- **The progress bar** (`App.tsx`): a `setInterval` ticks every second while `busy`, and `drawBar` passes the seconds since the step started to `drawShare` (`src/plan.ts`). A sleep stops the ticks, and the first tick after waking counts the sleep as progress.
- **The screen closing after a clean draw** (`finishDraw` in `App.tsx`, `closesAfterDraw` in `src/plan.ts`): a line after the draw saying how long the tablet slept would never be seen, because the screen closes.
- **Older timings.** The step lengths in [[TASK-0046-Show-Progress-While-Drawing]] and [[RISK-0002-Line-Insert-Speed]] came from device logs. Some may include time asleep, for example "a draw took 35 s" in `timed`'s comment (TASK-0041). That is not known.

Sibling search: no sibling found (searched: sleep, wake, asleep in `docs/issues/` and `docs/risks/`).

## Update of 2026-12-14, evening: the tablet has a switch for this sleep, and a plugin may be able to hold it awake

Edwin did not accept a notice as the fix ("I don't like that fix ... can you review this fully again and make sure there is no way around this"). A second look at the tablet over USB found more than the first. The full record is in the Tone Fill repo, `supernote-tone-fill/docs/features/tone-fill-first-version/plan/tasks/TASK-0035-A-Fill-Keeps-The-Tablet-Awake.md`.

- **The sleep comes 20 seconds after the last touch, not about five.** The system value `persist.sys.idle-delay` is 20000 on Edwin's tablet. Only a touch resets the timer; a screen update does not, so a progress bar that keeps moving does not keep the tablet awake.
- **The tablet's Settings has a switch for it: "No Load Shutdown", on the Battery page.** Its own text: "If there is no activity for 20 seconds, the system will be in the "No load shutdown" state." Switched off, the Settings app sets the value to 0, and the power service starts no sleep timer at 0. With it off the tablet stays awake between touches and uses more battery. This is read from the code of the Settings app and the power service; a long operation with the switch off has not been run yet.
- **On the USB cable the tablet did not sleep** in over an hour of the device log. Seen on the Mac's cable only.
- **A plugin may be able to hold the tablet awake by itself.** The tablet's vibration service holds a wake lock (a request to keep the processor running) while a pattern plays, the plugin host may call it, and React Native's `Vibration` reaches it. A pattern that waits for the length of the operation and then vibrates 1 ms, cancelled at the end, would hold the tablet awake; the Supernote has no vibration motor, so nothing is felt. Tone Fill builds this as TASK-0035. It is unproven until a fill has run with it, cable out.

What this changes in the suggested fix below: the notice names the switch ('switch off "No Load Shutdown" in the tablet's Settings, under Battery'), and the keep-awake call is added once Tone Fill has shown on the tablet that it works.

## Update of 2026-12-15: the keep-awake request ran on the tablet

Edwin ran [[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]] on the tablet and said: "Both the stay awake and tghe floor-grid have been run on the tablet". The tablet's log shows `PGTIME awake: asked for 300 s` before each of four draws and `PGTIME awake: released` after each, for example `17:45:14.423` to `17:45:52.034` (38 s, with a 26.3 s template read inside it and `PGTIME draw: insertElements 75 6919 ms`), and no `asking failed` line. The draws ran to their end with no pause in the timings. On 2026-12-18 the request alone was taken as the fix; see "Outcome" above.

## Suggested fix
Adapted from Tone Fill's commit `34c26d5`. Unverified in this plugin; nothing of it was built or run on the tablet for Perspective Guides.

1. **The sleep rule, in `src/plan.ts`.** Copy the pure functions and constants named under Evidence, with their tests, into `src/plan.ts` and `__tests__/plan.test.ts`. The rule: a clock ticks every second (`SLEEP_TICK_MS`, 1,000 ms). When two ticks are more than `SLEEP_GAP_MS` (3,000 ms) apart, the tablet slept between them, for the gap minus one tick.
2. **One clock for the whole draw, in `src/supernote.ts`.** Start it when a draw starts and stop it when the draw ends, also when the draw throws. A draw from marks starts before the template is read, not inside `drawSegments`, so both screens' draw handlers in `App.tsx` (`draw` for the fan, and the draw from marks) start and stop it around the whole draw. `say` ticks the clock at each change of step, so a sleep is put down to the step it happened in. The steps are the existing `DrawStage` values (`template`, `strokes`, `panel`, `save`, `remove`, `draw`) and a new `reload` around `reloadFile`.
3. **The progress bar counts awake time.** The listener set by `setProgressListener` gets the seconds the tablet was awake since the step started (`awakeSince`), and `drawBar` passes those to `drawShare` instead of `Date.now() - step.since`. The clock's tick can then redraw the screen, and the `setInterval` in `App.tsx` goes. The template step's bar follows the real share decoded and needs no change.
4. **A line on the screen during a draw.** While `busy`, one line under the progress row in `footer` (`App.tsx`): "The tablet goes to sleep when it is not touched, and the draw waits while it sleeps. Keep the pen near the screen to keep it going." It is always shown during a draw, because no way to keep the tablet awake exists.
5. **A line after a draw the tablet slept through.** `afterDrawMessage` adds `sleptSentence`, for example "The tablet slept for 1 min 10 s of the 1 min 32 s." `closesAfterDraw` keeps the screen open when the tablet slept, as Tone Fill's `closesAfterFill` does; otherwise the line is never seen.
6. **The device log.** One line per sleep, with this plugin's prefix: "PGTIME sleep: 298.9 s asleep during draw". One last line per draw with the total: "PGTIME draw: total 92000 ms, asleep 70000 ms". The existing `timed` lines stay; a step that slept shows its time asleep in the sleep line beside it.
7. **The keep-awake call.** Built as [[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]: a draw asks the tablet's vibration service for one silent pattern and stops it when the draw ends. Tone Fill showed on the tablet on 2026-12-14 that this holds the tablet awake.

Assumption recorded instead of asked: step 5 changes today's rule that a clean draw closes the screen by itself, but only for a draw the tablet slept through. Tone Fill made the same choice, and Edwin asked for "the sleep fix" as it is there. Edwin can dispute it at triage.

Verification sketch: unit tests for the copied functions, for `drawShare` fed awake time, and for `closesAfterDraw` with a sleep. On the device, a new step in [[TST-0007-Drawn-Panels-On-Device]] or [[TST-0003-Guides-From-Marks-On-Device]]: tap "Draw guides" on a page with many guides, leave the tablet alone, and check that the log shows "PGTIME sleep" lines and that the screen's lines match the log.

Risk scan: no trigger applies. The fix adds no dependency, permission, env var or path, and holds no wake lock, so it cannot drain the battery. Impact analysis: this repo has no `REQ-*` notes, so no requirement conflicts; the one rule it changes is the screen closing after a clean draw (step 5 and the assumption above).

## Next Actions
- [x] Triage: Edwin asked on 2026-12-18 whether the issue is fixed; the keep-awake request alone is the fix, and steps 1 to 6 below are not built.
- [x] Plan a `TASK-*` for the keep-awake call: [[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]], under [[FEAT-0004-Guides-Screen-Redesign]], built 2026-12-14 after Tone Fill's build 0.1.15 held the tablet awake on the tablet. Both draw buttons ask the tablet's vibration service to hold the tablet awake until the draw ends. The sleep clock and the notice are not planned.
- [x] Build it, run it on the tablet, and record in this note whether the sleep happened during a draw and how long it lasted. Run by Edwin on 2026-12-15; see "Update of 2026-12-15" below. The log shows no sleep gap in four draws, the longest 38 s.
