/**
 * Lasso contents for tests: what `getLassoGeometries` hands the plugin, in the shape `src/marks.ts` reads. Each helper gives
 * a list of shapes; join lists with `[...xMark(...), ...frame(...)]`. Coordinates are page pixels (origin top left, y down).
 *
 * Lines are drawn the way Smart Straight Line stores them: type `straightLine`, two points, pen width 920, colour 0
 * (`__tests__/marks.test.ts` uses the same recorded line).
 */
import type {MarkShape} from '../src/marks';
import {crossing} from '../src/marks';
import type {Pt} from './sdk';

/** One straight line. */
export function line(x1: number, y1: number, x2: number, y2: number): MarkShape {
  return {
    type: 'straightLine',
    points: [
      {x: x1, y: y1},
      {x: x2, y: y2},
    ],
    penType: 10,
    penWidth: 920,
    penColor: 0,
  } as MarkShape;
}

const through = (a: Pt, b: Pt): MarkShape => line(a.x, a.y, b.x, b.y);

/** A small X: two lines that cross at (cx, cy). */
export function xMark(cx: number, cy: number, size: number = 60): MarkShape[] {
  return [line(cx - size, cy - size, cx + size, cy + size), line(cx - size, cy + size, cx + size, cy - size)];
}

/** A small plus sign: a level bar and an upright bar. The flatter bar is level, so the horizon gets no tilt. */
export function plusMark(cx: number, cy: number, size: number = 60): MarkShape[] {
  return [line(cx - size, cy, cx + size, cy), line(cx, cy - size, cx, cy + size)];
}

/** A drawn frame (a panel): four lines whose ends meet at the corners. */
export function frame(left: number, top: number, right: number, bottom: number): MarkShape[] {
  return [line(left, top, right, top), line(right, top, right, bottom), line(right, bottom, left, bottom), line(left, bottom, left, top)];
}

/** Two long lines that meet at (vx, vy), which may lie far off the page. Each runs from `from` toward the point, stopping 40% short. */
export function convergingLines(vx: number, vy: number, from: [Pt, Pt]): MarkShape[] {
  return from.map(p => line(p.x, p.y, p.x + (vx - p.x) * 0.6, p.y + (vy - p.y) * 0.6));
}

/** Two parallel lines: they never meet, so they make no vanishing point. */
export function parallelLines(x: number = 300, y: number = 300, length: number = 800, gap: number = 120): MarkShape[] {
  return [line(x, y, x + length, y), line(x, y + gap, x + length, y + gap)];
}

/** A line in the lasso shaped like a plugin guide (width 100, colour 157): the plugin must ignore it. */
export function guideLine(x1: number, y1: number, x2: number, y2: number): MarkShape {
  return {...line(x1, y1, x2, y2), penWidth: 100, penColor: 157} as MarkShape;
}

/**
 * One face of a box in perspective: a four-sided shape whose top and bottom edges slant together toward the right and whose
 * side edges slant together toward the bottom, so it gives two vanishing points. The edges are slanted by more than 10
 * degrees, so it is not read as a level frame (a panel).
 */
export function boxFace(cx: number = 960, cy: number = 1300): MarkShape[] {
  const tl = {x: cx - 350, y: cy - 400};
  const tr = {x: cx + 350, y: cy - 200};
  const br = {x: cx + 300, y: cy + 300};
  const bl = {x: cx - 330, y: cy + 450};
  return [through(tl, tr), through(tr, br), through(br, bl), through(bl, tl)];
}

/** Where line a1-a2 meets line b1-b2. */
function meet(a1: Pt, a2: Pt, b1: Pt, b2: Pt): Pt {
  const c = crossing({a: a1, b: a2}, {a: b1, b: b2});
  if (!c) {
    throw new Error('the box lines do not meet');
  }
  return c;
}

/**
 * A box corner showing three faces, as nine lines: the three edges that leave the front corner, and the six edges that close
 * the faces. The edges run toward three vanishing points: one far left, one far right, one far below, so it reads as
 * "A box: 3 vanishing points".
 */
export function boxCorner(cx: number = 960, cy: number = 1300): MarkShape[] {
  const c = {x: cx, y: cy};
  const vpLeft = {x: cx - 2600, y: cy - 500};
  const vpRight = {x: cx + 2600, y: cy - 400};
  const vpDown = {x: cx + 100, y: cy + 3600};
  const toward = (v: Pt, d: number): Pt => {
    const len = Math.hypot(v.x - c.x, v.y - c.y);
    return {x: c.x + ((v.x - c.x) * d) / len, y: c.y + ((v.y - c.y) * d) / len};
  };
  const aL = toward(vpLeft, 450);
  const aR = toward(vpRight, 450);
  const aD = toward(vpDown, 450);
  const lr = meet(aL, vpRight, aR, vpLeft);
  const ld = meet(aL, vpDown, aD, vpLeft);
  const rd = meet(aR, vpDown, aD, vpRight);
  return [through(c, aL), through(c, aR), through(c, aD), through(aL, lr), through(aR, lr), through(aL, ld), through(aD, ld), through(aR, rd), through(aD, rd)];
}

/**
 * A short handwritten word beside a mark. The SDK's own shape for handwriting in a lasso is not known (the plugin's lasso
 * button accepts handwriting, `editDataTypes: [0, 5]`), so this is a `stroke` shape that `readMarks` must leave alone.
 */
export function handwrittenWord(x: number = 1500, y: number = 1300): MarkShape[] {
  const points: Pt[] = [];
  for (let i = 0; i < 12; i++) {
    points.push({x: x + i * 14, y: y + (i % 2 === 0 ? -18 : 18)});
  }
  return [{type: 'stroke', points, penType: 0, penWidth: 400, penColor: 0} as MarkShape];
}
