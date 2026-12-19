/**
 * The tablet checks whose result is what a draw does to the note, run on the computer with the Supernote SDK replaced by an
 * in-memory note (FEAT-0011, TASK-0087). Each test is named by its check step and its step in
 * docs/tests/acceptance/RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0.md; what it checks is that step's row in
 * docs/features/automated-device-checks/plan/PLAN.md, "Which steps go where". A test whose name ends "computer part" checks
 * what the plugin asks the SDK to do; the tablet's own screen is still looked at once by hand.
 *
 * Every test presses Draw on the rendered screen, then reads the note the stand-in keeps: the layer, pen colour, width and
 * points of each inserted element, and which elements were deleted. Geometry is compared with a tolerance in page pixels
 * (test-support/draw.ts), because the plugin rounds every point to a whole pixel.
 */
import {PDF_LAYER_MESSAGE, RECOGNITION_NOTE_MESSAGE, RECOGNITION_UNDO_WARNING, progressBar} from '../../src/plan';
import {BACKGROUND, MAIN, installFileFetch, lineElement, sdk, type Pt} from '../../test-support/sdk';
import {encodePng} from '../../test-support/template';
import {
  distance,
  distanceToLine,
  isHorizontal,
  isInside,
  isStraight,
  lastDeleted,
  lastInserted,
  noteGuides,
  noteNumbers,
  passesThrough,
  putMarksInNote,
  spansPage,
  touchesPageEdge,
  sortGuides,
  sortedNumbers,
  THICK_HORIZON_WIDTH,
  type Guide,
  type RectPx,
} from '../../test-support/draw';
import {boxCorner, boxCornerPoints, boxFace, boxFacePoints, convergingLines, frame, handwrittenWord, levelBoxFace, levelBoxPoints, line, xMark} from '../../test-support/shapes';
import {forgetModules, mountScreen, unmountAll, type Screen} from '../../test-support/screen';

const PAGE = {width: 1920, height: 2560};
const guidesLayer = {name: 'Guides', layerId: 1, isVisible: true};
const sketchLayer = {name: 'Sketch', layerId: 2, isVisible: true};
/** The layer the plugin makes first on a note that has only the Main Layer. */
const GUIDES_ID = 1;
/** The time the screen waits, showing a full bar, before it closes after a clean draw (700 ms in App.tsx), and a little more. */
const CLOSE_WAIT_MS = 760;

/** Opens the guides screen on these marks, as the tablet does when the lasso button is pressed. Closes any earlier screen first. */
async function open(marks: unknown[], memory: 'fresh' | 'carry' = 'fresh'): Promise<Screen> {
  unmountAll();
  sdk.setLasso(marks);
  const screen = await mountScreen({memory});
  await screen.pressLasso();
  return screen;
}

/** Presses Draw and waits for the screen to close itself, as it does after a clean draw. */
async function draw(screen: Screen): Promise<void> {
  await screen.press('Draw');
  await screen.wait(CLOSE_WAIT_MS);
}

/** Opens the screen on the marks, lets `choose` press its rows, and draws. */
async function drawFrom(marks: unknown[], choose: (screen: Screen) => Promise<void> = async () => {}, memory: 'fresh' | 'carry' = 'fresh'): Promise<Screen> {
  const screen = await open(marks, memory);
  await choose(screen);
  await draw(screen);
  return screen;
}

/** A note with a Main Layer and the marks lying on it, as the user drew them. */
function noteWith(marks: unknown[], layers = [MAIN, BACKGROUND]): void {
  sdk.setNote({layers});
  putMarksInNote(marks as Parameters<typeof putMarksInNote>[0]);
}

const rect = (left: number, top: number, right: number, bottom: number): RectPx => ({left, top, right, bottom});
const at = (x: number, y: number): Pt => ({x, y});
const offPage = (p: Pt): boolean => p.x < 0 || p.x > PAGE.width || p.y < 0 || p.y > PAGE.height;
/** The angle of a direction from the horizontal, 0 to 90 degrees. */
const fromHorizontal = (a: Pt, b: Pt): number => (Math.atan2(Math.abs(b.y - a.y), Math.abs(b.x - a.x)) * 180) / Math.PI;
/** How many guides pass within `tol` px of the point. */
const through = (guides: Guide[], p: Pt, tol: number): Guide[] => guides.filter(g => passesThrough(g, p, tol));
/** The guides that are not the thick horizon. */
const others = (guides: Guide[]): Guide[] => guides.filter(g => g.width !== THICK_HORIZON_WIDTH);
/** The numbers of the user's elements (everything that is not a guide in the plugin's pen), so a test can see none went missing. */
const guideNumbers = (): number[] => noteGuides().map(g => g.numInPage as number);
const userNumbers = (): number[] => noteNumbers().filter(n => !guideNumbers().includes(n));

const X_CENTRE = at(960, 1000);
const xOnly = xMark(960, 1000);
const frame1 = rect(480, 300, 1440, 1100);
const frame2 = rect(480, 1500, 1440, 2300);
const frame1Marks = [...frame(480, 300, 1440, 1100), ...xMark(960, 700)];
const frame2Marks = [...frame(480, 1500, 1440, 2300), ...xMark(960, 1900)];
/** A frame with one X, and the Xs of the curved checks, in the plugin's own page coordinates. */
const curvedFrame = rect(480, 800, 1440, 1700);
const curvedMarks = [...frame(480, 800, 1440, 1700), ...xMark(960, 1250)];
const CURVED_CENTRE = at(960, 1250);
const levelXs = [at(500, 1250), at(1420, 1250)];
const levelXsMarks = [...frame(300, 800, 1620, 1700), ...xMark(500, 1250), ...xMark(1420, 1250)];
const levelXsFrame = rect(300, 800, 1620, 1700);

beforeEach(() => {
  sdk.reset();
  forgetModules();
});
afterEach(unmountAll);

describe('part 1: straight guides', () => {
  it('TST-0003.2 (step 6, computer part): Draw fills the bar and closes the screen; the note holds a fan to the page edges, vertical lines and a black horizon', async () => {
    noteWith(xOnly);
    const screen = await open(xOnly);

    await screen.press('Draw');
    expect(screen.has(progressBar(1))).toBe(true);
    expect(sdk.callsTo('closePluginView')).toHaveLength(0);
    await screen.wait(CLOSE_WAIT_MS);
    expect(sdk.callsTo('closePluginView')).toHaveLength(1);

    const inserted = lastInserted();
    const sorted = sortGuides(inserted, [X_CENTRE], 2);
    expect(sorted.rest).toEqual([]);
    // One black, thick horizon, level, across the whole page, through the X.
    expect(sorted.thick).toHaveLength(1);
    const horizon = sorted.thick[0];
    expect(horizon.colour).toBe(0);
    expect(isHorizontal(horizon)).toBe(true);
    expect(spansPage(horizon, PAGE)).toBe(true);
    expect(horizon.points.map(p => p.x)).toEqual([0, PAGE.width]);
    expect(Math.abs(horizon.points[0].y - 1000)).toBeLessThanOrEqual(1);
    // The default 24 lines: a fan from the X, each line running out to a page edge, in dark grey.
    expect(sorted.fans[0].length).toBeGreaterThanOrEqual(24);
    for (const g of sorted.fans[0]) {
      expect(g.colour).toBe(157);
      expect(g.width).toBe(100);
      expect(touchesPageEdge(g, PAGE)).toBe(true);
      expect(g.points.some(p => distance(p, X_CENTRE) <= 1)).toBe(true);
    }
    // Vertical lines from the top of the page to the bottom.
    expect(sorted.verticals.length).toBeGreaterThanOrEqual(1);
    for (const g of sorted.verticals) {
      expect(spansPage(g, PAGE)).toBe(true);
      expect(g.points.map(p => p.y)).toEqual([0, PAGE.height]);
    }
    expect(sorted.verticals.length + sorted.fans[0].length + sorted.thick.length).toBe(inserted.length);
  });

  it('TST-0003.3 (step 7, computer part): insertLayer makes "Guides" above "Main Layer", and every inserted element is on it', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);

    const made = sdk.callsTo('insertLayer');
    expect(made).toHaveLength(1);
    expect(made[0].args[2]).toMatchObject({name: 'Guides', layerId: GUIDES_ID, isVisible: true});
    expect(sdk.note.layers.map(l => l.name)).toEqual(['Guides', 'Main Layer', 'Background Layer']);
    const guides = noteGuides();
    expect(guides.length).toBeGreaterThan(0);
    expect(guides.every(g => g.layerNum === GUIDES_ID)).toBe(true);
    expect(noteGuides(GUIDES_ID).length).toBe(lastInserted().length);
  });

  it('TST-0003.9 (step 13): two converging lines give one point right of the page; every inserted line goes through it or is vertical, and the layer is made', async () => {
    const vp = at(3000, 500);
    const marks = convergingLines(vp.x, vp.y, [at(150, 300), at(150, 700)]);
    noteWith(marks);
    expect(sdk.note.layers.some(l => l.name === 'Guides')).toBe(false);
    const screen = await open(marks);
    expect(screen.has('Found 1 vanishing point.')).toBe(true);
    await draw(screen);

    expect(sdk.callsTo('insertLayer')).toHaveLength(1);
    const sorted = sortGuides(lastInserted(), [vp], 3);
    expect(sorted.rest).toEqual([]);
    expect(sorted.fans[0].length).toBeGreaterThanOrEqual(24);
    expect(sorted.verticals.length).toBeGreaterThanOrEqual(1);
    // The horizon is level at the height of the point, which is off the right edge.
    expect(sorted.thick).toHaveLength(1);
    expect(isHorizontal(sorted.thick[0])).toBe(true);
    expect(Math.abs(sorted.thick[0].points[0].y - vp.y)).toBeLessThanOrEqual(1);
    expect(offPage(vp)).toBe(true);
  });

  it('TST-0003.10 (step 14, computer part): drawing again deletes exactly the guides of step 13, and the note then holds a horizon, two fans and vertical lines', async () => {
    const first = convergingLines(3000, 500, [at(150, 300), at(150, 700)]);
    noteWith(first);
    await drawFrom(first);
    const oldNumbers = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(oldNumbers.length).toBeGreaterThan(0);
    const userBefore = userNumbers();

    // A nearly level line across the bottom quarter and two lines crossing it, far left and far right.
    const second = [line(100, 2200, 1820, 2200), line(100, 1900, 300, 2500), line(1620, 1900, 1820, 2500)];
    putMarksInNote(second);
    const points = [at(200, 2200), at(1720, 2200)];
    const screen = await open(second);
    expect(screen.has('Found 2 vanishing points.')).toBe(true);
    await draw(screen);

    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(oldNumbers));
    const remaining = noteGuides(GUIDES_ID);
    expect(remaining.some(g => oldNumbers.includes(g.numInPage as number))).toBe(false);
    expect(userBefore.every(n => noteNumbers().includes(n))).toBe(true);
    const sorted = sortGuides(remaining, points, 3);
    expect(sorted.rest).toEqual([]);
    expect(sorted.thick).toHaveLength(1);
    expect(isHorizontal(sorted.thick[0])).toBe(true);
    expect(Math.abs(sorted.thick[0].points[0].y - 2200)).toBeLessThanOrEqual(1);
    expect(sorted.fans[0].length).toBeGreaterThanOrEqual(20);
    expect(sorted.fans[1].length).toBeGreaterThanOrEqual(20);
    expect(sorted.verticals.length).toBeGreaterThanOrEqual(1);
  });

  it('TST-0003.11 (step 15): a frame and an X give the panel sentence and no "Panel edges" row, and every inserted point lies inside the frame', async () => {
    noteWith(frame1Marks);
    const screen = await open(frame1Marks);
    expect(screen.hasPart('Found 1 vanishing point. Panel 960 × 800 px')).toBe(true);
    expect(screen.rows()).not.toContain('Panel edges');
    await draw(screen);

    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    for (const g of inserted) {
      expect(isInside(g, frame1, 1)).toBe(true);
    }
    // The guides use the whole frame, not a corner of it.
    expect(Math.min(...inserted.flatMap(g => g.points.map(p => p.x)))).toBeLessThanOrEqual(frame1.left + 1);
    expect(Math.max(...inserted.flatMap(g => g.points.map(p => p.x)))).toBeGreaterThanOrEqual(frame1.right - 1);
  });

  it('TST-0003.12 (step 16): a second frame deletes nothing in the first, and every new element lies inside the second', async () => {
    noteWith(frame1Marks);
    await drawFrom(frame1Marks);
    const firstGuides = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(firstGuides.length).toBeGreaterThan(0);

    putMarksInNote(frame2Marks);
    const screen = await open(frame2Marks);
    expect(screen.hasPart('Panel 960 × 800 px')).toBe(true);
    await draw(screen);

    expect(sdk.callsTo('deleteElements')).toHaveLength(0);
    expect(firstGuides.every(n => noteNumbers().includes(n))).toBe(true);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    for (const g of inserted) {
      expect(isInside(g, frame2, 1)).toBe(true);
    }
    expect(noteGuides(GUIDES_ID).length).toBe(firstGuides.length + inserted.length);
  });

  it('TST-0003.13 (step 17): 48 lines in the first frame delete exactly its old guides; the second frame\'s elements stay', async () => {
    noteWith(frame1Marks);
    await drawFrom(frame1Marks);
    putMarksInNote(frame2Marks);
    await drawFrom(frame2Marks);
    const before = noteGuides(GUIDES_ID);
    const oldFirst = before.filter(g => isInside(g, frame1, 5)).map(g => g.numInPage as number);
    const secondFrame = before.filter(g => isInside(g, frame2, 5)).map(g => g.numInPage as number);
    expect(oldFirst.length).toBeGreaterThan(0);
    expect(secondFrame.length).toBeGreaterThan(0);
    expect(oldFirst.length + secondFrame.length).toBe(before.length);
    const userBefore = userNumbers();

    const screen = await open(frame1Marks);
    for (let i = 0; i < 6; i++) {
      await screen.press('More lines');
    }
    expect(screen.lineCount()).toBe(48);
    await draw(screen);

    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(oldFirst));
    expect(secondFrame.every(n => noteNumbers().includes(n))).toBe(true);
    expect(oldFirst.some(n => noteNumbers().includes(n))).toBe(false);
    expect(userBefore.every(n => noteNumbers().includes(n))).toBe(true);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(oldFirst.length);
    for (const g of inserted) {
      expect(isInside(g, frame1, 1)).toBe(true);
    }
  });

  it('TST-0003.15 (step 19, computer part): in a PDF the screen says so, shows no layer rows, and the lines go through insertPageElements', async () => {
    sdk.setNote({filePath: '/sdcard/DOCUMENT/Sketches.pdf', layers: []});
    putMarksInNote(xOnly);
    const screen = await open(xOnly);

    expect(screen.has(PDF_LAYER_MESSAGE)).toBe(true);
    expect(screen.rows()).not.toContain('Old guides');
    expect(screen.rows()).not.toContain('Panel edges');
    expect(screen.rows()).not.toContain('Layer');
    await draw(screen);

    expect(sdk.callsTo('insertPageElements')).toHaveLength(1);
    for (const name of ['insertElements', 'insertLayer', 'getLayers', 'deleteElements', 'clearLayerElements']) {
      expect(sdk.callsTo(name)).toHaveLength(0);
    }
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    expect(inserted.every(g => g.layerNum === undefined)).toBe(true);
    expect(sortGuides(inserted, [X_CENTRE], 2).rest).toEqual([]);
    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
  });

  describe('TASK-0107 (TST-0013): a draw in a note puts its guides on the page as one sticker', () => {
    const names = (): string[] => sdk.calls.map(c => c.name);
    const after = (list: string[], from: string, to: string): boolean => list.indexOf(from) >= 0 && list.indexOf(from) < list.indexOf(to);

    it('calls the steps in order, makes no reload, deletes the sticker file and opens the user layer again', async () => {
      noteWith(xOnly);
      const screen = await open(xOnly);
      await draw(screen);

      const list = names();
      expect(list.filter(n => n === 'createElement').length).toBeGreaterThan(24);
      expect(list.lastIndexOf('createElement')).toBeLessThan(list.indexOf('convertElement2Sticker'));
      expect(after(list, 'convertElement2Sticker', 'modifyLayers')).toBe(true);
      expect(list.indexOf('modifyLayers')).toBeLessThan(list.indexOf('insertSticker'));
      expect(after(list, 'convertElement2Sticker', 'insertSticker')).toBe(true);
      expect(after(list, 'insertSticker', 'getLassoRect')).toBe(true);
      expect(after(list, 'getLassoRect', 'setLassoBoxState')).toBe(true);
      expect(sdk.callsTo('setLassoBoxState')[0].args).toEqual([2]);
      expect(sdk.callsTo('reloadFile')).toHaveLength(0);
      expect(sdk.callsTo('insertElements')).toHaveLength(0);
      // The sticker file is in the plugin folder, under one name, and gone after the draw.
      const path = sdk.callsTo('insertSticker')[0].args[0] as string;
      expect(path).toBe('/data/plugin/guides.sticker');
      expect(sdk.fileAt(path)).toBeUndefined();
      expect(sdk.callsTo('deleteFile').map(c => c.args[0])).toContain(path);
      expect(sdk.callsTo('closePluginView')).toHaveLength(1);
    });

    it('opens the guides layer for the sticker and the user layer again afterwards', async () => {
      sdk.setNote({layers: [MAIN, BACKGROUND]});
      putMarksInNote(xOnly);
      const screen = await open(xOnly);
      await draw(screen);

      const opens = sdk.callsTo('modifyLayers').map(c => (c.args[2] as {layerId: number; isCurrentLayer: boolean}[]).find(l => l.isCurrentLayer)?.layerId);
      expect(opens).toEqual([GUIDES_ID, 0]);
      expect(sdk.note.layers.find(l => l.isCurrentLayer)?.layerId).toBe(0);
      // The sticker landed on the open layer, which was the guides layer at that moment.
      expect(noteGuides(GUIDES_ID).length).toBeGreaterThan(24);
      expect(noteGuides(0)).toHaveLength(0);
    });

    it('opens the user layer again when a call throws in the middle of the route', async () => {
      sdk.setNote({layers: [MAIN, BACKGROUND]});
      putMarksInNote(xOnly);
      sdk.failByThrowing('PluginCommAPI', 'getLassoRect', 'native error');
      const screen = await open(xOnly);
      await screen.press('Draw');
      await screen.wait(CLOSE_WAIT_MS);

      expect(sdk.note.layers.find(l => l.isCurrentLayer)?.layerId).toBe(0);
      expect(sdk.callsTo('deleteFile').map(c => c.args[0])).toContain('/data/plugin/guides.sticker');
      expect(sdk.callsTo('closePluginView')).toHaveLength(0);
      expect(screen.hasPart('The guides may be in the wrong place')).toBe(true);
    });

    it('goes the old way with a sentence when insertSticker fails: insertElements, reloadFile, the screen stays open', async () => {
      sdk.setNote({layers: [MAIN, BACKGROUND]});
      putMarksInNote(xOnly);
      sdk.fail('PluginCommAPI', 'insertSticker', 1, 'refused');
      const screen = await open(xOnly);
      await screen.press('Draw');
      await screen.wait(CLOSE_WAIT_MS);

      expect(sdk.callsTo('insertElements')).toHaveLength(1);
      expect(sdk.callsTo('reloadFile')).toHaveLength(1);
      expect(noteGuides(GUIDES_ID).length).toBe(lastInserted().length);
      expect(sdk.callsTo('closePluginView')).toHaveLength(0);
      expect(screen.hasPart("The Supernote's undo will not take this drawing away")).toBe(true);
      // The user's layer is open again.
      expect(sdk.note.layers.find(l => l.isCurrentLayer)?.layerId).toBe(0);
    });

    it('goes the old way when the sticker file cannot be written', async () => {
      sdk.setNote({layers: [MAIN, BACKGROUND]});
      putMarksInNote(xOnly);
      sdk.fail('PluginCommAPI', 'convertElement2Sticker', 1, 'no file');
      const screen = await open(xOnly);
      await screen.press('Draw');
      await screen.wait(CLOSE_WAIT_MS);

      expect(sdk.callsTo('insertSticker')).toHaveLength(0);
      expect(sdk.callsTo('insertElements')).toHaveLength(1);
      expect(sdk.callsTo('modifyLayers')).toHaveLength(0);
      expect(screen.hasPart("The Supernote's undo will not take this drawing away")).toBe(true);
    });

    it('writes only layer 0 marks to the sticker, and the lines still end on the guides layer', async () => {
      noteWith(xOnly);
      const screen = await open(xOnly);
      await draw(screen);

      const sent = (sdk.callsTo('convertElement2Sticker')[0]?.args[0] as {elements: {layerNum?: number}[]}).elements;
      expect(sent.length).toBeGreaterThan(24);
      expect(sent.every(el => el.layerNum === 0)).toBe(true);
      expect(sdk.callsTo('insertSticker')).toHaveLength(1);
      expect(sdk.callsTo('insertElements')).toHaveLength(0);
      expect(noteGuides(GUIDES_ID).length).toBe(sent.length);
    });

    it('names the guides layer on the elements of the old way', async () => {
      noteWith(xOnly);
      sdk.fail('PluginCommAPI', 'insertSticker', 1, 'refused');
      const screen = await open(xOnly);
      await screen.press('Draw');
      await screen.wait(CLOSE_WAIT_MS);

      const sent = sdk.callsTo('insertElements')[0]?.args[2] as {layerNum?: number}[];
      expect(sent.length).toBeGreaterThan(24);
      expect(sent.every(el => el.layerNum === GUIDES_ID)).toBe(true);
    });

    it('moves the selection to the guides place when they do not cover the page (a frame)', async () => {
      noteWith(frame1Marks);
      await drawFrom(frame1Marks);
      const resize = sdk.callsTo('resizeLassoRect');
      expect(resize).toHaveLength(1);
      const r = resize[0].args[0] as {left: number; top: number; right: number; bottom: number};
      const guides = lastInserted();
      const xs = guides.flatMap(g => g.points.map(p => p.x));
      const ys = guides.flatMap(g => g.points.map(p => p.y));
      expect(Math.abs((r.left + r.right) / 2 - (Math.min(...xs) + Math.max(...xs)) / 2)).toBeLessThanOrEqual(1);
      expect(Math.abs((r.top + r.bottom) / 2 - (Math.min(...ys) + Math.max(...ys)) / 2)).toBeLessThanOrEqual(1);
      expect(after(names(), 'resizeLassoRect', 'setLassoBoxState')).toBe(true);
    });

    it('writes a curve as one element with many points in the sticker', async () => {
      noteWith(curvedMarks);
      await drawFrom(curvedMarks, s => s.press('Curved'));
      const sent = (sdk.callsTo('convertElement2Sticker')[0]?.args[0] as {elements: {geometry: {points: unknown[]}}[]}).elements;
      expect(sent.length).toBeGreaterThan(0);
      // Each curve is one element with many points; the level horizon may stay a two-point line.
      expect(sent.filter(el => el.geometry.points.length > 2).length).toBeGreaterThan(10);
      expect(sdk.callsTo('insertSticker')).toHaveLength(1);
    });
  });

  it('TASK-0104 (TST-0013): a draw in a recognition note places one sticker, makes no layer call and shows no undo sentence', async () => {
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    putMarksInNote(xOnly);
    sdk.fail('PluginFileAPI', 'getLayers', 804, 'real-time recognition note');
    const screen = await open(xOnly);
    expect(screen.has(RECOGNITION_NOTE_MESSAGE)).toBe(true);
    const readsBefore = sdk.callsTo('getLayers').length;
    await draw(screen);

    // The one getLayers of the draw is how it learns the note has no layers.
    expect(sdk.callsTo('getLayers').length - readsBefore).toBe(1);
    expect(sdk.callsTo('convertElement2Sticker')).toHaveLength(1);
    expect(sdk.callsTo('insertSticker')).toHaveLength(1);
    for (const name of ['insertPageElements', 'insertElements', 'insertLayer', 'modifyLayers', 'deleteElements', 'clearLayerElements', 'reloadFile']) {
      expect(sdk.callsTo(name)).toHaveLength(0);
    }
    expect(screen.hasPart('clears undo')).toBe(false);
    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
  });

  it('TASK-0104 (TST-0013): a refused insertSticker in a recognition note falls back to one insertPageElements call and shows the undo sentence', async () => {
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    putMarksInNote(xOnly);
    sdk.fail('PluginFileAPI', 'getLayers', 804, 'real-time recognition note');
    sdk.fail('PluginCommAPI', 'insertSticker', 1, 'refused');
    const screen = await open(xOnly);
    await screen.press('Draw');
    await screen.wait(CLOSE_WAIT_MS);
    expect(screen.hasPart(RECOGNITION_UNDO_WARNING)).toBe(true);
    expect(sdk.callsTo('closePluginView')).toHaveLength(0);

    expect(sdk.callsTo('insertPageElements')).toHaveLength(1);
    for (const name of ['insertElements', 'insertLayer', 'modifyLayers', 'deleteElements', 'clearLayerElements']) {
      expect(sdk.callsTo(name)).toHaveLength(0);
    }
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    expect(inserted.every(g => g.layerNum === undefined)).toBe(true);
    expect(sortGuides(inserted, [X_CENTRE], 2).rest).toEqual([]);
  });

  it('TST-0003.17 (step 21): a box face gives fans from both box points, one of them off the page, and vertical lines', async () => {
    const marks = boxFace();
    const points = boxFacePoints();
    noteWith(marks);
    const screen = await open(marks);
    expect(screen.has('A box: 2 vanishing points, both off the page.')).toBe(true);
    await draw(screen);

    expect(points.some(offPage)).toBe(true);
    const sorted = sortGuides(lastInserted(), points, 3);
    expect(sorted.rest).toEqual([]);
    expect(sorted.fans[0].length).toBeGreaterThanOrEqual(20);
    expect(sorted.fans[1].length).toBeGreaterThanOrEqual(20);
    expect(sorted.verticals.length).toBeGreaterThanOrEqual(1);
  });

  it('TST-0003.18 (step 22): a box corner showing three faces gives fans from three points and no separate vertical lines', async () => {
    const marks = boxCorner();
    const points = boxCornerPoints();
    noteWith(marks);
    const screen = await open(marks);
    expect(screen.has('A box: 3 vanishing points, all off the page.')).toBe(true);
    await draw(screen);

    const sorted = sortGuides(lastInserted(), points, 4);
    expect(sorted.verticals).toEqual([]);
    expect(sorted.rest).toEqual([]);
    for (const fan of sorted.fans) {
      expect(fan.length).toBeGreaterThanOrEqual(20);
    }
  });

  it('TST-0003.19 (step 23, computer part): a lasso with a box face and a handwritten word draws from the box alone, and no delete touches the word', async () => {
    const box = boxFace();
    const word = handwrittenWord();
    const marks = [...box, ...word];
    const [, , , , wordElement] = putMarksInNote(marks as Parameters<typeof putMarksInNote>[0]).slice(0, 5);
    const wordNumber = wordElement.numInPage as number;
    const screen = await open(marks);
    expect(screen.has('A box: 2 vanishing points, both off the page.')).toBe(true);
    await draw(screen);
    const sorted = sortGuides(lastInserted(), boxFacePoints(), 3);
    expect(sorted.rest).toEqual([]);
    expect(sorted.fans[0].length).toBeGreaterThanOrEqual(20);

    // Draw again, so old guides are deleted: the word is not among them.
    const again = await open(marks);
    await draw(again);
    const deleted = lastDeleted() as number[];
    expect(deleted.length).toBeGreaterThan(0);
    expect(deleted).not.toContain(wordNumber);
    expect(noteNumbers()).toContain(wordNumber);
    expect(sdk.note.elements.find(e => e.numInPage === wordNumber)?.stroke).toBeTruthy();
  });
});

describe('part 2: curved guides', () => {
  it('TST-0004.2 (step 25): curved guides give spokes closer together near the horizon, two sets of arcs inside the frame, and a black, thick horizon', async () => {
    noteWith(curvedMarks);
    await drawFrom(curvedMarks, s => s.press('Curved'));

    const inserted = lastInserted();
    const horizon = inserted.filter(g => g.width === THICK_HORIZON_WIDTH);
    expect(horizon).toHaveLength(1);
    expect(horizon[0].colour).toBe(0);
    expect(isHorizontal(horizon[0])).toBe(true);
    expect(Math.abs(horizon[0].points[0].y - CURVED_CENTRE.y)).toBeLessThanOrEqual(1);
    for (const g of inserted) {
      expect(isInside(g, curvedFrame, 1)).toBe(true);
    }

    // Spokes: straight guides from the X. Their angle from the horizon grows by larger steps away from it.
    const spokes = others(inserted).filter(g => isStraight(g) && passesThrough(g, CURVED_CENTRE, 1));
    const angles = [...new Set(spokes.map(g => Math.round(fromHorizontal(CURVED_CENTRE, g.points.find(p => distance(p, CURVED_CENTRE) > 1) as Pt) * 10) / 10))].sort((a, b) => a - b);
    const nearHorizon = angles.filter(a => a < 85);
    const steps = nearHorizon.map((a, i) => a - (i === 0 ? 0 : nearHorizon[i - 1]));
    expect(nearHorizon.length).toBeGreaterThanOrEqual(6);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]).toBeGreaterThan(steps[i - 1]);
    }
    // Arcs: curves with many points. One set runs side to side, the other top to bottom.
    const arcs = others(inserted).filter(g => !isStraight(g));
    const across = arcs.filter(g => Math.abs(g.points[g.points.length - 1].x - g.points[0].x) > Math.abs(g.points[g.points.length - 1].y - g.points[0].y));
    const down = arcs.filter(g => !across.includes(g));
    expect(across.length).toBeGreaterThanOrEqual(6);
    expect(down.length).toBeGreaterThanOrEqual(6);
  });

  it('TST-0004.4 (step 27): Bent spokes delete the old curves, and the spokes halfway between the horizon and the upright bend the most, away from the horizon', async () => {
    noteWith(curvedMarks);
    await drawFrom(curvedMarks, s => s.press('Curved'));
    const old = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(old.length).toBeGreaterThan(0);

    await drawFrom(curvedMarks, async s => {
      await s.press('Curved');
      await s.press('Bent', 'Spokes');
    });
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(old.some(n => noteNumbers().includes(n))).toBe(false);

    // A bent spoke starts at the X as a curve. How far it turns is the difference between its direction at the end and at the start.
    const bent = others(lastInserted()).filter(g => !isStraight(g) && distance(g.points[0], CURVED_CENTRE) < 2);
    expect(bent.length).toBeGreaterThanOrEqual(16);
    const turns = bent.map(g => {
      const n = g.points.length;
      const start = fromHorizontal(g.points[0], g.points[1]);
      const end = fromHorizontal(g.points[n - 2], g.points[n - 1]);
      const chord = fromHorizontal(g.points[0], g.points[n - 1]);
      return {chord, turn: end - start};
    });
    // Every spoke turns away from the horizon, toward the upright.
    for (const t of turns) {
      expect(t.turn).toBeGreaterThan(0);
    }
    const biggest = turns.reduce((a, b) => (b.turn > a.turn ? b : a));
    expect(biggest.chord).toBeGreaterThan(30);
    expect(biggest.chord).toBeLessThan(60);
    const nearHorizon = Math.max(...turns.filter(t => t.chord < 10).map(t => t.turn));
    const nearUpright = Math.max(...turns.filter(t => t.chord > 80).map(t => t.turn));
    expect(biggest.turn).toBeGreaterThan(2 * nearHorizon);
    expect(biggest.turn).toBeGreaterThan(1.5 * nearUpright);
  });

  it('TST-0004.7 (step 30): 4-point curves pass through both Xs and bow above and below the middle; the horizon is straight and black', async () => {
    noteWith(levelXsMarks);
    await drawFrom(levelXsMarks, async s => {
      await s.press('Curved');
      await s.press('4-point', 'Type');
    });

    const inserted = lastInserted();
    const horizon = inserted.filter(g => g.width === THICK_HORIZON_WIDTH);
    expect(horizon).toHaveLength(1);
    expect(horizon[0].colour).toBe(0);
    expect(isStraight(horizon[0])).toBe(true);
    expect(isHorizontal(horizon[0])).toBe(true);
    expect(Math.abs(horizon[0].points[0].y - 1250)).toBeLessThanOrEqual(1);
    const arcs = others(inserted);
    const both = arcs.filter(g => levelXs.every(p => passesThrough(g, p, 1.5)));
    expect(both.length).toBeGreaterThanOrEqual(8);
    const reach = (g: Guide) => g.points.map(p => p.y - 1250);
    expect(both.filter(g => Math.max(...reach(g)) > 100).length).toBeGreaterThanOrEqual(3);
    expect(both.filter(g => Math.min(...reach(g)) < -100).length).toBeGreaterThanOrEqual(3);
    for (const g of inserted) {
      expect(isInside(g, levelXsFrame, 1)).toBe(true);
    }
  });

  it('TST-0004.8 (step 31): with the right X higher, the horizon has the slope between the Xs and the grid turns with it', async () => {
    const xs = [at(500, 1250), at(1420, 1150)];
    const marks = [...frame(300, 800, 1620, 1700), ...xMark(500, 1250), ...xMark(1420, 1150)];
    noteWith(marks);
    await drawFrom(marks, s => s.press('Curved'));

    const inserted = lastInserted();
    const horizon = inserted.filter(g => g.width === THICK_HORIZON_WIDTH);
    expect(horizon).toHaveLength(1);
    expect(isHorizontal(horizon[0], 5)).toBe(false);
    for (const x of xs) {
      expect(distanceToLine(x, horizon[0].points[0], horizon[0].points[1])).toBeLessThanOrEqual(1);
    }
    const slope = (horizon[0].points[1].y - horizon[0].points[0].y) / (horizon[0].points[1].x - horizon[0].points[0].x);
    expect(slope).toBeCloseTo((1150 - 1250) / (1420 - 500), 2);
    // The curves still meet at both Xs: the grid is drawn about the tilted horizon, not about a level one.
    for (const x of xs) {
      expect(through(others(inserted), x, 1.5).length).toBeGreaterThanOrEqual(10);
    }
  });

  it('TST-0004.9 (step 32): 2-point deletes the old curves, and the new curves meet at the two Xs', async () => {
    noteWith(levelXsMarks);
    await drawFrom(levelXsMarks, async s => {
      await s.press('Curved');
      await s.press('4-point', 'Type');
    });
    const old = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(old.length).toBeGreaterThan(0);

    await drawFrom(levelXsMarks, async s => {
      await s.press('Curved');
      await s.press('2-point', 'Type');
    });
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(old.some(n => noteNumbers().includes(n))).toBe(false);
    const inserted = others(lastInserted());
    for (const x of levelXs) {
      expect(through(inserted, x, 1.5).length).toBeGreaterThanOrEqual(10);
    }
    // Two sets, one through each X: no curve belongs to both.
    expect(inserted.filter(g => levelXs.every(x => passesThrough(g, x, 1.5)))).toEqual([]);
  });

  it('TST-0004.12 (step 35, curves): three Xs in a wide, flat triangle give curves that meet at the three Xs, not the square-box sentence', async () => {
    const xs = [at(300, 1450), at(1600, 1400), at(950, 1250)];
    const marks = [...frame(200, 800, 1720, 1700), ...xMark(300, 1450), ...xMark(1600, 1400), ...xMark(950, 1250)];
    noteWith(marks);
    const screen = await open(marks);
    await screen.press('Curved');
    expect(screen.hasPart('square box')).toBe(false);
    await draw(screen);

    expect(sdk.callsTo('insertSticker')).toHaveLength(1);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    for (const x of xs) {
      expect(through(others(inserted), x, 1.5).length).toBeGreaterThanOrEqual(8);
    }
  });

  it('TST-0004.14 (step 37): a level box face, 2-point curved, gives sets that meet at each box point and a darker horizon through both', async () => {
    const points = levelBoxPoints(960, 1000, 600);
    const marks = levelBoxFace(960, 1000, 600, 0.5);
    noteWith(marks);
    await drawFrom(marks, async s => {
      await s.press('Curved');
      await s.press('2-point', 'Type');
    });

    const inserted = lastInserted();
    const horizon = inserted.filter(g => g.width === THICK_HORIZON_WIDTH);
    expect(horizon).toHaveLength(1);
    expect(horizon[0].colour).toBe(0);
    expect(others(inserted).every(g => g.colour === 157)).toBe(true);
    for (const p of points) {
      expect(distanceToLine(p, horizon[0].points[0], horizon[0].points[1])).toBeLessThanOrEqual(1);
      expect(through(others(inserted), p, 1.5).length).toBeGreaterThanOrEqual(10);
    }
  });

  it('TST-0004.15 (step 38): the 4-point grid from the box passes through both box points', async () => {
    const points = levelBoxPoints(960, 1000, 600);
    const marks = levelBoxFace(960, 1000, 600, 0.5);
    noteWith(marks);
    await drawFrom(marks, async s => {
      await s.press('Curved');
      await s.press('4-point', 'Type');
    });

    const arcs = others(lastInserted());
    const both = arcs.filter(g => points.every(p => passesThrough(g, p, 1.5)));
    expect(both.length).toBeGreaterThanOrEqual(8);
  });

  it('TST-0004.16 (step 39): a box corner showing three faces, curved, gives three sets that meet at the three box points', async () => {
    const points = boxCornerPoints(960, 1300, 0.3);
    const marks = boxCorner(960, 1300, 0.3);
    noteWith(marks);
    const screen = await open(marks);
    expect(screen.has('A box: 3 vanishing points, all on the page.')).toBe(true);
    await screen.press('Curved');
    await draw(screen);

    const inserted = others(lastInserted());
    for (const p of points) {
      expect(through(inserted, p, 2).length).toBeGreaterThanOrEqual(10);
    }
  });
});

describe('part 3: the guides screen, the fan screen and the layers', () => {
  it('TST-0005.6 (step 41): Black closes the screen and every inserted element has colour 0', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly, s => s.press('Black'));

    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    expect(inserted.every(g => g.colour === 0)).toBe(true);
  });

  it('TST-0005.7 (step 42, computer part): Light grey makes guides of colour 201 and a thicker horizon of colour 157, and deletes the black guides', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly, s => s.press('Black'));
    const black = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(black.length).toBeGreaterThan(24);

    await drawFrom(xOnly, s => s.press('Light grey'));
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(black));
    const inserted = lastInserted();
    const horizon = inserted.filter(g => g.width === THICK_HORIZON_WIDTH);
    expect(horizon).toHaveLength(1);
    expect(horizon[0].colour).toBe(157);
    expect(horizon[0].width).toBeGreaterThan(others(inserted)[0].width);
    expect(others(inserted).length).toBeGreaterThan(24);
    expect(others(inserted).every(g => g.colour === 201 && g.width === 100)).toBe(true);
    expect(noteGuides(GUIDES_ID).length).toBe(inserted.length);
    expect(black.some(n => noteNumbers().includes(n))).toBe(false);
  });

  it('TST-0005.8 (step 43): Horizon Thin with light grey gives a horizon as thin as the guides, in colour 157', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly, async s => {
      await s.press('Thin', 'Horizon');
      await s.press('Light grey');
    });

    const inserted = lastInserted();
    expect(inserted.every(g => g.width === 100)).toBe(true);
    const horizon = inserted.filter(g => isHorizontal(g) && Math.abs(g.points[0].y - 1000) <= 1);
    expect(horizon).toHaveLength(1);
    expect(horizon[0].colour).toBe(157);
    expect(others(inserted).filter(g => g !== horizon[0]).every(g => g.colour === 201)).toBe(true);
  });

  it('TST-0005.15 (step 49): Old guides Keep makes no delete, leaves the screen open and says "Done. Kept … old guides … Close this screen to see the lines."', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    const calls = sdk.calls.length;

    const screen = await open(xOnly);
    await screen.press('Keep', 'Old guides');
    await screen.press('Draw');
    await screen.wait(CLOSE_WAIT_MS);

    const after = sdk.calls.slice(calls);
    expect(after.some(c => c.name === 'deleteElements' || c.name === 'clearLayerElements')).toBe(false);
    expect(after.some(c => c.name === 'closePluginView')).toBe(false);
    const sentence = screen.sentence('Done. Kept');
    expect(sentence).toMatch(/^Done\. Kept .*old guides.* Close this screen to see the lines\.$/);
    expect(screen.hasButton('Draw')).toBe(true);
  });

  it('TST-0005.16 (step 50): "Keep" is still chosen when the screen opens again, and the layer holds the old guides and the new ones', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    const once = noteGuides(GUIDES_ID).length;
    await drawFrom(xOnly, s => s.press('Keep', 'Old guides'));
    unmountAll();

    const screen = await open(xOnly, 'carry');
    expect(screen.isChosen('Keep', 'Old guides')).toBe(true);
    expect(screen.isChosen('Replace', 'Old guides')).toBe(false);
    expect(noteGuides(GUIDES_ID).length).toBe(2 * once);
    expect(sdk.callsTo('deleteElements')).toHaveLength(0);
  });

  it('TST-0005.17 (step 51): Replace after Keep closes the screen and removes every guide on the page in one lasso (TASK-0108)', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    await drawFrom(xOnly, s => s.press('Keep', 'Old guides'));
    const both = noteGuides(GUIDES_ID);
    const oneSet = both.length / 2;
    expect(oneSet).toBeGreaterThan(24);
    const userBefore = userNumbers();
    const closed = sdk.callsTo('closePluginView').length;

    await drawFrom(xOnly, s => s.press('Replace', 'Old guides'));
    expect(sdk.callsTo('closePluginView')).toHaveLength(closed + 1);
    expect(sdk.callsTo('deleteElements')).toHaveLength(0);
    expect(sdk.callsTo('deleteLassoElements').length).toBeGreaterThan(0);
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(both.map(g => g.numInPage as number)));
    expect(noteGuides(GUIDES_ID)).toHaveLength(oneSet);
    expect(userBefore.every(n => noteNumbers().includes(n))).toBe(true);
  });

  it('TST-0005.20 (step 54): choosing Sketch puts the elements on Sketch\'s layer number and leaves its strokes and the guides on "Guides" as they were', async () => {
    noteWith(xOnly, [sketchLayer, guidesLayer, MAIN, BACKGROUND]);
    const strokes = putMarksInNote(handwrittenWord(200, 400), sketchLayer.layerId);
    await drawFrom(xOnly);
    const onGuides = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(onGuides.length).toBeGreaterThan(24);
    const before = noteNumbers();

    const screen = await open(xOnly);
    await screen.press('Layer');
    await screen.press('Sketch');
    expect(screen.rowValue('Layer')).toBe('Sketch');
    await draw(screen);

    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    expect(noteGuides(sketchLayer.layerId).length).toBe(inserted.length);
    expect(sdk.callsTo('insertLayer')).toHaveLength(0);
    // Nothing was deleted: the Sketch layer had no guides, and "Guides" is not touched.
    expect(sdk.callsTo('deleteElements')).toHaveLength(0);
    expect(before.every(n => noteNumbers().includes(n))).toBe(true);
    expect(noteGuides(GUIDES_ID).map(g => g.numInPage)).toEqual(onGuides);
    expect(strokes.every(s => sdk.note.elements.some(e => e.numInPage === s.numInPage && e.layerNum === sketchLayer.layerId))).toBe(true);
  });

  it('TST-0005.25 (step 59): a typed layer name goes to insertLayer, and the elements carry the new layer\'s number', async () => {
    noteWith(xOnly, [guidesLayer, MAIN, BACKGROUND]);
    const screen = await open(xOnly);
    await screen.press('Layer');
    await screen.press('+ New layer');
    await screen.typeName('Perspective 1');
    await screen.press('Back');
    await draw(screen);

    const made = sdk.callsTo('insertLayer');
    expect(made).toHaveLength(1);
    expect(made[0].args[2]).toMatchObject({name: 'Perspective 1', isVisible: true});
    const id = (made[0].args[2] as {layerId: number}).layerId;
    expect(id).toBe(2);
    expect(sdk.note.layers[0]).toMatchObject({name: 'Perspective 1', layerId: id});
    expect(lastInserted().length).toBeGreaterThan(24);
    expect(noteGuides(id).length).toBe(lastInserted().length);
  });

  it('TST-0005.26 (step 60): a typed name that is Sketch makes no second layer, and the elements go to Sketch\'s layer number', async () => {
    noteWith(xOnly, [sketchLayer, guidesLayer, MAIN, BACKGROUND]);
    const screen = await open(xOnly);
    await screen.press('Layer');
    await screen.press('+ New layer');
    await screen.typeName('Sketch');
    await screen.press('Back');
    await draw(screen);

    expect(sdk.callsTo('insertLayer')).toHaveLength(0);
    expect(sdk.note.layers.filter(l => l.name === 'Sketch')).toHaveLength(1);
    expect(lastInserted().length).toBeGreaterThan(24);
    expect(noteGuides(sketchLayer.layerId).length).toBe(lastInserted().length);
  });

  it('TST-0005.28 (step 62, computer part): when insertLayer fails, nothing is drawn and the screen shows the error sentence', async () => {
    noteWith(xOnly, [guidesLayer, MAIN, BACKGROUND]);
    const before = noteNumbers();
    // The tablet's own limit and its code are not known; any failing answer must be reported the same way.
    sdk.fail('PluginFileAPI', 'insertLayer', 1599, 'too many layers');
    const screen = await open(xOnly);
    await screen.press('Layer');
    await screen.press('+ New layer');
    await screen.typeName('Too many');
    await screen.press('Back');
    await draw(screen);

    expect(sdk.callsTo('insertLayer')).toHaveLength(1);
    expect(sdk.callsTo('insertElements')).toHaveLength(0);
    expect(noteNumbers()).toEqual(before);
    expect(sdk.note.layers.map(l => l.name)).toEqual(['Guides', 'Main Layer', 'Background Layer']);
    // The screen gets a plain sentence; the SDK's own text goes to the device log (TASK-0095).
    expect(screen.has('Could not make the layer "Too many". Nothing was drawn.')).toBe(true);
    expect(screen.texts().some(t => t.includes('code 1599') || t.includes('insertLayer failed'))).toBe(false);
    expect(sdk.callsTo('closePluginView')).toHaveLength(0);
    expect(screen.isDisabled('Draw')).toBe(false);
  });

  it('TST-0005.28 (step 28, computer part): on a page with ids 1 and 3, a new layer takes id 2 and the guides carry layer number 2', async () => {
    const one = {name: 'One', layerId: 1, isVisible: true};
    const three = {name: 'Three', layerId: 3, isVisible: true};
    noteWith(xOnly, [three, one, MAIN, BACKGROUND]);
    const screen = await open(xOnly);
    await draw(screen);

    const made = sdk.callsTo('insertLayer');
    expect(made).toHaveLength(1);
    expect(made[0].args[2]).toMatchObject({name: 'Guides', layerId: 2});
    expect(lastInserted().length).toBeGreaterThan(24);
    expect(noteGuides(2).length).toBe(lastInserted().length);
  });

  it('TST-0005.30 (step 64): Draw fan closes the screen by itself after a good draw, and the note holds the fan', async () => {
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
    expect(sdk.callsTo('insertSticker')).toHaveLength(1);
    expect(lastInserted().length).toBeGreaterThan(24);
    expect(noteGuides().length).toBe(lastInserted().length);
  });

  it('TASK-0079: a fan drawn at line width 1.0 inserts every line at 1152 units and the thick horizon at 1728', async () => {
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Line width');
    await screen.press('1.0');
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(24);
    expect(inserted.filter(g => g.width === 1728)).toHaveLength(1);
    expect(inserted.filter(g => g.width !== 1728).every(g => g.width === 1152)).toBe(true);
  });

  it('TASK-0079: guides drawn at line width 1.0 insert every line at 1152 units and the thick horizon at 1728; Thin keeps the line size', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly, async s => {
      await s.press('Line width');
      await s.press('1.0');
    });
    const thick = lastInserted();
    expect(thick.filter(g => g.width === 1728)).toHaveLength(1);
    expect(thick.filter(g => g.width !== 1728).length).toBeGreaterThan(24);
    expect(thick.filter(g => g.width !== 1728).every(g => g.width === 1152)).toBe(true);

    forgetModules();
    sdk.reset();
    noteWith(xOnly);
    await drawFrom(xOnly, async s => {
      await s.press('Line width');
      await s.press('1.0');
      await s.press('Thin', 'Horizon');
    });
    expect(lastInserted().every(g => g.width === 1152)).toBe(true);
  });

  it('TST-0005.30 (step 64): a fan draw with "Old guides: Keep" stays open and says "Done. Kept …"', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    unmountAll();
    const closes = sdk.callsTo('closePluginView').length;

    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Keep', 'Old guides');
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(sdk.callsTo('closePluginView')).toHaveLength(closes);
    expect(screen.sentence('Done. Kept')).toMatch(/^Done\. Kept .*Close this screen to see the lines\.$/);
  });

  it('TST-0005.30 (step 64): a failed fan draw stays open and says what failed', async () => {
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    sdk.fail('PluginCommAPI', 'insertSticker', 1, 'no room');
    sdk.fail('PluginFileAPI', 'insertElements', 1, 'no room');
    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(sdk.callsTo('closePluginView')).toHaveLength(0);
    expect(screen.sentence('lines were not drawn')).toMatch(/^\d+ of \d+ lines were not drawn\./);
    expect(screen.isDisabled('Draw fan')).toBe(false);
  });

  it('TST-0005.31 (step 65, computer part): the fan screen takes the old guides off the "Guides" layer with the lasso, and the note keeps only the fan, which meets near (960, 1024)', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    const earlier = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    expect(earlier.length).toBeGreaterThan(24);
    const userBefore = userNumbers();
    unmountAll();

    sdk.setLasso([]);
    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(sdk.callsTo('clearLayerElements')).toHaveLength(0);
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(earlier));
    const remaining = noteGuides();
    expect(remaining.some(g => earlier.includes(g.numInPage as number))).toBe(false);
    expect(remaining.length).toBe(lastInserted().length);
    expect(remaining.every(g => g.layerNum === GUIDES_ID)).toBe(true);
    expect(userBefore.every(n => noteNumbers().includes(n))).toBe(true);
    // Every fan line passes near (960, 1024), 40% of the way down the page; the horizon is level at that height.
    const vp = at(960, 1024);
    const sorted = sortGuides(remaining, [vp], 2);
    expect(sorted.rest).toEqual([]);
    expect(sorted.verticals).toEqual([]);
    expect(sorted.fans[0].length).toBeGreaterThanOrEqual(24);
    expect(sorted.thick).toHaveLength(1);
    expect(isHorizontal(sorted.thick[0])).toBe(true);
    expect(Math.abs(sorted.thick[0].points[0].y - vp.y)).toBeLessThanOrEqual(1);
  });
});

describe('the fan screen on a full page with no "Guides" layer (TASK-0095)', () => {
  const sketch3 = {name: 'Sketch', layerId: 3, isVisible: true, isCurrentLayer: true};
  const ink2 = {name: 'Ink', layerId: 2, isVisible: true};
  const pencil1 = {name: 'Pencil', layerId: 1, isVisible: true};
  const fullPage = [sketch3, ink2, pencil1, MAIN, BACKGROUND];
  /** A line of the user's on Sketch, in a pen the plugin never uses. */
  const userLine = () => sdk.addElement(lineElement(3, [at(300, 300), at(900, 900)], {penColor: 0, penWidth: 300}));

  it('Draw fan puts the fan on the current layer "Sketch", makes no layer and clears nothing; a user line there survives', async () => {
    sdk.setNote({layers: fullPage});
    const mine = userLine();
    const screen = await mountScreen();
    await screen.pressFan();
    expect(screen.rowValue('Layer')).toBe('Sketch');
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
    expect(sdk.callsTo('insertLayer')).toHaveLength(0);
    expect(sdk.callsTo('clearLayerElements')).toHaveLength(0);
    expect(lastInserted().length).toBeGreaterThan(24);
    expect(noteGuides(3).length).toBe(lastInserted().length);
    expect(noteNumbers()).toContain(mine.numInPage);
  });

  it('Draw fan with Old guides: Replace removes only the plugin\'s own guides on "Sketch"', async () => {
    sdk.setNote({layers: fullPage});
    const mine = userLine();
    const first = await mountScreen();
    await first.pressFan();
    await first.press('Draw fan');
    await first.wait(CLOSE_WAIT_MS);
    const earlier = noteGuides(3).map(g => g.numInPage as number);
    expect(earlier.length).toBeGreaterThan(24);
    unmountAll();

    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(earlier));
    expect(sdk.callsTo('clearLayerElements')).toHaveLength(0);
    expect(sdk.callsTo('insertLayer')).toHaveLength(0);
    expect(noteNumbers()).toContain(mine.numInPage);
    expect(noteGuides(3).length).toBe(lastInserted().length);
    expect(earlier.some(n => noteNumbers().includes(n))).toBe(false);
  });

  it('a layer picked on the Layer page takes the fan', async () => {
    sdk.setNote({layers: fullPage});
    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Layer');
    await screen.press('Ink');
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);

    expect(noteGuides(2).length).toBe(lastInserted().length);
    expect(sdk.callsTo('clearLayerElements')).toHaveLength(0);
  });
});

describe('a panel from the template that holds ink which closes nothing off', () => {
  // A template with one box, 8 px lines. Three marks lie low in it; the ink under test lies in its middle.
  const BOX = rect(300, 300, 1620, 2300);
  const BOX_LINE = 8;
  const TEMPLATE = {name: 'style_one_box', md5: 'one-box'};
  const SKETCH = {name: 'Sketch', layerId: 2, isVisible: true};
  const MIDDLE = at(960, 1100);
  const SQUARE = rect(MIDDLE.x - 150, MIDDLE.y - 150, MIDDLE.x + 150, MIDDLE.y + 150);
  /** Page A of step 10: a nearly level line across the box and two lines crossing it, low in the box. */
  const lowMarks = [line(420, 1900, 1500, 1880), line(560, 1760, 640, 2040), line(1280, 1760, 1360, 2040)];
  let restoreFetch: () => void;
  let picture: Uint8Array;
  beforeAll(() => {
    picture = encodePng(PAGE.width, PAGE.height, (x, y) => {
      const inside = x >= BOX.left && x <= BOX.right && y >= BOX.top && y <= BOX.bottom;
      return inside && (x < BOX.left + BOX_LINE || x > BOX.right - BOX_LINE || y < BOX.top + BOX_LINE || y > BOX.bottom - BOX_LINE);
    });
    restoreFetch = installFileFetch();
  });
  afterAll(() => restoreFetch());
  beforeEach(() => sdk.setTemplatePicture(picture));

  /** The note: the template, the layers, the three marks on Main Layer. */
  function boxNote(layers = [MAIN, BACKGROUND]): void {
    sdk.setNote({layers, template: TEMPLATE});
    putMarksInNote(lowMarks);
  }
  /** True when the guide has a point inside the rectangle, looking every 4 px along each segment. */
  const entersRect = (g: Guide, r: RectPx): boolean =>
    g.points.some((p, i) => {
      const q = g.points[i + 1] ?? p;
      const steps = Math.max(1, Math.ceil(distance(p, q) / 4));
      return Array.from({length: steps + 1}, (_, k) => at(p.x + ((q.x - p.x) * k) / steps, p.y + ((q.y - p.y) * k) / steps)).some(s => s.x > r.left && s.x < r.right && s.y > r.top && s.y < r.bottom);
    });
  /** The vertical lines: long, and leaning only a little (the page's vertical vanishing point is far away). */
  const upright = (g: Guide): boolean => {
    const a = g.points[0];
    const b = g.points[g.points.length - 1];
    return Math.abs(b.y - a.y) > 1000 && Math.abs(b.x - a.x) < 100;
  };
  /** Where a vertical line is at the height y. */
  const xAt = (g: Guide, y: number): number => {
    const a = g.points[0];
    const b = g.points[g.points.length - 1];
    return a.x + ((b.x - a.x) * (y - a.y)) / (b.y - a.y);
  };

  it('TST-0003.10 (step 10, computer part): an X on Main Layer inside the template box does not stop the guides', async () => {
    boxNote();
    const x = [...xMark(960, 1100, 120)];
    putMarksInNote(x);
    await drawFrom(lowMarks);
    const verticals = lastInserted().filter(upright);
    // The vertical lines that pass the X's centre column on their way up reach the top edge of the box.
    const underX = verticals.filter(g => Math.abs(xAt(g, 1100) - 960) < 120);
    expect(verticals.length).toBeGreaterThan(10);
    expect(underX.length).toBeGreaterThan(1);
    for (const g of underX) {
      expect(Math.min(...g.points.map(p => p.y))).toBeLessThanOrEqual(BOX.top + BOX_LINE + 8);
    }
  });

  it('TST-0003.10 (step 10, computer part): a shallow X on Main Layer inside the template box does not stop the guides', async () => {
    boxNote();
    putMarksInNote([line(700, 1060, 1220, 1140), line(700, 1140, 1220, 1060)]);
    await drawFrom(lowMarks);
    const underX = lastInserted().filter(g => upright(g) && Math.abs(xAt(g, 1100) - 960) < 300);
    expect(underX.length).toBeGreaterThan(3);
    for (const g of underX) {
      expect(Math.min(...g.points.map(p => p.y))).toBeLessThanOrEqual(BOX.top + BOX_LINE + 8);
    }
  });

  it('TST-0013 (Edwin 2026-12-17, a): with "Panel edges: Main Layer", a closed square on Main Layer keeps every guide out of it', async () => {
    boxNote();
    putMarksInNote(frame(SQUARE.left, SQUARE.top, SQUARE.right, SQUARE.bottom));
    await drawFrom(lowMarks);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(5);
    expect(inserted.filter(g => entersRect(g, rect(SQUARE.left + 20, SQUARE.top + 20, SQUARE.right - 20, SQUARE.bottom - 20)))).toEqual([]);
    // The guides still run in the box and nowhere outside it.
    expect(inserted.every(g => isInside(g, BOX, 2))).toBe(true);
  });

  it('TST-0013 (Edwin 2026-12-17, b): with "Panel edges: the Background Layer only", a closed square on Main Layer lets the guides through', async () => {
    boxNote();
    putMarksInNote(frame(SQUARE.left, SQUARE.top, SQUARE.right, SQUARE.bottom));
    const screen = await open(lowMarks);
    await screen.press('Panel edges');
    await screen.press('Main Layer');
    await screen.press('Back');
    await draw(screen);
    const inserted = lastInserted();
    const inner = rect(SQUARE.left + 20, SQUARE.top + 20, SQUARE.right - 20, SQUARE.bottom - 20);
    expect(inserted.filter(g => entersRect(g, inner)).length).toBeGreaterThan(0);
    for (const g of inserted.filter(h => upright(h) && Math.abs(xAt(h, 1100) - 960) < 120)) {
      expect(Math.min(...g.points.map(p => p.y))).toBeLessThanOrEqual(BOX.top + BOX_LINE + 8);
    }
  });

  it('TST-0013 (Edwin 2026-12-17, c): with "Panel edges: Main Layer", a closed square on a layer that is not chosen lets the guides through', async () => {
    boxNote([SKETCH, MAIN, BACKGROUND]);
    putMarksInNote(frame(SQUARE.left, SQUARE.top, SQUARE.right, SQUARE.bottom), SKETCH.layerId);
    await drawFrom(lowMarks);
    const inserted = lastInserted();
    const inner = rect(SQUARE.left + 20, SQUARE.top + 20, SQUARE.right - 20, SQUARE.bottom - 20);
    expect(inserted.filter(g => entersRect(g, inner)).length).toBeGreaterThan(0);
  });

  it('TASK-0075: with Sketch ticked as well, a closed square on Sketch keeps every guide out of it', async () => {
    boxNote([SKETCH, MAIN, BACKGROUND]);
    putMarksInNote(frame(SQUARE.left, SQUARE.top, SQUARE.right, SQUARE.bottom), SKETCH.layerId);
    await drawFrom(lowMarks, async screen => {
      await screen.press('Panel edges');
      await screen.press('Sketch');
      await screen.press('Back');
    });
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(5);
    expect(inserted.filter(g => entersRect(g, rect(SQUARE.left + 20, SQUARE.top + 20, SQUARE.right - 20, SQUARE.bottom - 20)))).toEqual([]);
  });

  it('TASK-0075: with Sketch ticked as well, an X on Sketch does not stop the guides', async () => {
    boxNote([SKETCH, MAIN, BACKGROUND]);
    putMarksInNote([...xMark(960, 1100, 120)], SKETCH.layerId);
    await drawFrom(lowMarks, async screen => {
      await screen.press('Panel edges');
      await screen.press('Sketch');
      await screen.press('Back');
    });
    const underX = lastInserted().filter(g => upright(g) && Math.abs(xAt(g, 1100) - 960) < 120);
    expect(underX.length).toBeGreaterThan(1);
    for (const g of underX) {
      expect(Math.min(...g.points.map(p => p.y))).toBeLessThanOrEqual(BOX.top + BOX_LINE + 8);
    }
  });

  it('TASK-0075: the device log names the ticked sources and the strokes read on each layer', async () => {
    boxNote();
    putMarksInNote(frame(SQUARE.left, SQUARE.top, SQUARE.right, SQUARE.bottom));
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await drawFrom(lowMarks);
      expect(log.mock.calls.some(c => /^PGTIME panel: sources template, Main Layer; strokes per layer Main Layer 4$/.test(String(c[0])))).toBe(true);
    } finally {
      log.mockRestore();
    }
  });

  it('TST-0003.10 (step 10, computer part): the device log gets a "panel: find panel" time', async () => {
    boxNote();
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await drawFrom(lowMarks);
      expect(log.mock.calls.some(c => /^PGTIME panel: find panel \d+ ms$/.test(String(c[0])))).toBe(true);
    } finally {
      log.mockRestore();
    }
  });
});

describe('the lasso skips the plugin\'s tagged guides at any width (TASK-0078)', () => {
  const lineAt = (a: Pt, b: Pt, penWidth = 100) => ({type: 'straightLine', points: [a, b], penWidth, penColor: 0});
  const asElement = (g: ReturnType<typeof lineAt>, userData?: string) => ({type: 700, geometry: g, ...(userData ? {userData} : {})});
  // Two lines that cross make one vanishing point, and a third line the marks cannot use would change the message.
  const crossing = [lineAt(at(300, 1200), at(700, 1000)), lineAt(at(1500, 1200), at(1100, 1000)), lineAt(at(400, 500), at(800, 520))];
  const wide = lineAt(at(200, 2000), at(1700, 2100), 2304);

  it('a lasso of three marks and a tagged guide at 2304 units reads the three marks', async () => {
    const baseline = (await open(crossing)).texts();
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    try {
      sdk.setLassoElements([...crossing.map(g => asElement(g)), asElement(wide, 'pg1|k3x9a2|guide')]);
      const screen = await open([...crossing, wide]);
      expect(screen.texts()).toEqual(baseline);
      const logged = log.mock.calls.map(c => String(c[0]));
      expect(logged.some(l => l.startsWith('PGLOG lasso: 4 elements in ') && l.includes('1 with the pg1 tag left out; 3 shapes'))).toBe(true);
    } finally {
      log.mockRestore();
    }
  });

  it('a lasso whose getLassoElements fails still reads the marks from the geometries, and the log says so', async () => {
    const baseline = (await open(crossing)).texts();
    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    try {
      sdk.setLassoElements(null);
      const screen = await open(crossing);
      expect(screen.texts()).toEqual(baseline);
      const logged = log.mock.calls.map(c => String(c[0]));
      expect(logged.some(l => l.includes('getLassoElements failed') && l.includes('the geometries alone'))).toBe(true);
    } finally {
      log.mockRestore();
    }
  });
});

describe('every guide line carries the pg1 tag (TASK-0073)', () => {
  type Tagged = {numInPage?: number; layerNum?: number; userData?: unknown; geometry?: {points?: Pt[]; penWidth?: number} | null};
  /** The tags of the guides in the note's elements now, as [drawing id, part]. */
  const tagsIn = (elements: Tagged[]): string[][] => elements.map(el => String(el.userData).split('|'));
  const guideElements = (layer: number): Tagged[] => sdk.note.elements.filter(e => e.layerNum === layer) as Tagged[];

  it('Draw guides: every line has pg1, one id for the draw, and the horizon, verticals and fans have their parts', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    const tags = tagsIn(guideElements(GUIDES_ID));
    expect(tags.length).toBeGreaterThan(24);
    expect(tags.every(t => t[0] === 'pg1' && /^[0-9a-z]{6}$/.test(t[1]))).toBe(true);
    expect(new Set(tags.map(t => t[1])).size).toBe(1);
    expect(tags.filter(t => t[2] === 'horizon')).toHaveLength(1);
    expect(tags.filter(t => t[2] === 'vertical').length).toBeGreaterThanOrEqual(1);
    expect(tags.filter(t => t[2] === 'guide').length).toBeGreaterThanOrEqual(24);
    expect(tags.every(t => ['horizon', 'vertical', 'guide'].includes(t[2]))).toBe(true);
    // The horizon is the thick one and each vertical line is vertical: the part matches the line.
    for (const el of guideElements(GUIDES_ID)) {
      const part = String(el.userData).split('|')[2];
      const pts = el.geometry?.points as Pt[];
      expect(part === 'horizon').toBe(el.geometry?.penWidth === THICK_HORIZON_WIDTH);
      expect(part === 'vertical').toBe(pts.every(p => p.x === pts[0].x));
    }
  });

  it('Draw guides with Curved: every curve has pg1 and one id, with a horizon and vertical, guide and grid lines', async () => {
    noteWith(curvedMarks);
    await drawFrom(curvedMarks, async s => {
      await s.press('Curved');
      await s.press('OFF', 'Floor grid');
    });
    const tags = tagsIn(guideElements(GUIDES_ID));
    expect(tags.length).toBeGreaterThan(10);
    expect(tags.every(t => t[0] === 'pg1')).toBe(true);
    expect(new Set(tags.map(t => t[1])).size).toBe(1);
    expect(new Set(tags.map(t => t[2]))).toEqual(new Set(['horizon', 'guide', 'vertical', 'grid']));
  });

  it('Draw fan: every line has pg1 and one id, one horizon and the rest guide lines', async () => {
    sdk.setLasso([]);
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    const screen = await mountScreen();
    await screen.pressFan();
    await screen.press('Draw fan');
    await screen.wait(CLOSE_WAIT_MS);
    const tags = tagsIn(guideElements(GUIDES_ID));
    expect(tags.length).toBeGreaterThan(24);
    expect(tags.every(t => t[0] === 'pg1')).toBe(true);
    expect(new Set(tags.map(t => t[1])).size).toBe(1);
    expect(tags.filter(t => t[2] === 'horizon')).toHaveLength(1);
    expect(tags.filter(t => t[2] === 'guide')).toHaveLength(tags.length - 1);
  });

  it('two draws have two ids; a second draw with Replace removes the tagged lines of the first and leaves an fg1 line and the log says how many were tagged', async () => {
    noteWith(xOnly);
    await drawFrom(xOnly);
    const firstId = String(guideElements(GUIDES_ID)[0].userData).split('|')[1];
    const first = guideElements(GUIDES_ID).map(e => e.numInPage as number);
    // Figure Guides' default pen is this plugin's own pen: width 100, colour 201.
    const figure = sdk.addElement({...lineElement(GUIDES_ID, [at(300, 1500), at(900, 1700)], {penColor: 201, penWidth: 100}), userData: 'fg1|k3x9a2|ball'});
    unmountAll();

    const log = jest.spyOn(console, 'log').mockImplementation(() => {});
    try {
      await drawFrom(xOnly, async () => {}, 'carry');
      expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(first));
      expect(noteNumbers()).toContain(figure.numInPage);
      const after = guideElements(GUIDES_ID).filter(e => e.numInPage !== figure.numInPage);
      const ids = new Set(tagsIn(after).map(t => t[1]));
      expect(ids.size).toBe(1);
      expect(ids.has(firstId)).toBe(false);
      expect(log.mock.calls.map(c => String(c[0]))).toContain('PGLOG removed ' + first.length + ' old guides, ' + first.length + ' with the pg1 tag');
    } finally {
      log.mockRestore();
    }
  });
});


describe('TASK-0108 (TST-0013): Replace takes the old guides away with the lasso, so the second undo brings them back', () => {
  const names = (from: number): string[] => sdk.calls.slice(from).map(c => c.name);
  const before = (list: string[], a: string, b: string): boolean => list.indexOf(a) >= 0 && list.indexOf(a) < list.indexOf(b);
  const sentence = "The Supernote's undo will not take this drawing away";
  /** A stroke of the user's: black, wide, nowhere near the guide pen, lying where the old guides lie. */
  const userStroke = (layer: number) => sdk.addElement(lineElement(layer, [at(500, 1500), at(700, 1600)], {penColor: 0, penWidth: 300}));

  /** A first draw, then a second with Replace; returns the numbers of the first draw's guides and the index of the second draw's first call. */
  async function drawTwice(between: () => void = () => {}): Promise<{old: number[]; from: number; screen: Screen}> {
    noteWith(xOnly);
    await drawFrom(xOnly);
    const old = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
    between();
    unmountAll();
    const screen = await open(xOnly);
    const from = sdk.calls.length;
    await screen.press('Draw');
    await screen.wait(CLOSE_WAIT_MS);
    return {old, from, screen};
  }

  it('with only tagged guides in the lasso: lasso, read, delete with the lasso, then the sticker; no deleteElements and no reloadFile', async () => {
    const {old, from, screen} = await drawTwice();
    const list = names(from);
    expect(before(list, 'modifyLayers', 'lassoElements')).toBe(true);
    expect(before(list, 'lassoElements', 'getLassoElements')).toBe(true);
    expect(before(list, 'getLassoElements', 'deleteLassoElements')).toBe(true);
    expect(before(list, 'deleteLassoElements', 'insertSticker')).toBe(true);
    expect(list).not.toContain('deleteElements');
    expect(list).not.toContain('clearLayerElements');
    expect(list).not.toContain('reloadFile');
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(old.some(n => noteNumbers().includes(n))).toBe(false);
    expect(noteGuides(GUIDES_ID).length).toBe(old.length);
    expect(sdk.callsTo('closePluginView')).toHaveLength(2);
    expect(screen.hasPart(sentence)).toBe(false);
  });

  it('with a stroke of the user\'s in the lasso: nothing is deleted with the lasso, the old guides go through the file, the stroke stays and the screen says so', async () => {
    let mine = 0;
    const {old, from, screen} = await drawTwice(() => {
      mine = userStroke(GUIDES_ID).numInPage as number;
    });
    const list = names(from);
    expect(list).toContain('lassoElements');
    expect(list).toContain('getLassoElements');
    expect(list).not.toContain('deleteLassoElements');
    expect(sdk.lassoDeletions).toHaveLength(0);
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(noteNumbers()).toContain(mine);
    expect(list).toContain('reloadFile');
    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
    expect(screen.hasPart(sentence)).toBe(true);
  });

  it('with a stroke on another layer that the lasso also takes: the same, and the stroke stays', async () => {
    let mine = 0;
    const {old, screen} = await drawTwice(() => {
      sdk.setLassoEveryLayer(true);
      mine = userStroke(0).numInPage as number;
    });
    expect(sdk.lassoDeletions).toHaveLength(0);
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(noteNumbers()).toContain(mine);
    expect(screen.hasPart(sentence)).toBe(true);
  });

  it('with an old guide that has no tag (drawn by 1.2.0 or earlier): no lasso at all, the old way, the sentence', async () => {
    const {old, from, screen} = await drawTwice(() => {
      const first = sdk.note.elements.find(e => e.layerNum === GUIDES_ID && String(e.userData).endsWith('|guide')) as {userData?: string};
      delete first.userData;
    });
    const list = names(from);
    expect(list).not.toContain('lassoElements');
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(list).toContain('reloadFile');
    expect(screen.hasPart(sentence)).toBe(true);
  });

  it('when the lasso is refused: the old way and the sentence, and the selection is closed', async () => {
    const {old, from, screen} = await drawTwice(() => sdk.fail('PluginCommAPI', 'lassoElements', 1, 'refused'));
    expect(names(from)).not.toContain('deleteLassoElements');
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(screen.hasPart(sentence)).toBe(true);
  });

  it('when getLassoElements fails: nothing is deleted with the lasso, the selection is closed, the old way', async () => {
    const {old, from, screen} = await drawTwice(() => sdk.fail('PluginCommAPI', 'getLassoElements', 1, 'cannot read'));
    const list = names(from);
    expect(sdk.lassoDeletions).toHaveLength(0);
    expect(list).toContain('setLassoBoxState');
    expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    expect(screen.hasPart(sentence)).toBe(true);
  });

  it('when the sticker file cannot be written: the old guides are not taken with the lasso, since the new ones could not follow', async () => {
    const {from} = await drawTwice(() => sdk.fail('PluginCommAPI', 'convertElement2Sticker', 1, 'no file'));
    expect(names(from)).not.toContain('lassoElements');
  });

  it('opens the user\'s layer again after a lasso removal', async () => {
    await drawTwice();
    expect(sdk.note.layers.find(l => l.isCurrentLayer)?.layerId).toBe(0);
  });

  describe('the fan screen', () => {
    async function fanTwice(between: () => void = () => {}): Promise<{old: number[]; from: number; screen: Screen}> {
      noteWith(xOnly);
      await drawFrom(xOnly);
      const old = noteGuides(GUIDES_ID).map(g => g.numInPage as number);
      between();
      unmountAll();
      sdk.setLasso([]);
      const screen = await mountScreen();
      await screen.pressFan();
      const from = sdk.calls.length;
      await screen.press('Draw fan');
      await screen.wait(CLOSE_WAIT_MS);
      return {old, from, screen};
    }

    it('with only tagged guides on its layer: lasso, read, delete with the lasso, then the sticker; no clearLayerElements', async () => {
      const {old, from} = await fanTwice();
      const list = names(from);
      expect(before(list, 'lassoElements', 'deleteLassoElements')).toBe(true);
      expect(before(list, 'deleteLassoElements', 'insertSticker')).toBe(true);
      expect(list).not.toContain('clearLayerElements');
      expect(list).not.toContain('reloadFile');
      expect(sortedNumbers(lastDeleted() as number[])).toEqual(sortedNumbers(old));
    });

    it('with a stroke of the user\'s on the layer: the layer is cleared the old way, with the sentence', async () => {
      const {from, screen} = await fanTwice(() => {
        userStroke(GUIDES_ID);
      });
      const list = names(from);
      expect(sdk.lassoDeletions).toHaveLength(0);
      expect(list).toContain('clearLayerElements');
      expect(list).toContain('reloadFile');
      expect(screen.hasPart(sentence)).toBe(true);
    });

    it('with an untagged guide on the layer: no lasso, the layer is cleared the old way, with the sentence', async () => {
      const {from, screen} = await fanTwice(() => {
        const first = sdk.note.elements.find(e => e.layerNum === GUIDES_ID && String(e.userData).endsWith('|guide')) as {userData?: string};
        delete first.userData;
      });
      const list = names(from);
      expect(list).not.toContain('lassoElements');
      expect(list).toContain('clearLayerElements');
      expect(screen.hasPart(sentence)).toBe(true);
    });
  });
});
