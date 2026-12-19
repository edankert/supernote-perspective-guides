/**
 * Thin wrappers around sn-plugin-lib. Everything that talks to the device lives here.
 */
import {Inflate} from 'pako';
import {NativeModules, Vibration} from 'react-native';
import {FileUtils, PluginCommAPI, PluginFileAPI, PluginManager, PluginNoteAPI} from 'sn-plugin-lib';
import type {MarkShape} from './marks';
import {CELL, PEN_UNITS_PER_PX, emptyGrid, inkMapRows, parsePng, unpackInkBits, type CellGrid, type PageStroke} from './pixels';
import {AWAKE_RELEASED_LINE, CLEAR_LAYER_SECONDS, GUIDES_LAYER_NAME, HOLD_CHECK_MS, INSERT_SECONDS_PER_GUIDE, LEFT_ON_LAYER_MESSAGE, MAKE_SECONDS_PER_GUIDE, MISPLACED_MESSAGE, PLACE_SECONDS, RECOGNITION_UNDO_WARNING, UNDO_LOST_MESSAGE, boundsOf, lassoVerdict, oldGuidesLasso, type OldGuidesLasso, boxFor, lassoBox, sameBox, PROGRESS_BLOCKS, RECOGNITION_NOTE_ERROR_CODE, TEMPLATE_SECONDS_JS, TEMPLATE_SECONDS_NATIVE, WHITE_PEN, type DrawStage, asksAgain, awakeAskedLine, awakeFailedLine, awakeReleaseFailedLine, canMakeLayer, chooseGuidesLayer, holdPattern, pickableLayers, PAGE_FULL_MESSAGE, guideElementsToRemove, lassoMarks, taggedAmong, keptSentence, oldGuidesAction, pageStrokeKind, isNoteFile, panelSentence, resolveLayerChoice, type LayerChoice, type LayerElement, type OldGuidesChoice} from './plan';
import {findPanel, stackRanks, wallsFromEntries, type PanelSources, type WallEntry} from './panels';
import type {Point, Rect, Segment, Size} from './perspective';
import {newDrawingId, writeTag} from './tag';

/** Pen colours the SDK accepts. */
export const PEN_COLOR = {black: 0, darkGray: 157, lightGray: 201, white: WHITE_PEN} as const;
/** 10 is the technical (fineliner) pen. */
export const PEN_TYPE_TECHNICAL = 10;
/** The SDK rejects widths below 100. */
export const PEN_WIDTH_MIN = 100;

type ApiResponse<T> = {success: boolean; result?: T; error?: {code?: number; message?: string}};

export type PageInfo = {filePath: string; page: number; size: Size};

/** Permission names; each must also be listed under "uses-permissions" in PluginConfig.json. */
export const FILE_READ = 'plugin.permission.FILE:READ';
export const FILE_WRITE = 'plugin.permission.FILE:WRITE';

const WHY: Record<string, string> = {
  [FILE_READ]: 'Perspective Guides reads the page size and lassoed shapes of the open note.',
  [FILE_WRITE]: 'Perspective Guides adds guide lines to the open note.',
};

/**
 * Makes sure the plugin holds a permission. The firmware refuses read calls (error 1503) and write calls (1501) until
 * the plugin has it. If it is missing, this shows the device's "Don't allow / Allow this time only / Always allow"
 * dialog; 1 and 2 grant it, 0 and -1 (cancelled) do not. "Allow this time only" ends when the plugin closes, so this
 * runs before every use, as Supernote's permission guide recommends.
 */
export async function ensurePermission(permission: string): Promise<void> {
  const has = (await PluginManager.hasPermission(permission)) as number;
  if (has > 0) {
    return;
  }
  const choice = (await PluginManager.requestPermission(permission, WHY[permission])) as number;
  if (!(choice > 0)) {
    throw new Error(`Permission ${permission} was not granted.`);
  }
}

/** Reads the open file, its current page and that page's size in pixels. */
export async function readCurrentPage(): Promise<PageInfo> {
  await ensurePermission(FILE_READ);
  const pathRes = (await PluginCommAPI.getCurrentFilePath()) as ApiResponse<string>;
  if (!pathRes?.success || !pathRes.result) {
    throw new Error('getCurrentFilePath failed: ' + describeError(pathRes));
  }
  const pageRes = (await PluginCommAPI.getCurrentPageNum()) as ApiResponse<number>;
  if (!pageRes?.success || typeof pageRes.result !== 'number') {
    throw new Error('getCurrentPageNum failed: ' + describeError(pageRes));
  }
  const sizeRes = (await PluginFileAPI.getPageSize(pathRes.result, pageRes.result)) as ApiResponse<Size>;
  if (!sizeRes?.success || !sizeRes.result) {
    throw new Error('getPageSize failed: ' + describeError(sizeRes));
  }
  return {filePath: pathRes.result, page: pageRes.result, size: sizeRes.result};
}

export type DrawReport = {
  requested: number;
  inserted: number;
  failed: number;
  firstError: string | null;
  totalMs: number;
  /** The layer the lines went to, so the user can find it in the layer panel. */
  layerName: string;
  layerId: number;
  /** True when this run created the layer; false when it reused one. */
  layerCreated: boolean;
  /** How many old guides were removed from the layer before drawing. */
  removed: number;
  /** True when "Old guides: Keep" left the old guides on an existing layer (nothing removed, nothing cleared). */
  kept: boolean;
  /** One plain sentence about the layer: made, cleared, kept, or what could not be removed. */
  note: string;
  /** Set by the caller when the guides were cut at a template box: how long each step of reading the template took. */
  template?: TemplateTimings;
  /** True when the draw went through the note's file, so one undo will not take it away (TASK-0107). Unset for a PDF. */
  undoLost?: boolean;
};

/**
 * Runs one step of a draw and writes how long it took to the device log (logcat, tag ReactNativeJS, prefix PGTIME), so a
 * slow draw can be traced over USB (TASK-0041, 2026-12-11: a draw took 35 s).
 */
export async function timed<T>(label: string, run: () => Promise<T>): Promise<T> {
  const t = Date.now();
  try {
    return await run();
  } finally {
    console.log('PGTIME ' + label + ' ' + (Date.now() - t) + ' ms');
  }
}

/**
 * Closes the plugin's screen. Builds 1.0.10 to 1.0.16 first called `setLassoBoxState(2)` here, for a greyed-out
 * Draw guides button (ISS-0002). That call always failed with code 904, because the device removes the lasso itself
 * when the screen closes, and it delayed the close by about 2 s. The real cause was a stray stroke in the lasso
 * (TASK-0047), so the call is gone.
 */
export async function closeScreen(): Promise<void> {
  await PluginManager.closePluginView();
}

/** Who hears about each step of a draw: the screen, to show what is happening (TASK-0046). */
type ProgressListener = (stage: DrawStage, label: string, fraction?: number, expectedSeconds?: number) => void;
let progressListener: ProgressListener | null = null;

/** Sets the one listener for draw progress; null removes it. */
export function setProgressListener(listener: ProgressListener | null): void {
  progressListener = listener;
}

/**
 * Tells the screen the step that runs now (`stage`, for its place in the whole draw, and `label`, the words shown): with
 * the share of the step done (0 to 1) when the plugin can see it, and with how long the step usually takes, so the
 * screen can fill the bar by time.
 */
function say(stage: DrawStage, label: string, fraction?: number, expectedSeconds?: number): void {
  progressListener?.(stage, label, fraction, expectedSeconds);
}

// ---- Keeping the tablet awake during a draw ---------------------------------------------------------------------------

/** The message of a thrown value. */
function messageOf(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

/**
 * Asks the tablet's vibration service to play a pattern that waits `ms` and then vibrates 1 ms; the service holds the
 * tablet awake while the pattern plays (TASK-0070). Gives true when the call did not throw. Never throws: the host may
 * not offer the vibration module, and a failure here must not fail the draw.
 */
function askToStayAwake(ms: number): boolean {
  try {
    Vibration.vibrate(holdPattern(ms));
  } catch (e) {
    console.log(awakeFailedLine(messageOf(e)));
    return false;
  }
  console.log(awakeAskedLine(ms));
  return true;
}

/** Stops the pattern, so the tablet may sleep again. Never throws. */
function letTabletSleep(): void {
  try {
    Vibration.cancel();
  } catch (e) {
    console.log(awakeReleaseFailedLine(messageOf(e)));
    return;
  }
  console.log(AWAKE_RELEASED_LINE);
}

/**
 * Runs a draw with the tablet held awake, so it does not stand still while the tablet sleeps (ISS-0003). Call it before
 * the draw's first device call. It asks the vibration service for a pattern of `holdForMs`, checks every HOLD_CHECK_MS
 * and asks again when less than HOLD_REARM_MS of the pattern is left (asksAgain), and stops the pattern when `run`
 * ends, also when it throws. A failed request is logged and the draw goes on without a hold.
 */
export async function whileAwake<T>(holdForMs: number, run: () => Promise<T>): Promise<T> {
  /** When the pattern playing now ends; null when no request is in force. */
  let heldUntil: number | null = null;
  /** True once the vibration service took a request during this draw, so the pattern is stopped at the end. */
  let everHeld = false;
  const ask = (now: number): void => {
    if (askToStayAwake(holdForMs)) {
      heldUntil = now + holdForMs;
      everHeld = true;
    } else {
      heldUntil = null;
    }
  };
  ask(Date.now());
  const timer = setInterval(() => {
    const now = Date.now();
    if (heldUntil !== null && asksAgain(heldUntil, now)) {
      ask(now);
    }
  }, HOLD_CHECK_MS);
  try {
    return await run();
  } finally {
    clearInterval(timer);
    if (everHeld) {
      letTabletSleep();
    }
  }
}

/** Lets the screen redraw during long plugin work. */
const letScreenUpdate = () => new Promise<void>(resolve => setTimeout(resolve, 0));

/** The share of the template's decode time spent unpacking the picture; the row unfilter takes the rest. Measured on 1.0.14: unpack 11.8 s, unfilter 14.1 s. */
const UNPACK_SHARE = 0.45;

/**
 * PNG bytes to an ink map, like `inkMapFromPng`, but in parts: it unpacks 64 KB at a time and unfilters 64 rows at a
 * time, telling the screen the share done after each part and letting it redraw. Before, the decode held the plugin
 * for about 22 s with the screen frozen.
 */
async function decodeTemplate(png: Uint8Array, label: string): Promise<CellGrid & {width: number; height: number}> {
  const info = parsePng(png);
  const t0 = Date.now();
  const unpack = new Inflate();
  let shown = -1;
  const part = 8 * 1024;
  const total = info.idat.length;
  for (let at = 0; at < total || at === 0; at += part) {
    const end = Math.min(at + part, total);
    unpack.push(info.idat.subarray(at, end), end >= total);
    if (unpack.err) {
      throw new Error('Could not unpack the template picture: ' + unpack.msg);
    }
    const share = total > 0 ? (UNPACK_SHARE * end) / total : UNPACK_SHARE;
    if (Math.floor(share * PROGRESS_BLOCKS) !== shown) {
      shown = Math.floor(share * PROGRESS_BLOCKS);
      say('template', label, share, TEMPLATE_SECONDS_JS);
      await letScreenUpdate();
    }
    if (total === 0) {
      break;
    }
  }
  const t1 = Date.now();
  const rows = inkMapRows(unpack.result, info.width, info.height, CELL);
  let step = rows.next();
  while (!step.done) {
    // The screen redraws only when another block fills: each redraw costs time and an e-ink refresh.
    const share = UNPACK_SHARE + (1 - UNPACK_SHARE) * step.value;
    if (Math.floor(share * PROGRESS_BLOCKS) !== shown) {
      shown = Math.floor(share * PROGRESS_BLOCKS);
      say('template', label, share, TEMPLATE_SECONDS_JS);
      await letScreenUpdate();
    }
    step = rows.next();
  }
  console.log('PGTIME panel: template unpack ' + (t1 - t0) + ' ms, unfilter ' + (Date.now() - t1) + ' ms');
  return {...step.value, width: info.width, height: info.height};
}

type NativeInkMap = {width: number; height: number; cols: number; rows: number; cell: number; bits: string; ms: number};
type NativeDecoder = {inkMapFromPng(path: string, cell: number): Promise<NativeInkMap>};

/**
 * Decodes the template picture in the plugin's Android module (TemplateDecoderModule.kt), which runs the platform's own
 * PNG decoder. Returns null, after logging why, when the module is missing or fails; the caller then decodes in JavaScript.
 */
async function decodeTemplateNative(path: string): Promise<(CellGrid & {width: number; height: number}) | null> {
  try {
    const mod = (NativeModules as Record<string, unknown>).PerspectiveTemplateDecoder as NativeDecoder | undefined;
    if (!mod || typeof mod.inkMapFromPng !== 'function') {
      console.log('PGTIME panel: native decode unavailable: module not found');
      return null;
    }
    const t = Date.now();
    const r = await mod.inkMapFromPng(path, CELL);
    if (!r || r.cell !== CELL || !(r.width > 0) || !(r.height > 0) || r.cols !== Math.ceil(r.width / CELL) || r.rows !== Math.ceil(r.height / CELL)) {
      throw new Error('the module answered a grid that does not match its picture');
    }
    const grid = unpackInkBits(r.bits, r.cols, r.rows, r.cell);
    console.log('PGTIME panel: native decode ' + (Date.now() - t) + ' ms (in Kotlin ' + Math.round(r.ms) + ' ms)');
    return {...grid, width: r.width, height: r.height};
  } catch (e) {
    console.log('PGTIME panel: native decode unavailable: ' + (e instanceof Error ? e.message : String(e)));
    return null;
  }
}

/** The template step's label on the screen. */
export const TEMPLATE_STEP = 'Reading the template';

export type TemplateTimings = {cached: boolean; generateMs: number; readMs: number; decodeMs: number; strokesMs: number | null; strokeCount: number | null};

type Layer = {name: string; layerId: number; isVisible?: boolean; isCurrentLayer?: boolean};

/** A guide to draw: a straight segment, or a curve as a list of points (one element with many points). */
export type Drawable = Segment | Point[];
const pointsOf = (s: Drawable): Point[] => (Array.isArray(s) ? s : [s.a, s.b]);

/** The straight-line geometry the SDK takes, for `insertGeometry` and for an element's `geometry`; a curve has many points. */
function lineGeometry(s: Drawable, style: {penColor: number; penWidth: number}) {
  return {
    showLassoAfterInsert: false,
    penColor: style.penColor,
    penType: PEN_TYPE_TECHNICAL,
    penWidth: style.penWidth,
    type: 'straightLine',
    points: pointsOf(s),
    ellipseCenterPoint: null,
    ellipseMajorAxisRadius: 0,
    ellipseMinorAxisRadius: 0,
    ellipseAngle: 0,
  };
}

/** Saves the open note, so file calls see what is on the page. Stops with a clear error when the save fails. */
export async function saveNote(): Promise<void> {
  const saved = (await PluginNoteAPI.saveCurrentNote()) as ApiResponse<boolean>;
  if (!saved?.success || saved.result === false) {
    throw new Error('Could not save the note first, so nothing was drawn. ' + describeError(saved));
  }
}

/**
 * The page's layers, background included, for the layer row. Null for a file that is not a note (a PDF has none). `recognition`
 * is true for a real-time recognition note (getLayers answers 804), which has no layers and is drawn on like a PDF.
 * Saves the note first so the file matches the screen; a failed save does not stop the read.
 */
export async function readLayers(page: PageInfo): Promise<{layers: Layer[] | null; recognition: boolean}> {
  if (!isNoteFile(page.filePath)) {
    return {layers: null, recognition: false};
  }
  try {
    await saveNote();
  } catch {
    // read what the file holds
  }
  const res = (await PluginFileAPI.getLayers(page.filePath, page.page)) as ApiResponse<Layer[]>;
  if (isRecognitionNote(res)) {
    return {layers: [], recognition: true};
  }
  if (!res?.success || !Array.isArray(res.result)) {
    throw new Error('getLayers failed: ' + describeError(res));
  }
  return {layers: res.result, recognition: false};
}

/** The layer every element of a sticker names: the Supernote refuses a sticker whose marks name another layer ("sticker trails must be on main layer"). The sticker lands on the open layer anyway. */
const STICKER_LAYER = 0;

/** Builds one element per segment. `createElement` answers {success, result: Element}; the element is the result. */
export async function makeElements(
  segments: Drawable[],
  pageNum: number,
  layerId: number | null,
  style: {penColor: number; penWidth: number},
  colours?: number[],
  widths?: number[],
  tags?: string[],
): Promise<Record<string, unknown>[]> {
  const elements: Record<string, unknown>[] = [];
  for (const [i, s] of segments.entries()) {
    const created = (await PluginCommAPI.createElement(700)) as ApiResponse<Record<string, unknown>>;
    if (!created?.success || !created.result) {
      throw new Error('createElement failed: ' + describeError(created));
    }
    const el = created.result;
    el.pageNum = pageNum;
    if (layerId !== null) {
      el.layerNum = layerId;
    }
    el.geometry = lineGeometry(s, {
      penColor: colours?.[i] ?? style.penColor,
      penWidth: widths?.[i] ?? style.penWidth,
    });
    if (tags?.[i]) {
      el.userData = tags[i];
    }
    elements.push(el);
  }
  return elements;
}

/**
 * Draws every segment on the chosen layer of the current page (`extra.layer`; default: the layer called "Guides") in one
 * `insertElements` batch (measured 2026-12-09: 48 lines in 4.2 s against 17.1 s one by one). A new layer is made with
 * `insertLayer` under the typed name; if that fails, nothing is drawn and the error is thrown. On a layer the page has,
 * old guides are removed first so they never pile up, unless `extra.oldGuides` is 'keep' (TASK-0064): then nothing is
 * removed and the new guides are added to the old ones. `oldGuidesAction` in plan.ts makes this decision. `panels` is
 * the area drawn: only the plugin's own guides (`isPluginGuide`) lying inside it are removed, so the user's strokes on
 * the layer stay. `panels` null is the fan screen's draw on its own "Guides" layer: the whole layer is cleared.
 *
 * The open note is saved before any file call. Removing old guides or clearing the layer goes through the note's file,
 * so the note is reloaded after it (this empties the undo list). The guides themselves go on the page as one sticker
 * (TASK-0107), which is one step of the Supernote's undo and needs no reload; when the device refuses a step of that
 * route, they go through `insertElements` and `reloadFile` and the report says undo will not take them away. A file
 * that is not a .note (a PDF) has no layers: its lines go on the current layer through `insertPageElements`.
 * A segment may be a list of points: it is inserted as one `straightLine` element with many points, which the device
 * draws as a smooth curve (probe, 2026-12-10), still in the guide pen so `isPluginGuide` knows it.
 * `colours` and `extra.widths` (optional) give each segment its own pen colour and width, in the same order; the style is the fallback.
 * `extra.parts` (optional, same order) names what each line is (`GuidePart`); with it every element carries the tag
 * `pg1|<drawing id>|<part>` in its `userData`, one new id for the whole call (TASK-0073).
 */
export async function drawSegments(
  segments: Drawable[],
  page: {filePath: string; page: number},
  panels: Rect[] | null,
  style: {penColor: number; penWidth: number} = {penColor: PEN_COLOR.lightGray, penWidth: PEN_WIDTH_MIN},
  colours?: number[],
  extra: {widths?: number[]; parts?: string[]; layer?: LayerChoice; region?: CellGrid | null; listed?: LayerElement[]; oldGuides?: OldGuidesChoice} = {},
): Promise<DrawReport> {
  await ensurePermission(FILE_WRITE);
  const started = Date.now();
  const drawingId = newDrawingId(started, Math.random());
  const tags = extra.parts?.map(part => writeTag({drawingId, part}));
  let layerName = GUIDES_LAYER_NAME;
  let kept = false;
  const report = (inserted: boolean, error: string | null, layerId: number, created: boolean, removed: number, note: string): DrawReport => ({
    requested: segments.length,
    inserted: inserted ? segments.length : 0,
    failed: inserted ? 0 : segments.length,
    firstError: error,
    totalMs: Date.now() - started,
    layerName,
    layerId,
    layerCreated: created,
    removed,
    kept,
    note,
  });

  /** A PDF, and a recognition note, have no layers: every line goes in one call on the page's current layer. */
  const insertOnCurrentLayer = async (note: string, made?: Record<string, unknown>[], undoLost?: boolean): Promise<DrawReport> => {
    const elements = made ?? (await makeElements(segments, page.page, null, style, colours, extra.widths, tags));
    layerName = 'current layer';
    const res = (await PluginCommAPI.insertPageElements(elements, page.page, null)) as ApiResponse<boolean>;
    const ok = !!res?.success && res.result !== false;
    return {...report(ok, ok ? null : describeError(res), -1, false, 0, note), ...(undoLost && ok ? {undoLost: true} : {})};
  };

  if (!isNoteFile(page.filePath)) {
    return insertOnCurrentLayer('PDF: guides go on the current layer; undo removes them.');
  }

  say('save', 'Saving the note', undefined, 0.5);
  await timed('draw: save note', () => saveNote());
  const layersRes = (await timed('draw: getLayers', () => PluginFileAPI.getLayers(page.filePath, page.page))) as ApiResponse<Layer[]>;
  if (isRecognitionNote(layersRes)) {
    // TASK-0104: no layers, so no layer call and no removal. The guides go on as one sticker (the route of TASK-0107, without
    // the layer switching); when a step is refused, one insertPageElements call follows, which may clear the undo history.
    say('make', 'Preparing the guides', undefined, Math.max(1, segments.length * MAKE_SECONDS_PER_GUIDE));
    const made = await timed('draw: makeElements ' + segments.length, () => makeElements(segments, page.page, null, style, colours, extra.widths, tags));
    const stickerPath = await writeSticker(made);
    let placed: 'works' | 'refused' | 'lost' = 'refused';
    if (stickerPath !== null) {
      try {
        say('draw', made.length === 1 ? 'Drawing 1 guide' : 'Drawing ' + made.length + ' guides', undefined, PLACE_SECONDS);
        placed = await placeSticker(stickerPath, boundsOf(segments.flatMap(pointsOf)));
      } finally {
        await removeStickerFile(stickerPath);
      }
      if (placed === 'lost') {
        throw new Error(MISPLACED_MESSAGE);
      }
    }
    if (placed === 'works') {
      console.log('PGLOG draw: recognition note, sticker placed; undo works');
      layerName = 'current layer';
      return report(true, null, -1, false, 0, 'Recognition note: guides go on the page with your writing; undo removes them.');
    }
    console.log('PGLOG draw: recognition note, by way of insertPageElements, because the sticker route was refused');
    return insertOnCurrentLayer('Recognition note: guides go on the page with your writing. ' + RECOGNITION_UNDO_WARNING, made, true);
  }
  if (!layersRes?.success || !Array.isArray(layersRes.result)) {
    throw new Error('getLayers failed: ' + describeError(layersRes));
  }
  const target = resolveLayerChoice(layersRes.result, extra.layer ?? {kind: 'new', name: GUIDES_LAYER_NAME});
  if (!target) {
    const full = extra.layer?.kind === 'new' && extra.layer.name.trim() !== '' && !canMakeLayer(layersRes.result);
    throw new Error(full ? PAGE_FULL_MESSAGE + ' Nothing was drawn.' : 'There is no layer to draw on: the name is empty, or the page no longer has that layer. Nothing was drawn.');
  }
  const {layerId, exists} = target;
  layerName = target.name;
  let removed = 0;
  let changedFile = false;
  let layerMade = false;
  // TASK-0108: old guides go with the lasso when they can, so the second undo brings them back. `oldWay` is true when guides
  // had to go through the file instead (which empties the undo list). `switched` is true while the guides' layer is the open one.
  let note = exists ? 'Cleared the old guides first.' : 'Made the layer.';
  let oldWay = false;
  let lassoed = false;
  let switched = false;
  const known: Layer[] = layersRes.result;
  const home = pickableLayers(known).find(l => l.isCurrentLayer)?.layerId ?? null;
  const prepared: {value: {elements: Record<string, unknown>[]; stickerPath: string | null} | null} = {value: null};
  /** The new guides as elements (naming the main layer, which the sticker needs) and as a sticker file, made once; before old guides go, so the lasso is never used when the sticker cannot follow. */
  const prepare = async (): Promise<{elements: Record<string, unknown>[]; stickerPath: string | null}> => {
    if (!prepared.value) {
      say('make', 'Preparing the guides', undefined, Math.max(1, segments.length * MAKE_SECONDS_PER_GUIDE));
      const made = await timed('draw: makeElements ' + segments.length, () => makeElements(segments, page.page, STICKER_LAYER, style, colours, extra.widths, tags));
      prepared.value = {elements: made, stickerPath: await writeSticker(made)};
    }
    return prepared.value;
  };
  /** Takes the old guides numbered `nums` away with the lasso when the plan allows it; true when they are gone. */
  const lassoOff = async (listed: LayerElement[], nums: number[]): Promise<boolean> => {
    const plan = oldGuidesLasso(listed, nums);
    if (!plan || (await prepare()).stickerPath === null) {
      return false;
    }
    const res = await lassoOldGuides(page, known, layerId, home, plan);
    switched = res.switched;
    return res.deleted;
  };
  const action = oldGuidesAction(exists, panels !== null, extra.oldGuides);
  if (action === 'keep') {
    // Nothing is removed. The guides in the panel are counted only from a list already read for the panel.
    kept = true;
    const count = panels && extra.listed ? guideElementsToRemove(extra.listed, layerId, panels, undefined, extra.region).length : null;
    note = keptSentence(count, panels !== null);
  } else if (action === 'clear-layer') {
    say('remove', 'Removing the old guides', undefined, CLEAR_LAYER_SECONDS);
    // The fan screen's layer holds the plugin's guides; they go with the lasso when every element on it is one of them.
    const listed = await listElements(page);
    const onLayer = (listed ?? []).filter(el => el?.layerNum === layerId && typeof el.numInPage === 'number').map(el => el.numInPage as number);
    if (listed && onLayer.length === 0) {
      note = 'No old guides on this layer.';
    } else if (listed && (await lassoOff(listed, onLayer))) {
      removed = onLayer.length;
      lassoed = true;
      note = 'Removed the old guides.';
    } else {
      const cleared = (await PluginFileAPI.clearLayerElements(page.filePath, page.page, layerId)) as ApiResponse<boolean>;
      if (!cleared?.success) {
        throw new Error('clearLayerElements failed: ' + describeError(cleared));
      }
      changedFile = true;
      oldWay = true;
    }
  } else if (action === 'remove-in-panel' && panels) {
    // getElements and deleteElements had not run on the device when this was written; a failure must not stop the draw.
    note = 'Could not remove the old guides in this panel.';
    try {
      // The list read to find the panel is reused: nothing on the page changed since, and each read costs about 6 s on a busy page.
      const listed = extra.listed
        ? ({success: true, result: extra.listed} as ApiResponse<LayerElement[]>)
        : ((await timed('draw: getElements (old guides)', () => PluginFileAPI.getElements(page.page, page.filePath))) as ApiResponse<LayerElement[]>);
      if (listed?.success && Array.isArray(listed.result)) {
        const nums = guideElementsToRemove(listed.result, layerId, panels, undefined, extra.region);
        if (nums.length === 0) {
          note = 'No old guides in this panel.';
        } else {
          say('remove', nums.length === 1 ? 'Removing 1 old guide' : 'Removing ' + nums.length + ' old guides', undefined, Math.max(1, nums.length * 0.065));
          if (await lassoOff(listed.result, nums)) {
            removed = nums.length;
            lassoed = true;
            note = 'Removed the old guides in this panel.';
            console.log('PGLOG removed ' + nums.length + ' old guides with the lasso, ' + taggedAmong(listed.result, nums) + ' with the pg1 tag');
          } else {
            oldWay = true;
            const del = (await timed('draw: deleteElements ' + nums.length, () => PluginFileAPI.deleteElements(page.filePath, page.page, nums))) as ApiResponse<boolean>;
            if (del?.success && del.result !== false) {
              removed = nums.length;
              changedFile = true;
              note = 'Removed the old guides in this panel.';
              console.log('PGLOG removed ' + nums.length + ' old guides, ' + taggedAmong(listed.result, nums) + ' with the pg1 tag');
            }
          }
        }
      }
    } catch {
      // keep the sentence above
    }
  } else if (action === 'make-layer') {
    const made = (await PluginFileAPI.insertLayer(page.filePath, page.page, {
      layerId,
      name: target.name,
      isCurrentLayer: false,
      isVisible: true,
    })) as ApiResponse<boolean>;
    if (!made?.success) {
      // The SDK's own text goes to the device log; the screen gets a plain sentence.
      console.log('PGERR insertLayer failed: ' + describeError(made));
      throw new Error(`Could not make the layer "${target.name}". Nothing was drawn.`);
    }
    layerMade = true;
  }
  if (changedFile) {
    // The file changed under the open note, and the note would write its old page back on the next save: reload it. This empties the undo list, which only "Old guides: Replace" costs (TASK-0108 changes that).
    const reloaded = await reloadNote();
    if (!reloaded) {
      note += ' Could not reload the note; close and reopen it to see the lines.';
    }
  }
  const layers: Layer[] = layerMade ? [{layerId, name: target.name, isCurrentLayer: false, isVisible: true}, ...known] : known;
  const {elements, stickerPath} = await prepare();
  const label = elements.length === 1 ? 'Drawing 1 guide' : 'Drawing ' + elements.length + ' guides';

  // The route of TASK-0107: the guides go on the page as one sticker, which is one step of the Supernote's undo.
  let undo: 'works' | 'refused' | 'lost' = 'refused';
  let leftOnLayer = false;
  if (stickerPath !== null) {
    try {
      // A sticker lands on the open layer, so the guides' layer is opened first (when it is not already).
      switched = switched || (home !== layerId && (await openLayer(page, layers, layerId)));
      if (home === layerId || switched) {
        say('draw', label, undefined, PLACE_SECONDS);
        undo = await placeSticker(stickerPath, boundsOf(segments.flatMap(pointsOf)));
      }
    } finally {
      await removeStickerFile(stickerPath);
      if (switched) {
        // Lines the file does not hold yet are on the page, so the note is saved before the layer changes in the file.
        const saved = (undo === 'refused' && !lassoed) || (await accepted('saveCurrentNote', () => PluginNoteAPI.saveCurrentNote()));
        leftOnLayer = !saved || home === null || !(await openLayer(page, layers, home));
      }
    }
    if (undo === 'lost') {
      throw new Error(MISPLACED_MESSAGE);
    }
  }
  if (leftOnLayer) {
    note += ' ' + LEFT_ON_LAYER_MESSAGE;
  }
  if (undo === 'works') {
    console.log('PGLOG draw: undo works, guides left on the guides layer ' + leftOnLayer + ', old guides gone ' + (lassoed ? 'with the lasso' : oldWay ? 'through the file' : 'not at all'));
    return {...report(true, null, layerId, !exists, removed, oldWay ? note + ' ' + UNDO_LOST_MESSAGE : note), undoLost: oldWay};
  }

  // The old way, for when the device refused a step of the sticker route: insert in the note's file, then reload.
  console.log('PGLOG draw: by way of the file, because the sticker route was refused');
  // The sticker's elements name the main layer (the device refuses a sticker whose marks name another layer); the file route needs the guides' layer.
  for (const el of elements) {
    el.layerNum = layerId;
  }
  say('draw', label, undefined, Math.max(1, elements.length * INSERT_SECONDS_PER_GUIDE));
  const res = (await timed('draw: insertElements ' + elements.length, () => PluginFileAPI.insertElements(page.filePath, page.page, elements))) as ApiResponse<boolean>;
  const ok = !!res?.success && res.result !== false;
  // The file changed under the open note; reload so the app's page matches it. A failed reload is reported, not fatal.
  if (!(await reloadNote())) {
    note += ' Could not reload the note; close and reopen it to see the lines.';
  }
  return {...report(ok, ok ? null : describeError(res), layerId, !exists, removed, note + (ok ? ' ' + UNDO_LOST_MESSAGE : '')), undoLost: ok};
}

// ---- Putting the guides on the page as one sticker (TASK-0107) ----------------------------------------------------------

/** setLassoBoxState's number for taking the selection away. */
const LASSO_GONE = 2;
/** How often the plugin asks for the selection of a newly placed sticker, and how long it waits before each ask. It came after about 0.4 s. */
const LASSO_TRIES = 10;
const LASSO_WAIT_MS = 200;
/** How long the Supernote gets to add the step to its undo list after the selection closes (up to 0.55 s in supernote-composition-guides). */
const SETTLE_MS = 1000;
/** The file the guides pass through, in the plugin's own folder. Every draw writes it again and deletes it after. */
const STICKER_FILE = 'guides.sticker';

/** Waits; in the computer tests the stand-in answers at once, so nothing waits. */
const wait = (ms: number): Promise<void> => (process.env.JEST_WORKER_ID ? Promise.resolve() : new Promise<void>(resolve => setTimeout(resolve, ms)));

/** One device step of a draw, timed (PGTIME). True when the device did it; a refusal or a throw goes to the device log. */
async function accepted(label: string, run: () => Promise<unknown>): Promise<boolean> {
  try {
    const res = (await timed('draw: ' + label, run)) as ApiResponse<unknown>;
    if (res?.success && res.result !== false) {
      return true;
    }
    console.log('PGERR ' + label + ' failed: ' + describeError(res));
  } catch (e) {
    console.log('PGERR ' + label + ' failed: ' + messageOf(e));
  }
  return false;
}

/** Makes one layer of the page the open one. The background is left out of the list, because the device refuses it. */
function openLayer(page: {filePath: string; page: number}, layers: Layer[], layerId: number): Promise<boolean> {
  const list = pickableLayers(layers).map(l => ({layerId: l.layerId, name: l.name, isCurrentLayer: l.layerId === layerId, isVisible: l.isVisible !== false}));
  return accepted('modifyLayers, open ' + layerId, () => PluginFileAPI.modifyLayers(page.filePath, page.page, list));
}

/** Writes the elements to the plugin's sticker file. Null, after saying why in the device log, when the device does not write it. */
async function writeSticker(elements: Record<string, unknown>[]): Promise<string | null> {
  try {
    const machineType = (await PluginManager.getDeviceType()) as unknown;
    const dir = (await PluginManager.getPluginDirPath()) as string | null | undefined;
    if (typeof machineType !== 'number' || !dir) {
      console.log('PGERR sticker: device type ' + String(machineType) + ', plugin folder ' + (dir ? 'known' : 'unknown'));
      return null;
    }
    const stickerPath = (dir.endsWith('/') ? dir : dir + '/') + STICKER_FILE;
    return (await accepted('convertElement2Sticker ' + elements.length, () => PluginCommAPI.convertElement2Sticker({machineType, elements, stickerPath}))) ? stickerPath : null;
  } catch (e) {
    console.log('PGERR sticker: ' + messageOf(e));
    return null;
  }
}

/** Deletes the sticker file once the sticker is placed. The Supernote keeps what it placed; a file that stays does no harm. */
async function removeStickerFile(path: string): Promise<void> {
  try {
    await timed('draw: delete sticker file', () => FileUtils.deleteFile(path));
  } catch (e) {
    console.log('PGERR delete sticker file failed: ' + messageOf(e));
  }
}

/** The selection box of a newly placed sticker, which comes a moment after it. Null when it does not come. */
async function placedBox(): Promise<Rect | null> {
  return timed('draw: wait for the selection', async () => {
    for (let i = 0; i < LASSO_TRIES; i++) {
      await wait(LASSO_WAIT_MS);
      try {
        const res = (await PluginCommAPI.getLassoRect()) as unknown as ApiResponse<Record<string, unknown>>;
        const box = res?.success ? lassoBox(res.result) : null;
        if (box) {
          return box;
        }
      } catch {
        // asked again
      }
    }
    return null;
  });
}

/**
 * Puts the guides of the sticker file on the open layer, in their place: insert, wait for the selection, move its box,
 * close it. The close is the one undo step. 'refused' means the Supernote took nothing (or the plugin removed what it took);
 * 'lost' means guides are on the page that the plugin could neither place nor take away.
 */
async function placeSticker(stickerPath: string, bounds: Rect): Promise<'works' | 'refused' | 'lost'> {
  if (!(await accepted('insertSticker', () => PluginCommAPI.insertSticker(stickerPath)))) {
    return 'refused';
  }
  const box = await placedBox();
  if (!box) {
    return 'lost';
  }
  const rect = boxFor(bounds, box);
  if (!sameBox(rect, box) && !(await accepted('resizeLassoRect ' + JSON.stringify(rect), () => PluginCommAPI.resizeLassoRect(rect)))) {
    if (await accepted('deleteLassoElements, the new guides', () => PluginCommAPI.deleteLassoElements())) {
      return 'refused';
    }
    await accepted('setLassoBoxState', () => PluginCommAPI.setLassoBoxState(LASSO_GONE));
    return 'lost';
  }
  await accepted('setLassoBoxState', () => PluginCommAPI.setLassoBoxState(LASSO_GONE));
  await wait(SETTLE_MS);
  return 'works';
}

/** The elements of the page, or null when they cannot be read (the device log says why). */
async function listElements(page: {filePath: string; page: number}): Promise<LayerElement[] | null> {
  try {
    const listed = (await timed('draw: getElements (old guides)', () => PluginFileAPI.getElements(page.page, page.filePath))) as ApiResponse<LayerElement[]>;
    if (listed?.success && Array.isArray(listed.result)) {
      return listed.result;
    }
    console.log('PGERR getElements failed: ' + describeError(listed));
  } catch (e) {
    console.log('PGERR getElements failed: ' + messageOf(e));
  }
  return null;
}

/**
 * Takes old guides away with the lasso, which the Supernote's undo can bring back (supernote-event-probe TST-0008). The guides'
 * layer is opened first, because the lasso takes what is on the open layer. What the lasso holds is read before anything is
 * deleted, and it is deleted only when it is exactly the old guides (`lassoVerdict`); anything else, such as a stroke of the
 * user's, stays and the caller goes the old way. `switched` says the guides' layer is now the open one, so the caller opens
 * the user's layer again when it is done.
 */
async function lassoOldGuides(page: {filePath: string; page: number}, layers: Layer[], layerId: number, home: number | null, plan: OldGuidesLasso): Promise<{deleted: boolean; switched: boolean}> {
  let switched = false;
  if (home !== layerId) {
    switched = await openLayer(page, layers, layerId);
    if (!switched) {
      return {deleted: false, switched};
    }
  }
  if (!(await accepted('lassoElements', () => PluginCommAPI.lassoElements(plan.rect)))) {
    return {deleted: false, switched};
  }
  let verdict: 'works' | 'strokes' | 'refused' = 'refused';
  try {
    const held = (await timed('draw: getLassoElements (old guides)', () => PluginCommAPI.getLassoElements())) as ApiResponse<LayerElement[]>;
    if (held?.success && Array.isArray(held.result)) {
      verdict = lassoVerdict(held.result, layerId, plan);
      console.log('PGLOG lasso: holds ' + held.result.length + ', old guides ' + plan.count + ': ' + verdict);
    } else {
      console.log('PGERR getLassoElements failed: ' + describeError(held));
    }
  } catch (e) {
    console.log('PGERR getLassoElements failed: ' + messageOf(e));
  }
  if (verdict === 'works' && (await accepted('deleteLassoElements ' + plan.count, () => PluginCommAPI.deleteLassoElements()))) {
    return {deleted: true, switched};
  }
  await accepted('setLassoBoxState', () => PluginCommAPI.setLassoBoxState(LASSO_GONE));
  return {deleted: false, switched};
}

/** Reloads the open note after its file changed, so the page matches it. */
function reloadNote(): Promise<boolean> {
  return accepted('reloadFile', () => PluginCommAPI.reloadFile());
}

// ---- Template boxes ("Panel edges") ----------------------------------------------------------------------------------

type InkMap = CellGrid & {width: number; height: number};
/** Ink maps by template md5. Module state survives closing and reopening the plugin screen, not a plugin restart. */
const inkMaps = new Map<string, InkMap>();

/**
 * The page template as an ink map (one cell per 4 x 4 pixels), from the cache when this template was read before.
 * First time: the SDK renders the template to a PNG in the plugin's own folder, the plugin reads it with fetch and
 * decodes it in the plugin's Android module (about 0.6 s), or with pako and its own row unfilter (about 25 s) when that module is missing or fails, then the file is deleted.
 */
async function readTemplateInkMap(
  page: PageInfo,
  onReading?: () => void,
): Promise<{map: InkMap; timings: TemplateTimings}> {
  await ensurePermission(FILE_READ);
  const info = (await PluginFileAPI.getNotePageTemplate(page.filePath, page.page)) as ApiResponse<{name?: string; md5?: string}>;
  if (!info?.success || !info.result) {
    throw new Error('getNotePageTemplate failed: ' + describeError(info));
  }
  const key = info.result.md5 || info.result.name || 'template';
  const hit = inkMaps.get(key);
  if (hit) {
    return {map: hit, timings: {cached: true, generateMs: 0, readMs: 0, decodeMs: 0, strokesMs: null, strokeCount: null}};
  }
  onReading?.();
  say('template', TEMPLATE_STEP, 0, TEMPLATE_SECONDS_NATIVE);
  const dir = (await PluginManager.getPluginDirPath()) as string | null | undefined;
  if (!dir) {
    throw new Error('The plugin has no folder to write the template picture to.');
  }
  const path = (dir.endsWith('/') ? dir : dir + '/') + 'template-' + key.replace(/[^A-Za-z0-9_-]/g, '') + '.png';
  const t0 = Date.now();
  const gen = (await PluginFileAPI.generateNoteTemplatePng(page.filePath, page.page, path)) as ApiResponse<boolean>;
  if (!gen?.success || gen.result === false) {
    throw new Error('generateNoteTemplatePng failed: ' + describeError(gen));
  }
  const t1 = Date.now();
  let map = await decodeTemplateNative(path);
  const t2 = Date.now();
  if (!map) {
    const bytes = new Uint8Array(await (await fetch('file://' + path)).arrayBuffer());
    // The module did not decode: the bar now plans the JavaScript decode's 26 s, not the native 1 s.
    say('template', TEMPLATE_STEP, 0, TEMPLATE_SECONDS_JS);
    map = await decodeTemplate(bytes, TEMPLATE_STEP);
  } else {
    say('template', TEMPLATE_STEP, 1, TEMPLATE_SECONDS_NATIVE);
  }
  const t3 = Date.now();
  try {
    await FileUtils.deleteFile(path);
  } catch {
    // the file is small; leaving it does no harm
  }
  inkMaps.set(key, map);
  return {map, timings: {cached: false, generateMs: t1 - t0, readMs: t2 - t1, decodeMs: t3 - t2, strokesMs: null, strokeCount: null}};
}

/** An element's drawn width in page pixels, from its `thickness` (seen on every element on the device, 2026-12-11), or undefined. */
function strokeWidthPx(el: Record<string, any>): number | undefined {
  const t = typeof el?.thickness === 'number' ? el.thickness : typeof el?.geometry?.penWidth === 'number' ? el.geometry.penWidth : undefined;
  return t !== undefined && t > 0 ? t / PEN_UNITS_PER_PX : undefined;
}

/**
 * Every stroke and straight line on the ticked layers of the page, except the lassoed marks and the plugin's own guides, with
 * its pen colour (white is 254), its drawing order (`numInPage`; the array position when it is missing) and its layer's stack
 * position (0 is the bottom layer, from the shared `stackRanks`), so a lower layer is applied first. Layers that are not
 * ticked add nothing. All ticked layers come from the one `getElements` call.
 */
async function readPageStrokes(page: PageInfo, marks: MarkShape[], layerIds: number[]): Promise<{lines: PageStroke[]; listed: LayerElement[]; perLayer: Map<number, number>}> {
  const layersRes = (await timed('panel: getLayers', () => PluginFileAPI.getLayers(page.filePath, page.page))) as ApiResponse<Layer[]>;
  const guides = layersRes?.success && Array.isArray(layersRes.result) ? chooseGuidesLayer(layersRes.result) : {layerId: -2, exists: false};
  const listed = (await timed('panel: getElements', () => PluginFileAPI.getElements(page.page, page.filePath))) as ApiResponse<Record<string, any>[]>;
  if (!listed?.success || !Array.isArray(listed.result)) {
    throw new Error('getElements failed: ' + describeError(listed));
  }
  const ticked = new Set(layerIds);
  const ranks = layersRes?.success && Array.isArray(layersRes.result) ? stackRanks(layersRes.result.map(l => ({name: l.name, layerId: l.layerId}))) : new Map<number, number>();
  const perLayer = new Map<number, number>();
  const lines: PageStroke[] = [];
  for (const [index, el] of listed.result.entries()) {
    const order = typeof el?.numInPage === 'number' ? el.numInPage : index;
    const kind = pageStrokeKind(el, ticked, guides.exists ? guides.layerId : null, marks as {points?: Point[] | null}[]);
    if (kind === 'skip') {
      continue;
    }
    const layer = ranks.get(el.layerNum) ?? 0;
    if (kind === 'line') {
      lines.push({points: el.geometry.points as Point[], white: el.geometry.penColor === PEN_COLOR.white, order, straight: true, widthPx: strokeWidthPx(el), layer});
      perLayer.set(el.layerNum, (perLayer.get(el.layerNum) ?? 0) + 1);
      continue;
    }
    const acc = el?.stroke?.points;
    if (acc && typeof acc.size === 'function') {
      const n = await acc.size();
      if (n > 0) {
        lines.push({points: (await acc.getRange(0, n)) as Point[], white: el.stroke?.penColor === PEN_COLOR.white, order, straight: false, widthPx: strokeWidthPx(el), layer});
        perLayer.set(el.layerNum, (perLayer.get(el.layerNum) ?? 0) + 1);
      }
    }
  }
  return {lines, listed: listed.result as LayerElement[], perLayer};
}

export type RegionTarget = {region: CellGrid; bounds: Rect};

/**
 * Finds the template box that holds the marks: reads the template (saving the note first), flood-fills the ink map from
 * the marks' centre, after applying the chosen layer's straight lines and white strokes to the ink map. Never throws for
 * a read failure: it answers with no target and a sentence, and the guides then cover the page.
 */
export async function prepareTemplateRegion(
  page: PageInfo,
  centre: Point | null,
  marks: MarkShape[],
  sources: PanelSources,
  onReading?: () => void,
): Promise<{target: RegionTarget | null; timings: TemplateTimings | null; notes: string[]; listed?: LayerElement[]}> {
  if (!sources.template && sources.layers.length === 0) {
    // Nothing ticked: the template is not read, and the guides fill the page.
    return {target: null, timings: null, notes: []};
  }
  if (!isNoteFile(page.filePath)) {
    return {target: null, timings: null, notes: ['PDF: no template, so the guides cover the page.']};
  }
  if (!centre) {
    return {target: null, timings: null, notes: ['No marks to start from, so the guides cover the page.']};
  }
  const notes: string[] = [];
  let timings: TemplateTimings | null = null;
  // The template's ink when it is ticked; unticked, it is never read and the walls start from an empty page.
  let map: CellGrid | null = null;
  try {
    await timed('panel: save note', () => saveNote());
    if (sources.template) {
      const read = await timed('panel: template', () => readTemplateInkMap(page, onReading));
      timings = read.timings;
      if (Math.abs(read.map.width - page.size.width) > 1 || Math.abs(read.map.height - page.size.height) > 1) {
        return {target: null, timings, notes: ['The template picture is not the size of the page, so the guides cover the page.']};
      }
      map = read.map;
    }
  } catch (e) {
    return {target: null, timings: null, notes: ['Could not read the template, so the guides cover the page. ' + (e as Error).message]};
  }
  // The page as it looks: the template's ink, then the strokes from the bottom layer up, each layer in drawing order (dark adds walls, white clears them).
  let walls: CellGrid = map ?? emptyGrid(page.size, CELL);
  let darkCount = 0;
  let whiteCount = 0;
  let listed: LayerElement[] | undefined;
  const t = Date.now();
  try {
    if (sources.layers.length > 0) {
      say('strokes', 'Reading the strokes on ' + sources.layers.map(l => l.name).join(', '), undefined, 6.5);
      const read = await timed('panel: read strokes', () => readPageStrokes(page, marks, sources.layers.map(l => l.layerId)));
      const strokes = read.lines;
      listed = read.listed;
      darkCount = strokes.filter(s => !s.white && s.straight).length;
      whiteCount = strokes.filter(s => s.white).length;
      say('panel', 'Finding the panel', undefined, 1);
      const entries: WallEntry[] = strokes.map((stroke, ref) => ({stroke, ref}));
      walls = await timed('panel: apply strokes', async () => wallsFromEntries(map, page.size, entries, new Set<number>()));
      console.log(
        'PGTIME panel: sources ' + (sources.template ? 'template, ' : '') + sources.layers.map(l => l.name).join(', ') + '; strokes per layer ' +
          sources.layers.map(l => l.name + ' ' + (read.perLayer.get(l.layerId) ?? 0)).join(', '),
      );
      if (timings) {
        timings = {...timings, strokesMs: Date.now() - t, strokeCount: strokes.length};
      }
    }
  } catch (e) {
    notes.push('Could not read the strokes on the page, so the panel comes from ' + (map ? 'the template alone' : 'an empty page') + '. ' + (e as Error).message);
  }
  // The shared search: flood fill from the marks' centre, the whole-page test, then ink that closes nothing off joins the panel.
  const found = await timed('panel: find panel', async () => findPanel(walls, centre));
  if (found.kind === 'none') {
    return {
      target: null,
      timings,
      notes: [...notes, found.reason === 'whole-page' ? 'No panel around the marks, so the guides cover the page.' : 'The marks are not inside a panel, so the guides cover the page.'],
      listed,
    };
  }
  const {region, bounds} = found;
  notes.push(panelSentence(bounds, darkCount, whiteCount, sources));
  return {target: {region, bounds}, timings, notes, listed};
}


/** Frees the device's copy of each lasso element: recycle() where an element has it, else recycleElement with its uuid. Changes nothing in the note. */
async function releaseLassoElements(elements: Record<string, any>[]): Promise<void> {
  for (const el of elements) {
    try {
      if (typeof el?.recycle === 'function') {
        await el.recycle();
      } else if (typeof el?.uuid === 'string' && el.uuid !== '') {
        PluginCommAPI.recycleElement(el.uuid);
      }
    } catch {
      // a copy that cannot be freed does no harm to the note
    }
  }
}

/**
 * Reads the lasso as marks, without the plugin's own guides (TASK-0078). The shapes come from getLassoGeometries and the
 * tags from getLassoElements (`lassoMarks`, in plan.ts, does the matching). When getLassoElements fails the geometries are
 * used alone, so only guides in the guide pen are left out, and the device log says so. When getLassoGeometries fails and
 * getLassoElements works, the shapes come from the type 700 elements. When both fail, the read stops with an error.
 * Every lasso element is released afterwards. The device log gets the time getLassoElements took.
 */
export async function readLassoShapes(): Promise<MarkShape[]> {
  await ensurePermission(FILE_READ);
  const geo = (await PluginCommAPI.getLassoGeometries()) as ApiResponse<MarkShape[]>;
  const geometries = geo?.success ? (Array.isArray(geo.result) ? geo.result : []) : null;
  const t0 = Date.now();
  let res: ApiResponse<Record<string, any>[]> | null = null;
  try {
    res = (await PluginCommAPI.getLassoElements()) as ApiResponse<Record<string, any>[]>;
  } catch (e) {
    console.log('PGLOG lasso: getLassoElements threw: ' + (e instanceof Error ? e.message : String(e)));
  }
  const elements = res?.success && Array.isArray(res.result) ? res.result : null;
  if (!elements) {
    console.log('PGLOG lasso: getLassoElements failed (' + (res ? describeError(res) : 'no response') + '), so the marks come from the geometries alone');
    if (!geometries) {
      throw new Error('getLassoGeometries failed: ' + describeError(geo));
    }
    return geometries;
  }
  try {
    const found = lassoMarks(geometries, elements);
    console.log('PGLOG lasso: ' + elements.length + ' elements in ' + (Date.now() - t0) + ' ms, ' + found.tagged + ' with the pg1 tag left out; ' + found.shapes.length + ' shapes from ' + found.how);
    return found.shapes;
  } finally {
    await releaseLassoElements(elements);
  }
}

/** A real-time recognition note has no layers; the device refuses getLayers on it with code 804. */
function isRecognitionNote(res: ApiResponse<unknown> | null | undefined): boolean {
  return !!res && !res.success && Number(res.error?.code) === RECOGNITION_NOTE_ERROR_CODE;
}

export function describeError(res: ApiResponse<unknown> | null | undefined): string {
  if (!res) {
    return 'no response';
  }
  if (res.error) {
    return `${res.error.message ?? 'unknown error'} (code ${res.error.code ?? '?'})`;
  }
  return `unexpected result ${JSON.stringify(res.result)}`;
}
