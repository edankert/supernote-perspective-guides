/**
 * The guide lines for any number of vanishing points, inside one rectangle (the page, or a panel on it).
 * Pure maths; nothing here imports sn-plugin-lib. Coordinates are page pixels: origin top-left, x right, y down.
 */

import {GUIDE_WIDTH} from './marks';
import type {GuidePart} from './tag';
import {ACROSS_MIN_GAP_PX, acrossStep, floorGrid} from './grid';
import {clipToPage, fanDirections, fanOverRect, fanTowardHorizon, horizonQuarterAngles} from './perspective';
import type {Point, Rect, Segment} from './perspective';
import {MIN_PIECE_PX, polylineLength} from './pixels';

/** Two segments closer than this many pixels (after rounding to whole pixels) count as the same line. */
const SAME_LINE_TOLERANCE = 1.5;

function distanceToSegment(p: Point, s: Segment): number {
  const dx = s.b.x - s.a.x;
  const dy = s.b.y - s.a.y;
  const len2 = dx * dx + dy * dy;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - s.a.x) * dx + (p.y - s.a.y) * dy) / len2));
  return Math.hypot(p.x - (s.a.x + t * dx), p.y - (s.a.y + t * dy));
}

/** True when `s` lies along `kept`: both its ends are within the tolerance of kept's span. */
function liesAlong(s: Segment, kept: Segment): boolean {
  return distanceToSegment(s.a, kept) <= SAME_LINE_TOLERANCE && distanceToSegment(s.b, kept) <= SAME_LINE_TOLERANCE;
}

/** Keeps the first of any segments that lie along one another, in order. */
function withoutDuplicates(segments: Segment[]): Segment[] {
  const kept: Segment[] = [];
  for (const s of segments) {
    if (!kept.some(k => liesAlong(s, k) || liesAlong(k, s))) {
      kept.push(s);
    }
  }
  return kept;
}

/** `count` vertical lines top to bottom, evenly spaced across the rectangle, each at the middle of its share of the width. */
function verticalLines(rect: Rect, count: number): Segment[] {
  const width = rect.right - rect.left;
  const out: Segment[] = [];
  for (let k = 0; k < count; k++) {
    const x = Math.round(rect.left + (width * (k + 0.5)) / count) + 0;
    out.push({a: {x, y: rect.top}, b: {x, y: rect.bottom}});
  }
  return out;
}

/**
 * `count` upright lines for a horizon through `p` and `q`: each at right angles to that horizon, so they lean with a
 * tilted camera. They are spread evenly along the horizon's direction: the rectangle's corners give the span, and each
 * line runs through the middle of its share of it, cut at the rectangle's edges. A piece under MIN_PIECE_PX (a corner
 * clipped by a steep tilt) is dropped. A level horizon, or two points in one place, gives exactly `verticalLines`.
 */
function uprightLines(rect: Rect, count: number, p: Point, q: Point): Segment[] {
  const norm = Math.hypot(q.x - p.x, q.y - p.y);
  if (norm < 1 || p.y === q.y) {
    return verticalLines(rect, count);
  }
  const ux = (q.x - p.x) / norm;
  const uy = (q.y - p.y) / norm;
  const along = [
    {x: rect.left, y: rect.top},
    {x: rect.right, y: rect.top},
    {x: rect.right, y: rect.bottom},
    {x: rect.left, y: rect.bottom},
  ].map(c => c.x * ux + c.y * uy);
  const start = Math.min(...along);
  const span = Math.max(...along) - start;
  const out: Segment[] = [];
  for (let k = 0; k < count; k++) {
    const s = start + (span * (k + 0.5)) / count;
    const foot = {x: s * ux, y: s * uy};
    const line = horizonLine(rect, foot, {x: foot.x - uy * 100, y: foot.y + ux * 100});
    if (line && Math.hypot(line.b.x - line.a.x, line.b.y - line.a.y) >= MIN_PIECE_PX) {
      out.push(line);
    }
  }
  return out;
}

/** The line through two points, cut off at the rectangle; null when the points coincide or the line misses it. */
function horizonLine(rect: Rect, p: Point, q: Point): Segment | null {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const norm = Math.hypot(dx, dy);
  if (norm < 1) {
    return null;
  }
  const reach = 2 * (rect.right - rect.left + rect.bottom - rect.top) + Math.abs(p.x) + Math.abs(p.y);
  const far = reach / norm;
  const clipped = clipToPage({x: p.x - dx * far, y: p.y - dy * far}, {x: p.x + dx * far, y: p.y + dy * far}, rect);
  if (!clipped || Math.hypot(clipped.b.x - clipped.a.x, clipped.b.y - clipped.a.y) < 1) {
    return null;
  }
  const round = (v: Point): Point => ({x: Math.round(v.x) + 0, y: Math.round(v.y) + 0});
  return {a: round(clipped.a), b: round(clipped.b)};
}

/** A point whose direction from the rectangle's centre is steeper than this many degrees from horizontal can be a vertical point. */
const VERTICAL_POINT_DEG = 45;
/** Points whose heights differ by no more than this share of the rectangle's height count as being at the same height. */
const SAME_HEIGHT_FRACTION = 0.03;

/** A vertical point: steep as seen from the rectangle's centre, and lying above or below the rectangle. */
export function isVerticalPoint(rect: Rect, p: Point): boolean {
  if (p.y >= rect.top && p.y <= rect.bottom) {
    return false;
  }
  const dx = Math.abs(p.x - (rect.left + rect.right) / 2);
  const dy = Math.abs(p.y - (rect.top + rect.bottom) / 2);
  return Math.atan2(dy, dx) * (180 / Math.PI) > VERTICAL_POINT_DEG;
}

/**
 * True when the "Floor grid" row applies to these points (straight guides): one or two level points, plus at most one
 * vertical point. Zero level points, three or more level points, or two vertical points give no grid.
 */
export function floorGridApplies(rect: Rect, points: Point[]): boolean {
  const vertical = points.filter(p => isVerticalPoint(rect, p)).length;
  const level = points.length - vertical;
  return level >= 1 && level <= 2 && vertical <= 1;
}

/**
 * The floor grid's lines across for the points (`floorGrid` in `src/grid.ts`). Null when the grid does not apply to the
 * points or has no line inside the panel. `tilt` is passed only when the one-point horizon is tilted, so the grid's
 * horizon is the one that is drawn. The grid only adds lines: the fans stay as they are (TASK-0059).
 */
function floorGridFor(points: Point[], rect: Rect, count: number, tilt: number | undefined): Segment[] | null {
  if (!floorGridApplies(rect, points)) {
    return null;
  }
  // A vertical point does not change the lines across (TASK-0060), so only the level points go to the grid.
  const level = points.filter(p => !isVerticalPoint(rect, p));
  const lines = floorGrid(level, rect, count, tilt !== undefined ? {tilt} : {});
  return lines.length > 0 ? lines : null;
}

/**
 * The direction of the horizon the level points' fans crowd toward, in radians: the line through both points when
 * there are exactly two level points (with or without vertical points), otherwise level (0).
 */
function levelFanAngle(rect: Rect, points: Point[]): number {
  const level = points.filter(p => !isVerticalPoint(rect, p));
  if (level.length !== 2) {
    return 0;
  }
  const [p, q] = level;
  return Math.atan2(q.y - p.y, q.x - p.x);
}

/** One horizon for each group of two or more points at about the same height, through the group's leftmost and rightmost point. */
function horizonsForLevelPoints(rect: Rect, points: Point[]): Segment[] {
  const tolerance = (rect.bottom - rect.top) * SAME_HEIGHT_FRACTION;
  const byHeight = [...points].sort((p, q) => p.y - q.y);
  const groups: Point[][] = [];
  for (const p of byHeight) {
    const last = groups[groups.length - 1];
    if (last && p.y - last[0].y <= tolerance) {
      last.push(p);
    } else {
      groups.push([p]);
    }
  }
  const out: Segment[] = [];
  for (const group of groups) {
    if (group.length >= 2) {
      const sorted = [...group].sort((p, q) => p.x - q.x);
      const line = horizonLine(rect, sorted[0], sorted[sorted.length - 1]);
      if (line) {
        out.push(line);
      }
    }
  }
  return out;
}

/** A level line through one point, across the rectangle; null when it falls outside. */
function levelLine(rect: Rect, p: Point): Segment | null {
  return horizonLine(rect, p, {x: p.x + 1, y: p.y});
}

/**
 * The horizon lines for the vanishing points: one for every set that has a level point. A vertical point is never on it.
 * - One level point: a level line through it.
 * - Two level points: the line through both (it tilts when they are at different heights).
 * - Three or more: one line per group at about the same height; with no group, a level line through the point nearest
 *   the rectangle's middle height.
 * A horizon that falls outside the rectangle is left out.
 */
function horizonsFor(rect: Rect, points: Point[]): Segment[] {
  const level = points.filter(p => !isVerticalPoint(rect, p));
  if (level.length === 0) {
    return [];
  }
  if (level.length === 1) {
    const line = levelLine(rect, level[0]);
    return line ? [line] : [];
  }
  if (level.length === 2) {
    const line = horizonLine(rect, level[0], level[1]);
    return line ? [line] : [];
  }
  const grouped = horizonsForLevelPoints(rect, level);
  if (grouped.length > 0) {
    return grouped;
  }
  const middle = (rect.top + rect.bottom) / 2;
  const nearest = level.reduce((best, p) => (Math.abs(p.y - middle) < Math.abs(best.y - middle) ? p : best));
  const line = levelLine(rect, nearest);
  return line ? [line] : [];
}

/**
 * Guide lines split into the horizons (drawn in a darker grey) and everything else; no line is in both or twice.
 * `parts[i]` is the kind of `others[i]` (the tag's part, TASK-0073); a list with no `parts` is all 'guide'. Horizons are all 'horizon'.
 */
export type GuideLines = {horizons: Segment[]; others: Segment[]; parts?: GuidePart[]};

/** The part of each of `lines.others`, 'guide' for every line when the lines carry no parts. */
export function partsOfOthers(lines: {others: unknown[]; parts?: GuidePart[]}): GuidePart[] {
  return lines.others.map((_, i) => lines.parts?.[i] ?? 'guide');
}

/** Adds `more` to `into`, horizons to horizons and other lines to other lines, each with its part. */
export function addGuideLines(into: GuideLines, more: GuideLines): void {
  into.parts = [...partsOfOthers(into), ...partsOfOthers(more)];
  into.horizons.push(...more.horizons);
  into.others.push(...more.others);
}

/** Removes lines lying along an earlier one (horizons first), then splits the result back into horizons and others. `partOf` names the part of a line of `others`; the default is 'guide'. */
function splitHorizons(horizons: Segment[], others: Segment[], partOf: Map<Segment, GuidePart> = new Map()): GuideLines {
  const kept = withoutDuplicates([...horizons, ...others]);
  const horizonSet = new Set(horizons);
  const rest = kept.filter(s => !horizonSet.has(s));
  return {horizons: kept.filter(s => horizonSet.has(s)), others: rest, parts: rest.map(s => partOf.get(s) ?? 'guide')};
}

/**
 * The toolbar fan's rays plus a level horizon through its point, in the same split as `guideLines`. A ray along the
 * horizon is dropped.
 */
export function fanWithHorizon(rect: Rect, p: Point, rays: Segment[]): GuideLines {
  const line = levelLine(rect, p);
  return splitHorizons(line ? [line] : [], rays);
}

/**
 * Every guide line for the vanishing points, inside `rect`, split into horizons and other lines. `count` is per point:
 * the vertical lines use `count`. Every point gets a fan over the rectangle. A level point's fan has more lines than
 * `count`, closer together near the horizon (`fanTowardHorizon`, crowding toward the line through two level points, else
 * a level line); a vertical point's fan has `count` lines at even angles (`fanOverRect`).
 * - Every set gets a horizon through its level points (see `horizonsFor`), whatever the "Vertical lines" choice is.
 * - One or two points: plus `count` upright lines. They are vertical, except for two level points at different heights:
 *   there the horizon tilts and the upright lines stand at right angles to it (`uprightLines`).
 * - Three points: no vertical lines (the third point's fan takes their place).
 * - Four or more points: no vertical lines if any point is a vertical point (steep from the rectangle's centre, and
 *   above or below the rectangle), otherwise `count` vertical lines.
 * With `options.verticals` false (the "Vertical lines: Off" choice), no vertical lines are drawn for any number of points.
 * With `options.floorGrid` true (the "Floor grid: On" choice) and one or two level points plus at most one vertical point
 * (`floorGridApplies`), the floor grid's lines across (`floorGrid` in `src/grid.ts`) are added after the fans. Every
 * other line stays as it is with the grid off. For other points the grid changes nothing.
 * `options.tilt` (radians, page coordinates with y down) tilts the horizon of one level point, the lean read from the
 * flatter bar of a cross (`readMarks`). The horizon then runs through the point at that angle instead of level, the
 * upright lines stand at right angles to it, and the fan crowds toward it. With two or more points, or one vertical
 * point, the tilt is ignored.
 * A line lying along an earlier one (a fan ray on the horizon or on a vertical line, or two fans through each other's
 * point) is dropped, so no line is drawn twice. Returns empty lists for no points or a count under 1.
 */
export function guideLines(points: Point[], rect: Rect, count: number, options: GuideOptions = {}): GuideLines {
  if (points.length < 1 || count < 1) {
    return {horizons: [], others: []};
  }
  const tilted = options.tilt !== undefined && options.tilt !== 0 && points.length === 1 && !isVerticalPoint(rect, points[0]);
  const grid = options.floorGrid ? floorGridFor(points, rect, count, tilted ? options.tilt : undefined) : null;
  if (tilted) {
    return tiltedOnePoint(points[0], rect, count, options.tilt as number, options.verticals !== false, grid);
  }
  const others: Segment[] = [];
  const partOf = new Map<Segment, GuidePart>();
  const add = (lines: Segment[], part: GuidePart) => {
    lines.forEach(s => partOf.set(s, part));
    others.push(...lines);
  };
  const wantsVerticals = options.verticals !== false && (points.length < 3 || (points.length > 3 && !points.some(p => isVerticalPoint(rect, p))));
  if (wantsVerticals) {
    // Two level points make one horizon through both (see `horizonsFor`); the upright lines stand at right angles to it.
    const twoLevel = points.length === 2 && points.every(p => !isVerticalPoint(rect, p));
    add(twoLevel ? uprightLines(rect, count, points[0], points[1]) : verticalLines(rect, count), 'vertical');
  }
  const angle = levelFanAngle(rect, points);
  for (const p of points) {
    add(isVerticalPoint(rect, p) ? fanOverRect(rect, p, count) : fanTowardHorizon(rect, p, count, angle), 'guide');
  }
  if (grid) {
    add(grid, 'grid');
  }
  return splitHorizons(horizonsFor(rect, points), others, partOf);
}

/**
 * One level point under a tilted horizon: the horizon through the point at `tilt` radians, upright lines at right angles
 * to it (`uprightLines`), and a fan that crowds toward the tilted horizon (`fanTowardHorizon`). With a floor grid, the
 * grid's lines across are added.
 */
function tiltedOnePoint(p: Point, rect: Rect, count: number, tilt: number, verticals: boolean, grid: ReturnType<typeof floorGridFor> = null): GuideLines {
  // A second point 100 px along the horizon: far enough that rounding never makes the two points look like one.
  const q = {x: p.x + 100 * Math.cos(tilt), y: p.y + 100 * Math.sin(tilt)};
  const horizon = horizonLine(rect, p, q);
  const others: Segment[] = verticals ? uprightLines(rect, count, p, q) : [];
  const partOf = new Map<Segment, GuidePart>(others.map(s => [s, 'vertical']));
  const fan = fanTowardHorizon(rect, p, count, tilt);
  others.push(...fan);
  if (grid) {
    grid.forEach(s => partOf.set(s, 'grid'));
    others.push(...grid);
  }
  return splitHorizons(horizon ? [horizon] : [], others, partOf);
}

/** The choices `guideLines` takes: "Vertical lines" on or off, the tilt of a one-point horizon in radians, and "Floor grid" on or off. */
export type GuideOptions = {verticals?: boolean; tilt?: number; floorGrid?: boolean};

/** The same lines as `guideLines`, in one list: horizons first, then vertical lines, then fans. */
export function guideSet(points: Point[], rect: Rect, count: number, options: GuideOptions = {}): Segment[] {
  const {horizons, others} = guideLines(points, rect, count, options);
  return [...horizons, ...others];
}

/** One segment with the pen colour it is drawn in, and its part for the tag. */
export type PaintedSegment = {segment: Segment; penColor: number; penWidth: number; part: GuidePart};

/** Gives every horizon the horizon colour and width and every other line the chosen shade and width, horizons first. */
export function paintGuides(lines: GuideLines, shade: number, horizonColor: number, horizonWidth: number = GUIDE_WIDTH, lineWidth: number = GUIDE_WIDTH): PaintedSegment[] {
  return [
    ...lines.horizons.map(segment => ({segment, penColor: horizonColor, penWidth: horizonWidth, part: 'horizon' as GuidePart})),
    ...lines.others.map((segment, i) => ({segment, penColor: shade, penWidth: lineWidth, part: lines.parts?.[i] ?? ('guide' as GuidePart)})),
  ];
}

// ---- Curved guides ---------------------------------------------------------------------------------------------

/** One curve: a list of points drawn as a single element. A straight member of a family has just two. */
export type Curve = Point[];
/** Curved guides split the way `GuideLines` is: the horizon (drawn darker) and everything else. */
export type CurvedLines = {horizons: Curve[]; others: Curve[]; parts?: GuidePart[]};

/** Adds `more` to `into`, horizons to horizons and other curves to other curves, each with its part. */
export function addCurvedLines(into: CurvedLines, more: CurvedLines): void {
  into.parts = [...partsOfOthers(into), ...partsOfOthers(more)];
  into.horizons.push(...more.horizons);
  into.others.push(...more.others);
}
/** "Straight" spokes run straight from the centre; "Bent" ones are arcs. */
export type SpokeStyle = 'straight' | 'bent';
/**
 * Which way bent spokes curve (TASK-0067): 'upright' turns each spoke away from the horizon toward the upright line
 * through the centre; 'horizon' turns it the other way, flattening it toward the horizon.
 */
export type BendDirection = 'upright' | 'horizon';

/** Every curved guide has this many points (the device probe drew a 17-point element smoothly). */
export const CURVE_POINTS = 33;
/** The largest turn of a bent spoke at the circle, in radians (about 14 degrees), reached 45 degrees from the horizon. */
export const BEND_MAX_TURN = 0.25;
/** Points along one bent spoke. */
const BENT_SPOKE_POINTS = 17;
/** A middle point closer than this many pixels to its chord makes a straight line, not an arc. */
const STRAIGHT_WITHIN_PX = 0.5;

/**
 * The arc from `a` to `b` through `m`: the circle through the three points, sampled at CURVE_POINTS evenly spaced
 * angles. `m` must be the arc's middle (on the perpendicular bisector of `a` and `b`), which is how every curve here is
 * made. When `m` lies on the chord, or the points coincide, the result is the straight pair [a, b].
 */
export function arcThrough(a: Point, m: Point, b: Point, count: number = CURVE_POINTS): Point[] {
  const chord = Math.hypot(b.x - a.x, b.y - a.y);
  const cross = (b.x - a.x) * (m.y - a.y) - (b.y - a.y) * (m.x - a.x);
  if (chord < 1e-9 || Math.abs(cross) / chord < STRAIGHT_WITHIN_PX) {
    return [a, b];
  }
  const d = 2 * (a.x * (m.y - b.y) + m.x * (b.y - a.y) + b.x * (a.y - m.y));
  const a2 = a.x * a.x + a.y * a.y;
  const m2 = m.x * m.x + m.y * m.y;
  const b2 = b.x * b.x + b.y * b.y;
  const c = {
    x: (a2 * (m.y - b.y) + m2 * (b.y - a.y) + b2 * (a.y - m.y)) / d,
    y: (a2 * (b.x - m.x) + m2 * (a.x - b.x) + b2 * (m.x - a.x)) / d,
  };
  const va = {x: a.x - c.x, y: a.y - c.y};
  const vm = {x: m.x - c.x, y: m.y - c.y};
  const cr = va.x * vm.y - va.y * vm.x;
  const half = Math.abs(Math.atan2(cr, va.x * vm.x + va.y * vm.y));
  const sign = cr >= 0 ? 1 : -1;
  const out: Point[] = [];
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      out.push(a);
    } else if (i === count - 1) {
      out.push(b);
    } else if (count % 2 === 1 && i === (count - 1) / 2) {
      out.push(m);
    } else {
      const t = sign * 2 * half * (i / (count - 1));
      out.push({x: c.x + va.x * Math.cos(t) - va.y * Math.sin(t), y: c.y + va.x * Math.sin(t) + va.y * Math.cos(t)});
    }
  }
  return out;
}

/** How many arcs one family holds: half the line count, rounded up to an odd number so one member runs through the centre. */
export function arcsPerFamily(count: number): number {
  const half = Math.max(1, Math.ceil(count / 2));
  return half % 2 === 0 ? half + 1 : half;
}

/** Cuts a curve to the rectangle: the pieces inside it, rounded to whole pixels, with pieces under MIN_PIECE_PX dropped. */
export function clipCurve(curve: Curve, rect: Rect): Curve[] {
  const pieces: Curve[] = [];
  let run: Curve | null = null;
  const same = (p: Point, q: Point) => Math.abs(p.x - q.x) < 1e-9 && Math.abs(p.y - q.y) < 1e-9;
  for (let i = 0; i + 1 < curve.length; i++) {
    const p0 = curve[i];
    const p1 = curve[i + 1];
    const clipped = clipToPage(p0, p1, rect);
    if (!clipped) {
      run = null;
      continue;
    }
    if (run && same(run[run.length - 1], clipped.a)) {
      run.push(clipped.b);
    } else {
      run = [clipped.a, clipped.b];
      pieces.push(run);
    }
    if (!same(clipped.b, p1)) {
      run = null;
    }
  }
  const out: Curve[] = [];
  for (const piece of pieces) {
    const rounded: Curve = [];
    for (const p of piece) {
      const q = {x: Math.round(p.x) + 0, y: Math.round(p.y) + 0};
      const last = rounded[rounded.length - 1];
      if (!last || last.x !== q.x || last.y !== q.y) {
        rounded.push(q);
      }
    }
    if (polylineLength(rounded) >= MIN_PIECE_PX) {
      out.push(rounded);
    }
  }
  return out;
}

/** Clips every curve to the rectangle; each piece of an `others` curve keeps that curve's part. */
function clipAll(lines: CurvedLines, rect: Rect | undefined): CurvedLines {
  if (!rect) {
    return lines;
  }
  const others: Curve[] = [];
  const parts: GuidePart[] = [];
  lines.others.forEach((c, i) => {
    for (const piece of clipCurve(c, rect)) {
      others.push(piece);
      parts.push(lines.parts?.[i] ?? 'guide');
    }
  });
  return {horizons: lines.horizons.flatMap(c => clipCurve(c, rect)), others, parts};
}

/** Safety limit on how many fish-eye arcs across one floor grid may try. */
const MAX_FISH_EYE_ARCS = 4000;

/**
 * Where the arcs across of a fish-eye floor grid cross the upright line through the centre, before rounding, so tests
 * can check the geometry exactly. Positions are relative to the centre, measured away from the horizon (down for a
 * floor, up for a ceiling).
 * - `corner`: Q, the panel's far floor-side corner (pulled onto the circle when on or outside it), on the page.
 *   The four-point grid's floor arcs (`fourPointAcross`) use the same shape, measured along its own (possibly tilted) axes.
 * - `alpha0`: the angle away from the horizon (radians) at which the viewer sees floor line 0, the one through Q.
 * - `d0`: where arc 0 crosses the upright line through the centre. Arc 0 is not drawn.
 * - `step`: r (`acrossStep`); arc 1 goes through the point straight above Q at Q.y / (1 + r).
 * - `sigma`: the step on the floor, cot(alpha_1) - cot(alpha_0); arc j has cot(alpha_j) = cot(alpha_0) + j * sigma.
 * - `ceiling`: true when the panel lies wholly above the centre, and the arcs go above the horizon instead.
 * - `ds`: d_j = radius * tan(alpha_j / 2) for the drawn arcs j = 1, 2, ..., nearest the viewer first.
 */
export type FishEyeAcross = {corner: Point; alpha0: number; d0: number; step: number; sigma: number; ceiling: boolean; ds: number[]};

/**
 * Where the arc across through the circle's far left and right points and the point (px, py) crosses the upright line
 * through the centre, with py > 0 measured away from the horizon. The arc's centre is at k = (R^2 - px^2 - py^2) / (2 py)
 * on the other side of the horizon, and the crossing is sqrt(R^2 + k^2) - k (written here so it keeps its precision).
 * A point on or outside the circle gives the circle itself, d = R.
 */
function fishEyeArcDepth(px: number, py: number, radius: number): number {
  const k = (radius * radius - px * px - py * py) / (2 * py);
  if (k <= 0) {
    return radius;
  }
  return (radius * radius) / (Math.sqrt(radius * radius + k * k) + k);
}

/** cot(alpha) for the floor line whose arc crosses the upright line at d: alpha = 2 * atan(d / R). */
function fishEyeCot(d: number, radius: number): number {
  const t = d / radius;
  return (1 - t * t) / (2 * t);
}

/** The inverse of fishEyeCot: d = R * tan(alpha / 2), with tan(alpha / 2) = 1 / (cot + sqrt(1 + cot^2)). */
function fishEyeDepthFromCot(cot: number, radius: number): number {
  return radius / (cot + Math.sqrt(1 + cot * cot));
}

/**
 * The arcs across of a floor grid on a circle read as a stereographic fish-eye whose rim is 90 degrees from the centre
 * (TASK-0061, TASK-0062, TASK-0063). The fish-eye guides and the 4-point grid both use it, each in its own axes. A floor
 * line seen at angle alpha below the horizon is the arc through the circle's two ends on the horizon that crosses the
 * upright line through the centre at d = radius * tan(alpha / 2), and the viewer's distance to it is in proportion to
 * cot(alpha). `corners` are the panel's corners relative to the centre: x along the horizon, y at right angles to it
 * toward the floor (down the page for a level horizon). Null means no panel.
 *
 * Arc 0 goes through Q, whichever corner on the floor side (y > 0) gives the larger d (a corner on or outside the circle
 * is pulled onto it, so its arc is the circle itself, 90 degrees down). On a tie the corner farther from the centre wins,
 * then the one with the smaller x (the left one for a level horizon). Without corners, Q is the circle's lowest point.
 * Arc 0 only touches the panel at Q and is not drawn. Arc 1 goes through the point straight above Q at Q.y / (1 + r),
 * with r = acrossStep(count), so along the upright line through Q the first gap is the same share of the floor height as
 * in the straight grid. Then cot(alpha_j) = cot(alpha_0) + j * sigma, with sigma = cot(alpha_1) - cot(alpha_0): equal
 * steps on the floor. Arc 1 is always drawn; the walk stops at the first later arc closer than ACROSS_MIN_GAP_PX to the
 * one before. With no corner on the floor side the corners are mirrored (`ceiling`), and the same rule runs on the
 * ceiling side. Q is returned in the same axes, its y measured away from the horizon on whichever side is used. Null when
 * there is nothing to draw (a zero radius or count, or no corner off the horizon on either side).
 */
function arcsAcrossByFloorSteps(
  radius: number,
  count: number,
  corners: Point[] | null,
): {q: Point; d0: number; step: number; sigma: number; ceiling: boolean; ds: number[]} | null {
  if (!(radius >= 1) || !(count >= 1)) {
    return null;
  }
  const step = acrossStep(count);
  let ceiling = false;
  // Q relative to the centre, with qy measured away from the horizon (> 0), and arc 0's crossing.
  let qx = 0;
  let qy = radius;
  let d0 = radius;
  if (corners) {
    ceiling = !corners.some(k => k.y > 0);
    let best: {x: number; y: number; d: number; far: number} | null = null;
    for (const corner of corners) {
      const px = corner.x;
      const py = ceiling ? -corner.y : corner.y;
      if (!(py > 0)) {
        continue;
      }
      const far = Math.hypot(px, py);
      const pulled = far >= radius;
      const x = pulled ? (px * radius) / far : px;
      const y = pulled ? (py * radius) / far : py;
      const d = pulled ? radius : fishEyeArcDepth(x, y, radius);
      if (!best || d > best.d || (d === best.d && (far > best.far || (far === best.far && x < best.x)))) {
        best = {x, y, d, far};
      }
    }
    if (!best) {
      return null;
    }
    qx = best.x;
    qy = best.y;
    d0 = best.d;
  }
  const cot0 = fishEyeCot(d0, radius);
  const d1 = fishEyeArcDepth(qx, qy / (1 + step), radius);
  const sigma = fishEyeCot(d1, radius) - cot0;
  const ds: number[] = [d1];
  for (let j = 2; j < MAX_FISH_EYE_ARCS && sigma > 0; j++) {
    const d = fishEyeDepthFromCot(cot0 + j * sigma, radius);
    if (ds[ds.length - 1] - d < ACROSS_MIN_GAP_PX) {
      break; // this arc, and every later one, crowds the one before
    }
    ds.push(d);
  }
  return {q: {x: qx, y: qy}, d0, step, sigma, ceiling, ds};
}

/** The four corners of `rect`. */
const cornersOf = (rect: Rect): Point[] => [
  {x: rect.left, y: rect.top},
  {x: rect.right, y: rect.top},
  {x: rect.right, y: rect.bottom},
  {x: rect.left, y: rect.bottom},
];

/**
 * The floor arcs (`arcsAcrossByFloorSteps`) in axes through `c`: `u` along the horizon and `down` at right angles to it
 * toward the floor, both of length 1. The fish-eye guides and the four-point grid both use it. `corner` (Q) is returned
 * on the page; `ds` are measured from `c` along `down` (along its opposite when `ceiling`). Without `rect`, Q is the
 * circle's lowest point in these axes.
 */
function acrossInAxes(c: Point, radius: number, u: Point, down: Point, count: number, rect: Rect | undefined): FishEyeAcross | null {
  const corners = rect
    ? cornersOf(rect).map(k => ({
        x: (k.x - c.x) * u.x + (k.y - c.y) * u.y,
        y: (k.x - c.x) * down.x + (k.y - c.y) * down.y,
      }))
    : null;
  const across = arcsAcrossByFloorSteps(radius, count, corners);
  if (!across) {
    return null;
  }
  const {q: corner, d0, step, sigma, ceiling, ds} = across;
  const away = ceiling ? -corner.y : corner.y;
  return {
    corner: {x: c.x + u.x * corner.x + down.x * away, y: c.y + u.y * corner.x + down.y * away},
    alpha0: 2 * Math.atan(d0 / radius),
    d0,
    step,
    sigma,
    ceiling,
    ds,
  };
}

/**
 * The axes of fish-eye guides whose horizon runs at `tilt` radians (page coordinates, y down; 0 is level): `u` along
 * the horizon and `down` at right angles to it, toward the floor (down the page for a level horizon).
 */
function fishEyeAxes(tilt: number): {u: Point; down: Point} {
  const t = Number.isFinite(tilt) ? tilt : 0;
  const u = {x: Math.cos(t), y: Math.sin(t)};
  return {u, down: {x: -u.y, y: u.x}};
}

/**
 * The arcs across of a fish-eye floor grid (`arcsAcrossByFloorSteps`): the horizon runs through `centre` at `tilt`
 * radians (0, level, by default; TASK-0066), the circle's two ends on the horizon are its ends, and Q is one of the
 * panel's corners on the floor side of that horizon (the ceiling side for a panel wholly above it), measured in the
 * tilted axes as `fourPointAcross` does. Without `rect`, Q is the circle's lowest point in those axes.
 */
export function fishEyeAcross(centre: Point, radius: number, count: number, rect?: Rect, tilt: number = 0): FishEyeAcross | null {
  const {u, down} = fishEyeAxes(tilt);
  return acrossInAxes(centre, radius, u, down, count, rect);
}

/**
 * Fish-eye guides around `centre`, inside the circle of `radius`: spokes from the centre to the circle, one family of
 * arcs through the circle's two ends on the horizon, and one through its two ends on the upright line. The member of each
 * family through the centre is straight; the one along the horizon is the horizon.
 *
 * The spokes follow the straight fan's rule (`fanDirections`, TASK-0066): about 1.5 times `count`, closer together near
 * the horizon, none within 1.2 degrees of it, and for a centre outside `rect` only the directions that reach it. None
 * runs along the horizon or the upright line, which the arcs already draw.
 *
 * `tilt` (radians, page coordinates, y down; 0 by default) turns the whole picture about the centre: the horizon, both
 * families of arcs, the upright line, the spokes and the floor arcs. With 0 every arc is where it was before TASK-0066.
 *
 * With "bent" spokes each spoke leaves the centre at its own angle and turns gradually, by BEND_MAX_TURN times
 * sin(2 x psi) times (distance / radius) squared, where psi is the spoke's angle from the (tilted) horizon, 0 to 90
 * degrees (TASK-0067). `bend` says which way: 'upright' (the default) raises psi, so every spoke swings toward the upright
 * line; 'horizon' lowers it, so every spoke flattens toward the horizon. Every spoke in a quarter turns the same way, the
 * turn is zero along both axes and largest at 45 degrees, and the four quarters mirror each other. The spokes stay evenly
 * spread at the centre (an arc through the centre would leave it at the wrong angle and bunch the spokes, seen in a
 * rendering on 2026-12-10). With `rect`, the
 * curves are cut to it. With `withGrid` ("Floor grid"), the evenly spread arcs across on the floor side of the horizon
 * give way to arcs spaced by equal steps on the floor (`fishEyeAcross`); on the ceiling side instead when the panel is
 * wholly above the horizon. Without it the arcs are as they were before TASK-0061.
 */
export function fishEyeGuides(
  centre: Point,
  radius: number,
  count: number,
  spokes: SpokeStyle,
  rect?: Rect,
  withGrid: boolean = false,
  tilt: number = 0,
  bend: BendDirection = 'upright',
): CurvedLines {
  if (radius < 1 || count < 1) {
    return {horizons: [], others: []};
  }
  const {u, down} = fishEyeAxes(tilt);
  const horizonAngle = Math.atan2(u.y, u.x);
  // The page point `a` along the horizon and `b` toward the floor from the centre; with no tilt, (x + a, y + b) exactly.
  const at = (a: number, b: number): Point => ({x: centre.x + u.x * a + down.x * b, y: centre.y + u.y * a + down.y * b});
  const left = at(-radius, 0);
  const right = at(radius, 0);
  const top = at(0, -radius);
  const bottom = at(0, radius);
  const horizons: Curve[] = [];
  const others: Curve[] = [];
  const parts: GuidePart[] = [];
  const put = (curve: Curve, part: GuidePart) => {
    others.push(curve);
    parts.push(part);
  };
  const across = withGrid ? acrossInAxes(centre, radius, u, down, count, rect) : null;
  const h = (arcsPerFamily(count) - 1) / 2;
  for (let j = -h; j <= h; j++) {
    const m = (radius * j) / (h + 1);
    // With the floor grid, the evenly spread arcs across on the floor side (below, or above for a ceiling) are replaced.
    const replaced = across !== null && (across.ceiling ? j < 0 : j > 0);
    if (!replaced) {
      if (j === 0) {
        horizons.push(arcThrough(left, at(0, m), right));
      } else {
        put(arcThrough(left, at(0, m), right), 'guide');
      }
    }
    put(arcThrough(top, at(m, 0), bottom), 'vertical');
  }
  if (across) {
    for (const d of across.ds) {
      put(arcThrough(left, at(0, across.ceiling ? -d : d), right), 'grid');
    }
  }
  const bendSign = bend === 'upright' ? 1 : -1;
  for (const theta of fanDirections(rect ?? null, centre, count, horizonAngle)) {
    const end = {x: centre.x + radius * Math.cos(theta), y: centre.y + radius * Math.sin(theta)};
    if (spokes === 'straight') {
      put([centre, end], 'guide');
      continue;
    }
    // The bend is measured from the tilted horizon: phi is the spoke's angle from it, psi (0 to 90 degrees) its angle
    // from the nearer half of the horizon. In the quarters where sin(phi) and cos(phi) share a sign, a positive turn
    // raises psi; in the other two it lowers it. So sign(sin 2phi) x sin(2psi), which is sin(2phi), turns every spoke
    // toward the upright line, and its negative turns every spoke toward the horizon.
    const phi = theta - horizonAngle;
    const turn = bendSign * BEND_MAX_TURN * Math.sin(2 * phi);
    const spoke: Point[] = [];
    for (let i = 0; i < BENT_SPOKE_POINTS; i++) {
      const t = i / (BENT_SPOKE_POINTS - 1);
      const a = theta + turn * t * t;
      spoke.push({x: centre.x + radius * t * Math.cos(a), y: centre.y + radius * t * Math.sin(a)});
    }
    put(spoke, 'guide');
  }
  return clipAll({horizons, others, parts}, rect);
}

/**
 * The axes of the four-point grid between `p` and `q`: the centre halfway between them, the radius (half their
 * distance), `u` along the horizon from p to q, and `down` at right angles to it toward the floor side (down the page;
 * for an upright pair, to the left of p-q).
 */
function fourPointAxes(p: Point, q: Point): {c: Point; radius: number; u: Point; down: Point} {
  const dist = Math.hypot(q.x - p.x, q.y - p.y);
  const c = {x: (p.x + q.x) / 2, y: (p.y + q.y) / 2};
  const u = dist > 0 ? {x: (q.x - p.x) / dist, y: (q.y - p.y) / dist} : {x: 1, y: 0};
  let w = {x: -u.y, y: u.x};
  if (w.y > 0) {
    w = {x: -w.x, y: -w.y};
  }
  return {c, radius: dist / 2, u, down: {x: -w.x, y: -w.y}};
}

/**
 * The floor arcs of the four-point grid (TASK-0063): the fish-eye rule (`arcsAcrossByFloorSteps`) in the grid's own axes,
 * along the horizon through `p` and `q` and at right angles to it toward the floor. The circle between the points takes
 * the fish-eye circle's place, and p and q its far left and right points. Q is chosen among all of the panel's corners on
 * the floor side of the (possibly tilted) horizon; with none there, among those on the ceiling side, mirrored. `corner`
 * is Q on the page; `ds` are measured from the centre along the upright line through it, toward the floor (toward the
 * ceiling when `ceiling`).
 */
export function fourPointAcross(p: Point, q: Point, rect: Rect, count: number): FishEyeAcross | null {
  const {c, radius, u, down} = fourPointAxes(p, q);
  return acrossInAxes(c, radius, u, down, count, rect);
}

/**
 * Four-point guides between `p` and `q`, the far left and right points of the view, inside `rect`. A circle is centred
 * between them with half their distance as its radius; the top and bottom points sit on it, on the line through the
 * centre at right angles to p-q, so a tilted pair tilts the whole grid. The guides are arcs through p and q (bowing up
 * and down as far as the rectangle's edges), arcs through the top and bottom points (bowing left and right the same
 * way), the straight upright line between top and bottom, and the straight horizon through p and q.
 *
 * With `withGrid` ("Floor grid", TASK-0063), the evenly spread arcs through p and q on the floor side that cross the
 * upright line inside the circle give way to the floor arcs of `fourPointAcross`; on the ceiling side instead when no
 * corner of the panel is on the floor side. Arcs that cross beyond the circle stay: the circle is where the floor reaches
 * the viewer's feet. Without it the guides are as they were before TASK-0063.
 */
export function fourPointGuides(p: Point, q: Point, rect: Rect, count: number, withGrid: boolean = false): CurvedLines {
  const {c, radius, u, down} = fourPointAxes(p, q);
  if (radius < 1 || count < 1) {
    return {horizons: [], others: []};
  }
  const w = {x: -down.x, y: -down.y};
  const top = {x: c.x + w.x * radius, y: c.y + w.y * radius};
  const bottom = {x: c.x - w.x * radius, y: c.y - w.y * radius};
  const corners = cornersOf(rect);
  const reach = (dir: Point) => Math.max(radius, ...corners.map(k => (k.x - c.x) * dir.x + (k.y - c.y) * dir.y));
  const neg = (v: Point) => ({x: -v.x, y: -v.y});
  const [up, downReach, rightReach, leftReach] = [reach(w), reach(down), reach(u), reach(neg(u))];
  const horizons: Curve[] = [];
  const others: Curve[] = [];
  const parts: GuidePart[] = [];
  const put = (curve: Curve, part: GuidePart) => {
    others.push(curve);
    parts.push(part);
  };
  const horizon = horizonLine(rect, p, q);
  if (horizon) {
    horizons.push([horizon.a, horizon.b]);
  }
  const across = withGrid ? fourPointAcross(p, q, rect, count) : null;
  const h = (arcsPerFamily(count) - 1) / 2;
  for (let j = -h; j <= h; j++) {
    const along = j / (h + 1);
    if (j !== 0) {
      const m = along * (j > 0 ? up : downReach);
      // With the floor grid, the evenly spread arcs on the floor side (below; above for a ceiling) inside the circle are replaced.
      const replaced = across !== null && (across.ceiling ? j > 0 : j < 0) && Math.abs(m) <= radius + 1e-6;
      if (!replaced) {
        put(arcThrough(p, {x: c.x + w.x * m, y: c.y + w.y * m}, q), 'guide');
      }
    }
    const side = along * (j > 0 ? rightReach : leftReach);
    put(arcThrough(top, {x: c.x + u.x * side, y: c.y + u.y * side}, bottom), 'vertical');
  }
  if (across) {
    for (const d of across.ds) {
      const m = across.ceiling ? d : -d;
      put(arcThrough(p, {x: c.x + w.x * m, y: c.y + w.y * m}, q), 'grid');
    }
  }
  return clipAll({horizons, others, parts}, rect);
}

// ---- Curved guides from marked points (a box, or crosses) -----------------------------------------------------

type Vec3 = [number, number, number];
const dot3 = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross3 = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm3 = (a: Vec3): Vec3 => {
  const n = Math.hypot(a[0], a[1], a[2]);
  return [a[0] / n, a[1] / n, a[2] / n];
};

/** Directions further than this from the view direction are left out of the curved guides, in degrees. */
export const BOX_MAX_ANGLE_DEG = 170;
/** The great circles are sampled every this many degrees, then thinned (see SIMPLIFY_PX). */
const BOX_STEP_DEG = 0.5;
/** At most this many curves per direction, so three directions stay near 60 elements. */
export const BOX_CURVES_PER_DIRECTION = 20;
/** Sampled points are thinned until no point strays further than this many pixels from the curve. */
const SIMPLIFY_PX = 0.3;
/** The three directions of a fit count as at right angles when the sum of their squared pairwise dot products is under this. */
export const FIT_MAX_RESIDUAL = 1e-6;

/**
 * What the marked points say about the view: where it looks (centre), its scale k (see below) and the three directions.
 * The picture is stereographic: a direction at angle theta from the view direction lands at distance 2 k tan(theta / 2)
 * from the centre, in its own sideways direction. In that picture every great circle is a circle arc.
 * Camera axes: x right, y down, z forward (the view direction).
 */
export type BoxView = {centre: Point; scale: number; dirs: [Vec3, Vec3, Vec3]; up: number};

/** Distance from the centre of view at which a direction `theta` radians from the view direction lands. */
const imageRadius = (k: number, theta: number): number => 2 * k * Math.tan(theta / 2);
/** The angle from the view direction of a spot `r` pixels from the centre of view. */
const imageAngle = (k: number, r: number): number => 2 * Math.atan(r / (2 * k));

/** The unit direction (x right, y down, z forward) that lands on `p` for a view centred on `c` with scale `k`. */
function directionOf(c: Point, k: number, p: Point): Vec3 {
  const dx = p.x - c.x;
  const dy = p.y - c.y;
  const rho = Math.hypot(dx, dy);
  if (rho < 1e-9) {
    return [0, 0, 1];
  }
  const th = imageAngle(k, rho);
  return [(Math.sin(th) * dx) / rho, (Math.sin(th) * dy) / rho, Math.cos(th)];
}

/** Nelder-Mead minimiser: the best point found from `x0`, with steps `step` for the first simplex. */
function nelderMead(f: (x: number[]) => number, x0: number[], step: number[], iterations: number): {x: number[]; f: number} {
  const n = x0.length;
  let pts = [x0, ...x0.map((_, i) => x0.map((v, j) => v + (i === j ? step[i] : 0)))].map(x => ({x, f: f(x)}));
  for (let it = 0; it < iterations; it++) {
    pts.sort((p, q) => p.f - q.f);
    if (pts[n].f - pts[0].f < 1e-22) {
      break;
    }
    const cen = x0.map((_, j) => pts.slice(0, n).reduce((s, p) => s + p.x[j], 0) / n);
    const worst = pts[n];
    const along = (t: number) => cen.map((v, j) => v + t * (worst.x[j] - v));
    const xr = along(-1);
    const fr = f(xr);
    if (fr < pts[0].f) {
      const xe = along(-2);
      const fe = f(xe);
      pts[n] = fe < fr ? {x: xe, f: fe} : {x: xr, f: fr};
    } else if (fr < pts[n - 1].f) {
      pts[n] = {x: xr, f: fr};
    } else {
      const xc = along(0.5);
      const fc = f(xc);
      if (fc < worst.f) {
        pts[n] = {x: xc, f: fc};
      } else {
        const best = pts[0].x;
        pts = pts.map((p, i) => {
          if (i === 0) {
            return p;
          }
          const x = p.x.map((v, j) => best[j] + 0.5 * (v - best[j]));
          return {x, f: f(x)};
        });
      }
    }
  }
  pts.sort((p, q) => p.f - q.f);
  return pts[0];
}

/** Three points: the centre (x, y) and scale k that put their three directions at right angles; null when none does. */
function fitThree(points: Point[], rect: Rect): {centre: Point; scale: number} | null {
  const mid = {x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2};
  const mean = {x: (points[0].x + points[1].x + points[2].x) / 3, y: (points[0].y + points[1].y + points[2].y) / 3};
  const cost = ([cx, cy, lk]: number[]): number => {
    const k = Math.exp(lk);
    const u = points.map(p => directionOf({x: cx, y: cy}, k, p));
    return dot3(u[0], u[1]) ** 2 + dot3(u[1], u[2]) ** 2 + dot3(u[0], u[2]) ** 2;
  };
  const starts = [
    [mid.x, mid.y, Math.log(500)],
    [mid.x, mid.y, Math.log(2000)],
    [mid.x, mid.y, Math.log(150)],
    [mean.x, mean.y, Math.log(500)],
    [mean.x, mean.y, Math.log(1500)],
  ];
  for (const s of starts) {
    let best = nelderMead(cost, s, [200, 200, 0.5], 4000);
    best = nelderMead(cost, best.x, [20, 20, 0.05], 2000);
    const k = Math.exp(best.x[2]);
    if (best.f < FIT_MAX_RESIDUAL && Number.isFinite(k) && k > 1 && k < 1e7 && Number.isFinite(best.x[0]) && Number.isFinite(best.x[1])) {
      return {centre: {x: best.x[0], y: best.x[1]}, scale: k};
    }
  }
  return null;
}

/** Two points read as two directions at right angles: the centre on their line, the scale where the two angles add to 90 degrees. */
function fitTwo(points: Point[], rect: Rect): {centre: Point; scale: number} | null {
  const [a, b] = points;
  const len = Math.hypot(b.x - a.x, b.y - a.y);
  if (len < 1) {
    return null;
  }
  const mid = {x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2};
  const t = Math.max(0.1, Math.min(0.9, ((mid.x - a.x) * (b.x - a.x) + (mid.y - a.y) * (b.y - a.y)) / (len * len)));
  const centre = {x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t};
  const d1 = t * len;
  const d2 = (1 - t) * len;
  // The sum of the two angles falls as k grows; find where it is 90 degrees.
  let lo = 1;
  let hi = 1e7;
  for (let i = 0; i < 200; i++) {
    const m = Math.sqrt(lo * hi);
    if (imageAngle(m, d1) + imageAngle(m, d2) > Math.PI / 2) {
      lo = m;
    } else {
      hi = m;
    }
  }
  return {centre, scale: Math.sqrt(lo * hi)};
}

const fitCache = new Map<string, BoxView | null>();

/**
 * Fits the view so that each marked point is where its family of curves meets, as a picture in which the three
 * directions are at right angles (a square box's edges).
 * - Three points: finds the centre and scale k with Nelder-Mead from a few starts; null when no fit has the directions at
 *   right angles within FIT_MAX_RESIDUAL (the points cannot be a square box's corners).
 * - Two points: the centre lies on the line through them, at the foot of the rectangle's middle, kept between 10% and 90%
 *   of the way. The third direction is at right angles to both.
 * `up` is the index of the upright direction: the third direction for two points; for three, the vertical point, else the
 * steepest one seen from the centre. The result is remembered, since the screen asks for it on every repaint.
 */
export function fitView(points: Point[], rect: Rect): BoxView | null {
  if (points.length !== 2 && points.length !== 3) {
    return null;
  }
  const key = JSON.stringify([points, rect]);
  if (fitCache.has(key)) {
    return fitCache.get(key) as BoxView | null;
  }
  const fit = points.length === 3 ? fitThree(points, rect) : fitTwo(points, rect);
  let view: BoxView | null = null;
  if (fit) {
    const dirs: Vec3[] = points.map(p => directionOf(fit.centre, fit.scale, p));
    if (dirs.length === 2) {
      let third = norm3(cross3(dirs[0], dirs[1]));
      if (third[1] > 0) {
        third = [-third[0], -third[1], -third[2]];
      }
      dirs.push(third);
    }
    let up = points.length === 2 ? 2 : points.findIndex(p => isVerticalPoint(rect, p));
    if (up < 0) {
      const steep = dirs.map(dir => Math.abs(dir[1]) / Math.max(1e-9, Math.hypot(dir[0], dir[1])));
      up = steep.indexOf(Math.max(...steep));
    }
    view = {centre: fit.centre, scale: fit.scale, dirs: dirs as [Vec3, Vec3, Vec3], up};
  }
  if (fitCache.size >= 8) {
    fitCache.clear();
  }
  fitCache.set(key, view);
  return view;
}

/** Thins a polyline: drops points within `tolerance` pixels of the line between the ones kept (Douglas-Peucker). */
function simplify(pts: Point[], tolerance: number): Point[] {
  if (pts.length < 3) {
    return pts;
  }
  const a = pts[0];
  const b = pts[pts.length - 1];
  let worst = -1;
  let at = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = distanceToSegment(pts[i], {a, b});
    if (d > worst) {
      worst = d;
      at = i;
    }
  }
  if (worst <= tolerance) {
    return [a, b];
  }
  return [...simplify(pts.slice(0, at + 1), tolerance).slice(0, -1), ...simplify(pts.slice(at), tolerance)];
}

/**
 * The great circle through `d` and `-d` that leans toward `w` (a unit direction at right angles to d), drawn in the
 * stereographic picture, where it is a circle arc (or a straight line when it passes through the view direction).
 * It is sampled every BOX_STEP_DEG, starting at the point furthest behind the view so a loop is not split there, with
 * samples exactly at `d` and `-d` so the curve passes through the marked point. It is cut into pieces where it passes
 * more than BOX_MAX_ANGLE_DEG from the view direction.
 */
function greatCircle(d: Vec3, w: Vec3, view: BoxView): Curve[] {
  const limit = Math.cos((BOX_MAX_ANGLE_DEG * Math.PI) / 180);
  const start = Math.atan2(-w[2], -d[2]);
  const steps = Math.round(360 / BOX_STEP_DEG);
  const turn = 2 * Math.PI;
  const wrap = (t: number): number => start + ((((t - start) % turn) + turn) % turn);
  const ts: number[] = [];
  for (let k = 0; k < steps; k++) {
    ts.push(start + (turn * k) / steps);
  }
  ts.push(wrap(0), wrap(Math.PI));
  ts.sort((p, q) => p - q);
  ts.push(start + turn);
  const pieces: Curve[] = [];
  let run: Curve | null = null;
  for (const th of ts) {
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    const u: Vec3 = [cs * d[0] + sn * w[0], cs * d[1] + sn * w[1], cs * d[2] + sn * w[2]];
    if (u[2] < limit) {
      run = null;
      continue;
    }
    const side = Math.hypot(u[0], u[1]);
    const r = imageRadius(view.scale, Math.acos(Math.min(1, u[2])));
    const p = side < 1e-12 ? {...view.centre} : {x: view.centre.x + (r * u[0]) / side, y: view.centre.y + (r * u[1]) / side};
    if (!run) {
      run = [];
      pieces.push(run);
    }
    run.push(p);
  }
  return pieces.filter(p => p.length >= 2).map(p => simplify(p, SIMPLIFY_PX));
}

/**
 * The angles, in radians from 0 to 180 degrees, at which the curves of one direction of `boxGuides` leave its point,
 * for `per` curves per direction. The picture keeps angles true at the point, so these are the angles seen on the page.
 *
 * A level direction (TASK-0068) measures from the horizon, which it does not include (the horizon is drawn once, on its
 * own). The half turn is two quarters, one on each side of the upright; each gets `max(1, round(per / 2))` curves at
 * the straight fan's angles (`horizonQuarterAngles`), closer together near the horizon and none within
 * FAN_HORIZON_CLEAR_DEG of it. The second quarter mirrors the first: `180 - psi` for each `psi`. The angles come in
 * increasing order.
 *
 * The upright direction keeps even angles, `180 * j / per` for j = 0 to per - 1, measured from the plane holding the
 * view direction, as the straight guides' vertical lines are evenly spread.
 */
export function boxCurveAngles(per: number, level: boolean): number[] {
  if (!level) {
    return Array.from({length: Math.max(0, per)}, (_, j) => (Math.PI * j) / per);
  }
  const psis = horizonQuarterAngles(Math.max(1, Math.round(per / 2)));
  return [...psis, ...psis.map(psi => Math.PI - psi).reverse()];
}

/**
 * Curved guides that meet at the marked points: for each of the three directions, the great circles through that
 * direction, turned around it, plus the horizon (the great circle through the two level directions). The two level
 * directions measure their turning from the horizon, which is drawn once, as the horizon; their circles sit closer
 * together near it (TASK-0068). The upright direction's circles are evenly spread. `boxCurveAngles` gives the angles,
 * for about min(count, BOX_CURVES_PER_DIRECTION) circles per direction. Takes three points, or two points read as two
 * directions at right angles (see `fitView`). Null when the points cannot be a square box's corners.
 */
export function boxGuides(points: Point[], rect: Rect, count: number): CurvedLines | null {
  const view = fitView(points, rect);
  if (!view) {
    return null;
  }
  if (count < 1) {
    return {horizons: [], others: []};
  }
  const per = Math.min(count, BOX_CURVES_PER_DIRECTION);
  const horizons: Curve[] = [];
  const others: Curve[] = [];
  const parts: GuidePart[] = [];
  const levels = [0, 1, 2].filter(i => i !== view.up);
  const level0 = view.dirs[levels[0]];
  const level1 = view.dirs[levels[1]];
  const perp = (d: Vec3, from: Vec3): Vec3 => {
    const k = dot3(d, from);
    return norm3([from[0] - k * d[0], from[1] - k * d[1], from[2] - k * d[2]]);
  };
  horizons.push(...greatCircle(level0, perp(level0, level1), view));
  // The level families start at the horizon; the upright family starts at the plane holding the view direction, whose
  // member is the straight line through the centre of view.
  const reference = (i: number): Vec3 => {
    if (i === levels[0]) {
      return perp(level0, level1);
    }
    if (i === levels[1]) {
      return perp(level1, level0);
    }
    const toView = perp(view.dirs[i], [0, 0, 1]);
    return Number.isFinite(toView[0]) ? toView : perp(view.dirs[i], level0);
  };
  for (let i = 0; i < 3; i++) {
    const d = view.dirs[i];
    const e1 = reference(i);
    const e2 = cross3(d, e1);
    for (const phi of boxCurveAngles(per, i !== view.up)) {
      const w: Vec3 = [
        Math.cos(phi) * e1[0] + Math.sin(phi) * e2[0],
        Math.cos(phi) * e1[1] + Math.sin(phi) * e2[1],
        Math.cos(phi) * e1[2] + Math.sin(phi) * e2[2],
      ];
      const circles = greatCircle(d, w, view);
      others.push(...circles);
      parts.push(...circles.map((): GuidePart => (i === view.up ? 'vertical' : 'guide')));
    }
  }
  return clipAll({horizons, others, parts}, rect);
}

/** What two points mean with Curved: two directions at right angles, as a box's two points do, or the two ends of a four-point horizon. */
export type TwoPointsChoice = 'directions' | 'ends';

/**
 * The curved guides the marks give inside `rect`: fish-eye for one point (the circle defaults to reach the rectangle's
 * corner farthest from the point, so the guides fill it; `circle` replaces both), curves that meet at the points for any three points (`boxGuides`),
 * and for two level points either those same two-direction curves (the default) or, with `twoPoints: 'ends'`, the
 * four-point grid, whether the points came from crosses or from a box. `floorGrid` applies to the fish-eye guides
 * (TASK-0061) and the four-point grid (TASK-0063), not to the two-direction or three-point curves. `tilt`, the lean of a
 * one-point horizon in radians, turns the fish-eye guides about their centre (TASK-0066); two or three points ignore it.
 * `bend` (default 'upright') is the way bent fish-eye spokes curve (TASK-0067).
 * Null for any other marks, or when three points cannot be a square box's corners.
 */
export function curvedGuides(
  points: Point[],
  rect: Rect,
  count: number,
  options: {spokes?: SpokeStyle; bend?: BendDirection; circle?: {centre: Point; radius: number} | null; box?: boolean; twoPoints?: TwoPointsChoice; floorGrid?: boolean; tilt?: number} = {},
): CurvedLines | null {
  if (points.length === 3) {
    return boxGuides(points, rect, count);
  }
  if (points.length === 1) {
    const centre = options.circle?.centre ?? points[0];
    // Without a drawn circle the sphere's size is unknown, so the guides fill the panel (Edwin, 2026-12-10).
    const radius =
      options.circle?.radius ??
      Math.max(
        ...[rect.left, rect.right].flatMap(x => [rect.top, rect.bottom].map(y => Math.hypot(x - centre.x, y - centre.y))),
      );
    return fishEyeGuides(centre, radius, count, options.spokes ?? 'straight', rect, options.floorGrid ?? false, options.tilt ?? 0, options.bend ?? 'upright');
  }
  if (points.length === 2 && points.every(pt => !isVerticalPoint(rect, pt))) {
    if (options.twoPoints !== 'ends') {
      return boxGuides(points, rect, count);
    }
    return fourPointGuides(points[0], points[1], rect, count, options.floorGrid ?? false);
  }
  return null;
}

/** One curve with the pen colour it is drawn in, and its part for the tag. */
export type PaintedCurve = {points: Point[]; penColor: number; penWidth: number; part: GuidePart};

/** Gives every horizon the horizon colour and width and every other curve the chosen shade and width, horizons first. */
export function paintCurves(lines: CurvedLines, shade: number, horizonColor: number, horizonWidth: number = GUIDE_WIDTH, lineWidth: number = GUIDE_WIDTH): PaintedCurve[] {
  return [
    ...lines.horizons.map(points => ({points, penColor: horizonColor, penWidth: horizonWidth, part: 'horizon' as GuidePart})),
    ...lines.others.map((points, i) => ({points, penColor: shade, penWidth: lineWidth, part: lines.parts?.[i] ?? ('guide' as GuidePart)})),
  ];
}
