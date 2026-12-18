/**
 * Reads the shapes a lasso returns (`getLassoGeometries`) as perspective marks: vanishing points and panels.
 * Pure maths and types; nothing here imports sn-plugin-lib, so it can be unit-tested.
 * Coordinates are page pixels: origin top-left, x to the right, y down.
 *
 * The only shapes a Supernote user draws are straight lines (its "Smart Straight Line"), so every mark is made of lines. Rules, in order:
 * 1. Lines the plugin drew (pen width 100 or 200, colour 0, 157 or 201) are ignored, so a frame with guides can be lassoed again.
 * 2. A face is four lines joined end to end in a loop (ends within FRAME_CORNER_GAP). A level rectangle sharing no line with
 *    another face is a panel (its bounding box). Every other face is part of a box: the opposite sides of a face share a direction,
 *    a line shared by two faces links them, and each direction whose edges are not parallel gives one vanishing point.
 * 3. An X (two short lines that cross within both of their lengths) is a point where they cross. Face lines are not reused.
 *    When that cross is the only point, its flatter bar sets the horizon's tilt (`tilt`): its lean in whole degrees,
 *    when that is not 0 and at most CROSS_TILT_MAX_DEG. A steeper flatter bar means an X, which keeps a level horizon.
 *    Two lines of any length that are all that is left, cross within both lengths and meet within PLUS_SQUARE_DEG of a right
 *    angle are a "+" as well, so a long leaning horizon with one line across it tilts the horizon (TASK-0111).
 * 4. A four-corner polygon is a panel (its bounding box), never a source of points. Polygons and circles are kept in case
 *    a firmware or another app stores them; nothing depends on them.
 * 5. A circle with a radius of at most SMALL_CIRCLE_RADIUS px is a point at its centre. A larger circle is not a point:
 *    it is returned beside the points as `circle` (the largest, if several), and sets the fish-eye circle. Alone it is
 *    still an error result, but that result carries the circle and the panels so Curved guides can use it.
 * 6. The remaining straight lines: exactly two make a point where they cross. With more, the flat line that the most others
 *    cross (segment to segment, ends within FRAME_CORNER_GAP) is the horizon, and each line crossing it gives a point. Every
 *    other line is left out and counted; nothing is paired by guessing.
 */

import type {Point, Rect} from './perspective';

/** The stored form of a shape, as narrow as this module needs. Extra device fields are allowed and ignored. */
export type MarkShape = {
  type: string;
  points?: Point[];
  penWidth?: number;
  penColor?: number;
  ellipseCenterPoint?: Point;
  ellipseMajorAxisRadius?: number;
  ellipseMinorAxisRadius?: number;
};

/** Lines closer than this to parallel never meet on a sensible page (a crossing 2 degrees off is about 29 line-lengths away). */
export const PARALLEL_LIMIT_DEG = 2;
/** A line tilted more than this from horizontal is steep. */
export const STEEP_DEG = 45;
/** A circle with a radius up to this many page pixels is a vanishing point; larger ones are not read as marks. */
export const SMALL_CIRCLE_RADIUS = 200;
/**
 * The plugin's own guide pen as it was before the tag: width 100 for the lines, 200 for a thick horizon, in black (0),
 * dark grey (157) or light grey (201). `isPluginGuide` still takes an untagged line in this pen for an old guide. A guide of any
 * other size is a guide only by its `pg1` tag (TASK-0079).
 */
export const GUIDE_WIDTH = 100;
/** The horizon's width when "Horizon: Thick" was one step above the thinnest line, as the guides drawn before the tag had it. */
export const HORIZON_WIDTH_THICK = 200;
const GUIDE_WIDTHS = [GUIDE_WIDTH, HORIZON_WIDTH_THICK];
const GUIDE_COLOURS = [0, 157, 201];
/** First guess, to tune after a device run. An X line is at most this many page pixels long (the page is 1920 x 2560). */
export const X_MAX_LINE_LENGTH = 250;
/** First guess, to tune after a device run. Two line ends within this many page pixels count as a frame corner. */
export const FRAME_CORNER_GAP = 40;
/** First guess, to tune after a device run. A frame side may be this many degrees off exactly horizontal or vertical. */
export const FRAME_TILT_DEG = 10;
/**
 * First guess, to tune on the device. A cross whose flatter bar leans more than this many degrees is an X (its bars lean
 * about 45 degrees) and gives no tilt, so an X keeps a level horizon. A "+" whose flatter bar leans less tilts the horizon.
 */
export const CROSS_TILT_MAX_DEG = 30;
/** Two lines left over that cross within both lengths and meet within this many degrees of a right angle are a "+", at any length. */
export const PLUS_SQUARE_DEG = 20;

export type MarksResult =
  /** Draw from these points, inside each panel (no panels: the page). `boxes` holds the points each drawn box gave; `leftOut` counts lines that fit no mark. */
  | {kind: 'ok'; points: Point[]; panels: Rect[]; boxes?: Point[][]; leftOut?: number; circle?: BigCircle; tilt?: number}
  /** Nothing to draw; `message` is a sentence for the user. */
  | {kind: 'error'; message: string; circle?: BigCircle; panels?: Rect[]};

/** A circle with a radius over SMALL_CIRCLE_RADIUS: the fish-eye circle. */
export type BigCircle = {centre: Point; radius: number};

type Line = {a: Point; b: Point; tilt: number; n: number};

export function isPluginGuide(shape: MarkShape): boolean {
  return GUIDE_WIDTHS.includes(shape.penWidth ?? -1) && GUIDE_COLOURS.includes(shape.penColor ?? -1);
}

/** Angle of the line away from horizontal, 0 to 90 degrees. */
function tiltDeg(a: Point, b: Point): number {
  const deg = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
  const m = ((deg % 180) + 180) % 180;
  return Math.min(m, 180 - m);
}

/** Angle between two lines, 0 to 90 degrees. */
function angleBetween(p: Line, q: Line): number {
  const d = Math.abs(((Math.atan2(p.b.y - p.a.y, p.b.x - p.a.x) - Math.atan2(q.b.y - q.a.y, q.b.x - q.a.x)) * 180) / Math.PI) % 180;
  return Math.min(d, 180 - d);
}

/** Where the two lines (extended without end) cross, or null when they are parallel or nearly so. */
export function crossing(p: {a: Point; b: Point}, q: {a: Point; b: Point}): Point | null {
  const lp: Line = {...p, tilt: 0, n: 0};
  const lq: Line = {...q, tilt: 0, n: 0};
  if (angleBetween(lp, lq) < PARALLEL_LIMIT_DEG) {
    return null;
  }
  const d1 = {x: p.b.x - p.a.x, y: p.b.y - p.a.y};
  const d2 = {x: q.b.x - q.a.x, y: q.b.y - q.a.y};
  const den = d1.x * d2.y - d1.y * d2.x;
  if (den === 0) {
    return null;
  }
  const t = ((q.a.x - p.a.x) * d2.y - (q.a.y - p.a.y) * d2.x) / den;
  return {x: p.a.x + t * d1.x, y: p.a.y + t * d1.y};
}

function boundingBox(points: Point[]): Rect {
  const xs = points.map(p => p.x);
  const ys = points.map(p => p.y);
  return {left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys)};
}

const PARALLEL_MESSAGE =
  'Two of the lines you selected run parallel, or nearly so, so they never meet on the page. Redraw one of them at a clearer angle.';

type RawLine = {a: Point; b: Point};

const length = (l: RawLine) => Math.hypot(l.b.x - l.a.x, l.b.y - l.a.y);

/** The smallest distance between an end of one line and an end of another. */
function endGap(p: RawLine, q: RawLine): number {
  let best = Infinity;
  for (const u of [p.a, p.b]) {
    for (const v of [q.a, q.b]) {
      best = Math.min(best, Math.hypot(u.x - v.x, u.y - v.y));
    }
  }
  return best;
}

/** The distance from a point to a segment. */
function distToSegment(p: Point, l: RawLine): number {
  const len2 = length(l) ** 2;
  const t = Math.max(0, Math.min(1, ((p.x - l.a.x) * (l.b.x - l.a.x) + (p.y - l.a.y) * (l.b.y - l.a.y)) / len2));
  return Math.hypot(p.x - (l.a.x + t * (l.b.x - l.a.x)), p.y - (l.a.y + t * (l.b.y - l.a.y)));
}

/** A face: four lines that join end to end in a loop, in loop order, with its four corners. */
type Face = {edges: RawLine[]; corners: Point[]};

/** The end of the line nearest to the point, and the other end. */
function endsNear(l: RawLine, p: Point): {near: Point; far: Point; gap: number} {
  const da = Math.hypot(l.a.x - p.x, l.a.y - p.y);
  const db = Math.hypot(l.b.x - p.x, l.b.y - p.y);
  return da <= db ? {near: l.a, far: l.b, gap: da} : {near: l.b, far: l.a, gap: db};
}

/** Walks the four lines in order from one end of the first; returns the corners when each line starts where the last stopped and the loop closes. */
function closeLoop(four: RawLine[]): Point[] | null {
  for (const start of [four[0].a, four[0].b]) {
    const corners: Point[] = [start];
    let at = start === four[0].a ? four[0].b : four[0].a;
    let ok = true;
    for (let i = 1; i < 4 && ok; i++) {
      const e = endsNear(four[i], at);
      if (e.gap > FRAME_CORNER_GAP) {
        ok = false;
        break;
      }
      corners.push(at);
      at = e.far;
    }
    if (ok && Math.hypot(at.x - start.x, at.y - start.y) <= FRAME_CORNER_GAP) {
      const box = boundingBox(corners);
      if (box.right - box.left > FRAME_CORNER_GAP || box.bottom - box.top > FRAME_CORNER_GAP) {
        return corners;
      }
    }
  }
  return null;
}

/** Every loop of four lines whose ends meet within FRAME_CORNER_GAP. */
function findFaces(lines: RawLine[]): Face[] {
  const adj = lines.map((p, i) => lines.map((q, j) => i !== j && endGap(p, q) <= FRAME_CORNER_GAP));
  const faces: Face[] = [];
  for (let i = 0; i < lines.length; i++) {
    for (let j = i + 1; j < lines.length; j++) {
      if (!adj[i][j]) {
        continue;
      }
      for (let k = i + 1; k < lines.length; k++) {
        if (k === j || !adj[j][k]) {
          continue;
        }
        for (let n = j + 1; n < lines.length; n++) {
          // n > j keeps each loop once, not once per direction.
          if (n === k || !adj[k][n] || !adj[n][i]) {
            continue;
          }
          const edges = [lines[i], lines[j], lines[k], lines[n]];
          const corners = closeLoop(edges);
          if (corners) {
            faces.push({edges, corners});
          }
        }
      }
    }
  }
  return faces;
}

/** True for a straight-sided, level rectangle: opposite sides both near-horizontal or both near-vertical, alternating. */
function isLevelRect(f: Face): boolean {
  const kind = (l: RawLine) => {
    const t = tiltDeg(l.a, l.b);
    return t <= FRAME_TILT_DEG ? 'h' : t >= 90 - FRAME_TILT_DEG ? 'v' : '';
  };
  const [a, b, c, e] = f.edges.map(kind);
  return a !== '' && b !== '' && a === c && b === e && a !== b;
}

/** The point nearest to all the lines (least squares), or null when they are parallel or nearly so. */
function vanishingPoint(group: RawLine[]): Point | null {
  let widest = 0;
  for (let i = 0; i < group.length; i++) {
    for (let j = i + 1; j < group.length; j++) {
      widest = Math.max(widest, angleBetween({...group[i], tilt: 0, n: 0}, {...group[j], tilt: 0, n: 0}));
    }
  }
  if (group.length < 2 || widest < PARALLEL_LIMIT_DEG) {
    return null;
  }
  let sxx = 0;
  let sxy = 0;
  let syy = 0;
  let bx = 0;
  let by = 0;
  for (const l of group) {
    const len = length(l);
    const nx = -(l.b.y - l.a.y) / len;
    const ny = (l.b.x - l.a.x) / len;
    const c = nx * l.a.x + ny * l.a.y;
    sxx += nx * nx;
    sxy += nx * ny;
    syy += ny * ny;
    bx += c * nx;
    by += c * ny;
  }
  const det = sxx * syy - sxy * sxy;
  return det === 0 ? null : {x: (syy * bx - sxy * by) / det, y: (sxx * by - sxy * bx) / det};
}

/**
 * Takes every face out of the lines. A level rectangle that shares no line with another face is a panel (its bounding box).
 * Every other face belongs to a box: faces that share a line form one box, and the opposite sides of each face share a direction.
 * Each direction with edges that are not parallel gives one vanishing point.
 */
function takeFaces(lines: RawLine[]): {panels: Rect[]; boxes: Point[][]; rest: RawLine[]} {
  const faces = findFaces(lines);
  const uses = new Map<RawLine, number>();
  for (const f of faces) {
    for (const e of f.edges) {
      uses.set(e, (uses.get(e) ?? 0) + 1);
    }
  }
  const panels: Rect[] = [];
  const boxFaces: Face[] = [];
  const taken = new Set<RawLine>();
  for (const f of faces) {
    if (isLevelRect(f) && f.edges.every(e => uses.get(e) === 1)) {
      panels.push(boundingBox(f.edges.flatMap(l => [l.a, l.b])));
    } else {
      boxFaces.push(f);
    }
    f.edges.forEach(e => taken.add(e));
  }
  // Union-find over lines: direction (opposite sides) and box (any shared line).
  const dir = new Map<RawLine, RawLine>();
  const box = new Map<RawLine, RawLine>();
  const find = (m: Map<RawLine, RawLine>, x: RawLine): RawLine => {
    let r = m.get(x) ?? x;
    while (r !== (m.get(r) ?? r)) {
      r = m.get(r) as RawLine;
    }
    m.set(x, r);
    return r;
  };
  const join = (m: Map<RawLine, RawLine>, x: RawLine, y: RawLine) => m.set(find(m, x), find(m, y));
  for (const f of boxFaces) {
    join(dir, f.edges[0], f.edges[2]);
    join(dir, f.edges[1], f.edges[3]);
    f.edges.slice(1).forEach(e => join(box, f.edges[0], e));
  }
  const directions = new Map<RawLine, RawLine[]>();
  const boxEdges = [...new Set(boxFaces.flatMap(f => f.edges))];
  for (const e of boxEdges) {
    const r = find(dir, e);
    directions.set(r, [...(directions.get(r) ?? []), e]);
  }
  const boxes = new Map<RawLine, Point[]>();
  for (const e of boxEdges) {
    if (!boxes.has(find(box, e))) {
      boxes.set(find(box, e), []);
    }
  }
  for (const group of directions.values()) {
    const vp = vanishingPoint(group);
    if (vp) {
      (boxes.get(find(box, group[0])) as Point[]).push(vp);
    }
  }
  return {panels, boxes: [...boxes.values()], rest: lines.filter(l => !taken.has(l))};
}

/** Lines that cross the horizon: each gives a point. The horizon is the flat line that the most other lines cross. */
function readHorizon(lines: RawLine[]): {points: Point[]; used: number} {
  let best: {points: Point[]; tilt: number} | null = null;
  for (const h of lines) {
    const tilt = tiltDeg(h.a, h.b);
    if (tilt > STEEP_DEG) {
      continue;
    }
    const points: Point[] = [];
    for (const o of lines) {
      const c = o === h ? null : crossing(h, o);
      if (c && distToSegment(c, h) <= FRAME_CORNER_GAP && distToSegment(c, o) <= FRAME_CORNER_GAP) {
        points.push(c);
      }
    }
    if (points.length > 0 && (!best || points.length > best.points.length || (points.length === best.points.length && tilt < best.tilt))) {
      best = {points, tilt};
    }
  }
  return best ? {points: best.points, used: best.points.length + 1} : {points: [], used: 0};
}

/** Where two segments cross within both their lengths, or null. */
function segmentCrossing(p: RawLine, q: RawLine): Point | null {
  const c = crossing(p, q);
  if (!c) {
    return null;
  }
  const within = (l: RawLine) => {
    const len2 = length(l) ** 2;
    const t = ((c.x - l.a.x) * (l.b.x - l.a.x) + (c.y - l.a.y) * (l.b.y - l.a.y)) / len2;
    return t >= 0 && t <= 1;
  };
  return within(p) && within(q) ? c : null;
}

/**
 * How far a line leans from level, in whole degrees from -90 to 90, measured on the page (y down): a line that falls
 * toward the right leans by a positive angle. Rounded because the Supernote shows a line's angle in whole degrees.
 */
function leanDeg(l: RawLine): number {
  const deg = (Math.atan2(l.b.y - l.a.y, l.b.x - l.a.x) * 180) / Math.PI;
  // Fold the direction into (-90, 90], so a line drawn right to left leans the same as one drawn left to right.
  const folded = deg > 90 ? deg - 180 : deg <= -90 ? deg + 180 : deg;
  return Math.round(folded) + 0;
}

/**
 * Takes every X (two short lines crossing within both lengths) out of the lines; returns its points and the lines left
 * over. `leans` holds, for each point, the lean of its flatter bar in whole degrees (see `leanDeg`).
 */
function takeXMarks(lines: RawLine[]): {points: Point[]; leans: number[]; rest: RawLine[]} {
  const points: Point[] = [];
  const leans: number[] = [];
  const used = new Set<RawLine>();
  const short = lines.filter(l => length(l) <= X_MAX_LINE_LENGTH);
  for (let i = 0; i < short.length; i++) {
    for (let j = i + 1; j < short.length; j++) {
      if (used.has(short[i]) || used.has(short[j])) {
        continue;
      }
      const c = segmentCrossing(short[i], short[j]);
      if (c) {
        points.push(c);
        const [li, lj] = [leanDeg(short[i]), leanDeg(short[j])];
        leans.push(Math.abs(lj) < Math.abs(li) ? lj : li);
        used.add(short[i]);
        used.add(short[j]);
      }
    }
  }
  return {points, leans, rest: lines.filter(l => !used.has(l))};
}

/** Reads the lassoed shapes. See the module comment for the rules. */
export function readMarks(shapes: MarkShape[]): MarksResult {
  const panels: Rect[] = [];
  const circlePoints: Point[] = [];
  let big: BigCircle | undefined;
  const rawLines: RawLine[] = [];
  for (const s of shapes) {
    if (isPluginGuide(s)) {
      continue;
    }
    if (s.type === 'GEO_polygon' && s.points && s.points.length === 4) {
      const box = boundingBox(s.points);
      if (box.right > box.left && box.bottom > box.top) {
        panels.push(box);
      }
    } else if (s.type === 'GEO_circle' && s.ellipseCenterPoint) {
      const radius = Math.max(s.ellipseMajorAxisRadius ?? 0, s.ellipseMinorAxisRadius ?? 0);
      if (radius <= SMALL_CIRCLE_RADIUS) {
        circlePoints.push(s.ellipseCenterPoint);
      } else if (!big || radius > big.radius) {
        big = {centre: s.ellipseCenterPoint, radius};
      }
    } else if (s.type === 'straightLine' && s.points && s.points.length === 2) {
      const [a, b] = s.points;
      if (Math.hypot(b.x - a.x, b.y - a.y) >= 1) {
        rawLines.push({a, b});
      }
    }
  }
  const faced = takeFaces(rawLines);
  panels.push(...faced.panels);
  const xed = takeXMarks(faced.rest);
  circlePoints.push(...xed.points);
  const boxPoints = faced.boxes.flat();
  const lines = xed.rest;
  const marked = circlePoints.length + boxPoints.length;
  const noPointBox = 'The box has no vanishing point: its opposite sides run parallel. Draw it turned, so that some sides lean together.';
  const withCircle = big ? {circle: big, panels} : {};
  if (marked === 0 && lines.length < 2) {
    return {
      ...withCircle,
      kind: 'error',
      message:
        faced.boxes.length > 0
          ? noPointBox
          : lines.length === 1
            ? 'One line alone makes no vanishing point. Draw a box in perspective, a small X, or a second line that crosses it.'
            : 'The selection holds no marks that make a vanishing point. Draw a box in perspective with the line tool, or a small X, and select it.',
    };
  }
  let linePoints: Point[] = [];
  let leftOut = lines.length;
  let plusLean: number | undefined;
  if (lines.length === 2) {
    const c = crossing(lines[0], lines[1]);
    if (c) {
      linePoints = [c];
      leftOut = 0;
      // A "+" of any length: the lines cross within both lengths at nearly a right angle, so the flatter one sets the tilt.
      const [p, q] = lines;
      if (segmentCrossing(p, q) && angleBetween({...p, tilt: 0, n: 0}, {...q, tilt: 0, n: 0}) >= 90 - PLUS_SQUARE_DEG) {
        const [lp, lq] = [leanDeg(p), leanDeg(q)];
        plusLean = Math.abs(lq) < Math.abs(lp) ? lq : lp;
      }
    } else if (marked === 0) {
      return {kind: 'error', message: PARALLEL_MESSAGE, ...withCircle};
    }
  } else if (lines.length > 2) {
    const read = readHorizon(lines);
    linePoints = read.points;
    leftOut = lines.length - read.used;
  }
  const points = [...circlePoints, ...boxPoints, ...linePoints];
  if (points.length === 0) {
    return {
      ...withCircle,
      kind: 'error',
      message: faced.boxes.length > 0 ? noPointBox : 'These lines make no vanishing point. Draw a box in perspective with the line tool, or a small X.',
    };
  }
  // A lone cross (small, or a "+" of two longer lines) whose flatter bar leans sets the horizon's tilt; an X (steeper bars) and every other mark keep it level.
  const lean = points.length === 1 ? (xed.points.length === 1 ? xed.leans[0] : plusLean ?? 0) : 0;
  const tilted = lean !== 0 && Math.abs(lean) <= CROSS_TILT_MAX_DEG ? {tilt: (lean * Math.PI) / 180} : {};
  return {kind: 'ok', points, panels, boxes: faced.boxes, leftOut, ...(big ? {circle: big} : {}), ...tilted};
}
