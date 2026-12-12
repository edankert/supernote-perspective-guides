import {floorGrid, floorGridFamilies, MAX_GRID_LINES, MIN_GRID_GAP_PX, MIN_TILE_PX} from '../src/grid';
import type {FloorGridFamilies, GridLine, Line} from '../src/grid';
import {MIN_PIECE_PX} from '../src/pixels';
import type {Point, Rect} from '../src/perspective';

const page: Rect = {left: 0, top: 0, right: 1920, bottom: 2560};
const panel: Rect = {left: 500, top: 1300, right: 1400, bottom: 1900};

const sub = (p: Point, q: Point): Point => ({x: p.x - q.x, y: p.y - q.y});
const dot = (p: Point, q: Point): number => p.x * q.x + p.y * q.y;
const cross = (p: Point, q: Point): number => p.x * q.y - p.y * q.x;
const dist = (p: Point, q: Point): number => Math.hypot(p.x - q.x, p.y - q.y);

/** Distance from a point to an infinite line. */
function distToLine(q: Point, line: Line): number {
  return Math.abs(cross(line.dir, sub(q, line.p)));
}

/** Where two lines cross; null when they are parallel. */
function meet(l1: Line, l2: Line): Point | null {
  const den = cross(l1.dir, l2.dir);
  if (Math.abs(den) < 1e-12) {
    return null;
  }
  const t = cross(sub(l2.p, l1.p), l2.dir) / den;
  return {x: l1.p.x + t * l1.dir.x, y: l1.p.y + t * l1.dir.y};
}

function inside(rect: Rect, p: Point, slack = 0): boolean {
  return p.x >= rect.left - slack && p.x <= rect.right + slack && p.y >= rect.top - slack && p.y <= rect.bottom + slack;
}

function families(level: Point[], rect: Rect, count = 24, opts?: {vertical?: Point; tilt?: number}): FloorGridFamilies {
  const g = floorGridFamilies(level, rect, count, opts);
  if (!g) {
    throw new Error('expected a grid');
  }
  return g;
}

/**
 * The tile corners inside the panel, keyed by the step numbers of the two lines that cross there, and for each
 * diagonal direction the positions along the horizon where the tile diagonals meet it.
 */
function diagonalHits(g: FloorGridFamilies, rect: Rect): {down: number[]; up: number[]} {
  const corner = new Map<string, Point>();
  for (const l1 of g.family1) {
    for (const l2 of g.family2) {
      const p = meet(l1, l2);
      if (p && inside(rect, p)) {
        corner.set(l1.k + ',' + l2.k, p);
      }
    }
  }
  const horizon: Line = {p: g.horizon.c, dir: g.horizon.u};
  const along = (p: Point, q: Point): number | null => {
    const hit = meet({p, dir: sub(q, p)}, horizon);
    return hit ? dot(sub(hit, g.horizon.c), g.horizon.u) : null;
  };
  const down: number[] = [];
  const up: number[] = [];
  for (const l1 of g.family1) {
    for (const l2 of g.family2) {
      const p00 = corner.get(l1.k + ',' + l2.k);
      const p11 = corner.get(l1.k + 1 + ',' + (l2.k + 1));
      const p10 = corner.get(l1.k + 1 + ',' + l2.k);
      const p01 = corner.get(l1.k + ',' + (l2.k + 1));
      if (p00 && p11) {
        const x = along(p00, p11);
        if (x !== null) {
          down.push(x);
        }
      }
      if (p10 && p01) {
        const x = along(p10, p01);
        if (x !== null) {
          up.push(x);
        }
      }
    }
  }
  return {down, up};
}

const spread = (xs: number[]): number => Math.max(...xs) - Math.min(...xs);

/**
 * Maps every tile within the panel back onto the floor and returns how far the worst tile is from square: the largest
 * relative difference between its four sides, and between its two diagonals. Meeting diagonals alone only prove the
 * tiles are parallelograms on the floor; any two sets of evenly spaced lines give that. This check uses the test's own
 * viewing distance `f`, so a wrong F or a wrong step in the code shows up here.
 */
function worstTile(g: FloorGridFamilies, rect: Rect, f: number): {sides: number; diagonals: number; tiles: number} {
  const {c, u, n} = g.horizon;
  // A page point at height h above the horizon and x along it is the floor point X = x / h, Z = f / h (eye height 1).
  const ground = (p: Point): Point => {
    const h = dot(sub(p, c), n);
    return {x: dot(sub(p, c), u) / h, y: f / h};
  };
  const corner = new Map<string, Point>();
  for (const l1 of g.family1) {
    for (const l2 of g.family2) {
      const p = meet(l1, l2);
      if (p && inside(rect, p)) {
        corner.set(l1.k + ',' + l2.k, ground(p));
      }
    }
  }
  let sides = 0;
  let diagonals = 0;
  let tiles = 0;
  for (const l1 of g.family1) {
    for (const l2 of g.family2) {
      const q = [
        corner.get(l1.k + ',' + l2.k),
        corner.get(l1.k + 1 + ',' + l2.k),
        corner.get(l1.k + 1 + ',' + (l2.k + 1)),
        corner.get(l1.k + ',' + (l2.k + 1)),
      ];
      if (q.some(p => !p)) {
        continue;
      }
      const [p0, p1, p2, p3] = q as Point[];
      const side = [dist(p0, p1), dist(p1, p2), dist(p2, p3), dist(p3, p0)];
      const mean = side.reduce((s, x) => s + x, 0) / 4;
      sides = Math.max(sides, ...side.map(x => Math.abs(x - mean) / mean));
      const d02 = dist(p0, p2);
      const d13 = dist(p1, p3);
      diagonals = Math.max(diagonals, Math.abs(d02 - d13) / Math.max(d02, d13));
      tiles++;
    }
  }
  return {sides, diagonals, tiles};
}

/** Height above the horizon on the grid's side. */
const heightOf = (g: FloorGridFamilies, p: Point): number => dot(sub(p, g.horizon.c), g.horizon.n);

const twoPointCases: Array<{name: string; level: Point[]; rect: Rect; opts?: {vertical?: Point}}> = [
  {name: 'level horizon, full page', level: [{x: -800, y: 900}, {x: 3000, y: 900}], rect: page},
  {name: 'tilted horizon, full page', level: [{x: -500, y: 600}, {x: 2600, y: 1100}], rect: page},
  {name: 'points on the page, full page', level: [{x: 200, y: 700}, {x: 1700, y: 760}], rect: page},
  {name: 'level horizon, panel', level: [{x: -300, y: 1350}, {x: 2400, y: 1350}], rect: panel},
  {name: 'horizon above the panel', level: [{x: 100, y: 1000}, {x: 2000, y: 1040}], rect: panel},
  {name: 'three points', level: [{x: -800, y: 900}, {x: 3000, y: 900}], rect: page, opts: {vertical: {x: 600, y: 7000}}},
];

const onePointCases: Array<{name: string; v: Point; rect: Rect; tilt?: number}> = [
  {name: 'point on the page', v: {x: 960, y: 900}, rect: page},
  {name: 'point to the side of the page', v: {x: 2600, y: 700}, rect: page},
  {name: 'tilted, point on the page', v: {x: 900, y: 1000}, rect: page, tilt: 0.2},
  {name: 'point in the panel', v: {x: 800, y: 1400}, rect: panel},
  {name: 'point above and left of the panel', v: {x: 200, y: 1100}, rect: panel},
  {name: 'tilted, point left of the panel', v: {x: 100, y: 1400}, rect: panel, tilt: -0.15},
];

describe('floorGridFamilies, two points', () => {
  it.each(twoPointCases)('gives square tiles: the tile diagonals meet the horizon at one point ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    const {down, up} = diagonalHits(g, rect);
    expect(down.length).toBeGreaterThanOrEqual(10);
    expect(up.length).toBeGreaterThanOrEqual(10);
    expect(spread(down)).toBeLessThanOrEqual(1);
    expect(spread(up)).toBeLessThanOrEqual(1);
  });

  it.each(twoPointCases)('gives tiles that are square on the floor, with F = sqrt(a * b) worked out here ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    const f = Math.sqrt(dist(g.horizon.c, g.points[0]) * dist(g.points[1], g.horizon.c));
    const worst = worstTile(g, rect, f);
    expect(worst.tiles).toBeGreaterThanOrEqual(10);
    expect(worst.sides).toBeLessThan(1e-6);
    expect(worst.diagonals).toBeLessThan(1e-6);
  });

  it.each(twoPointCases)('runs every family-1 line to V1 and every family-2 line to V2 ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    const [v1, v2] = g.points;
    expect(v1.x).toBeLessThanOrEqual(v2.x);
    expect(g.family1.length).toBeGreaterThan(0);
    expect(g.family2.length).toBeGreaterThan(0);
    for (const l of g.family1) {
      expect(distToLine(v1, l)).toBeLessThanOrEqual(1);
    }
    for (const l of g.family2) {
      expect(distToLine(v2, l)).toBeLessThanOrEqual(1);
    }
  });

  it('uses F = sqrt(a * b) and the steps d1 and d2 the note gives', () => {
    const g = families([{x: 3000, y: 900}, {x: -800, y: 900}], page);
    const a = dist(g.horizon.c, g.points[0]);
    const b = dist(g.points[1], g.horizon.c);
    expect(g.f).toBeCloseTo(Math.sqrt(a * b), 6);
    expect(g.d1).toBeCloseTo((g.tile * Math.sqrt(b * b + g.f * g.f)) / b, 6);
    expect(g.d2).toBeCloseTo((g.tile * Math.sqrt(a * a + g.f * g.f)) / a, 6);
    expect(g.d1 / (g.d2 as number)).toBeCloseTo(Math.sqrt(a / b), 6);
  });

  it('puts C at the foot of the panel middle, kept between 10% and 90% of the way from V1 to V2', () => {
    expect(families([{x: -800, y: 900}, {x: 3000, y: 900}], page).horizon.c).toEqual({x: 960, y: 900});
    const near = families([{x: 0, y: 900}, {x: 200, y: 900}], page).horizon.c;
    expect(near.x).toBeCloseTo(180, 6);
    expect(near.y).toBeCloseTo(900, 6);
  });

  it('measures along a tilted horizon: family-1 points are d1 apart along u, on a line parallel to the horizon', () => {
    const g = families([{x: -500, y: 600}, {x: 2600, y: 1100}], page);
    expect(Math.abs(g.horizon.u.y)).toBeGreaterThan(0.1);
    for (const l of g.family1) {
      expect(heightOf(g, l.p)).toBeCloseTo(g.m, 6);
    }
    for (let i = 1; i < g.family1.length; i++) {
      const step = sub(g.family1[i].p, g.family1[i - 1].p);
      const k = g.family1[i].k - g.family1[i - 1].k;
      expect(dot(step, g.horizon.u)).toBeCloseTo(k * g.d1, 6);
      expect(Math.abs(cross(g.horizon.u, step))).toBeLessThan(1e-6);
    }
  });

  it('anchors one line of each family at C\'s foot on the measuring line', () => {
    const g = families([{x: -800, y: 900}, {x: 3000, y: 900}], page);
    const foot = {x: g.horizon.c.x + g.m * g.horizon.n.x, y: g.horizon.c.y + g.m * g.horizon.n.y};
    for (const fam of [g.family1, g.family2]) {
      const anchor = fam.find(l => l.k === 0) as GridLine;
      expect(anchor).toBeDefined();
      expect(dist(anchor.p, foot)).toBeLessThan(1e-6);
    }
  });

  it('with a vertical point whose foot falls between V1 and V2, puts C at that foot', () => {
    const g = families([{x: -800, y: 900}, {x: 3000, y: 900}], page, 24, {vertical: {x: 400, y: 7000}});
    expect(g.horizon.c.x).toBeCloseTo(400, 6);
    expect(g.horizon.c.y).toBeCloseTo(900, 6);
    // The diagonals of the square tiles meet the horizon where F = sqrt(a * b) puts them, so C moves them.
    const plain = families([{x: -800, y: 900}, {x: 3000, y: 900}], page);
    expect(Math.abs(diagonalHits(g, page).down[0] - diagonalHits(plain, page).down[0])).toBeGreaterThan(10);
  });

  it('with a vertical point whose foot falls outside V1 to V2, uses the panel middle', () => {
    const g = families([{x: -800, y: 900}, {x: 3000, y: 900}], page, 24, {vertical: {x: 3500, y: 7000}});
    expect(g.horizon.c).toEqual({x: 960, y: 900});
  });
});

describe('floorGridFamilies, one point', () => {
  it.each(onePointCases)('gives square tiles: the diagonals meet the horizon at distance F from V ($name)', ({v, rect, tilt}) => {
    const g = families([v], rect, 24, {tilt});
    expect(g.horizon.c).toEqual(v);
    expect(g.f).toBeCloseTo(Math.hypot(rect.right - rect.left, rect.bottom - rect.top), 6);
    const {down, up} = diagonalHits(g, rect);
    expect(down.length + up.length).toBeGreaterThanOrEqual(10);
    for (const hits of [down, up]) {
      if (hits.length > 0) {
        expect(spread(hits)).toBeLessThanOrEqual(1);
        expect(Math.abs(Math.abs(hits[0]) - g.f)).toBeLessThanOrEqual(1);
      }
    }
  });

  it.each(onePointCases)('gives tiles that are square on the floor, with F the panel diagonal ($name)', ({v, rect, tilt}) => {
    const g = families([v], rect, 24, {tilt});
    const worst = worstTile(g, rect, Math.hypot(rect.right - rect.left, rect.bottom - rect.top));
    expect(worst.tiles).toBeGreaterThanOrEqual(10);
    expect(worst.sides).toBeLessThan(1e-6);
    expect(worst.diagonals).toBeLessThan(1e-6);
  });

  it.each(onePointCases)('runs family 1 to V and family 2 parallel to the horizon ($name)', ({v, rect, tilt}) => {
    const g = families([v], rect, 24, {tilt});
    expect(g.family1.length).toBeGreaterThan(0);
    expect(g.family2.length).toBeGreaterThan(0);
    for (const l of g.family1) {
      expect(distToLine(v, l)).toBeLessThanOrEqual(1);
    }
    for (const l of g.family2) {
      expect(Math.abs(cross(l.dir, g.horizon.u))).toBeLessThan(1e-9);
    }
  });

  it('follows the tilt: u is (cos tilt, sin tilt)', () => {
    const g = families([{x: 900, y: 1000}], page, 24, {tilt: 0.2});
    expect(g.horizon.u.x).toBeCloseTo(Math.cos(0.2), 9);
    expect(g.horizon.u.y).toBeCloseTo(Math.sin(0.2), 9);
  });

  it.each(onePointCases)('spaces the lines across the view closer together toward the horizon, none crossing it ($name)', ({v, rect, tilt}) => {
    const g = families([v], rect, 24, {tilt});
    const heights = g.family2.map(l => heightOf(g, l.p));
    expect(heights.length).toBeGreaterThanOrEqual(3);
    for (let j = 1; j < heights.length; j++) {
      expect(heights[j]).toBeLessThan(heights[j - 1]);
      expect(heights[j]).toBeGreaterThan(0);
      // Lines the same number of tiles apart get closer together; where the stride doubles, the gap opens again (TASK-0057).
      const ks = g.family2.map(l => l.k);
      if (j >= 2 && ks[j] - ks[j - 1] === ks[j - 1] - ks[j - 2]) {
        expect(heights[j - 1] - heights[j]).toBeLessThan(heights[j - 2] - heights[j - 1]);
      }
    }
    for (const l of g.family2) {
      expect(heightOf(g, l.p)).toBeCloseTo(g.m / (1 + (l.k * g.tile) / g.f), 6);
    }
  });

  it('leaves out the measuring line, which only runs along the panel edge or touches a corner', () => {
    for (const {v, rect, tilt} of onePointCases) {
      const g = families([v], rect, 24, {tilt});
      expect(g.family2.every(l => l.k >= 1)).toBe(true);
    }
  });
});

describe('grid lines continue up to the horizon (TASK-0057)', () => {
  const cases: Array<{name: string; level: Point[]; rect: Rect; opts?: {vertical?: Point; tilt?: number}}> = [
    ...twoPointCases.filter(c => c.name !== 'horizon above the panel'),
    ...onePointCases.filter(c => c.name !== 'point above and left of the panel').map(c => ({name: 'one point, ' + c.name, level: [c.v], rect: c.rect, opts: {tilt: c.tilt}})),
  ];
  /** How far the end of a piece farther from the horizon is from it. */
  const farEnd = (g: FloorGridFamilies, l: GridLine): number => Math.max(heightOf(g, l.piece.a), heightOf(g, l.piece.b));
  /** The family's lines in the order each walk made them: outward from the anchor, one list per direction. */
  const walks = (family: GridLine[]): GridLine[][] =>
    [family.filter(l => l.k >= 0), family.filter(l => l.k < 0).reverse()].filter(w => w.length > 0);
  const pow2Floor = (d: number): number => 2 ** Math.floor(Math.log2(d));

  it.each(cases)('each family comes close to the horizon, at 24 and at 96 lines ($name)', ({level, rect, opts}) => {
    // At 24 lines no family reaches MAX_GRID_LINES, so the gap is MIN_GRID_GAP_PX and the last line is within about two
    // gaps of the horizon. At 96 lines a family over the limit is built again with twice the gap.
    for (const [count, limit] of [[24, 2.5 * MIN_GRID_GAP_PX], [96, 5 * MIN_GRID_GAP_PX]]) {
      const g = families(level, rect, count, opts);
      for (const family of [g.family1, g.family2]) {
        expect(family.length).toBeGreaterThan(0);
        expect(family.length).toBeLessThanOrEqual(MAX_GRID_LINES);
        expect(Math.min(...family.map(l => farEnd(g, l)))).toBeLessThan(limit);
      }
    }
  });

  it('a one-point fan reaches the horizon on both sides of a point inside the panel', () => {
    const g = families([{x: 960, y: 900}], page, 24);
    for (const walk of walks(g.family1)) {
      expect(Math.min(...walk.map(l => farEnd(g, l)))).toBeLessThan(2.5 * MIN_GRID_GAP_PX);
    }
    expect(walks(g.family1).length).toBe(2);
  });

  it.each(cases)('no two neighbours are within the gap at both ends ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    for (const family of [g.family1, g.family2]) {
      for (let i = 1; i < family.length; i++) {
        const [p, q] = [family[i - 1].piece, family[i].piece];
        expect(dist(p.a, q.a) > MIN_GRID_GAP_PX || dist(p.b, q.b) > MIN_GRID_GAP_PX).toBe(true);
      }
    }
  });

  it.each(cases)('far lines are every 2nd, 4th, 8th ... tile line, counted from the anchor ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    let widest = 1;
    for (const family of [g.family1, g.family2]) {
      for (const walk of walks(family)) {
        for (let i = 1; i < walk.length; i++) {
          const step = Math.abs(walk[i].k - walk[i - 1].k);
          expect(Number.isInteger(walk[i].k)).toBe(true);
          expect(Math.abs(walk[i].k) % pow2Floor(step)).toBe(0);
          widest = Math.max(widest, step);
        }
      }
    }
    // The stride does double: near the horizon the lines are more than one tile apart.
    expect(widest).toBeGreaterThan(1);
  });
});

describe('floorGrid segments', () => {
  const allCases: Array<{name: string; level: Point[]; rect: Rect; opts?: {vertical?: Point; tilt?: number}}> = [
    ...twoPointCases,
    ...onePointCases.map(c => ({name: 'one point, ' + c.name, level: [c.v], rect: c.rect, opts: {tilt: c.tilt}})),
    {name: 'one point, horizon below the panel', level: [{x: 900, y: 2300}], rect: panel},
    {name: 'two points, horizon below the panel', level: [{x: -200, y: 2200}, {x: 2200, y: 2300}], rect: panel},
  ];

  it.each(allCases)('returns the families\' rounded pieces ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    expect(floorGrid(level, rect, 24, opts)).toEqual([...g.family1, ...g.family2].map(l => l.piece));
  });

  it.each(allCases)('keeps every piece within 2 px of its line, whole pixels, and at least MIN_PIECE_PX long ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    for (const l of [...g.family1, ...g.family2]) {
      for (const end of [l.piece.a, l.piece.b]) {
        expect(distToLine(end, l)).toBeLessThanOrEqual(2);
        expect(Number.isInteger(end.x) && Number.isInteger(end.y)).toBe(true);
      }
      expect(dist(l.piece.a, l.piece.b)).toBeGreaterThanOrEqual(MIN_PIECE_PX);
    }
  });

  it.each(allCases)('stays inside the panel and on the grid side of the horizon ($name)', ({level, rect, opts}) => {
    const g = families(level, rect, 24, opts);
    const segments = floorGrid(level, rect, 24, opts);
    expect(segments.length).toBeGreaterThan(0);
    for (const s of segments) {
      for (const end of [s.a, s.b]) {
        expect(inside(rect, end, 1)).toBe(true);
        expect(heightOf(g, end)).toBeGreaterThanOrEqual(-1);
      }
    }
  });

  it('puts the grid on the ceiling side when the horizon is below the whole panel', () => {
    for (const level of [[{x: 900, y: 2300}], [{x: -200, y: 2200}, {x: 2200, y: 2300}]]) {
      const g = families(level, panel);
      expect(g.ceiling).toBe(true);
      expect(g.horizon.n.y).toBeLessThan(0);
      for (const s of floorGrid(level, panel, 24)) {
        for (const end of [s.a, s.b]) {
          // Above the horizon on the page: the horizon is at y 2200 or more under the panel.
          expect(heightOf(g, end)).toBeGreaterThan(0);
          expect(end.y).toBeLessThanOrEqual(panel.bottom);
        }
      }
    }
    expect(families([{x: 900, y: 1000}], panel).ceiling).toBe(false);
  });

  const neighboursApart = (fam: GridLine[]) => {
    for (let i = 1; i < fam.length; i++) {
      const a = fam[i - 1].piece;
      const b = fam[i].piece;
      expect(dist(a.a, b.a) <= MIN_GRID_GAP_PX && dist(a.b, b.b) <= MIN_GRID_GAP_PX).toBe(false);
    }
  };

  it.each(allCases)('keeps at most MAX_GRID_LINES lines per family, none bunched against its neighbour, at count 4 and 96 ($name)', ({level, rect, opts}) => {
    for (const count of [4, 96]) {
      const g = families(level, rect, count, opts);
      for (const fam of [g.family1, g.family2]) {
        expect(fam.length).toBeLessThanOrEqual(MAX_GRID_LINES);
        // Sorted by step number, so neighbours in the array are neighbours on the floor.
        for (let i = 1; i < fam.length; i++) {
          expect(fam[i].k).toBeGreaterThan(fam[i - 1].k);
        }
        neighboursApart(fam);
      }
    }
  });

  it('gives smaller tiles for more lines', () => {
    for (const level of [[{x: -800, y: 900}, {x: 3000, y: 900}], [{x: 960, y: 900}]]) {
      for (const rect of [page, panel]) {
        const g24 = families(level, rect, 24);
        const g48 = families(level, rect, 48);
        expect(g48.tile).toBeLessThan(g24.tile);
      }
    }
    const fewer = families([{x: -800, y: 900}, {x: 3000, y: 900}], page, 24);
    const more = families([{x: -800, y: 900}, {x: 3000, y: 900}], page, 48);
    expect(more.family1.length).toBeGreaterThan(fewer.family1.length);
  });

  it('sets the tile from the panel width and count, but never under MIN_TILE_PX', () => {
    expect(families([{x: 960, y: 900}], page, 24).tile).toBeCloseTo((2 * 1920) / 24, 9);
    expect(families([{x: 960, y: 1400}], panel, 96).tile).toBe(MIN_TILE_PX);
  });

  it('gives no lines for zero or three level points', () => {
    expect(floorGrid([], page, 24)).toEqual([]);
    expect(floorGrid([{x: 0, y: 900}, {x: 900, y: 900}, {x: 1900, y: 900}], page, 24)).toEqual([]);
    expect(floorGridFamilies([], page, 24)).toBeNull();
  });

  it('gives no lines for two points in the same place, an empty panel or a count of 0', () => {
    expect(floorGrid([{x: 500, y: 900}, {x: 500, y: 900}], page, 24)).toEqual([]);
    expect(floorGrid([{x: 500, y: 900}], {left: 10, top: 10, right: 10, bottom: 300}, 24)).toEqual([]);
    expect(floorGrid([{x: 500, y: 900}], page, 0)).toEqual([]);
  });
});
