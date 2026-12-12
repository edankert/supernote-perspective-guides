---
type: "[[task]]"
id: TASK-0056
title: "Run the floor grid and tilted uprights on the device with Edwin"
status: backlog
phase:
owner: user:edwin
created: 2026-12-12
updated: "2026-12-12"
source: ["Edwin, 2026-12-12, answering \"Which of the missing perspective features should be filed as features with tasks?\": \"I think we need to be able to create a floor grid in perspective first and fix the tilted up-rights together. Some of the other items are not necessarily guides and might need a different plugin? Can you group these into extra guide functionality and drawing aides?\"", "Edwin, 2026-12-12, cockpit card 0ea4b8537e36 (verbatim in TASK-0052, Decision record)"]
parent: "[[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]"
effort: "S"
due: ""
depends: ["[[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]]", "[[TASK-0054-Floor-Grid-Row-And-Draw]]", "[[TASK-0055-Tilted-Horizon-From-The-Flatter-Bar-Of-A-Cross]]"]
blocks: []
related: []
tests: ["[[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]]"]
---

# Run the floor grid and tilted uprights on the device with Edwin

Edwin tries the new guides on his Supernote and says whether they look right. A build after [[TASK-0052-Uprights-At-Right-Angles-To-A-Tilted-Horizon]] alone can go to him early for the upright-line steps.

## Definition of Done
- [ ] Each build is made with `npm run build:plugin` and installed with `npm run install:device`; Edwin is told the new version.
- [ ] [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] is run with Edwin, and each step's outcome is in its Evidence, with screenshots over USB where useful. The steps cover: the grid from crosses and from a box with the row on; a small and a large "Number of lines"; a one-point grid; a "+" leaning about 15 degrees; a "+" the Supernote showed at about 3 degrees, which tilts the horizon 3 degrees; a "+" drawn at 0 degrees, which stays level; an X, which stays level; two points at different heights; fish-eye guides with "Floor grid" on; the 4-point curved grid with "Floor grid" on.
- [ ] Edwin's verdict on each planner's choice listed on [[FEAT-0007-Floor-Grid-And-Tilted-Uprights]] ("Agreed design") is recorded: the 1.5 fan factor, how strongly the fan crowds toward the horizon (power 2.2), the 8 px stop of the lines across, the first fish-eye arc a third of the floor height above the far bottom corner, the 30-degree limit for an X, whole-degree rounding of the lean, and the ceiling fallback. Anything he overrules gets its own task.
- [ ] The draw time for a full floor grid at 24 and at 96 lines is recorded for [[RISK-0002-Line-Insert-Speed]].
- [ ] Anything that fails gets its own task.

## Steps
- [ ] Build, install, and tell Edwin the version.
- [ ] Run the check's steps with Edwin and record the results.
- [ ] Ask Edwin about each planner's choice and record his answers.

## Notes
- 2026-12-12: build 1.1.1 (versionCode 60) holds all of TASK-0052 to TASK-0055. It was copied to `MyStyle` on the connected Supernote with `npm run install:device`; the md5 on the device matches the build (`aae957b8…`). It still has to be installed on the Supernote from `MyStyle` before the run. Nothing is pushed to GitHub.

- 2026-12-12: Edwin tried 1.1.1 and reported an empty triangle under the horizon with the grid on, for two points and for one point. [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]] fixed it. Build 1.1.2 (versionCode 61) replaces 1.1.1 in `MyStyle`; the md5 on the device matches the build (`b532c46d…`).

- 2026-12-12: Edwin tried 1.1.2 and said it "looks crazy": the tiles were too small and far tile lines were skipped. [[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]] changed both. Build 1.1.3 (versionCode 62) replaces 1.1.2 in `MyStyle`; the md5 on the device matches the build (`3c5afee7…`).

- 2026-12-12: Edwin tried 1.1.3 and rejected it: no lines near the horizon, and the lines to the vanishing point stop short of it. A screenshot over USB confirmed it. He proposed a different design (his words are under Next Actions). No code was changed after 1.1.3; a picture of the proposal was drawn for him and three decisions were put to him as a cockpit card.

## Next Actions (handoff, 2026-12-12)
- **Decided: a compact guides screen (cockpit card 30d7c9d8a125, 2026-12-12).** On build 1.1.9 Edwin wrote: "Two issues on the guides page ... 1, it scrolls off the bottom and it is unclear that there is more detail below, 2. it should be at the top. I think we need to look at making the options smaller so more can fit onto the main screen. Review and suggest how to handle?" He chose "One short line per row" and "Plain buttons" for the Lines row. It is built in build 1.1.10 ([[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]). Edwin should look at: all nine rows on the screen with "Old guides" first; every explanation on one line; the "Lines" text buttons (Straight, Curved); and "▼ More below" on a list longer than the screen, for example the Layer list on a page with many layers, or a long message at the top. Whether the nine rows fit is worked out from the styles, not seen on the device. Follow-up: the README picture `docs/images/guides-screen.png` shows the old screen; a new screenshot can be taken over USB while Edwin has the screen of build 1.1.10 open.
- **Decided: an "Old guides" row (cockpit card f4704cc39a7c, 2026-12-12).** Edwin asked: "currently the panel gets cleaned/erased before the new guide lines are added, can we have an option to not erase the panel, this would allow for interesting perspective guides to be created in the same panel/screen? Review and suggest". He chose a new row "Old guides" (Replace, Keep), and that Keep stays chosen while the plugin runs. It is built in build 1.1.9 ([[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]). Beside [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]], Edwin should try on the device: (1) draw one set of guides, choose Keep, and draw a second set in the same panel; both sets stay, the line says how many old guides were kept, and the screen stays open; (2) draw again with Replace; every set in the panel goes; (3) the fan screen with Keep, where the "Guides" layer is no longer cleared. The screen staying open after a Keep draw is the implementer's choice and awaits his verdict.
- **Decided: the 4-point grid gets the floor grid (cockpit card 535a67908ee6, 2026-12-12).** Edwin's words are in the Decision record. Built in 1.1.8 ([[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]): the row shows for Curved with two points and "4-point", and the arcs across below the horizon follow the fish-eye rule. Arcs beyond the circle through the two points stay evenly spread. Edwin has not seen it on the device.
- **Waiting for Edwin (2026-12-12).** Build 1.1.10 (versionCode 69) is on the device in `MyStyle`, made with `npm run build:plugin` and copied with `npm run install:device`; the md5 matches the build (`b4797007cabf69df00084273bd159efa`). It is waiting for Edwin to install it and try it. It adds the compact guides screen ([[TASK-0065-Compact-Guides-Screen-Old-Guides-First]]) to build 1.1.9 (versionCode 68, md5 `43d0292f2485a74f622af69d2bf8b5ab`), which added the "Old guides" row ([[TASK-0064-Old-Guides-Row-Replace-Or-Keep]]) to build 1.1.8 (versionCode 67, md5 `67e9ea4c544109581db0fec9eadb21e0`). On top of build 1.1.5 build 1.1.8 holds [[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]] (build 1.1.8, the floor grid for the 4-point grid) and [[TASK-0061-Arcs-Across-For-Fish-Eye-Guides]] and [[TASK-0062-Fish-Eye-Arcs-Across-Reach-The-Bottom-Corners]]. Build 1.1.6 (versionCode 65) held the first of them; on it Edwin reported, in his words (2026-12-12): "The first arc is not correct since this curves this leaves a gap at the left and right bottom corners". Build 1.1.7 starts the arcs at the panel's far bottom corner, so both bottom corners have arcs. TASK-0061: the "Floor grid" row also shows for fish-eye guides (Lines: Curved, one point), and with it on the arcs across below the horizon are spaced by equal floor steps. Build 1.1.5 (versionCode 64) held [[TASK-0060-Lines-Across-Start-At-The-Same-Height-For-One-And-Two-Points]]: the first line across sits a third of the way from the panel's far edge to the horizon at 24 lines, for one point and for two. On build 1.1.4 Edwin asked "why does the floor horizontal lines start higher on the two point?" and, on cockpit card 2badf70328be, answered "Same height for both". It also holds [[TASK-0059-Lines-Across-Over-One-Fan-Denser-Near-The-Horizon]]: the same fan with "Floor grid" on or off, closer together near the horizon, plus lines across the floor for one and two points. It replaces 1.1.1 (an empty triangle under the horizon, [[TASK-0057-Floor-Grid-Lines-Reach-The-Horizon]]), 1.1.2 (tiles too small, far tile lines skipped), and 1.1.3 ([[TASK-0058-Bigger-Floor-Tiles-At-One-Even-Spacing]]; no lines near the horizon). Nothing is pushed.
- **Why this task stops here.** Every remaining box needs Edwin at the device: installing 1.1.10 from `MyStyle`, the 16 steps of [[TST-0008-Floor-Grid-And-Tilted-Uprights-On-Device]] (its floor grid steps now describe 1.1.5), his verdict on each planner's choice (the factor 1.5, the power 2.2 and the 8 px stop), and the draw times at 24 and 96 lines.
- **Earlier open decisions are answered.** Edwin answered the three questions of cockpit card eda01aef0595 (see the Decision record): the fan is closer together toward the horizon, the lines across are equal steps on the floor, and two points get the lines across too.
- **Decided: arcs across for fish-eye guides.** This is no longer an open question. Edwin, in his words (2026-12-12): "add the arcs across for the fish-eye guides." Builds 1.1.6 and 1.1.7 do it. The planner's choices he has not seen on the device are the first arc a third of the floor height above the far bottom corner (the 75-degree limit of build 1.1.6 is gone) and that the row does not show for curved guides from a box or two directions.
- **Set aside.** Tile lines to the vanishing points that replace the fan, in every form tried (1.1.1 to 1.1.3), and the dropping of fan lines. Skipping lines far away to reach the horizon (1.1.2). A spacing that reaches the horizon by shrinking each gap by a fixed share: Edwin declined it in favour of equal floor steps. A drawn tile as the grid's mark, the box's footprint as one tile, a third long line as the one-point horizon, and a 5-degree minimum lean: each closed by Edwin's words below.
- **After the run.** TASK-0052, TASK-0054 and TASK-0055 can move to `done`, then the feature, then the independent review. A failure or an overruled choice gets its own task.
- **Things to check first on the device.** Whether the horizon leans the same way as the drawn bar (the screen shows the tilt without a direction). Whether the Supernote shows whole degrees while a line is drawn (the lean is rounded to whole degrees). Whether the first line across, a third of the way to the horizon at 24 lines, is the right height. Whether the lines across stop at a good place below the horizon (`ACROSS_MIN_GAP_PX`, 8) and whether the denser fan looks right near the horizon (`FAN_LINES_FACTOR` 1.5, `FAN_HORIZON_POWER` 2.2). A full-page grid at 24 lines now adds 17 lines (build 1.1.5), about 1.1 s.
- **Set aside.** Tile lines to the vanishing points that replace the fan, in every form tried (1.1.1 to 1.1.3): they always end below the horizon and leave it bare, which Edwin rejected three times. Skipping tile lines far away (every second, then every fourth) to reach the horizon: built in 1.1.2, rejected by Edwin. A drawn tile as the grid's mark, the box's footprint as one tile, a third long line as the one-point horizon, and a 5-degree minimum lean: each closed by Edwin's words below.
- **Edwin's report on 1.1.1, in his words (2026-12-12).** "The fan out in a grid with 2 vanishing points with floor lines looks wrong now, there are no lines near the horizon (there is a triangle missing), why is this?" and "The same for the one vanishing point as well".
- **Edwin's second message on the proposal, in his words (2026-12-12).** "Can you double the first spacing of the horizontal lines and can you introduce even more lines in the fan out near the horizon? Also does it make sense to have the horizontal lines for a picture with 2 vanishing points and can you paint a picture for the horizontal lines in a curved perspective?"
- **Edwin's report on 1.1.3 and his proposal, in his words (2026-12-12).** "I really don't understand that looks terrible, can you have a look? there are no lines near the horizon at all and the fan out lines are also not going close to the horizon. Is there any way we can keep the fan out lines the same for each of the options (we can discuss if the angle should get smaller closer to the horizon in general, which I think we should do and can we then have the horizontal lines independently of the fan out lines go from wide to smaller to the horizon? Can you draw a picture of this to ensure you have understood. Feel free to push back if this does not make sense."
- **Edwin's report on 1.1.2, in his words (2026-12-12).** "That looks crazy, can we make the boxes significantly bigger closer to the viewer and I don't think we should start changing the distance for the boxes further away. Also, I think the fan-out is wrong it seems to be denser in some places then others?"
- **Edwin's decisions, in his words (2026-12-12).** On the tile: "Do we need this at all, can we not just assume a default spacing? Also, in the guides how does the person specify the size?" On the box: "Probably but this is not really necessary, since the box is only there as a guide?" On the one-point tilt: "Why a third line, why not use the most horizontal line in the cross as the tilt?" On the lean: "On the level bar, you can see the degrees when drawing a line on the supernote, so use the exact drawn bar degrees always."

## Decision record

> [!note] Edwin, 2026-12-12, on cockpit card 535a67908ee6 (the 4-point grid)
> "What is the story with the 4-point grid and arcs?" Then, asked for a picture first: "can you show a picture first?" Then, after seeing it: "yes, add it to the 4-point grid". Built in build 1.1.8 ([[TASK-0063-Floor-Grid-For-The-Four-Point-Curved-Grid]]).

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> 3 questions
> → Accept:
> 1. Floor grid proposal (picture: /private/tmp/claude-502/s/821018871762/scratchpad/floor-grid-proposal.png, sections 1 and 2): how should the fan lines from a vanishing point be spread, for every option? → B. Closer toward the horizon: Looks more like a receding floor. Lines on walls get crowded near eye level and sparse higher up; real wall edges do the opposite. — This is to provide the extra guidance near the horizon ... but to be sure can you research to see what other products do and what the artist guidelines tell us?
> 2. Same picture, section 3: how should the lines across the view be spaced? → Equal steps on the floor: Recommended. True perspective: each line is one step farther away. The lines run out about a quarter of the floor height below the horizon; the fan goes on.
> 3. Same picture, section 2: with two vanishing points, should "Floor grid" add the lines across too? → Yes, add them: Recommended. They are not tile edges there; they mark equal distance, so figures standing on one line are the same size.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> Build 1.1.4: the first line across sits higher with two vanishing points (about half way from the panel edge to the horizon) than with one (about a third of the way). Should it start at the same height for both?
> → Accept — option 1: Same height for both: Recommended. The first line sits about a third of the way to the horizon at 24 lines, set only by "Number of lines". Still true perspective: the size of one floor step is a free choice.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> Should "Floor grid" also show for the 4-point curved grid, spacing its arcs across below the horizon by equal floor steps as the fish-eye guides now do?
> → Accept — option 1: Yes, add it: Recommended. Same rule as fish-eye, including a tilted pair of points. Where a panel reaches below the circle through the two points, the arcs there stay evenly spread, because the floor rule ends at the viewer's feet.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> 2 questions
> → Accept:
> 1. How should the plugin let you keep the old guides in a panel when you draw a second set there? → New row "Old guides": Recommended. A row with Replace (as today, the start value) and Keep. With Keep the new guides are added on the same layer and nothing is removed. A later draw with Replace removes every set in that panel at once.
> 2. If the row is added, should "Keep" stay chosen for the next draw? → Stay while the plugin runs: Recommended. Same as "Floor grid": handy when stacking several sets. The line after a draw says "Kept the old guides", so a forgotten Keep shows. Drawing the same marks twice with Keep doubles the lines.

> [!note] Answered in the bar, asked by agent:claude — 2026-12-12 (user:edwin)
> 2 questions
> → Accept:
> 1. Guides screen: how should the rows get smaller so that all nine fit, with "Old guides" as the first row? → One short line per row: Recommended, and what the picture shows. Each row keeps its name and one line of explanation; the long texts move to the README. Nine rows fit with about a fifth of the screen free.
> 2. Should the "Lines" row keep its two picture buttons (Straight, Curved)? → Plain buttons: As drawn in the picture: Straight and Curved as text buttons like Thick and Thin. Every row is the same height.
