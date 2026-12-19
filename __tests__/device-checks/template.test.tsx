/**
 * The tablet checks that read the page template, run on the computer (FEAT-0011, TASK-0088). The Supernote SDK is replaced by an
 * in-memory note (test-support/sdk.ts); its `generateNoteTemplatePng` hands the plugin a picture of the 4-panel comic template
 * built in code (test-support/template.ts), and `fetch` of the picture's path returns it. No picture from the tablet is kept.
 * Each test is named by its check step and its step in docs/tests/acceptance/RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0.md;
 * what it checks is that step's row in docs/features/automated-device-checks/plan/PLAN.md. Whether the tablet's real template
 * picture matches the built one is the manual part of step 36.
 */
import {PROGRESS_BLOCKS} from '../../src/plan';
import {BACKGROUND, MAIN, installFileFetch, sdk, type Pt} from '../../test-support/sdk';
import {isInside, lastInserted, noteGuides, spansPage, type Guide} from '../../test-support/draw';
import {frame, xMark} from '../../test-support/shapes';
import {forgetModules, mountScreen, unmountAll, type Screen} from '../../test-support/screen';
import {COMIC_BOXES, COMIC_PAGE, COMIC_PANELS, COMIC_LINE, comicTemplatePng} from '../../test-support/template';
import {inkMapFromPng, polylineLength} from '../../src/pixels';
import {inflate} from 'pako';

const READING = 'Reading the template';
/** The X sits in the second box; its panel is the inside of that box. */
const X_AT = {x: 960, y: 980};
const PANEL = COMIC_PANELS[1];
const TEMPLATE = {name: 'style_comic4', md5: 'comic-4-panel'};

let restoreFetch: () => void;
let picture: Uint8Array;
beforeAll(() => {
  picture = comicTemplatePng();
  restoreFetch = installFileFetch();
});
afterAll(() => restoreFetch());
beforeEach(() => {
  sdk.reset();
  sdk.setTemplatePicture(picture);
  forgetModules();
});
afterEach(unmountAll);

function noteWithX(): unknown[] {
  const marks = xMark(X_AT.x, X_AT.y);
  sdk.setNote({layers: [MAIN, BACKGROUND], template: TEMPLATE});
  for (const m of marks as unknown as {points: Pt[]; penColor: number; penWidth: number}[]) {
    sdk.addElement({layerNum: 0, type: 700, thickness: m.penWidth, geometry: {type: 'straightLine', points: m.points, penColor: m.penColor, penWidth: m.penWidth, penType: 10}});
  }
  return marks;
}

async function open(marks: unknown[], memory: 'fresh' | 'carry' = 'fresh'): Promise<Screen> {
  unmountAll();
  sdk.setLasso(marks);
  const screen = await mountScreen({memory});
  await screen.pressLasso();
  return screen;
}

const generateCalls = () => sdk.callsTo('generateNoteTemplatePng').length;
const readingShown = (screens: string[][]) => screens.some(t => t.includes(READING));
const piece = (g: Guide) => polylineLength(g.points);

describe('the template picture the tests build', () => {
  it('reads back through the plugin\'s own PNG reader as four boxes: ink on the box lines, none inside or between', () => {
    const map = inkMapFromPng(picture, data => inflate(data));
    expect([map.width, map.height]).toEqual([COMIC_PAGE.width, COMIC_PAGE.height]);
    const inkAt = (x: number, y: number) => map.cells[Math.floor(y / map.cell) * map.cols + Math.floor(x / map.cell)] === 1;
    for (const {top, bottom} of COMIC_BOXES) {
      expect([inkAt(1000, top + 2), inkAt(1000, bottom - 2), inkAt(160, (top + bottom) / 2), inkAt(1830, (top + bottom) / 2)]).toEqual([true, true, true, true]);
      expect(inkAt(1000, (top + bottom) / 2)).toBe(false);
    }
    expect(inkAt(1000, 673)).toBe(false); // the gap between box 1 and box 2
    expect(inkAt(100, 300)).toBe(false); // left of the boxes
  });
});

describe('template boxes', () => {
  it('TST-0004.13, TST-0005.9 (step 36, computer part): "Reading the template" shows with its bar, and every inserted point lies in the box holding the X', async () => {
    const marks = noteWithX();
    const screen = await open(marks);
    expect(screen.rows()).toContain('Panel edges');

    const seen = await screen.pressWatching('Draw');
    expect(readingShown(seen)).toBe(true);
    const bars = seen.filter(t => t.includes(READING)).map(t => t.find(x => /^[■□]+$/.test(x)));
    // How many frames with the bar the loop samples depends on the machine's speed: a fast one can read the whole picture between two samples, so one frame is enough.
    expect(bars.length).toBeGreaterThanOrEqual(1);
    for (const bar of bars) {
      expect(bar).toHaveLength(PROGRESS_BLOCKS);
    }
    // The bar fills as the picture is unpacked and read: it starts nearly empty and ends fuller.
    const filled = (bar: string | undefined) => (bar ?? '').split('■').length - 1;
    // How empty the first sampled bar is, and whether a second one is sampled at all, depends on how fast the machine is (a slow CI runner sampled one bar),
    // so the test asks only that the bar never goes back and, when it was sampled more than once, that it ends no emptier than it began.
    const counts = bars.map(filled);
    for (let i = 1; i < counts.length; i++) {
      expect(counts[i]).toBeGreaterThanOrEqual(counts[i - 1]);
    }
    if (counts.length > 1) {
      expect(counts[counts.length - 1]).toBeGreaterThanOrEqual(counts[0]);
    }

    expect(generateCalls()).toBe(1);
    const path = sdk.callsTo('generateNoteTemplatePng')[0].args[2] as string;
    expect(path).toContain('/data/plugin/template-comic-4-panel.png');
    expect(sdk.fileAt(path)).toBeUndefined(); // read, then deleted
    // The template picture, then the guides' sticker file (TASK-0107).
    expect(sdk.callsTo('deleteFile').map(c => c.args[0])).toEqual([path, '/data/plugin/guides.sticker']);

    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(5);
    for (const g of inserted) {
      expect(isInside(g, PANEL, 2)).toBe(true);
      expect(piece(g)).toBeGreaterThanOrEqual(8);
    }
    // The guides do reach the box lines: the cut is where the box is, not somewhere short of it.
    const xs = inserted.flatMap(g => g.points.map(p => p.x));
    const ys = inserted.flatMap(g => g.points.map(p => p.y));
    expect(Math.min(...xs)).toBeLessThanOrEqual(PANEL.left + 8);
    expect(Math.max(...xs)).toBeGreaterThanOrEqual(PANEL.right - 8);
    expect(Math.min(...ys)).toBeLessThanOrEqual(PANEL.top + 8);
    expect(Math.max(...ys)).toBeGreaterThanOrEqual(PANEL.bottom - 8);
  });

  it('TST-0005.10 (step 44): a second draw on a page with the same template md5 asks for no picture and shows no "Reading the template", and the guides stay in the box', async () => {
    const marks = noteWithX();
    const first = await open(marks);
    await first.press('Draw');
    await first.waitForDrawEnd();
    expect(generateCalls()).toBe(1);
    const firstGuides = noteGuides().length;
    expect(firstGuides).toBeGreaterThan(5);

    const second = await open(marks, 'carry');
    const seen = await second.pressWatching('Draw');
    await second.waitForDrawEnd();
    expect(generateCalls()).toBe(1);
    expect(sdk.callsTo('getNotePageTemplate').length).toBe(2);
    expect(readingShown(seen)).toBe(false);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(5);
    for (const g of inserted) {
      expect(isInside(g, PANEL, 2)).toBe(true);
    }
  });

  it('TST-0005.10 (step 44, other side): after the plugin restarts, the same template is asked for again', async () => {
    const marks = noteWithX();
    const first = await open(marks);
    await first.press('Draw');
    await first.waitForDrawEnd();
    expect(generateCalls()).toBe(1);

    const again = await open(marks, 'fresh');
    const seen = await again.pressWatching('Draw');
    await again.waitForDrawEnd();
    expect(generateCalls()).toBe(2);
    expect(readingShown(seen)).toBe(true);
  });

  it('TST-0005.12 (step 46): with nothing ticked in "Panel edges", no template is read and the guides cross the box lines and span the page', async () => {
    const marks = noteWithX();
    const screen = await open(marks);
    await screen.press('Panel edges');
    await screen.press('Main Layer');
    await screen.press('Background Layer');
    await screen.press('Back');
    expect(screen.rowValue('Panel edges')).toBe('None');

    const seen = await screen.pressWatching('Draw');
    await screen.waitForDrawEnd();
    expect(readingShown(seen)).toBe(false);
    expect(generateCalls()).toBe(0);
    expect(sdk.callsTo('getNotePageTemplate')).toHaveLength(0);

    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(5);
    expect(inserted.some(g => !isInside(g, PANEL, 2))).toBe(true);
    // Lines that go from above the top line of the box to below its bottom line cross both box lines.
    const top = COMIC_BOXES[1].top;
    const crossing = inserted.filter(g => g.points.some(p => p.y < top - COMIC_LINE) && g.points.some(p => p.y > COMIC_BOXES[1].bottom + COMIC_LINE));
    expect(crossing.length).toBeGreaterThan(2);
    expect(inserted.filter(g => spansPage(g, COMIC_PAGE)).length).toBeGreaterThan(2);
  });

  it('TASK-0075: with "Background Layer" unticked and a box of straight lines on Main Layer, "Reading the template" never shows and the guides fill the box', async () => {
    const marks = noteWithX();
    const box = PANEL;
    for (const m of frame(box.left, box.top, box.right, box.bottom) as unknown as {points: Pt[]; penColor: number; penWidth: number}[]) {
      sdk.addElement({layerNum: 0, type: 700, thickness: m.penWidth, geometry: {type: 'straightLine', points: m.points, penColor: m.penColor, penWidth: m.penWidth, penType: 10}});
    }
    const screen = await open(marks);
    await screen.press('Panel edges');
    await screen.press('Background Layer');
    await screen.press('Back');
    expect(screen.rowValue('Panel edges')).toBe('Main Layer');

    const seen = await screen.pressWatching('Draw');
    await screen.waitForDrawEnd();
    expect(readingShown(seen)).toBe(false);
    expect(generateCalls()).toBe(0);
    const inserted = lastInserted();
    expect(inserted.length).toBeGreaterThan(5);
    expect(inserted.every(g => isInside(g, box, 12))).toBe(true);
  });
});
