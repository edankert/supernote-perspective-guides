import {clipToPage, onePointFan} from '../src/perspective';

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
