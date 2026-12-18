import * as fs from 'fs';
import * as path from 'path';
import {boxCurveAngles, boxGuides, fitView, arcThrough, arcsPerFamily, clipCurve, curvedGuides, fanWithHorizon, fishEyeAcross, fishEyeGuides, fourPointAcross, fourPointGuides, guideLines, guideSet, paintCurves, paintGuides, BEND_MAX_TURN, BOX_CURVES_PER_DIRECTION, type CurvedLines, type FishEyeAcross} from '../src/guides';
import {HORIZON_WIDTH_THICK, isPluginGuide} from '../src/marks';
import {fanDirections, fanOverRect, fanTowardHorizon} from '../src/perspective';
import {ACROSS_MIN_GAP_PX, acrossStep, floorGrid} from '../src/grid';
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
    // 12 verticals + the horizon + 16 rays: 18 rays (12 * 1.5), less the 2 within 1.2 degrees of the horizon.
    expect(segs.length).toBe(29);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
    const xs = verticals.filter(s => s.a.y === 0 && s.b.y === 1872).map(s => s.a.x);
    expect(xs.slice(0, 3)).toEqual([59, 176, 293]);
  });

  it('a point on a vertical line: no line is drawn twice', () => {
    // Point at x = 59 is where the first vertical line sits. Its fan crowds toward the horizon and has no ray straight up
    // or down (TASK-0059), so nothing repeats the vertical line: 12 verticals + the horizon + 16 rays.
    const segs = guideSet([{x: 59, y: 900}], page, 12);
    expect(segs.length).toBe(29);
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
    // 4 verticals + one fan of 8 rays (4 * 1.5, rounded per quarter), the second point's fan dropped as repeats.
    expect(segs.length).toBe(12);
  });

  it('three points: fans from each and no separate vertical lines', () => {
    const segs = guideSet([{x: -2000, y: 900}, {x: 3400, y: 900}, {x: 700, y: -4000}], page, 10);
    // The vertical point's fan of 10, two level fans of 11 that crowd toward the horizon, and the horizon.
    expect(segs.length).toBe(33);
    expect(segs.filter(s => isVertical(s) && s.a.y === 0 && s.b.y === 1872 && s.a.x % 1 === 0 && [88, 263, 439, 614, 790, 965, 1141, 1316].includes(s.a.x)).length).toBe(0);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
  });

  it('three points on the page: no vertical lines, no horizon', () => {
    const segs = guideSet([{x: 300, y: 500}, {x: 1100, y: 600}, {x: 700, y: 1500}], page, 8);
    expect(segs.every(s => inside(page, s))).toBe(true);
    noDuplicates(segs);
    // Three level fans of at most 8 * 1.5 rays each, and one level line.
    expect(segs.length).toBeLessThanOrEqual(37);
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
      const rays = fanTowardHorizon(page, vp, 12);
      const lines = fanWithHorizon(page, vp, rays);
      expect(lines.horizons).toEqual([{a: {x: 0, y: 900}, b: {x: 1404, y: 900}}]);
      // The fan has no ray along the horizon (TASK-0059), so every ray stays and the horizon is added.
      expect(lines.others).toEqual(rays);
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
    it('gives every kind of line the chosen width, and the horizon its own (TASK-0079)', () => {
      const lines = guideLines([{x: 960, y: 1000}], {left: 0, top: 0, right: 1920, bottom: 2560}, 24, {verticals: true, floorGrid: true});
      const painted = paintGuides(lines, 157, 0, 1728, 1152);
      expect(painted.filter(p => p.part === 'horizon').every(p => p.penWidth === 1728)).toBe(true);
      expect(painted.filter(p => p.part !== 'horizon').every(p => p.penWidth === 1152)).toBe(true);
      expect(painted.some(p => p.part === 'vertical')).toBe(true);
      expect(painted.some(p => p.part === 'grid')).toBe(true);
    });
    it('gives every curved line the chosen width, and the horizon its own (TASK-0079)', () => {
      const painted = paintCurves({horizons: [[{x: 0, y: 0}, {x: 1, y: 1}]], others: [[{x: 2, y: 2}, {x: 3, y: 3}]]}, 201, 157, 1728, 1152);
      expect(painted.map(c => c.penWidth)).toEqual([1728, 1152]);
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
    it('draws 32 spokes at 24 lines (the straight fan\'s rule, TASK-0066) and two families of 13 arcs, 33 points each', () => {
      const spokes = lines.others.filter(c => c.length === 2 && dist(c[0], centre) < 1e-9);
      expect(spokes).toHaveLength(32);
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
    // TASK-0067: psi is a direction's angle from the horizon, 0 to 90 degrees, whichever side of the centre it is on.
    const psiOf = (a: number) => Math.atan2(Math.abs(Math.sin(a)), Math.abs(Math.cos(a)));
    for (const bend of ['upright', 'horizon'] as const) {
      it(`a bent spoke (${bend}) leaves the centre along its own direction and ends turned by BEND_MAX_TURN x sin(2 psi) ${bend === 'upright' ? 'away from' : 'toward'} the horizon`, () => {
        const bent = fishEyeGuides(centre, R, 16, 'bent', undefined, false, 0, bend);
        const spokes = bent.others.filter(c => dist(c[0], centre) < 1e-9);
        const dirs = fanDirections(null, centre, 16);
        expect(dirs).toHaveLength(20);
        expect(spokes).toHaveLength(dirs.length);
        const angle = (p: {x: number; y: number}) => Math.atan2(p.y - centre.y, p.x - centre.x);
        const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
        const sign = bend === 'upright' ? 1 : -1;
        spokes.forEach((s, i) => {
          const theta = dirs[i];
          // It leaves the centre in its own direction (no bunching): the first step turns by at most BEND_MAX_TURN / 256.
          expect(Math.abs(wrap(angle(s[1]) - theta))).toBeLessThan(BEND_MAX_TURN / 256 + 1e-9);
          // The far end is on the circle, and its angle from the horizon has grown (upright) or shrunk (horizon) by the turn.
          const end = s[s.length - 1];
          expect(dist(end, centre)).toBeCloseTo(R, 6);
          const psi = psiOf(theta);
          expect(psiOf(angle(end)) - psi).toBeCloseTo(sign * BEND_MAX_TURN * Math.sin(2 * psi), 9);
        });
      });
    }
    it('a bent spoke turns the most near 45 degrees, about 14 degrees at the circle, and little near either axis', () => {
      expect((BEND_MAX_TURN * 180) / Math.PI).toBeGreaterThan(14);
      expect((BEND_MAX_TURN * 180) / Math.PI).toBeLessThan(14.5);
      let near45 = 0;
      for (const bend of ['upright', 'horizon'] as const) {
        const spokes = fishEyeGuides(centre, R, 24, 'bent', undefined, false, 0, bend).others.filter(c => dist(c[0], centre) < 1e-9);
        for (const s of spokes) {
          const psi = psiOf(Math.atan2(s[1].y - centre.y, s[1].x - centre.x));
          const end = s[s.length - 1];
          const turned = Math.abs(psiOf(Math.atan2(end.y - centre.y, end.x - centre.x)) - psi);
          expect(turned).toBeLessThanOrEqual(BEND_MAX_TURN + 1e-9);
          // Near 45 degrees the turn is close to the largest; near either axis it is small.
          if (Math.abs(psi - Math.PI / 4) < (6 * Math.PI) / 180) {
            near45++;
            expect(turned).toBeGreaterThan(0.97 * BEND_MAX_TURN);
          }
          if (psi < (5 * Math.PI) / 180 || psi > (85 * Math.PI) / 180) {
            expect(turned).toBeLessThan(0.18 * BEND_MAX_TURN);
          }
        }
      }
      // At least one spoke per quarter, for each choice, lies within 6 degrees of 45.
      expect(near45).toBeGreaterThanOrEqual(8);
    });
    it('every bent spoke in a quarter turns the same way: toward the upright line, or toward the horizon', () => {
      for (const bend of ['upright', 'horizon'] as const) {
        const spokes = fishEyeGuides(centre, R, 24, 'bent', undefined, false, 0, bend).others.filter(c => dist(c[0], centre) < 1e-9);
        expect(spokes).toHaveLength(32);
        for (const s of spokes) {
          // Every point after the start is at least as far from the horizon (upright) or as close to it (horizon).
          const psis = s.slice(1).map(p => psiOf(Math.atan2(p.y - centre.y, p.x - centre.x)));
          for (let i = 1; i < psis.length; i++) {
            expect(bend === 'upright' ? psis[i] - psis[i - 1] : psis[i - 1] - psis[i]).toBeGreaterThanOrEqual(-1e-12);
          }
          expect(bend === 'upright' ? psis[psis.length - 1] > psis[0] : psis[psis.length - 1] < psis[0]).toBe(true);
          // No spoke crosses the horizon or the upright line on its way out: it stays in its quarter.
          const first = s[1];
          const last = s[s.length - 1];
          expect(Math.sign(last.x - centre.x)).toBe(Math.sign(first.x - centre.x));
          expect(Math.sign(last.y - centre.y)).toBe(Math.sign(first.y - centre.y));
        }
      }
    });
    it('"To horizon" is "To upright" with the opposite turn; the straight spokes and every other curve ignore the choice', () => {
      const up = fishEyeGuides(centre, R, 24, 'bent', undefined, false, 0, 'upright');
      const down = fishEyeGuides(centre, R, 24, 'bent', undefined, false, 0, 'horizon');
      expect(fishEyeGuides(centre, R, 24, 'bent')).toEqual(up);
      expect(down.horizons).toEqual(up.horizons);
      expect(down.others).toHaveLength(up.others.length);
      const isSpoke = (k: {x: number; y: number}[]) => dist(k[0], centre) < 1e-9;
      expect(down.others.filter(k => !isSpoke(k))).toEqual(up.others.filter(k => !isSpoke(k)));
      const a = up.others.filter(isSpoke);
      const b = down.others.filter(isSpoke);
      expect(b).toHaveLength(a.length);
      const angle = (p: {x: number; y: number}) => Math.atan2(p.y - centre.y, p.x - centre.x);
      const wrap = (x: number) => Math.atan2(Math.sin(x), Math.cos(x));
      const dirs = fanDirections(null, centre, 24);
      expect(dirs).toHaveLength(a.length);
      a.forEach((k, i) => {
        const theta = dirs[i];
        k.forEach((p, j) => {
          if (j === 0) {
            return;
          }
          expect(dist(b[i][j], centre)).toBeCloseTo(dist(p, centre), 9);
          expect(wrap(angle(b[i][j]) - theta)).toBeCloseTo(-wrap(angle(p) - theta), 9);
        });
      });
      for (const withGrid of [false, true]) {
        const rect = {left: 500, top: 600, right: 900, bottom: 1000};
        expect(fishEyeGuides(centre, R, 24, 'straight', rect, withGrid, 0.2, 'horizon')).toEqual(fishEyeGuides(centre, R, 24, 'straight', rect, withGrid, 0.2));
      }
    });
    it('has no spoke along an axis or within 1.2 degrees of the horizon in the bent style either', () => {
      const bent = fishEyeGuides(centre, R, 24, 'bent');
      const spokes = bent.others.filter(c => dist(c[0], centre) < 1e-9);
      expect(spokes).toHaveLength(32);
      for (const s of spokes) {
        const a = Math.atan2(s[1].y - centre.y, s[1].x - centre.x);
        expect(Math.abs(Math.sin(a))).toBeGreaterThan(Math.sin((1.2 * Math.PI) / 180) - 1e-3);
        expect(Math.abs(Math.cos(a))).toBeGreaterThan(1e-3);
      }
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

  // TASK-0068: the curves from each level point sit closer together near the horizon, by the straight fan's rule; the
  // upright point's curves stay evenly spread.
  describe('curves closer together near the horizon (TASK-0068)', () => {
    const deg = (rad: number) => (rad * 180) / Math.PI;
    /** The circle through three points, or null when they are on one line. */
    function circleOf(a: Point, m: Point, b: Point): {cx: number; cy: number; r: number} | null {
      const dd = 2 * (a.x * (m.y - b.y) + m.x * (b.y - a.y) + b.x * (a.y - m.y));
      if (Math.abs(dd) < 1e-6) {
        return null;
      }
      const cx = ((a.x ** 2 + a.y ** 2) * (m.y - b.y) + (m.x ** 2 + m.y ** 2) * (b.y - a.y) + (b.x ** 2 + b.y ** 2) * (a.y - m.y)) / dd;
      const cy = ((a.x ** 2 + a.y ** 2) * (b.x - m.x) + (m.x ** 2 + m.y ** 2) * (a.x - b.x) + (b.x ** 2 + b.y ** 2) * (m.x - a.x)) / dd;
      return {cx, cy, r: Math.hypot(a.x - cx, a.y - cy)};
    }
    /**
     * The direction, in radians, in which `curve` (a straight line or a circle arc) passes through `v`: the tangent at v
     * of the circle through its points a third and two thirds along and its first point (not its last, which is its
     * first again for a whole circle). Null when the curve passes more than 1 px from v.
     */
    function directionAt(curve: Point[], v: Point): number | null {
      if (nearest([curve], v) >= 1) {
        return null;
      }
      const a = curve[0];
      const b = curve[curve.length - 1];
      const n = curve.length;
      const c = n >= 4 ? circleOf(a, curve[Math.floor(n / 3)], curve[Math.floor((2 * n) / 3)]) : n === 3 ? circleOf(a, curve[1], b) : null;
      return c ? Math.atan2(v.y - c.cy, v.x - c.cx) + Math.PI / 2 : Math.atan2(b.y - a.y, b.x - a.x);
    }
    /** The angles, in degrees from 0 to 180 and in increasing order, at which the curves through `v` leave it, measured from `from`. */
    function anglesAt(curves: Point[][], v: Point, from: number): number[] {
      const out: number[] = [];
      for (const curve of curves) {
        const dir = directionAt(curve, v);
        if (dir !== null) {
          out.push((((deg(dir - from) % 180) + 180) % 180));
        }
      }
      return out.sort((p, q) => p - q);
    }
    const yawed = axesOf(0.9, 0.5).map(a => landing(a));

    it('the angles for 20 and for 4 curves per direction: the straight fan\'s, mirrored about the upright', () => {
      const twenty = [1.386, 4.263, 8.937, 15.535, 24.157, 34.886, 47.794, 62.945, 80.396];
      expect(boxCurveAngles(20, true).map(deg)).toHaveLength(18);
      boxCurveAngles(20, true).map(deg).forEach((a, k) => expect(a).toBeCloseTo([...twenty, ...twenty.map(t => 180 - t).reverse()][k], 2));
      const four = [4.263, 47.794, 132.206, 175.737];
      boxCurveAngles(4, true).map(deg).forEach((a, k) => expect(a).toBeCloseTo(four[k], 2));
      expect(boxCurveAngles(4, true)).toHaveLength(4);
      // One curve per direction still gets one curve in each quarter.
      expect(boxCurveAngles(1, true).map(deg).map(a => Math.round(a * 10) / 10)).toEqual([19.6, 160.4]);
    });

    it('the gaps grow away from the horizon, none is within 1.2 degrees of it, none is upright, and the sides mirror', () => {
      for (const per of [4, 5, 12, 20]) {
        const angles = boxCurveAngles(per, true).map(deg);
        const half = angles.length / 2;
        expect(Number.isInteger(half)).toBe(true);
        const first = angles.slice(0, half);
        first.forEach(a => {
          expect(a).toBeGreaterThanOrEqual(1.2);
          expect(a).toBeLessThan(90);
        });
        for (let k = 2; k < first.length; k++) {
          expect(first[k] - first[k - 1]).toBeGreaterThan(first[k - 1] - first[k - 2]);
        }
        angles.slice(half).forEach((a, k) => expect(a).toBeCloseTo(180 - first[half - 1 - k], 9));
        // About `per` curves: one less, or one more for an odd count, at most.
        expect(Math.abs(angles.length - per)).toBeLessThanOrEqual(2);
      }
    });

    it('the upright direction keeps its even angles', () => {
      expect(boxCurveAngles(20, false).map(deg).map(a => Math.round(a * 1e9) / 1e9)).toEqual(Array.from({length: 20}, (_, j) => 9 * j));
      expect(boxCurveAngles(4, false).map(deg).map(a => Math.round(a * 1e9) / 1e9)).toEqual([0, 45, 90, 135]);
    });

    it('the drawn curves leave each level point at those angles from the horizon, for two points and for a box', () => {
      for (const pts of [level, three, yawed]) {
        const view = fitView(pts, big)!;
        const lines = boxGuides(pts, big, 24)!;
        const want = boxCurveAngles(BOX_CURVES_PER_DIRECTION, true).map(deg);
        [0, 1, 2]
          .filter(i => i !== view.up)
          .forEach(i => {
            const v = pts[i];
            const horizon = lines.horizons.map(h => directionAt(h, v)).find(d => d !== null)!;
            expect(horizon).toBeDefined();
            const got = anglesAt(lines.others, v, horizon);
            expect(got).toHaveLength(want.length);
            got.forEach((a, k) => expect(Math.abs(a - want[k])).toBeLessThan(0.05));
          });
      }
    });

    it('the drawn curves leave the upright point at even angles, from the straight one through the centre of view', () => {
      for (const pts of [level, three, yawed]) {
        const view = fitView(pts, big)!;
        const lines = boxGuides(pts, big, 24)!;
        const v = landing(view.dirs[view.up] as Vec, view.centre, view.scale);
        const got = anglesAt(lines.others, v, Math.atan2(view.centre.y - v.y, view.centre.x - v.x));
        expect(got).toHaveLength(BOX_CURVES_PER_DIRECTION);
        got.forEach((a, k) => expect(Math.min(Math.abs(a - 9 * k), 180 - Math.abs(a - 9 * k))).toBeLessThan(0.05));
      }
    });

    it('the horizon and the upright curves are exactly where they were before TASK-0068', () => {
      /** boxGuides before TASK-0068 with the level families left out, saved from that code. */
      const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'box-upright-before-closer-near-horizon.json'), 'utf8'));
      const keyOf = (k: Point[]) => k.map(p => p.x + ',' + p.y).join(' ');
      for (const [name, pts] of [['two', level], ['three', three]] as const) {
        const now = boxGuides(pts, rect, 24)!;
        expect(now.horizons).toEqual(before[name].horizons);
        const keys = new Set(now.others.map(keyOf));
        expect(before[name].others.length).toBeGreaterThan(5);
        for (const curve of before[name].others) {
          expect(keys.has(keyOf(curve))).toBe(true);
        }
      }
    });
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
    // No fan ray lies along the horizon: the fan crowds toward it but stays 1.2 degrees clear (TASK-0059).
    expect(rays.some(s => between(s, h) < 0.5)).toBe(false);
    expect(rays).toHaveLength(16);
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
    expect(lines.others).toHaveLength(16);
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

// TASK-0059: "Floor grid: On" only adds lines across the floor; every line from a vanishing point stays as it is.
describe('guideLines with the floor grid', () => {
  const full = {left: 0, top: 0, right: 1920, bottom: 2560};
  const comic = {left: 0, top: 0, right: 1440, bottom: 820};
  const one = [{x: 960, y: 900}];
  const two = [{x: -800, y: 900}, {x: 2700, y: 1000}];
  const three = [...two, {x: 960, y: -6000}];
  const deg = Math.PI / 180;
  const direction = (s: Segment) => Math.atan2(s.b.y - s.a.y, s.b.x - s.a.x);
  /** The angle between a segment and a direction, 0 to 90 degrees. */
  const offBy = (s: Segment, angle: number) => {
    const d = Math.abs(((direction(s) - angle) / deg) % 180);
    return Math.min(d, 180 - d);
  };

  it('with floorGrid false, the output equals the output without the option, for one, two and three points', () => {
    for (const pts of [one, two, three]) {
      expect(guideLines(pts, full, 24, {floorGrid: false})).toEqual(guideLines(pts, full, 24));
      expect(guideSet(pts, full, 24, {floorGrid: false})).toEqual(guideSet(pts, full, 24));
    }
  });

  const cases: Array<{name: string; pts: Point[]; rect: Rect; tilt?: number; level: Point[]; opts?: {tilt?: number}}> = [
    {name: 'one point', pts: one, rect: full, level: one},
    {name: 'one point in a wide panel', pts: [{x: 900, y: 300}], rect: comic, level: [{x: 900, y: 300}]},
    {name: 'two points', pts: two, rect: full, level: two},
    {name: 'two points outside a wide panel', pts: [{x: -300, y: 250}, {x: 1900, y: 250}], rect: comic, level: [{x: -300, y: 250}, {x: 1900, y: 250}]},
    {name: 'two points and a vertical point', pts: three, rect: full, level: two},
    {name: 'one point and a vertical point', pts: [{x: 960, y: 900}, {x: 960, y: -6000}], rect: full, level: one},
    {name: 'one tilted point', pts: one, rect: full, tilt: 12 * deg, level: one, opts: {tilt: 12 * deg}},
    {name: 'horizon below the panel', pts: [{x: -2000, y: 1000}, {x: 3000, y: 1000}], rect: {left: 100, top: 100, right: 1000, bottom: 700}, level: [{x: -2000, y: 1000}, {x: 3000, y: 1000}]},
  ];

  it.each(cases)('"Floor grid: On" keeps every line of "Off" and only adds the lines across ($name)', ({pts, rect, tilt, level, opts}) => {
    const off = guideLines(pts, rect, 24, tilt !== undefined ? {tilt} : {});
    const on = guideLines(pts, rect, 24, {floorGrid: true, ...(tilt !== undefined ? {tilt} : {})});
    const across = floorGrid(level, rect, 24, opts);
    expect(across.length).toBeGreaterThanOrEqual(3);
    expect(on.horizons).toEqual(off.horizons);
    // The fans, the upright lines and their order are the same; the lines across come after them.
    expect(on.others).toEqual([...off.others, ...across]);
  });

  it.each(cases)('the added lines run parallel to the horizon ($name)', ({pts, rect, tilt}) => {
    const off = guideLines(pts, rect, 24, tilt !== undefined ? {tilt} : {});
    const on = guideLines(pts, rect, 24, {floorGrid: true, ...(tilt !== undefined ? {tilt} : {})});
    const horizon = on.horizons[0] ?? null;
    const angle = horizon ? direction(horizon) : 0;
    for (const s of on.others.slice(off.others.length)) {
      // Rounding to whole pixels turns a short line by a little; the shortest here are hundreds of pixels long.
      expect(offBy(s, angle)).toBeLessThan(0.5);
    }
  });

  it('one point in a 1440 x 820 panel at 24 lines: 9 lines across, two points outside it on a higher horizon: 10', () => {
    expect(floorGrid([{x: 900, y: 300}], comic, 24)).toHaveLength(9);
    expect(floorGrid([{x: -300, y: 250}, {x: 1900, y: 250}], comic, 24)).toHaveLength(10);
  });

  it('the fans of level points crowd toward the horizon; a vertical point keeps its even fan', () => {
    const has = (list: Segment[], s: Segment) => list.some(t => t.a.x === s.a.x && t.a.y === s.a.y && t.b.x === s.b.x && t.b.y === s.b.y);
    const all = (pts: Point[], opts = {}) => guideSet(pts, full, 24, opts);
    // One level point: crowding toward a level horizon, or toward the tilted one.
    fanTowardHorizon(full, one[0], 24).forEach(s => expect(has(all(one), s)).toBe(true));
    const tilted = all(one, {tilt: 12 * deg});
    fanTowardHorizon(full, one[0], 24, 12 * deg).forEach(s => expect(has(tilted, s)).toBe(true));
    // Two level points, with or without a vertical point: toward the line through both.
    const angle = Math.atan2(two[1].y - two[0].y, two[1].x - two[0].x);
    for (const pts of [two, three]) {
      const set = all(pts);
      for (const p of two) {
        const fan = fanTowardHorizon(full, p, 24, angle);
        expect(fan.length).toBeGreaterThan(10);
        fan.forEach(s => expect(has(set, s)).toBe(true));
      }
    }
    fanOverRect(full, three[2], 24).forEach(s => expect(has(all(three), s)).toBe(true));
    // Three or more level points: toward a level line.
    const threeLevel = [{x: -800, y: 900}, {x: 960, y: 1000}, {x: 2700, y: 900}];
    const set3 = all(threeLevel);
    threeLevel.forEach(p => fanTowardHorizon(full, p, 24).forEach(s => expect(has(set3, s)).toBe(true)));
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

// TASK-0061, TASK-0062: "Floor grid" for fish-eye guides. Below the horizon the evenly spread arcs across give way to arcs
// spaced by equal steps on the floor: arc j crosses the upright line through the centre at d_j = radius * tan(alpha_j / 2),
// with cot(alpha_j) = cot(alpha_0) + j * sigma. Arc 0 goes through the panel's far bottom corner Q and is not drawn; arc 1
// goes through the point straight above Q at Q.y / (1 + r).
describe('fish-eye guides with the floor grid', () => {
  /** What fishEyeGuides and curvedGuides returned before TASK-0061, saved from that code. */
  const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'fish-eye-before-floor-grid.json'), 'utf8'));
  const fishPanel: Rect = {left: 140, top: 80, right: 1580, bottom: 900};
  const fishPage: Rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const point = {x: 1040, y: 380};
  const rad = (deg: number) => (deg * Math.PI) / 180;
  const farthest = (c: Point, r: Rect) => Math.max(...[r.left, r.right].flatMap(x => [r.top, r.bottom].map(y => Math.hypot(x - c.x, y - c.y))));
  /**
   * Coordinates are compared rounded to 1e-6 px, not as exact text: the last digits of Math.sin, Math.cos and Math.pow differ
   * between CPU types (CI's x64 Linux against an Apple-silicon Mac), so the saved fixtures only match to about 1e-13 px (TASK-0072).
   * An arc that really moves changes a coordinate by far more than 1e-6 px. The `+ 0` turns -0 into 0.
   */
  const snap = (v: number) => Math.round(v * 1e6) / 1e6 + 0;
  const snapCurve = (k: Point[]): Point[] => k.map(p => ({x: snap(p.x), y: snap(p.y)}));
  const keyOf = (k: Point[]) => k.map(p => snap(p.x) + ',' + snap(p.y)).join(' ');
  /**
   * The saved fixture holds the old evenly spread spokes; TASK-0066 changed only the spokes, so the comparisons below use
   * its arcs: every curve that does not start at the centre `c` (all spokes start there; no arc does).
   */
  const startsAt = (k: Point[], c: Point) => k[0].x === c.x && k[0].y === c.y;
  const arcsOnly = (lines: CurvedLines, c: Point): CurvedLines => ({horizons: lines.horizons.map(snapCurve), others: lines.others.filter(k => !startsAt(k, c)).map(snapCurve)});
  /** The fixture's arcs with today's spokes (those of `now`) in place of the old ones. */
  const withSpokesOf = (old: CurvedLines, now: CurvedLines, c: Point): CurvedLines => ({
    horizons: old.horizons,
    others: [...arcsOnly(old, c).others, ...now.others.filter(k => startsAt(k, c))],
  });

  /**
   * The note's rule written out again here, apart from the code, with plain trigonometry: the arc through (px, py) has its
   * centre at (0, -k) and crosses the upright line at sqrt(R^2 + k^2) - k; alpha = 2 * atan(d / R); arc j has
   * cot(alpha_j) = cot(alpha_0) + j * sigma; the walk stops at the first arc after arc 1 closer than 8 px to the one before.
   * (qx, qy) is Q relative to the centre, qy measured away from the horizon.
   */
  function expectedAcross(radius: number, qx: number, qy: number, count: number) {
    const r = Math.min(12 / count, 1);
    const through = (px: number, py: number) => {
      const k = (radius * radius - px * px - py * py) / (2 * py);
      return Math.sqrt(radius * radius + k * k) - k;
    };
    const cot = (d: number) => 1 / Math.tan(2 * Math.atan(d / radius));
    const onCircle = Math.abs(Math.hypot(qx, qy) - radius) < 1e-6;
    const d0 = onCircle ? radius : through(qx, qy);
    const cot0 = onCircle ? 0 : cot(d0);
    const ds = [through(qx, qy / (1 + r))];
    const sigma = cot(ds[0]) - cot0;
    for (let j = 2; j < 1000; j++) {
      const d = radius * Math.tan(Math.atan2(1, cot0 + j * sigma) / 2);
      if (ds[ds.length - 1] - d < 8) {
        break;
      }
      ds.push(d);
    }
    return {d0, cot0, sigma, ds};
  }
  /** cot of the angle a crossing d stands for. */
  const cotAt = (d: number, radius: number) => 1 / Math.tan(2 * Math.atan(d / radius));
  /** Checks d_j against the expected walk, the equal steps in cot(alpha), the shrinking gaps and the 8 px stop. */
  function expectWalk(across: FishEyeAcross, radius: number, want: {d0: number; cot0: number; sigma: number; ds: number[]}) {
    expect(across.d0).toBeCloseTo(want.d0, 9);
    expect(across.sigma).toBeCloseTo(want.sigma, 9);
    expect(across.ds).toHaveLength(want.ds.length);
    across.ds.forEach((d, i) => expect(d).toBeCloseTo(want.ds[i], 8));
    // Arc j = i + 1: equal steps on the floor.
    across.ds.forEach((d, i) => expect(cotAt(d, radius) - want.cot0).toBeCloseTo((i + 1) * want.sigma, 9));
    const gaps = across.ds.slice(1).map((d, i) => across.ds[i] - d);
    for (let i = 1; i < gaps.length; i++) {
      expect(gaps[i]).toBeLessThan(gaps[i - 1]);
    }
    if (gaps.length > 0) {
      expect(Math.min(...gaps)).toBeGreaterThanOrEqual(ACROSS_MIN_GAP_PX);
    }
    // The next arc would be closer than 8 px to the last one drawn.
    const n = across.ds.length;
    const next = radius * Math.tan(Math.atan2(1, want.cot0 + (n + 1) * want.sigma) / 2);
    expect(across.ds[n - 1] - next).toBeLessThan(ACROSS_MIN_GAP_PX);
  }
  /** True when `p` lies on the arc through the circle's far left and right points that crosses the upright line at d. */
  function onAcrossArc(c: Point, radius: number, d: number, p: Point, tol: number): boolean {
    const k = (radius * radius - d * d) / (2 * d);
    return Math.abs(Math.hypot(p.x - c.x, p.y - c.y + k) - Math.sqrt(radius * radius + k * k)) < tol;
  }

  /** The arcs across through the circle's far left and right points, crossing the upright line at y + m for each m. */
  const acrossArcs = (c: Point, radius: number, ms: number[]) => ms.map(m => arcThrough({x: c.x - radius, y: c.y}, {x: c.x, y: c.y + m}, {x: c.x + radius, y: c.y}));
  /** The evenly spread arcs across fishEyeGuides draws without the grid: below the horizon (side 1) or above it (side -1). */
  function evenArcs(c: Point, radius: number, count: number, side: 1 | -1): Point[][] {
    const h = (arcsPerFamily(count) - 1) / 2;
    const ms: number[] = [];
    for (let j = 1; j <= h; j++) {
      ms.push((side * radius * j) / (h + 1));
    }
    return acrossArcs(c, radius, ms);
  }
  /** Checks that `on` is `off` with the `removed` curves taken out and the `added` ones put in, and nothing else changed. */
  function expectSwapped(off: CurvedLines, on: CurvedLines, removed: Point[][], added: Point[][]) {
    expect(on.horizons).toEqual(off.horizons);
    const keys = off.others.map(keyOf);
    for (const k of removed.map(keyOf)) {
      const i = keys.indexOf(k);
      expect(i).toBeGreaterThanOrEqual(0);
      keys.splice(i, 1);
    }
    expect(on.others.map(keyOf).sort()).toEqual([...keys, ...added.map(keyOf)].sort());
    // A removed arc is gone unless an added one happens to fall in the same place (at 12 lines, arc 1 of the grid without a
    // panel crosses halfway down, as one of the evenly spread arcs did).
    const onKeys = new Set(on.others.map(keyOf));
    const addedKeys = new Set(added.map(keyOf));
    for (const k of removed.map(keyOf)) {
      expect(onKeys.has(k)).toBe(addedKeys.has(k));
    }
  }

  it('with the flag off (and tilt 0), the arcs are exactly those drawn before TASK-0061', () => {
    const c = {x: 700, y: 800};
    const small = {x: 600, y: 800};
    // The fixture's old spokes are left out of the comparison: TASK-0066 replaced them.
    expect(arcsOnly(before.panelStraight, point).others.length).toBe(before.panelStraight.others.length - 20);
    expect(arcsOnly(curvedGuides([point], fishPanel, 24)!, point)).toEqual(arcsOnly(before.panelStraight, point));
    expect(arcsOnly(curvedGuides([point], fishPanel, 24, {spokes: 'straight', floorGrid: false})!, point)).toEqual(arcsOnly(before.panelStraight, point));
    expect(arcsOnly(curvedGuides([point], fishPanel, 24, {spokes: 'straight', floorGrid: false, tilt: 0})!, point)).toEqual(arcsOnly(before.panelStraight, point));
    expect(arcsOnly(curvedGuides([point], fishPanel, 24, {spokes: 'bent', floorGrid: false})!, point)).toEqual(arcsOnly(before.panelBent, point));
    expect(arcsOnly(curvedGuides([{x: 700, y: 900}], fishPage, 24, {circle: {centre: small, radius: 300}, floorGrid: false})!, small)).toEqual(arcsOnly(before.smallCircle, small));
    expect(arcsOnly(fishEyeGuides(c, 400, 12, 'straight'), c)).toEqual(arcsOnly(before.unclipped, c));
    expect(arcsOnly(fishEyeGuides(c, 400, 12, 'straight', undefined, false, 0), c)).toEqual(arcsOnly(before.unclipped, c));
  });

  it('without a panel: Q is the circle\'s lowest point, arc 1 crosses halfway at 12 lines, and only the arcs below are replaced', () => {
    const c = {x: 700, y: 800};
    const across = fishEyeAcross(c, 400, 12)!;
    expect(across.corner).toEqual({x: 700, y: 1200});
    expect(across.alpha0).toBeCloseTo(rad(90), 12);
    expect(across.ceiling).toBe(false);
    expect(across.step).toBe(1);
    expect(across.ds[0]).toBeCloseTo(200, 9);
    expectWalk(across, 400, expectedAcross(400, 0, 400, 12));
    const on = fishEyeGuides(c, 400, 12, 'straight', undefined, true);
    // Each new arc runs from the far left point to the far right point through (x, y + d_j); arc 0 (the circle) is not drawn.
    const added = on.others.filter(k => k.length === 33 && k[0].x === 300 && k[0].y === 800 && k[32].x === 1100 && k[16].y > 800);
    expect(added).toHaveLength(across.ds.length);
    added.forEach((k, j) => expect(k[16].y - 800).toBeCloseTo(across.ds[j], 9));
    expectSwapped(withSpokesOf(before.unclipped, fishEyeGuides(c, 400, 12, 'straight'), c), on, evenArcs(c, 400, 12, 1), acrossArcs(c, 400, across.ds));
  });

  for (const spokes of ['straight', 'bent'] as const) {
    it(`the note's worked example with ${spokes} spokes: arc 0 through the far bottom corner, arc 1 through the point above it, 17 arcs`, () => {
      const radius = farthest(point, fishPanel);
      expect(radius).toBeCloseTo(1039.42, 2);
      const across = fishEyeAcross(point, radius, 24, fishPanel)!;
      expect(across.ceiling).toBe(false);
      expect(across.step).toBe(acrossStep(24));
      // Q is the bottom left corner, on the circle: 90 degrees below the horizon, cot 0.
      expect(across.corner.x).toBeCloseTo(140, 9);
      expect(across.corner.y).toBeCloseTo(900, 9);
      expect(across.alpha0).toBeCloseTo(rad(90), 9);
      expect(across.d0).toBeCloseTo(radius, 9);
      // Arc 1 goes through (-900, 520 / 1.5) from the centre: d_1 about 845, sigma about 0.208.
      const want = expectedAcross(radius, -900, 520, 24);
      expect(across.ds[0]).toBeCloseTo(845.1, 1);
      expect(across.sigma).toBeCloseTo(0.2084, 4);
      expect(onAcrossArc(point, radius, across.ds[0], {x: 140, y: 380 + 520 / 1.5}, 1e-6)).toBe(true);
      expectWalk(across, radius, want);
      expect(across.ds).toHaveLength(17);

      const off = curvedGuides([point], fishPanel, 24, {spokes})!;
      const on = curvedGuides([point], fishPanel, 24, {spokes, floorGrid: true})!;
      const clip = (ks: Point[][]) => ks.flatMap(k => clipCurve(k, fishPanel));
      expectSwapped(off, on, clip(evenArcs(point, radius, 24, 1)), clip(acrossArcs(point, radius, across.ds)));
    });
  }

  it('in the worked example an arc piece crosses the panel\'s left edge within the lower third of the floor height', () => {
    const radius = farthest(point, fishPanel);
    const across = fishEyeAcross(point, radius, 24, fishPanel)!;
    const lowerThird = fishPanel.bottom - (fishPanel.bottom - point.y) / 3; // 726.67
    const on = curvedGuides([point], fishPanel, 24, {floorGrid: true})!;
    const added = acrossArcs(point, radius, across.ds).flatMap(k => clipCurve(k, fishPanel));
    const leftEnds = added.flatMap(k => [k[0], k[k.length - 1]]).filter(p => p.x === fishPanel.left);
    // Arc 1 ends on the left edge at 520 / 3 px above the bottom corner, give or take rounding; the corner is filled.
    expect(leftEnds.some(p => p.y >= lowerThird - 1 && p.y < fishPanel.bottom)).toBe(true);
    expect(leftEnds.some(p => Math.abs(p.y - lowerThird) <= 1)).toBe(true);
    // The pieces are drawn.
    const keys = new Set(on.others.map(keyOf));
    added.forEach(k => expect(keys.has(keyOf(k))).toBe(true));
  });

  it('a drawn circle smaller than the panel: both bottom corners lie outside, and Q is the farther one pulled onto the circle', () => {
    const c = {x: 600, y: 800};
    // The page's bottom corners are (-600, 1000) and (800, 1000) from the centre; the right one is farther.
    const far = Math.hypot(800, 1000);
    const q = {x: (800 * 300) / far, y: (1000 * 300) / far};
    const across = fishEyeAcross(c, 300, 24, fishPage)!;
    expect(across.corner.x).toBeCloseTo(600 + q.x, 9);
    expect(across.corner.y).toBeCloseTo(800 + q.y, 9);
    expect(across.alpha0).toBeCloseTo(rad(90), 9);
    expect(across.d0).toBeCloseTo(300, 9);
    expectWalk(across, 300, expectedAcross(300, q.x, q.y, 24));
    expect(onAcrossArc(c, 300, across.ds[0], {x: 600 + q.x, y: 800 + q.y / 1.5}, 1e-6)).toBe(true);
    const on = curvedGuides([{x: 700, y: 900}], fishPage, 24, {circle: {centre: c, radius: 300}, floorGrid: true})!;
    const clip = (ks: Point[][]) => ks.flatMap(k => clipCurve(k, fishPage));
    const off = curvedGuides([{x: 700, y: 900}], fishPage, 24, {circle: {centre: c, radius: 300}})!;
    expectSwapped(withSpokesOf(before.smallCircle, off, c), on, clip(evenArcs(c, 300, 24, 1)), clip(acrossArcs(c, 300, across.ds)));
  });

  it('with both bottom corners inside the circle, Q is the one whose arc crosses the upright line lower', () => {
    // Centre (500, 300), radius 1100, panel to (1300, 900): the left corner is (-500, 600) from the centre, the right one (800, 600).
    const c = {x: 500, y: 300};
    const rect: Rect = {left: 0, top: 0, right: 1300, bottom: 900};
    const through = (px: number, py: number) => {
      const k = (1100 * 1100 - px * px - py * py) / (2 * py);
      return Math.sqrt(1100 * 1100 + k * k) - k;
    };
    expect(through(800, 600)).toBeGreaterThan(through(-500, 600));
    const across = fishEyeAcross(c, 1100, 24, rect)!;
    expect(across.corner).toEqual({x: 1300, y: 900});
    expect(across.d0).toBeCloseTo(through(800, 600), 9);
    expect(across.alpha0).toBeLessThan(rad(90));
    expectWalk(across, 1100, expectedAcross(1100, 800, 600, 24));
  });

  it('arc 1 is always drawn, even closer than 8 px to arc 0; later arcs stop at the 8 px gap', () => {
    // A panel whose bottom edge is 6 px below the centre: arc 0 crosses about 6 px down, arc 1 4 px.
    const c = {x: 700, y: 400};
    const flat: Rect = {left: 600, top: 0, right: 800, bottom: 406};
    const across = fishEyeAcross(c, 1000, 24, flat)!;
    expect(across.d0 - across.ds[0]).toBeLessThan(ACROSS_MIN_GAP_PX);
    expect(across.ds).toHaveLength(1);
    expectWalk(across, 1000, expectedAcross(1000, -100, 6, 24));
  });

  it('a panel wholly above the centre gets the same arcs above the horizon, mirrored, from its top corners', () => {
    const above: Rect = {left: 0, top: 0, right: 1400, bottom: 700};
    const c = {x: 700, y: 900};
    const radius = 1200;
    const across = fishEyeAcross(c, radius, 24, above)!;
    expect(across.ceiling).toBe(true);
    // The top corners are (-700, 900) and (700, 900) from the centre, measured up, both inside the circle; they tie.
    expect(across.corner.y).toBeCloseTo(0, 9);
    expect(Math.abs(across.corner.x - 700)).toBeCloseTo(700, 9);
    const want = expectedAcross(radius, -700, 900, 24);
    expect(across.alpha0).toBeCloseTo(2 * Math.atan(want.d0 / radius), 12);
    expectWalk(across, radius, want);
    const off = fishEyeGuides(c, radius, 24, 'straight', above);
    const on = fishEyeGuides(c, radius, 24, 'straight', above, true);
    const clip = (ks: Point[][]) => ks.flatMap(k => clipCurve(k, above));
    // Arc 1 reaches the panel's top corners' upright lines a third of the way down from the top edge.
    expect(onAcrossArc(c, radius, -across.ds[0], {x: 0, y: 900 - 900 / 1.5}, 1e-6)).toBe(true);
    expectSwapped(off, on, clip(evenArcs(c, radius, 24, -1)), clip(acrossArcs(c, radius, across.ds.map(d => -d))));
  });

  it('the two-direction and three-point curves ignore it (the 4-point grid takes it since TASK-0063)', () => {
    const level = [{x: 200, y: 900}, {x: 1200, y: 900}];
    expect(curvedGuides(level, fishPage, 24, {twoPoints: 'directions', floorGrid: true})).toEqual(curvedGuides(level, fishPage, 24, {twoPoints: 'directions'}));
    expect(curvedGuides(level, fishPage, 24, {floorGrid: true})).toEqual(curvedGuides(level, fishPage, 24));
    const three = [{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}];
    expect(curvedGuides(three, fishPage, 24, {floorGrid: true})).toEqual(curvedGuides(three, fishPage, 24));
  });

  it('gives no grid for a zero radius or a zero count', () => {
    expect(fishEyeAcross(point, 0, 24, fishPanel)).toBeNull();
    expect(fishEyeAcross(point, 500, 0, fishPanel)).toBeNull();
    expect(fishEyeGuides(point, 0, 24, 'straight', fishPanel, true)).toEqual({horizons: [], others: []});
  });
});

describe('the 4-point grid with the floor grid (TASK-0063)', () => {
  /** What fourPointGuides and curvedGuides returned before TASK-0063, saved from that code. */
  const before = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'four-point-before-floor-grid.json'), 'utf8'));
  const comic: Rect = {left: 140, top: 80, right: 1580, bottom: 900};
  const tall: Rect = {left: 300, top: 200, right: 1300, bottom: 2100};
  const above: Rect = {left: 0, top: 0, right: 1400, bottom: 900};
  const fpPage: Rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const keyOf = (k: Point[]) => k.map(pt => pt.x + ',' + pt.y).join(' ');
  const clip = (ks: Point[][], rect: Rect) => ks.flatMap(k => clipCurve(k, rect));
  const count = (g: CurvedLines) => g.horizons.length + g.others.length;

  /** The grid's axes, worked out again here: centre, radius, u along p-q, down at right angles toward the floor (y down). */
  function axes(p: Point, q: Point) {
    const dist = Math.hypot(q.x - p.x, q.y - p.y);
    const u = {x: (q.x - p.x) / dist, y: (q.y - p.y) / dist};
    let down = {x: -u.y, y: u.x};
    if (down.y < 0) {
      down = {x: -down.x, y: -down.y};
    }
    return {c: {x: (p.x + q.x) / 2, y: (p.y + q.y) / 2}, radius: dist / 2, u, down};
  }
  /** A page point at (along, away) in the grid's axes; away > 0 is toward the floor. */
  const at = (p: Point, q: Point, along: number, away: number) => {
    const {c, u, down} = axes(p, q);
    return {x: c.x + u.x * along + down.x * away, y: c.y + u.y * along + down.y * away};
  };

  /**
   * The note's rule written out again with plain trigonometry, in the grid's axes: Q is the floor-side corner (y > 0)
   * whose arc crosses the middle upright farthest from the centre, pulled onto the circle when outside it (ties: the
   * farther corner, then the left one); arc 1 goes through the point straight above Q at Q.y / (1 + r); arc j has
   * cot(alpha_j) = cot(alpha_0) + j * sigma; the walk stops at the first arc after arc 1 closer than 8 px to the one before.
   * With no floor-side corner the corners are mirrored.
   */
  function expected(p: Point, q: Point, rect: Rect, n: number) {
    const {c, radius, u, down} = axes(p, q);
    const local = [
      {x: rect.left, y: rect.top},
      {x: rect.right, y: rect.top},
      {x: rect.right, y: rect.bottom},
      {x: rect.left, y: rect.bottom},
    ].map(k => ({x: (k.x - c.x) * u.x + (k.y - c.y) * u.y, y: (k.x - c.x) * down.x + (k.y - c.y) * down.y}));
    const ceiling = !local.some(k => k.y > 0);
    const through = (px: number, py: number) => {
      const k = (radius * radius - px * px - py * py) / (2 * py);
      return Math.sqrt(radius * radius + k * k) - k;
    };
    let best: {x: number; y: number; d: number; far: number} | null = null;
    for (const k of local) {
      const y = ceiling ? -k.y : k.y;
      if (y <= 0) {
        continue;
      }
      const far = Math.hypot(k.x, y);
      const s = far >= radius ? radius / far : 1;
      const d = far >= radius ? radius : through(k.x, y);
      if (!best || d > best.d + 1e-9 || (Math.abs(d - best.d) <= 1e-9 && (far > best.far || (far === best.far && k.x * s < best.x)))) {
        best = {x: k.x * s, y: y * s, d, far};
      }
    }
    const r = Math.min(12 / n, 1);
    const cot = (d: number) => 1 / Math.tan(2 * Math.atan(d / radius));
    const onCircle = best!.d >= radius - 1e-9;
    const cot0 = onCircle ? 0 : cot(best!.d);
    const ds = [through(best!.x, best!.y / (1 + r))];
    const sigma = cot(ds[0]) - cot0;
    for (let j = 2; j < 1000; j++) {
      const d = radius * Math.tan(Math.atan2(1, cot0 + j * sigma) / 2);
      if (ds[ds.length - 1] - d < 8) {
        break;
      }
      ds.push(d);
    }
    return {ceiling, q: best!, d0: best!.d, cot0, sigma, ds, radius};
  }

  /** The arcs through p and q crossing the middle upright at `away` from the centre (toward the floor when > 0). */
  const arcsAt = (p: Point, q: Point, aways: number[]) => aways.map(a => arcThrough(p, at(p, q, 0, a), q));
  /** The evenly spread arcs through p and q on one side (1: floor, -1: ceiling), as fourPointGuides spreads them. */
  function evenArcs(p: Point, q: Point, rect: Rect, n: number, side: 1 | -1) {
    const {c, radius, down} = axes(p, q);
    const dir = {x: side * down.x, y: side * down.y};
    const reach = Math.max(radius, ...[rect.left, rect.right].flatMap(x => [rect.top, rect.bottom].map(y => (x - c.x) * dir.x + (y - c.y) * dir.y)));
    const h = (arcsPerFamily(n) - 1) / 2;
    const near: number[] = [];
    const beyond: number[] = [];
    for (let j = 1; j <= h; j++) {
      const m = (reach * j) / (h + 1);
      (m <= radius + 1e-6 ? near : beyond).push(side * m);
    }
    return {inside: arcsAt(p, q, near), beyond: arcsAt(p, q, beyond)};
  }
  /** Checks that `on` is `off` with the `removed` curves taken out and the `added` ones put in, and nothing else changed. */
  function expectSwapped(off: CurvedLines, on: CurvedLines, removed: Point[][], added: Point[][]) {
    expect(on.horizons).toEqual(off.horizons);
    const keys = off.others.map(keyOf);
    for (const k of removed.map(keyOf)) {
      const i = keys.indexOf(k);
      expect(i).toBeGreaterThanOrEqual(0);
      keys.splice(i, 1);
    }
    expect(on.others.map(keyOf).sort()).toEqual([...keys, ...added.map(keyOf)].sort());
    const onKeys = new Set(on.others.map(keyOf));
    for (const k of removed.map(keyOf)) {
      expect(onKeys.has(k)).toBe(false);
    }
  }
  /** True when `pt` lies on the circle through a, m and b. */
  function onArc(a: Point, m: Point, b: Point, pt: Point, tol: number): boolean {
    const d = 2 * (a.x * (m.y - b.y) + m.x * (b.y - a.y) + b.x * (a.y - m.y));
    const sa = a.x * a.x + a.y * a.y;
    const sm = m.x * m.x + m.y * m.y;
    const sb = b.x * b.x + b.y * b.y;
    const o = {x: (sa * (m.y - b.y) + sm * (b.y - a.y) + sb * (a.y - m.y)) / d, y: (sa * (b.x - m.x) + sm * (a.x - b.x) + sb * (m.x - a.x)) / d};
    return Math.abs(Math.hypot(pt.x - o.x, pt.y - o.y) - Math.hypot(a.x - o.x, a.y - o.y)) < tol;
  }
  /** Checks fourPointAcross against the rule written out above, and that arc 1 runs through the point straight above Q. */
  function expectRule(p: Point, q: Point, rect: Rect, n: number) {
    const want = expected(p, q, rect, n);
    const across = fourPointAcross(p, q, rect, n)!;
    expect(across.ceiling).toBe(want.ceiling);
    const side = want.ceiling ? -1 : 1;
    const corner = at(p, q, want.q.x, side * want.q.y);
    expect(across.corner.x).toBeCloseTo(corner.x, 9);
    expect(across.corner.y).toBeCloseTo(corner.y, 9);
    expect(across.d0).toBeCloseTo(want.d0, 9);
    expect(across.alpha0).toBeCloseTo(2 * Math.atan(want.d0 / want.radius), 12);
    expect(across.sigma).toBeCloseTo(want.sigma, 9);
    expect(across.ds).toHaveLength(want.ds.length);
    across.ds.forEach((d, i) => expect(d).toBeCloseTo(want.ds[i], 8));
    const overQ = at(p, q, want.q.x, (side * want.q.y) / (1 + across.step));
    expect(onArc(p, at(p, q, 0, side * across.ds[0]), q, overQ, 1e-6)).toBe(true);
    const gaps = across.ds.slice(1).map((d, i) => across.ds[i] - d);
    gaps.forEach(g => expect(g).toBeGreaterThanOrEqual(ACROSS_MIN_GAP_PX));
    return across;
  }

  it('with the flag off, the guides are exactly those drawn before TASK-0063', () => {
    expect(bare(fourPointGuides({x: 180, y: 420}, {x: 1540, y: 420}, comic, 24))).toEqual(before.level);
    expect(bare(fourPointGuides({x: 180, y: 420}, {x: 1540, y: 420}, comic, 24, false))).toEqual(before.level);
    expect(bare(fourPointGuides({x: 180, y: 520}, {x: 1540, y: 340}, comic, 24, false))).toEqual(before.tilted);
    expect(bare(fourPointGuides({x: 340, y: 900}, {x: 1260, y: 900}, tall, 24, false))).toEqual(before.tall);
    expect(bare(fourPointGuides({x: 200, y: 1000}, {x: 1200, y: 1000}, above, 24, false))).toEqual(before.ceiling);
    expect(bare(fourPointGuides({x: 200, y: 900}, {x: 1200, y: 800}, fpPage, 12, false))).toEqual(before.page12);
    expect(bare(curvedGuides([{x: 200, y: 900}, {x: 1200, y: 900}], fpPage, 24, {twoPoints: 'ends'})!)).toEqual(before.curvedEnds);
    expect(bare(curvedGuides([{x: 200, y: 900}, {x: 1200, y: 900}], fpPage, 24, {twoPoints: 'ends', floorGrid: false})!)).toEqual(before.curvedEnds);
  });

  it('a level pair in a comic panel: Q is the bottom left corner pulled onto the circle, and the six arcs below give way to 13', () => {
    const p = {x: 180, y: 420};
    const q = {x: 1540, y: 420};
    const across = expectRule(p, q, comic, 24);
    // The bottom corners are (-720, 480) and (720, 480) from the centre, both outside the circle of radius 680; they tie.
    const far = Math.hypot(720, 480);
    expect(across.corner.x).toBeCloseTo(860 - (720 * 680) / far, 9);
    expect(across.corner.y).toBeCloseTo(420 + (480 * 680) / far, 9);
    expect(across.ceiling).toBe(false);
    expect(across.alpha0).toBeCloseTo(Math.PI / 2, 12);
    expect(across.ds).toHaveLength(13);
    const off = fourPointGuides(p, q, comic, 24);
    const on = fourPointGuides(p, q, comic, 24, true);
    const even = evenArcs(p, q, comic, 24, 1);
    expect(even.inside).toHaveLength(6);
    expect(even.beyond).toHaveLength(0);
    expectSwapped(off, on, clip(even.inside, comic), clip(arcsAt(p, q, across.ds), comic));
    // The floor arcs run through p and q and cross the middle upright at d_j below the centre.
    arcsAt(p, q, across.ds).forEach((k, j) => {
      expect(k[0]).toEqual(p);
      expect(k[k.length - 1]).toEqual(q);
      expect(k[16].y - 420).toBeCloseTo(across.ds[j], 9);
    });
    expect(count(off)).toBe(31);
    expect(count(on)).toBe(37);
    expect(curvedGuides([p, q], comic, 24, {twoPoints: 'ends', floorGrid: true})).toEqual(on);
  });

  it('a tilted pair: the rule runs in the tilted axes, and Q is the bottom right corner', () => {
    const p = {x: 180, y: 520};
    const q = {x: 1540, y: 340};
    const across = expectRule(p, q, comic, 24);
    // The horizon rises to the right, so the bottom right corner is the floor-side corner farthest from the centre.
    const {c, radius, u, down} = axes(p, q);
    const br = {x: (1580 - c.x) * u.x + (900 - c.y) * u.y, y: (1580 - c.x) * down.x + (900 - c.y) * down.y};
    const far = Math.hypot(br.x, br.y);
    expect(far).toBeGreaterThan(radius);
    const want = at(p, q, (br.x * radius) / far, (br.y * radius) / far);
    expect(across.corner.x).toBeCloseTo(want.x, 9);
    expect(across.corner.y).toBeCloseTo(want.y, 9);
    expect(across.ds).toHaveLength(12);
    const off = fourPointGuides(p, q, comic, 24);
    const on = fourPointGuides(p, q, comic, 24, true);
    const even = evenArcs(p, q, comic, 24, 1);
    expect(even.beyond).toHaveLength(0);
    expectSwapped(off, on, clip(even.inside, comic), clip(arcsAt(p, q, across.ds), comic));
    expect(count(off)).toBe(31);
    expect(count(on)).toBe(36);
  });

  it('a tall panel that reaches below the circle: only the arcs inside it are replaced; the arcs beyond stay', () => {
    const p = {x: 340, y: 900};
    const q = {x: 1260, y: 900};
    const across = expectRule(p, q, tall, 24);
    expect(across.alpha0).toBeCloseTo(Math.PI / 2, 12);
    expect(Math.max(...across.ds)).toBeLessThan(460);
    const off = fourPointGuides(p, q, tall, 24);
    const on = fourPointGuides(p, q, tall, 24, true);
    const even = evenArcs(p, q, tall, 24, 1);
    // The panel reaches 1200 px below the horizon: the arcs at 171 and 343 px are inside the circle (radius 460), four are beyond.
    expect(even.inside).toHaveLength(2);
    expect(even.beyond).toHaveLength(4);
    const onKeys = new Set(on.others.map(keyOf));
    clip(even.beyond, tall).forEach(k => expect(onKeys.has(keyOf(k))).toBe(true));
    expectSwapped(off, on, clip(even.inside, tall), clip(arcsAt(p, q, across.ds), tall));
    expect(count(off)).toBe(30);
    expect(count(on)).toBe(36);
  });

  it('a panel wholly above the horizon gets the same arcs on the ceiling side, mirrored', () => {
    const p = {x: 200, y: 1000};
    const q = {x: 1200, y: 1000};
    const across = expectRule(p, q, above, 24);
    expect(across.ceiling).toBe(true);
    // The top corners are (-700, 1000) and (700, 1000) from the centre, measured up; both lie outside the circle and tie.
    const far = Math.hypot(700, 1000);
    expect(across.corner.x).toBeCloseTo(700 - (700 * 500) / far, 9);
    expect(across.corner.y).toBeCloseTo(1000 - (1000 * 500) / far, 9);
    const off = fourPointGuides(p, q, above, 24);
    const on = fourPointGuides(p, q, above, 24, true);
    const even = evenArcs(p, q, above, 24, -1);
    expect(even.inside).toHaveLength(3);
    expect(even.beyond).toHaveLength(3);
    expectSwapped(off, on, clip(even.inside, above), clip(arcsAt(p, q, across.ds.map(d => -d)), above));
    // Nothing changes below the horizon, which is outside this panel anyway.
    expect(clip(evenArcs(p, q, above, 24, 1).inside, above)).toEqual([]);
  });

  it('a tilted pair over a panel wholly above the horizon: Q is mirrored in the tilted axes', () => {
    expectRule({x: 200, y: 1100}, {x: 1200, y: 1000}, above, 24);
    const off = fourPointGuides({x: 200, y: 1100}, {x: 1200, y: 1000}, above, 24);
    const on = fourPointGuides({x: 200, y: 1100}, {x: 1200, y: 1000}, above, 24, true);
    expect(on.horizons).toEqual(off.horizons);
    expect(on).not.toEqual(off);
  });

  it('the shared rule gives the fish-eye arcs for a level pair at the circle\'s far left and right points', () => {
    const fish = fishEyeAcross({x: 860, y: 420}, 680, 24, comic)!;
    const four = fourPointAcross({x: 180, y: 420}, {x: 1540, y: 420}, comic, 24)!;
    expect(four).toEqual(fish);
  });

  it('the two-direction curves ignore the flag; the 4-point grid follows it through curvedGuides', () => {
    const level = [{x: 200, y: 900}, {x: 1200, y: 900}];
    expect(curvedGuides(level, fpPage, 24, {floorGrid: true})).toEqual(curvedGuides(level, fpPage, 24));
    expect(curvedGuides(level, fpPage, 24, {twoPoints: 'ends', floorGrid: true})).toEqual(fourPointGuides(level[0], level[1], fpPage, 24, true));
    expect(curvedGuides(level, fpPage, 24, {twoPoints: 'ends', floorGrid: true})).not.toEqual(before.curvedEnds);
  });

  it('gives no floor arcs for points closer than 2 px or a zero count', () => {
    expect(fourPointAcross({x: 500, y: 500}, {x: 501, y: 500}, fpPage, 24)).toBeNull();
    expect(fourPointAcross({x: 200, y: 900}, {x: 1200, y: 900}, fpPage, 0)).toBeNull();
    expect(fourPointGuides({x: 500, y: 500}, {x: 500, y: 500}, fpPage, 24, true)).toEqual({horizons: [], others: []});
  });
});

// TASK-0066: fish-eye spokes follow the straight fan's rule (fanDirections), and the whole fish-eye picture turns with a
// tilted one-point horizon.
describe('fish-eye spokes closer near the horizon, and a tilted fish-eye horizon (TASK-0066)', () => {
  const deg = Math.PI / 180;
  const comic: Rect = {left: 140, top: 80, right: 1580, bottom: 900};
  const page2: Rect = {left: 0, top: 0, right: 1400, bottom: 1800};
  const c = {x: 700, y: 800};
  const radius = 400;
  const keyOf = (k: Point[]) => k.map(p => p.x + ',' + p.y).join(' ');
  const farthest = (o: Point, r: Rect) => Math.max(...[r.left, r.right].flatMap(x => [r.top, r.bottom].map(y => Math.hypot(x - o.x, y - o.y))));
  const spokesFrom = (lines: CurvedLines, o: Point) => lines.others.filter(k => k[0].x === o.x && k[0].y === o.y);
  const dirFrom = (o: Point, p: Point) => Math.atan2(p.y - o.y, p.x - o.x);
  /** Directions sorted into quarters around the horizon at `h`, each named by its angle from the horizon in degrees, sorted. */
  function quarters(angles: number[], h = 0): Map<string, number[]> {
    const out = new Map<string, number[]>();
    for (const a of angles) {
      const along = Math.cos(a - h);
      const away = Math.sin(a - h);
      const key = (along >= 0 ? 'R' : 'L') + (away >= 0 ? 'D' : 'U');
      out.set(key, [...(out.get(key) ?? []), Math.atan2(Math.abs(away), Math.abs(along)) / deg]);
    }
    for (const list of out.values()) {
      list.sort((p, q) => p - q);
    }
    return out;
  }
  /** `p` turned about `o` by `t` radians (page coordinates, y down). */
  const turned = (p: Point, o: Point, t: number): Point => ({
    x: o.x + (p.x - o.x) * Math.cos(t) - (p.y - o.y) * Math.sin(t),
    y: o.y + (p.x - o.x) * Math.sin(t) + (p.y - o.y) * Math.cos(t),
  });

  it('at 24 lines, 32 spokes: 8 per quarter, none within 1.2 degrees of the horizon, the gaps growing toward the upright line', () => {
    const lines = fishEyeGuides(c, radius, 24, 'straight');
    const spokes = spokesFrom(lines, c);
    expect(spokes).toHaveLength(32);
    for (const s of spokes) {
      expect(Math.hypot(s[1].x - c.x, s[1].y - c.y)).toBeCloseTo(radius, 9);
    }
    const q = quarters(spokes.map(s => dirFrom(c, s[1])));
    expect([...q.keys()].sort()).toEqual(['LD', 'LU', 'RD', 'RU']);
    for (const list of q.values()) {
      expect(list).toHaveLength(8);
      expect(list[0]).toBeGreaterThan(1.2);
      expect(list[0]).toBeLessThan(2.5);
      for (let i = 2; i < list.length; i++) {
        expect(list[i] - list[i - 1]).toBeGreaterThan(list[i - 1] - list[i - 2]);
      }
      // Near the horizon the gap is under 4 degrees, less than a quarter of the gap next to the upright line (over 15).
      expect(list[1] - list[0]).toBeLessThan(4);
      expect(list[7] - list[6]).toBeGreaterThan(15);
      expect(list[1] - list[0]).toBeLessThan((list[7] - list[6]) / 4);
    }
    // The spokes go in the directions fanDirections gives, which fanTowardHorizon uses too.
    expect(spokes.map(s => dirFrom(c, s[1]))).toEqual(fanDirections(null, c, 24).map(a => dirFrom(c, {x: c.x + radius * Math.cos(a), y: c.y + radius * Math.sin(a)})));
  });

  it('a centre inside a panel keeps all 32 spokes at 24 lines, cut to the panel', () => {
    const p = {x: 860, y: 420};
    const lines = curvedGuides([p], comic, 24)!;
    expect(spokesFrom(lines, p)).toHaveLength(32);
  });

  for (const [spokes, bend] of [['straight', 'upright'], ['bent', 'upright'], ['bent', 'horizon']] as const) {
    it(`${spokes} spokes (bend ${bend}) of a centred point are mirror images left and right, and above and below`, () => {
      const mid = {x: (comic.left + comic.right) / 2, y: (comic.top + comic.bottom) / 2};
      const lines = curvedGuides([mid], comic, 24, {spokes, bend})!;
      const found = spokesFrom(lines, mid);
      expect(found).toHaveLength(32);
      const matches = (k: Point[], list: Point[][]) =>
        list.some(m => m.length === k.length && m.every((p, i) => Math.abs(p.x - k[i].x) <= 1 && Math.abs(p.y - k[i].y) <= 1));
      for (const k of found) {
        expect(matches(k.map(p => ({x: 2 * mid.x - p.x, y: p.y})), found)).toBe(true);
        expect(matches(k.map(p => ({x: p.x, y: 2 * mid.y - p.y})), found)).toBe(true);
      }
    });
  }

  it('a centre outside the panel gets only the directions that reach the panel', () => {
    const p = {x: -200, y: 420};
    const lines = fishEyeGuides(p, farthest(p, comic), 24, 'straight', comic);
    const dirs = fanDirections(comic, p, 24);
    // Every spoke piece is a straight line through p in one of those directions (the upright line through p is the
    // only other two-point curve; it lies outside the panel here).
    const pieces = lines.others.filter(k => k.length === 2);
    expect(pieces.length).toBeGreaterThan(20);
    expect(pieces.length).toBeLessThanOrEqual(dirs.length);
    for (const k of pieces) {
      const a = dirFrom(p, k[1]);
      expect(Math.min(...dirs.map(d => Math.abs(Math.atan2(Math.sin(a - d), Math.cos(a - d)))))).toBeLessThan(0.2 * deg);
    }
  });

  for (const withGrid of [false, true]) {
    for (const [spokes, bend] of [['straight', 'upright'], ['bent', 'upright'], ['bent', 'horizon']] as const) {
      it(`with no panel, a tilted picture is the level one turned about the centre (${spokes} spokes, bend ${bend}, floor grid ${withGrid ? 'on' : 'off'})`, () => {
        for (const t of [15 * deg, -8 * deg]) {
          const level = fishEyeGuides(c, radius, 24, spokes, undefined, withGrid, 0, bend);
          const tilted = fishEyeGuides(c, radius, 24, spokes, undefined, withGrid, t, bend);
          expect(tilted.horizons).toHaveLength(level.horizons.length);
          expect(tilted.others).toHaveLength(level.others.length);
          const pairs: Array<[Point[], Point[]]> = [
            ...level.horizons.map((k, i): [Point[], Point[]] => [k, tilted.horizons[i]]),
            ...level.others.map((k, i): [Point[], Point[]] => [k, tilted.others[i]]),
          ];
          for (const [a, b] of pairs) {
            expect(b).toHaveLength(a.length);
            a.forEach((p, i) => expect(Math.hypot(turned(p, c, t).x - b[i].x, turned(p, c, t).y - b[i].y)).toBeLessThan(1e-6));
          }
          // The horizon runs at the tilt; the circle keeps its centre and radius.
          const h = tilted.horizons[0];
          expect(dirFrom(h[0], h[h.length - 1])).toBeCloseTo(t, 9);
          for (const k of tilted.others) {
            for (const p of k) {
              expect(Math.hypot(p.x - c.x, p.y - c.y)).toBeLessThanOrEqual(radius + 1e-6);
            }
          }
        }
      });
    }
  }

  it('with a panel, the floor arcs follow the tilted axes: Q and the steps are those of the 4-point rule along the tilted horizon', () => {
    const p = {x: 860, y: 420};
    const R = farthest(p, comic);
    const t = 15 * deg;
    const u = {x: Math.cos(t), y: Math.sin(t)};
    const down = {x: -u.y, y: u.x};
    const across = fishEyeAcross(p, R, 24, comic, t)!;
    const four = fourPointAcross({x: p.x - R * u.x, y: p.y - R * u.y}, {x: p.x + R * u.x, y: p.y + R * u.y}, comic, 24)!;
    expect(across.ceiling).toBe(false);
    expect(across.ceiling).toBe(four.ceiling);
    expect(across.corner.x).toBeCloseTo(four.corner.x, 6);
    expect(across.corner.y).toBeCloseTo(four.corner.y, 6);
    expect(across.d0).toBeCloseTo(four.d0, 6);
    expect(across.sigma).toBeCloseTo(four.sigma, 9);
    expect(across.ds).toHaveLength(four.ds.length);
    across.ds.forEach((d, i) => expect(d).toBeCloseTo(four.ds[i], 6));
    // Q is a panel corner on the floor side of the tilted horizon, and differs from the level picture's.
    expect((across.corner.x - p.x) * down.x + (across.corner.y - p.y) * down.y).toBeGreaterThan(0);
    const level = fishEyeAcross(p, R, 24, comic)!;
    expect(level.ds).not.toEqual(across.ds);
    // The drawn floor arcs run from one end of the tilted horizon to the other through p + d * down, and replace the
    // evenly spread arcs on the floor side; nothing else changes.
    const left = {x: p.x - R * u.x, y: p.y - R * u.y};
    const right = {x: p.x + R * u.x, y: p.y + R * u.y};
    const at = (m: number) => ({x: p.x + u.x * 0 + down.x * m, y: p.y + u.y * 0 + down.y * m});
    const clip = (ks: Point[][]) => ks.flatMap(k => clipCurve(k, comic));
    const added = clip(across.ds.map(d => arcThrough(left, at(d), right)));
    const h = (arcsPerFamily(24) - 1) / 2;
    const removed = clip(Array.from({length: h}, (_, i) => arcThrough(left, at((R * (i + 1)) / (h + 1)), right)));
    const off = fishEyeGuides(p, R, 24, 'straight', comic, false, t);
    const on = fishEyeGuides(p, R, 24, 'straight', comic, true, t);
    expect(on.horizons).toEqual(off.horizons);
    const want = off.others.map(keyOf);
    for (const k of removed.map(keyOf)) {
      const i = want.indexOf(k);
      expect(i).toBeGreaterThanOrEqual(0);
      want.splice(i, 1);
    }
    expect(on.others.map(keyOf).sort()).toEqual([...want, ...added.map(keyOf)].sort());
  });

  it('a tilt of 0 gives the guides with no tilt', () => {
    for (const withGrid of [false, true]) {
      for (const spokes of ['straight', 'bent'] as const) {
        expect(fishEyeGuides({x: 860, y: 420}, 900, 24, spokes, comic, withGrid, 0)).toEqual(fishEyeGuides({x: 860, y: 420}, 900, 24, spokes, comic, withGrid));
      }
    }
    expect(fishEyeAcross({x: 860, y: 420}, 900, 24, comic, 0)).toEqual(fishEyeAcross({x: 860, y: 420}, 900, 24, comic));
  });

  it('curvedGuides passes the tilt on for one point, and ignores it for two or three', () => {
    const p = {x: 860, y: 420};
    const t = 15 * deg;
    for (const spokes of ['straight', 'bent'] as const) {
      expect(curvedGuides([p], comic, 24, {spokes, floorGrid: true, tilt: t})).toEqual(fishEyeGuides(p, farthest(p, comic), 24, spokes, comic, true, t));
      for (const bend of ['upright', 'horizon'] as const) {
        expect(curvedGuides([p], comic, 24, {spokes, bend, floorGrid: true, tilt: t})).toEqual(fishEyeGuides(p, farthest(p, comic), 24, spokes, comic, true, t, bend));
      }
    }
    // The bend reaches the drawing: bent spokes differ between the two choices.
    expect(curvedGuides([p], comic, 24, {spokes: 'bent', bend: 'horizon'})).not.toEqual(curvedGuides([p], comic, 24, {spokes: 'bent', bend: 'upright'}));
    const h = curvedGuides([p], comic, 24, {tilt: t})!.horizons[0];
    expect(Math.abs(dirFrom(h[0], h[h.length - 1]) - t)).toBeLessThan(0.005);
    // A drawn circle keeps its centre and radius: the tilted horizon still runs through the centre, ending on the circle.
    const small = curvedGuides([p], page2, 24, {circle: {centre: {x: 600, y: 800}, radius: 300}, tilt: t})!.horizons[0];
    expect(Math.hypot(small[0].x - 600, small[0].y - 800)).toBeCloseTo(300, 0);
    expect(Math.hypot(small[small.length - 1].x - 600, small[small.length - 1].y - 800)).toBeCloseTo(300, 0);
    const level = [{x: 200, y: 900}, {x: 1200, y: 900}];
    for (const twoPoints of ['directions', 'ends'] as const) {
      expect(curvedGuides(level, page2, 24, {twoPoints, tilt: t})).toEqual(curvedGuides(level, page2, 24, {twoPoints}));
    }
    const three = [{x: -3000, y: 1500}, {x: 4000, y: 1700}, {x: 700, y: -2500}];
    expect(curvedGuides(three, page2, 24, {tilt: t})).toEqual(curvedGuides(three, page2, 24));
  });
});

/** The lines of a curved set without their parts, as the saved fixtures hold them. */
function bare(lines: CurvedLines): {horizons: unknown[]; others: unknown[]} {
  return {horizons: lines.horizons, others: lines.others};
}

describe('the part of every guide line (TASK-0073)', () => {
  const area = {left: 0, top: 0, right: 1404, bottom: 1872};
  const kinds = (lines: {parts?: string[]}) => [...new Set(lines.parts ?? [])].sort();
  it('straight guides: the horizon is separate, verticals are vertical, fans are guide, the floor grid is grid; one part per line', () => {
    const lines = guideLines([{x: 700, y: 900}], area, 12, {floorGrid: true});
    expect(lines.parts).toHaveLength(lines.others.length);
    expect(kinds(lines)).toEqual(['grid', 'guide', 'vertical']);
    const vertical = lines.others.filter((_, i) => lines.parts?.[i] === 'vertical');
    expect(vertical.length).toBe(12);
    expect(vertical.every(s => s.a.x === s.b.x)).toBe(true);
    expect(paintGuides(lines, 201, 157).filter(p => p.part === 'horizon')).toHaveLength(lines.horizons.length);
  });
  it('without verticals or grid only guide lines remain, and a tilted horizon keeps its upright lines vertical', () => {
    expect(kinds(guideLines([{x: 700, y: 900}], area, 12, {verticals: false}))).toEqual(['guide']);
    const tilted = guideLines([{x: 700, y: 900}], area, 12, {tilt: 0.2, floorGrid: true});
    expect(kinds(tilted)).toEqual(['grid', 'guide', 'vertical']);
    expect(tilted.parts).toHaveLength(tilted.others.length);
  });
  it('the toolbar fan: one horizon, every ray a guide', () => {
    const fan = fanWithHorizon(area, {x: 700, y: 900}, [{a: {x: 700, y: 900}, b: {x: 0, y: 0}}]);
    expect(paintGuides(fan, 201, 157).map(p => p.part)).toEqual(['horizon', 'guide']);
  });
  it('curved guides: fish-eye gives guide, vertical and grid; four-point and box give their kinds; one part per curve', () => {
    const fish = curvedGuides([{x: 700, y: 900}], area, 12, {floorGrid: true})!;
    expect(fish.parts).toHaveLength(fish.others.length);
    expect(kinds(fish)).toEqual(['grid', 'guide', 'vertical']);
    const four = curvedGuides([{x: 300, y: 900}, {x: 1100, y: 900}], area, 12, {twoPoints: 'ends', floorGrid: true})!;
    expect(four.parts).toHaveLength(four.others.length);
    expect(kinds(four)).toEqual(['grid', 'guide', 'vertical']);
    const box = curvedGuides([{x: 300, y: 900}, {x: 1100, y: 900}], area, 12)!;
    expect(box.parts).toHaveLength(box.others.length);
    expect(kinds(box)).toEqual(['guide', 'vertical']);
    expect(paintCurves(fish, 201, 157).filter(p => p.part === 'horizon')).toHaveLength(fish.horizons.length);
  });
});
