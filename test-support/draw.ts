/**
 * Helpers for the draw tests (FEAT-0011, TASK-0087): what a draw put into the in-memory note, and the geometry to judge it.
 *
 * A "guide" is a straight-line element in the plugin's own pen (width 100 or 200, colour 0, 157 or 201), the pen
 * `isPluginGuide` in `src/marks.ts` recognises. A curve is one such element with many points. Everything is compared with a
 * tolerance in page pixels: the plugin rounds each point to a whole pixel, and a vanishing point far off the page turns a
 * half-pixel error at the end of a line into a few pixels where the lines meet.
 */
import {sdk, type NoteElement, type Pt} from './sdk';
import type {MarkShape} from '../src/marks';

/** The thick horizon's pen units at the default line width, 0.05: the next size up, 0.075 (TASK-0079). */
export const THICK_HORIZON_WIDTH = 144;
export type Guide = {numInPage?: number; layerNum?: number; colour: number; width: number; points: Pt[]};
export type RectPx = {left: number; top: number; right: number; bottom: number};

export function isGuideElement(el: NoteElement): boolean {
  const g = el.geometry;
  return !!g && g.type === 'straightLine' && [100, THICK_HORIZON_WIDTH, 200].includes(g.penWidth as number) && [0, 157, 201].includes(g.penColor as number) && (g.points?.length ?? 0) >= 2;
}

export function toGuide(el: NoteElement): Guide {
  return {numInPage: el.numInPage, layerNum: el.layerNum, colour: el.geometry!.penColor as number, width: el.geometry!.penWidth as number, points: el.geometry!.points as Pt[]};
}

/** Every guide in the note now, on one layer or on all. */
export function noteGuides(layerNum?: number): Guide[] {
  return sdk.note.elements.filter(e => isGuideElement(e) && (layerNum === undefined || e.layerNum === layerNum)).map(toGuide);
}

/** The `numInPage` of every element in the note now. */
export function noteNumbers(): number[] {
  return sdk.note.elements.map(e => e.numInPage as number);
}

/** The elements the last draw handed over (`convertElement2Sticker` in a note, `insertElements` on the old route, or `insertPageElements` in a PDF), as guides. */
export function lastInserted(): Guide[] {
  const call = [...sdk.calls].reverse().find(c => c.name === 'convertElement2Sticker' || c.name === 'insertElements' || c.name === 'insertPageElements');
  if (!call) {
    return [];
  }
  const elements = (call.name === 'insertElements' ? call.args[2] : call.name === 'convertElement2Sticker' ? (call.args[0] as {elements: NoteElement[]}).elements : call.args[0]) as NoteElement[];
  return elements.map(toGuide);
}

/**
 * The element numbers the last removal of old guides took, in the order sent; null when none was made. The removal is a
 * `deleteElements` call or, since TASK-0108, a `deleteLassoElements` call after `lassoElements` selected the old guides.
 */
export function lastDeleted(): number[] | null {
  const index = sdk.calls.map(c => c.name).lastIndexOf('deleteElements');
  const lasso = sdk.lassoDeletions[sdk.lassoDeletions.length - 1];
  if (lasso && lasso.at > index) {
    return lasso.nums;
  }
  return index >= 0 ? (sdk.calls[index].args[2] as number[]) : null;
}

/** Puts lasso shapes into the note as the user's own elements (straight lines in the lasso's pen, strokes as strokes); gives the elements. */
export function putMarksInNote(shapes: MarkShape[], layerNum: number = 0): NoteElement[] {
  return shapes.map(s => {
    const shape = s as MarkShape & {penColor?: number; penWidth?: number};
    if (shape.type === 'straightLine') {
      return sdk.addElement({layerNum, type: 700, thickness: shape.penWidth, geometry: {type: 'straightLine', points: shape.points, penColor: shape.penColor, penWidth: shape.penWidth, penType: 10}});
    }
    return sdk.addElement({layerNum, type: 0, thickness: shape.penWidth, geometry: null, stroke: {penColor: shape.penColor, points: shape.points}});
  });
}

// ---- Geometry ------------------------------------------------------------------------------------------------------

export const distance = (p: Pt, q: Pt): number => Math.hypot(p.x - q.x, p.y - q.y);

/** How far `p` is from the whole line through `a` and `b` (not only the part between them). */
export function distanceToLine(p: Pt, a: Pt, b: Pt): number {
  const len = distance(a, b);
  return len === 0 ? distance(p, a) : Math.abs((b.x - a.x) * (a.y - p.y) - (a.x - p.x) * (b.y - a.y)) / len;
}

/** How far `p` is from the nearest part of the path through `points`. */
export function distanceToPath(p: Pt, points: Pt[]): number {
  let best = Infinity;
  for (let i = 0; i + 1 < points.length; i++) {
    const a = points[i];
    const b = points[i + 1];
    const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len2));
    best = Math.min(best, distance(p, {x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y)}));
  }
  return best;
}

/** True for a two-point guide. */
export const isStraight = (g: Guide): boolean => g.points.length === 2;

/**
 * How far the guide is from going through `p`. For a curve, the nearest distance from the point to the curve. For a straight
 * guide, the line is the one through `p` and the guide's middle, and the miss is the larger distance of the guide's two ends
 * from that line. This way a short guide cut off by the page corner is judged by where its own ends lie (to a pixel or so),
 * not by where an error of half a pixel would put the line ten thousand pixels away.
 */
export function missBy(g: Guide, p: Pt): number {
  if (!isStraight(g)) {
    return distanceToPath(p, g.points);
  }
  const [a, b] = g.points;
  const middle = {x: (a.x + b.x) / 2, y: (a.y + b.y) / 2};
  if (distance(middle, p) < 5) {
    return distanceToLine(p, a, b);
  }
  return Math.max(distanceToLine(a, p, middle), distanceToLine(b, p, middle));
}

/** True when the guide goes through `p` within `tol` pixels, by the measure of `missBy`. */
export function passesThrough(g: Guide, p: Pt, tol: number): boolean {
  return missBy(g, p) <= tol;
}

export const isVertical = (g: Guide, tol: number = 1): boolean => g.points.every(p => Math.abs(p.x - g.points[0].x) <= tol);
export const isHorizontal = (g: Guide, tol: number = 1): boolean => g.points.every(p => Math.abs(p.y - g.points[0].y) <= tol);

/** True when every point of the guide lies inside the rectangle, give or take `tol` pixels. */
export function isInside(g: Guide, r: RectPx, tol: number = 1): boolean {
  return g.points.every(p => p.x >= r.left - tol && p.x <= r.right + tol && p.y >= r.top - tol && p.y <= r.bottom + tol);
}

/** True when the guide lies wholly outside the rectangle's inside (no point inside, give or take `tol`). */
export function isOutside(g: Guide, r: RectPx, tol: number = 1): boolean {
  return g.points.every(p => p.x < r.left + tol || p.x > r.right - tol || p.y < r.top + tol || p.y > r.bottom - tol);
}

/** True when an end of the guide (the first or the last point) lies on an edge of the page, give or take `tol` pixels. */
export function touchesPageEdge(g: Guide, size: {width: number; height: number}, tol: number = 1): boolean {
  const onEdge = (p: Pt) => p.x <= tol || p.y <= tol || p.x >= size.width - tol || p.y >= size.height - tol;
  return onEdge(g.points[0]) || onEdge(g.points[g.points.length - 1]);
}

/** True when both ends of a straight guide lie on an edge of the page (a vertical line, the horizon). */
export function spansPage(g: Guide, size: {width: number; height: number}, tol: number = 1): boolean {
  const onEdge = (p: Pt) => p.x <= tol || p.y <= tol || p.x >= size.width - tol || p.y >= size.height - tol;
  return onEdge(g.points[0]) && onEdge(g.points[g.points.length - 1]);
}

export type Sorted = {
  /** The guides in the horizon's pen: width THICK_HORIZON_WIDTH (a thick horizon). */
  thick: Guide[];
  /** Guides that are exactly vertical (within 1 px) and go through none of the points. */
  verticals: Guide[];
  /** For each point, the other guides that go through it. A guide through two points is listed under both. */
  fans: Guide[][];
  /** Guides that are none of the above. */
  rest: Guide[];
};

/** Sorts guides into the thick horizon, vertical lines and one fan for each point (every fan guide passes within `tol` of its point). */
export function sortGuides(guides: Guide[], points: Pt[], tol: number): Sorted {
  const sorted: Sorted = {thick: guides.filter(g => g.width === THICK_HORIZON_WIDTH), verticals: [], fans: points.map(() => []), rest: []};
  for (const g of guides.filter(one => one.width !== THICK_HORIZON_WIDTH)) {
    const through = points.map((p, i) => (passesThrough(g, p, tol) ? i : -1)).filter(i => i >= 0);
    if (through.length > 0) {
      through.forEach(i => sorted.fans[i].push(g));
    } else if (isStraight(g) && isVertical(g)) {
      sorted.verticals.push(g);
    } else {
      sorted.rest.push(g);
    }
  }
  return sorted;
}

/** The sorted list of numbers, for comparing two lists regardless of order. */
export const sortedNumbers = (nums: number[]): number[] => [...nums].sort((a, b) => a - b);
