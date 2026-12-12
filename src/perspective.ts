/**
 * Pure geometry for perspective guide lines. No Supernote APIs here, so it can be unit-tested.
 * Coordinates are page pixels: origin top-left, x to the right, y down.
 */

export type Point = {x: number; y: number};
export type Size = {width: number; height: number};
export type Segment = {a: Point; b: Point};
export type Rect = {left: number; top: number; right: number; bottom: number};

/** The page as a rectangle from (0, 0) to its width and height. */
export function pageRect(page: Size): Rect {
  return {left: 0, top: 0, right: page.width, bottom: page.height};
}

function toRect(area: Size | Rect): Rect {
  return 'left' in area ? area : pageRect(area);
}

/**
 * Clips the segment p0-p1 to a rectangle (Liang-Barsky). A Size means the page: (0, 0) to its width and height.
 * Returns null when no part of the segment lies inside the rectangle.
 */
export function clipToPage(p0: Point, p1: Point, area: Size | Rect): Segment | null {
  const r0 = toRect(area);
  const dx = p1.x - p0.x;
  const dy = p1.y - p0.y;
  let t0 = 0;
  let t1 = 1;
  const edges: Array<[number, number]> = [
    [-dx, p0.x - r0.left],
    [dx, r0.right - p0.x],
    [-dy, p0.y - r0.top],
    [dy, r0.bottom - p0.y],
  ];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) {
        return null;
      }
      continue;
    }
    const r = q / p;
    if (p < 0) {
      if (r > t1) {
        return null;
      }
      if (r > t0) {
        t0 = r;
      }
    } else {
      if (r < t0) {
        return null;
      }
      if (r < t1) {
        t1 = r;
      }
    }
  }
  return {
    a: {x: p0.x + t0 * dx, y: p0.y + t0 * dy},
    b: {x: p0.x + t1 * dx, y: p0.y + t1 * dy},
  };
}

/**
 * One-point perspective: `count` rays from the vanishing point, evenly spaced around the full circle and starting
 * at 0 degrees, each cut off at the page edge. With an even count, the rays at 0 and 180 degrees form the horizon.
 * Rays that miss the page (possible when the vanishing point is off the page) are left out.
 */
export function onePointFan(page: Size, vp: Point, count: number): Segment[] {
  const reach = 2 * (page.width + page.height) + Math.abs(vp.x) + Math.abs(vp.y);
  const segments: Segment[] = [];
  for (let k = 0; k < count; k++) {
    const angle = (2 * Math.PI * k) / count;
    const end = {x: vp.x + reach * Math.cos(angle), y: vp.y + reach * Math.sin(angle)};
    const clipped = clipToPage(vp, end, page);
    if (clipped && length(clipped) >= 1) {
      segments.push(roundSegment(clipped));
    }
  }
  return segments;
}

function length(s: Segment): number {
  return Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
}

function roundSegment(s: Segment): Segment {
  return {a: roundPoint(s.a), b: roundPoint(s.b)};
}

/** Rounds to whole pixels; `+ 0` turns -0 into 0. */
function roundPoint(p: Point): Point {
  return {x: Math.round(p.x) + 0, y: Math.round(p.y) + 0};
}

/**
 * The smallest range of directions (radians) that reaches every corner of the rectangle from a point outside it.
 * Returns the start angle and the width of the range (always under 180 degrees), so a range that crosses the
 * 180-degree line is still one start plus one width, with no wrap-around to handle.
 */
export function angleRangeToRect(rect: Rect, from: Point): {start: number; span: number} {
  const corners = [
    {x: rect.left, y: rect.top},
    {x: rect.right, y: rect.top},
    {x: rect.right, y: rect.bottom},
    {x: rect.left, y: rect.bottom},
  ];
  const angles = corners.map(c => Math.atan2(c.y - from.y, c.x - from.x)).sort((a, b) => a - b);
  // The corners sit on a circle of directions. The range we want is the circle minus the widest empty gap.
  let gapStart = 0;
  let gapWidth = -1;
  for (let i = 0; i < angles.length; i++) {
    const next = i + 1 < angles.length ? angles[i + 1] : angles[0] + 2 * Math.PI;
    if (next - angles[i] > gapWidth) {
      gapWidth = next - angles[i];
      gapStart = i;
    }
  }
  const start = angles[(gapStart + 1) % angles.length];
  return {start, span: 2 * Math.PI - gapWidth};
}

function insideRect(rect: Rect, p: Point): boolean {
  return p.x >= rect.left && p.x <= rect.right && p.y >= rect.top && p.y <= rect.bottom;
}

/**
 * Guide lines from a vanishing point, limited to a rectangle (the page, or a panel on it).
 * Inside the rectangle: `count` lines every 360/count degrees, starting at `startAngle` (radians, 0 when not given;
 * with 0 this is what onePointFan does). A tilted horizon passes its angle here, so one ray runs along it.
 * Outside it: all `count` lines go across the rectangle, spaced evenly over only the directions that reach it.
 * Each line takes the middle of its share of that range, so none runs along an edge or touches only a corner.
 * Each line starts where it enters the rectangle (or at the point, when inside) and ends where it leaves.
 * `startAngle` has no effect when the point is outside.
 */
export function fanOverRect(rect: Rect, vp: Point, count: number, startAngle: number = 0): Segment[] {
  if (count <= 0 || rect.right <= rect.left || rect.bottom <= rect.top) {
    return [];
  }
  const reach = 2 * (rect.right - rect.left + rect.bottom - rect.top) + Math.abs(vp.x) + Math.abs(vp.y);
  const inside = insideRect(rect, vp);
  const range = inside ? null : angleRangeToRect(rect, vp);
  const segments: Segment[] = [];
  for (let k = 0; k < count; k++) {
    const angle = range ? range.start + (range.span * (k + 0.5)) / count : startAngle + (2 * Math.PI * k) / count;
    const end = {x: vp.x + reach * Math.cos(angle), y: vp.y + reach * Math.sin(angle)};
    const clipped = clipToPage(vp, end, rect);
    if (clipped && length(clipped) >= 1) {
      segments.push(roundSegment(clipped));
    }
  }
  return segments;
}


/** A level point's fan has `count` times this many lines in total: 36 at the default 24 (TASK-0059). */
export const FAN_LINES_FACTOR = 1.5;

/** How strongly a level point's fan crowds toward the horizon: 1 would be even angles, higher packs more lines near it. */
export const FAN_HORIZON_POWER = 2.2;

/** A fan line closer than this many degrees to the horizon is left out; the horizon itself is drawn anyway. */
export const FAN_HORIZON_CLEAR_DEG = 1.2;

/** A fan line whose piece inside the rectangle is shorter than this many pixels is left out. */
const FAN_MIN_PIECE_PX = 20;

/**
 * The angles from the horizon, in radians, of `n` lines in one quarter whose angles run from `lo` to `hi` (by default
 * the whole quarter, 0 to 90 degrees), closer together near the horizon: line `i` (1 to `n`) is at
 * `lo + (hi - lo) * ((i - 0.5) / n) ** FAN_HORIZON_POWER`. An angle under FAN_HORIZON_CLEAR_DEG is left out, so nothing
 * is drawn on top of the horizon. The angles come from the horizon outward. The straight fan (`fanDirections`) and the
 * curves from two points or a box (`boxCurveAngles` in guides.ts, TASK-0068) both use it.
 */
export function horizonQuarterAngles(n: number, lo: number = 0, hi: number = Math.PI / 2): number[] {
  const clear = (FAN_HORIZON_CLEAR_DEG * Math.PI) / 180;
  const angles: number[] = [];
  for (let i = 1; i <= n; i++) {
    const psi = lo + (hi - lo) * ((i - 0.5) / n) ** FAN_HORIZON_POWER;
    if (psi >= clear) {
      angles.push(psi);
    }
  }
  return angles;
}

function strictlyInside(rect: Rect, p: Point): boolean {
  return p.x > rect.left && p.x < rect.right && p.y > rect.top && p.y < rect.bottom;
}

/**
 * The directions of a level vanishing point's fan, closer together near the horizon (TASK-0059, TASK-0066). Angles are
 * in radians, page coordinates (y down). `horizonAngle` is the horizon's direction (0 for a level horizon). With no
 * `rect` (the fish-eye guides' whole circle) the point counts as inside, and all four quarters are used.
 *
 * The horizon through the point and the line at right angles to it split the directions into four quarters. In each
 * quarter a direction is named by its angle from the horizon, 0 to 90 degrees. A point inside the rectangle uses the
 * whole 0 to 90 degrees in every quarter. A point outside uses, per quarter, only the angles that reach the rectangle
 * (`angleRangeToRect`, cut at the quarter boundaries); a quarter with none gets no lines.
 *
 * The fan has `Math.round(count * FAN_LINES_FACTOR)` lines, shared between the quarters in proportion to their range of
 * angles, at least 1 each. In a quarter with `n` lines and angles `lo` to `hi`, line `i` (1 to `n`) is at
 * `lo + (hi - lo) * ((i - 0.5) / n) ** FAN_HORIZON_POWER`, so the gaps grow away from the horizon. A direction within
 * FAN_HORIZON_CLEAR_DEG of the horizon is left out. The directions come quarter by quarter, each from the horizon outward.
 */
export function fanDirections(rect: Rect | null, vp: Point, count: number, horizonAngle: number = 0): number[] {
  if (!(count > 0) || (rect !== null && (rect.right <= rect.left || rect.bottom <= rect.top))) {
    return [];
  }
  const h = Number.isFinite(horizonAngle) ? horizonAngle : 0;
  const quarter = Math.PI / 2;
  // Quarter k covers directions h + k * 90 to h + (k + 1) * 90 degrees. Its angle from the horizon is measured from
  // the horizon edge of the quarter: the start for quarters 0 and 2, the end for quarters 1 and 3.
  const ranges: Array<{k: number; lo: number; hi: number}> = [];
  if (rect === null || strictlyInside(rect, vp)) {
    for (let k = 0; k < 4; k++) {
      ranges.push({k, lo: 0, hi: quarter});
    }
  } else {
    const {start, span} = angleRangeToRect(rect, vp);
    const twoPi = 2 * Math.PI;
    const a = (((start - h) % twoPi) + twoPi) % twoPi; // the range is a to a + span, relative to the horizon
    for (let k = 0; k < 4; k++) {
      const q0 = k * quarter;
      const q1 = q0 + quarter;
      for (const shift of [0, -twoPi]) {
        const t0 = Math.max(q0, a + shift);
        const t1 = Math.min(q1, a + span + shift);
        if (t1 - t0 > 1e-12) {
          // Angles from the horizon: from the quarter's start for k = 0 and 2, from its end for k = 1 and 3.
          const lo = k % 2 === 0 ? t0 - q0 : q1 - t1;
          const hi = k % 2 === 0 ? t1 - q0 : q1 - t0;
          ranges.push({k, lo, hi});
        }
      }
    }
  }
  const totalSpan = ranges.reduce((sum, r) => sum + (r.hi - r.lo), 0);
  if (!(totalSpan > 0)) {
    return [];
  }
  const total = Math.round(count * FAN_LINES_FACTOR);
  const angles: number[] = [];
  for (const {k, lo, hi} of ranges) {
    const n = Math.max(1, Math.round((total * (hi - lo)) / totalSpan));
    for (const psi of horizonQuarterAngles(n, lo, hi)) {
      angles.push(k % 2 === 0 ? h + k * quarter + psi : h + (k + 1) * quarter - psi);
    }
  }
  return angles;
}

/**
 * The fan of a level vanishing point (one on the horizon), with its lines closer together near the horizon (TASK-0059):
 * one line in each direction of `fanDirections`. `horizonAngle` is the horizon's direction in radians (page coordinates,
 * y down; 0 for a level horizon). A line whose piece inside the rectangle is under 20 px is left out. Each line is cut to
 * the rectangle and rounded to whole pixels, as in `fanOverRect`.
 */
export function fanTowardHorizon(rect: Rect, vp: Point, count: number, horizonAngle: number = 0): Segment[] {
  const angles = fanDirections(rect, vp, count, horizonAngle);
  const reach = 2 * (rect.right - rect.left + rect.bottom - rect.top) + Math.abs(vp.x) + Math.abs(vp.y);
  const segments: Segment[] = [];
  for (const angle of angles) {
    const end = {x: vp.x + reach * Math.cos(angle), y: vp.y + reach * Math.sin(angle)};
    const clipped = clipToPage(vp, end, rect);
    if (clipped && length(clipped) >= FAN_MIN_PIECE_PX) {
      segments.push(roundSegment(clipped));
    }
  }
  return segments;
}
