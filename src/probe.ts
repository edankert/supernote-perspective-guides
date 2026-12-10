/**
 * TEMPORARY device probe (TASK-0021): can the Supernote draw a curve as one many-point element, and how long do
 * hundreds of short straight lines take? Remove this file, its button and its screen once the results are written
 * into TASK-0021 and ISS-0001. Every step returns plain text that starts with "== <step name>", so the agent can read
 * the screen over USB. A step writes only when the open note's name starts with "Probe".
 */
import {PluginCommAPI, PluginFileAPI} from 'sn-plugin-lib';
import {GUIDES_LAYER_NAME, chooseGuidesLayer, isNoteFile} from './plan';
import type {Point, Segment} from './perspective';
import {FILE_WRITE, PEN_TYPE_TECHNICAL, PEN_WIDTH_MIN, PEN_COLOR, describeError, ensurePermission, makeElements, readCurrentPage, saveNote, type PageInfo} from './supernote';

type Res = {success: boolean; result?: unknown; error?: {code?: number; message?: string}};
type Layer = {name: string; layerId: number};

/** The labels of the probe screen's buttons, in order; each runs the step of the same index in `runProbeStep`. */
export const PROBE_STEPS = ['1 Many-point line', '2 Open polygon', '3a Time 100 lines', '3b Time 200 lines', '3c Time 400 lines', '4 Clean up'] as const;

function noteName(path: string): string {
  return path.split('/').pop() ?? path;
}

/** Throws unless the open note is a .note file whose name starts with "Probe". */
async function guard(): Promise<PageInfo> {
  const page = await readCurrentPage();
  if (!isNoteFile(page.filePath) || !noteName(page.filePath).startsWith('Probe')) {
    throw new Error('Refused: the open note is "' + noteName(page.filePath) + '". Open a .note whose name starts with Probe.');
  }
  return page;
}

/** The Guides layer's id, made if the page has none. */
async function guidesLayer(page: PageInfo): Promise<number> {
  const layers = (await PluginFileAPI.getLayers(page.filePath, page.page)) as Res;
  if (!layers?.success || !Array.isArray(layers.result)) {
    throw new Error('getLayers failed: ' + describeError(layers));
  }
  const {layerId, exists} = chooseGuidesLayer(layers.result as Layer[]);
  if (!exists) {
    const made = (await PluginFileAPI.insertLayer(page.filePath, page.page, {layerId, name: GUIDES_LAYER_NAME, isCurrentLayer: false, isVisible: true})) as Res;
    if (!made?.success) {
      throw new Error('insertLayer failed: ' + describeError(made));
    }
  }
  return layerId;
}

async function clearGuides(page: PageInfo, layerId: number): Promise<string> {
  const cleared = (await PluginFileAPI.clearLayerElements(page.filePath, page.page, layerId)) as Res;
  return cleared?.success ? 'cleared' : 'clear failed: ' + describeError(cleared);
}

async function reload(): Promise<string> {
  try {
    const rel = (await PluginCommAPI.reloadFile()) as Res;
    return rel?.success && rel.result !== false ? 'ok' : 'failed: ' + describeError(rel);
  } catch (e) {
    return 'threw: ' + (e as Error).message;
  }
}

/** `n` points along a quarter circle, from straight right of the centre to straight above it. */
function quarterCircle(centre: Point, radius: number, n: number): Point[] {
  const out: Point[] = [];
  for (let k = 0; k < n; k++) {
    const a = (Math.PI / 2) * (k / (n - 1));
    out.push({x: Math.round(centre.x + radius * Math.cos(a)), y: Math.round(centre.y - radius * Math.sin(a))});
  }
  return out;
}

/** `count` short chords, each about 5 degrees of a circle; the circles have different radii and start angles. */
function arcPieces(centre: Point, count: number): Segment[] {
  const out: Segment[] = [];
  for (let k = 0; k < count; k++) {
    const r = 120 + (k % 20) * 30;
    const a0 = ((k * 7) % 360) * (Math.PI / 180);
    const a1 = a0 + (5 * Math.PI) / 180;
    out.push({
      a: {x: Math.round(centre.x + r * Math.cos(a0)), y: Math.round(centre.y + r * Math.sin(a0))},
      b: {x: Math.round(centre.x + r * Math.cos(a1)), y: Math.round(centre.y + r * Math.sin(a1))},
    });
  }
  return out;
}

/** Inserts one element whose geometry has many points, then reads the page's elements back. */
async function manyPoints(type: 'straightLine' | 'GEO_polygon', title: string): Promise<string> {
  const page = await guard();
  await ensurePermission(FILE_WRITE);
  const layerId = await guidesLayer(page);
  const radius = type === 'straightLine' ? page.size.width * 0.5 : page.size.width * 0.35;
  const points = quarterCircle({x: page.size.width * 0.2, y: page.size.height * 0.8}, radius, 17);
  await saveNote();
  const created = (await PluginCommAPI.createElement(700)) as Res;
  if (!created?.success || !created.result) {
    throw new Error('createElement failed: ' + describeError(created));
  }
  const el = created.result as Record<string, unknown>;
  el.pageNum = page.page;
  el.layerNum = layerId;
  el.geometry = {
    showLassoAfterInsert: false,
    penColor: PEN_COLOR.black,
    penType: PEN_TYPE_TECHNICAL,
    penWidth: 300,
    type,
    points,
    ellipseCenterPoint: null,
    ellipseMajorAxisRadius: 0,
    ellipseMinorAxisRadius: 0,
    ellipseAngle: 0,
  };
  const res = (await PluginFileAPI.insertElements(page.filePath, page.page, [el])) as Res;
  const lines = ['== ' + title, 'geometry type: ' + type + ', ' + points.length + ' points', 'insertElements success: ' + !!res?.success + ', result: ' + JSON.stringify(res?.result)];
  if (!res?.success) {
    lines.push('error: ' + describeError(res));
  }
  try {
    const listed = (await PluginFileAPI.getElements(page.page, page.filePath)) as Res;
    if (listed?.success && Array.isArray(listed.result)) {
      const mine = (listed.result as Record<string, any>[]).filter(e => e?.layerNum === layerId);
      lines.push('elements on the Guides layer now: ' + mine.length);
      const last = mine[mine.length - 1];
      if (last) {
        lines.push('last one: type ' + (last.geometry?.type ?? last.type) + ', points ' + (last.geometry?.points?.length ?? 'n/a'));
      }
    } else {
      lines.push('getElements failed: ' + describeError(listed));
    }
  } catch (e) {
    lines.push('getElements threw: ' + (e as Error).message);
  }
  lines.push('reloadFile: ' + (await reload()));
  lines.push('Take a screenshot of the page now.');
  return lines.join('\n');
}

/** Clears the layer, then inserts `count` short straight lines in one batch and times each part. */
async function timing(count: number, title: string): Promise<string> {
  const page = await guard();
  await ensurePermission(FILE_WRITE);
  const layerId = await guidesLayer(page);
  await saveNote();
  const cleared = await clearGuides(page, layerId);
  const segments = arcPieces({x: page.size.width / 2, y: page.size.height / 2}, count);
  const style = {penColor: PEN_COLOR.darkGray, penWidth: PEN_WIDTH_MIN};
  const t0 = Date.now();
  await saveNote();
  const t1 = Date.now();
  const elements = await makeElements(segments, page.page, layerId, style);
  const t2 = Date.now();
  const res = (await PluginFileAPI.insertElements(page.filePath, page.page, elements)) as Res;
  const t3 = Date.now();
  const reloaded = await reload();
  const t4 = Date.now();
  const lines = [
    '== ' + title,
    'layer before: ' + cleared,
    'lines: ' + count,
    'saveCurrentNote: ' + (t1 - t0) + ' ms',
    'createElement x' + count + ': ' + (t2 - t1) + ' ms',
    'insertElements: ' + (t3 - t2) + ' ms, success: ' + !!res?.success + ', result: ' + JSON.stringify(res?.result),
    'reloadFile: ' + (t4 - t3) + ' ms (' + reloaded + ')',
    'total: ' + (t4 - t0) + ' ms',
  ];
  if (!res?.success) {
    lines.push('error: ' + describeError(res));
  }
  return lines.join('\n');
}

/** Runs one step of the probe by its index in `PROBE_STEPS`; always resolves with text, errors included. */
export async function runProbeStep(index: number): Promise<string> {
  const title = PROBE_STEPS[index];
  try {
    switch (index) {
      case 0:
        return await manyPoints('straightLine', title);
      case 1:
        return await manyPoints('GEO_polygon', title);
      case 2:
        return await timing(100, title);
      case 3:
        return await timing(200, title);
      case 4:
        return await timing(400, title);
      default: {
        const page = await guard();
        await ensurePermission(FILE_WRITE);
        await saveNote();
        const layerId = await guidesLayer(page);
        const cleared = await clearGuides(page, layerId);
        return ['== ' + title, 'Guides layer: ' + cleared, 'reloadFile: ' + (await reload())].join('\n');
      }
    }
  } catch (e) {
    return '== ' + title + '\nERROR: ' + (e as Error).message;
  }
}
