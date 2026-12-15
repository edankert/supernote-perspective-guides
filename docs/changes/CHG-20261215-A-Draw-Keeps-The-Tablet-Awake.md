---
type: "[[change]]"
id: CHG-20261215-A-Draw-Keeps-The-Tablet-Awake
title: "A draw keeps the tablet awake"
status: merged
owner: user:edwin
created: 2026-12-15
updated: 2026-12-15
source: ["Edwin, 2026-12-14, in the Tone Fill project, after its build 0.1.15 ran on the tablet: \"Btw. the fix seems to work. Can you read the logs and update the other plugins with the same fix?\"", "Edwin, 2026-12-15: \"Both the stay awake and tghe floor-grid have been run on the tablet, so remove any references to this. Do not change the cross rule, mark for future. ... I have done the device run.\""]
commit: "ce6b4b9"
pr: ""
impacts: []
platforms: []
issues: ["[[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]]"]
features: ["[[FEAT-0004-Guides-Screen-Redesign]]"]
reviewed_by: ""
review_date: ""
review_verdict: ""
related: ["[[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]", "[[RISK-0002-Line-Insert-Speed]]"]
---

# A draw keeps the tablet awake

## Summary
A long draw no longer stops when the Supernote goes to sleep. The tablet sleeps 20 seconds after the last touch, and nothing runs while it sleeps, so a draw that took longer than that used to stand still until the next touch. Now "Draw guides" and "Draw fan" ask the tablet to stay awake from before their first step until the draw ends, and they let go in every ending, also when the draw stops early or throws. Edwin ran it on the tablet on 2026-12-15, and the device log shows the request and its release around each of four draws ([[TASK-0070-A-Draw-Keeps-The-Tablet-Awake]]).

## Impact
- **What a person notices.** A draw of 20 s or more, for example the first draw on a page with a template, which reads the template for about 26 s, runs to its end without a touch. Before this change it could stop part way.
- **How it works.** The plugin plays one silent vibration pattern (`Vibration.vibrate([holdMs, 1])` from `react-native`). The tablet's vibration service keeps the processor awake while a pattern plays, and the Supernote has no vibration motor, so nothing is felt or heard. The pattern ends by itself, so a hold is not left behind for long if the plugin's code dies.
- **How long it asks for.** "Draw guides" asks for 5 minutes, because it does not know the number of guides before it has read the template. "Draw fan" estimates its time from the number of lines, doubles it and adds 30 s, between 60 s and 10 minutes. A timer checks every 5 s and asks again when less than 30 s are left.
- **Where it lives.** The rules are pure functions in `src/plan.ts` (`holdMs`, `fanDrawSeconds`, `holdPattern`, `asksAgain`) with unit tests. The two device calls sit in `src/supernote.ts` inside try/catch, so a failure is logged and never fails the draw. No new dependency, permission or path.
- **Log lines.** `PGTIME awake: asked for <n> s`, `PGTIME awake: asking failed: <message>`, `PGTIME awake: released` and `PGTIME awake: release failed: <message>`. The tablet's log of 2026-12-15 holds the first and the third around each of four draws, for example `17:45:14.423` to `17:45:52.034`, 38 s with a 26.3 s template read inside it.
- **README.** A new section, "A long draw and the tablet's sleep", says the tablet sleeps after 20 s without a touch, that the plugin asks it to stay awake during a draw, and that switching off "No Load Shutdown" under Battery stops the sleep at the cost of battery.
- **Not changed.** There is still no clock that notices a sleep, no notice on the screen, and the progress bar still follows wall-clock time. Those are the rest of [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]], which stays `open`.
- `npm test`: 544 passed, 0 failed.
- Risk scan: no new dependency, setting, path or credential. It holds a wake lock for the length of a draw, so a draw costs battery for that time only, and the hold ends by itself after at most 10 minutes.

## Documentation Coverage (All Types Considered)
- features: updated
- requirements: not-applicable
- tasks: updated
- issues: updated
- tests: not-applicable
- workflows: not-applicable
- decisions: not-applicable
- risks: not-applicable
- changes: new
- snapshot: updated

## Follow-ups
- [ ] Edwin decides whether the request alone closes [[ISS-0003-A-Draw-Stops-While-The-Tablet-Sleeps]], or whether the sleep clock and the notice are built too.
