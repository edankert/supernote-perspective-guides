import {angleRangeToRect, clipToPage, fanOverRect, pageRect} from '../src/perspective';

const page = {width: 1404, height: 1872};
const rect = pageRect(page);
const panel = {left: 200, top: 300, right: 800, bottom: 900};

describe('clipToPage with a rectangle', () => {
  it('cuts a segment at a panel', () => {
    expect(clipToPage({x: 0, y: 500}, {x: 1000, y: 500}, panel)).toEqual({a: {x: 200, y: 500}, b: {x: 800, y: 500}});
  });
  it('returns null for a segment outside the panel', () => {
    expect(clipToPage({x: 0, y: 100}, {x: 1000, y: 100}, panel)).toBeNull();
  });
});

function expectAllAcross(lines: ReturnType<typeof fanOverRect>, r: typeof rect, count: number) {
  expect(lines).toHaveLength(count);
  for (const s of lines) {
    for (const p of [s.a, s.b]) {
      expect(p.x).toBeGreaterThanOrEqual(r.left);
      expect(p.x).toBeLessThanOrEqual(r.right);
      expect(p.y).toBeGreaterThanOrEqual(r.top);
      expect(p.y).toBeLessThanOrEqual(r.bottom);
    }
  }
}

describe('fanOverRect', () => {
  it('keeps 360/N spacing for a point inside', () => {
    const vp = {x: 702, y: 749};
    const lines = fanOverRect(rect, vp, 24);
    expectAllAcross(lines, rect, 24);
    expect(lines).toContainEqual({a: vp, b: {x: page.width, y: vp.y}});
  });

  it('gives all lines for a point just off one edge', () => {
    expectAllAcross(fanOverRect(rect, {x: 702, y: -50}, 24), rect, 24);
  });

  it('gives all lines for a point far off a corner', () => {
    for (const vp of [{x: -20000, y: -15000}, {x: 30000, y: 40000}, {x: -9000, y: 40000}]) {
      expectAllAcross(fanOverRect(rect, vp, 12), rect, 12);
    }
  });

  it('gives all lines for a point level with an edge', () => {
    expectAllAcross(fanOverRect(rect, {x: -3000, y: 0}, 12), rect, 12);
    expectAllAcross(fanOverRect(rect, {x: 5000, y: page.height}, 12), rect, 12);
  });

  it('handles a range that crosses the 180-degree line', () => {
    const vp = {x: 5000, y: 936};
    const r = angleRangeToRect(rect, vp);
    expect(r.span).toBeLessThan(Math.PI);
    expectAllAcross(fanOverRect(rect, vp, 10), rect, 10);
  });

  it('limits lines to a panel, inside or outside it', () => {
    expectAllAcross(fanOverRect(panel, {x: 500, y: 600}, 16), panel, 16);
    expectAllAcross(fanOverRect(panel, {x: -4000, y: 600}, 16), panel, 16);
    expectAllAcross(fanOverRect(panel, {x: 3000, y: -2000}, 16), panel, 16);
  });

  it('returns nothing for an empty rectangle or count', () => {
    expect(fanOverRect({left: 5, top: 5, right: 5, bottom: 50}, {x: 0, y: 0}, 5)).toEqual([]);
    expect(fanOverRect(rect, {x: 0, y: 0}, 0)).toEqual([]);
  });
});

describe('fanOverRect with a start angle (TASK-0055)', () => {
  it('with the point inside, one ray leaves the point at exactly the start angle', () => {
    const vp = {x: 702, y: 749};
    const start = (12 * Math.PI) / 180;
    const lines = fanOverRect(rect, vp, 24, start);
    expectAllAcross(lines, rect, 24);
    expect(lines[0].a).toEqual(vp);
    const angle = Math.atan2(lines[0].b.y - vp.y, lines[0].b.x - vp.x);
    // The far end is rounded to whole pixels, so the angle is within about 1 / 700 radian.
    expect(Math.abs(angle - start)).toBeLessThan(0.002);
    expect(lines.some(s => s.b.x === page.width && s.b.y === vp.y)).toBe(false);
  });
  it('with a start angle of 0, the output equals the output without one', () => {
    const vp = {x: 702, y: 749};
    expect(fanOverRect(rect, vp, 24, 0)).toEqual(fanOverRect(rect, vp, 24));
  });
  it('with the point outside, the start angle changes nothing', () => {
    for (const vp of [{x: 702, y: -50}, {x: -3000, y: 900}, {x: 3000, y: -2000}]) {
      expect(fanOverRect(rect, vp, 16, 0.3)).toEqual(fanOverRect(rect, vp, 16));
      expect(fanOverRect(panel, vp, 16, -0.2)).toEqual(fanOverRect(panel, vp, 16));
    }
  });
});
