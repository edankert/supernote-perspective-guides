import {acrossStep, ACROSS_MIN_GAP_PX, ACROSS_STEP_LINES, floorGrid, floorGridAcross} from '../src/grid';
import type {FloorGridAcross} from '../src/grid';
import {MIN_PIECE_PX} from '../src/pixels';
import type {Point, Rect} from '../src/perspective';

// TASK-0059: the floor grid is only lines across the floor, parallel to the horizon, at equal steps on the floor.
// TASK-0060: the step between them is set by the line count alone, the same for one and two vanishing points.

const page: Rect = {left: 0, top: 0, right: 1920, bottom: 2560};
const panel: Rect = {left: 500, top: 1300, right: 1400, bottom: 1900};
const comic: Rect = {left: 0, top: 0, right: 1440, bottom: 820};

const sub = (p: Point, q: Point): Point => ({x: p.x - q.x, y: p.y - q.y});
const dot = (p: Point, q: Point): number => p.x * q.x + p.y * q.y;
const cross = (p: Point, q: Point): number => p.x * q.y - p.y * q.x;
const dist = (p: Point, q: Point): number => Math.hypot(p.x - q.x, p.y - q.y);

function inside(rect: Rect, p: Point, slack = 0): boolean {
  return p.x >= rect.left - slack && p.x <= rect.right + slack && p.y >= rect.top - slack && p.y <= rect.bottom + slack;
}

function across(level: Point[], rect: Rect, count = 24, opts?: {tilt?: number}): FloorGridAcross {
  const g = floorGridAcross(level, rect, count, opts);
  if (!g) {
    throw new Error('expected a grid');
  }
  return g;
}

/** Height above the horizon on the grid's side. */
const heightOf = (g: FloorGridAcross, p: Point): number => dot(sub(p, g.horizon.c), g.horizon.n);

type Case = {name: string; level: Point[]; rect: Rect; opts?: {tilt?: number}};

const twoPointCases: Case[] = [
  {name: 'two points, level horizon, full page', level: [{x: -800, y: 900}, {x: 3000, y: 900}], rect: page},
  {name: 'two points, tilted horizon, full page', level: [{x: -500, y: 600}, {x: 2600, y: 1100}], rect: page},
  {name: 'two points on the page', level: [{x: 200, y: 700}, {x: 1700, y: 760}], rect: page},
  {name: 'two points, level horizon, panel', level: [{x: -300, y: 1350}, {x: 2400, y: 1350}], rect: panel},
  {name: 'two points, horizon above the panel', level: [{x: 100, y: 1000}, {x: 2000, y: 1040}], rect: panel},
  {name: 'two points outside a wide panel', level: [{x: -300, y: 250}, {x: 1900, y: 250}], rect: comic},
];

const onePointCases: Case[] = [
  {name: 'one point on the page', level: [{x: 960, y: 900}], rect: page},
  {name: 'one point to the side of the page', level: [{x: 2600, y: 700}], rect: page},
  {name: 'one tilted point on the page', level: [{x: 900, y: 1000}], rect: page, opts: {tilt: 0.2}},
  {name: 'one point in the panel', level: [{x: 800, y: 1400}], rect: panel},
  {name: 'one point above and left of the panel', level: [{x: 200, y: 1100}], rect: panel},
  {name: 'one tilted point left of the panel', level: [{x: 100, y: 1400}], rect: panel, opts: {tilt: -0.15}},
  {name: 'one point in a wide panel', level: [{x: 900, y: 300}], rect: comic},
];

const ceilingCases: Case[] = [
  {name: 'one point, horizon below the panel', level: [{x: 900, y: 2300}], rect: panel},
  {name: 'two points, horizon below the panel', level: [{x: -200, y: 2200}, {x: 2200, y: 2300}], rect: panel},
];

const allCases = [...twoPointCases, ...onePointCases, ...ceilingCases];

describe('acrossStep', () => {
  it('is min(12 / count, 1): 0.5 at 24 lines, 1/8 at 96, 1 at 12 lines or fewer', () => {
    expect(ACROSS_STEP_LINES).toBe(12);
    expect(acrossStep(24)).toBe(0.5);
    expect(acrossStep(96)).toBe(0.125);
    expect(acrossStep(12)).toBe(1);
    expect(acrossStep(4)).toBe(1);
  });

  it('puts the first line a third of the way to the horizon at 24 lines, a ninth at 96, half at 12 and at 4', () => {
    const m = 900;
    for (const [count, part] of [[24, 1 / 3], [96, 1 / 9], [12, 1 / 2], [4, 1 / 2]]) {
      expect(m - m / (1 + acrossStep(count))).toBeCloseTo(part * m, 9);
    }
  });
});

describe('floorGridAcross, the horizon and the step', () => {
  it('two points: the horizon runs through both, left point first, C the foot of the panel centre on it', () => {
    const g = across([{x: 3000, y: 900}, {x: -800, y: 900}], page);
    expect(g.points[0].x).toBeLessThan(g.points[1].x);
    expect(g.horizon.c).toEqual({x: 960, y: 900});
  });

  it('two points at different heights: the lines run along the line through both', () => {
    const g = across([{x: -500, y: 600}, {x: 2600, y: 1100}], page);
    const u = {x: 3100 / Math.hypot(3100, 500), y: 500 / Math.hypot(3100, 500)};
    expect(g.horizon.u.x).toBeCloseTo(u.x, 9);
    expect(g.horizon.u.y).toBeCloseTo(u.y, 9);
    expect(cross(sub(g.horizon.c, g.points[0]), u)).toBeCloseTo(0, 6);
  });

  it('one point: the horizon runs through the point and u follows the tilt', () => {
    const g = across([{x: 900, y: 1000}], page, 24, {tilt: 0.2});
    expect(cross(sub(g.horizon.c, {x: 900, y: 1000}), g.horizon.u)).toBeCloseTo(0, 6);
    expect(g.horizon.u.x).toBeCloseTo(Math.cos(0.2), 9);
    expect(g.horizon.u.y).toBeCloseTo(Math.sin(0.2), 9);
  });

  it.each(allCases)('takes r from the count alone, whatever the points and panel ($name)', ({level, rect, opts}) => {
    for (const count of [4, 12, 24, 96]) {
      expect(across(level, rect, count, opts).step).toBe(acrossStep(count));
    }
  });

  it('one point and two points on the same level horizon in the same panel give identical lines across', () => {
    const box: Rect = {left: 140, top: 80, right: 1580, bottom: 900};
    for (const count of [4, 24, 96]) {
      const one = across([{x: 1040, y: 380}], box, count);
      const two = across([{x: -160, y: 380}, {x: 2040, y: 380}], box, count);
      expect(two.m).toBe(one.m);
      expect(two.lines.length).toBeGreaterThanOrEqual(3);
      expect(two.lines.map(l => l.y)).toEqual(one.lines.map(l => l.y));
      expect(floorGrid([{x: -160, y: 380}, {x: 2040, y: 380}], box, count)).toEqual(floorGrid([{x: 1040, y: 380}], box, count));
      // Where the points sit along the horizon makes no difference either.
      expect(floorGrid([{x: 300, y: 380}, {x: 900, y: 380}], box, count)).toEqual(floorGrid([{x: 1040, y: 380}], box, count));
    }
  });

  it('puts the lines on the ceiling side when the horizon is below the whole panel', () => {
    for (const {level, rect} of ceilingCases) {
      const g = across(level, rect);
      expect(g.ceiling).toBe(true);
      expect(g.horizon.n.y).toBeLessThan(0);
      expect(g.lines.length).toBeGreaterThan(0);
      for (const s of floorGrid(level, rect, 24)) {
        for (const end of [s.a, s.b]) {
          expect(heightOf(g, end)).toBeGreaterThan(0);
          expect(end.y).toBeLessThanOrEqual(rect.bottom);
        }
      }
    }
    expect(across([{x: 900, y: 1000}], panel).ceiling).toBe(false);
  });
});

describe('floorGridAcross, the lines across', () => {
  it.each(allCases)('runs every line parallel to the horizon ($name)', ({level, rect, opts}) => {
    const g = across(level, rect, 24, opts);
    // A panel wholly on one side of the horizon, far from it, runs out of room after two lines.
    expect(g.lines.length).toBeGreaterThanOrEqual(2);
    for (const l of g.lines) {
      expect(Math.abs(cross(l.dir, g.horizon.u))).toBeLessThan(1e-12);
      const d = sub(l.piece.b, l.piece.a);
      // Rounding the ends to whole pixels turns the piece by at most about 1 px over its length.
      expect(Math.abs(cross(d, g.horizon.u)) / Math.hypot(d.x, d.y)).toBeLessThan(2 / MIN_PIECE_PX);
    }
  });

  it.each(allCases)('puts line j at m / (1 + j * r), j = 1, 2, 3, ... with none skipped: equal steps on the floor ($name)', ({level, rect, opts}) => {
    const g = across(level, rect, 24, opts);
    g.lines.forEach((l, i) => {
      expect(l.k).toBe(i + 1);
      expect(l.y).toBeCloseTo(g.m / (1 + l.k * g.step), 9);
      expect(heightOf(g, l.p)).toBeCloseTo(l.y, 6);
    });
    // Depth on the floor goes as 1 / (page height): one equal step from each line to the next.
    const depth = g.lines.map(l => 1 / l.y);
    for (let i = 1; i < depth.length; i++) {
      expect(depth[i] - depth[i - 1]).toBeCloseTo(g.step / g.m, 12);
    }
  });

  it.each(allCases)('puts the first line a third of the way to the horizon at 24 lines and makes the gaps shrink toward it ($name)', ({level, rect, opts}) => {
    const g = across(level, rect, 24, opts);
    const first = g.m - g.lines[0].y;
    expect(first).toBeCloseTo(g.m / 3, 6);
    for (let i = 1; i < g.lines.length; i++) {
      const gap = g.lines[i - 1].y - g.lines[i].y;
      expect(gap).toBeGreaterThan(0);
      if (i >= 2) {
        expect(gap).toBeLessThan(g.lines[i - 2].y - g.lines[i - 1].y);
      }
    }
  });

  it.each(allCases)('stops at the first line closer than ACROSS_MIN_GAP_PX to the one before, or beyond the panel ($name)', ({level, rect, opts}) => {
    for (const count of [4, 24, 96]) {
      const g = across(level, rect, count, opts);
      let prev = g.m;
      for (const l of g.lines) {
        expect(prev - l.y).toBeGreaterThanOrEqual(ACROSS_MIN_GAP_PX);
        prev = l.y;
      }
      const lowest = Math.max(0, Math.min(...[
        {x: rect.left, y: rect.top},
        {x: rect.right, y: rect.top},
        {x: rect.right, y: rect.bottom},
        {x: rect.left, y: rect.bottom},
      ].map(p => heightOf(g, p))));
      const last = g.lines[g.lines.length - 1];
      const next = g.m / (1 + (last.k + 1) * g.step);
      expect(last.y - next < ACROSS_MIN_GAP_PX || next < lowest).toBe(true);
    }
  });

  it('stops at the 8 px gap a little below the horizon for one point in the middle of a panel', () => {
    expect(ACROSS_MIN_GAP_PX).toBe(8);
    const g = across([{x: 900, y: 300}], comic);
    expect(g.lines).toHaveLength(9);
    const last = g.lines[8];
    expect(last.y - g.m / (1 + 10 * g.step)).toBeLessThan(8);
    expect(g.lines[7].y - last.y).toBeGreaterThanOrEqual(8);
    expect(last.piece).toEqual({a: {x: 0, y: 395}, b: {x: 1440, y: 395}});
  });

  it('gives closer lines for more lines, and more of them', () => {
    for (const {level, rect, opts} of [...twoPointCases.slice(0, 1), ...onePointCases.slice(0, 1)]) {
      const g24 = across(level, rect, 24, opts);
      const g48 = across(level, rect, 48, opts);
      expect(g48.step).toBeLessThan(g24.step);
      expect(g48.m - g48.lines[0].y).toBeLessThan(g24.m - g24.lines[0].y);
      expect(g48.lines.length).toBeGreaterThan(g24.lines.length);
    }
  });
});

describe('floorGrid segments', () => {
  it.each(allCases)('returns the lines\' rounded pieces ($name)', ({level, rect, opts}) => {
    const g = across(level, rect, 24, opts);
    expect(floorGrid(level, rect, 24, opts)).toEqual(g.lines.map(l => l.piece));
  });

  it.each(allCases)('keeps every piece within 2 px of its line, whole pixels, at least MIN_PIECE_PX long, inside the panel and on the grid side ($name)', ({level, rect, opts}) => {
    const g = across(level, rect, 24, opts);
    for (const l of g.lines) {
      for (const end of [l.piece.a, l.piece.b]) {
        expect(Math.abs(cross(l.dir, sub(end, l.p)))).toBeLessThanOrEqual(2);
        expect(Number.isInteger(end.x) && Number.isInteger(end.y)).toBe(true);
        expect(inside(rect, end, 1)).toBe(true);
        expect(heightOf(g, end)).toBeGreaterThan(0);
      }
      expect(dist(l.piece.a, l.piece.b)).toBeGreaterThanOrEqual(MIN_PIECE_PX);
    }
  });

  it('gives no lines for zero or three level points', () => {
    expect(floorGrid([], page, 24)).toEqual([]);
    expect(floorGrid([{x: 0, y: 900}, {x: 900, y: 900}, {x: 1900, y: 900}], page, 24)).toEqual([]);
    expect(floorGridAcross([], page, 24)).toBeNull();
  });

  it('gives no lines for two points in the same place, an empty panel or a count of 0', () => {
    expect(floorGrid([{x: 500, y: 900}, {x: 500, y: 900}], page, 24)).toEqual([]);
    expect(floorGrid([{x: 500, y: 900}], {left: 10, top: 10, right: 10, bottom: 300}, 24)).toEqual([]);
    expect(floorGrid([{x: 500, y: 900}], page, 0)).toEqual([]);
  });
});
