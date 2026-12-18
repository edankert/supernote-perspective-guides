import {floodFill, type CellGrid} from '../src/pixels';
import {BEND_CHOICES, BEND_DEFAULT, SPOKES_CHOICES, CURVED_NEEDS_MESSAGE, NOT_A_BOX_MESSAGE, GUIDES_LAYER_NAME, cutCurves, cutGuides, cutGuideLines, cutCurvedLines, guidesInput, guidesScreenState, lineKey, isMarkLine, markCentre, chooseGuidesLayer, describeMarks, elementsInsideRects, isNoteFile, targetRects, BACKGROUND_LAYER_ID, LINE_COLOURS, LINE_COUNT_DEFAULT, LINE_COUNT_MAX, LINE_COUNT_MIN, NO_LAYERS_MESSAGE, PDF_LAYER_MESSAGE, RECOGNITION_NOTE_MESSAGE, RECOGNITION_UNDO_WARNING, READING_TEMPLATE_MESSAGE, elementOnLayer, hiddenPanelLayers, TWO_POINTS_CHOICES, closesAfterDraw, drawFailure, defaultLayerChoice, freeLayerId, canMakeLayer, fanPicksLayer, PAGE_FULL_MESSAGE, freshLayerName, guideElementsToRemove, lassoMarks, taggedAmong, horizonColour, horizonWidth, PEN_SIZES, LINE_WIDTH_DEFAULT, penSizeLabel, layersVerdict, pickableLayers, resolveLayerChoice, panelSentence, pageStrokeKind, stepLineCount, FAN_ROWS, ROW_DESCRIPTIONS, ROW_DESCRIPTION_MAX, showsMoreBelow, MORE_BELOW_TOLERANCE, guidesRows, layersTopFirst, type GuidesScreenState, type RowKey, OLD_GUIDES_CHOICES, OLD_GUIDES_DEFAULT, afterDrawMessage, fanRows, keptSentence, oldGuidesAction} from '../src/plan';
import {choiceKey, choiceLabel, isTicked, panelChoices, sourcesAfterRemember, sourcesSummary, startingSources, toggleChoice, type PanelSources} from '../src/panels';
import * as plan from '../src/plan';
import {GUIDE_WIDTH, HORIZON_WIDTH_THICK, isPluginGuide} from '../src/marks';
import {guideLines} from '../src/guides';
import type {GuidePart} from '../src/tag';
import type {Point, Segment} from '../src/perspective';

describe('chooseGuidesLayer', () => {
  it('reuses the layer named Guides', () => {
    const layers = [
      {name: 'Background', layerId: -1},
      {name: 'Main Layer', layerId: 0},
      {name: GUIDES_LAYER_NAME, layerId: 3},
    ];
    expect(chooseGuidesLayer(layers)).toEqual({layerId: 3, exists: true});
  });
  it('takes the lowest free id when there is no Guides layer (TASK-0095)', () => {
    const layers = [
      {name: 'Background', layerId: -1},
      {name: 'Main Layer', layerId: 0},
      {name: 'Ink', layerId: 2},
    ];
    expect(chooseGuidesLayer(layers)).toEqual({layerId: 1, exists: false});
    expect(chooseGuidesLayer([...layers, {name: 'Pencil', layerId: 1}])).toEqual({layerId: 3, exists: false});
  });
  it('takes id 1 when only the background exists, and when the list is empty', () => {
    expect(chooseGuidesLayer([{name: 'Background', layerId: -1}])).toEqual({layerId: 1, exists: false});
    expect(chooseGuidesLayer([])).toEqual({layerId: 1, exists: false});
  });
  it('has no layer to give on a full page without Guides', () => {
    const full = [
      {name: 'Background', layerId: -1},
      {name: 'Main Layer', layerId: 0},
      {name: 'A', layerId: 1},
      {name: 'B', layerId: 2},
      {name: 'C', layerId: 3},
    ];
    expect(chooseGuidesLayer(full)).toEqual({layerId: null, exists: false});
  });
});

describe('targetRects', () => {
  const size = {width: 1920, height: 2560};
  it('uses the page when there are no panels', () => {
    expect(targetRects([], size)).toEqual([{left: 0, top: 0, right: 1920, bottom: 2560}]);
  });
  it('uses every panel when there are some', () => {
    const panels = [
      {left: 100, top: 100, right: 900, bottom: 700},
      {left: 100, top: 900, right: 900, bottom: 1500},
    ];
    expect(targetRects(panels, size)).toEqual(panels);
  });
});

describe('describeMarks', () => {
  const panel = {left: 100, top: 100, right: 900, bottom: 700};
  it('names points and panel', () => {
    const pts = [
      {x: 1, y: 2},
      {x: 3, y: 4},
    ];
    expect(describeMarks({kind: 'ok', points: pts, panels: [panel]})).toBe('Found 2 vanishing points. Panel 800 × 600 px.');
  });
  it('uses the singular for one point and says nothing about panels when there is none', () => {
    expect(describeMarks({kind: 'ok', points: [{x: 1, y: 2}], panels: []})).toBe(
      'Found 1 vanishing point.',
    );
  });
  it('passes an error sentence through', () => {
    expect(describeMarks({kind: 'error', message: 'Nothing to read.'})).toBe('Nothing to read.');
  });
  it('describes a box and says its points are off the page', () => {
    const pts = [
      {x: -3000, y: 1000},
      {x: 5000, y: 1000},
    ];
    expect(describeMarks({kind: 'ok', points: pts, panels: [], boxes: [pts]}, {width: 1920, height: 2560})).toBe(
      'A box: 2 vanishing points, both off the page.',
    );
  });
  it('names the tilt of a one-point horizon in whole degrees (TASK-0055)', () => {
    const one = [{x: 700, y: 900}];
    expect(describeMarks({kind: 'ok', points: one, panels: [], tilt: (12 * Math.PI) / 180})).toBe('Found 1 vanishing point. Tilted horizon: 12 degrees.');
    expect(describeMarks({kind: 'ok', points: [{x: 500, y: 400}], panels: [panel], tilt: (-3 * Math.PI) / 180})).toBe(
      'Found 1 vanishing point. Tilted horizon: 3 degrees. Panel 800 × 600 px.',
    );
    expect(describeMarks({kind: 'ok', points: one, panels: [], tilt: Math.PI / 180})).toBe('Found 1 vanishing point. Tilted horizon: 1 degree.');
  });
  it('names no tilt when the cross is steeply above the panel, where the guides ignore it (TASK-0071)', () => {
    const tilt = (12 * Math.PI) / 180;
    const rect = {left: 100, top: 200, right: 1300, bottom: 1700};
    const page = {width: 1920, height: 2560};
    expect(describeMarks({kind: 'ok', points: [{x: 700, y: 150}], panels: [rect], tilt}, page)).toBe('Found 1 vanishing point. Panel 1200 × 1500 px.');
    expect(describeMarks({kind: 'ok', points: [{x: 700, y: 900}], panels: [rect], tilt}, page)).toBe(
      'Found 1 vanishing point. Tilted horizon: 12 degrees. Panel 1200 × 1500 px.',
    );
  });
  it('adds no tilt sentence without a tilt', () => {
    expect(describeMarks({kind: 'ok', points: [{x: 700, y: 900}], panels: []})).toBe('Found 1 vanishing point.');
  });
  it('describes marks beside a box and counts the lines left out', () => {
    const boxPts = [{x: -3000, y: 1000}];
    const pts = [...boxPts, {x: 960, y: 1200}];
    expect(describeMarks({kind: 'ok', points: pts, panels: [panel], boxes: [boxPts], leftOut: 4})).toBe(
      'A box: 1 vanishing point. Other marks: 1 vanishing point. 4 lines were left out because they fit no mark. Draw a box in perspective instead of loose lines. Panel 800 × 600 px.',
    );
  });
});

describe('elementsInsideRects', () => {
  const rectA = {left: 100, top: 100, right: 900, bottom: 700};
  const rectB = {left: 100, top: 900, right: 900, bottom: 1500};
  const line = (n: number, layer: number, a: [number, number], b: [number, number]) => ({
    layerNum: layer,
    numInPage: n,
    geometry: {points: [{x: a[0], y: a[1]}, {x: b[0], y: b[1]}]},
  });
  const els = [
    line(0, 3, [100, 100], [900, 700]),
    line(1, 3, [100, 900], [900, 1500]),
    line(2, 3, [100, 100], [900, 1500]),
    line(3, 0, [100, 100], [900, 700]),
  ];
  it('picks only guides inside the panel being drawn', () => {
    expect(elementsInsideRects(els, 3, [rectA])).toEqual([0]);
    expect(elementsInsideRects(els, 3, [rectB])).toEqual([1]);
  });
  it('picks guides of every panel being drawn', () => {
    expect(elementsInsideRects(els, 3, [rectA, rectB])).toEqual([0, 1]);
  });
  it('ignores other layers and lines that leave the panel', () => {
    expect(elementsInsideRects(els, 3, [rectA])).not.toContain(3);
    expect(elementsInsideRects(els, 3, [rectA])).not.toContain(2);
  });
  it('allows a few pixels of tolerance', () => {
    const near = [line(7, 3, [97, 103], [903, 697])];
    expect(elementsInsideRects(near, 3, [rectA])).toEqual([7]);
    expect(elementsInsideRects(near, 3, [rectA], 0)).toEqual([]);
  });
  it('skips elements with missing fields', () => {
    const odd = [
      {layerNum: 3, geometry: {points: [{x: 200, y: 200}, {x: 300, y: 300}]}},
      {layerNum: 3, numInPage: 1, geometry: null},
      {layerNum: 3, numInPage: 2, geometry: {points: [{x: 200, y: 200}]}},
      {numInPage: 3, geometry: {points: [{x: 200, y: 200}, {x: 300, y: 300}]}},
    ];
    expect(elementsInsideRects(odd, 3, [rectA])).toEqual([]);
  });
});

describe('isNoteFile', () => {
  it('is true for .note files, whatever the case', () => {
    expect(isNoteFile('/sdcard/Note/Sketch.note')).toBe(true);
    expect(isNoteFile('/sdcard/Note/Sketch.NOTE')).toBe(true);
  });
  it('is false for PDFs and other documents', () => {
    expect(isNoteFile('/sdcard/Document/Book.pdf')).toBe(false);
    expect(isNoteFile('/sdcard/Document/a.note.pdf')).toBe(false);
  });
});

describe('markCentre', () => {
  it('is the middle of the marks, ignoring the plugin guides', () => {
    const shapes = [
      {type: 'straightLine', points: [{x: 100, y: 200}, {x: 300, y: 400}]},
      {type: 'straightLine', points: [{x: 0, y: 0}, {x: 2000, y: 2000}], penWidth: 100, penColor: 157},
    ];
    expect(markCentre(shapes)).toEqual({x: 200, y: 300});
  });
  it('uses a circle centre and gives null for nothing', () => {
    expect(markCentre([{type: 'GEO_circle', ellipseCenterPoint: {x: 50, y: 60}}])).toEqual({x: 50, y: 60});
    expect(markCentre([])).toBeNull();
  });
  it('ignores the (0, 0) ellipse centre the device stores on every straight line', () => {
    // The lasso from Edwin's second panel (device, 2026-12-10): a horizon and one short crossing line.
    const blank = {ellipseCenterPoint: {x: 0, y: 0}, ellipseMajorAxisRadius: 0, ellipseMinorAxisRadius: 0, penColor: 0};
    const shapes = [
      {...blank, type: 'straightLine', penWidth: 919, points: [{x: 168, y: 864}, {x: 1828, y: 864}]},
      {...blank, type: 'straightLine', penWidth: 820, points: [{x: 1039, y: 818}, {x: 1039, y: 912}]},
    ];
    expect(markCentre(shapes)).toEqual({x: 998, y: 865});
  });
});

describe('lineKey', () => {
  it('is the same whichever end comes first and rounds to pixels', () => {
    expect(lineKey([{x: 1.2, y: 2.4}, {x: 10, y: 20}])).toBe(lineKey([{x: 10.2, y: 19.6}, {x: 1, y: 2}]));
    expect(lineKey([{x: 1, y: 2}, {x: 10, y: 20}])).not.toBe(lineKey([{x: 1, y: 3}, {x: 10, y: 20}]));
  });
});

describe('cutGuides', () => {
  const cells = new Uint8Array(6 * 4);
  for (let c = 0; c < 6; c++) {
    cells[c] = 1;
    cells[18 + c] = 1;
  }
  for (let r = 0; r < 4; r++) {
    cells[r * 6] = 1;
    cells[r * 6 + 5] = 1;
  }
  const grid: CellGrid = {cols: 6, rows: 4, cell: 10, cells};
  const region = floodFill(grid, {col: 1, row: 1});
  it('cuts the lines inside the box and drops the ones that miss it', () => {
    const out = cutGuides(
      [
        {a: {x: 0, y: 25}, b: {x: 60, y: 25}},
        {a: {x: 0, y: 5}, b: {x: 60, y: 5}},
      ],
      [{x: -500, y: 25}],
      region,
      null,
    );
    expect(out).toHaveLength(1);
    expect(out[0].a.x).toBeGreaterThanOrEqual(10);
    expect(out[0].b.x).toBeLessThanOrEqual(50);
  });
});

describe('elementsInsideRects with many-point elements', () => {
  const rect = {left: 100, top: 100, right: 500, bottom: 500};
  const el = (n: number, pts: {x: number; y: number}[]) => ({layerNum: 3, numInPage: n, geometry: {points: pts}});
  it('keeps a curve wholly inside and leaves one with a point outside', () => {
    const inside = Array.from({length: 33}, (_, i) => ({x: 120 + i * 10, y: 300 + Math.sin(i / 5) * 50}));
    const stray = [...inside.slice(0, 32), {x: 900, y: 300}];
    expect(elementsInsideRects([el(1, inside), el(2, stray)], 3, [rect])).toEqual([1]);
  });
});

describe('guidesScreenState', () => {
  const rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const level = (x: number) => ({x, y: 900});
  const vertical = {x: 700, y: -4000};
  it('shows the straight screen as before, whatever the points; "Floor grid" only for one or two level points', () => {
    const cases: [Point[], boolean][] = [
      [[], false],
      [[level(1)], true],
      [[level(1), level(2)], true],
      [[level(1), level(2), level(3)], false],
    ];
    for (const [pts, showGrid] of cases) {
      expect(guidesScreenState(pts, rect, 'straight')).toEqual({showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: true, showGrid, canDraw: true, message: null});
    }
  });
  it('curved with no points: message, no Draw', () => {
    expect(guidesScreenState([], rect, 'curved')).toEqual({showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: false, canDraw: false, message: CURVED_NEEDS_MESSAGE});
  });
  it('curved with one point: fish-eye, Spokes and Floor grid shown', () => {
    expect(guidesScreenState([level(700)], rect, 'curved')).toEqual({showSpokes: true, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: true, canDraw: true, message: null});
  });
  it('curved with two level points not from a box: Two points shown, no Spokes', () => {
    expect(guidesScreenState([level(200), level(1200)], rect, 'curved')).toEqual({showSpokes: false, showBend: false, showTwoPoints: true, showVerticals: false, showGrid: false, canDraw: true, message: null});
  });
  it('curved with two points, one vertical: message, no Draw', () => {
    const s = guidesScreenState([level(200), vertical], rect, 'curved');
    expect(s.canDraw).toBe(false);
    expect(s.message).toBe(CURVED_NEEDS_MESSAGE);
    expect(s.showSpokes).toBe(false);
  });
  it('curved with three points of a square box: box guides, no Spokes', () => {
    const pts = [{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}];
    expect(guidesScreenState(pts, rect, 'curved')).toEqual({showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: false, canDraw: true, message: null});
  });
  it('curved with three points no square box could make: says so, no Draw', () => {
    const s = guidesScreenState([{x: 300, y: 300}, {x: 300, y: 300}, {x: 1000, y: 500}], rect, 'curved');
    expect(s).toEqual({showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: false, canDraw: false, message: NOT_A_BOX_MESSAGE});
    expect(NOT_A_BOX_MESSAGE).toMatch(/cannot be the corners of a square box/);
  });
  it('curved with two level points from a box: draws', () => {
    const s = guidesScreenState([level(200), level(1200)], rect, 'curved', true);
    expect(s.canDraw).toBe(true);
    expect(s.showTwoPoints).toBe(true);
  });
  it('shows "Two points" only for Curved with exactly two level points, from crosses or a box', () => {
    expect(guidesScreenState([level(200), level(1200)], rect, 'curved', false).showTwoPoints).toBe(true);
    expect(guidesScreenState([level(200), level(1200)], rect, 'curved', true).showTwoPoints).toBe(true);
    expect(guidesScreenState([level(200), level(1200)], rect, 'straight', false).showTwoPoints).toBe(false);
    expect(guidesScreenState([level(700)], rect, 'curved').showTwoPoints).toBe(false);
    expect(guidesScreenState([level(200), vertical], rect, 'curved').showTwoPoints).toBe(false);
    expect(guidesScreenState([], rect, 'curved').showTwoPoints).toBe(false);
    expect(guidesScreenState([{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}], rect, 'curved').showTwoPoints).toBe(false);
  });
  it('three crosses in a blunt triangle (page 2, panel 4) can be drawn; points no fit has at right angles cannot', () => {
    const panel = {left: 162, top: 1894, right: 1823, bottom: 2457};
    const s = guidesScreenState([{x: 1018, y: 1938}, {x: 422, y: 2379}, {x: 1612, y: 2375}], panel, 'curved');
    expect(s).toEqual({showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: false, canDraw: true, message: null});
  });
  it('there is no Curve strength on the screen state', () => {
    expect(Object.keys(guidesScreenState([level(700)], rect, 'curved'))).not.toContain('showStrength');
  });
  it('the message names the box too', () => {
    expect(CURVED_NEEDS_MESSAGE).toMatch(/a box or crosses/);
  });
  it('the message says what curved guides need', () => {
    expect(CURVED_NEEDS_MESSAGE).toMatch(/one point.*two points on a horizon/);
  });
});

describe('guidesInput', () => {
  const big = {centre: {x: 500, y: 600}, radius: 400};
  const error = {kind: 'error' as const, message: 'none', circle: big, panels: []};
  it('passes an ok result through', () => {
    expect(guidesInput({kind: 'ok', points: [{x: 1, y: 2}], panels: [], circle: big}, 'straight')).toEqual({points: [{x: 1, y: 2}], panels: [], circle: big, fromBox: false});
  });
  it('turns a lone large circle into one point only for Curved', () => {
    expect(guidesInput(error, 'curved')).toEqual({points: [big.centre], panels: [], circle: big, fromBox: false});
    expect(guidesInput(error, 'straight')).toBeNull();
    expect(guidesInput({kind: 'error', message: 'x'}, 'curved')).toBeNull();
  });
  it('says fromBox when every point came from a box', () => {
    const pts = [{x: 1, y: 2}, {x: 3, y: 4}];
    expect(guidesInput({kind: 'ok', points: pts, panels: [], boxes: [pts]}, 'curved')?.fromBox).toBe(true);
    expect(guidesInput({kind: 'ok', points: pts, panels: []}, 'curved')?.fromBox).toBe(false);
    expect(guidesInput({kind: 'ok', points: [...pts, {x: 5, y: 6}], panels: [], boxes: [pts]}, 'curved')?.fromBox).toBe(false);
  });
  it('carries the tilt of a one-point horizon, and has none when the marks have none (TASK-0055)', () => {
    const one = [{x: 700, y: 900}];
    expect(guidesInput({kind: 'ok', points: one, panels: [], tilt: 0.2}, 'straight')?.tilt).toBe(0.2);
    expect(guidesInput({kind: 'ok', points: one, panels: []}, 'straight')).not.toHaveProperty('tilt');
  });
});

describe('cutCurves', () => {
  it('cuts each curve and flattens the pieces', () => {
    const cells = new Uint8Array(25 * 25).fill(1);
    const region = {cols: 25, rows: 25, cell: 4, cells};
    const blocked = new Uint8Array(25 * 25);
    for (let r = 0; r < 25; r++) {
      blocked[r * 25 + 12] = 1;
    }
    const line = [{x: 5, y: 40}, {x: 95, y: 40}];
    expect(cutCurves([line, line], region, blocked)).toHaveLength(4);
  });
});

describe('stepLineCount', () => {
  it('opens at 24 and moves in steps of 4', () => {
    expect(LINE_COUNT_DEFAULT).toBe(24);
    expect(stepLineCount(24, 1)).toBe(28);
    expect(stepLineCount(24, -1)).toBe(20);
  });
  it('stops at 4 and at 96', () => {
    expect(stepLineCount(LINE_COUNT_MIN, -1)).toBe(4);
    expect(stepLineCount(LINE_COUNT_MAX, 1)).toBe(96);
    expect(stepLineCount(8, -1)).toBe(4);
    expect(stepLineCount(92, 1)).toBe(96);
  });
});

describe('colours and the horizon', () => {
  it('offers black, dark grey and light grey with the SDK pen colours', () => {
    expect(LINE_COLOURS.map(c => [c.label, c.penColor])).toEqual([['Black', 0], ['Dark grey', 157], ['Light grey', 201]]);
  });
  it('draws the horizon one shade darker than the lines', () => {
    expect(horizonColour(201)).toBe(157);
    expect(horizonColour(157)).toBe(0);
    expect(horizonColour(0)).toBe(0);
  });
  it('lists the fourteen pen sizes of the standard, thinnest first, none under 100 units (TASK-0079)', () => {
    expect(PEN_SIZES.map(s => s.label)).toEqual(['0.05', '0.075', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1.0', '1.5', '2.0']);
    expect(PEN_SIZES.map(s => s.units)).toEqual([100, 144, 192, 288, 384, 480, 576, 672, 864, 960, 1056, 1152, 1728, 2304]);
    const units = PEN_SIZES.map(s => s.units);
    expect([...units].sort((a, b) => a - b)).toEqual(units);
    expect(new Set(units).size).toBe(units.length);
    expect(units.every(u => u >= 100)).toBe(true);
    expect(LINE_WIDTH_DEFAULT).toBe(100);
    expect(penSizeLabel(1152)).toBe('1.0');
  });
  it('gives the next size up for a thick horizon, the same size at 2.0, and the line size for a thin one (TASK-0079)', () => {
    expect(horizonWidth('thick', 100)).toBe(144);
    expect(horizonWidth('thick', 1152)).toBe(1728);
    expect(horizonWidth('thick', 2304)).toBe(2304);
    expect(horizonWidth('thin', 100)).toBe(100);
    expect(horizonWidth('thin', 1152)).toBe(1152);
    expect(horizonWidth('thick')).toBe(144);
    for (const s of PEN_SIZES) {
      expect(horizonWidth('thick', s.units)).toBeGreaterThanOrEqual(horizonWidth('thin', s.units));
    }
  });
  it('keeps the pen rule for untagged lines at 100 and 200 in a guide colour; a tagged line at any size is a guide (TASK-0079)', () => {
    for (const c of LINE_COLOURS) {
      const pen = (w: number) => isPluginGuide({type: 'straightLine', penColor: horizonColour(c.penColor), penWidth: w});
      expect(pen(100)).toBe(true);
      expect(pen(200)).toBe(true);
      for (const w of [144, 192, 1152, 2304]) {
        expect(pen(w)).toBe(false);
      }
    }
    const tagged = (w: number) => ({numInPage: 5, layerNum: 1, userData: 'pg1|k3x9a2|guide', geometry: {type: 'straightLine', penWidth: w, penColor: 0, points: [{x: 0, y: 0}, {x: 9, y: 9}]}});
    const untagged = (n: number, w: number) => ({numInPage: n, layerNum: 1, geometry: {type: 'straightLine', penWidth: w, penColor: 0, points: [{x: 0, y: 0}, {x: 9, y: 9}]}});
    const els = [{...tagged(144), numInPage: 1}, untagged(2, 144), untagged(3, 192), untagged(4, 2304), untagged(5, 100)] as unknown as Parameters<typeof guideElementsToRemove>[0];
    expect(guideElementsToRemove(els, 1, [{left: -10, top: -10, right: 100, bottom: 100}])).toEqual([1, 5]);
  });
});

describe('the new choice labels', () => {
  it('renames Two directions and Both ends, and adds Don\'t stop', () => {
    expect(TWO_POINTS_CHOICES.map(c => c.label)).toEqual(['2-point', '4-point']);
    expect(READING_TEMPLATE_MESSAGE).toBe('Reading the template…');
  });
});

describe('layer choices', () => {
  const layers = [
    {name: 'Background', layerId: BACKGROUND_LAYER_ID},
    {name: 'Main Layer', layerId: 0},
    {name: 'Guides', layerId: 2},
  ];
  it('lists every layer but the background', () => {
    expect(pickableLayers(layers).map(l => l.name)).toEqual(['Main Layer', 'Guides']);
  });
  it('chooses the Guides layer when the page has it, else a new layer called Guides', () => {
    expect(defaultLayerChoice(layers)).toEqual({kind: 'existing', layerId: 2});
    expect(defaultLayerChoice([layers[0], layers[1]])).toEqual({kind: 'new', name: 'Guides'});
    expect(freshLayerName([layers[0], layers[1]])).toBe('Guides');
    expect(freshLayerName(layers)).toBe('Guides 2');
    expect(freshLayerName([...layers, {name: 'Guides 2', layerId: 3}])).toBe('Guides 3');
  });
  it('resolves an existing layer, and null when the page no longer has it', () => {
    expect(resolveLayerChoice(layers, {kind: 'existing', layerId: 0})).toEqual({layerId: 0, name: 'Main Layer', exists: true});
    expect(resolveLayerChoice(layers, {kind: 'existing', layerId: 9})).toBeNull();
    expect(resolveLayerChoice(layers, {kind: 'existing', layerId: BACKGROUND_LAYER_ID})).toBeNull();
  });
  it('makes a new layer on the lowest free id, with the typed name trimmed', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: '  Sketch '})).toEqual({layerId: 1, name: 'Sketch', exists: false});
    expect(resolveLayerChoice([layers[0]], {kind: 'new', name: 'Guides'})).toEqual({layerId: 1, name: 'Guides', exists: false});
  });
  it('fills a gap in the ids: a page with ids 1 and 3 gives 2 for a new layer, where it used to give 4', () => {
    const gap = [layers[0], layers[1], {name: 'A', layerId: 1}, {name: 'B', layerId: 3}];
    expect(resolveLayerChoice(gap, {kind: 'new', name: 'Sketch'})).toEqual({layerId: 2, name: 'Sketch', exists: false});
  });
  it('cannot make a new layer on a full page, but still means a layer whose name the page has', () => {
    const full = [layers[0], layers[1], {name: 'A', layerId: 1}, {name: 'B', layerId: 2}, {name: 'C', layerId: 3}];
    expect(resolveLayerChoice(full, {kind: 'new', name: 'Sketch'})).toBeNull();
    expect(resolveLayerChoice(full, {kind: 'new', name: 'B'})).toEqual({layerId: 2, name: 'B', exists: true});
  });
  it('draws on the layer a typed name already has, not a second layer with the same name', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: 'Main Layer'})).toEqual({layerId: 0, name: 'Main Layer', exists: true});
  });
  it('cannot draw to a new layer with an empty name', () => {
    expect(resolveLayerChoice(layers, {kind: 'new', name: ''})).toBeNull();
    expect(resolveLayerChoice(layers, {kind: 'new', name: '   '})).toBeNull();
  });
});

describe('layersVerdict', () => {
  it('refuses a note whose page has no layer but the background', () => {
    expect(layersVerdict([], true)).toEqual({canDraw: false, message: NO_LAYERS_MESSAGE});
    expect(layersVerdict([{name: 'Background', layerId: -1}], true)).toEqual({canDraw: false, message: NO_LAYERS_MESSAGE});
    expect(NO_LAYERS_MESSAGE).toBe("This note has no layer to draw on, so Perspective Guides can't draw in it. Use a standard note instead.");
    expect(NO_LAYERS_MESSAGE).not.toMatch(/recognition/);
  });
  it('lets a real-time recognition note draw, with a sentence of its own and the undo warning worded as the task says (TASK-0104)', () => {
    expect(layersVerdict([], true, true)).toEqual({canDraw: true, message: RECOGNITION_NOTE_MESSAGE});
    expect(RECOGNITION_NOTE_MESSAGE).toBe('This is a real-time recognition note. It has no layers, so the guides go on the page with your writing.');
    expect(RECOGNITION_UNDO_WARNING).toBe("Drawing here clears undo, so writing from before the guides can't be undone.");
  });
  it('allows a note with a layer, waits while the layers are being read, and lets a PDF draw on its current layer', () => {
    expect(layersVerdict([{name: 'Main Layer', layerId: 0}], true)).toEqual({canDraw: true, message: null});
    expect(layersVerdict(null, true)).toEqual({canDraw: false, message: null});
    expect(layersVerdict(null, false)).toEqual({canDraw: true, message: PDF_LAYER_MESSAGE});
  });
});

describe('free layer ids and a full page (TASK-0095)', () => {
  const bg = {name: 'Background Layer', layerId: -1};
  const main = {name: 'Main Layer', layerId: 0};
  const at = (...ids: number[]) => ids.map(id => ({name: 'L' + id, layerId: id}));
  const full = [bg, main, ...at(1, 2, 3)];
  it('freeLayerId gives 1 with only Main Layer, 2 with ids 1 and 3, and null with ids 1, 2 and 3', () => {
    expect(freeLayerId([bg, main])).toBe(1);
    expect(freeLayerId([bg, main, ...at(1, 3)])).toBe(2);
    expect(freeLayerId(full)).toBeNull();
    expect(canMakeLayer([bg, main, ...at(1, 3)])).toBe(true);
    expect(canMakeLayer(full)).toBe(false);
  });
  it('defaultLayerChoice on a full page without Guides gives the current layer', () => {
    const layers = [{name: 'Sketch', layerId: 3}, {name: 'Ink', layerId: 2, isCurrentLayer: true}, ...at(1), main, bg];
    expect(defaultLayerChoice(layers)).toEqual({kind: 'existing', layerId: 2});
  });
  it('defaultLayerChoice on a full page gives the top layer when none is current, or the background is', () => {
    const layers = [{name: 'Sketch', layerId: 3}, {name: 'Ink', layerId: 2}, ...at(1), main, bg];
    expect(defaultLayerChoice(layers)).toEqual({kind: 'existing', layerId: 3});
    expect(defaultLayerChoice(layers.map(l => (l.layerId === -1 ? {...l, isCurrentLayer: true} : l)))).toEqual({kind: 'existing', layerId: 3});
  });
  it('defaultLayerChoice keeps a Guides layer on a full page, and a new Guides when there is room', () => {
    const withGuides = [{name: 'Guides', layerId: 2}, ...at(1, 3), main, bg];
    expect(defaultLayerChoice(withGuides)).toEqual({kind: 'existing', layerId: 2});
    expect(defaultLayerChoice([main, bg])).toEqual({kind: 'new', name: 'Guides'});
  });
  it('fanPicksLayer is true only on a full page with no Guides layer', () => {
    expect(fanPicksLayer(full)).toBe(true);
    expect(fanPicksLayer([bg, main, ...at(1, 2)])).toBe(false);
    expect(fanPicksLayer([bg, main, {name: 'Guides', layerId: 1}, ...at(2, 3)])).toBe(false);
    expect(fanPicksLayer(null)).toBe(false);
    expect(fanPicksLayer([])).toBe(false);
  });
  it('the page-full sentence says why and what to do', () => {
    expect(PAGE_FULL_MESSAGE).toMatch(/five layers.*Delete a layer in the Layers panel/);
  });
});

describe('guideElementsToRemove', () => {
  const rect = {left: 0, top: 0, right: 1000, bottom: 1000};
  const el = (numInPage: number, layerNum: number, penWidth: number, penColor: number, x = 100) => ({
    layerNum,
    numInPage,
    geometry: {type: 'straightLine', penWidth, penColor, points: [{x, y: 100}, {x: x + 200, y: 300}]},
  });
  it('removes the plugin guides on the layer inside the area, thin lines and thick horizon, in every guide colour', () => {
    const els = [el(0, 2, 100, 157), el(1, 2, 100, 201), el(2, 2, 100, 0), el(3, 2, HORIZON_WIDTH_THICK, 0), el(4, 2, HORIZON_WIDTH_THICK, 157)];
    expect(guideElementsToRemove(els, 2, [rect])).toEqual([0, 1, 2, 3, 4]);
  });
  it("keeps the user's own strokes on the same layer", () => {
    const els = [el(0, 2, 100, 157), el(1, 2, 920, 0), el(2, 2, 300, 157), el(3, 2, 100, 254), {layerNum: 2, numInPage: 5, geometry: null}];
    expect(guideElementsToRemove(els, 2, [rect])).toEqual([0]);
  });
  it('keeps guides on other layers and guides outside the area', () => {
    const els = [el(0, 1, 100, 157), el(1, 2, 100, 157, 5000)];
    expect(guideElementsToRemove(els, 2, [rect])).toEqual([]);
  });
  describe('with tags (TASK-0073)', () => {
    const tagged = (n: number, userData: unknown, penWidth = 100, penColor = 157) => ({...el(n, 2, penWidth, penColor), userData});
    it('removes a line with the pg1 tag, whatever its pen', () => {
      const els = [tagged(0, 'pg1|k3x9a2|guide'), tagged(1, 'pg1|k3x9a2|horizon', 400, 0), tagged(2, 'pg1|k3x9a2|grid', 100, 77)];
      expect(guideElementsToRemove(els, 2, [rect])).toEqual([0, 1, 2]);
    });
    it('still removes an untagged line in the guide pen, as before the tag', () => {
      const els = [tagged(0, undefined), tagged(1, ''), tagged(2, 'a note of mine'), tagged(3, 'pg1|bad|guide')];
      expect(guideElementsToRemove(els, 2, [rect])).toEqual([0, 1, 2, 3]);
    });
    it("leaves a line with another plugin's tag alone, in the guide pen too", () => {
      const els = [tagged(0, 'fg1|k3x9a2|ball'), tagged(1, 'tf1|k3x9a2|tone', 100, 201), tagged(2, 'pg1|k3x9a2|guide')];
      expect(guideElementsToRemove(els, 2, [rect])).toEqual([2]);
    });
    it('still keeps a tagged line on another layer or outside the area', () => {
      const els = [{...tagged(0, 'pg1|k3x9a2|guide'), layerNum: 1}, {...tagged(1, 'pg1|k3x9a2|guide'), geometry: {type: 'straightLine', penWidth: 100, penColor: 157, points: [{x: 5000, y: 100}, {x: 5200, y: 300}]}}];
      expect(guideElementsToRemove(els, 2, [rect])).toEqual([]);
    });
    it('counts the tagged ones among the removed', () => {
      const els = [tagged(0, 'pg1|k3x9a2|guide'), tagged(1, undefined), tagged(2, 'pg1|k3x9a2|grid')];
      expect(taggedAmong(els, [0, 1, 2])).toBe(2);
      expect(taggedAmong(els, [1])).toBe(0);
    });
  });
});

describe('closesAfterDraw', () => {
  const ok = {requested: 10, inserted: 10, failed: 0, note: 'Removed the old guides in this panel.'};
  it('closes after a clean draw', () => {
    expect(closesAfterDraw(ok)).toBe(true);
  });
  it('stays open when a line failed, nothing was drawn, or the note needs reading', () => {
    expect(closesAfterDraw({...ok, inserted: 0, failed: 10})).toBe(false);
    expect(closesAfterDraw({...ok, requested: 0, inserted: 0})).toBe(false);
    // Fewer lines went in than asked for, with none reported failed (TASK-0091).
    expect(closesAfterDraw({...ok, inserted: ok.requested - 1, failed: 0})).toBe(false);
    expect(closesAfterDraw({...ok, note: 'Could not reload the note; close and reopen it to see the lines.'})).toBe(false);
  });
});

describe('row descriptions', () => {
  const rect = {left: 0, top: 0, right: 1000, bottom: 800};
  const states: GuidesScreenState[] = [
    {showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: true, showGrid: true, canDraw: true, message: null},
    {showSpokes: true, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: false, canDraw: true, message: null},
    {showSpokes: true, showBend: true, showTwoPoints: false, showVerticals: false, showGrid: true, canDraw: true, message: null},
    {showSpokes: false, showBend: false, showTwoPoints: true, showVerticals: false, showGrid: false, canDraw: true, message: null},
    {showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: false, showGrid: false, canDraw: false, message: 'x'},
  ];
  it('gives every row the guides screen can show a description', () => {
    for (const s of states) {
      for (const hasPanels of [true, false]) {
        for (const isNote of [true, false]) {
          for (const key of guidesRows(s, {hasPanels, isNote})) {
            expect(ROW_DESCRIPTIONS[key].length).toBeGreaterThan(20);
          }
        }
      }
    }
    for (const key of [...FAN_ROWS, ...fanRows({isNote: true})]) {
      expect(ROW_DESCRIPTIONS[key].length).toBeGreaterThan(20);
    }
    expect(guidesRows(guidesScreenState([{x: 500, y: 400}], rect, 'curved'), {hasPanels: false, isNote: true})).toContain('spokes');
  });
  it('has a text for every row key and no empty one', () => {
    const keys = Object.keys(ROW_DESCRIPTIONS) as RowKey[];
    expect(keys.length).toBe(13);
    keys.forEach(k => expect(ROW_DESCRIPTIONS[k].trim()).not.toBe(''));
  });
  it('has the texts Edwin approved, word for word (TASK-0069)', () => {
    expect(ROW_DESCRIPTIONS).toEqual({
      oldGuides: 'Replace: earlier guides in this panel are removed. Keep: the new guides are added.',
      count: 'How many lines run from each vanishing point. More lines take longer to draw.',
      colour: 'The colour of the guide lines. Light grey is the easiest to draw over.',
      horizon: 'The horizon is drawn a shade darker than the guides. Thick also makes it wider.',
      width: 'How wide the guides are drawn, as the Supernote\'s pen sizes. 0.05 is the thinnest.',
      lines: 'Straight: ordinary perspective. Curved: guides bend as through a fish-eye lens.',
      spokes: 'The lines from the vanishing point. Straight is true to a lens; Bent is for effect.',
      bend: 'Which way bent spokes curve: up toward the vertical, or flat toward the horizon.',
      type: '2-point: curves meet at your two points. 4-point: two more points, above and below.',
      verticals: 'Adds vertical lines for walls and posts. On a tilted horizon they lean with it.',
      grid: 'Adds lines across the floor, closer together toward the horizon, like floor tiles.',
      stopAt: 'The guides stay in one panel. Tick the layers and template that make its edges.',
      layer: 'The guides go on this layer. Hide it in the Layers panel to see only your drawing.',
    });
  });
  it('keeps every description to one line on the device (TASK-0065), and none says "upright", "the plugin" or "shape tool"', () => {
    expect(ROW_DESCRIPTION_MAX).toBe(85);
    for (const k of Object.keys(ROW_DESCRIPTIONS) as RowKey[]) {
      expect(ROW_DESCRIPTIONS[k].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
      expect(ROW_DESCRIPTIONS[k]).not.toMatch(/shape tool/i);
      expect(ROW_DESCRIPTIONS[k]).not.toMatch(/upright/i);
      expect(ROW_DESCRIPTIONS[k]).not.toMatch(/the plugin/i);
    }
  });
  it('shows Panel edges only without a drawn frame, and the layer row only for a note', () => {
    const s = states[0];
    expect(guidesRows(s, {hasPanels: true, isNote: true})).not.toContain('stopAt');
    expect(guidesRows(s, {hasPanels: false, isNote: true})).toContain('stopAt');
    expect(guidesRows(s, {hasPanels: false, isNote: false})).not.toContain('layer');
    // A PDF has no template lines, so "Panel edges" is hidden there too.
    expect(guidesRows(s, {hasPanels: false, isNote: false})).not.toContain('stopAt');
    // A note without layers (a real-time recognition note) shows no settings at all.
    expect(guidesRows(s, {hasPanels: false, isNote: true, noLayers: true})).toEqual([]);
  });
  it('gives Line colour one text for every colour, with no warning for black (TASK-0069)', () => {
    // The screen shows ROW_DESCRIPTIONS[key] whatever colour is chosen; nothing in the module mentions black.
    expect(ROW_DESCRIPTIONS.colour).not.toMatch(/black/i);
    expect(Object.keys(plan)).not.toContain('BLACK_COLOUR_NOTE');
    expect(Object.keys(plan)).not.toContain('rowDescription');
  });
});

describe('layersTopFirst', () => {
  it('leaves the background out and keeps the order getLayers gave', () => {
    const layers = [
      {name: 'Guides', layerId: 1},
      {name: 'Main Layer', layerId: 0},
      {name: 'Background Layer', layerId: BACKGROUND_LAYER_ID},
    ];
    expect(layersTopFirst(layers).map(l => l.name)).toEqual(['Guides', 'Main Layer']);
  });
});

describe('drawFailure', () => {
  it('is null when every line went in', () => {
    expect(drawFailure({requested: 12, failed: 0, firstError: null})).toBeNull();
  });
  it('is one plain sentence with no times or ids', () => {
    const text = drawFailure({requested: 12, failed: 3, firstError: 'The page is locked.'});
    expect(text).toBe('3 of 12 lines were not drawn. The page is locked.');
    expect(text).not.toMatch(/\bms\b|layer/i);
  });
  it('works without an error text', () => {
    expect(drawFailure({requested: 5, failed: 5, firstError: null})).toBe('5 of 5 lines were not drawn.');
  });
});

describe('panelSentence', () => {
  const bounds = {left: 168, top: 700, right: 1824, bottom: 980};
  const main: PanelSources = {template: true, layers: [{name: 'Main Layer', layerId: 0}]};
  const two: PanelSources = {template: true, layers: [{name: 'Main Layer', layerId: 0}, {name: 'Sketch', layerId: 2}]};
  it('names the layers when they gave lines or white covers', () => {
    expect(panelSentence(bounds, 2, 0, main)).toBe('Panel: the box around your marks, from the template and Main Layer, x 168 to 1824, y 700 to 980.');
    expect(panelSentence(bounds, 0, 1, main)).toContain('from the template and Main Layer');
    expect(panelSentence(bounds, 2, 0, two)).toContain('from the template and Main Layer, Sketch, x 168');
  });
  it('names the layers alone when the template is not ticked', () => {
    expect(panelSentence(bounds, 2, 0, {template: false, layers: two.layers})).toContain('from Main Layer, Sketch, x 168');
  });
  it('names the template alone when the layers gave nothing, or none were ticked', () => {
    expect(panelSentence(bounds, 0, 0, two)).toContain('from the template, x 168');
    expect(panelSentence(bounds, 0, 0)).toContain('from the template, x 168');
    expect(panelSentence(bounds, 3, 0, {template: true, layers: []})).toContain('from the template, x 168');
  });
});

describe('Panel edges choices (the shared list, with this plugin\'s hidden layers)', () => {
  const layers = [
    {name: 'Layer 2', layerId: 2},
    {name: 'Guides', layerId: 3},
    {name: 'Main Layer', layerId: 0},
    {name: 'Background', layerId: BACKGROUND_LAYER_ID},
  ];
  const labels = (cs: ReturnType<typeof panelChoices>) => cs.map(choiceLabel);
  it('lists each layer top first, then the Background Layer; the guides layer and the background are left out', () => {
    expect(labels(panelChoices(layers, hiddenPanelLayers(null)))).toEqual(['Layer 2', 'Main Layer', 'Background Layer']);
    expect(labels(panelChoices(layers, hiddenPanelLayers(2)))).toEqual(['Main Layer', 'Background Layer']);
    expect(labels(panelChoices([], hiddenPanelLayers(null)))).toEqual(['Background Layer']);
  });
  it('leaves out a layer named Guides and the layer the guides go on', () => {
    expect(hiddenPanelLayers(5)).toEqual({layerIds: [5], names: ['Guides']});
    expect(hiddenPanelLayers(null)).toEqual({layerIds: [], names: ['Guides']});
  });
  it('starts with the template and the layer named Main Layer, else layer id 0, else the template alone', () => {
    expect(startingSources(panelChoices(layers, hiddenPanelLayers(null)))).toEqual({template: true, layers: [{name: 'Main Layer', layerId: 0}]});
    expect(startingSources(panelChoices([{name: 'Sketch', layerId: 0}, {name: 'Other', layerId: 1}], hiddenPanelLayers(null)))).toEqual({template: true, layers: [{name: 'Sketch', layerId: 0}]});
    expect(startingSources(panelChoices([{name: 'Sketch', layerId: 4}], hiddenPanelLayers(null)))).toEqual({template: true, layers: []});
    expect(startingSources(panelChoices(layers, hiddenPanelLayers(0)))).toEqual({template: true, layers: []});
  });
  it('starts with a layer called Panels ticked as well (the shared rule)', () => {
    const withPanels = [{name: 'Panels', layerId: 1}, {name: 'Main Layer', layerId: 0}];
    expect(startingSources(panelChoices(withPanels, hiddenPanelLayers(null))).layers.map(l => l.name)).toEqual(['Panels', 'Main Layer']);
  });
  it('ticks and unticks rows, keeping the layers in list order', () => {
    const choices = panelChoices(layers, hiddenPanelLayers(null));
    const start = startingSources(choices);
    const both = toggleChoice(start, choices[0], choices);
    expect(both.layers.map(l => l.name)).toEqual(['Layer 2', 'Main Layer']);
    expect(isTicked(both, choices[0])).toBe(true);
    expect(toggleChoice(both, choices[0], choices)).toEqual(start);
    const noTemplate = toggleChoice(start, choices[2], choices);
    expect(noTemplate.template).toBe(false);
    expect(isTicked(noTemplate, choices[2])).toBe(false);
    expect(choices.map(choiceKey)).toEqual(['layer:2', 'layer:0', 'template']);
  });
  it('remembers layers by name, with this page\'s ids, and falls back to the start when none of them is left', () => {
    const choices = panelChoices(layers, hiddenPanelLayers(null));
    const start = startingSources(choices);
    expect(sourcesAfterRemember(choices, {template: false, layers: [{name: 'Layer 2', layerId: 99}]}, start)).toEqual({template: false, layers: [{name: 'Layer 2', layerId: 2}]});
    expect(sourcesAfterRemember(choices, {template: false, layers: [{name: 'Gone', layerId: 1}]}, start)).toEqual(start);
    expect(sourcesAfterRemember(choices, {template: false, layers: []}, start)).toEqual({template: false, layers: []});
    expect(sourcesAfterRemember(choices, null, start)).toEqual(start);
  });
  it('summarises the ticks', () => {
    expect(sourcesSummary({template: false, layers: []})).toBe('None');
    expect(sourcesSummary({template: true, layers: [{name: 'Main Layer', layerId: 0}]})).toBe('Background Layer, Main Layer');
  });
  it('reads strokes of the chosen layer only', () => {
    expect(elementOnLayer({layerNum: 0}, 0)).toBe(true);
    expect(elementOnLayer({layerNum: 2}, 0)).toBe(false);
    expect(elementOnLayer({}, 0)).toBe(false);
    expect(elementOnLayer(null, 0)).toBe(false);
  });
});

describe('guideElementsToRemove with the cells of a panel', () => {
  it('removes only the guides inside the cells, not everything in the bounding box', () => {
    const region = {cols: 20, rows: 10, cell: 4, cells: new Uint8Array(200)};
    for (let r = 0; r < 10; r++) {
      for (let c = 2; c < 10; c++) {
        region.cells[r * 20 + c] = 1;
      }
    }
    const rects = [{left: 0, top: 0, right: 80, bottom: 40}];
    const inside = {layerNum: 2, numInPage: 1, geometry: {type: 'straightLine', penWidth: 100, penColor: 201, points: [{x: 12, y: 20}, {x: 36, y: 20}]}};
    const beside = {layerNum: 2, numInPage: 2, geometry: {type: 'straightLine', penWidth: 100, penColor: 201, points: [{x: 52, y: 20}, {x: 70, y: 20}]}};
    expect(guideElementsToRemove([inside, beside], 2, rects)).toEqual([1, 2]);
    expect(guideElementsToRemove([inside, beside], 2, rects, undefined, region)).toEqual([1]);
  });
});

describe('isMarkLine', () => {
  const mark = {points: [{x: 600.4, y: 860.6}, {x: 700.2, y: 861.1}]};
  it('matches the page element of a lassoed mark a few pixels off, in either direction', () => {
    expect(isMarkLine([{x: 601, y: 858}, {x: 698, y: 863}], [mark])).toBe(true);
    expect(isMarkLine([{x: 698, y: 863}, {x: 601, y: 858}], [mark])).toBe(true);
  });
  it('does not match a line elsewhere, or one with a different number of points', () => {
    expect(isMarkLine([{x: 610, y: 860}, {x: 700, y: 861}], [mark])).toBe(false);
    expect(isMarkLine([{x: 600, y: 860}, {x: 650, y: 860}, {x: 700, y: 861}], [mark])).toBe(false);
    expect(isMarkLine([{x: 600, y: 860}, {x: 700, y: 861}], [{points: null}, {}])).toBe(false);
  });
});

describe('pageStrokeKind: which page elements shape the panel (FEAT-0006, TASK-0050)', () => {
  const MAIN = 1;
  const GUIDES = 3;
  const SKETCH = 2;
  const mark = {points: [{x: 600, y: 860}, {x: 700, y: 861}]};
  const line = (layerNum: number, penColor: number, points = [{x: 0, y: 500}, {x: 1000, y: 500}], penWidth = 400) => ({layerNum, geometry: {type: 'straightLine', points, penColor, penWidth}});
  const ticked = (...ids: number[]) => new Set(ids);
  const stroke = (layerNum: number, penColor: number) => ({layerNum, stroke: {penColor}});
  it('counts dark and white straight lines on the chosen layer', () => {
    expect(pageStrokeKind(line(MAIN, 0), ticked(MAIN), GUIDES, [mark])).toBe('line');
    expect(pageStrokeKind(line(MAIN, 254), ticked(MAIN), GUIDES, [mark])).toBe('line');
  });
  it('counts white freehand strokes, and skips dark ones', () => {
    expect(pageStrokeKind(stroke(MAIN, 254), ticked(MAIN), GUIDES, [])).toBe('white-stroke');
    expect(pageStrokeKind(stroke(MAIN, 0), ticked(MAIN), GUIDES, [])).toBe('skip');
  });
  it('skips everything on a layer that is not ticked', () => {
    expect(pageStrokeKind(line(SKETCH, 0), ticked(MAIN), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind(stroke(SKETCH, 254), ticked(MAIN), GUIDES, [])).toBe('skip');
  });
  it('counts a line on a second ticked layer, and skips one on a layer that is not ticked', () => {
    expect(pageStrokeKind(line(SKETCH, 0), new Set([MAIN, SKETCH]), GUIDES, [])).toBe('line');
    expect(pageStrokeKind(stroke(SKETCH, 254), new Set([MAIN, SKETCH]), GUIDES, [])).toBe('white-stroke');
    expect(pageStrokeKind(line(SKETCH, 0), new Set([MAIN]), GUIDES, [])).toBe('skip');
  });
  it('skips the guides layer, even when it is the chosen layer', () => {
    expect(pageStrokeKind(line(GUIDES, 0), ticked(GUIDES), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind(line(GUIDES, 0), ticked(GUIDES), null, [])).toBe('line');
  });
  it("skips the plugin's own guides on any layer", () => {
    expect(pageStrokeKind(line(MAIN, LINE_COLOURS[0].penColor, undefined, GUIDE_WIDTH), ticked(MAIN), GUIDES, [])).toBe('skip');
  });
  it('skips the lassoed marks', () => {
    expect(pageStrokeKind(line(MAIN, 0, mark.points), ticked(MAIN), GUIDES, [mark])).toBe('skip');
    expect(pageStrokeKind(line(MAIN, 0, mark.points), ticked(MAIN), GUIDES, [])).toBe('line');
  });
  it('skips a missing element', () => {
    expect(pageStrokeKind(null, ticked(MAIN), GUIDES, [])).toBe('skip');
  });
  // TASK-0078: a pg1 tag marks the plugin's own guide at any pen width.
  const tagged = (width: number, userData: string, colour = 0) => ({...line(MAIN, colour, undefined, width), userData});
  it('skips a line with a pg1 tag at 144 (0.075) and at 2304 (2.0), in any colour', () => {
    expect(pageStrokeKind(tagged(144, 'pg1|k3x9a2|guide'), ticked(MAIN), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind(tagged(2304, 'pg1|k3x9a2|guide'), ticked(MAIN), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind(tagged(2304, 'pg1|k3x9a2|horizon', 254), ticked(MAIN), GUIDES, [])).toBe('skip');
  });
  it('still reads a wide line with no tag as a wall', () => {
    expect(pageStrokeKind(line(MAIN, 0, undefined, 2304), ticked(MAIN), GUIDES, [])).toBe('line');
  });
  // TASK-0074: the shared rule replaces TASK-0078's "another plugin's tagged line counts as the user's own line".
  it("never reads a line with another plugin's guide tag as a wall, in any pen", () => {
    expect(pageStrokeKind(tagged(2304, 'fg1|k3x9a2|ball'), ticked(MAIN), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind(tagged(GUIDE_WIDTH, 'tf1|k3x9a2|ball', LINE_COLOURS[0].penColor), ticked(MAIN), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind(tagged(400, 'cg1|k3x9a2|guide'), ticked(MAIN), GUIDES, [])).toBe('skip');
    expect(pageStrokeKind({...line(MAIN, 0), userData: 'tone-fill'}, ticked(MAIN), GUIDES, [])).toBe('skip');
  });
  it('reads a Comic Panels border (cp and digits) as a wall', () => {
    expect(pageStrokeKind(tagged(400, 'cp1|k3x9a2|border'), ticked(MAIN), GUIDES, [])).toBe('line');
  });
  it('skips a lassoed mark even when it carries a border tag', () => {
    const border = {...line(MAIN, 0, mark.points), userData: 'cp1|k3x9a2|border'};
    expect(pageStrokeKind(border, ticked(MAIN), GUIDES, [mark])).toBe('skip');
  });
  it('skips an untagged line in the guide pen, from before the tag', () => {
    expect(pageStrokeKind(line(MAIN, LINE_COLOURS[0].penColor, undefined, GUIDE_WIDTH), ticked(MAIN), GUIDES, [])).toBe('skip');
  });
});

describe('lassoMarks: the lasso without the plugin\'s tagged guides (TASK-0078)', () => {
  const geo = (x: number, y: number, penWidth = 100) => ({type: 'straightLine', points: [{x, y}, {x: x + 100, y: y + 50}], penWidth, penColor: 0});
  const el = (g: ReturnType<typeof geo>, userData?: string) => ({type: 700, geometry: g, ...(userData ? {userData} : {})});
  const marksA = [geo(100, 100), geo(300, 100), geo(500, 100)];
  it('leaves out a tagged guide at 2304 units and keeps the three marks', () => {
    const guide = geo(700, 700, 2304);
    const got = lassoMarks([...marksA, guide], [...marksA.map(g => el(g)), el(guide, 'pg1|k3x9a2|guide')]);
    expect(got.shapes).toEqual(marksA);
    expect(got.tagged).toBe(1);
  });
  it('matches by the shape, whatever the order of the two lists', () => {
    const guide = geo(700, 700, 144);
    const got = lassoMarks([guide, ...marksA], [el(guide, 'pg1|k3x9a2|guide'), ...marksA.map(g => el(g))]);
    expect(got.shapes).toEqual(marksA);
  });
  it('keeps a line with another plugin\'s tag as a mark', () => {
    const figure = geo(700, 700, 100);
    const got = lassoMarks([...marksA, figure], [...marksA.map(g => el(g)), el(figure, 'fg1|k3x9a2|ball')]);
    expect(got.shapes).toHaveLength(4);
    expect(got.tagged).toBe(0);
  });
  it('takes the shapes from the untagged type 700 elements when a tagged element matches no geometry', () => {
    const guide = geo(700, 700, 2304);
    const got = lassoMarks(marksA, [...marksA.map(g => el(g)), el(guide, 'pg1|k3x9a2|guide')]);
    expect(got.shapes).toEqual(marksA);
    expect(got.how).toContain('type 700');
  });
  it('uses the geometries as they are with no elements', () => {
    expect(lassoMarks(marksA, null)).toEqual({shapes: marksA, tagged: 0, how: 'the geometries alone'});
  });
  it('uses the untagged type 700 elements with no geometries, and ignores strokes', () => {
    const guide = geo(700, 700, 2304);
    const got = lassoMarks(null, [...marksA.map(g => el(g)), el(guide, 'pg1|k3x9a2|guide'), {type: 0, geometry: null}]);
    expect(got.shapes).toEqual(marksA);
  });
});

// TASK-0054: the "Floor grid" row, and grid lines cut to a template panel like the other guides.
describe('the "Floor grid" row', () => {
  const rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const level = (x: number) => ({x, y: 900});
  const vertical = {x: 700, y: -4000};
  const rows = (pts: Point[], lines: 'straight' | 'curved' = 'straight') => guidesRows(guidesScreenState(pts, rect, lines), {hasPanels: false, isNote: true});
  const after = (keys: string[]) => keys.indexOf('grid') === keys.indexOf('verticals') + 1;
  it('shows after "Vertical lines" for straight lines with one or two level points, with or without a vertical point', () => {
    for (const pts of [[level(700)], [level(200), level(1200)], [level(200), level(1200), vertical], [level(700), vertical]]) {
      const keys = rows(pts);
      expect(keys).toContain('grid');
      expect(after(keys)).toBe(true);
    }
  });
  it('shows for curved lines from one point (fish-eye), after "Spokes" (TASK-0061)', () => {
    const keys = rows([level(700)], 'curved');
    expect(keys).toContain('grid');
    expect(keys.indexOf('grid')).toBe(keys.indexOf('spokes') + 1);
  });
  it('is hidden for the other curved guides: two level points with 2-point (crosses or a box) and three points of a box', () => {
    expect(rows([level(200), level(1200)], 'curved')).not.toContain('grid');
    expect(guidesRows(guidesScreenState([level(200), level(1200)], rect, 'curved', true), {hasPanels: false, isNote: true})).not.toContain('grid');
    expect(rows([{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}], 'curved')).not.toContain('grid');
    expect(rows([], 'curved')).not.toContain('grid');
  });
  it('shows for curved lines from two level points with "4-point", after "Type", and not with "2-point" (TASK-0063)', () => {
    const curved = (fromBox: boolean, twoPoints?: 'directions' | 'ends') =>
      guidesRows(guidesScreenState([level(200), level(1200)], rect, 'curved', fromBox, twoPoints), {hasPanels: false, isNote: true});
    for (const fromBox of [false, true]) {
      const keys = curved(fromBox, 'ends');
      expect(keys).toContain('grid');
      expect(keys.indexOf('grid')).toBe(keys.indexOf('type') + 1);
      expect(curved(fromBox, 'directions')).not.toContain('grid');
      expect(curved(fromBox)).not.toContain('grid');
    }
    // "4-point" does not bring the row to marks the 4-point grid is not drawn for.
    expect(guidesScreenState([level(200), vertical], rect, 'curved', false, 'ends').showGrid).toBe(false);
    expect(guidesScreenState([{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}], rect, 'curved', false, 'ends').showGrid).toBe(false);
    expect(guidesScreenState([level(700)], rect, 'curved', false, 'ends').showGrid).toBe(true);
    expect(guidesScreenState([level(1), level(2), level(3)], rect, 'straight', false, 'ends').showGrid).toBe(false);
    expect(guidesScreenState([level(200), level(1200)], rect, 'straight', false, 'directions').showGrid).toBe(true);
  });
  it('is hidden for a single vertical point, three level points, two vertical points and no points', () => {
    expect(rows([vertical])).not.toContain('grid');
    expect(rows([level(200), level(700), level(1200)])).not.toContain('grid');
    expect(rows([level(700), vertical, {x: 700, y: 6000}])).not.toContain('grid');
    expect(rows([])).not.toContain('grid');
  });
  it('has a description in plain words', () => {
    expect(ROW_DESCRIPTIONS.grid).toBe('Adds lines across the floor, closer together toward the horizon, like floor tiles.');
  });
});

describe('cutGuides with floor grid lines', () => {
  // A 600 × 400 px panel on a grid of 10 px cells: ink along the border, and a wall up from the bottom at x 300 to 310.
  const cols = 60;
  const rowsN = 40;
  const ink = new Uint8Array(cols * rowsN);
  for (let c = 0; c < cols; c++) {
    ink[c] = 1;
    ink[(rowsN - 1) * cols + c] = 1;
  }
  for (let r = 0; r < rowsN; r++) {
    ink[r * cols] = 1;
    ink[r * cols + cols - 1] = 1;
  }
  const open = floodFill({cols, rows: rowsN, cell: 10, cells: ink}, {col: 5, row: 5});
  const walled = new Uint8Array(ink);
  for (let r = 25; r < rowsN; r++) {
    walled[r * cols + 30] = 1;
  }
  const split = floodFill({cols, rows: rowsN, cell: 10, cells: walled}, {col: 5, row: 5});
  const bounds = {left: 10, top: 10, right: 590, bottom: 390};
  const vp = {x: 300, y: 120};
  const {others} = guideLines([vp], bounds, 24, {floorGrid: true, verticals: false});
  const level = (s: Segment) => s.a.y === s.b.y;
  it('the one-point grid has lines across the view, which pass through no vanishing point', () => {
    expect(others.filter(level).length).toBeGreaterThanOrEqual(3);
  });
  it('keeps every grid line whole in an open panel, give or take a cell at each end', () => {
    const cut = cutGuides(others, [vp], open, null);
    expect(cut).toHaveLength(others.length);
    cut.forEach((s, i) => {
      const near = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y) <= 15;
      const o = others[i];
      expect((near(s.a, o.a) && near(s.b, o.b)) || (near(s.a, o.b) && near(s.b, o.a))).toBe(true);
    });
  });
  it('stops a line across the view at a wall, as it stops any other guide: one piece, on one side of the wall', () => {
    const below = others.filter(s => level(s) && s.a.y > 260);
    expect(below.length).toBeGreaterThan(0);
    const cut = cutGuides(below, [vp], split, null);
    expect(cut).toHaveLength(below.length);
    for (const s of cut) {
      const xs = [s.a.x, s.b.x].sort((p, q) => p - q);
      expect(xs[1] <= 300 || xs[0] >= 310).toBe(true);
    }
  });
});

// TASK-0067: the "Bend" row, and the "Spokes" row's text saying a real lens keeps the spokes straight.
describe('the "Bend" row', () => {
  const rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const level = (x: number) => ({x, y: 900});
  const rows = (pts: Point[], lines: 'straight' | 'curved', spokes: 'straight' | 'bent', isNote = true) =>
    guidesRows(guidesScreenState(pts, rect, lines, false, 'directions', spokes), {hasPanels: false, isNote});
  it('shows right below "Spokes" for Curved, one point, Spokes: Bent', () => {
    const keys = rows([level(700)], 'curved', 'bent');
    expect(keys.indexOf('bend')).toBe(keys.indexOf('spokes') + 1);
    expect(guidesScreenState([level(700)], rect, 'curved', false, 'directions', 'bent')).toEqual({showSpokes: true, showBend: true, showTwoPoints: false, showVerticals: false, showGrid: true, canDraw: true, message: null});
    // A fish-eye draw in a note with the row showing has eleven rows.
    expect(keys).toEqual(['oldGuides', 'count', 'colour', 'width', 'horizon', 'lines', 'spokes', 'bend', 'grid', 'stopAt', 'layer']);
  });
  it('is hidden for Spokes: Straight, for Lines: Straight, and for marks other than one point', () => {
    expect(rows([level(700)], 'curved', 'straight')).not.toContain('bend');
    expect(guidesScreenState([level(700)], rect, 'curved')).toMatchObject({showSpokes: true, showBend: false});
    expect(rows([level(700)], 'straight', 'bent')).not.toContain('bend');
    expect(rows([level(200), level(1200)], 'curved', 'bent')).not.toContain('bend');
    expect(rows([{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}], 'curved', 'bent')).not.toContain('bend');
    expect(rows([], 'curved', 'bent')).not.toContain('bend');
    expect(guidesRows(guidesScreenState([level(700)], rect, 'curved', false, 'directions', 'bent'), {hasPanels: false, isNote: true, noLayers: true})).toEqual([]);
  });
  it('offers To vertical and To horizon, and starts on To vertical (TASK-0069: the label says "vertical")', () => {
    expect(BEND_CHOICES).toEqual([
      {value: 'upright', label: 'To vertical'},
      {value: 'horizon', label: 'To horizon'},
    ]);
    expect(BEND_DEFAULT).toBe('upright');
    expect(SPOKES_CHOICES.map(c => c.label)).toEqual(['Straight', 'Bent']);
  });
  it('has its one line of text within the limit, and the Spokes text says Straight is true to a lens', () => {
    expect(ROW_DESCRIPTIONS.bend).toBe('Which way bent spokes curve: up toward the vertical, or flat toward the horizon.');
    expect(ROW_DESCRIPTIONS.spokes).toBe('The lines from the vanishing point. Straight is true to a lens; Bent is for effect.');
    for (const k of ['bend', 'spokes'] as const) {
      expect(ROW_DESCRIPTIONS[k].length).toBeLessThanOrEqual(ROW_DESCRIPTION_MAX);
    }
  });
});

// TASK-0064: the "Old guides" row (Replace or Keep) and what a draw does with old guides.
describe('the "Old guides" row', () => {
  const s: GuidesScreenState = {showSpokes: false, showBend: false, showTwoPoints: false, showVerticals: true, showGrid: true, canDraw: true, message: null};
  it('is the first row of the guides screen in a note, with or without a drawn frame; the other rows keep their order (TASK-0065)', () => {
    for (const hasPanels of [true, false]) {
      const keys = guidesRows(s, {hasPanels, isNote: true});
      expect(keys[0]).toBe('oldGuides');
      expect(keys.filter(k => k === 'oldGuides')).toHaveLength(1);
    }
    expect(guidesRows(s, {hasPanels: false, isNote: true})).toEqual(['oldGuides', 'count', 'colour', 'width', 'horizon', 'lines', 'verticals', 'grid', 'stopAt', 'layer']);
    expect(guidesRows(s, {hasPanels: true, isNote: true})).toEqual(['oldGuides', 'count', 'colour', 'width', 'horizon', 'lines', 'verticals', 'grid', 'layer']);
    expect(guidesRows(s, {hasPanels: false, isNote: false})).toEqual(['count', 'colour', 'width', 'horizon', 'lines', 'verticals', 'grid']);
  });
  it('is hidden on the guides screen for a PDF and a note without layers', () => {
    expect(guidesRows(s, {hasPanels: false, isNote: false})).not.toContain('oldGuides');
    expect(guidesRows(s, {hasPanels: false, isNote: true, noLayers: true})).not.toContain('oldGuides');
  });
  it('is the first row of the fan screen in a note, and hidden for a PDF and a note without layers (TASK-0065)', () => {
    expect(fanRows({isNote: true})).toEqual(['oldGuides', 'count', 'colour', 'width', 'horizon']);
    expect(fanRows({isNote: false})).toEqual(['count', 'colour', 'width', 'horizon']);
    expect(fanRows({isNote: true, noLayers: true})).toEqual([]);
    expect(FAN_ROWS).toEqual(['count', 'colour', 'width', 'horizon']);
  });
  it('is followed by the Layer row only when its flag is set, in a note (TASK-0095)', () => {
    expect(fanRows({isNote: true, layerRow: true})).toEqual(['oldGuides', 'count', 'colour', 'width', 'horizon', 'layer']);
    expect(fanRows({isNote: true, layerRow: false})).toEqual(['oldGuides', 'count', 'colour', 'width', 'horizon']);
    expect(fanRows({isNote: false, layerRow: true})).toEqual(['count', 'colour', 'width', 'horizon']);
    expect(fanRows({isNote: true, noLayers: true, layerRow: true})).toEqual([]);
  });
  it('offers Replace and Keep, and starts on Replace', () => {
    expect(OLD_GUIDES_CHOICES.map(c => c.label)).toEqual(['Replace', 'Keep']);
    expect(OLD_GUIDES_DEFAULT).toBe('replace');
    expect(OLD_GUIDES_CHOICES[0].value).toBe(OLD_GUIDES_DEFAULT);
  });
  it('has a one-line description in plain words, and the Layer row does not say drawing again always replaces', () => {
    expect(ROW_DESCRIPTIONS.oldGuides).toBe('Replace: earlier guides in this panel are removed. Keep: the new guides are added.');
    expect(ROW_DESCRIPTIONS.layer).toBe('The guides go on this layer. Hide it in the Layers panel to see only your drawing.');
  });
});

describe('oldGuidesAction: what a draw in a note does with old guides', () => {
  it('Replace does what build 1.1.8 did: clear the layer on the fan screen, remove in the panel on the guides screen', () => {
    expect(oldGuidesAction(true, false, 'replace')).toBe('clear-layer');
    expect(oldGuidesAction(true, true, 'replace')).toBe('remove-in-panel');
    // Without a choice (every caller before TASK-0064) it is Replace.
    expect(oldGuidesAction(true, false)).toBe('clear-layer');
    expect(oldGuidesAction(true, true)).toBe('remove-in-panel');
  });
  it('Keep removes nothing and clears nothing, on both screens', () => {
    expect(oldGuidesAction(true, false, 'keep')).toBe('keep');
    expect(oldGuidesAction(true, true, 'keep')).toBe('keep');
  });
  it('makes a new layer whatever the choice', () => {
    for (const choice of ['replace', 'keep'] as const) {
      for (const inPanel of [true, false]) {
        expect(oldGuidesAction(false, inPanel, choice)).toBe('make-layer');
      }
    }
  });
});

describe('the line after a draw that kept the old guides', () => {
  it('gives the number when the panel list was read, and a plain sentence when it was not', () => {
    expect(keptSentence(57, true)).toBe('Kept 57 old guides in this panel.');
    expect(keptSentence(1, true)).toBe('Kept 1 old guide in this panel.');
    expect(keptSentence(0, true)).toBe('No old guides in this panel.');
    expect(keptSentence(null, true)).toBe('Kept the old guides in this panel.');
    expect(keptSentence(null, false)).toBe('Kept the old guides on this layer.');
  });
  it('keeps the guides screen open after a Keep draw, so a forgotten Keep shows', () => {
    const ok = {requested: 10, inserted: 10, failed: 0, note: 'Kept 57 old guides in this panel.'};
    expect(closesAfterDraw({...ok, kept: true})).toBe(false);
    expect(closesAfterDraw({...ok, kept: false})).toBe(true);
    expect(afterDrawMessage({...ok, kept: true})).toBe('Done. Kept 57 old guides in this panel. Close this screen to see the lines.');
    expect(afterDrawMessage({...ok, note: 'Kept the old guides on this layer.', kept: true})).toBe(
      'Done. Kept the old guides on this layer. Close this screen to see the lines.',
    );
    const unreloaded = 'Kept the old guides in this panel. Could not reload the note; close and reopen it to see the lines.';
    expect(afterDrawMessage({...ok, note: unreloaded, kept: true})).toBe('Done. ' + unreloaded);
  });
  it('says what it said before for a Replace draw and for a failure', () => {
    const ok = {requested: 10, inserted: 10, failed: 0, note: 'Removed the old guides in this panel. Could not reload the note; close and reopen it to see the lines.'};
    expect(afterDrawMessage(ok)).toBe(ok.note);
    expect(afterDrawMessage({...ok, kept: false})).toBe(ok.note);
    const failed = {...ok, inserted: 0, failed: 10, firstError: 'x', kept: true};
    expect(afterDrawMessage(failed)).toBe(drawFailure({requested: 10, failed: 10, firstError: 'x'}));
  });
});

describe('the "More below" line under a list (TASK-0065)', () => {
  it('shows while the list is longer than its window and not scrolled to the end', () => {
    expect(showsMoreBelow(1600, 1100, 0)).toBe(true);
    expect(showsMoreBelow(1600, 1100, 400)).toBe(true);
    expect(showsMoreBelow(1600, 1100, 500 - MORE_BELOW_TOLERANCE - 1)).toBe(true);
  });
  it('hides when the list fits its window', () => {
    expect(showsMoreBelow(900, 1100, 0)).toBe(false);
    expect(showsMoreBelow(1100, 1100, 0)).toBe(false);
    expect(showsMoreBelow(1100 + MORE_BELOW_TOLERANCE, 1100, 0)).toBe(false);
  });
  it('hides when the list is scrolled to its end, give or take a few pixels', () => {
    expect(showsMoreBelow(1600, 1100, 500)).toBe(false);
    expect(showsMoreBelow(1600, 1100, 500 - MORE_BELOW_TOLERANCE)).toBe(false);
    // An overscroll past the end on the device.
    expect(showsMoreBelow(1600, 1100, 540)).toBe(false);
  });
  it('hides before the heights are known, and treats a negative scroll (a bounce at the top) as the top', () => {
    expect(showsMoreBelow(0, 1100, 0)).toBe(false);
    expect(showsMoreBelow(1600, 0, 0)).toBe(false);
    expect(showsMoreBelow(1600, 1100, -30)).toBe(true);
  });
});

describe('keeping the tablet awake during a draw (TASK-0070)', () => {
  it('asks for twice the expected time of the draw plus 30 s, between one and ten minutes', () => {
    expect(plan.HOLD_MIN_MS).toBe(60_000);
    expect(plan.HOLD_MAX_MS).toBe(600_000);
    // 0 s: 30 s, raised to the minute.
    expect(plan.holdMs(0)).toBe(60_000);
    expect(plan.holdMs(-5)).toBe(60_000);
    // 100 s: 2 × 100 s + 30 s.
    expect(plan.holdMs(100)).toBe(230_000);
    expect(plan.holdMs(12.3456)).toBe(60_000);
    expect(plan.holdMs(40.0004)).toBe(110_001);
    expect(plan.holdMs(1000)).toBe(600_000);
  });
  it('asks for 5 min when the draw cannot be estimated', () => {
    expect(plan.HOLD_UNKNOWN_MS).toBe(300_000);
    expect(plan.holdMs(null)).toBe(300_000);
    expect(plan.holdMs(NaN)).toBe(300_000);
  });
  it('estimates a fan from saving, clearing the layer, making each line and placing them as one sticker (TASK-0107)', () => {
    // 0.5 s save + 2 s clear + 145 × 0.083 s to make + 0.5 s to place; no reload step.
    expect(plan.fanDrawSeconds(145)).toBeCloseTo(0.5 + 2 + 145 * 0.083 + 0.5, 9);
    // Making takes at least a second.
    expect(plan.fanDrawSeconds(0)).toBeCloseTo(4, 9);
    expect(plan.fanDrawSeconds(-3)).toBeCloseTo(4, 9);
    expect(plan.MAKE_SECONDS_PER_GUIDE).toBe(0.083);
    expect(plan.PLACE_SECONDS).toBe(0.5);
    expect(plan.DRAW_STAGES.map(s => s.stage)).toEqual(['template', 'strokes', 'panel', 'save', 'remove', 'make', 'draw']);
    expect(plan.DRAW_STAGES.find(s => s.stage === 'draw')?.seconds).toBe(0.5);
    // A full fan of 96 lines and its horizon stays under a minute.
    expect(plan.holdMs(plan.fanDrawSeconds(145))).toBe(Math.round(2 * (3 + 145 * 0.083) * 1000 + 30_000));
    expect(Number.isInteger(plan.holdMs(plan.fanDrawSeconds(37)))).toBe(true);
  });
  it('plays a pattern that waits the whole hold and then vibrates 1 ms', () => {
    expect(plan.holdPattern(300_000)).toEqual([300_000, 1]);
  });
  it('asks again when less than 30 s of the pattern is left, checking every 5 s', () => {
    expect(plan.HOLD_REARM_MS).toBe(30_000);
    expect(plan.HOLD_CHECK_MS).toBe(5_000);
    expect(plan.asksAgain(100_000, 60_000)).toBe(false);
    expect(plan.asksAgain(100_000, 70_000)).toBe(false);
    expect(plan.asksAgain(100_000, 70_001)).toBe(true);
    // A pattern that ended during a sleep is asked for again at once.
    expect(plan.asksAgain(100_000, 400_000)).toBe(true);
  });
  it('writes what happened to the hold to the device log', () => {
    expect(plan.awakeAskedLine(300_000)).toBe('PGTIME awake: asked for 300 s');
    expect(plan.awakeAskedLine(110_001)).toBe('PGTIME awake: asked for 110 s');
    expect(plan.awakeFailedLine("'Vibration' could not be found.")).toBe("PGTIME awake: asking failed: 'Vibration' could not be found.");
    expect(plan.AWAKE_RELEASED_LINE).toBe('PGTIME awake: released');
    expect(plan.awakeReleaseFailedLine('no vibrator')).toBe('PGTIME awake: release failed: no vibrator');
  });
});

describe('cutting guide lines keeps each line part (TASK-0073)', () => {
  const cells = new Uint8Array(25 * 25).fill(1);
  const region = {cols: 25, rows: 25, cell: 4, cells};
  it('a straight line keeps its part, and a dropped line drops its part', () => {
    const lines = {
      horizons: [{a: {x: 5, y: 40}, b: {x: 95, y: 40}}],
      others: [{a: {x: 10, y: 10}, b: {x: 10, y: 90}}, {a: {x: 5000, y: 10}, b: {x: 5000, y: 90}}, {a: {x: 50, y: 10}, b: {x: 50, y: 90}}],
      parts: ['vertical', 'guide', 'grid'] as GuidePart[],
    };
    const cut = cutGuideLines(lines, [{x: -500, y: 40}], region, null);
    expect(cut.parts).toEqual(['vertical', 'grid']);
    expect(cut.others).toHaveLength(2);
    expect(cut.horizons).toHaveLength(1);
  });
  it('every piece of a split curve keeps the part of the curve', () => {
    const blocked = new Uint8Array(25 * 25);
    for (let r = 0; r < 25; r++) {
      blocked[r * 25 + 12] = 1;
    }
    const cut = cutCurvedLines({horizons: [], others: [[{x: 5, y: 40}, {x: 95, y: 40}], [{x: 5, y: 60}, {x: 95, y: 60}]], parts: ['grid', 'guide']}, region, blocked);
    expect(cut.others).toHaveLength(4);
    expect(cut.parts).toEqual(['grid', 'grid', 'guide', 'guide']);
  });
  it('lines with no parts are all guide lines', () => {
    const cut = cutCurvedLines({horizons: [], others: [[{x: 5, y: 40}, {x: 95, y: 40}]]}, region, null);
    expect(cut.parts).toEqual(['guide']);
  });
});

describe('the sticker route helpers (TASK-0107)', () => {
  it('reads a lasso box only when it is four numbers that make a box', () => {
    expect(plan.lassoBox({left: 1, top: 2, right: 30, bottom: 40})).toEqual({left: 1, top: 2, right: 30, bottom: 40});
    expect(plan.lassoBox({left: 1, top: 2, right: 0, bottom: 40})).toBeNull();
    expect(plan.lassoBox({left: 1, top: 2, right: 30})).toBeNull();
    expect(plan.lassoBox(null)).toBeNull();
  });
  it('finds the box around points', () => {
    expect(plan.boundsOf([{x: 5, y: 9}, {x: -2, y: 4}, {x: 7, y: 20}])).toEqual({left: -2, top: 4, right: 7, bottom: 20});
  });
  it('moves the sticker box by its middle and keeps its size, so the guides keep their size', () => {
    const lines = {left: 100, top: 200, right: 900, bottom: 1140};
    const box = {left: 552, top: 802, right: 1368, bottom: 1757};
    const rect = plan.boxFor(lines, box);
    expect(rect.right - rect.left).toBe(816);
    expect(rect.bottom - rect.top).toBe(955);
    expect((rect.left + rect.right) / 2).toBe(500);
    expect(Math.abs((rect.top + rect.bottom) / 2 - 670)).toBeLessThanOrEqual(0.5);
    expect(plan.sameBox(rect, box)).toBe(false);
    expect(plan.sameBox(rect, {left: rect.left + 1, top: rect.top - 1, right: rect.right, bottom: rect.bottom})).toBe(true);
  });
  it('keeps the screen open after a draw whose undo does not work', () => {
    const ok = {requested: 10, inserted: 10, failed: 0, note: 'Made the layer.'};
    expect(plan.closesAfterDraw({...ok, undoLost: false})).toBe(true);
    expect(plan.closesAfterDraw({...ok, undoLost: true})).toBe(false);
    expect(plan.afterDrawMessage({...ok, note: ok.note + ' ' + plan.UNDO_LOST_MESSAGE})).toContain('undo will not take this drawing away');
  });
});

describe('the lasso route for old guides (TASK-0108)', () => {
  const tagged = (num: number, id: string, x: number, layerNum = 1) => ({numInPage: num, layerNum, userData: 'pg1|' + id + '|guide', geometry: {points: [{x, y: 100}, {x: x + 100, y: 300}]}});
  const mixed = [tagged(4, 'aaaaaa', 50), tagged(5, 'aaaaaa', 400), {numInPage: 6, layerNum: 1, geometry: {points: [{x: 10, y: 10}, {x: 20, y: 20}]}}];

  it('draws a rectangle 20 px wider than the guides, never left of or above the page', () => {
    expect(plan.oldGuidesLasso(mixed, [4, 5])?.rect).toEqual({left: 30, top: 80, right: 520, bottom: 320});
    expect(plan.oldGuidesLasso([tagged(1, 'aaaaaa', 5)], [1])?.rect.left).toBe(0);
  });
  it('refuses a plan when an old guide has no tag, is missing from the list, or there is nothing to measure', () => {
    expect(plan.oldGuidesLasso(mixed, [4, 6])).toBeNull();
    expect(plan.oldGuidesLasso(mixed, [4, 9])).toBeNull();
    expect(plan.oldGuidesLasso(mixed, [])).toBeNull();
  });
  it('lets the lasso delete only exactly the old guides', () => {
    const lasso = plan.oldGuidesLasso(mixed, [4, 5]) as plan.OldGuidesLasso;
    expect(plan.lassoVerdict([tagged(4, 'aaaaaa', 50), tagged(5, 'aaaaaa', 400)], 1, lasso)).toBe('works');
    expect(plan.lassoVerdict([tagged(4, 'aaaaaa', 50), tagged(5, 'aaaaaa', 400), mixed[2]], 1, lasso)).toBe('strokes');
    expect(plan.lassoVerdict([tagged(4, 'aaaaaa', 50)], 1, lasso)).toBe('refused');
    expect(plan.lassoVerdict([tagged(4, 'bbbbbb', 50), tagged(5, 'aaaaaa', 400)], 1, lasso)).toBe('refused');
    expect(plan.lassoVerdict([tagged(4, 'aaaaaa', 50, 2), tagged(5, 'aaaaaa', 400)], 1, lasso)).toBe('refused');
    expect(plan.lassoVerdict([mixed[2], mixed[2]], 1, lasso)).toBe('refused');
  });
});
