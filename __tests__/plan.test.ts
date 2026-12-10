import {floodFill, type CellGrid} from '../src/pixels';
import {CURVED_NEEDS_MESSAGE, NOT_A_BOX_MESSAGE, GUIDES_LAYER_NAME, cutCurves, cutGuides, guidesInput, guidesScreenState, lineKey, markCentre, chooseGuidesLayer, describeMarks, elementsInsideRects, isNoteFile, targetRects} from '../src/plan';

describe('chooseGuidesLayer', () => {
  it('reuses the layer named Guides', () => {
    const layers = [
      {name: 'Background', layerId: -1},
      {name: 'Main Layer', layerId: 0},
      {name: GUIDES_LAYER_NAME, layerId: 3},
    ];
    expect(chooseGuidesLayer(layers)).toEqual({layerId: 3, exists: true});
  });
  it('takes one above the highest id when there is none', () => {
    const layers = [
      {name: 'Background', layerId: -1},
      {name: 'Main Layer', layerId: 0},
      {name: 'Ink', layerId: 2},
    ];
    expect(chooseGuidesLayer(layers)).toEqual({layerId: 3, exists: false});
  });
  it('starts at 0 when only the background exists, and when the list is empty', () => {
    expect(chooseGuidesLayer([{name: 'Background', layerId: -1}])).toEqual({layerId: 0, exists: false});
    expect(chooseGuidesLayer([])).toEqual({layerId: 0, exists: false});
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
  it('uses the singular for one point and says so when there is no panel', () => {
    expect(describeMarks({kind: 'ok', points: [{x: 1, y: 2}], panels: []})).toBe(
      'Found 1 vanishing point. No panel: drawing on the whole page.',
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
      'A box: 2 vanishing points, both off the page. No panel: drawing on the whole page.',
    );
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
  it('shows the straight screen as before, whatever the points', () => {
    for (const pts of [[], [level(1)], [level(1), level(2)], [level(1), level(2), level(3)]]) {
      expect(guidesScreenState(pts, rect, 'straight')).toEqual({showSpokes: false, showTwoPoints: false, showVerticals: true, canDraw: true, message: null});
    }
  });
  it('curved with no points: message, no Draw', () => {
    expect(guidesScreenState([], rect, 'curved')).toEqual({showSpokes: false, showTwoPoints: false, showVerticals: false, canDraw: false, message: CURVED_NEEDS_MESSAGE});
  });
  it('curved with one point: fish-eye, Spokes shown', () => {
    expect(guidesScreenState([level(700)], rect, 'curved')).toEqual({showSpokes: true, showTwoPoints: false, showVerticals: false, canDraw: true, message: null});
  });
  it('curved with two level points not from a box: Two points shown, no Spokes', () => {
    expect(guidesScreenState([level(200), level(1200)], rect, 'curved')).toEqual({showSpokes: false, showTwoPoints: true, showVerticals: false, canDraw: true, message: null});
  });
  it('curved with two points, one vertical: message, no Draw', () => {
    const s = guidesScreenState([level(200), vertical], rect, 'curved');
    expect(s.canDraw).toBe(false);
    expect(s.message).toBe(CURVED_NEEDS_MESSAGE);
    expect(s.showSpokes).toBe(false);
  });
  it('curved with three points of a square box: box guides, no Spokes', () => {
    const pts = [{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}];
    expect(guidesScreenState(pts, rect, 'curved')).toEqual({showSpokes: false, showTwoPoints: false, showVerticals: false, canDraw: true, message: null});
  });
  it('curved with three points no square box could make: says so, no Draw', () => {
    const s = guidesScreenState([{x: 300, y: 300}, {x: 300, y: 300}, {x: 1000, y: 500}], rect, 'curved');
    expect(s).toEqual({showSpokes: false, showTwoPoints: false, showVerticals: false, canDraw: false, message: NOT_A_BOX_MESSAGE});
    expect(NOT_A_BOX_MESSAGE).toMatch(/cannot be the corners of a square box/);
  });
  it('curved with two level points from a box: draws', () => {
    const s = guidesScreenState([level(200), level(1200)], rect, 'curved', true);
    expect(s.canDraw).toBe(true);
    expect(s.showTwoPoints).toBe(false);
  });
  it('shows "Two points" only for Curved with exactly two level points that are not from a box', () => {
    expect(guidesScreenState([level(200), level(1200)], rect, 'curved', false).showTwoPoints).toBe(true);
    expect(guidesScreenState([level(200), level(1200)], rect, 'curved', true).showTwoPoints).toBe(false);
    expect(guidesScreenState([level(200), level(1200)], rect, 'straight', false).showTwoPoints).toBe(false);
    expect(guidesScreenState([level(700)], rect, 'curved').showTwoPoints).toBe(false);
    expect(guidesScreenState([level(200), vertical], rect, 'curved').showTwoPoints).toBe(false);
    expect(guidesScreenState([], rect, 'curved').showTwoPoints).toBe(false);
    expect(guidesScreenState([{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}], rect, 'curved').showTwoPoints).toBe(false);
  });
  it('three crosses in a blunt triangle (page 2, panel 4) can be drawn; points no fit has at right angles cannot', () => {
    const panel = {left: 162, top: 1894, right: 1823, bottom: 2457};
    const s = guidesScreenState([{x: 1018, y: 1938}, {x: 422, y: 2379}, {x: 1612, y: 2375}], panel, 'curved');
    expect(s).toEqual({showSpokes: false, showTwoPoints: false, showVerticals: false, canDraw: true, message: null});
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
