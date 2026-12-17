/**
 * Tests of the test harness itself (TASK-0082): the note the SDK stand-in keeps, its call log and failures, the lasso shape
 * helpers, and the screen helper's choice between fresh and carried module memory.
 */
import {readMarks} from '../../src/marks';
import {BUTTON_GUIDES} from '../../src/buttons';
import {BACKGROUND, MAIN, lineElement, sdk} from '../../test-support/sdk';
import {boxCorner, boxFace, convergingLines, frame, guideLine, handwrittenWord, parallelLines, plusMark, xMark} from '../../test-support/shapes';
import {forgetModules, mountScreen, unmountAll} from '../../test-support/screen';

const {PluginFileAPI, PluginCommAPI, PluginManager} = sdk;

beforeEach(() => {
  sdk.reset();
  forgetModules();
});
afterEach(unmountAll);

describe('the in-memory note', () => {
  const guides = {name: 'Guides', layerId: 1, isVisible: true};
  const seed = () =>
    sdk.setNote({
      filePath: '/sdcard/NOTE/a.note',
      page: 2,
      size: {width: 1404, height: 1872},
      layers: [guides, MAIN, BACKGROUND],
      elements: [lineElement(1, [{x: 0, y: 0}, {x: 10, y: 10}]), lineElement(0, [{x: 5, y: 5}, {x: 50, y: 5}]), lineElement(1, [{x: 1, y: 1}, {x: 9, y: 2}])],
    });

  it('answers the path, the page and its size', async () => {
    seed();
    expect(await PluginCommAPI.getCurrentFilePath()).toEqual({success: true, result: '/sdcard/NOTE/a.note'});
    expect(await PluginCommAPI.getCurrentPageNum()).toEqual({success: true, result: 2});
    expect(await PluginFileAPI.getPageSize('/sdcard/NOTE/a.note', 2)).toEqual({success: true, result: {width: 1404, height: 1872}});
  });

  it('lists the layers top first with the background last, and the elements by number', async () => {
    seed();
    const layers = (await PluginFileAPI.getLayers('f', 2)) as {result: {name: string}[]};
    expect(layers.result.map(l => l.name)).toEqual(['Guides', 'Main Layer', 'Background Layer']);
    const els = (await PluginFileAPI.getElements(2, 'f')) as {result: {numInPage: number; layerNum: number}[]};
    expect(els.result.map(e => [e.numInPage, e.layerNum])).toEqual([
      [0, 1],
      [1, 0],
      [2, 1],
    ]);
  });

  it('puts a new layer on top and gives new elements the next number', async () => {
    seed();
    await PluginFileAPI.insertLayer('f', 2, {layerId: 3, name: 'Sketch', isCurrentLayer: false, isVisible: true});
    expect(sdk.note.layers.map(l => l.name)).toEqual(['Sketch', 'Guides', 'Main Layer', 'Background Layer']);
    const made = (await PluginCommAPI.createElement(700)) as {result: Record<string, unknown>};
    await PluginFileAPI.insertElements('f', 2, [{...made.result, layerNum: 3, geometry: {type: 'straightLine', points: []}}]);
    expect(sdk.note.elements.map(e => e.numInPage)).toEqual([0, 1, 2, 3]);
    expect(sdk.note.elements[3].layerNum).toBe(3);
  });

  it('leaves the other numbers alone after a delete, and never reuses a deleted number', async () => {
    seed();
    await PluginFileAPI.deleteElements('f', 2, [0]);
    expect(sdk.note.elements.map(e => e.numInPage)).toEqual([1, 2]);
    await PluginFileAPI.insertElements('f', 2, [{layerNum: 1}]);
    expect(sdk.note.elements.map(e => e.numInPage)).toEqual([1, 2, 3]);
    await PluginFileAPI.deleteElements('f', 2, [3]);
    await PluginFileAPI.insertElements('f', 2, [{layerNum: 1}]);
    expect(sdk.note.elements.map(e => e.numInPage)).toEqual([1, 2, 4]);
  });

  it('clears one layer and keeps the rest', async () => {
    seed();
    await PluginFileAPI.clearLayerElements('f', 2, 1);
    expect(sdk.note.elements.map(e => [e.numInPage, e.layerNum])).toEqual([[1, 0]]);
  });

  it('keeps lines inserted into a PDF with no layer number', async () => {
    sdk.setNote({filePath: '/sdcard/DOCUMENT/a.pdf', layers: []});
    await PluginCommAPI.insertPageElements([{type: 700}], 0, null);
    expect(sdk.note.elements).toEqual([{type: 700, numInPage: 0}]);
  });

  it('hands out copies, so changing an answer does not change the note', async () => {
    seed();
    const layers = (await PluginFileAPI.getLayers('f', 2)) as {result: {name: string}[]};
    layers.result[0].name = 'changed';
    expect(sdk.note.layers[0].name).toBe('Guides');
  });
});

describe('the call log and failures', () => {
  it('records each call with its arguments, in order', async () => {
    await PluginFileAPI.getLayers('a.note', 0);
    await PluginFileAPI.deleteElements('a.note', 0, [4, 5]);
    expect(sdk.calls.map(c => c.name)).toEqual(['getLayers', 'deleteElements']);
    expect(sdk.callsTo('deleteElements')[0].args).toEqual(['a.note', 0, [4, 5]]);
  });

  it('makes a call fail with a given code and message', async () => {
    sdk.fail('PluginFileAPI', 'getLayers', 804, 'recognition note');
    expect(await PluginFileAPI.getLayers('a.note', 0)).toEqual({success: false, error: {code: 804, message: 'recognition note'}});
    expect(sdk.callsTo('getLayers')).toHaveLength(1);
  });

  it('fails only the number of calls asked for', async () => {
    sdk.fail('PluginFileAPI', 'insertLayer', 1, 'no room', 1);
    expect(((await PluginFileAPI.insertLayer('f', 0, {layerId: 2, name: 'x'})) as {success: boolean}).success).toBe(false);
    expect(((await PluginFileAPI.insertLayer('f', 0, {layerId: 2, name: 'x'})) as {success: boolean}).success).toBe(true);
  });

  it('can make a call throw', async () => {
    sdk.failByThrowing('PluginCommAPI', 'reloadFile', 'native error');
    await expect(PluginCommAPI.reloadFile()).rejects.toThrow('native error');
  });

  it('keeps one listener per mounted screen and tells it which button was pressed', () => {
    const heard: number[] = [];
    const sub = PluginManager.registerButtonListener({onButtonPress: e => heard.push(e.id)});
    sdk.press(400);
    sub.remove();
    sdk.press(100);
    expect(heard).toEqual([400]);
    expect(sdk.listenerCount).toBe(0);
  });
});

describe('the lasso shape helpers read as the marks they stand for', () => {
  const ok = (shapes: ReturnType<typeof xMark>) => {
    const r = readMarks(shapes);
    if (r.kind !== 'ok') {
      throw new Error('expected ok, got ' + JSON.stringify(r));
    }
    return r;
  };

  it('an X is one point where its bars cross', () => {
    const r = ok(xMark(700, 900));
    expect(r.points).toHaveLength(1);
    expect(r.points[0].x).toBeCloseTo(700, 6);
    expect(r.points[0].y).toBeCloseTo(900, 6);
    expect(r.tilt).toBeUndefined();
  });

  it('a plus is one point with a level horizon', () => {
    const r = ok(plusMark(500, 500));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });

  it('two converging lines meet at the point they run to', () => {
    const r = ok(convergingLines(3000, 500, [{x: 100, y: 200}, {x: 150, y: 700}]));
    expect(r.points[0].x).toBeCloseTo(3000, 3);
    expect(r.points[0].y).toBeCloseTo(500, 3);
  });

  it('two parallel lines make no point', () => {
    expect(readMarks(parallelLines()).kind).toBe('error');
  });

  it('a frame is a panel', () => {
    const r = readMarks([...frame(100, 200, 900, 1000), ...xMark(500, 600)]);
    expect(r.kind === 'ok' && r.panels).toEqual([{left: 100, top: 200, right: 900, bottom: 1000}]);
  });

  it('a box face gives two points, both off the page', () => {
    const r = ok(boxFace());
    expect(r.boxes).toHaveLength(1);
    expect(r.points).toHaveLength(2);
    expect(r.panels).toEqual([]);
  });

  it('a box corner gives three points', () => {
    const r = ok(boxCorner());
    expect(r.boxes).toHaveLength(1);
    expect(r.points).toHaveLength(3);
  });

  it('a handwritten word beside a box face changes nothing', () => {
    expect(ok([...boxFace(), ...handwrittenWord()])).toEqual(ok(boxFace()));
  });

  it('a line in the plugin guide pen is ignored', () => {
    expect(ok([...xMark(700, 900), guideLine(0, 0, 900, 900)]).points).toHaveLength(1);
  });
});

describe('the screen helper', () => {
  it('reads a screen the way a person does, and presses its buttons by their words', async () => {
    sdk.setLasso(xMark(960, 1000));
    const screen = await mountScreen();
    // Before any button is pressed the screen is the fan screen, still reading its page.
    expect(screen.texts()[0]).toBe('One-point perspective');
    await screen.pressLasso();
    expect(screen.texts()[0]).toBe('Perspective guides');
    expect(screen.lineCount()).toBe(24);
    await screen.press('More lines');
    expect(screen.lineCount()).toBe(28);
    await expect(screen.press('No such button')).rejects.toThrow('No button or row called "No such button"');
  });

  it('refuses to press a greyed-out button', async () => {
    sdk.setLasso(parallelLines());
    const screen = await mountScreen();
    await screen.pressLasso();
    expect(screen.isDisabled('Draw')).toBe(true);
    await expect(screen.press('Draw')).rejects.toThrow('greyed out');
  });

  it('starts with nothing remembered when asked to, and keeps the last choices when asked to carry them', async () => {
    sdk.setLasso(xMark(960, 1000));
    const first = await mountScreen();
    await first.pressLasso();
    await first.press('Curved');
    expect(first.isChosen('Curved')).toBe(true);
    unmountAll();

    const carried = await mountScreen({memory: 'carry'});
    await carried.pressLasso();
    expect(carried.isChosen('Curved')).toBe(true);
    unmountAll();

    const fresh = await mountScreen({memory: 'fresh'});
    await fresh.pressLasso();
    expect(fresh.isChosen('Curved')).toBe(false);
    expect(fresh.isChosen('Straight', 'Lines')).toBe(true);
  });

  it('hears the lasso button on a mounted screen and removes its listener when unmounted', async () => {
    await mountScreen();
    expect(sdk.listenerCount).toBe(1);
    unmountAll();
    expect(sdk.listenerCount).toBe(0);
    expect(BUTTON_GUIDES).toBe(400);
  });
});
