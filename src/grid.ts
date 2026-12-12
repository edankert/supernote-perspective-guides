/**
 * Floor grid: lines of equal square floor tiles that shrink toward the horizon, worked out from one or two level
 * vanishing points alone (FEAT-0007, TASK-0053). Pure maths; nothing here imports sn-plugin-lib.
 * Coordinates are page pixels: origin top-left, x to the right, y down.
 *
 * Words used below:
 * - Horizon direction `u`: unit vector along the horizon, pointing right on the page.
 * - Floor normal `n`: unit vector at right angles to `u`, pointing to the side the grid is drawn on.
 * - Centre `C`: the point on the horizon straight ahead of the viewer.
 * - Viewing distance `F`: how far the viewer's eye is from `C`, in page pixels.
 * - Measuring line: the line parallel to the horizon through the panel corner farthest from it, on the grid's side.
 *   Ground distances along this line show at one even scale, so equal steps on it are equal steps on the floor.
 *
 * A ground point at sideways distance X and depth Z lands on the page at C + (F / Z) * (X * u + H * n).
 */
import {clipToPage} from './perspective';
import type {Point, Rect, Segment} from './perspective';
import {MIN_PIECE_PX} from './pixels';

/**
 * Two neighbouring grid lines are never closer than this at both ends (24 px is about 2 mm on the page). Tiles shrink toward the horizon, so when the next
 * line would be closer, the walk doubles its stride (every second tile line, then every fourth, ...) and goes on; far
 * away the grid shows blocks of tiles. A line within half this distance of the horizon itself ends the walk. A first guess, to tune on
 * the device.
 */
export const MIN_GRID_GAP_PX = 24;

/** A tile side on the measuring line is never shorter than this, however high the line count. A first guess, to tune on the device. */
export const MIN_TILE_PX = 20;

/**
 * Each family of grid lines has at most this many lines. A family that would have more is built again with twice the
 * gap, so the limit thins the lines everywhere and never cuts them off short of the horizon. A first guess, to tune on
 * the device.
 */
export const MAX_GRID_LINES = 80;

/** The stride stops doubling here; a walk that still bunches then ends. */
const MAX_STRIDE = 2 ** 20;

/** Safety limit on how many steps one walk along the measuring line may take, kept or not. */
const MAX_WALK_STEPS = 4000;

/** A straight line as a point on it and a unit direction. */
export type Line = {p: Point; dir: Point};

/**
 * One kept grid line. `p` is where it crosses the measuring line (for the one-point lines across the view, a point on
 * the line straight below `C`), `dir` its unit direction, `k` its step number counted from the anchor line, and
 * `piece` the part inside the panel, rounded to whole pixels. Neighbours in a family are one tile apart near the
 * viewer; toward the horizon their step numbers are 2, 4, 8, ... apart (see MIN_GRID_GAP_PX).
 */
export type GridLine = Line & {k: number; piece: Segment};

/**
 * Everything the grid is built from, before rounding, so tests can check the geometry exactly.
 * - `points`: the level vanishing points, left one first. Family 1 runs to points[0], family 2 to points[1] (two
 *   points); with one point, family 2 runs parallel to the horizon.
 * - `horizon`: `c` is C, `u` the horizon direction, `n` the side the grid is on (flipped for a ceiling grid).
 * - `f`: the viewing distance F. `m`: the measuring line's distance from the horizon. `tile`: s, a tile side's page
 *   length along the measuring line. `d1`, `d2`: the step between family-1 and family-2 lines on the measuring line
 *   (`d2` is null with one point, whose family-2 lines are spaced by depth instead).
 * - `ceiling`: true when the horizon is below the whole panel and the grid is on the ceiling side.
 */
export type FloorGridFamilies = {
  points: Point[];
  horizon: {c: Point; u: Point; n: Point};
  f: number;
  m: number;
  tile: number;
  d1: number;
  d2: number | null;
  ceiling: boolean;
  family1: GridLine[];
  family2: GridLine[];
};

export type FloorGridOptions = {vertical?: Point; tilt?: number};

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
 * The lines of a floor grid inside the panel `rect`, rounded to whole pixels. `level` holds one or two level vanishing
 * points; any other number gives no lines. `count` is the "Number of lines" setting: more lines give smaller tiles.
 * `opts.vertical` is a third, vertical vanishing point (two points only). `opts.tilt` is the horizon's lean in radians
 * (one point only).
 */
export function floorGrid(level: Point[], rect: Rect, count: number, opts?: FloorGridOptions): Segment[] {
  const families = floorGridFamilies(level, rect, count, opts);
  if (!families) {
    return [];
  }
  return [...families.family1, ...families.family2].map(line => line.piece);
}

/** The two families of grid lines, with the values they were built from; null when there is no grid to draw. */
export function floorGridFamilies(level: Point[], rect: Rect, count: number, opts?: FloorGridOptions): FloorGridFamilies | null {
  if (level.length < 1 || level.length > 2 || !level.every(finite)) {
    return null;
  }
  if (!(rect.right > rect.left && rect.bottom > rect.top) || !(count > 0) || !Number.isFinite(count)) {
    return null;
  }
  const box = corners(rect);
  let c: Point;
  let u: Point;
  let f: number;
  let points: Point[];
  let a = 0;
  let b = 0;
  if (level.length === 2) {
    // V1 is the left point, so u runs from left to right.
    const [v1, v2] = [...level].sort((p, q) => p.x - q.x || p.y - q.y);
    const span = dist(v1, v2);
    if (!(span >= 1)) {
      return null;
    }
    u = unit(sub(v2, v1));
    const along = (p: Point) => dot(sub(p, v1), u) / span; // 0 at V1, 1 at V2
    let t = Math.min(0.9, Math.max(0.1, along({x: (rect.left + rect.right) / 2, y: (rect.top + rect.bottom) / 2})));
    if (opts?.vertical && finite(opts.vertical)) {
      const tv = along(opts.vertical);
      if (tv > 0 && tv < 1) {
        t = tv;
      }
    }
    c = add(v1, mul(u, t * span));
    a = t * span;
    b = (1 - t) * span;
    // Two level points at right angles fix the viewing distance: no lens is assumed.
    f = Math.sqrt(a * b);
    points = [v1, v2];
  } else {
    const tilt = opts?.tilt !== undefined && Number.isFinite(opts.tilt) ? opts.tilt : 0;
    c = level[0];
    u = {x: Math.cos(tilt), y: Math.sin(tilt)};
    // One point does not fix the viewing distance; assume a normal lens, as far away as the panel's diagonal is long.
    f = Math.hypot(rect.right - rect.left, rect.bottom - rect.top);
    points = [c];
  }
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
  if (!(m > 0) || !(f > 0)) {
    return null;
  }
  const extent = Math.abs((rect.right - rect.left) * u.x) + Math.abs((rect.bottom - rect.top) * u.y);
  const tile = Math.max((2 * extent) / count, MIN_TILE_PX);
  const anchor = add(c, mul(n, m)); // C's foot on the measuring line
  const horizon = {c, u, n};

  if (level.length === 2) {
    const [v1, v2] = points;
    const d1 = (tile * Math.sqrt(b * b + f * f)) / b;
    const d2 = (tile * Math.sqrt(a * a + f * f)) / a;
    return {
      points,
      horizon,
      f,
      m,
      tile,
      d1,
      d2,
      ceiling,
      family1: fanFamily(v1, anchor, u, n, d1, rect, box),
      family2: fanFamily(v2, anchor, u, n, d2, rect, box),
    };
  }
  const minHeight = Math.max(0, Math.min(...heights));
  return {
    points,
    horizon,
    f,
    m,
    tile,
    d1: tile,
    d2: null,
    ceiling,
    family1: fanFamily(c, anchor, u, n, tile, rect, box),
    family2: depthFamily(c, u, n, m, tile, f, minHeight, rect),
  };
}

/**
 * The range of measuring-line positions, as distances along u from the anchor, whose line from `v` meets the part of
 * the panel on the grid's side of the horizon. Either end can be infinite: when that part of the panel touches the
 * horizon, lines in that direction meet the panel ever closer to the horizon and never stop meeting it.
 */
function reachOnMeasuringLine(v: Point, anchor: Point, u: Point, n: Point, m: number, box: Point[]): {lo: number; hi: number} {
  const h = box.map(p => dot(sub(p, v), n));
  // The panel's corners on the grid side, and the points where its edges cross the horizon.
  const shape: Point[] = [];
  for (let i = 0; i < box.length; i++) {
    const j = (i + 1) % box.length;
    if (h[i] >= 0) {
      shape.push(box[i]);
    }
    if ((h[i] < 0 && h[j] > 0) || (h[i] > 0 && h[j] < 0)) {
      shape.push(add(box[i], mul(sub(box[j], box[i]), h[i] / (h[i] - h[j]))));
    }
  }
  const offset = dot(sub(v, anchor), u);
  let lo = Infinity;
  let hi = -Infinity;
  for (const q of shape) {
    const height = dot(sub(q, v), n);
    const side = dot(sub(q, v), u);
    let x: number;
    if (height > 1e-9) {
      // Where the line from v through q crosses the measuring line.
      x = offset + (side * m) / height;
    } else if (Math.abs(side) > 1e-9) {
      x = side > 0 ? Infinity : -Infinity;
    } else {
      continue; // q is the vanishing point itself
    }
    lo = Math.min(lo, x);
    hi = Math.max(hi, x);
  }
  return {lo, hi};
}

/** True when both ends of the piece are within `gap` of the matching ends of the previous kept piece. */
function bunched(piece: Segment, prev: Segment | null, gap: number): boolean {
  return prev !== null && dist(piece.a, prev.a) <= gap && dist(piece.b, prev.b) <= gap;
}

/** Builds a family with the usual gap; while it has more than MAX_GRID_LINES lines, builds it again with twice the gap. */
function withinLimit(build: (gap: number) => GridLine[]): GridLine[] {
  let gap = MIN_GRID_GAP_PX;
  let lines = build(gap);
  for (let tries = 0; tries < 8 && lines.length > MAX_GRID_LINES; tries++) {
    gap *= 2;
    lines = build(gap);
  }
  return nearestToAnchor(lines);
}

/** True when both ends of the piece are within `gap` of the horizon through `onHorizon`: the horizon line stands in for it. The walks pass half their line gap. */
function atHorizon(piece: Segment, onHorizon: Point, n: Point, gap: number): boolean {
  return Math.abs(dot(sub(piece.a, onHorizon), n)) <= gap && Math.abs(dot(sub(piece.b, onHorizon), n)) <= gap;
}

function pieceLength(s: Segment): number {
  return dist(s.a, s.b);
}

/** Keeps at most MAX_GRID_LINES lines, those nearest the anchor; `lines` is sorted by k. */
function nearestToAnchor(lines: GridLine[]): GridLine[] {
  let lo = 0;
  let hi = lines.length;
  while (hi - lo > MAX_GRID_LINES) {
    if (Math.abs(lines[lo].k) > Math.abs(lines[hi - 1].k)) {
      lo++;
    } else {
      hi--;
    }
  }
  return lines.slice(lo, hi);
}

/**
 * Lines from the vanishing point `v` through measuring-line points `step` apart, anchored at `anchor`. The walk goes
 * outward from the anchor, first along u, then against it. When a line bunches against the previous kept one (both ends
 * within MIN_GRID_GAP_PX), the stride doubles and the walk goes on at whole multiples of the new stride, so every line
 * is still a tile edge. A direction stops when its lines can no longer meet the panel, or reach the horizon.
 */
function fanFamily(v: Point, anchor: Point, u: Point, n: Point, step: number, rect: Rect, box: Point[]): GridLine[] {
  const m = dot(sub(anchor, v), n);
  const reach = reachOnMeasuringLine(v, anchor, u, n, m, box);
  if (!(reach.hi >= reach.lo)) {
    return [];
  }
  const kLo = reach.lo / step;
  const kHi = reach.hi / step;
  const walk = (sign: 1 | -1, prevStart: Segment | null, gap: number): GridLine[] => {
    const kept: GridLine[] = [];
    let prev = prevStart;
    let stride = 1;
    // Skip ahead over lines that miss the panel but are followed by lines that meet it.
    let k = sign > 0 ? Math.max(0, Math.ceil(kLo)) : Math.min(-1, Math.floor(kHi));
    for (let steps = 0; steps < MAX_WALK_STEPS; steps++) {
      if (k < kLo || k > kHi) {
        break;
      }
      const p = add(anchor, mul(u, k * step));
      const cut = clipToPage(v, p, rect);
      if (cut) {
        const piece = {a: roundPoint(cut.a), b: roundPoint(cut.b)};
        if (atHorizon(piece, v, n, gap / 2)) {
          break;
        }
        if (bunched(piece, prev, gap)) {
          if (stride >= MAX_STRIDE) {
            break;
          }
          // Too close to the line before: go on with every second line of the current ones, starting past this one.
          stride *= 2;
          k = sign > 0 ? (Math.floor(k / stride) + 1) * stride : (Math.ceil(k / stride) - 1) * stride;
          continue;
        }
        if (pieceLength(piece) >= MIN_PIECE_PX) {
          kept.push({p, dir: unit(sub(p, v)), k, piece});
          prev = piece;
        }
      }
      k += sign * stride;
    }
    return kept;
  };
  return withinLimit(gap => {
    const right = walk(1, null, gap);
    // The walk against u compares its first line with the kept line nearest the anchor on the other side.
    const left = walk(-1, right.length > 0 ? right[0].piece : null, gap);
    return [...left.reverse(), ...right];
  });
}

/**
 * One-point lines across the view: parallel to the horizon, at page distance m / (1 + j * tile / f) from it for
 * j = 1, 2, 3, ... (equal steps in depth on the floor). Line j = 0 is the measuring line itself. It passes through the
 * panel's farthest corner, so it only touches the panel at that corner or runs along its edge, and is always left out.
 * As in `fanFamily`, a line that bunches against the one before doubles the stride, and the walk ends at the horizon.
 */
function depthFamily(c: Point, u: Point, n: Point, m: number, tile: number, f: number, minHeight: number, rect: Rect): GridLine[] {
  const reach = 2 * (rect.right - rect.left + rect.bottom - rect.top) + dist(c, {x: rect.left, y: rect.top});
  return withinLimit(gap => depthWalk(c, u, n, m, tile, f, minHeight, rect, reach, gap));
}

function depthWalk(c: Point, u: Point, n: Point, m: number, tile: number, f: number, minHeight: number, rect: Rect, reach: number, gap: number): GridLine[] {
  const kept: GridLine[] = [];
  let prev: Segment | null = null;
  let stride = 1;
  let j = 1;
  for (let steps = 0; steps < MAX_WALK_STEPS; steps++) {
    const y = m / (1 + (j * tile) / f);
    if (y < minHeight || y <= gap / 2) {
      break; // this line, and every deeper one, passes beyond the panel or sits on the horizon
    }
    const p = add(c, mul(n, y));
    const cut = clipToPage(add(p, mul(u, -reach)), add(p, mul(u, reach)), rect);
    if (cut) {
      const piece = {a: roundPoint(cut.a), b: roundPoint(cut.b)};
      if (bunched(piece, prev, gap)) {
        if (stride >= MAX_STRIDE) {
          break;
        }
        stride *= 2;
        j = (Math.floor(j / stride) + 1) * stride;
        continue;
      }
      if (pieceLength(piece) >= MIN_PIECE_PX) {
        kept.push({p, dir: u, k: j, piece});
        prev = piece;
      }
    }
    j += stride;
  }
  return kept;
}
