/**
 * The panel finder on a real comic page, drawn by Edwin on the device on 2026-12-11 (TASK-0040). The strokes are the
 * page's elements as getElements returned them (numInPage order, colour, straight or freehand, thickness), saved in
 * fixtures/comic-page-strokes.json. The template is the 4-panel comic template, rebuilt from the page picture: four
 * boxes with 8 px lines, x 157 to 1834, 30 px apart.
 * On the page: the middle box is split by two straight dividers (x 804 and 856) with white cleaning the gutter's
 * template line; the bottom two boxes are joined by a wide white freehand stroke over the line between them, with
 * straight lines closing the side gaps. Two white straight lines (numInPage 294 and 296) were test cuts through panel
 * borders.
 */
import * as fs from 'fs';
import * as path from 'path';
import {CELL, PEN_UNITS_PER_PX, applyPageStrokes, floodFill, regionBounds, touchesAllEdges, type CellGrid, type PageStroke} from '../src/pixels';

type Saved = {order: number; white: boolean; straight: boolean; thickness: number; points: {x: number; y: number}[]};
const saved: Saved[] = JSON.parse(fs.readFileSync(path.join(__dirname, 'fixtures', 'comic-page-strokes.json'), 'utf8'));
const strokes = (skip: number[] = []): PageStroke[] =>
  saved
    .filter(s => !skip.includes(s.order))
    .map(s => ({points: s.points, white: s.white, order: s.order, straight: s.straight, widthPx: s.thickness / PEN_UNITS_PER_PX}));

const W = 1920;
const H = 2560;
function template(): CellGrid {
  const cols = W / CELL;
  const rows = H / CELL;
  const cells = new Uint8Array(cols * rows);
  const ink = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        cells[Math.floor(y / CELL) * cols + Math.floor(x / CELL)] = 1;
      }
    }
  };
  for (const [t, b] of [[84, 658], [688, 1262], [1292, 1866], [1896, 2470]]) {
    ink(157, t, 1834, t + 8);
    ink(157, b - 7, 1834, b);
    ink(157, t, 165, b);
    ink(1826, t, 1834, b);
  }
  return {cols, rows, cell: CELL, cells};
}
const panelAt = (walls: CellGrid, x: number, y: number) => {
  const region = floodFill(walls, {col: Math.floor(x / CELL), row: Math.floor(y / CELL)});
  return touchesAllEdges(region) ? 'open' : regionBounds(region);
};

describe("Edwin's comic page", () => {
  const TEST_CUTS = [294, 296];
  const {walls} = applyPageStrokes(template(), strokes(TEST_CUTS));

  it('the top box is its own panel', () => {
    expect(panelAt(walls, 1000, 300)).toEqual({left: 168, top: 96, right: 1824, bottom: 648});
  });

  it('the doubled divider splits the middle box into two panels, and the white in the gutter does not break through it', () => {
    const left = panelAt(walls, 480, 1000) as {left: number; right: number};
    const right = panelAt(walls, 1300, 1000) as {left: number; right: number};
    expect(left).toMatchObject({left: 168, top: 700, bottom: 1252});
    expect(left.right).toBeLessThan(804);
    expect(right).toMatchObject({top: 700, right: 1824, bottom: 1252});
    expect(right.left).toBeGreaterThan(856);
  });

  it('the wide white freehand stroke joins the bottom two boxes into one panel', () => {
    const joined = {left: 168, top: 1304, right: 1824, bottom: 2460};
    expect(panelAt(walls, 1000, 1500)).toEqual(joined);
    expect(panelAt(walls, 1000, 2100)).toEqual(joined);
  });

  it('a white straight line through a panel border opens that panel', () => {
    const cut = applyPageStrokes(template(), strokes()).walls;
    expect(panelAt(cut, 1000, 300)).toBe('open');
    expect(panelAt(cut, 1000, 2100)).toEqual({left: 168, top: 1304, right: 1824, bottom: 2460});
  });
});
