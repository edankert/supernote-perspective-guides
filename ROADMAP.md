---
type: roadmap
id: ROADMAP
status: draft
owner: team:docs
created: 2026-01-26
updated: 2026-12-12
tags: [roadmap]
---

# Roadmap

## Now
- Draw a floor grid in perspective, and upright lines that lean with a tilted horizon ([[FEAT-0007-Floor-Grid-And-Tilted-Uprights]]).
- Publish the plugin for other Supernote owners: the first public release, 1.0.0 on GitHub ([[FEAT-0005-First-Public-Release]]).
- Run the one-point prototype on a Supernote and record how lines are stored, how fast they insert, and how undo behaves ([[FEAT-0001-One-Point-Prototype]]).

## Next
- Let the user place vanishing points and draw 1-, 2- and 3-point perspective ([[FEAT-0002-Two-And-Three-Point]]).

## Later: working inside a scene that is already set up
Edwin, 2026-12-12: these need something already drawn, or a known place for things, beyond setting up the first perspective, so they belong to a different phase. None is filed yet.
- A grid on a wall, for rows of windows and doors. It reuses the floor grid's maths.
- A guide through a chosen point: a line from each vanishing point through a tick the artist marks, for figure heights at any depth.
- Slope points: a vanishing point straight above or below a horizon point, for stairs, ramps and roofs.
- Drawing aids, which construct part of one object and may need a second lasso button or a plugin of their own: the ellipse inside a square drawn in perspective, one face divided into equal parts, and one face repeated into the distance.

## Later: enhancements that are not needed
Edwin, 2026-12-12: not necessary, because the current marks already handle these. None is filed yet.
- A distortion circle: the circle inside which drawings do not look stretched.
- Setups without marks: pick eye level, number of points and lens for a panel, with no box to draw.
- Tidying: a shade or line count per vanishing point, an empty circle where the lines meet, and the same guides again in another panel.
