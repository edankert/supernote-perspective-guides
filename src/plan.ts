/**
 * Small pure decisions the plugin screen and the device layer share. Nothing here imports sn-plugin-lib.
 */
import {isPluginGuide, type MarkShape, type MarksResult} from './marks';
import {cutPolyline, cutSegment, type CellGrid} from './pixels';
import {fitView, isVerticalPoint, type TwoPointsChoice} from './guides';
import {pageRect, type Point, type Rect, type Segment, type Size} from './perspective';

/** The layer the plugin draws on. */
export const GUIDES_LAYER_NAME = 'Guides';

export type Layer = {name: string; layerId: number; isVisible?: boolean; isCurrentLayer?: boolean};

/** The layer to draw on: the existing one named "Guides", or a new id one above the highest id the page has (at least 0). */
export function chooseGuidesLayer(layers: Layer[]): {layerId: number; exists: boolean} {
  const found = layers.find(l => l.name === GUIDES_LAYER_NAME);
  if (found) {
    return {layerId: found.layerId, exists: true};
  }
  const highest = layers.reduce((m, l) => Math.max(m, l.layerId), -1);
  return {layerId: highest + 1, exists: false};
}

/** Where to draw: each panel, or the whole page when the lasso held no panel. */
export function targetRects(panels: Rect[], page: Size): Rect[] {
  return panels.length > 0 ? panels : [pageRect(page)];
}

/** How a box's vanishing points sit against the page, for example ", both off the page". */
function pageClause(points: Point[], page: Size): string {
  const off = points.filter(q => q.x < 0 || q.y < 0 || q.x > page.width || q.y > page.height).length;
  if (off === points.length) {
    return points.length === 1 ? ', off the page' : points.length === 2 ? ', both off the page' : ', all off the page';
  }
  return off === 0 ? ', all on the page' : `, ${off} off the page`;
}

const plural = (n: number, one: string, many: string): string => `${n} ${n === 1 ? one : many}`;

/**
 * What the screen shows after reading the lasso, for example "A box: 2 vanishing points, both off the page. Panel 800 × 600 px."
 * With the page size it also says which points are off the page.
 */
export function describeMarks(result: MarksResult, page?: Size): string {
  if (result.kind === 'error') {
    return result.message;
  }
  const panelText = (panels: Rect[]): string =>
    panels.length === 0
      ? 'No panel: drawing on the whole page.'
      : panels
          .map(p => `Panel ${Math.round(p.right - p.left)} × ${Math.round(p.bottom - p.top)} px.`)
          .join(' ');
  const boxes = result.boxes ?? [];
  const boxPoints = boxes.reduce((n, q) => n + q.length, 0);
  const others = result.points.length - boxPoints;
  const parts: string[] = boxes.map(
    q => `A box: ${plural(q.length, 'vanishing point', 'vanishing points')}${page && q.length > 0 ? pageClause(q, page) : ''}.`,
  );
  if (boxes.length === 0 || others > 0) {
    parts.push(`${boxes.length > 0 ? 'Other marks: ' : 'Found '}${plural(others, 'vanishing point', 'vanishing points')}.`);
  }
  if (result.leftOut) {
    parts.push(
      `${plural(result.leftOut, 'line was', 'lines were')} left out because ${result.leftOut === 1 ? 'it fits' : 'they fit'} no mark. Draw a box in perspective instead of loose lines.`,
    );
  }
  if (result.circle) {
    parts.push(`A large circle (radius ${Math.round(result.circle.radius)} px) sets the fish-eye circle for Lines: Curved.`);
  }
  parts.push(panelText(result.panels));
  return parts.join(' ');
}

/** How far outside a panel's edge, in page pixels, a guide's end point may sit and still count as inside it. */
export const PANEL_TOLERANCE_PX = 5;

/** The part of a device element this module reads. Extra fields are allowed; any of these may be missing. */
export type LayerElement = {
  layerNum?: number;
  numInPage?: number;
  geometry?: {points?: {x: number; y: number}[] | null} | null;
};

/**
 * The `numInPage` of each element on the given layer whose straight line lies inside one of the rects: every end
 * point within the rect, give or take `tolerance`. Elements with no layer, no index, no geometry or fewer than two
 * points are left alone, so a surprise from the device never deletes something it should not.
 */
export function elementsInsideRects(
  elements: LayerElement[],
  layerId: number,
  rects: Rect[],
  tolerance: number = PANEL_TOLERANCE_PX,
): number[] {
  const found: number[] = [];
  for (const el of elements) {
    const pts = el?.geometry?.points;
    if (el?.layerNum !== layerId || typeof el.numInPage !== 'number' || !Array.isArray(pts) || pts.length < 2) {
      continue;
    }
    const inside = rects.some(r =>
      pts.every(
        p =>
          p.x >= r.left - tolerance &&
          p.x <= r.right + tolerance &&
          p.y >= r.top - tolerance &&
          p.y <= r.bottom + tolerance,
      ),
    );
    if (inside) {
      found.push(el.numInPage);
    }
  }
  return found;
}

/** True for a Supernote note (layers, save and reload apply); false for a PDF or other document. */
export function isNoteFile(filePath: string): boolean {
  return filePath.toLowerCase().endsWith('.note');
}

/** What the "Stop at" setting means. */
export type StopAt = 'template' | 'all';
export const STOP_AT_CHOICES: {value: StopAt; label: string}[] = [
  {value: 'template', label: 'Template lines'},
  {value: 'all', label: 'All layers below'},
];

/** The "Lines" choice on the guides screen. */
export type LinesChoice = 'straight' | 'curved';
export const LINES_CHOICES: {value: LinesChoice; label: string}[] = [
  {value: 'straight', label: 'Straight'},
  {value: 'curved', label: 'Curved'},
];
/** The "Spokes" choice shown for fish-eye guides. */
export type SpokesChoice = 'straight' | 'bent';
export const SPOKES_CHOICES: {value: SpokesChoice; label: string}[] = [
  {value: 'straight', label: 'Straight'},
  {value: 'bent', label: 'Bent'},
];

/** The "Two points" choice shown for Curved with two points that are not from a box. */
export const TWO_POINTS_CHOICES: {value: TwoPointsChoice; label: string}[] = [
  {value: 'directions', label: 'Two directions'},
  {value: 'ends', label: 'Both ends'},
];

/** What the screen says when Curved is chosen and the marks give neither one point nor two level points. */
export const CURVED_NEEDS_MESSAGE =
  'Curved guides need one point (fish-eye), two points on a horizon, or three points (a box or crosses). Choose Lines: Straight, or change the marks.';

/** What the screen says when three points have a right or blunt angle, so no box with square corners made them. */
export const NOT_A_BOX_MESSAGE = "These three points cannot be the corners of a square box; check the box's lines";

/** Which choices the guides screen shows and whether "Draw" is enabled, for the marks' points and the "Lines" choice. */
export type GuidesScreenState = {showSpokes: boolean; showTwoPoints: boolean; showVerticals: boolean; canDraw: boolean; message: string | null};

/**
 * The screen's state. `rect` is the panel (or the page) the guides will fill; it tells a level point from a vertical one.
 * "Two points" shows only for Curved with exactly two level points that are not from a box; "Both ends" is the four-point grid.
 */
export function guidesScreenState(points: Point[], rect: Rect, lines: LinesChoice, fromBox: boolean = false): GuidesScreenState {
  if (lines === 'straight') {
    return {showSpokes: false, showTwoPoints: false, showVerticals: true, canDraw: true, message: null};
  }
  if (points.length === 3) {
    const ok = fitView(points, rect) !== null;
    return {showSpokes: false, showTwoPoints: false, showVerticals: false, canDraw: ok, message: ok ? null : NOT_A_BOX_MESSAGE};
  }
  const fishEye = points.length === 1;
  const twoLevel = points.length === 2 && points.every(q => !isVerticalPoint(rect, q));
  const ok = fishEye || (twoLevel && (!fromBox || fitView(points, rect) !== null));
  return {showSpokes: fishEye, showTwoPoints: twoLevel && !fromBox, showVerticals: false, canDraw: ok, message: ok ? null : CURVED_NEEDS_MESSAGE};
}

/** What curved guides are drawn from: the points, the panels, and a large circle if the selection held one. */
export type GuidesInput = {points: Point[]; panels: Rect[]; circle: {centre: Point; radius: number} | null; fromBox: boolean};

/**
 * The marks as input for the guides. A lone large circle is an "error" result (it makes no vanishing point); with
 * Curved chosen it is enough for fish-eye, so it becomes one point at its centre. Null when nothing can be drawn.
 */
export function guidesInput(marks: MarksResult, lines: LinesChoice): GuidesInput | null {
  if (marks.kind === 'ok') {
    const boxPoints = (marks.boxes ?? []).reduce((n, b) => n + b.length, 0);
    return {points: marks.points, panels: marks.panels, circle: marks.circle ?? null, fromBox: boxPoints > 0 && boxPoints === marks.points.length};
  }
  if (lines === 'curved' && marks.circle) {
    return {points: [marks.circle.centre], panels: marks.panels ?? [], circle: marks.circle, fromBox: false};
  }
  return null;
}

/** The middle of the bounding box of the selected marks (the plugin's own guides do not count); null when there are none. */
export function markCentre(shapes: MarkShape[]): Point | null {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const s of shapes) {
    if (isPluginGuide(s)) {
      continue;
    }
    // Every stored shape carries ellipseCenterPoint, set to (0, 0) on a straight line (seen on the device, 2026-12-10),
    // so only a circle or ellipse contributes its centre.
    const isRound = /circle|ellipse/i.test(s.type);
    const pts = [...(s.points ?? []), ...(isRound && s.ellipseCenterPoint ? [s.ellipseCenterPoint] : [])];
    for (const p of pts) {
      xs.push(p.x);
      ys.push(p.y);
    }
  }
  if (xs.length === 0) {
    return null;
  }
  return {x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2};
}

/** A key for a straight line's two end points, whichever way round and to the nearest pixel, to tell the marks from other lines. */
export function lineKey(points: Point[]): string {
  return points
    .map(p => Math.round(p.x) + ',' + Math.round(p.y))
    .sort()
    .join('|');
}

/** Cuts every curve to the region and the strokes, splitting it where it meets one; pieces under about 20 px are dropped. */
export function cutCurves(curves: Point[][], region: CellGrid, blocked: Uint8Array | null): Point[][] {
  return curves.flatMap(c => cutPolyline(c, region, blocked));
}

/** Cuts every guide line to the region and the strokes; lines that never enter the region are dropped. */
export function cutGuides(segments: Segment[], points: Point[], region: CellGrid, blocked: Uint8Array | null): Segment[] {
  const out: Segment[] = [];
  for (const s of segments) {
    const cut = cutSegment(s, region, blocked, points);
    if (cut) {
      out.push(cut);
    }
  }
  return out;
}
