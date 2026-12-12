import {boxGuides, fitView, arcThrough, arcsPerFamily, clipCurve, curvedGuides, fanWithHorizon, fishEyeGuides, fourPointGuides, guideLines, guideSet, paintCurves, paintGuides, BEND_MAX_TURN} from '../src/guides';
import {HORIZON_WIDTH_THICK, isPluginGuide} from '../src/marks';
import {fanOverRect, onePointFan} from '../src/perspective';
import {floorGrid, floorGridFamilies, MIN_GRID_GAP_PX} from '../src/grid';
import type {Point, Rect, Segment} from '../src/perspective';

const page: Rect = {left: 0, top: 0, right: 1404, bottom: 1872};
const panel: Rect = {left: 200, top: 300, right: 900, bottom: 1100};

function inside(r: Rect, s: Segment): boolean {
  return [s.a, s.b].every(p => p.x >= r.left - 0.5 && p.x <= r.right + 0.5 && p.y >= r.top - 0.5 && p.y <= r.bottom + 0.5);
}
const isVertical = (s: Segment) => s.a.x === s.b.x;
const touches = (s: Segment, p: Point) => Math.abs((s.b.x - s.a.x) * (p.y - s.a.y) - (s.b.y - s.a.y) * (p.x - s.a.x)) < 1e-6 * 1000;
function noDuplicates(segs: Segment[]) {
  const keys = segs.map(s => {
    const e = [s.a, s.b].map(p => p.x + ',' + p.y).sort();
    return e.join('|');
  });
  expect(new Set(keys).size).toBe(keys.length);
}

describe('guideSet', () => {
  it('returns nothing for no points or a zero count', () => {
    expect(guideSet([], page, 12)).toEqual([]);
    expect(guideSet([{x: 700, y: 900}], page, 0)).toEqual([]);
  });

  it('one point on the page: a fan plus evenly spaced vertical lines', () => {
    const segs = guideSet([{x: 700, y: 900}], page, 12);
    const verticals = segs.filter(isVertical);
    expect(verticals.length).toBeGreaterThanOrEqual(12);
    // 12 verticals + 12 rays, where the two rays along y = 900 become one horizon.
    expect(segs.length).toBe(23);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
    const xs = verticals.filter(s => s.a.y === 0 && s.b.y === 1872).map(s => s.a.x);
    expect(xs.slice(0, 3)).toEqual([59, 176, 293]);
  });

  it('drops a fan ray that falls on a vertical line', () => {
    // Point at x = 59 is where the first vertical line sits; its 90 and 270 degree rays would repeat it.
    const segs = guideSet([{x: 59, y: 900}], page, 12);
    expect(segs.length).toBeLessThan(24);
    noDuplicates(segs);
  });

  it('one point off the page: every fan line crosses the page', () => {
    const segs = guideSet([{x: 5000, y: 900}], page, 10);
    // 10 verticals + 10 fan lines + the level horizon through the point.
    expect(segs.length).toBe(21);
    expect(segs.every(s => inside(page, s))).toBe(true);
  });

  it('two points on the page: horizon once, a fan from each, verticals', () => {
    const a = {x: 300, y: 900};
    const b = {x: 1100, y: 900};
    const segs = guideSet([a, b], page, 12);
    expect(segs[0]).toEqual({a: {x: 0, y: 900}, b: {x: 1404, y: 900}});
    expect(segs.filter(s => s.a.y === 900 && s.b.y === 900).length).toBe(1);
    expect(segs.filter(s => isVertical(s) && s.a.y === 0 && s.b.y === 1872).length).toBe(12);
    expect(segs.some(s => touches(s, a) && !isVertical(s) && s !== segs[0])).toBe(true);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
  });

  it('two points off the page: the horizon crosses the page and all lines stay inside', () => {
    const segs = guideSet([{x: -3000, y: 800}, {x: 4400, y: 1000}], page, 8);
    expect(segs.length).toBeGreaterThan(8 * 2);
    expect(segs.every(s => inside(page, s))).toBe(true);
    const h = segs[0];
    expect(h.a.x).toBe(0);
    expect(h.b.x).toBe(1404);
    expect(h.a.y).toBeGreaterThan(800);
    noDuplicates(segs);
  });

  it('two points with a horizon off the rectangle: no horizon, other lines remain', () => {
    const segs = guideSet([{x: 100, y: 5000}, {x: 1200, y: 5000}], page, 6);
    expect(segs.every(s => inside(page, s))).toBe(true);
    expect(segs.filter(s => !isVertical(s) && s.a.y === s.b.y).length).toBe(0);
    expect(segs.length).toBe(18);
  });

  it('two identical points give no horizon', () => {
    const p = {x: 700, y: 900};
    const segs = guideSet([p, p], page, 4);
    noDuplicates(segs);
    expect(segs.length).toBe(8);
  });

  it('three points: fans from each and no separate vertical lines', () => {
    const segs = guideSet([{x: -2000, y: 900}, {x: 3400, y: 900}, {x: 700, y: -4000}], page, 10);
    // Three fans of 10, plus the horizon through the two level points.
    expect(segs.length).toBe(31);
    expect(segs.filter(s => isVertical(s) && s.a.y === 0 && s.b.y === 1872 && s.a.x % 1 === 0 && [88, 263, 439, 614, 790, 965, 1141, 1316].includes(s.a.x)).length).toBe(0);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
  });

  it('three points on the page: no vertical lines, no horizon', () => {
    const segs = guideSet([{x: 300, y: 500}, {x: 1100, y: 600}, {x: 700, y: 1500}], page, 8);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
    expect(segs.length).toBeLessThanOrEqual(24);
  });

  it('keeps every line inside a panel', () => {
    for (const pts of [
      [{x: 500, y: 700}],
      [{x: -1000, y: 700}, {x: 3000, y: 800}],
      [{x: -1000, y: 700}, {x: 3000, y: 800}, {x: 500, y: -5000}],
    ]) {
      const segs = guideSet(pts, panel, 9);
      expect(segs.length).toBeGreaterThan(0);
      expect(segs.every(s => inside(panel, s))).toBe(true);
      noDuplicates(segs);
    }
  });

  it('verticals span the panel from its top to its bottom, inside its width', () => {
    const v = guideSet([{x: 500, y: 700}], panel, 4).filter(isVertical);
    const full = v.filter(s => s.a.y === 300 && s.b.y === 1100);
    expect(full.every(s => s.a.x > 200 && s.a.x < 900)).toBe(true);
    expect(full.length).toBe(4);
  });
});

describe('guideSet with four or more points', () => {
  it('four points on the horizon band and a vertical point: no verticals, one horizon, a fan from each', () => {
    const pts = [{x: -2000, y: 900}, {x: 3400, y: 905}, {x: 700, y: -4000}, {x: 1000, y: 6000}];
    const segs = guideSet(pts, page, 8);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
    expect(segs.filter(s => isVertical(s) && s.a.y === 0 && s.b.y === 1872).length).toBe(0);
    const horizon = segs.filter(s => Math.abs(s.a.y - 900) < 10 && Math.abs(s.b.y - 905) < 10 && s.a.x === 0 && s.b.x === 1404);
    expect(horizon.length).toBe(1);
    expect(segs.length).toBeGreaterThan(30);
  });
  it('four points with none above or below: vertical lines are drawn and no horizon at different heights', () => {
    const pts = [{x: 300, y: 300}, {x: 1100, y: 700}, {x: 400, y: 1300}, {x: 1200, y: 1600}];
    const segs = guideSet(pts, page, 6);
    expect(segs.filter(s => isVertical(s) && s.a.y === 0 && s.b.y === 1872).length).toBe(6);
    noDuplicates(segs);
    expect(segs.every(s => inside(page, s))).toBe(true);
  });
  it('five points: a fan from each, one horizon for the two level points', () => {
    const pts = [{x: -3000, y: 800}, {x: 4400, y: 810}, {x: 700, y: -5000}, {x: -900, y: 4000}, {x: 600, y: 900}];
    const segs = guideSet(pts, page, 5);
    noDuplicates(segs);
    expect(segs.every(s => inside(page, s))).toBe(true);
    expect(segs.filter(s => isVertical(s) && s.a.y === 0 && s.b.y === 1872).length).toBe(0);
    expect(segs.filter(s => s.a.x === 0 && s.b.x === 1404 && Math.abs(s.a.y - 800) < 15).length).toBeGreaterThanOrEqual(1);
    expect(segs.length).toBeGreaterThan(5 * 4);
  });
  it('works inside a panel', () => {
    const pts = [{x: -2000, y: 700}, {x: 3000, y: 705}, {x: 500, y: -4000}, {x: 800, y: 5000}];
    expect(guideSet(pts, panel, 6).every(s => inside(panel, s))).toBe(true);
  });
  it('with vertical lines off, every line passes through a vanishing point (one, two and four points)', () => {
    const sets: Point[][] = [
      [{x: 700, y: 900}],
      [{x: -3000, y: 800}, {x: 4400, y: 1000}],
      [{x: -3000, y: 800}, {x: 4400, y: 810}, {x: 600, y: 900}, {x: -900, y: 1400}],
    ];
    for (const pts of sets) {
      const on = guideSet(pts, page, 8);
      const off = guideSet(pts, page, 8, {verticals: false});
      expect(off.length).toBeGreaterThan(0);
      expect(off.length).toBeLessThan(on.length);
      // End points are whole pixels, so a line aimed at a far point misses it by a little more the farther it is.
      const distance = (s: Segment, p: Point) =>
        Math.abs((s.b.x - s.a.x) * (p.y - s.a.y) - (s.b.y - s.a.y) * (p.x - s.a.x)) / Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
      // A horizon for level points runs edge to edge at their average height, so it need not pass through one exactly.
      const isHorizon = (s: Segment) => Math.abs(s.a.x - s.b.x) === page.right - page.left && Math.abs(s.a.y - s.b.y) < 60;
      const aimsAt = (s: Segment, p: Point) => distance(s, p) < 1 + 0.002 * Math.hypot(p.x - s.a.x, p.y - s.a.y);
      expect(off.every(s => isHorizon(s) || pts.some(p => aimsAt(s, p)))).toBe(true);
      expect(off.some(s => isVertical(s) && s.a.y === page.top && s.b.y === page.bottom)).toBe(false);
    }
  });
  describe('upright lines under a tilted horizon (TASK-0052)', () => {
    const fans = (pts: Point[], rect: Rect, count: number) => guideLines(pts, rect, count, {verticals: false}).others;
    const uprights = (pts: Point[], rect: Rect, count: number) => {
      const without = new Set(fans(pts, rect, count).map(s => JSON.stringify(s)));
      return guideLines(pts, rect, count).others.filter(s => !without.has(JSON.stringify(s)));
    };
    const len = (s: Segment) => Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);
    /** The angle between the segment and the line p-q, in degrees, 0 to 90. */
    const angleTo = (s: Segment, p: Point, q: Point) => {
      const d = Math.abs(Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) - Math.atan2(q.y - p.y, q.x - p.x)) * (180 / Math.PI);
      const m = d % 180;
      return Math.min(m, 180 - m);
    };

    it('two level points at different heights: the upright lines stand at right angles to the horizon', () => {
      const p = {x: -600, y: 700};
      const q = {x: 2200, y: 1300};
      const ups = uprights([p, q], page, 12);
      expect(ups.length).toBe(12);
      expect(ups.every(s => inside(page, s))).toBe(true);
      expect(ups.some(isVertical)).toBe(false);
      for (const s of ups.filter(u => len(u) > 200)) {
        expect(Math.abs(angleTo(s, p, q) - 90)).toBeLessThan(0.5);
      }
    });
    it('the upright lines cover the panel from side to side, evenly spaced along the horizon', () => {
      const p = {x: -600, y: 500};
      const q = {x: 2200, y: 900};
      const ups = uprights([p, q], panel, 8);
      const n = Math.hypot(q.x - p.x, q.y - p.y);
      const along = (v: Point) => (v.x * (q.x - p.x) + v.y * (q.y - p.y)) / n;
      const at = ups.map(s => along(s.a)).sort((a, b) => a - b);
      const gaps = at.slice(1).map((v, i) => v - at[i]);
      expect(ups.length).toBe(8);
      expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(2);
      const corners = [along({x: panel.left, y: panel.bottom}), along({x: panel.right, y: panel.top})];
      expect(at[0] - Math.min(...corners)).toBeLessThan(gaps[0]);
      expect(Math.max(...corners) - at[at.length - 1]).toBeLessThan(gaps[0]);
      expect(ups.every(s => inside(panel, s) && len(s) >= 20)).toBe(true);
    });
    it('a tilt of a few pixels still leans the upright lines to match', () => {
      const p = {x: 100, y: 900};
      const q = {x: 1300, y: 912};
      const ups = uprights([p, q], page, 8);
      expect(ups.length).toBe(8);
      // 12 px over 1200 px is 0.57 degrees: over the page's 1872 px height each line shifts about 19 px sideways, to the left going down.
      for (const s of ups) {
        const top = s.a.y < s.b.y ? s.a : s.b;
        const bottom = s.a.y < s.b.y ? s.b : s.a;
        expect(top.x - bottom.x).toBeGreaterThan(15);
        expect(top.x - bottom.x).toBeLessThan(23);
      }
    });
    it('two points at the same height: the same vertical lines as one point gives', () => {
      const two = uprights([{x: 300, y: 900}, {x: 1100, y: 900}], page, 12);
      const one = uprights([{x: 700, y: 900}], page, 12);
      expect(two.every(isVertical)).toBe(true);
      expect(two.map(s => s.a.x)).toEqual(one.map(s => s.a.x));
      expect(two.every(s => s.a.y === 0 && s.b.y === 1872)).toBe(true);
    });
    it('a level point with a vertical point, and four points, keep exactly vertical lines', () => {
      const withVertical = uprights([{x: 300, y: 900}, {x: 700, y: -4000}], page, 6);
      expect(withVertical.length).toBeGreaterThan(0);
      expect(withVertical.every(isVertical)).toBe(true);
      const four = [{x: 100, y: 700}, {x: 1300, y: 800}, {x: 500, y: 1000}, {x: 900, y: 1200}];
      expect(uprights(four, page, 6).every(isVertical)).toBe(true);
    });
    it('with "Vertical lines" off, a tilted horizon adds no upright lines', () => {
      const pts = [{x: -600, y: 700}, {x: 2200, y: 1300}];
      expect(guideLines(pts, page, 12, {verticals: false}).others).toEqual(fans(pts, page, 12));
    });
  });

  it('with vertical lines on, the output is the same as before', () => {
    const pts = [{x: 700, y: 900}];
    expect(guideSet(pts, page, 12, {verticals: true})).toEqual(guideSet(pts, page, 12));
  });

  describe('the horizon', () => {
    const level = (s: Segment) => s.a.y === s.b.y;
    const longLevel = (r: Rect) => (s: Segment) => level(s) && s.a.x === r.left && s.b.x === r.right;

    it('one point: a level line through it, even with vertical lines off', () => {
      for (const verticals of [true, false]) {
        const {horizons} = guideLines([{x: 700, y: 900}], page, 12, {verticals});
        expect(horizons).toEqual([{a: {x: 0, y: 900}, b: {x: 1404, y: 900}}]);
      }
    });
    it('one point off the rectangle height: no horizon', () => {
      expect(guideLines([{x: 700, y: 3000}], page, 12).horizons).toEqual([]);
    });
    it('two points: the line through both, tilted when their heights differ', () => {
      const {horizons} = guideLines([{x: -3000, y: 800}, {x: 4400, y: 1000}], page, 8);
      expect(horizons.length).toBe(1);
      expect(horizons[0].a.y).not.toBe(horizons[0].b.y);
    });
    it('three points, two level and one vertical: the horizon runs through the two level ones only', () => {
      const pts = [{x: -2000, y: 900}, {x: 3400, y: 900}, {x: 700, y: -4000}];
      const {horizons, others} = guideLines(pts, page, 6);
      expect(horizons).toEqual([{a: {x: 0, y: 900}, b: {x: 1404, y: 900}}]);
      expect(others.some(longLevel(page))).toBe(false);
    });
    it('three level points with no group: a level line through the one nearest the middle height', () => {
      const pts = [{x: -2000, y: 200}, {x: 3400, y: 900}, {x: 700, y: 1700}];
      const {horizons} = guideLines(pts, page, 6);
      expect(horizons).toEqual([{a: {x: 0, y: 900}, b: {x: 1404, y: 900}}]);
    });
    it('a box face (two points) and a box corner (three points) each get one horizon', () => {
      expect(guideLines([{x: -1500, y: 850}, {x: 2900, y: 950}], page, 8).horizons.length).toBe(1);
      expect(guideLines([{x: -1500, y: 850}, {x: 2900, y: 950}, {x: 700, y: 6000}], page, 8).horizons.length).toBe(1);
    });
    it('four or more points: grouped horizons stay, and a set with no group still gets one', () => {
      const grouped = [{x: -3000, y: 800}, {x: 4400, y: 810}, {x: 700, y: -5000}, {x: -900, y: 4000}, {x: 600, y: 900}];
      expect(guideLines(grouped, page, 5).horizons.length).toBe(1);
      const spread = [{x: -3000, y: 300}, {x: 4400, y: 900}, {x: 600, y: 1500}, {x: 1000, y: 1700}];
      const {horizons} = guideLines(spread, page, 5);
      expect(horizons).toEqual([{a: {x: 0, y: 900}, b: {x: 1404, y: 900}}]);
    });
    it('a horizon outside the panel is not drawn', () => {
      expect(guideLines([{x: 500, y: 200}], panel, 6).horizons).toEqual([]);
    });
    it('the horizon is not repeated by a fan ray, and guideSet lists it first', () => {
      const pts = [{x: 700, y: 900}];
      const lines = guideLines(pts, page, 12, {verticals: false});
      expect(lines.others.filter(longLevel(page)).length).toBe(0);
      const set = guideSet(pts, page, 12);
      expect(set[0]).toEqual(lines.horizons[0]);
      noDuplicates(set);
    });
    it('the toolbar fan gets a level horizon through its point', () => {
      const vp = {x: 700, y: 900};
      const rays = onePointFan({width: 1404, height: 1872}, vp, 12);
      const lines = fanWithHorizon(page, vp, rays);
      expect(lines.horizons).toEqual([{a: {x: 0, y: 900}, b: {x: 1404, y: 900}}]);
      // The rays at 0 and 180 degrees lie on the horizon, so one line replaces both.
      expect(lines.horizons.length + lines.others.length).toBe(rays.length - 1);
    });
    it('paints horizons in the horizon colour and everything else in the chosen shade', () => {
      const lines = guideLines([{x: -2000, y: 900}, {x: 3400, y: 900}], page, 6);
      const painted = paintGuides(lines, 201, 157);
      expect(painted.length).toBe(lines.horizons.length + lines.others.length);
      expect(painted.filter(p => p.penColor === 157).map(p => p.segment)).toEqual(lines.horizons);
      expect(painted.filter(p => p.penColor === 201).map(p => p.segment)).toEqual(lines.others);
    });
    it('draws horizons at the horizon width and every other line at the thinnest width', () => {
      const lines = guideLines([{x: -2000, y: 900}, {x: 3400, y: 900}], page, 6);
      const thick = paintGuides(lines, 201, 157, HORIZON_WIDTH_THICK);
      expect(thick.filter(p => p.penColor === 157).every(p => p.penWidth === HORIZON_WIDTH_THICK)).toBe(true);
      expect(thick.filter(p => p.penColor === 201).every(p => p.penWidth === 100)).toBe(true);
      expect(paintGuides(lines, 201, 157).every(p => p.penWidth === 100)).toBe(true);
    });
    it('every painted guide, thick horizon included, is one isPluginGuide recognises', () => {
      const lines = guideLines([{x: -2000, y: 900}, {x: 3400, y: 900}], page, 6);
      for (const shade of [0, 157, 201]) {
        for (const p of paintGuides(lines, shade, 0, HORIZON_WIDTH_THICK)) {
          expect(isPluginGuide({type: 'straightLine', penColor: p.penColor, penWidth: p.penWidth})).toBe(true);
        }
      }
    });
  });
});

describe('curved guides', () => {
  const centre = {x: 700, y: 800};
  const R = 400;
  const dist = (p: Point, q: Point) => Math.hypot(p.x - q.x, p.y - q.y);
  const near = (p: Point, q: Point, tol = 0.01) => expect(dist(p, q)).toBeLessThan(tol);
  const dirOf = (c: Point[]) => Math.atan2(c[c.length - 1].y - c[0].y, c[c.length - 1].x - c[0].x);

  it('an arc passes through its two ends and its middle point, with 33 points', () => {
    const a = {x: 0, y: 0};
    const m = {x: 50, y: 30};
    const b = {x: 100, y: 0};
    const arc = arcThrough(a, m, b);
    expect(arc).toHaveLength(33);
    near(arc[0], a);
    near(arc[16], m);
    near(arc[32], b);
    // every point lies on one circle, centred on the perpendicular bisector at y = (30^2 - 50^2) / 60
    const ds = arc.map(p => dist(p, {x: 50, y: (30 * 30 - 50 * 50) / 60}));
    expect(Math.max(...ds) - Math.min(...ds)).toBeLessThan(1e-6);
  });
  it('an arc whose middle is on the chord is the straight pair', () => {
    expect(arcThrough({x: 0, y: 0}, {x: 50, y: 0}, {x: 100, y: 0})).toEqual([{x: 0, y: 0}, {x: 100, y: 0}]);
  });
  it('gives each family half the line count, rounded up to odd', () => {
    expect([1, 12, 24, 48, 6].map(arcsPerFamily)).toEqual([1, 7, 13, 25, 3]);
  });

  describe('fishEyeGuides', () => {
    const lines = fishEyeGuides(centre, R, 24, 'straight');
    const all = [...lines.horizons, ...lines.others];
    it('draws 24 spokes (less the four on the axes) and two families of 13 arcs, 33 points each', () => {
      const spokes = lines.others.filter(c => c.length === 2 && dist(c[0], centre) < 1e-9);
      expect(spokes).toHaveLength(20);
      const arcs = all.filter(c => c.length === 33);
      expect(arcs).toHaveLength(24);
      expect(all.filter(c => c.length === 2 && !(dist(c[0], centre) < 1e-9))).toHaveLength(2);
    });
    it('every arc ends on the circle and passes through its middle point', () => {
      for (const c of all.filter(k => k.length === 33)) {
        near({x: 0, y: dist(c[0], centre)}, {x: 0, y: R}, 1e-6);
        near({x: 0, y: dist(c[32], centre)}, {x: 0, y: R}, 1e-6);
        expect(dist(c[16], centre)).toBeLessThanOrEqual(R);
        for (const p of c) {
          expect(dist(p, centre)).toBeLessThanOrEqual(R + 1e-6);
        }
      }
    });
    it('each family has one straight member through the centre; the level one is the horizon', () => {
      expect(lines.horizons).toHaveLength(1);
      expect(lines.horizons[0]).toEqual([{x: 300, y: 800}, {x: 1100, y: 800}]);
      expect(lines.others).toContainEqual([{x: 700, y: 400}, {x: 700, y: 1200}]);
    });
    it('a bent spoke leaves the centre at its own angle, stays straight at 45 degrees and turns most at 22.5 degrees', () => {
      const bent = fishEyeGuides(centre, R, 16, 'bent');
      const spokes = bent.others.filter(c => dist(c[0], centre) < 1e-9);
      expect(spokes).toHaveLength(12);
      const angle = (p: {x: number; y: number}) => Math.atan2(p.y - centre.y, p.x - centre.x);
      // Spokes are found by the direction they leave the centre in, which is their own angle (no bunching).
      const at = (deg: number) => spokes.find(c => Math.abs(angle(c[1]) - (deg * Math.PI) / 180) < 0.01)!;
      const rad = (deg: number) => (deg * Math.PI) / 180;
      for (const deg of [22.5, 45, 67.5]) {
        expect(at(deg)).toBeDefined();
      }
      // Along 45 degrees there is no turn.
      expect(angle(at(45)[at(45).length - 1])).toBeCloseTo(rad(45), 6);
      // At 22.5 and 67.5 degrees the far end is turned by BEND_MAX_TURN toward the 45 degree diagonal.
      const end22 = at(22.5)[at(22.5).length - 1];
      expect(angle(end22)).toBeCloseTo(rad(22.5) + BEND_MAX_TURN, 6);
      expect(dist(end22, centre)).toBeCloseTo(R, 6);
      const end67 = at(67.5)[at(67.5).length - 1];
      expect(angle(end67)).toBeCloseTo(rad(67.5) - BEND_MAX_TURN, 6);
    });
    it('has no spoke along an axis in the bent style either', () => {
      const bent = fishEyeGuides(centre, R, 24, 'bent');
      expect(bent.others.filter(c => dist(c[0], centre) < 1e-9)).toHaveLength(20);
    });
    it('cuts to a rectangle and rounds', () => {
      const cut = fishEyeGuides(centre, R, 24, 'straight', {left: 500, top: 600, right: 900, bottom: 1000});
      for (const c of [...cut.horizons, ...cut.others].flat()) {
        expect(c.x).toBeGreaterThanOrEqual(500);
        expect(c.x).toBeLessThanOrEqual(900);
        expect(Number.isInteger(c.x) && Number.isInteger(c.y)).toBe(true);
      }
    });
    it('draws nothing for a zero radius', () => {
      expect(fishEyeGuides(centre, 0, 24, 'straight')).toEqual({horizons: [], others: []});
    });
  });

  describe('fourPointGuides', () => {
    const rect: Rect = {left: 0, top: 0, right: 1400, bottom: 1800};
    const p = {x: 200, y: 900};
    const q = {x: 1200, y: 900};
    it('has a straight horizon through both points and arcs through them', () => {
      const lines = fourPointGuides(p, q, rect, 24);
      expect(lines.horizons).toEqual([[{x: 0, y: 900}, {x: 1400, y: 900}]]);
      const arcs = lines.others.filter(c => c.length > 2);
      expect(arcs.length).toBeGreaterThan(20);
    });
    it('unclipped arcs pass through their end points and middle', () => {
      const wide = {left: -5000, top: -5000, right: 6000, bottom: 6000};
      const lines = fourPointGuides(p, q, wide, 24);
      const throughPQ = lines.others.filter(c => dist(c[0], p) < 1e-6 && dist(c[c.length - 1], q) < 1e-6);
      expect(throughPQ).toHaveLength(12);
      const top = {x: 700, y: 400};
      const bottom = {x: 700, y: 1400};
      const throughTB = lines.others.filter(c => dist(c[0], top) < 1e-6 && dist(c[c.length - 1], bottom) < 1e-6);
      expect(throughTB).toHaveLength(13);
      for (const c of [...throughPQ, ...throughTB].filter(k => k.length === 33)) {
        const mid = {x: (c[0].x + c[32].x) / 2, y: (c[0].y + c[32].y) / 2};
        // the middle is on the perpendicular bisector of the ends
        expect(Math.abs(dist(c[16], c[0]) - dist(c[16], c[32]))).toBeLessThan(3);
        expect(dist(c[16], mid)).toBeGreaterThan(0);
      }
      expect(lines.others).toContainEqual([top, bottom]);
    });
    it('a tilted pair tilts the whole grid', () => {
      const wide = {left: -5000, top: -5000, right: 6000, bottom: 6000};
      const lines = fourPointGuides({x: 200, y: 1000}, {x: 1200, y: 800}, wide, 12);
      const tilt = Math.atan2(-200, 1000);
      const h = lines.horizons[0];
      expect(Math.abs(dirOf(h) - tilt)).toBeLessThan(5e-3);
      const upright = lines.others.find(c => c.length === 2)!;
      expect(Math.abs(Math.abs(dirOf(upright) - tilt)) - Math.PI / 2).toBeCloseTo(0, 2);
      // the top and bottom points moved off the vertical through the centre
      expect(Math.abs(upright[0].x - 700)).toBeGreaterThan(10);
    });
    it('draws nothing for two coinciding points', () => {
      expect(fourPointGuides(p, p, rect, 24)).toEqual({horizons: [], others: []});
    });
  });

  describe('curvedGuides', () => {
    const rect: Rect = {left: 0, top: 0, right: 1400, bottom: 1800};
    it('defaults the fish-eye circle to reach the farthest corner, so the guides fill the panel', () => {
      const lines = curvedGuides([{x: 700, y: 900}], rect, 24)!;
      expect(lines.horizons[0]).toEqual([{x: 0, y: 900}, {x: 1400, y: 900}]);
      // An off-centre point: half the width (700) would stop the horizon at x 1000; the farthest corner is 1780 away.
      const off = curvedGuides([{x: 300, y: 400}], rect, 24)!;
      expect(off.horizons[0]).toEqual([{x: 0, y: 400}, {x: 1400, y: 400}]);
      // Guides reach into the far bottom-right corner, which a half-width circle (radius 700) leaves empty.
      const far = [...off.horizons, ...off.others].flat().some(q => q.x > 1200 && q.y > 1600);
      expect(far).toBe(true);
    });
    it('uses a large circle for its centre and radius', () => {
      const lines = curvedGuides([{x: 700, y: 900}], rect, 24, {circle: {centre: {x: 600, y: 800}, radius: 300}})!;
      expect(lines.horizons[0]).toEqual([{x: 300, y: 800}, {x: 900, y: 800}]);
    });
    it('ignores the circle with two points, and gives null for three or a vertical point', () => {
      const two = curvedGuides([{x: 200, y: 900}, {x: 1200, y: 900}], rect, 24, {circle: {centre: {x: 0, y: 0}, radius: 300}})!;
      expect(two.horizons[0]).toEqual([{x: 0, y: 900}, {x: 1400, y: 900}]);
      expect(curvedGuides([{x: 1, y: 900}, {x: 2, y: 900}, {x: 3, y: 900}], rect, 24)).toBeNull();
      expect(curvedGuides([{x: 700, y: -3000}, {x: 1200, y: 900}], rect, 24)).toBeNull();
      expect(curvedGuides([], rect, 24)).toBeNull();
    });
  });

  it('clipCurve splits where a curve leaves and re-enters, and drops short stubs', () => {
    const rect: Rect = {left: 0, top: 0, right: 100, bottom: 100};
    const out = clipCurve([{x: 10, y: 50}, {x: 60, y: 50}, {x: 150, y: 50}, {x: 150, y: 90}, {x: 60, y: 90}], rect);
    expect(out).toHaveLength(2);
    expect(out[0][0]).toEqual({x: 10, y: 50});
    expect(out[0][out[0].length - 1]).toEqual({x: 100, y: 50});
    expect(clipCurve([{x: 90, y: 50}, {x: 105, y: 50}], rect)).toEqual([]);
  });

  it('paints horizons first in the horizon colour', () => {
    const painted = paintCurves({horizons: [[{x: 0, y: 0}, {x: 1, y: 1}]], others: [[{x: 2, y: 2}, {x: 3, y: 3}]]}, 201, 157);
    expect(painted.map(c => c.penColor)).toEqual([157, 201]);
    expect(painted.map(c => c.penWidth)).toEqual([100, 100]);
  });
  it('paints a curved horizon at the horizon width, still a plugin guide', () => {
    const painted = paintCurves({horizons: [[{x: 0, y: 0}, {x: 1, y: 1}]], others: [[{x: 2, y: 2}, {x: 3, y: 3}]]}, 201, 157, HORIZON_WIDTH_THICK);
    expect(painted.map(c => c.penWidth)).toEqual([HORIZON_WIDTH_THICK, 100]);
    expect(painted.every(c => isPluginGuide({type: 'straightLine', penColor: c.penColor, penWidth: c.penWidth}))).toBe(true);
  });
});

describe('guides that meet at the marked points (stereographic fit)', () => {
  const rect: Rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const big: Rect = {left: -9000, top: -9000, right: 10000, bottom: 12000};
  const C = {x: 700, y: 900};
  const K = 800;
  type Vec = [number, number, number];
  /** The box's three axes in camera coordinates (x right, y down, z forward) after yaw then pitch, in radians. */
  function axesOf(yaw: number, pitch: number): Vec[] {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    return [
      [cy, sp * sy, -cp * sy],
      [0, cp, sp],
      [sy, -sp * cy, cp * cy],
    ];
  }
  /** Where a direction lands in a stereographic picture centred on C with scale K. */
  function landing(dir: Vec, c: Point = C, k: number = K): Point {
    const side = Math.hypot(dir[0], dir[1]);
    const r = 2 * k * Math.tan(Math.acos(Math.max(-1, Math.min(1, dir[2]))) / 2);
    return {x: c.x + (r * dir[0]) / side, y: c.y + (r * dir[1]) / side};
  }
  const three = axesOf(0.5, 0.35).map(a => landing(a));
  const level = axesOf(0.5, 0).filter((_, i) => i !== 1).map(a => landing(a));

  /** Distance from `v` to the nearest stretch of any of the curves. */
  function nearest(curves: Point[][], v: Point): number {
    const toSegment = (a: Point, b: Point) => {
      const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
      const t0 = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((v.x - a.x) * (b.x - a.x) + (v.y - a.y) * (b.y - a.y)) / len2));
      return Math.hypot(v.x - (a.x + t0 * (b.x - a.x)), v.y - (a.y + t0 * (b.y - a.y)));
    };
    return Math.min(...curves.map(curve => Math.min(...curve.slice(1).map((q, i) => toSegment(curve[i], q)))));
  }

  it('recovers the centre of view and the scale from three points made from known directions', () => {
    const v = fitView(three, rect)!;
    expect(v).not.toBeNull();
    expect(v.centre.x).toBeCloseTo(C.x, 1);
    expect(v.centre.y).toBeCloseTo(C.y, 1);
    expect(v.scale / K).toBeCloseTo(1, 3);
  });

  it('the three fitted directions are at right angles', () => {
    const v = fitView(three, rect)!;
    const dd = (i: number, j: number) => v.dirs[i][0] * v.dirs[j][0] + v.dirs[i][1] * v.dirs[j][1] + v.dirs[i][2] * v.dirs[j][2];
    expect(Math.abs(dd(0, 1))).toBeLessThan(1e-3);
    expect(Math.abs(dd(0, 2))).toBeLessThan(1e-3);
    expect(Math.abs(dd(1, 2))).toBeLessThan(1e-3);
  });

  it('two points: the centre is on their line, between them, and the third direction is at right angles to both', () => {
    const v = fitView(level, rect)!;
    expect(v.centre.y).toBeCloseTo(C.y, 3);
    const [a, b] = level;
    expect(v.centre.x).toBeGreaterThan(Math.min(a.x, b.x));
    expect(v.centre.x).toBeLessThan(Math.max(a.x, b.x));
    // The two angles from the view direction add up to 90 degrees.
    const angle = (dir: Vec) => Math.acos(dir[2]);
    expect(angle(v.dirs[0]) + angle(v.dirs[1])).toBeCloseTo(Math.PI / 2, 6);
    expect(v.up).toBe(2);
  });

  it('gives null for points no square box could make, or a point count that is not two or three', () => {
    const twice = [{x: 300, y: 300}, {x: 300, y: 300}, {x: 1000, y: 500}];
    expect(fitView(twice, rect)).toBeNull();
    expect(boxGuides(twice, rect, 24)).toBeNull();
    expect(fitView([{x: 0, y: 0}], rect)).toBeNull();
    expect(fitView([{x: 5, y: 5}, {x: 5, y: 5}], rect)).toBeNull();
  });

  it('each family passes through its marked point, within 1 px, for three points and for two', () => {
    for (const pts of [three, level, axesOf(0.9, 0.5).map(a => landing(a))]) {
      const lines = boxGuides(pts, big, 24)!;
      const all = [...lines.horizons, ...lines.others];
      for (const v of pts) {
        expect(nearest(all, v)).toBeLessThan(1);
      }
    }
  });

  it('the blunt triangle of three crosses (page 2, panel 4) fits and its families meet at the crosses', () => {
    const blunt: Point[] = [{x: 1018, y: 1938}, {x: 422, y: 2379}, {x: 1612, y: 2375}];
    const panelRect: Rect = {left: 162, top: 1894, right: 1823, bottom: 2457};
    expect(fitView(blunt, panelRect)).not.toBeNull();
    const lines = boxGuides(blunt, big, 24)!;
    expect(lines).not.toBeNull();
    const all = [...lines.horizons, ...lines.others];
    for (const v of blunt) {
      expect(nearest(all, v)).toBeLessThan(1);
    }
    expect(boxGuides(blunt, panelRect, 24)!.others.length).toBeGreaterThan(20);
  });

  it('the curves are circle arcs: every point of a curve lies on the circle through its first, middle and last', () => {
    const lines = boxGuides(three, big, 12)!;
    const curved = [...lines.horizons, ...lines.others].filter(c => c.length >= 5);
    expect(curved.length).toBeGreaterThan(10);
    for (const c of curved) {
      const a = c[0], m = c[Math.floor(c.length / 2)], b = c[c.length - 1];
      const dd = 2 * (a.x * (m.y - b.y) + m.x * (b.y - a.y) + b.x * (a.y - m.y));
      if (Math.abs(dd) < 1e-6) {
        continue;
      }
      const cx = ((a.x ** 2 + a.y ** 2) * (m.y - b.y) + (m.x ** 2 + m.y ** 2) * (b.y - a.y) + (b.x ** 2 + b.y ** 2) * (a.y - m.y)) / dd;
      const cy = ((a.x ** 2 + a.y ** 2) * (b.x - m.x) + (m.x ** 2 + m.y ** 2) * (a.x - b.x) + (b.x ** 2 + b.y ** 2) * (m.x - a.x)) / dd;
      const r = Math.hypot(a.x - cx, a.y - cy);
      for (const q of c) {
        expect(Math.abs(Math.hypot(q.x - cx, q.y - cy) - r)).toBeLessThan(Math.max(0.5, r * 1e-3));
      }
    }
  });

  it('three points: three families and a horizon, at most about 60 curves, all inside the rectangle', () => {
    const lines = boxGuides(three, rect, 48)!;
    expect(lines.horizons.length).toBeGreaterThanOrEqual(1);
    expect(lines.others.length).toBeGreaterThan(30);
    expect(lines.horizons.length + lines.others.length).toBeLessThanOrEqual(120);
    for (const curve of [...lines.horizons, ...lines.others]) {
      expect(curve.length).toBeGreaterThanOrEqual(2);
      expect(curve.every(q => q.x >= 0 && q.x <= 1400 && q.y >= 0 && q.y <= 1800)).toBe(true);
    }
  });

  it('two points: the horizon is straight and runs through both points; the upright family has a straight middle member', () => {
    const lines = boxGuides(level, big, 24)!;
    expect(lines.horizons.length).toBeGreaterThanOrEqual(1);
    for (const h of lines.horizons) {
      expect(h).toHaveLength(2);
    }
    for (const v of level) {
      expect(nearest(lines.horizons, v)).toBeLessThan(1);
    }
    const inRect = boxGuides(level, rect, 24)!;
    const upright = inRect.others.filter(c => c.length === 2 && Math.abs(c[0].x - c[1].x) <= 1 && Math.abs(c[0].y - c[1].y) > 1000);
    expect(upright.length).toBeGreaterThanOrEqual(1);
  });

  it('curvedGuides: three points use the fit; two level points use it by default, and the four-point grid for Both ends, from crosses or a box', () => {
    expect(curvedGuides(three, rect, 24)).not.toBeNull();
    expect(curvedGuides([{x: 300, y: 300}, {x: 300, y: 300}, {x: 1000, y: 500}], rect, 24)).toBeNull();
    const fit = boxGuides(level, rect, 24)!;
    expect(curvedGuides(level, rect, 24)).toEqual(fit);
    expect(curvedGuides(level, rect, 24, {twoPoints: 'directions'})).toEqual(fit);
    expect(curvedGuides(level, rect, 24, {box: true, twoPoints: 'directions'})).toEqual(fit);
    expect(curvedGuides(level, rect, 24, {box: true, twoPoints: 'ends'})).toEqual(curvedGuides(level, rect, 24, {twoPoints: 'ends'}));
    const four = curvedGuides(level, rect, 24, {twoPoints: 'ends'})!;
    expect(four).toEqual(curvedGuides(level, rect, 24, {twoPoints: 'ends', box: false}));
    expect(four.others.length).not.toBe(fit.others.length);
    expect(four).toEqual({...fourPointGuides(level[0], level[1], rect, 24)});
  });

  it('a fit draws nothing for a zero count', () => {
    expect(boxGuides(three, rect, 0)).toEqual({horizons: [], others: []});
  });
});

// TASK-0055: one point from a leaning cross gives a tilted horizon; the upright lines and the fan follow it.
describe('guideLines with a tilted one-point horizon', () => {
  const deg = Math.PI / 180;
  const p = {x: 700, y: 900};
  /** The direction of a segment, in degrees from -90 to 90. */
  const dirDeg = (s: Segment) => {
    const d = (Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) * 180) / Math.PI;
    return d > 90 ? d - 180 : d <= -90 ? d + 180 : d;
  };
  /** The angle between two segments, 0 to 90 degrees. */
  const between = (s: Segment, t: Segment) => {
    const d = Math.abs(dirDeg(s) - dirDeg(t)) % 180;
    return Math.min(d, 180 - d);
  };
  const distToLine = (q: Point, s: Segment) =>
    Math.abs((s.b.x - s.a.x) * (q.y - s.a.y) - (s.b.y - s.a.y) * (q.x - s.a.x)) / Math.hypot(s.b.x - s.a.x, s.b.y - s.a.y);

  it('a tilt of 12 degrees: the horizon runs through the point at 12 degrees, uprights at right angles, no ray repeats it', () => {
    const lines = guideLines([p], page, 12, {tilt: 12 * deg});
    expect(lines.horizons).toHaveLength(1);
    const h = lines.horizons[0];
    expect(Math.abs(dirDeg(h) - 12)).toBeLessThan(0.5);
    expect(distToLine(p, h)).toBeLessThan(1);
    expect(inside(page, h)).toBe(true);
    // The rays from the point and the upright lines: an upright line does not pass through the point (most of them).
    const rays = lines.others.filter(s => distToLine(p, s) < 1.5 && (Math.hypot(s.a.x - p.x, s.a.y - p.y) < 1.5 || Math.hypot(s.b.x - p.x, s.b.y - p.y) < 1.5));
    const ups = lines.others.filter(s => !rays.includes(s));
    expect(ups.length).toBeGreaterThanOrEqual(11);
    for (const s of ups.filter(u => Math.hypot(u.b.x - u.a.x, u.b.y - u.a.y) > 200)) {
      expect(Math.abs(between(s, h) - 90)).toBeLessThan(0.5);
    }
    // No fan ray lies along the horizon: both rays at 12 and 192 degrees were dropped as repeats of it.
    expect(rays.some(s => between(s, h) < 0.5)).toBe(false);
    expect(rays).toHaveLength(10);
    noDuplicates([...lines.horizons, ...lines.others]);
    expect(lines.others.every(s => inside(page, s))).toBe(true);
  });
  it('a negative tilt leans the horizon the other way', () => {
    const {horizons} = guideLines([p], page, 12, {tilt: -7 * deg});
    expect(Math.abs(dirDeg(horizons[0]) + 7)).toBeLessThan(0.5);
  });
  it('with "Vertical lines" off, the tilt still sets the horizon and the fan, with no upright lines', () => {
    const lines = guideLines([p], page, 12, {tilt: 12 * deg, verticals: false});
    expect(Math.abs(dirDeg(lines.horizons[0]) - 12)).toBeLessThan(0.5);
    expect(lines.others).toHaveLength(10);
  });
  it('inside a panel, the tilted guides stay in the panel', () => {
    const lines = guideLines([{x: 500, y: 700}], panel, 9, {tilt: 20 * deg});
    expect(lines.horizons).toHaveLength(1);
    expect([...lines.horizons, ...lines.others].every(s => inside(panel, s))).toBe(true);
  });
  it('with one point and no tilt, or a tilt of 0, the output equals today\'s', () => {
    const today = guideLines([p], page, 12);
    expect(guideLines([p], page, 12, {})).toEqual(today);
    expect(guideLines([p], page, 12, {tilt: 0})).toEqual(today);
    expect(guideLines([p], page, 12, {verticals: true, tilt: undefined})).toEqual(today);
  });
  it('with two or more points, the tilt is ignored', () => {
    const two = [{x: -600, y: 700}, {x: 2200, y: 1300}];
    expect(guideLines(two, page, 12, {tilt: 12 * deg})).toEqual(guideLines(two, page, 12));
    const three = [{x: -2000, y: 900}, {x: 3400, y: 900}, {x: 700, y: -4000}];
    expect(guideLines(three, page, 10, {tilt: 12 * deg})).toEqual(guideLines(three, page, 10));
  });
  it('with one vertical point, the tilt is ignored', () => {
    const vertical = [{x: 700, y: -4000}];
    expect(guideLines(vertical, page, 10, {tilt: 12 * deg})).toEqual(guideLines(vertical, page, 10));
  });
  it('guideSet passes the tilt through', () => {
    const {horizons, others} = guideLines([p], page, 12, {tilt: 12 * deg});
    expect(guideSet([p], page, 12, {tilt: 12 * deg})).toEqual([...horizons, ...others]);
  });
});

// TASK-0054: "Floor grid: On" adds the floor grid and leaves out the fan rays on the grid's side of the horizon.
describe('guideLines with the floor grid', () => {
  const full = {left: 0, top: 0, right: 1920, bottom: 2560};
  const key = (s: Segment) => `${s.a.x},${s.a.y},${s.b.x},${s.b.y}`;
  const keys = (list: Segment[]) => new Set(list.map(key));
  // Which side of the line through p and q the segment's middle lies on: positive is below a left-to-right line on the page.
  const side = (p: Point, q: Point, s: Segment) => {
    const len = Math.hypot(q.x - p.x, q.y - p.y);
    const mx = (s.a.x + s.b.x) / 2;
    const my = (s.a.y + s.b.y) / 2;
    return ((q.x - p.x) * (my - p.y) - (q.y - p.y) * (mx - p.x)) / len;
  };
  const one = [{x: 960, y: 900}];
  const two = [{x: -800, y: 900}, {x: 2700, y: 1000}];
  const three = [...two, {x: 960, y: -6000}];
  type Families = NonNullable<ReturnType<typeof floorGridFamilies>>;
  // How far a direction on the grid's side leans along the horizon: 0 straight away from it, large along it.
  const lean = (g: Families, d: Point) => (d.x * g.horizon.u.x + d.y * g.horizon.u.y) / (d.x * g.horizon.n.x + d.y * g.horizon.n.y);
  const farEnd = (p: Point, s: Segment) => (Math.hypot(s.a.x - p.x, s.a.y - p.y) >= Math.hypot(s.b.x - p.x, s.b.y - p.y) ? s.a : s.b);
  // True when the ray from p falls where tile lines to p are drawn: between the family's two outermost lines.
  const amongTiles = (g: Families, family: Families['family1'], p: Point, s: Segment) => {
    const far = farEnd(p, s);
    const ray = lean(g, {x: far.x - p.x, y: far.y - p.y});
    const leans = family.map(l => lean(g, l.dir));
    return ray >= Math.min(...leans) && ray <= Math.max(...leans);
  };

  it('with floorGrid false, the output equals the output without the option, for one, two and three points', () => {
    for (const pts of [one, two, three]) {
      expect(guideLines(pts, full, 24, {floorGrid: false})).toEqual(guideLines(pts, full, 24));
      expect(guideSet(pts, full, 24, {floorGrid: false})).toEqual(guideSet(pts, full, 24));
    }
  });

  it('two level points: the grid is added, the fan rays among the tiles go, the rays above, the horizon and the upright lines stay', () => {
    const off = guideLines(two, full, 24);
    const on = guideLines(two, full, 24, {floorGrid: true});
    const got = keys(on.others);
    const grid = floorGrid(two, full, 24);
    expect(grid.length).toBeGreaterThan(20);
    grid.forEach(s => expect(got.has(key(s))).toBe(true));
    const [v1, v2] = two;
    const fans = two.flatMap(p => fanOverRect(full, p, 24));
    const below = fans.filter(s => side(v1, v2, s) > 1);
    const above = fans.filter(s => side(v1, v2, s) < -1);
    expect(below.length).toBeGreaterThan(5);
    expect(above.length).toBeGreaterThan(5);
    const g = floorGridFamilies(two, full, 24)!;
    let gone = 0;
    let keptBelow = 0;
    for (const [p, family] of [[v1, g.family1], [v2, g.family2]] as const) {
      for (const s of fanOverRect(full, p, 24).filter(r => side(v1, v2, r) > 1)) {
        if (amongTiles(g, family, p, s)) {
          expect(got.has(key(s))).toBe(false);
          gone++;
        } else if (got.has(key(s))) {
          keptBelow++;
        }
      }
    }
    expect(gone).toBeGreaterThan(5);
    above.forEach(s => expect(got.has(key(s))).toBe(true));
    expect(on.horizons).toEqual(off.horizons);
    const fanKeys = keys(fans);
    const uprights = off.others.filter(s => !fanKeys.has(key(s)));
    expect(uprights).toHaveLength(24);
    uprights.forEach(s => expect(got.has(key(s))).toBe(true));
    // Nothing else: the upright lines, the rays above, the rays in the strip under the horizon, and the grid.
    expect(on.others).toHaveLength(uprights.length + above.length + keptBelow + grid.length);
  });

  it('three points: the vertical point fixes the centre of view, and its own fan stays whole', () => {
    const on = guideLines(three, full, 24, {floorGrid: true});
    const got = keys(on.others);
    floorGrid(two, full, 24, {vertical: three[2]}).forEach(s => expect(got.has(key(s))).toBe(true));
    fanOverRect(full, three[2], 24).forEach(s => expect(got.has(key(s))).toBe(true));
    const g = floorGridFamilies(two, full, 24, {vertical: three[2]})!;
    const among = fanOverRect(full, two[0], 24).filter(s => side(two[0], two[1], s) > 1 && amongTiles(g, g.family1, two[0], s));
    expect(among.length).toBeGreaterThan(3);
    among.forEach(s => expect(got.has(key(s))).toBe(false));
  });

  it('fan rays between the horizon and the outermost tile line stay, so the strip the tiles leave is not empty (TASK-0058)', () => {
    const comic = {left: 140, top: 80, right: 1580, bottom: 900};
    const pts = [{x: -300, y: 250}, {x: 1900, y: 250}];
    const got = keys(guideLines(pts, comic, 24, {floorGrid: true}).others);
    const g = floorGridFamilies(pts, comic, 24)!;
    for (const [p, family] of [[pts[0], g.family1], [pts[1], g.family2]] as const) {
      const below = fanOverRect(comic, p, 24).filter(s => side(pts[0], pts[1], s) > 1);
      const kept = below.filter(s => got.has(key(s)));
      expect(kept.length).toBeGreaterThanOrEqual(1);
      expect(kept.length).toBeLessThan(below.length);
      // The outermost tile line toward the horizon: the one that leans most along it.
      const outer = family.reduce((best, l) => (Math.abs(lean(g, l.dir)) > Math.abs(lean(g, best.dir)) ? l : best));
      for (const s of kept) {
        const far = farEnd(p, s);
        // Nearer the horizon than the outermost tile line, and not on top of it.
        expect(Math.abs(lean(g, {x: far.x - p.x, y: far.y - p.y}))).toBeGreaterThan(Math.abs(lean(g, outer.dir)));
        const apart = Math.abs((far.x - outer.p.x) * outer.dir.y - (far.y - outer.p.y) * outer.dir.x);
        expect(apart).toBeGreaterThan(MIN_GRID_GAP_PX);
      }
      below.filter(s => amongTiles(g, family, p, s)).forEach(s => expect(got.has(key(s))).toBe(false));
    }
  });

  it('one level point and one vertical point: a one-point grid, and the vertical fan stays', () => {
    const pts = [{x: 960, y: 900}, {x: 960, y: -6000}];
    const on = guideLines(pts, full, 24, {floorGrid: true});
    const got = keys(on.others);
    floorGrid([pts[0]], full, 24).forEach(s => expect(got.has(key(s))).toBe(true));
    fanOverRect(full, pts[1], 24).forEach(s => expect(got.has(key(s))).toBe(true));
  });

  it('one tilted point: the grid follows the tilted horizon, and the rays on its floor side go', () => {
    const deg = Math.PI / 180;
    const tilt = 12 * deg;
    const on = guideLines(one, full, 24, {floorGrid: true, tilt});
    const got = keys(on.others);
    const families = floorGridFamilies(one, full, 24, {tilt});
    expect(families).not.toBeNull();
    // The measuring line, and every line across the view, runs along the tilted horizon.
    expect(families!.horizon.u.x).toBeCloseTo(Math.cos(tilt), 9);
    expect(families!.horizon.u.y).toBeCloseTo(Math.sin(tilt), 9);
    expect(families!.family2.length).toBeGreaterThan(3);
    for (const line of families!.family2) {
      const s = line.piece;
      expect(got.has(key(s))).toBe(true);
      expect(Math.abs(Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x) - tilt)).toBeLessThan(0.5 * deg);
    }
    floorGrid(one, full, 24, {tilt}).forEach(s => expect(got.has(key(s))).toBe(true));
    const q = {x: one[0].x + 100 * Math.cos(tilt), y: one[0].y + 100 * Math.sin(tilt)};
    const fan = fanOverRect(full, one[0], 24, tilt);
    // The fan ray straight down from the point (at right angles to the horizon) is also the grid's middle line.
    const gridKeys = keys(floorGrid(one, full, 24, {tilt}));
    const below = fan.filter(s => side(one[0], q, s) > 1);
    expect(below.length).toBeGreaterThan(5);
    below.filter(s => !gridKeys.has(key(s))).forEach(s => expect(got.has(key(s))).toBe(false));
    fan.filter(s => side(one[0], q, s) < -1).forEach(s => expect(got.has(key(s))).toBe(true));
    expect(on.horizons).toEqual(guideLines(one, full, 24, {tilt}).horizons);
  });

  it('the horizon below the panel: the grid goes on the ceiling side, and the ceiling-side rays are the ones left out', () => {
    const low = {left: 100, top: 100, right: 1000, bottom: 700};
    const pts = [{x: -2000, y: 1000}, {x: 3000, y: 1000}];
    const families = floorGridFamilies(pts, low, 24);
    expect(families!.ceiling).toBe(true);
    const on = guideLines(pts, low, 24, {floorGrid: true});
    const got = keys(on.others);
    const grid = floorGrid(pts, low, 24);
    expect(grid.length).toBeGreaterThan(10);
    grid.forEach(s => expect(got.has(key(s))).toBe(true));
    // The whole panel is above the horizon, so every ray of both points is on the ceiling side.
    pts.flatMap(p => fanOverRect(low, p, 24)).forEach(s => expect(got.has(key(s))).toBe(false));
    // The upright lines stay.
    expect(on.others).toHaveLength(grid.length + 24);
  });

  it('for points the row does not show for, the grid changes nothing', () => {
    const vertical = [{x: 960, y: -6000}];
    const threeLevel = [{x: -800, y: 900}, {x: 960, y: 900}, {x: 2700, y: 900}];
    for (const pts of [vertical, threeLevel]) {
      expect(guideLines(pts, full, 24, {floorGrid: true})).toEqual(guideLines(pts, full, 24));
    }
  });

  it('guideSet passes the grid choice through', () => {
    const {horizons, others} = guideLines(two, full, 24, {floorGrid: true});
    expect(guideSet(two, full, 24, {floorGrid: true})).toEqual([...horizons, ...others]);
  });
});
