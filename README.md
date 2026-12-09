# Supernote Perspective Guides (prototype)

A Supernote plugin that draws perspective guide lines onto the open page. This first version draws one fan of lines for one-point perspective. It exists to answer two questions on a real device before building 2- and 3-point perspective:

1. How does the device store a straight line? The SDK documents `points` only for polygons; this prototype sends a line as two points.
2. How fast is drawing? The SDK has no batch insert for shapes, so every line is its own `insertGeometry` call.

## What it does

- **Toolbar button "Perspective"** (NOTE and DOC): opens a screen showing the page size. You choose 12, 24 or 48 lines and tap "Draw fan in light grey". The vanishing point is centred horizontally, 40% of the way down the page. The lines go to the current layer. The screen then reports how many lines went in, how many failed, the first error, and the time taken.
- **Lasso button "Inspect shapes"**: appears when a lasso selection contains shapes. It shows the selected shapes as raw JSON. Draw a straight line with the device's own shape tool, lasso it and tap this button to see how the device stores a line.

## Build and install

Requirements: Node 18+, JDK 19+, Android SDK 35 (see https://docs.supernote.com/en/environment.md).

```bash
npm install
npm test            # geometry unit tests
npm run build:plugin    # raises the version, then writes build/outputs/PerspectiveGuides.snplg
npm run install:device  # copies it to MyStyle on a Supernote connected by USB (needs adb)
```

Every `npm run build:plugin` raises the version: `versionCode` goes up by one and the last number of `versionName` goes up by one (0.0.4 becomes 0.0.5). Running `./buildPlugin.sh` on its own builds without raising the version, so the device may not offer the new build as an update.

Without adb, copy `build/outputs/PerspectiveGuides.snplg` to the `MyStyle` folder on the Supernote yourself. Then open Settings → Apps → Plugins → Add Plugin.

## Test on the device

Tip: add a new layer first and draw onto it, so the guides can be hidden or deleted in one go.

1. Open a note, tap the toolbar's plugin button, choose 24, tap "Draw fan in light grey". Write down the report (inserted, failed, total time, slowest line).
2. Close the screen. Do 24 light-grey lines radiate from a point near the middle of the page and reach every page edge?
3. Tap undo once. Does it remove one line or all of them?
4. Repeat with 48 lines and note the time.
5. Draw a straight line with the shape tool, lasso it, tap "Inspect shapes" and copy the JSON.

## Layout

- `src/perspective.ts`: geometry only (clipping, the one-point fan). Unit-tested in `__tests__/perspective.test.ts`.
- `src/supernote.ts`: all calls to `sn-plugin-lib`.
- `App.tsx`: the plugin screen. `index.js`: registers the buttons.
- `PluginConfig.json`: plugin identity. Keep `pluginID` unchanged, or the device treats a rebuild as a different plugin.

`sn-plugin-lib` is pinned to 0.2.5. Versions 0.1.65 and earlier use digitiser (EMR) coordinates instead of page pixels, and this code assumes pixels.
