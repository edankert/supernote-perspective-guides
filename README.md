# <img src="assets/icon.svg" alt="" width="40" height="40"> Perspective Guides for Supernote

Perspective Guides is a plugin for Supernote tablets that draws perspective guide lines on the page you are working on. You mark where the vanishing points are, select the marks with the lasso, and tap "Draw guides". The plugin then draws light grey lines that fan out from each vanishing point, plus a darker horizon line, so you can sketch a room, a street or a box with the right angles. The lines go on their own layer, so you can hide or delete them in one go. It works in notes and in documents, with straight guides for ordinary perspective and curved guides for a fish-eye look.

![A panel with guides drawn from two crosses, and below it a panel with one cross that has no guides yet](docs/images/marks-and-guides.png)

*The top panel shows guides drawn from two crosses. The panel below holds one cross that the guides have not been drawn from yet.*

## Draw guides from your marks

1. Draw the vanishing points as marks on the page, with the shape tool's straight lines (see "Marks the plugin understands" below).
2. Select the marks with the lasso. When the selection holds shapes drawn with the shape tool, the lasso menu's "⋯" list has a "Draw guides" item.

   ![A box selected with the lasso, and the lasso menu's list open with the Draw guides item](docs/images/lasso-draw-guides.png)

3. Tap "Draw guides". The guides screen opens and tells you what it found, for example "Found 2 vanishing points".
4. Change a setting if you like (see "The guides screen" below), then tap "Draw".
5. The screen closes and the guides appear on the page. If some lines could not be drawn, the screen stays open and says so.

Drawing again with the same marks replaces the plugin's old guides in that area. Your own lines stay where they are.

### Marks the plugin understands

The Supernote shape tool draws straight lines, so every mark is made of lines.

- **A cross (X).** Two short lines that cross each other. The vanishing point is where they cross. Each line may be about 250 pixels long at most (the page is 1920 × 2560 pixels).
- **A box in perspective.** Draw a box with the line tool, with the sides that run away from you leaning together. The plugin finds the vanishing points where those sides would meet: one, two or three, depending on the box.
- **Two long lines that cross.** The vanishing point is where they cross.
- **A horizon line with lines across it.** If you select more than two loose lines, the flat line that the most others cross is the horizon, and each line that crosses it gives a vanishing point. Lines that fit no mark are left out, and the screen says how many.
- **A frame (a panel).** Draw a level rectangle from four lines joined in a loop, or use a panel from your template. The guides are drawn inside the frame only. A frame you draw yourself wins over a template box.
- **A large circle.** A circle with a radius over 200 pixels sets the circle for fish-eye guides. Alone it is enough when "Lines" is set to "Curved".

Do not draw your own marks in black with the thinnest pen width. The plugin takes such a line for one of its own guides and ignores it. Use another pen or a wider width.

The plugin draws its guides in the thinnest pen width and in black, dark grey or light grey. That is how it recognises its own lines when you select a frame that already has guides in it.

![Four panels with straight guides drawn from boxes](docs/images/straight-from-boxes.png)

*Straight guides drawn from box marks. The guides run through the vanishing points that the boxes' sides point to.*

## The guides screen

The screen opens when you tap "Draw guides". At the top it says what it found. Below that is one row for each setting. Some rows only appear when they apply to your marks.

![The guides screen: number of lines, line colour, horizon, straight or curved lines, vertical lines, where the guides stop, and the layer, with the Draw button at the bottom](docs/images/guides-screen.png)

- **Number of lines.** How many guide lines fan out from each vanishing point. More lines make a denser grid. The upright lines use the same number. Use the − and + buttons; the number goes from 4 to 96 in steps of 4, and starts at 24.
- **Line colour.** The colour of the guide lines: black, dark grey or light grey. Light grey is easiest to draw over.
- **Horizon.** The horizon is the level line through your vanishing points. It is drawn one shade darker than the guides (black when the guides are dark grey or black). Thick also draws it wider, so it stands out.
- **Lines.** Straight: ordinary perspective, every guide is a ruler line. Curved: fish-eye perspective, guides bend like a wide-angle lens and meet at your vanishing points.
- **Spokes.** Shown for fish-eye guides from one vanishing point. Straight keeps the lines through the vanishing point straight, as a real lens does. Bent curves them too, for a livelier look.
- **Type.** Shown for curved guides from two level vanishing points. 2-point: the curves meet at your two vanishing points, as the two sides of a box do. 4-point: the two points are read as the far left and right of the view, and two more are added above and below the middle, so arcs run through all four.
- **Vertical lines.** Shown for straight guides. Adds straight upright lines, evenly spaced, for walls and posts. With three vanishing points the third point has its own lines, so none are added.
- **Stop at.** Shown when you did not draw a frame. Template lines: guides stop at the template box around your marks, as a panel. All layers below: they also stop at the strokes and lines you drew on the page. Don't stop: they cross the whole page.
- **Layer.** Shown in notes. The layer the guides go on. It starts on a layer called "Guides", or on a new layer of that name if the page has none. Tap the row to pick another layer or to type the name of a new one. Drawing again replaces the plugin's old guides in the same area on that layer; your own lines stay. Hide the layer in the Layers panel to see your drawing alone. In a document (a PDF) there is no layer row and the guides go on the current layer.

![Four panels with curved guides: two crosses on a horizon, one cross, two crosses off the horizon, and three crosses](docs/images/curved-guides.png)

*Curved guides from crosses. From the top: two crosses on a level horizon, one cross (fish-eye), two crosses that are not level, and three crosses.*

![One panel with fish-eye guides from a single cross](docs/images/fish-eye-one-cross.png)

*One cross with "Lines" set to "Curved" gives fish-eye guides: the lines bend away from the cross like a wide-angle lens.*

The Layers panel of the Supernote shows the plugin's layer. Hide it to see your drawing without the guides.

![The Supernote Layers panel listing the layers Guides, Main Layer and Background Layer](docs/images/layers-panel.png)

## The "Perspective" button in the toolbar

The toolbar has a "Perspective" button in notes and in documents. It opens a smaller screen that draws one fan of lines for one-point perspective, from a vanishing point in the middle of the page, a little above the centre. It has the same "Number of lines", "Line colour" and "Horizon" rows, and a "Draw fan" button. Use it when you want a quick one-point fan and have no marks to draw.

## Install

1. Download `PerspectiveGuides.snplg` from the [latest release](https://github.com/edankert/supernote-perspective-guides/releases/latest).
2. Connect your Supernote to a computer with a USB cable and copy the file into the `MyStyle` folder on the device.
3. On the Supernote, open Settings → Apps → Plugins and tap "Select Plugin Package". Choose `PerspectiveGuides.snplg`.
4. "Perspective Guides" now appears in the list of plugins.

![The Supernote plugins page with the Select Plugin Package item and Perspective Guides in the list](docs/images/install-plugins-page.png)

## Build from source

You need Node 18 or newer, JDK 19 or newer and the Android SDK 35 (see the [Supernote environment guide](https://docs.supernote.com/en/environment.md)).

```bash
npm install
npm test                  # unit tests for the geometry and the screen logic
npm run build:plugin      # raises the version, then writes build/outputs/PerspectiveGuides.snplg
npm run install:device    # copies the package to MyStyle on a Supernote connected by USB (needs adb)
```

Every `npm run build:plugin` raises the version: `versionCode` goes up by one and the last number of `versionName` goes up by one (0.0.4 becomes 0.0.5). Build with `npm run build:plugin`, not with `./buildPlugin.sh` alone, so that every build that reaches a device has a new version.

To build an exact version name, for example for a release, set `PLUGIN_VERSION`:

```bash
PLUGIN_VERSION=1.0.0 npm run build:plugin
```

`versionName` then becomes 1.0.0 in `PluginConfig.json` and `package.json`, and `versionCode` still goes up by one. The value must look like 1.2.3 and may not be lower than the current version.

Where things are:

- `src/perspective.ts` and `src/guides.ts`: the geometry, with no device calls. Unit-tested in `__tests__/`.
- `src/marks.ts`: reads the lasso's shapes as vanishing points, frames and circles.
- `src/plan.ts`: the screen's choices, texts and rules, also unit-tested.
- `src/supernote.ts`: every call to `sn-plugin-lib`.
- `App.tsx`: the plugin screens. `index.js`: registers the two buttons.
- `PluginConfig.json`: the plugin's identity. Keep `pluginID` unchanged, or the device treats a rebuild as a different plugin.

`sn-plugin-lib` is pinned to 0.2.5. Versions 0.1.65 and earlier use digitiser (EMR) coordinates instead of page pixels, and this code assumes pixels. The plugin asks the device for file read and write permission, to read the page and the lasso selection and to add the guides; it has no internet access (see `SECURITY.md`).

## Licence

MIT. See `LICENSE`. Copyright (c) 2026 Edwin Dankert.
