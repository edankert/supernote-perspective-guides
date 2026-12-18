/**
 * The tablet checks whose result is on the plugin's screen alone, run on the computer with the Supernote SDK replaced by an
 * in-memory stand-in (FEAT-0011, TASK-0082). Each test is named by its check step and its step in
 * docs/tests/acceptance/RUN-SHEET-2026-12-17-Device-Checks-On-1.2.0.md; what it checks is that step's row in
 * docs/features/automated-device-checks/plan/PLAN.md, "Which steps go where".
 *
 * The tests render App.tsx as it is. Nothing here checks how the screen looks on the tablet (step 67).
 */
import {CURVED_NEEDS_MESSAGE, PAGE_FULL_MESSAGE, RECOGNITION_NOTE_MESSAGE, ROW_DESCRIPTIONS} from '../../src/plan';
import {lineElement, MAIN, BACKGROUND, sdk} from '../../test-support/sdk';
import {boxFace, frame, parallelLines, xMark} from '../../test-support/shapes';
import {forgetModules, mountScreen, unmountAll, type Screen} from '../../test-support/screen';

const guides = {name: 'Guides', layerId: 1, isVisible: true};
const sketch = {name: 'Sketch', layerId: 2, isVisible: true};
/** A full page: five layers, no "Guides", and "Sketch" is the layer being drawn on. */
const fullPage = [
  {name: 'Sketch', layerId: 3, isVisible: true, isCurrentLayer: true},
  {name: 'Ink', layerId: 2, isVisible: true},
  {name: 'Pencil', layerId: 1, isVisible: true},
  MAIN,
  BACKGROUND,
];

/** A note whose layers are `layers` (top first), with the lasso set to `shapes`. */
function setUp(shapes: unknown[], layers = [MAIN, BACKGROUND]): void {
  sdk.setNote({layers});
  sdk.setLasso(shapes);
}

/** Mounts the screen and presses the lasso button, as a tap on "Draw guides" does. */
async function openGuides(memory: 'fresh' | 'carry' = 'fresh'): Promise<Screen> {
  const screen = await mountScreen({memory});
  await screen.pressLasso();
  return screen;
}

beforeEach(() => {
  sdk.reset();
  forgetModules();
});
afterEach(unmountAll);

describe('part 1: straight guides', () => {
  it('TST-0003.1, TST-0005.1 (step 1): one X gives the title, the sentence, the rows in order and a Draw button', async () => {
    setUp(xMark(960, 1000));
    const screen = await openGuides();

    expect(screen.texts()[0]).toBe('Perspective guides');
    expect(screen.has('Found 1 vanishing point.')).toBe(true);
    expect(screen.rows()).toEqual(['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon', 'Lines', 'Vertical lines', 'Floor grid', 'Panel edges', 'Layer']);
    // Each row has its one line of text under the name.
    for (const key of ['oldGuides', 'count', 'colour', 'horizon', 'lines', 'verticals', 'grid', 'stopAt', 'layer'] as const) {
      expect(screen.has(ROW_DESCRIPTIONS[key])).toBe(true);
    }
    expect(screen.lineCount()).toBe(24);
    expect(screen.isColourChosen('Dark grey')).toBe(true);
    expect(screen.isColourChosen('Black')).toBe(false);
    expect(screen.isColourChosen('Light grey')).toBe(false);
    expect(screen.isChosen('Straight', 'Lines')).toBe(true);
    expect(screen.isChosen('Curved', 'Lines')).toBe(false);
    expect(screen.hasButton('Draw')).toBe(true);
    expect(screen.hasButton('Close')).toBe(true);
    expect(screen.hasButton('Back')).toBe(false);
    expect(screen.isDisabled('Draw')).toBe(false);
  });

  it('TST-0005.2 (step 2): "▼ More below" shows until the list is scrolled to its end', async () => {
    setUp(xMark(960, 1000));
    const screen = await openGuides();

    await screen.layoutList(800, 1600, 0);
    expect(screen.has('▼ More below')).toBe(true);
    await screen.scrollList(400);
    expect(screen.has('▼ More below')).toBe(true);
    await screen.scrollList(800);
    expect(screen.has('▼ More below')).toBe(false);
    // A list that fits in its window never shows it.
    await screen.layoutList(800, 700, 0);
    expect(screen.has('▼ More below')).toBe(false);
  });

  it('TST-0005.3 (step 3): "+" raises the count by 4 and stops at 96 with "+" greyed out', async () => {
    setUp(xMark(960, 1000));
    const screen = await openGuides();

    const seen = [screen.lineCount()];
    while (!screen.isDisabled('More lines')) {
      await screen.press('More lines');
      seen.push(screen.lineCount());
    }
    expect(seen).toEqual([24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 68, 72, 76, 80, 84, 88, 92, 96]);
    expect(screen.isDisabled('Fewer lines')).toBe(false);
    await expect(screen.press('More lines')).rejects.toThrow('greyed out');
    expect(screen.lineCount()).toBe(96);
  });

  it('TST-0005.4 (step 4): "−" lowers the count by 4 and stops at 4 with "−" greyed out', async () => {
    setUp(xMark(960, 1000));
    const screen = await openGuides();

    const seen = [screen.lineCount()];
    while (!screen.isDisabled('Fewer lines')) {
      await screen.press('Fewer lines');
      seen.push(screen.lineCount());
    }
    expect(seen).toEqual([24, 20, 16, 12, 8, 4]);
    expect(screen.isDisabled('More lines')).toBe(false);
    await expect(screen.press('Fewer lines')).rejects.toThrow('greyed out');
    expect(screen.lineCount()).toBe(4);
  });

  it('TST-0005.5 (step 5): after closing, the lasso button opens the screen on 24 lines and dark grey, on the same screen and on a fresh mount', async () => {
    setUp(xMark(960, 1000));
    const same = await openGuides();
    await same.press('Close');
    expect(sdk.callsTo('closePluginView')).toHaveLength(1);
    await same.pressLasso();
    expect(same.lineCount()).toBe(24);
    expect(same.isColourChosen('Dark grey')).toBe(true);

    // The tablet builds the screen anew on each press: change the count and colour, close, mount again with the module memory kept.
    for (let i = 0; i < 5; i++) {
      await same.press('Fewer lines');
    }
    await same.press('Light grey');
    expect(same.lineCount()).toBe(4);
    expect(same.isColourChosen('Light grey')).toBe(true);
    await same.press('Close');
    unmountAll();

    const rebuilt = await openGuides('carry');
    expect(rebuilt.lineCount()).toBe(24);
    expect(rebuilt.isColourChosen('Dark grey')).toBe(true);
    expect(rebuilt.isColourChosen('Light grey')).toBe(false);
  });

  it('TST-0003.14 (step 18): two parallel lines give the sentence about parallel lines and a greyed-out Draw', async () => {
    setUp(parallelLines());
    const screen = await openGuides();

    expect(screen.sentence('run parallel, or nearly so')).toContain('Two of the lines you selected run parallel');
    expect(screen.rows()).toEqual([]);
    expect(screen.isDisabled('Draw')).toBe(true);
  });

  it('TST-0003.16 (step 20): a box face says how many points it gives and whether they are on the page, with no question', async () => {
    setUp(boxFace());
    const screen = await openGuides();

    const found = screen.sentence('A box:');
    expect(found).toMatch(/^A box: 2 vanishing points, (both |one )?(on|off) the page\.$/);
    expect(screen.texts().filter(t => t.includes('?'))).toEqual([]);
    expect(screen.isDisabled('Draw')).toBe(false);
  });
});

describe('part 2: curved guides', () => {
  const panelWithX = [...frame(480, 800, 1440, 1700), ...xMark(960, 1250)];

  it('TST-0004.1 (step 24): choosing Curved shows "Spokes" and "Floor grid", and neither "Vertical lines" nor "Type"', async () => {
    setUp(panelWithX);
    const screen = await openGuides();
    expect(screen.rows()).toContain('Vertical lines');

    await screen.press('Curved');
    expect(screen.isChosen('Curved', 'Lines')).toBe(true);
    const rows = screen.rows();
    expect(rows).toContain('Spokes');
    expect(rows).toContain('Floor grid');
    expect(rows).not.toContain('Vertical lines');
    expect(rows).not.toContain('Type');
    expect(rows).not.toContain('Bend');
  });

  it('TST-0004.3 (step 26): choosing Bent adds a "Bend" row under "Spokes", on "To vertical"', async () => {
    setUp(panelWithX);
    const screen = await openGuides();
    await screen.press('Curved');
    expect(screen.rows()).not.toContain('Bend');

    await screen.press('Bent', 'Spokes');
    const rows = screen.rows();
    expect(rows.indexOf('Bend')).toBe(rows.indexOf('Spokes') + 1);
    expect(screen.isChosen('To vertical', 'Bend')).toBe(true);
    expect(screen.isChosen('To horizon', 'Bend')).toBe(false);
  });

  it('TST-0004.5 (step 28): opened again, the screen still has Curved, Bent and To vertical chosen', async () => {
    setUp(panelWithX);
    const first = await openGuides();
    await first.press('Curved');
    await first.press('Bent', 'Spokes');
    await first.press('Close');
    unmountAll();

    const again = await openGuides('carry');
    expect(again.isChosen('Curved', 'Lines')).toBe(true);
    expect(again.isChosen('Bent', 'Spokes')).toBe(true);
    expect(again.isChosen('To vertical', 'Bend')).toBe(true);
    unmountAll();

    // The choices live in the plugin's memory, not in the note: a plugin that was restarted starts on Straight.
    const restarted = await openGuides('fresh');
    expect(restarted.isChosen('Straight', 'Lines')).toBe(true);
    expect(restarted.rows()).not.toContain('Spokes');
  });

  it('TST-0004.6 (step 29): two level Xs in a frame give a "Type" row with 2-point and 4-point, and no "Spokes"', async () => {
    setUp([...frame(300, 800, 1620, 1700), ...xMark(500, 1250), ...xMark(1420, 1250)]);
    const screen = await openGuides();
    await screen.press('Curved');

    const rows = screen.rows();
    expect(rows).toContain('Type');
    expect(rows).not.toContain('Spokes');
    expect(screen.hasButton('2-point', 'Type')).toBe(true);
    expect(screen.hasButton('4-point', 'Type')).toBe(true);
    expect(screen.isChosen('2-point', 'Type')).toBe(true);
    expect(screen.isChosen('4-point', 'Type')).toBe(false);
  });

  it('TST-0004.10 (step 33): four Xs with Curved give the "Curved guides need one point…" sentence and a greyed-out Draw', async () => {
    setUp([...frame(200, 300, 1720, 2200), ...xMark(500, 800), ...xMark(1400, 800), ...xMark(500, 1700), ...xMark(1400, 1700)]);
    const screen = await openGuides();
    expect(screen.isDisabled('Draw')).toBe(false);

    await screen.press('Curved');
    expect(screen.has(CURVED_NEEDS_MESSAGE)).toBe(true);
    expect(screen.sentence('Curved guides need one point')).toBe(CURVED_NEEDS_MESSAGE);
    expect(screen.isDisabled('Draw')).toBe(true);
  });

  it('TST-0004.11 (step 34): choosing Straight again removes the sentence and enables Draw', async () => {
    setUp([...frame(200, 300, 1720, 2200), ...xMark(500, 800), ...xMark(1400, 800), ...xMark(500, 1700), ...xMark(1400, 1700)]);
    const screen = await openGuides();
    await screen.press('Curved');
    expect(screen.isDisabled('Draw')).toBe(true);

    await screen.press('Straight', 'Lines');
    expect(screen.hasPart('Curved guides need one point')).toBe(false);
    expect(screen.isDisabled('Draw')).toBe(false);
  });
});

describe('part 3: the guides screen, the fan screen and the recognition note', () => {
  const edgesNote = [sketch, guides, MAIN, BACKGROUND];

  it('TST-0005.11 (step 45): the "Panel edges" page lists the layers without "Guides", then "Background Layer", with ticks on "Main Layer" and "Background Layer"', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();

    await screen.press('Panel edges');
    expect(screen.texts()[0]).toBe('Panel edges');
    expect(screen.hasButton('Back')).toBe(true);
    expect(screen.hasButton('Close')).toBe(false);
    expect(screen.rows(['Sketch', 'Guides', 'Main Layer', 'Background Layer'])).toEqual(['Sketch', 'Main Layer', 'Background Layer']);
    expect(screen.isTicked('Main Layer')).toBe(true);
    expect(screen.isTicked('Background Layer')).toBe(true);
    expect(screen.isTicked('Sketch')).toBe(false);
    // A tap ticks or unticks the row and the page stays open.
    await screen.press('Sketch');
    expect(screen.isTicked('Sketch')).toBe(true);
    expect(screen.texts()[0]).toBe('Panel edges');
  });

  it('TST-0005.11 (step 45, the row): a 40-character summary shows in the "Panel edges" row as one piece of text kept to one line', async () => {
    // The shared cut-off is 40 characters (SUMMARY_MAX). "Background Layer, " is 18 of them, so a 22-character layer name fills it.
    const long = 'L'.repeat(22);
    setUp(xMark(960, 1000), [{name: long, layerId: 5, isVisible: true}, MAIN, BACKGROUND]);
    const screen = await openGuides();
    await screen.press('Panel edges');
    await screen.press('Main Layer');
    await screen.press(long);
    await screen.press('Back');
    expect(screen.rowValue('Panel edges')).toBe('Background Layer, ' + long);
    expect(screen.rowValue('Panel edges')).toHaveLength(40);
    // 40 characters are wider than the 260-unit control column, so the row cuts the text itself (numberOfLines 1).
    expect(screen.rowValueIsOneLine('Panel edges')).toBe(true);
  });

  it('TST-0005.13 (step 47): after unticking every row, opening the screen again shows "None" on the "Panel edges" row', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const first = await openGuides();
    await first.press('Panel edges');
    await first.press('Main Layer');
    await first.press('Background Layer');
    await first.press('Back');
    expect(first.rowValue('Panel edges')).toBe('None');
    await first.press('Close');
    unmountAll();

    const again = await openGuides('carry');
    expect(again.rowValue('Panel edges')).toBe('None');
    unmountAll();
    // A restarted plugin goes back to the starting ticks: the template and the Main Layer.
    const restarted = await openGuides('fresh');
    expect(restarted.rowValue('Panel edges')).toBe('Background Layer, Main Layer');
  });

  it('TST-0005.14 (step 48): ticking "Main Layer" and "Background Layer" again shows both on the row', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();
    await screen.press('Panel edges');
    await screen.press('Main Layer');
    await screen.press('Background Layer');
    await screen.press('Back');
    expect(screen.rowValue('Panel edges')).toBe('None');

    await screen.press('Panel edges');
    await screen.press('Main Layer');
    await screen.press('Back');
    expect(screen.texts()[0]).toBe('Perspective guides');
    expect(screen.rowValue('Panel edges')).toBe('Main Layer');
  });

  it('TASK-0079: the guides screen shows "Line width" after "Line colour"; its page lists fourteen sizes with a tick on 0.05, and picking 1.0 goes back', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();
    const rows = screen.rows();
    expect(rows.indexOf('Line width')).toBe(rows.indexOf('Line colour') + 1);
    expect(screen.rowValue('Line width')).toBe('0.05');
    expect(screen.has(ROW_DESCRIPTIONS.width)).toBe(true);

    await screen.press('Line width');
    expect(screen.texts()[0]).toBe('Line width');
    expect(screen.hasButton('Back')).toBe(true);
    expect(screen.hasButton('Close')).toBe(false);
    const sizes = ['0.05', '0.075', '0.1', '0.2', '0.3', '0.4', '0.5', '0.6', '0.7', '0.8', '0.9', '1.0', '1.5', '2.0'];
    expect(screen.rows(sizes)).toEqual(sizes);
    expect(screen.isTicked('0.05')).toBe(true);
    expect(screen.isTicked('1.0')).toBe(false);

    await screen.press('1.0');
    expect(screen.texts()[0]).toBe('Perspective guides');
    expect(screen.rowValue('Line width')).toBe('1.0');
  });

  it('TASK-0079: the fan screen shows "Line width" after "Line colour" and its page works the same', async () => {
    sdk.setNote({layers: [MAIN, BACKGROUND]});
    const screen = await mountScreen();
    await screen.pressFan();
    expect(screen.rows()).toEqual(['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon']);
    expect(screen.rowValue('Line width')).toBe('0.05');
    await screen.press('Line width');
    expect(screen.texts()[0]).toBe('Line width');
    expect(screen.isTicked('0.05')).toBe(true);
    await screen.press('2.0');
    expect(screen.texts()[0]).toBe('One-point perspective');
    expect(screen.rowValue('Line width')).toBe('2.0');
  });

  it('TST-0005.18 (step 52): the "Layer" page lists Sketch, Guides and Main Layer, no background, the tick on Guides and "+ New layer" last', async () => {
    setUp(xMark(960, 1000), edgesNote);
    sdk.note.elements.push(lineElement(2, [{x: 0, y: 0}, {x: 5, y: 5}]));
    const screen = await openGuides();
    expect(screen.rowValue('Layer')).toBe('Guides');

    await screen.press('Layer');
    expect(screen.texts()[0]).toBe('Layer');
    expect(screen.hasButton('Back')).toBe(true);
    expect(screen.hasButton('Close')).toBe(false);
    expect(screen.rows(['Sketch', 'Guides', 'Main Layer', 'Background Layer', '+ New layer'])).toEqual(['Sketch', 'Guides', 'Main Layer', '+ New layer']);
    expect(screen.isTicked('Guides')).toBe(true);
    expect(screen.isTicked('Sketch')).toBe(false);
    expect(screen.isTicked('Main Layer')).toBe(false);
    expect(screen.isTicked('+ New layer')).toBe(false);
  });

  it('TST-0005.18 (step 28): on a full page the Layer page greys out "+ New layer", says why, and tapping it changes nothing', async () => {
    setUp(xMark(960, 1000), fullPage);
    const screen = await openGuides();
    // No "Guides" layer on a full page: the row starts on the current layer.
    expect(screen.rowValue('Layer')).toBe('Sketch');

    await screen.press('Layer');
    expect(screen.isDisabled('+ New layer')).toBe(true);
    expect(screen.has(PAGE_FULL_MESSAGE)).toBe(true);
    await expect(screen.press('+ New layer')).rejects.toThrow('greyed out');
    expect(screen.isTicked('Sketch')).toBe(true);
    expect(screen.isTicked('+ New layer')).toBe(false);
    expect(screen.hasButton('Back')).toBe(true);
  });

  it('TST-0005.18 (step 28): on a page with room "+ New layer" can be pressed and there is no sentence', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();
    await screen.press('Layer');
    expect(screen.isDisabled('+ New layer')).toBe(false);
    expect(screen.has(PAGE_FULL_MESSAGE)).toBe(false);
  });

  it('TST-0005.29 (step 28a): on a full page with no "Guides" layer the fan screen shows a Layer row on the current layer, and the Layer page has only the back button', async () => {
    sdk.setNote({layers: fullPage});
    const screen = await mountScreen();
    await screen.pressFan();

    expect(screen.rows()).toEqual(['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon', 'Layer']);
    expect(screen.rowValue('Layer')).toBe('Sketch');
    await screen.press('Layer');
    expect(screen.texts()[0]).toBe('Layer');
    expect(screen.hasButton('Back')).toBe(true);
    expect(screen.hasButton('Close')).toBe(false);
    expect(screen.rows(['Sketch', 'Ink', 'Pencil', 'Main Layer', 'Background Layer', '+ New layer'])).toEqual(['Sketch', 'Ink', 'Pencil', 'Main Layer', '+ New layer']);
    expect(screen.isDisabled('+ New layer')).toBe(true);
    expect(screen.has(PAGE_FULL_MESSAGE)).toBe(true);

    await screen.press('Pencil');
    expect(screen.texts()[0]).toBe('One-point perspective');
    expect(screen.rowValue('Layer')).toBe('Pencil');
    expect(screen.hasButton('Close')).toBe(true);
  });

  it('TST-0005.29 (step 28a): the fan screen has no Layer row on a page with room, or on a full page that has a Guides layer', async () => {
    sdk.setNote({layers: edgesNote});
    const room = await mountScreen();
    await room.pressFan();
    expect(room.rows()).toEqual(['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon']);
    unmountAll();

    sdk.setNote({layers: [{name: 'Guides', layerId: 3, isVisible: true}, ...fullPage.slice(1)]});
    const withGuides = await mountScreen();
    await withGuides.pressFan();
    expect(withGuides.rows()).toEqual(['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon']);
  });

  it('TST-0005.22 (step 56): "+ New layer" shows a name field with "Guides 2" and the tick on "+ New layer"', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();
    await screen.press('Layer');
    await screen.press('+ New layer');

    expect(screen.nameField()).toBe('Guides 2');
    expect(screen.isTicked('+ New layer')).toBe(true);
    expect(screen.isTicked('Guides')).toBe(false);
  });

  it('TST-0005.24 (step 58): with the name cleared, the "Layer" row says "New layer" and Draw is greyed out', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();
    await screen.press('Layer');
    await screen.press('+ New layer');
    expect(screen.nameField()).toBe('Guides 2');

    await screen.typeName('');
    await screen.press('Back');
    expect(screen.texts()[0]).toBe('Perspective guides');
    expect(screen.rowValue('Layer')).toBe('New layer');
    expect(screen.isDisabled('Draw')).toBe(true);

    // With a name typed the same row shows it, and Draw works.
    await screen.press('Layer');
    await screen.typeName('Perspective 1');
    await screen.press('Back');
    expect(screen.rowValue('Layer')).toBe('Perspective 1');
    expect(screen.isDisabled('Draw')).toBe(false);
  });

  it('TST-0005.27 (step 61): opened again, the "Layer" row shows "Guides" again', async () => {
    setUp(xMark(960, 1000), edgesNote);
    const screen = await openGuides();
    await screen.press('Layer');
    await screen.press('Sketch');
    expect(screen.rowValue('Layer')).toBe('Sketch');
    await screen.press('Close');

    await screen.pressLasso();
    expect(screen.rowValue('Layer')).toBe('Guides');

    // The same holds for a screen mounted again with the plugin's memory kept.
    await screen.press('Layer');
    await screen.press('+ New layer');
    await screen.typeName('Elsewhere');
    unmountAll();
    const again = await openGuides('carry');
    expect(again.rowValue('Layer')).toBe('Guides');
  });

  it('TST-0005.29 (step 63): the toolbar button opens "One-point perspective" with the page size, four rows and "Draw fan"', async () => {
    sdk.setNote({layers: [guides, MAIN, BACKGROUND], size: {width: 1920, height: 2560}, page: 0});
    const screen = await mountScreen();
    await screen.pressFan();

    expect(screen.texts()[0]).toBe('One-point perspective');
    expect(screen.has('Page 1: 1920 × 2560 px')).toBe(true);
    expect(screen.rows()).toEqual(['Old guides', 'Number of lines', 'Line colour', 'Line width', 'Horizon']);
    expect(screen.hasButton('Draw fan')).toBe(true);
    expect(screen.hasButton('Close')).toBe(true);
    expect(screen.hasButton('Back')).toBe(false);
    expect(screen.isDisabled('Draw fan')).toBe(false);
    expect(screen.lineCount()).toBe(24);
  });

  it('TST-0005.32 (step 66, TASK-0104): a note whose getLayers fails with code 804 shows the recognition-note sentence, the PDF rows, and an enabled Draw', async () => {
    setUp(xMark(960, 1000));
    sdk.fail('PluginFileAPI', 'getLayers', 804, 'real-time recognition note');
    const screen = await openGuides();

    expect(screen.has(RECOGNITION_NOTE_MESSAGE)).toBe(true);
    expect(screen.rows()).toEqual(['Number of lines', 'Line colour', 'Line width', 'Horizon', 'Lines', 'Vertical lines', 'Floor grid']);
    expect(screen.isDisabled('Draw')).toBe(false);
  });

  it('TASK-0104: the guides screen and the fan screen of a recognition note keep the undo sentence back until a draw went the old way', async () => {
    setUp(xMark(960, 1000));
    sdk.fail('PluginFileAPI', 'getLayers', 804, 'real-time recognition note');
    const guidesScreen = await openGuides();
    expect(guidesScreen.has(RECOGNITION_NOTE_MESSAGE)).toBe(true);
    expect(guidesScreen.hasPart('clears undo')).toBe(false);
    unmountAll();

    const fanScreen = await mountScreen();
    await fanScreen.pressFan();
    expect(fanScreen.hasPart('clears undo')).toBe(false);
    expect(fanScreen.has(RECOGNITION_NOTE_MESSAGE)).toBe(true);
    expect(fanScreen.rows()).toEqual(['Number of lines', 'Line colour', 'Line width', 'Horizon']);
    expect(fanScreen.isDisabled('Draw fan')).toBe(false);
  });

  it('TASK-0104: a standard note and a PDF do not show the undo warning, on either screen', async () => {
    setUp(xMark(960, 1000));
    const standard = await openGuides();
    expect(standard.hasPart('clears undo')).toBe(false);
    unmountAll();
    const standardFan = await mountScreen();
    await standardFan.pressFan();
    expect(standardFan.hasPart('clears undo')).toBe(false);
    unmountAll();

    sdk.setNote({filePath: '/sdcard/DOCUMENT/Sketches.pdf', layers: []});
    sdk.setLasso(xMark(960, 1000));
    const pdf = await openGuides();
    expect(pdf.hasPart('clears undo')).toBe(false);
    unmountAll();
    const pdfFan = await mountScreen();
    await pdfFan.pressFan();
    expect(pdfFan.hasPart('clears undo')).toBe(false);
  });
});
