import type {Point} from '../src/perspective';
import {crossing, isPluginGuide, readMarks, CROSS_TILT_MAX_DEG, HORIZON_WIDTH_THICK, MarkShape, FRAME_CORNER_GAP, X_MAX_LINE_LENGTH} from '../src/marks';

const line = (x1: number, y1: number, x2: number, y2: number, extra: Partial<MarkShape> = {}): MarkShape => ({
  type: 'straightLine',
  points: [
    {x: x1, y: y1},
    {x: x2, y: y2},
  ],
  penType: 10,
  penWidth: 920,
  penColor: 0,
  ...extra,
} as MarkShape);
const circle = (x: number, y: number, r: number): MarkShape => ({
  type: 'GEO_circle',
  ellipseCenterPoint: {x, y},
  ellipseMajorAxisRadius: r,
  ellipseMinorAxisRadius: r,
});
const rect = (l: number, t: number, r: number, b: number): MarkShape => ({
  type: 'GEO_polygon',
  points: [
    {x: l, y: t},
    {x: r, y: t},
    {x: r, y: b},
    {x: l, y: b},
  ],
});

// The straight line Edwin drew on the Supernote, TST-0002 Evidence.
const handDrawn: MarkShape = {
  ellipseMajorAxisRadius: 0,
  ellipseMinorAxisRadius: 0,
  ellipseCenterPoint: {y: 0, x: 0},
  penType: 10,
  type: 'straightLine',
  penWidth: 920,
  ellipseAngle: 0,
  points: [
    {y: 1009, x: 459},
    {y: 1009, x: 1318},
  ],
  penColor: 0,
} as MarkShape;

function ok(r: ReturnType<typeof readMarks>) {
  if (r.kind !== 'ok') {
    throw new Error('expected ok, got ' + JSON.stringify(r));
  }
  return r;
}

describe('crossing', () => {
  it('finds a crossing on the page', () => {
    const c = crossing({a: {x: 0, y: 0}, b: {x: 100, y: 100}}, {a: {x: 100, y: 0}, b: {x: 0, y: 100}})!;
    expect(c.x).toBeCloseTo(50);
    expect(c.y).toBeCloseTo(50);
  });
  it('returns null for near-parallel lines', () => {
    expect(crossing({a: {x: 0, y: 0}, b: {x: 1000, y: 0}}, {a: {x: 0, y: 10}, b: {x: 1000, y: 10}})).toBeNull();
    expect(crossing({a: {x: 0, y: 0}, b: {x: 1000, y: 0}}, {a: {x: 0, y: 10}, b: {x: 1000, y: 30}})).toBeNull();
  });
});

describe('readMarks: points from two lines', () => {
  it('gives the crossing on the page', () => {
    const r = ok(readMarks([line(0, 0, 100, 100), line(100, 0, 0, 100)]));
    expect(r.points).toHaveLength(1);
    expect(r.points[0].x).toBeCloseTo(50);
    expect(r.panels).toEqual([]);
  });
  it('places a far crossing exactly', () => {
    // both lines pass through (-8000, -3000): slopes 0.5 and 0.3 (about 11 degrees apart)
    const a = line(0, -3000 + 8000 * 0.5, 1000, -3000 + 9000 * 0.5);
    const b = line(0, -3000 + 8000 * 0.3, 1000, -3000 + 9000 * 0.3);
    const r = ok(readMarks([a, b]));
    expect(r.points[0].x).toBeCloseTo(-8000, 3);
    expect(r.points[0].y).toBeCloseTo(-3000, 3);
  });
  it('reads the recorded hand-drawn line as a line with another', () => {
    const r = ok(readMarks([handDrawn, line(500, 1500, 900, 1100)]));
    expect(r.points[0].y).toBeCloseTo(1009);
    expect(r.points[0].x).toBeCloseTo(991);
  });
});

describe('readMarks: errors', () => {
  it('says parallel lines never meet', () => {
    const r = readMarks([line(0, 0, 1000, 0), line(0, 100, 1000, 110)]);
    expect(r.kind).toBe('error');
    expect(r.kind === 'error' && r.message).toMatch(/parallel/);
  });
  it('says an empty selection has no marks', () => {
    const r = readMarks([]);
    expect(r.kind).toBe('error');
    expect(r.kind === 'error' && r.message).toMatch(/no marks/);
  });
  it('says a lone line makes no point', () => {
    const r = readMarks([handDrawn]);
    expect(r.kind === 'error' && r.message).toMatch(/One line/);
  });
  it('reads four points without an error', () => {
    const r = readMarks([circle(1, 1, 20), circle(2, 2, 20), circle(3, 3, 20), circle(4, 4, 20)]);
    expect(r.kind === 'ok' && r.points.length).toBe(4);
  });
  it('rejects a mark that is only a panel', () => {
    expect(readMarks([rect(0, 0, 500, 500)]).kind).toBe('error');
  });
});

describe('readMarks: horizon', () => {
  const horizon = line(0, 1000, 1900, 1010);
  it('gives one point per extra line where it crosses the horizon', () => {
    const r = ok(readMarks([horizon, line(0, 2000, 1200, 800), line(1900, 2000, 700, 800)]));
    expect(r.points).toHaveLength(2);
    expect(r.points[0].y).toBeCloseTo(1000 + 0.0053 * r.points[0].x, 0);
  });
  it('takes the line closest to horizontal as the horizon whatever the order', () => {
    const r = ok(readMarks([line(0, 2000, 1200, 800), line(1900, 2000, 700, 800), horizon]));
    expect(r.points).toHaveLength(2);
    for (const p of r.points) {
      expect(Math.abs(p.y - (1000 + 0.00526 * p.x))).toBeLessThan(1);
    }
  });
});

describe('readMarks: circles', () => {
  it('gives a small circle as its centre', () => {
    const r = ok(readMarks([circle(960, 1024, 40)]));
    expect(r.points).toEqual([{x: 960, y: 1024}]);
  });
  it('ignores a large circle', () => {
    expect(readMarks([circle(960, 1024, 900)]).kind).toBe('error');
  });
  it('returns a large circle beside the points', () => {
    const r = ok(readMarks([circle(960, 1024, 900), circle(100, 100, 30)]));
    expect(r.points).toEqual([{x: 100, y: 100}]);
    expect(r.circle).toEqual({centre: {x: 960, y: 1024}, radius: 900});
  });
  it('carries a lone large circle on the error result, with the panels', () => {
    const r = readMarks([circle(960, 1024, 900), rect(0, 0, 500, 500)]);
    expect(r.kind).toBe('error');
    expect(r.kind === 'error' && r.circle).toEqual({centre: {x: 960, y: 1024}, radius: 900});
    expect(r.kind === 'error' && r.panels).toEqual([{left: 0, top: 0, right: 500, bottom: 500}]);
  });
  it('takes the largest of several large circles, and has no circle field without one', () => {
    const r = ok(readMarks([circle(1, 1, 300), circle(5, 5, 600), circle(100, 100, 30)]));
    expect(r.circle).toEqual({centre: {x: 5, y: 5}, radius: 600});
    expect(ok(readMarks([circle(100, 100, 30)]))).not.toHaveProperty('circle');
  });
  it('combines circles with a line pair', () => {
    const r = ok(readMarks([circle(100, 100, 30), line(0, 0, 100, 100), line(100, 0, 0, 100)]));
    expect(r.points).toHaveLength(2);
  });
});

describe('readMarks: panels', () => {
  it('returns a rectangle as a panel and not as points', () => {
    const r = ok(readMarks([circle(100, 100, 30), rect(10, 20, 600, 800)]));
    expect(r.points).toEqual([{x: 100, y: 100}]);
    expect(r.panels).toEqual([{left: 10, top: 20, right: 600, bottom: 800}]);
  });
  it('returns several panels sharing the same points', () => {
    const r = ok(readMarks([circle(100, 100, 30), rect(0, 0, 500, 500), rect(600, 0, 1100, 500)]));
    expect(r.panels).toHaveLength(2);
    expect(r.points).toHaveLength(1);
  });
  it('uses the bounding box of a tilted four-corner polygon', () => {
    const tilted: MarkShape = {
      type: 'GEO_polygon',
      points: [
        {x: 50, y: 0},
        {x: 100, y: 50},
        {x: 50, y: 100},
        {x: 0, y: 50},
      ],
    };
    expect(ok(readMarks([circle(1, 1, 1), tilted])).panels).toEqual([{left: 0, top: 0, right: 100, bottom: 100}]);
  });
  it('ignores polygons that do not have four corners', () => {
    const tri: MarkShape = {type: 'GEO_polygon', points: [{x: 0, y: 0}, {x: 5, y: 0}, {x: 0, y: 5}]};
    expect(ok(readMarks([circle(1, 1, 1), tri])).panels).toEqual([]);
  });
});

// A frame drawn as four lines, with a small overshoot or gap at each corner.
const frame = (l: number, tp: number, r: number, b: number, slip = 0): MarkShape[] => [
  line(l - slip, tp, r + slip, tp),
  line(r, tp - slip, r, b + slip),
  line(r + slip, b, l - slip, b),
  line(l, b + slip, l, tp - slip),
];
const xMark = (x: number, y: number, h = 40): MarkShape[] => [line(x - h, y - h, x + h, y + h), line(x - h, y + h, x + h, y - h)];

describe('readMarks: X marks and frames from lines', () => {
  it('reads one X as one point', () => {
    const r = ok(readMarks(xMark(960, 1200)));
    expect(r.points).toHaveLength(1);
    expect(r.points[0].x).toBeCloseTo(960);
    expect(r.points[0].y).toBeCloseTo(1200);
    expect(r.panels).toEqual([]);
  });
  it('reads two X marks as two points', () => {
    const r = ok(readMarks([...xMark(300, 1000), ...xMark(1600, 1010)]));
    expect(r.points).toHaveLength(2);
  });
  it('reads an X plus a far crossing pair as two points', () => {
    const a = line(0, -3000 + 8000 * 0.5, 1000, -3000 + 9000 * 0.5);
    const b = line(0, -3000 + 8000 * 0.3, 1000, -3000 + 9000 * 0.3);
    const r = ok(readMarks([...xMark(960, 1200), a, b]));
    expect(r.points).toHaveLength(2);
    expect(r.points[0].x).toBeCloseTo(960);
    expect(r.points[1].x).toBeCloseTo(-8000, 3);
  });
  it('does not read two short lines that miss each other as an X, but as a crossing off their lengths', () => {
    const r = ok(readMarks([line(0, 0, 100, 0), line(300, -50, 300, 50)]));
    expect(r.points).toEqual([{x: 300, y: 0}]);
  });
  it('does not read two long lines that cross as an X, but as a far-or-near crossing', () => {
    const long = X_MAX_LINE_LENGTH + 100;
    const r = ok(readMarks([line(0, 0, long, long), line(long, 0, 0, long)]));
    expect(r.points).toHaveLength(1);
  });
  it('reads one frame as one panel', () => {
    const r = ok(readMarks([...frame(100, 200, 900, 1000), ...xMark(500, 600)]));
    expect(r.panels).toEqual([{left: 100, top: 200, right: 900, bottom: 1000}]);
    expect(r.points).toHaveLength(1);
  });
  it('reads a frame whose corners overshoot or fall short by a small gap', () => {
    const r = ok(readMarks([...frame(100, 200, 900, 1000, FRAME_CORNER_GAP / 2), ...xMark(500, 600)]));
    expect(r.panels).toHaveLength(1);
    expect(r.panels[0].left).toBeCloseTo(100 - FRAME_CORNER_GAP / 2);
  });
  it('reads two frames as two panels', () => {
    const r = ok(readMarks([...frame(100, 200, 900, 1000), ...frame(1000, 200, 1800, 1000), ...xMark(500, 600)]));
    expect(r.panels).toHaveLength(2);
  });
  it('keeps a frame separate from horizon lines', () => {
    const r = ok(readMarks([...frame(100, 200, 900, 1000), line(0, 1500, 1900, 1510), line(0, 2400, 1000, 1400), line(1900, 2400, 900, 1400)]));
    expect(r.panels).toHaveLength(1);
    expect(r.points).toHaveLength(2);
  });
  it('reads an X inside a frame as a point, not as part of the frame', () => {
    const r = ok(readMarks([...xMark(500, 600, 100), ...frame(100, 200, 900, 1000)]));
    expect(r.panels).toEqual([{left: 100, top: 200, right: 900, bottom: 1000}]);
    expect(r.points).toHaveLength(1);
    expect(r.points[0].x).toBeCloseTo(500);
  });
  it('does not read four lines that do not close as a frame', () => {
    const r = readMarks([line(100, 200, 900, 200), line(900, 200, 900, 1000), line(100, 1000, 900, 1000), line(100, 400, 100, 800)]);
    // Read as lines, not as a frame: no panel.
    expect(r.kind === 'ok' && r.panels).toEqual([]);
  });
});

describe('readMarks: plugin guides', () => {
  it('ignores width 100 in colours 157 and 201', () => {
    const dark = line(0, 0, 100, 100, {penWidth: 100, penColor: 157});
    const light = line(100, 0, 0, 100, {penWidth: 100, penColor: 201});
    expect(isPluginGuide(dark)).toBe(true);
    expect(isPluginGuide(handDrawn)).toBe(false);
    const r = ok(readMarks([dark, light, circle(300, 300, 20)]));
    expect(r.points).toEqual([{x: 300, y: 300}]);
  });
  it('ignores black width 100 lines too, since black is a guide colour', () => {
    const black = line(0, 0, 100, 100, {penWidth: 100, penColor: 0});
    expect(isPluginGuide(black)).toBe(true);
    expect(readMarks([black, circle(300, 300, 20)]).kind).toBe('ok');
  });
  it('recognises the thick horizon in every guide colour, so redrawing removes it and it is never read as a mark', () => {
    for (const penColor of [0, 157, 201]) {
      const horizon = line(0, 500, 1900, 500, {penWidth: HORIZON_WIDTH_THICK, penColor});
      expect(isPluginGuide(horizon)).toBe(true);
      const r = ok(readMarks([horizon, circle(300, 300, 20)]));
      expect(r.points).toEqual([{x: 300, y: 300}]);
    }
  });
  it('keeps other widths and other colours as marks', () => {
    expect(isPluginGuide(line(0, 0, 1, 1, {penWidth: 100, penColor: 254}))).toBe(false);
    expect(isPluginGuide(line(0, 0, 1, 1, {penWidth: 920, penColor: 0}))).toBe(false);
    expect(isPluginGuide(line(0, 0, 1, 1, {penWidth: 300, penColor: 157}))).toBe(false);
  });
});

describe('readMarks: loose lines are not paired by guessing', () => {
  const horizon = line(0, 1000, 1900, 1005);
  const crossA = line(300, 2200, 900, 700);
  const crossB = line(1600, 2200, 1100, 700);
  // Four lines far from the horizon, from the two crossing lines and from each other: none forms an X, a loop or a crossing.
  const loose = [line(20, 1500, 200, 1700), line(20, 2000, 250, 2300), line(1700, 1400, 1850, 1700), line(1750, 2000, 1900, 2400)];
  it("reads Edwin's seven lines as the horizon's two points and counts four left out", () => {
    const r = ok(readMarks([horizon, crossA, loose[0], crossB, loose[1], loose[2], loose[3]]));
    expect(r.points).toHaveLength(2);
    expect(r.leftOut).toBe(4);
    expect(r.boxes).toEqual([]);
  });
  it('picks the horizon that lines cross, not just the flattest line', () => {
    const flatLoose = line(100, 2500, 600, 2500);
    const r = ok(readMarks([flatLoose, line(0, 1000, 1900, 1100), crossA, crossB]));
    expect(r.points).toHaveLength(2);
    expect(r.leftOut).toBe(1);
  });
  it('gives an error, not a list of readings, when no line crosses a horizon', () => {
    const r = readMarks(loose);
    expect(r.kind).toBe('error');
    expect(r.kind === 'error' && r.message).toMatch(/box/);
  });
  it('does not pair steep lines into a point beside a horizon and a crossing line', () => {
    const steepL = line(700, 2400, 760, 1400);
    const steepR = line(1200, 2400, 1140, 1400);
    const r = ok(readMarks([horizon, crossA, steepL, steepR]));
    expect(r.points).toHaveLength(1);
    expect(r.leftOut).toBe(2);
  });
  it('refuses many steep lines with no horizon', () => {
    const lines = [0, 1, 2, 3, 4].map(i => line(100 * i, 2000, 100 * i + 50 * i, 0));
    expect(readMarks(lines).kind).toBe('error');
  });
  it('reports a stray line beside an X as left out', () => {
    const r = ok(readMarks([...xMark(960, 1200), line(100, 100, 400, 150)]));
    expect(r.points).toHaveLength(1);
    expect(r.leftOut).toBe(1);
  });
});

// Boxes drawn in perspective. A box edge is a line between two corners; hand-drawn ends miss by a few pixels.
const P = (x: number, y: number): Point => ({x, y});
/** The point where the line from p through q meets the line from r through s. */
const meet = (p: Point, q: Point, r: Point, s: Point): Point => crossing({a: p, b: q}, {a: r, b: s}) as Point;
/** Four lines around the corners in order, each end moved a few pixels by a fixed pattern. */
const loop = (corners: Point[], wobble = 0): MarkShape[] =>
  corners.map((c, i) => {
    const d = corners[(i + 1) % corners.length];
    const w = (k: number) => (((i * 7 + k * 3) % 5) - 2) * wobble;
    return line(c.x + w(1), c.y + w(2), d.x + w(3), d.y + w(4));
  });
const near = (p: Point, q: Point, within: number) => Math.hypot(p.x - q.x, p.y - q.y) <= within;

describe('readMarks: boxes drawn in perspective', () => {
  const left = P(-3000, 1000);
  const right = P(5000, 1000);
  // One slanted face: two sides run toward the left point, two toward the right point.
  const face = (): Point[] => {
    const a = meet(left, P(600, 800), right, P(600, 800)); // = (600, 800)
    const b = meet(left, P(600, 800), right, P(900, 1500));
    const c = meet(left, P(900, 1500), right, P(900, 1500));
    const d = meet(left, P(900, 1500), right, P(600, 800));
    return [a, b, c, d];
  };
  const has = (pts: Point[], target: Point, within: number) => pts.some(p => near(p, target, within));

  it('reads one slanted face as two vanishing points', () => {
    const r = ok(readMarks(loop(face())));
    expect(r.panels).toEqual([]);
    expect(r.points).toHaveLength(2);
    expect(r.boxes).toHaveLength(1);
    expect(has(r.points, left, 1)).toBe(true);
    expect(has(r.points, right, 1)).toBe(true);
  });
  it('reads the same face with hand-drawn ends a few pixels apart', () => {
    const r = ok(readMarks(loop(face(), 2)));
    expect(r.points).toHaveLength(2);
    expect(has(r.points, left, 400)).toBe(true);
    expect(has(r.points, right, 400)).toBe(true);
  });
  it('does not read the face as a panel, even in another order', () => {
    const r = ok(readMarks(loop(face()).reverse()));
    expect(r.panels).toEqual([]);
    expect(r.points).toHaveLength(2);
  });

  // The front of a one-point box is a level rectangle; the left wall shares its left edge and recedes to a point.
  const centre = P(650, 825);
  const oneFace = (): MarkShape[] => {
    const frontTL = P(400, 600);
    const frontTR = P(900, 600);
    const frontBR = P(900, 1000);
    const frontBL = P(400, 1000);
    const backTL = P(525, 712.5);
    const backBL = P(525, 912.5);
    return [
      line(frontTL.x, frontTL.y, frontTR.x, frontTR.y),
      line(frontTR.x, frontTR.y, frontBR.x, frontBR.y),
      line(frontBR.x, frontBR.y, frontBL.x, frontBL.y),
      line(frontBL.x, frontBL.y, frontTL.x, frontTL.y),
      line(frontTL.x, frontTL.y, backTL.x, backTL.y),
      line(backTL.x, backTL.y, backBL.x, backBL.y),
      line(backBL.x, backBL.y, frontBL.x, frontBL.y),
    ];
  };
  it('reads a level front with a receding wall as one vanishing point, and no panel', () => {
    const r = ok(readMarks(oneFace()));
    expect(r.panels).toEqual([]);
    expect(r.points).toHaveLength(1);
    expect(near(r.points[0], centre, 30)).toBe(true);
  });
  it('still reads a level rectangle on its own as a panel', () => {
    const r = ok(readMarks([...frame(100, 200, 900, 1000), ...xMark(500, 600)]));
    expect(r.panels).toHaveLength(1);
    expect(r.boxes).toEqual([]);
  });
  it('says a box with only parallel sides has no vanishing point', () => {
    const slantedBox = loop([P(100, 100), P(600, 200), P(700, 700), P(200, 600)]);
    const r = readMarks(slantedBox);
    expect(r.kind).toBe('error');
    expect(r.kind === 'error' && r.message).toMatch(/parallel/);
  });

  // A corner showing three faces: three lines meet at the corner and each pair of them bounds a face.
  const c3 = P(900, 1500);
  const p1 = P(-3000, 1000);
  const p2 = P(5000, 1000);
  const p3 = P(1000, -6000);
  const towards = (from: Point, to: Point, f: number) => P(from.x + (to.x - from.x) * f, from.y + (to.y - from.y) * f);
  const corner = (wobble: number): MarkShape[] => {
    const a1 = towards(c3, p1, 0.1);
    const a2 = towards(c3, p2, 0.1);
    const a3 = towards(c3, p3, 0.1);
    const d12 = meet(a1, p2, a2, p1);
    const d13 = meet(a1, p3, a3, p1);
    const d23 = meet(a2, p3, a3, p2);
    const all = [...loop([c3, a1, d12, a2], wobble), ...loop([c3, a1, d13, a3], wobble), ...loop([c3, a2, d23, a3], wobble)];
    // Each shared central line is drawn once, not once per face: drop a line whose ends sit where an earlier one's do (either way round).
    const same = (u: MarkShape, v: MarkShape) => {
      const [a, b] = u.points as Point[];
      const [c, e] = v.points as Point[];
      return (near(a, c, 12) && near(b, e, 12)) || (near(a, e, 12) && near(b, c, 12));
    };
    return all.filter((s, i) => all.findIndex(o => same(o, s)) === i);
  };
  it('reads a three-face corner as three vanishing points', () => {
    const shapes = corner(0);
    const r = ok(readMarks(shapes));
    expect(r.points).toHaveLength(3);
    expect(r.boxes).toHaveLength(1);
    for (const target of [p1, p2, p3]) {
      expect(has(r.points, target, 2)).toBe(true);
    }
  });
  it('reads the three-face corner with hand-drawn ends a few pixels apart', () => {
    const r = ok(readMarks(corner(2)));
    expect(r.points).toHaveLength(3);
    expect(has(r.points, p1, 600)).toBe(true);
    expect(has(r.points, p2, 600)).toBe(true);
    expect(has(r.points, p3, 1500)).toBe(true);
  });

  it('reads two separate boxes, turned differently, as four points', () => {
    // A second face far below the first, with its own pair of points.
    const l2 = P(-2500, 2000);
    const r2 = P(4500, 2600);
    const a = P(1300, 1800);
    const u = P(1500, 2500);
    const w = P(1500, 2900);
    const corners = [a, meet(l2, a, r2, w), meet(l2, u, r2, w), meet(l2, u, r2, a)];
    const r = ok(readMarks([...loop(face()), ...loop(corners)]));
    expect(r.boxes).toHaveLength(2);
    expect(r.points).toHaveLength(4);
    expect(has(r.points, left, 1)).toBe(true);
    expect(has(r.points, l2, 1)).toBe(true);
    expect(has(r.points, r2, 1)).toBe(true);
  });
  it('draws a box beside an X and a horizon with a crossing line', () => {
    const r = ok(readMarks([...loop(face()), ...xMark(1500, 300), line(0, 2300, 1900, 2310), line(0, 2500, 1000, 2200)]));
    expect(r.points).toHaveLength(2 + 1 + 1);
  });
});

describe('readMarks: any number of points', () => {
  it('reads a horizon and four flatter lines as four points', () => {
    const horizon = line(0, 1000, 1900, 1000);
    const flat = [line(0, 1800, 1000, 1000), line(1900, 1800, 900, 1000), line(0, 1500, 1700, 1000), line(1900, 1400, 400, 1000)].map(
      (l, i) => ({...l, points: l.points?.map(p => ({x: p.x + i, y: p.y}))}),
    );
    const r = readMarks([horizon, ...flat]);
    expect(r.kind === 'ok' && r.points.length).toBe(4);
  });
});

// TASK-0055: a "+" whose flatter bar leans sets the horizon's tilt for one point.
describe('readMarks: the tilt of a lone cross', () => {
  const deg = Math.PI / 180;
  /** A bar 200 px long through (x, y), leaning `lean` degrees on the page (y down: positive falls toward the right). */
  const bar = (x: number, y: number, lean: number, reversed = false): MarkShape => {
    const dx = 100 * Math.cos(lean * deg);
    const dy = 100 * Math.sin(lean * deg);
    return reversed ? line(x + dx, y + dy, x - dx, y - dy) : line(x - dx, y - dy, x + dx, y + dy);
  };
  /** A "+": a bar leaning `lean` degrees and a second bar at right angles to it. */
  const plus = (x: number, y: number, lean: number): MarkShape[] => [bar(x, y, lean), bar(x, y, lean + 90)];

  it('a bar leaning 15 degrees gives one point and a tilt of 15 degrees', () => {
    const r = ok(readMarks(plus(700, 900, 15)));
    expect(r.points).toHaveLength(1);
    expect(r.points[0].x).toBeCloseTo(700);
    expect(r.points[0].y).toBeCloseTo(900);
    expect(Math.abs((r.tilt as number) - 15 * deg)).toBeLessThan(0.5 * deg);
  });
  it('a bar leaning the other way gives a negative tilt', () => {
    const r = ok(readMarks(plus(700, 900, -15)));
    expect(Math.abs((r.tilt as number) + 15 * deg)).toBeLessThan(0.5 * deg);
  });
  it('a bar drawn right to left leans the same as one drawn left to right', () => {
    const r = ok(readMarks([bar(700, 900, 15, true), bar(700, 900, 105, true)]));
    expect(Math.abs((r.tilt as number) - 15 * deg)).toBeLessThan(0.5 * deg);
  });
  it('a bar at about 3 degrees gives 3 degrees, rounded to the whole degree', () => {
    const r = ok(readMarks(plus(700, 900, 3.2)));
    expect(r.tilt).toBeCloseTo(3 * deg, 10);
  });
  it('a level bar gives no tilt', () => {
    const r = ok(readMarks([line(600, 900, 800, 900), line(700, 800, 700, 1000)]));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
    expect('tilt' in r).toBe(false);
  });
  it('a bar whose ends differ by 1 px over 200 px (0.3 degrees, rounds to 0) gives no tilt', () => {
    const r = ok(readMarks([line(600, 900, 800, 901), line(700, 800, 700, 1000)]));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });
  it('the flatter bar sets the tilt, whichever bar was drawn first', () => {
    const r = ok(readMarks([bar(700, 900, 100), bar(700, 900, 10)]));
    expect(r.tilt).toBeCloseTo(10 * deg, 10);
  });
  it('a lean up to CROSS_TILT_MAX_DEG tilts; a steeper flatter bar is an X and gives no tilt', () => {
    expect(ok(readMarks(plus(700, 900, CROSS_TILT_MAX_DEG))).tilt).toBeCloseTo(CROSS_TILT_MAX_DEG * deg, 10);
    expect(ok(readMarks(plus(700, 900, CROSS_TILT_MAX_DEG + 1))).tilt).toBeUndefined();
  });
  it('an X with bars near 45 degrees gives no tilt', () => {
    expect(ok(readMarks(xMark(700, 900))).tilt).toBeUndefined();
    expect(ok(readMarks([bar(700, 900, 42), bar(700, 900, -48)])).tilt).toBeUndefined();
  });
  it('two crosses give no tilt, whatever their lean', () => {
    const r = ok(readMarks([...plus(400, 900, 12), ...plus(1200, 900, 12)]));
    expect(r.points).toHaveLength(2);
    expect(r.tilt).toBeUndefined();
  });
  it('a cross beside a small circle gives no tilt', () => {
    const r = ok(readMarks([...plus(400, 900, 12), circle(1200, 900, 20)]));
    expect(r.points).toHaveLength(2);
    expect(r.tilt).toBeUndefined();
  });
  it('a box gives no tilt', () => {
    const corners = [P(400, 600), P(900, 600), P(900, 1000), P(400, 1000), P(525, 712.5), P(525, 912.5)];
    const [tl, tr, br, bl, backTL, backBL] = corners;
    const r = ok(
      readMarks([
        line(tl.x, tl.y, tr.x, tr.y),
        line(tr.x, tr.y, br.x, br.y),
        line(br.x, br.y, bl.x, bl.y),
        line(bl.x, bl.y, tl.x, tl.y),
        line(tl.x, tl.y, backTL.x, backTL.y),
        line(backTL.x, backTL.y, backBL.x, backBL.y),
        line(backBL.x, backBL.y, bl.x, bl.y),
      ]),
    );
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });
  it('two long lines crossing give no tilt', () => {
    const r = ok(readMarks([line(100, 800, 1300, 1000), line(100, 1400, 1300, 600)]));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });
  it('a long bar leaning -5 degrees through a long upright bar gives one point and a tilt of -5 degrees (Edwin, 2026-12-15)', () => {
    const lean = -5 * deg;
    const h = line(700 - 142.5 * Math.cos(lean), 900 - 142.5 * Math.sin(lean), 700 + 142.5 * Math.cos(lean), 900 + 142.5 * Math.sin(lean));
    const r = ok(readMarks([h, line(705, 781, 695, 1019)]));
    expect(Math.hypot(142.5 * 2, 0)).toBeGreaterThan(X_MAX_LINE_LENGTH);
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeCloseTo(lean, 10);
  });
  it('a long level horizon with one long line across it keeps a level horizon', () => {
    const r = ok(readMarks([line(300, 900, 1500, 900), line(900, 500, 900, 1300)]));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });
  it('a long horizon with two lines across it still gives two points and no tilt', () => {
    const r = ok(readMarks([line(300, 900, 1500, 930), line(600, 500, 610, 1300), line(1200, 500, 1190, 1300)]));
    expect(r.points).toHaveLength(2);
    expect(r.tilt).toBeUndefined();
  });
  it('two long lines at 50 degrees to each other give no tilt', () => {
    const a = 50 * deg;
    const r = ok(readMarks([line(300, 900, 1500, 900), line(900 - 400 * Math.cos(a), 900 - 400 * Math.sin(a), 900 + 400 * Math.cos(a), 900 + 400 * Math.sin(a))]));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });
  it('two long lines near square that do not cross within their lengths give no tilt', () => {
    const r = ok(readMarks([line(300, 900, 1000, 940), line(1100, 500, 1105, 700)]));
    expect(r.points).toHaveLength(1);
    expect(r.tilt).toBeUndefined();
  });
  it('a long "+" whose flatter line leans more than CROSS_TILT_MAX_DEG gives no tilt', () => {
    const a = (CROSS_TILT_MAX_DEG + 5) * deg;
    const r = ok(readMarks([line(700 - 300 * Math.cos(a), 900 - 300 * Math.sin(a), 700 + 300 * Math.cos(a), 900 + 300 * Math.sin(a)), line(700 + 300 * Math.sin(a), 900 - 300 * Math.cos(a), 700 - 300 * Math.sin(a), 900 + 300 * Math.cos(a))]));
    expect(r.tilt).toBeUndefined();
  });
});
