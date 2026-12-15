---
type: roadmap
id: ROADMAP
status: draft
owner: team:docs
created: 2026-01-26
updated: 2026-12-15
tags: [roadmap]
---

# Roadmap

## Released
- **1.0.0, 2026-12-10** ([[REL-0001-v1.0.0]]). The first public release, on GitHub. Guides from marks the user draws and lassoes: straight guides for one, two or three vanishing points, curved guides for fish-eye and four-point views, the guides screen, and guides on their own layer.
- **1.1.0, 2026-12-11** ([[REL-0002-v1.1.0]]). Guides fill the panel as the page looks: a line drawn across a template box splits it, and white pen over a template line merges two boxes ([[FEAT-0006-Panels-Drawn-On-The-Page]]). The guides screen got its present layout.

## Now
- A floor grid in perspective, and upright lines that lean with a tilted horizon ([[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]). It is built, as build 1.1.14, and waits for a run on the Supernote with Edwin ([[TASK-0056-Run-Floor-Grid-And-Tilted-Uprights-On-Device]]).- The listing in InkHub, the plugin directory on the Supernote. Edwin, 2026-12-10: "the intention is for it to be available using the supernote plugin directory in inkhub." The form is filled in; sending it is Edwin's step ([[TASK-0036-Publish-On-GitHub]]).
- Checks on the Supernote that are still open for parts already released: guides from marks ([[FEAT-0002-Two-And-Three-Point]]), curved guides ([[FEAT-0003-Curved-Guides]]) and the guides screen ([[FEAT-0004-Guides-Screen-Redesign]]).

## Set aside
- Saving the page as a custom template ([[TASK-0042-Probe-Saving-The-Page-As-A-Template]]). Edwin, 2026-12-11: "Let's park the template saving for now, this works satisfactory."

## Later: working inside a scene that is already set up
Edwin, 2026-12-12: these need something already drawn, or a known place for things, beyond setting up the first perspective, so they belong to a different phase. None is filed yet.
- A grid on a wall, for rows of windows and doors. It reuses the floor grid's maths.
- A guide through a chosen point: a line from each vanishing point through a tick the artist marks, for figure heights at any depth.
- Slope points: a vanishing point straight above or below a horizon point, for stairs, ramps and roofs.
- Drawing aids, which construct part of one object and may need a second lasso button or a plugin of their own: the ellipse inside a square drawn in perspective, one face divided into equal parts, and one face repeated into the distance.

## Later: drawing aids from the pen events
Edwin, 2026-12-15: "But later, do not build this now, just document that this is what we should be doing." The plan is in [[ISS-0005-What-The-Pen-Events-Deliver-Is-Not-Known]].
- **First step: a throwaway "Event Probe" plugin in its own repo.** One run on the Supernote shows what the pen-up and pen-movement events deliver. It also shows whether they arrive when the plugin has no screen open.
- **What it would decide.** It decides whether a line can snap to a guide right after the pen lifts. The same goes for mirror drawing and sending each pen's lines to one layer.

## Later: enhancements that are not needed
Edwin, 2026-12-12: not necessary, because the current marks already handle these. None is filed yet.
- A distortion circle: the circle inside which drawings do not look stretched.
- Setups without marks: pick eye level, number of points and lens for a panel, with no box to draw.
- Tidying: a shade or line count per vanishing point, an empty circle where the lines meet, and the same guides again in another panel.
