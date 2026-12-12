/**
 * Floor grid: lines across the floor, parallel to the horizon, spaced by equal steps in depth on the floor, worked out
 * from the horizon of one or two level vanishing points (FEAT-0007, TASK-0053, TASK-0059, TASK-0060). The lines from
 * the vanishing points are the fans (`fanTowardHorizon` in `src/perspective.ts`); the grid adds only the lines across.
 * Pure maths; nothing here imports sn-plugin-lib. Coordinates are page pixels: origin top-left, x to the right, y down.
 *
 * Words used below:
 * - Horizon direction `u`: unit vector along the horizon, pointing right on the page.
 * - Floor normal `n`: unit vector at right angles to `u`, pointing to the side the grid is drawn on.
 * - Foot `C`: the point on the horizon nearest the panel's centre. Any point on the horizon would do; this one keeps
 *   the numbers small.
 * - Measuring line: the line parallel to the horizon through the panel corner farthest from it, on the grid's side.
 *
 * A floor point at depth Z shows at page distance H / Z from the horizon, so lines at m / (1 + j * r) are equal steps
 * in depth on the floor. The size of one step is a free choice when only lines across are drawn; it is set by the
 * "Number of lines" alone, so one point and two points on the same horizon give the same lines (TASK-0060).
 */
import {clipToPage} from './perspective';
import type {Point, Rect, Segment} from './perspective';
import {MIN_PIECE_PX} from './pixels';

/**
 * The lines across stop at the first one closer than this many pixels to the line before it: the floor steps shrink
 * toward the horizon, and every later line would be closer still (TASK-0059). No line is skipped and no gap is widened.
 */
export const ACROSS_MIN_GAP_PX = 8;

/**
 * The step r between lines across is this divided by "Number of lines", at most 1 (TASK-0060). At the default 24 lines
 * r is 0.5, so the first line across is a third of the way from the measuring line to the horizon.
 */
export const ACROSS_STEP_LINES = 12;

/** Safety limit on how many lines across one walk may try, kept or not. */
const MAX_WALK_STEPS = 4000;

/** A straight line as a point on it and a unit direction. */
export type Line = {p: Point; dir: Point};

/**
 * One kept line across. `p` is where it crosses the line from C at right angles to the horizon, `dir` its unit
 * direction (the horizon direction), `k` its step number j counted from the measuring line, `y` its page distance from
 * the horizon before rounding, and `piece` the part inside the panel, rounded to whole pixels.
 */
export type GridLine = Line & {k: number; y: number; piece: Segment};

/**
 * Everything the lines across are built from, before rounding, so tests can check the geometry exactly.
 * - `points`: the level vanishing points, left one first.
 * - `horizon`: `c` is C, `u` the horizon direction, `n` the side the grid is on (flipped for a ceiling grid).
 * - `m`: the measuring line's distance from the horizon. `step`: r (`acrossStep`), so line j is at page distance
 *   m / (1 + j * r) from the horizon.
 * - `ceiling`: true when the horizon is below the whole panel and the grid is on the ceiling side.
 * - `lines`: the kept lines across, nearest the viewer first.
 */
export type FloorGridAcross = {
  points: Point[];
  horizon: {c: Point; u: Point; n: Point};
  m: number;
  step: number;
  ceiling: boolean;
  lines: GridLine[];
};

export type FloorGridOptions = {tilt?: number};

const sub = (p: Point, q: Point): Point => ({x: p.x - q.x, y: p.y - q.y});
const add = (p: Point, q: Point): Point => ({x: p.x + q.x, y: p.y + q.y});
const mul = (p: Point, k: number): Point => ({x: p.x * k, y: p.y * k});
const dot = (p: Point, q: Point): number => p.x * q.x + p.y * q.y;
const dist = (p: Point, q: Point): number => Math.hypot(p.x - q.x, p.y - q.y);
const unit = (p: Point): Point => mul(p, 1 / Math.hypot(p.x, p.y));
const finite = (p: Point): boolean => Number.isFinite(p.x) && Number.isFinite(p.y);

/** Rounds to whole pixels; `+ 0` turns -0 into 0. */
const roundPoint = (p: Point): Point => ({x: Math.round(p.x) + 0, y: Math.round(p.y) + 0});

function corners(rect: Rect): Point[] {
  return [
    {x: rect.left, y: rect.top},
    {x: rect.right, y: rect.top},
    {x: rect.right, y: rect.bottom},
    {x: rect.left, y: rect.bottom},
  ];
}

/**
 * The step r between lines across for "Number of lines" `count`: r = min(ACROSS_STEP_LINES / count, 1). The first line
 * across is at m / (1 + r), so its gap below the measuring line is r / (1 + r) of m: a third at 24 lines, a ninth at
 * 96, and never more than half. It does not depend on the vanishing points or the panel (TASK-0060).
 */
export function acrossStep(count: number): number {
  return Math.min(ACROSS_STEP_LINES / count, 1);
}

/**
 * The lines across of a floor grid inside the panel `rect`, rounded to whole pixels. `level` holds one or two level
 * vanishing points; any other number gives no lines. `count` is the "Number of lines" setting: more lines give closer
 * lines across. `opts.tilt` is the horizon's lean in radians (one point only).
 */
export function floorGrid(level: Point[], rect: Rect, count: number, opts?: FloorGridOptions): Segment[] {
  const across = floorGridAcross(level, rect, count, opts);
  return across ? across.lines.map(line => line.piece) : [];
}

/** The lines across, with the values they were built from; null when there is no grid to draw. */
export function floorGridAcross(level: Point[], rect: Rect, count: number, opts?: FloorGridOptions): FloorGridAcross | null {
  if (level.length < 1 || level.length > 2 || !level.every(finite)) {
    return null;
  }
  if (!(rect.right > rect.left && rect.bottom > rect.top) || !(count > 0) || !Number.isFinite(count)) {
    return null;
  }
  const box = corners(rect);
  let u: Point;
  let points: Point[];
  if (level.length === 2) {
    // V1 is the left point, so u runs from left to right.
    const [v1, v2] = [...level].sort((p, q) => p.x - q.x || p.y - q.y);
    if (!(dist(v1, v2) >= 1)) {
      return null;
    }
    u = unit(sub(v2, v1));
    points = [v1, v2];
  } else {
    const tilt = opts?.tilt !== undefined && Number.isFinite(opts.tilt) ? opts.tilt : 0;
    u = {x: Math.cos(tilt), y: Math.sin(tilt)};
    points = [level[0]];
  }
  const centre = {x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2};
  const c = add(points[0], mul(u, dot(sub(centre, points[0]), u)));
  // n is u turned a quarter turn clockwise on the page, so it points down when the horizon is level.
  let n: Point = {x: -u.y, y: u.x};
  const heightOf = (p: Point) => dot(sub(p, c), n);
  let ceiling = false;
  if (Math.max(...box.map(heightOf)) <= 0) {
    // No part of the panel is on the floor side: the horizon is below it. Put the grid on the ceiling instead.
    n = mul(n, -1);
    ceiling = true;
  }
  const heights = box.map(heightOf);
  const m = Math.max(...heights);
  if (!(m > 0)) {
    return null;
  }
  const step = acrossStep(count);
  const minHeight = Math.max(0, Math.min(...heights));
  return {points, horizon: {c, u, n}, m, step, ceiling, lines: acrossLines(c, u, n, m, step, minHeight, rect)};
}

/**
 * Lines across: parallel to the horizon, at page distance m / (1 + j * r) from it for j = 1, 2, 3, ... (equal steps in
 * depth on the floor). Line j = 0 is the measuring line itself. It passes through the panel's farthest corner, so it only
 * touches the panel at that corner or runs along its edge, and is always left out. The walk stops at the first line that
 * passes beyond the panel, or that is closer than ACROSS_MIN_GAP_PX to the line before it (the measuring line, for j = 1).
 */
function acrossLines(c: Point, u: Point, n: Point, m: number, step: number, minHeight: number, rect: Rect): GridLine[] {
  const reach = 2 * (rect.right - rect.left + rect.bottom - rect.top) + dist(c, {x: rect.left, y: rect.top});
  const kept: GridLine[] = [];
  let prev = m;
  for (let j = 1; j <= MAX_WALK_STEPS; j++) {
    const y = m / (1 + j * step);
    if (y < minHeight || prev - y < ACROSS_MIN_GAP_PX) {
      break; // this line, and every deeper one, passes beyond the panel or crowds the one before
    }
    prev = y;
    const p = add(c, mul(n, y));
    const cut = clipToPage(add(p, mul(u, -reach)), add(p, mul(u, reach)), rect);
    if (cut) {
      const piece = {a: roundPoint(cut.a), b: roundPoint(cut.b)};
      if (dist(piece.a, piece.b) >= MIN_PIECE_PX) {
        kept.push({p, dir: u, k: j, y, piece});
      }
    }
  }
  return kept;
}
