import {acrossStep, ACROSS_MIN_GAP_PX, floorGrid, floorGridAcross, LINES_PER_TILE, MIN_TILE_PX} from '../src/grid';
import type {FloorGridAcross} from '../src/grid';
import {MIN_PIECE_PX} from '../src/pixels';
import type {Point, Rect} from '../src/perspective';

// TASK-0059: the floor grid is only lines across the floor, parallel to the horizon, at equal steps on the floor.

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

function across(level: Point[], rect: Rect, count = 24, opts?: {vertical?: Point; tilt?: number}): FloorGridAcross {
  const g = floorGridAcross(level, rect, count, opts);
  if (!g) {
    throw new Error('expected a grid');
  }
  return g;
}

/** Height above the horizon on the grid's side. */
const heightOf = (g: FloorGridAcross, p: Point): number => dot(sub(p, g.horizon.c), g.horizon.n);

type Case = {name: string; level: Point[]; rect: Rect; opts?: {vertical?: Point; tilt?: number}};

const twoPointCases: Case[] = [
  {name: 'two points, level horizon, full page', level: [{x: -800, y: 900}, {x: 3000, y: 900}], rect: page},
  {name: 'two points, tilted horizon, full page', level: [{x: -500, y: 600}, {x: 2600, y: 1100}], rect: page},
  {name: 'two points on the page', level: [{x: 200, y: 700}, {x: 1700, y: 760}], rect: page},
  {name: 'two points, level horizon, panel', level: [{x: -300, y: 1350}, {x: 2400, y: 1350}], rect: panel},
  {name: 'two points, horizon above the panel', level: [{x: 100, y: 1000}, {x: 2000, y: 1040}], rect: panel},
  {name: 'two points and a vertical point', level: [{x: -800, y: 900}, {x: 3000, y: 900}], rect: page, opts: {vertical: {x: 600, y: 7000}}},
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
  it('doubles the first gap: r = 2 * r0 / (1 - r0), so m - m / (1 + r) is twice m - m / (1 + r0)', () => {
    for (const r0 of [0.05, 0.1, 0.2172, 0.3, 1 / 3]) {
      const r = acrossStep(r0 * 1000, 1000);
      expect(r).toBeCloseTo((2 * r0) / (1 - r0), 12);
      const m = 500;
      expect(m - m / (1 + r)).toBeCloseTo(2 * (m - m / (1 + r0)), 9);
    }
  });

  it('uses r = 1 when r0 is over 1/3, so the first line is never more than half way to the horizon', () => {
    expect(acrossStep(400, 1000)).toBe(1);
    expect(acrossStep(2000, 1000)).toBe(1);
    expect(acrossStep(1000 / 3, 1000)).toBeCloseTo(1, 12);
  });
});

describe('floorGridAcross, the horizon and the viewing distance', () => {
  it('two points: uses F = sqrt(a * b), with C at the foot of the panel middle, kept between 10% and 90% of the way from V1 to V2', () => {
    const g = across([{x: 3000, y: 900}, {x: -800, y: 900}], page);
    expect(g.points[0].x).toBeLessThan(g.points[1].x);
    expect(g.horizon.c).toEqual({x: 960, y: 900});
    expect(g.f).toBeCloseTo(Math.sqrt(dist(g.horizon.c, g.points[0]) * dist(g.points[1], g.horizon.c)), 6);
    const near = across([{x: 0, y: 900}, {x: 200, y: 900}], page).horizon.c;
    expect(near.x).toBeCloseTo(180, 6);
    expect(near.y).toBeCloseTo(900, 6);
  });

  it('two points: a vertical point whose foot falls between V1 and V2 puts C at that foot; outside, the panel middle', () => {
    const level = [{x: -800, y: 900}, {x: 3000, y: 900}];
    const g = across(level, page, 24, {vertical: {x: 400, y: 7000}});
    expect(g.horizon.c.x).toBeCloseTo(400, 6);
    expect(g.horizon.c.y).toBeCloseTo(900, 6);
    expect(g.f).toBeCloseTo(Math.sqrt(1200 * 2600), 6);
    expect(across(level, page, 24, {vertical: {x: 3500, y: 7000}}).horizon.c).toEqual({x: 960, y: 900});
  });

  it('two points at different heights: the lines run along the line through both', () => {
    const g = across([{x: -500, y: 600}, {x: 2600, y: 1100}], page);
    const u = {x: 3100 / Math.hypot(3100, 500), y: 500 / Math.hypot(3100, 500)};
    expect(g.horizon.u.x).toBeCloseTo(u.x, 9);
    expect(g.horizon.u.y).toBeCloseTo(u.y, 9);
  });

  it('one point: C is the point, F the panel diagonal, and u follows the tilt', () => {
    const g = across([{x: 900, y: 1000}], page, 24, {tilt: 0.2});
    expect(g.horizon.c).toEqual({x: 900, y: 1000});
    expect(g.f).toBeCloseTo(3200, 9);
    expect(g.horizon.u.x).toBeCloseTo(Math.cos(0.2), 9);
    expect(g.horizon.u.y).toBeCloseTo(Math.sin(0.2), 9);
  });

  it('sets the tile from the panel width and count: count / LINES_PER_TILE tiles across, at least 2, never under MIN_TILE_PX', () => {
    expect(LINES_PER_TILE).toBe(6);
    expect(across([{x: 960, y: 900}], page, 24).tile).toBeCloseTo(1920 / 4, 9);
    expect(across([{x: 960, y: 900}], page, 96).tile).toBeCloseTo(1920 / 16, 9);
    expect(across([{x: 960, y: 900}], page, 4).tile).toBeCloseTo(1920 / 2, 9);
    expect(across([{x: 960, y: 900}], page, 8).tile).toBeCloseTo(1920 / 2, 9);
    const narrow: Rect = {left: 500, top: 1300, right: 700, bottom: 1900};
    expect(across([{x: 600, y: 1400}], narrow, 96).tile).toBe(MIN_TILE_PX);
  });

  it('takes r from today\'s tile and F: r0 = tile / F, with the first gap doubled', () => {
    for (const {level, rect, opts} of allCases) {
      const g = across(level, rect, 24, opts);
      expect(g.step).toBeCloseTo(acrossStep(g.tile, g.f), 12);
    }
    // The pictures Edwin approved: one point at (900, 300) and two points at (-300, 250) and (1900, 250) in 1440 x 820.
    expect(across([{x: 900, y: 300}], comic).step).toBeCloseTo((2 * (360 / Math.hypot(1440, 820))) / (1 - 360 / Math.hypot(1440, 820)), 9);
    expect(across([{x: -300, y: 250}, {x: 1900, y: 250}], comic).step).toBeGreaterThan(0.9);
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

  it.each(allCases)('doubles the first gap and makes the gaps shrink toward the horizon ($name)', ({level, rect, opts}) => {
    const g = across(level, rect, 24, opts);
    const r0 = g.tile / g.f;
    const first = g.m - g.lines[0].y;
    expect(first).toBeCloseTo(r0 <= 1 / 3 ? 2 * (g.m - g.m / (1 + r0)) : g.m / 2, 6);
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
    expect(last.piece).toEqual({a: {x: 0, y: 387}, b: {x: 1440, y: 387}});
  });

  it('gives closer lines for more lines, and more of them', () => {
    for (const {level, rect, opts} of [...twoPointCases.slice(0, 1), ...onePointCases.slice(0, 1)]) {
      const g24 = across(level, rect, 24, opts);
      const g48 = across(level, rect, 48, opts);
      expect(g48.tile).toBeLessThan(g24.tile);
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
