/**
 * Panels on the page, shared by the plugins that pick a panel with a tap. Pure: no device calls and no plugin names, so
 * the same file serves each plugin unchanged. Coordinates are page pixels (origin top left, y down).
 *
 * The parts: the choices on the "Panel layers" list and their ticks; which element on the page is a wall; the walls built
 * from the template and the strokes; crosses (two short straight lines that cross, which a user draws as a mark); and the
 * panel that a tap is in.
 */
import type {Point, Rect, Size} from './geometry';
import {CELL, applyPageStrokes, cellIn, cellOf, emptyGrid, fillInkIslands, floodFill, nearestEmptyCell, regionBounds, regionRectangles, touchesAllEdges, type CellGrid, type PageStroke} from './pixels';

// ---- Layers and the ticks on them ----------------------------------------------------------------------------------------

/** A layer of the page, as far as this module reads it. */
export type PanelLayer = {name: string; layerId: number};

/** The background (template) layer's id on the device; it is never a choice on the list. */
export const BACKGROUND_LAYER_ID = -1;
/** The label of the template row, which is the page's background layer. */
export const TEMPLATE_LABEL = 'Background Layer';
/** The text for a set with nothing ticked. */
export const NO_SOURCES_LABEL = 'None';
/** A summary longer than this many characters is shortened to the first name and a count of the rest. */
export const SUMMARY_MAX = 40;
/** The layer the panel lines usually sit on: it starts ticked when the page has it. */
export const MAIN_LAYER_NAME = 'Main Layer';
/** The id of the main layer, used when no layer has the name MAIN_LAYER_NAME. */
export const MAIN_LAYER_ID = 0;
/** Layers that also start ticked, by name, when the page has them. */
export const STARTING_NAMES: string[] = ['Panels'];

/**
 * The ticks: whether the template (Background Layer) is ticked, and which layers are ticked. Nothing ticked means there
 * are no panel edges. The layers are kept in the order of the list (top layer first).
 */
export type PanelSources = {template: boolean; layers: PanelLayer[]};

/** One row of the "Panel layers" list: the template, or a layer. */
export type PanelChoice = {kind: 'template'} | {kind: 'layer'; name: string; layerId: number};

/** The rows of the list, top first: the layers the page has (without the hidden ones), then the template. */
export function panelChoices(layers: PanelLayer[], hidden: {layerIds: number[]; names: string[]}): PanelChoice[] {
  const rows: PanelChoice[] = layers
    .filter(l => l.layerId !== BACKGROUND_LAYER_ID && !hidden.layerIds.includes(l.layerId) && !hidden.names.includes(l.name))
    .map(l => ({kind: 'layer' as const, name: l.name, layerId: l.layerId}));
  return [...rows, {kind: 'template'}];
}

/** A key that tells the rows apart: 'template', or the layer's id. */
export function choiceKey(choice: PanelChoice): string {
  return choice.kind === 'template' ? 'template' : 'layer:' + choice.layerId;
}

/** The words on a row: "Background Layer" for the template, else the layer's name. */
export function choiceLabel(choice: PanelChoice): string {
  return choice.kind === 'template' ? TEMPLATE_LABEL : choice.name;
}

/** True when the row is ticked in the set. */
export function isTicked(sources: PanelSources, choice: PanelChoice): boolean {
  return choice.kind === 'template' ? sources.template : sources.layers.some(l => l.layerId === choice.layerId);
}

/** Turns one row on or off. The layers stay in the order of `choices`, so the list reads the same way up. */
export function toggleChoice(sources: PanelSources, choice: PanelChoice, choices: PanelChoice[]): PanelSources {
  if (choice.kind === 'template') {
    return {template: !sources.template, layers: sources.layers};
  }
  const on = sources.layers.some(l => l.layerId === choice.layerId);
  const layers = on
    ? sources.layers.filter(l => l.layerId !== choice.layerId)
    : [...sources.layers, {name: choice.name, layerId: choice.layerId}];
  const place = (l: PanelLayer) => choices.findIndex(c => c.kind === 'layer' && c.layerId === l.layerId);
  return {template: sources.template, layers: [...layers].sort((a, b) => place(a) - place(b))};
}

/**
 * The ticks a page starts with: the template, the main layer (by name, else the layer with id 0) and any layer named in
 * STARTING_NAMES. A page with none of those starts with the template alone.
 */
export function startingSources(choices: PanelChoice[]): PanelSources {
  const layers = choices.filter((c): c is Extract<PanelChoice, {kind: 'layer'}> => c.kind === 'layer');
  const main = layers.find(c => c.name === MAIN_LAYER_NAME) ?? layers.find(c => c.layerId === MAIN_LAYER_ID);
  const ticked = layers.filter(c => c === main || STARTING_NAMES.includes(c.name));
  return {template: true, layers: ticked.map(c => ({name: c.name, layerId: c.layerId}))};
}

/**
 * The ticks to show when the page opens again: the template tick, and the layers that were ticked before, found by name
 * (layer ids can change). When the remembered ticks leave nothing on although something was ticked, the starting ticks are
 * used. A remembered set with nothing ticked stays empty, because that is what the user chose.
 */
export function sourcesAfterRemember(choices: PanelChoice[], remembered: PanelSources | null, starting: PanelSources): PanelSources {
  if (!remembered) {
    return starting;
  }
  const names = remembered.layers.map(l => l.name);
  const layers = choices
    .filter((c): c is Extract<PanelChoice, {kind: 'layer'}> => c.kind === 'layer' && names.includes(c.name))
    .map(c => ({name: c.name, layerId: c.layerId}));
  const hadSomething = remembered.template || remembered.layers.length > 0;
  if (!remembered.template && layers.length === 0 && hadSomething) {
    return starting;
  }
  return {template: remembered.template, layers};
}

/** The one-line summary of the ticks: "None", "Background Layer", "Background Layer, Main Layer", or the first name and a count. */
export function sourcesSummary(sources: PanelSources): string {
  const names = [...(sources.template ? [TEMPLATE_LABEL] : []), ...sources.layers.map(l => l.name)];
  if (names.length === 0) {
    return NO_SOURCES_LABEL;
  }
  const full = names.join(', ');
  if (full.length <= SUMMARY_MAX) {
    return full;
  }
  const rest = names.length - 1;
  return `${names[0]} + ${rest} ${rest === 1 ? 'layer' : 'layers'}`;
}

/**
 * The stack position of each layer, bottom first: 0 is the bottom layer. `layers` is in the device's order (top first); the
 * background layer is left out.
 */
export function stackRanks(layers: PanelLayer[]): Map<number, number> {
  const pickable = layers.filter(l => l.layerId !== BACKGROUND_LAYER_ID);
  const ranks = new Map<number, number>();
  pickable.forEach((l, i) => ranks.set(l.layerId, pickable.length - 1 - i));
  return ranks;
}

// ---- Which element is a wall ---------------------------------------------------------------------------------------------

/** The pen colour the device gives white strokes (an eraser stroke). */
export const WHITE_PEN = 254;
/** The tag mark of a panel border drawn by a panel plugin: its letters and a format number, such as `cp1`. */
export const PANEL_BORDER_MARK = /^cp[0-9]+$/;

/** The part of a device element this module reads. Any field may be missing. */
export type PanelElement = {
  layerNum?: number;
  numInPage?: number;
  userData?: unknown;
  geometry?: {points?: {x: number; y: number}[] | null; penColor?: number; penWidth?: number} | null;
  stroke?: {penColor?: number} | null;
  thickness?: number;
};

/** The mark of a tag in an element's `userData` (the text before the first "|"), or null when the text is not a tag. */
export function tagMarkOf(userData: unknown): string | null {
  if (typeof userData !== 'string') {
    return null;
  }
  const [mark, id, part] = userData.split('|');
  return /^[a-z]+[0-9]+$/.test(mark ?? '') && !!id && !!part ? mark : null;
}

/**
 * What an element does to the walls. 'line': a straight line on a ticked layer, dark (a wall) or white (clears walls).
 * 'white-stroke': a white freehand stroke on a ticked layer, which clears walls. 'skip': everything else. Skipped are
 * elements on a layer that is not ticked, anything on the guides layer, a dark freehand stroke (never a wall), and a line
 * tagged by any plugin, except a panel border (`cp` and digits), which is a wall. A guide tag (`cg`, `fg`, `tf`, `pg`,
 * `tone-fill`) is never a wall.
 */
export function wallKind(el: PanelElement | null | undefined, ticked: ReadonlySet<number>, guidesLayerId: number | null): 'line' | 'white-stroke' | 'skip' {
  if (!el || typeof el.layerNum !== 'number' || !ticked.has(el.layerNum) || el.layerNum === guidesLayerId) {
    return 'skip';
  }
  const mark = tagMarkOf(el.userData);
  const tagged = mark !== null || el.userData === 'tone-fill';
  if (tagged && !(mark !== null && PANEL_BORDER_MARK.test(mark))) {
    return 'skip';
  }
  const pts = el.geometry?.points;
  if (Array.isArray(pts) && pts.length >= 2) {
    return 'line';
  }
  return el.stroke?.penColor === WHITE_PEN ? 'white-stroke' : 'skip';
}

/** A stroke with the element it came from: `ref` is the element's position in the page's list, used to take it out. */
export type WallEntry = {stroke: PageStroke; ref: number};

/**
 * The walls: the template's ink (or nothing, when there is no template), then the strokes applied bottom layer first and by
 * drawing order within a layer. Entries whose `ref` is in `taken` are left out, which is how a cross's lines are kept
 * from being walls.
 */
export function wallsFromEntries(template: CellGrid | null, page: Size, entries: WallEntry[], taken: ReadonlySet<number>): CellGrid {
  const strokes = entries.filter(e => !taken.has(e.ref)).map(e => e.stroke);
  return applyPageStrokes(template ?? emptyGrid(page, CELL), strokes).walls;
}

// ---- Crosses ------------------------------------------------------------------------------------------------------------

/** A straight line on the page: its two ends, and the `ref` of the element it came from. */
export type StraightLine = {a: Point; b: Point; ref: number};
/** A cross: two straight lines that cross inside both, and where they cross. */
export type Cross = {centre: Point; refs: [number, number]};

/** A cross's lines are at most this long, in page pixels. */
export const CROSS_MAX_PX = 250;
/** A cross's lines are at least this long, in page pixels. */
export const CROSS_MIN_PX = 30;
/** Where two lines of a cross must cross, as shares of each line's length: at least LOW and at most HIGH. */
export const CROSS_SHARE_LOW = 0.25;
export const CROSS_SHARE_HIGH = 0.75;

const cross2 = (u: Point, v: Point) => u.x * v.y - u.y * v.x;
const distance = (p: Point, q: Point) => Math.hypot(q.x - p.x, q.y - p.y);

/**
 * The crosses among straight lines: every pair of lines, each between CROSS_MIN_PX and CROSS_MAX_PX long, that cross where
 * each line is between CROSS_SHARE_LOW and CROSS_SHARE_HIGH of its own length. Parallel lines never cross.
 */
export function findCrosses(lines: StraightLine[]): Cross[] {
  const short = lines.filter(l => {
    const len = distance(l.a, l.b);
    return len >= CROSS_MIN_PX && len <= CROSS_MAX_PX;
  });
  const out: Cross[] = [];
  for (let i = 0; i < short.length; i++) {
    for (let j = i + 1; j < short.length; j++) {
      const A = short[i];
      const B = short[j];
      const r = {x: A.b.x - A.a.x, y: A.b.y - A.a.y};
      const s = {x: B.b.x - B.a.x, y: B.b.y - B.a.y};
      const qp = {x: B.a.x - A.a.x, y: B.a.y - A.a.y};
      const d = cross2(r, s);
      if (Math.abs(d) < 1e-9) {
        continue;
      }
      const t = cross2(qp, s) / d;
      const u = cross2(qp, r) / d;
      const inside = (k: number) => k >= CROSS_SHARE_LOW && k <= CROSS_SHARE_HIGH;
      if (inside(t) && inside(u)) {
        out.push({centre: {x: A.a.x + t * r.x, y: A.a.y + t * r.y}, refs: [A.ref, B.ref]});
      }
    }
  }
  return out;
}

/** The refs of every line that belongs to a cross: they are taken out of the walls. */
export function crossRefs(crosses: Cross[]): Set<number> {
  return new Set(crosses.flatMap(c => c.refs));
}

// ---- The panel a tap is in -----------------------------------------------------------------------------------------------

/** The panel a tap found: its cells, its bounds, and its cells merged into a few rectangles for shading. */
export type PanelFind = FoundPanel | {kind: 'none'; reason: 'off-page' | 'no-empty' | 'whole-page'};
type FoundPanel = {kind: 'panel'; region: CellGrid; bounds: Rect; rects: Rect[]};

/** The panels found so far in each set of walls. */
const foundPanels = new WeakMap<CellGrid, FoundPanel[]>();

/**
 * The panel at a page point. The point's cell (or the nearest empty cell, when the point is on a wall) is flood-filled
 * through empty cells, then the ink that closes nothing off is filled in. A region that reaches all four edges of the page
 * is not a panel: the answer is 'whole-page'. Nothing is found off the page or where no empty cell lies near. The panels
 * found are kept for as long as the same walls are used, so a second tap in a panel needs no search.
 */
export function findPanel(walls: CellGrid, p: Point): PanelFind {
  const start = cellOf(walls, p);
  if (!start) {
    return {kind: 'none', reason: 'off-page'};
  }
  const known = foundPanels.get(walls) ?? [];
  const hit = known.find(f => cellIn(f.region, p));
  if (hit) {
    return hit;
  }
  const open = nearestEmptyCell(walls, start);
  if (!open) {
    return {kind: 'none', reason: 'no-empty'};
  }
  const flooded = floodFill(walls, open);
  if (touchesAllEdges(flooded)) {
    return {kind: 'none', reason: 'whole-page'};
  }
  const region = fillInkIslands(flooded, walls);
  const bounds = regionBounds(region);
  if (!bounds) {
    return {kind: 'none', reason: 'no-empty'};
  }
  const found: FoundPanel = {kind: 'panel', region, bounds, rects: regionRectangles(region)};
  foundPanels.set(walls, [...known, found]);
  return found;
}

/** True when the panel at a page point was found before with these walls, so `findPanel` answers it with no search. */
export function panelIsKnown(walls: CellGrid, p: Point): boolean {
  return (foundPanels.get(walls) ?? []).some(f => cellIn(f.region, p));
}

/** A picked panel: the tap that was made (its page point), and the panel it is in. */
export type PickedPanel = {point: Point; region: CellGrid | null; bounds: Rect; rects: Rect[]};

/**
 * The panels for the picks, looked up again from the walls. Two picks in one panel become one panel. A pick whose point is in
 * no panel now is listed in `dropped` by its index in `points`.
 */
export function resolvePicks(walls: CellGrid, points: Point[]): {panels: PickedPanel[]; dropped: number[]} {
  const panels: PickedPanel[] = [];
  const dropped: number[] = [];
  points.forEach((p, i) => {
    const found = findPanel(walls, p);
    if (found.kind === 'none') {
      dropped.push(i);
      return;
    }
    const same = panels.some(q => (q.region !== null && cellIn(q.region, p)) || cellIn(found.region, q.point));
    if (!same) {
      panels.push({point: p, region: found.region, bounds: found.bounds, rects: found.rects});
    }
  });
  return {panels, dropped};
}

/**
 * A tap on the picture. A tap on a panel that is already picked removes its pick; a tap on another panel adds one. A tap in
 * no panel changes nothing, and `outcome` says why.
 */
export function togglePick(walls: CellGrid, points: Point[], p: Point): {points: Point[]; outcome: 'added' | 'removed' | 'off-page' | 'no-empty' | 'whole-page'} {
  const found = findPanel(walls, p);
  if (found.kind === 'none') {
    return {points, outcome: found.reason};
  }
  if (points.some(q => cellIn(found.region, q))) {
    return {points: points.filter(q => !cellIn(found.region, q)), outcome: 'removed'};
  }
  return {points: [...points, p], outcome: 'added'};
}

/**
 * One element of the page as the device gave it, with its points read: a straight line's two points, or a freehand
 * stroke's points. `ref` is its position in the page's list.
 */
export type ReadElement = {ref: number; el: PanelElement; points: Point[] | null; white: boolean; order: number; straight: boolean; widthPx?: number};

/**
 * The walls and the crosses for the ticks now. Elements that are walls (see `wallKind`) become entries, each with its
 * stack rank; the straight lines among them are looked for crosses. The lines of a cross are not walls.
 */
export function wallsAndCrosses(
  template: CellGrid | null,
  page: Size,
  elements: ReadElement[],
  ticked: ReadonlySet<number>,
  guidesLayerId: number | null,
  ranks: Map<number, number>,
  allLayerIds: ReadonlySet<number>,
): {walls: CellGrid; crosses: Cross[]} {
  const entries: WallEntry[] = [];
  const lines: StraightLine[] = [];
  for (const r of elements) {
    // A cross is the user's own two dark lines, on any layer except the guides layer, ticked or not; a wall needs a ticked layer.
    if (r.straight && !r.white && r.points && r.points.length >= 2 && tagMarkOf(r.el.userData) === null && wallKind(r.el, allLayerIds, guidesLayerId) === 'line') {
      lines.push({a: r.points[0], b: r.points[r.points.length - 1], ref: r.ref});
    }
    const kind = wallKind(r.el, ticked, guidesLayerId);
    if (kind === 'skip' || !r.points || r.points.length < 2) {
      continue;
    }
    const layer = typeof r.el.layerNum === 'number' ? ranks.get(r.el.layerNum) : undefined;
    entries.push({stroke: {points: r.points, white: r.white, order: r.order, straight: r.straight, widthPx: r.widthPx, layer}, ref: r.ref});
  }
  const crosses = findCrosses(lines);
  const walls = wallsFromEntries(template, page, entries, crossRefs(crosses));
  return {walls, crosses};
}

/** The crosses whose centre lies in a panel's cells. */
export function crossesIn(crosses: Cross[], region: CellGrid): Cross[] {
  return crosses.filter(c => cellIn(region, c.centre));
}
