import {clipToPage, fanDirections, fanTowardHorizon, onePointFan, pageRect, FAN_HORIZON_CLEAR_DEG, FAN_HORIZON_POWER, FAN_LINES_FACTOR} from '../src/perspective';
import type {Point, Segment} from '../src/perspective';

const page = {width: 1404, height: 1872};

describe('clipToPage', () => {
  it('keeps a segment that lies inside the page', () => {
    expect(clipToPage({x: 10, y: 10}, {x: 100, y: 200}, page)).toEqual({a: {x: 10, y: 10}, b: {x: 100, y: 200}});
  });

  it('cuts a segment off at the page edge', () => {
    const s = clipToPage({x: 702, y: 100}, {x: 702, y: -500}, page);
    expect(s).toEqual({a: {x: 702, y: 100}, b: {x: 702, y: 0}});
  });

  it('enters the page from a point outside it', () => {
    const s = clipToPage({x: -100, y: 500}, {x: 2000, y: 500}, page);
    expect(s).toEqual({a: {x: 0, y: 500}, b: {x: 1404, y: 500}});
  });

  it('returns null for a segment that misses the page', () => {
    expect(clipToPage({x: -100, y: -100}, {x: -10, y: 3000}, page)).toBeNull();
  });
});

describe('onePointFan', () => {
  const vp = {x: 702, y: 749};

  it('draws one line per ray when the vanishing point is on the page', () => {
    expect(onePointFan(page, vp, 24)).toHaveLength(24);
  });

  it('starts every line at the vanishing point and ends it on the page edge', () => {
    for (const s of onePointFan(page, vp, 24)) {
      expect(s.a).toEqual(vp);
      const onEdge = s.b.x === 0 || s.b.x === page.width || s.b.y === 0 || s.b.y === page.height;
      expect(onEdge).toBe(true);
    }
  });

  it('includes the horizon as the rays at 0 and 180 degrees', () => {
    const lines = onePointFan(page, vp, 24);
    expect(lines).toContainEqual({a: vp, b: {x: page.width, y: vp.y}});
    expect(lines).toContainEqual({a: vp, b: {x: 0, y: vp.y}});
  });

  it('leaves out rays that miss the page when the vanishing point is off the page', () => {
    const lines = onePointFan(page, {x: 702, y: -500}, 24);
    expect(lines.length).toBeGreaterThan(0);
    expect(lines.length).toBeLessThan(24);
    for (const s of lines) {
      expect(s.a.y).toBe(0);
    }
  });
});


// TASK-0059: the fan of a level point has more lines near the horizon.
describe('fanTowardHorizon', () => {
  const rect = pageRect(page);
  const deg = Math.PI / 180;
  const comic = {left: 0, top: 0, right: 1440, bottom: 820};
  /** Each line's quarter (sides of the horizon and of the line at right angles to it) and angle from the horizon, in degrees. */
  const quarters = (lines: Segment[], vp: Point, horizonAngle = 0) => {
    const u = {x: Math.cos(horizonAngle), y: Math.sin(horizonAngle)};
    const n = {x: -u.y, y: u.x};
    const out = new Map<string, number[]>();
    for (const s of lines) {
      const mid = {x: (s.a.x + s.b.x) / 2 - vp.x, y: (s.a.y + s.b.y) / 2 - vp.y};
      const along = mid.x * u.x + mid.y * u.y;
      const away = mid.x * n.x + mid.y * n.y;
      const key = (along >= 0 ? 'R' : 'L') + (away >= 0 ? 'D' : 'U');
      out.set(key, [...(out.get(key) ?? []), Math.atan2(Math.abs(away), Math.abs(along)) / deg]);
    }
    for (const list of out.values()) {
      list.sort((p, q) => p - q);
    }
    return out;
  };
  const onEdge = (r: typeof rect, p: Point) => Math.abs(p.x - r.left) < 0.5 || Math.abs(p.x - r.right) < 0.5 || Math.abs(p.y - r.top) < 0.5 || Math.abs(p.y - r.bottom) < 0.5;

  it('has the constants of the picture Edwin approved', () => {
    expect(FAN_LINES_FACTOR).toBe(1.5);
    expect(FAN_HORIZON_POWER).toBe(2.2);
    expect(FAN_HORIZON_CLEAR_DEG).toBe(1.2);
  });

  it('inside the panel: 36 lines at 24, 9 per quarter, less the 4 within 1.2 degrees of the horizon', () => {
    const vp = {x: 702, y: 749};
    const lines = fanTowardHorizon(rect, vp, 24);
    expect(lines).toHaveLength(32);
    const q = quarters(lines, vp);
    expect([...q.keys()].sort()).toEqual(['LD', 'LU', 'RD', 'RU']);
    for (const list of q.values()) {
      expect(list).toHaveLength(8);
      // Line i of 9 is at 90 * ((i - 0.5) / 9) ** 2.2 degrees; line 1 (0.16 degrees) is left out.
      list.forEach((psi, i) => expect(psi).toBeCloseTo(90 * ((i + 1.5) / 9) ** 2.2, 0));
    }
    for (const s of lines) {
      expect(s.a).toEqual(vp);
      expect(onEdge(rect, s.b)).toBe(true);
    }
  });

  it('inside the panel: 144 lines at 96, 36 per quarter, less the 20 within 1.2 degrees of the horizon', () => {
    const vp = {x: 702, y: 749};
    const lines = fanTowardHorizon(rect, vp, 96);
    expect(lines).toHaveLength(124);
    for (const list of quarters(lines, vp).values()) {
      expect(list).toHaveLength(31);
    }
  });

  it('the gaps only grow away from the horizon within a quarter: about 2 degrees near it, about 20 straight away from it', () => {
    const vp = {x: 900, y: 300};
    // A large panel, so rounding the ends to whole pixels does not blur the small gaps near the horizon at 96 lines.
    const big = {left: -9000, top: -9000, right: 9000, bottom: 9000};
    for (const count of [24, 96]) {
      for (const list of quarters(fanTowardHorizon(big, vp, count), vp).values()) {
        for (let i = 2; i < list.length; i++) {
          expect(list[i] - list[i - 1]).toBeGreaterThan(list[i - 1] - list[i - 2]);
        }
      }
    }
    for (const list of quarters(fanTowardHorizon(comic, vp, 24), vp).values()) {
      expect(list[0]).toBeGreaterThan(1.2);
      expect(list[0]).toBeLessThan(2.5);
      expect(list[list.length - 1] - list[list.length - 2]).toBeGreaterThan(17);
      expect(list[list.length - 1] - list[list.length - 2]).toBeLessThan(22);
    }
  });

  it('leaves no line within 1.2 degrees of the horizon, inside or outside the panel, level or tilted', () => {
    const cases: Array<[Point, number]> = [
      [{x: 900, y: 300}, 0],
      [{x: -300, y: 250}, 0],
      [{x: 1900, y: 250}, 0],
      [{x: 600, y: 400}, 12 * deg],
      [{x: -800, y: 200}, -8 * deg],
    ];
    for (const [vp, angle] of cases) {
      for (const count of [8, 24, 96]) {
        const lines = fanTowardHorizon(comic, vp, count, angle);
        expect(lines.length).toBeGreaterThan(0);
        for (const list of quarters(lines, vp, angle).values()) {
          // Rounding the ends to whole pixels turns a line by a little; the lines are hundreds of pixels long.
          list.forEach(psi => expect(psi).toBeGreaterThan(1.2 - 0.2));
        }
      }
    }
  });

  it('a point outside the panel: every line crosses the panel, edge to edge, and the quarters share the lines by their angles', () => {
    for (const vp of [{x: -300, y: 250}, {x: 1900, y: 250}, {x: -400, y: -300}, {x: 700, y: 2000}]) {
      const lines = fanTowardHorizon(comic, vp, 24);
      expect(lines.length).toBeGreaterThan(20);
      expect(lines.length).toBeLessThanOrEqual(36 + 4);
      for (const s of lines) {
        expect(onEdge(comic, s.a) && onEdge(comic, s.b)).toBe(true);
        expect(Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y)).toBeGreaterThanOrEqual(20);
      }
    }
    // Above and left of the panel: every direction that reaches it is down and to the right, so only that quarter has lines.
    const corner = {x: -400, y: -300};
    expect([...quarters(fanTowardHorizon(comic, corner, 24), corner).keys()]).toEqual(['RD']);
    // Left of the panel at the height of its upper part: more of the panel is below the horizon, so more lines go there.
    const left = {x: -300, y: 250};
    const q = quarters(fanTowardHorizon(comic, left, 24), left);
    expect(q.get('RD')!.length).toBeGreaterThan(q.get('RU')!.length);
  });

  it('a tilted horizon: inside the panel the fan is the level fan turned by the tilt', () => {
    const vp = {x: 702, y: 936};
    const big = {left: -5000, top: -5000, right: 6404, bottom: 6872};
    const level = fanTowardHorizon(big, vp, 24);
    const tilted = fanTowardHorizon(big, vp, 24, 12 * deg);
    expect(tilted).toHaveLength(level.length);
    const angles = (lines: Segment[], minus: number) =>
      lines.map(s => (((Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) - minus) / deg) % 360 + 360) % 360).sort((p, q) => p - q);
    const a = angles(level, 0);
    const b = angles(tilted, 12 * deg);
    a.forEach((x, i) => expect(Math.abs(x - b[i])).toBeLessThan(0.05));
  });

  it('a tilted horizon outside the panel: the angles count from the tilted horizon and every line crosses the panel', () => {
    const vp = {x: -800, y: 200};
    const angle = -8 * deg;
    const lines = fanTowardHorizon(comic, vp, 24, angle);
    expect(lines.length).toBeGreaterThan(20);
    for (const s of lines) {
      expect(onEdge(comic, s.a) && onEdge(comic, s.b)).toBe(true);
    }
    for (const list of quarters(lines, vp, angle).values()) {
      for (let i = 2; i < list.length; i++) {
        expect(list[i] - list[i - 1]).toBeGreaterThan(list[i - 1] - list[i - 2] - 0.1);
      }
    }
    expect(lines).not.toEqual(fanTowardHorizon(comic, vp, 24));
  });

  it('gives nothing for a count of 0 or an empty panel', () => {
    expect(fanTowardHorizon(rect, {x: 100, y: 100}, 0)).toEqual([]);
    expect(fanTowardHorizon({left: 5, top: 5, right: 5, bottom: 50}, {x: 0, y: 0}, 24)).toEqual([]);
  });
});

// TASK-0066: the fan's directions on their own, shared by fanTowardHorizon and the fish-eye spokes.
describe('fanDirections', () => {
  const deg = Math.PI / 180;
  const comic = {left: 0, top: 0, right: 1440, bottom: 820};
  const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

  it('with no rectangle uses the whole circle: the same directions as for a point inside a rectangle, 32 at 24 lines', () => {
    const vp = {x: 702, y: 749};
    const all = fanDirections(null, vp, 24);
    expect(all).toHaveLength(32);
    expect(fanDirections(pageRect(page), vp, 24)).toEqual(all);
    expect(fanDirections(null, vp, 24, 12 * deg)).toHaveLength(32);
    fanDirections(null, vp, 24, 12 * deg).forEach((a, i) => expect(wrap(a - all[i] - 12 * deg)).toBeCloseTo(0, 12));
  });

  it('fanTowardHorizon draws one line in each direction, less those whose piece is under 20 px', () => {
    const cases: Array<[{x: number; y: number}, number]> = [
      [{x: 900, y: 300}, 0],
      [{x: -300, y: 250}, 0],
      [{x: 1900, y: 250}, 0],
      [{x: 600, y: 400}, 12 * deg],
      [{x: -800, y: 200}, -8 * deg],
    ];
    for (const [vp, angle] of cases) {
      const dirs = fanDirections(comic, vp, 24, angle);
      const lines = fanTowardHorizon(comic, vp, 24, angle);
      expect(lines.length).toBeLessThanOrEqual(dirs.length);
      expect(lines.length).toBeGreaterThan(dirs.length - 4);
      for (const s of lines) {
        const a = Math.atan2(s.b.y - vp.y, s.b.x - vp.x);
        expect(Math.min(...dirs.map(d => Math.abs(wrap(a - d))))).toBeLessThan(0.2 * deg);
      }
    }
  });

  it('a point outside gives only directions that reach the rectangle', () => {
    const vp = {x: -400, y: -300};
    const dirs = fanDirections(comic, vp, 24);
    expect(dirs.length).toBeGreaterThan(0);
    for (const a of dirs) {
      // Down and to the right: the only quarter that reaches the panel from above its left corner.
      expect(Math.cos(a)).toBeGreaterThan(0);
      expect(Math.sin(a)).toBeGreaterThan(0);
    }
  });

  it('gives nothing for a zero count or an empty rectangle', () => {
    expect(fanDirections(null, {x: 0, y: 0}, 0)).toEqual([]);
    expect(fanDirections({left: 5, top: 5, right: 5, bottom: 50}, {x: 0, y: 0}, 24)).toEqual([]);
  });
});
