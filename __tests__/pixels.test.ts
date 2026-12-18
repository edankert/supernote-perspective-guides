/* eslint-disable no-bitwise -- PNG headers and row filters are defined in bytes and bit operations */
import {
  CELL,
  applyPageStrokes,
  strokeGrowCells,
  growCells,
  pointInRegion,
  type PageStroke,
  cellOf,
  cutPolyline,
  cutSegment,
  fillInkIslands,
  floodFill,
  inkMapFromPng,
  inkMapFromRaw,
  isInkPixel,
  nearestEmptyCell,
  parsePng,
  unpackInkBits,
  rasterisePolylines,
  regionBounds,
  touchesAllEdges,
  type CellGrid,
} from '../src/pixels';
import {findPanel, wallsFromEntries} from '../src/panels';

describe('isInkPixel', () => {
  it('needs opaque and dark', () => {
    expect(isInkPixel(0, 0, 0, 255)).toBe(true);
    expect(isInkPixel(255, 255, 255, 255)).toBe(false);
    expect(isInkPixel(0, 0, 0, 0)).toBe(false);
    expect(isInkPixel(200, 200, 200, 255)).toBe(false);
    expect(isInkPixel(100, 100, 100, 255)).toBe(true);
  });
});

// ---- hand-made PNG data -------------------------------------------------------------------------------------

type Px = [number, number, number, number];
const paeth = (a: number, b: number, c: number) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
};

/** Filters one row the way a PNG encoder does, so the decoder can be checked against known pixels. */
function filterRow(filter: number, row: number[], prev: number[]): number[] {
  const out = [filter];
  row.forEach((v, i) => {
    const a = i >= 4 ? row[i - 4] : 0;
    const b = prev[i];
    const c = i >= 4 ? prev[i - 4] : 0;
    const pred = [0, a, b, (a + b) >> 1, paeth(a, b, c)][filter];
    out.push((v - pred) & 255);
  });
  return out;
}

/** rows of pixels, one filter type per row (cycled) */
function rawFor(pixels: Px[][], filters: number[]): Uint8Array {
  const bytes: number[] = [];
  let prev = new Array(pixels[0].length * 4).fill(0);
  pixels.forEach((row, y) => {
    const flat = row.flat();
    bytes.push(...filterRow(filters[y % filters.length], flat, prev));
    prev = flat;
  });
  return Uint8Array.from(bytes);
}

const K: Px = [0, 0, 0, 255];
const W: Px = [255, 255, 255, 255];
const G: Px = [90, 130, 40, 255];
const T: Px = [0, 0, 0, 0];

describe('inkMapFromRaw', () => {
  // 4 columns of pixels x 5 rows with cell 2: cells are 2 x 3.
  const pixels: Px[][] = [
    [K, W, W, W],
    [W, W, W, G],
    [W, W, T, W],
    [W, W, W, W],
    [W, K, W, W],
  ];
  for (const f of [0, 1, 2, 3, 4]) {
    it(`unfilters rows with filter type ${f}`, () => {
      const map = inkMapFromRaw(rawFor(pixels, [f]), 4, 5, 2);
      expect(map.cols).toBe(2);
      expect(map.rows).toBe(3);
      // cell (0,0) holds the black pixel, (1,0) the dark green one; the transparent pixel is no ink; (0,2) holds the black pixel at (1,4)
      expect(Array.from(map.cells)).toEqual([1, 1, 0, 0, 1, 0]);
    });
  }
  it('mixes all five filter types in one picture', () => {
    const map = inkMapFromRaw(rawFor(pixels, [0, 1, 2, 3, 4]), 4, 5, 2);
    expect(Array.from(map.cells)).toEqual([1, 1, 0, 0, 1, 0]);
  });
  it('rejects data that is too short or has an unknown filter', () => {
    expect(() => inkMapFromRaw(new Uint8Array(3), 4, 5, 2)).toThrow(/shorter/);
    const bad = rawFor(pixels, [0]);
    bad[0] = 9;
    expect(() => inkMapFromRaw(bad, 4, 5, 2)).toThrow(/unknown row filter/);
  });
});

function png(width: number, height: number, depth: number, colourType: number, idatPieces: Uint8Array[]): Uint8Array {
  const out: number[] = [137, 80, 78, 71, 13, 10, 26, 10];
  const chunk = (type: string, data: number[]) => {
    out.push((data.length >>> 24) & 255, (data.length >>> 16) & 255, (data.length >>> 8) & 255, data.length & 255);
    out.push(...[...type].map(c => c.charCodeAt(0)), ...data, 0, 0, 0, 0);
  };
  const u32 = (v: number) => [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
  chunk('IHDR', [...u32(width), ...u32(height), depth, colourType, 0, 0, 0]);
  idatPieces.forEach(p => chunk('IDAT', Array.from(p)));
  chunk('IEND', []);
  return Uint8Array.from(out);
}

describe('parsePng and inkMapFromPng', () => {
  const raw = rawFor([[K, W], [W, K]], [0]);
  it('joins IDAT chunks and reads the size', () => {
    const info = parsePng(png(2, 2, 8, 6, [raw.subarray(0, 5), raw.subarray(5)]));
    expect(info.width).toBe(2);
    expect(info.height).toBe(2);
    expect(Array.from(info.idat)).toEqual(Array.from(raw));
  });
  it('makes an ink map through the given inflate', () => {
    const map = inkMapFromPng(png(2, 2, 8, 6, [raw]), d => d, 1);
    expect(Array.from(map.cells)).toEqual([1, 0, 0, 1]);
    expect(map.width).toBe(2);
  });
  it('fails clearly on other kinds of PNG and on other files', () => {
    expect(() => parsePng(png(2, 2, 8, 2, [raw]))).toThrow(/8-bit RGBA/);
    expect(() => parsePng(png(2, 2, 16, 6, [raw]))).toThrow(/8-bit RGBA/);
    expect(() => parsePng(new Uint8Array(40))).toThrow(/not a PNG/);
  });
});

describe('unpackInkBits (the native decoder answer)', () => {
  /** What TemplateDecoderModule.kt does: cell i is bit (i % 8) of byte (i / 8), then base64. */
  const pack = (cells: Uint8Array) => {
    const bytes = new Uint8Array(Math.ceil(cells.length / 8));
    cells.forEach((v, i) => {
      if (v) {
        bytes[i >> 3] |= 1 << (i & 7);
      }
    });
    return Buffer.from(bytes).toString('base64');
  };
  it('gives the same cell grid as the JavaScript decode of the same picture', () => {
    // 11 x 7 pixels with cell 4 gives 3 x 2 cells: 6 cells, so the last byte is part used.
    const pixels: Px[][] = Array.from({length: 7}, (_, y) => Array.from({length: 11}, (__, x) => ((x * 3 + y * 5) % 7 === 0 ? K : W)));
    const js = inkMapFromRaw(rawFor(pixels, [0, 1, 2, 3, 4]), 11, 7, 4);
    const native = unpackInkBits(pack(js.cells), js.cols, js.rows, js.cell);
    expect(native).toEqual(js);
  });
  it('reads a page-sized grid whose size is not a multiple of 8', () => {
    const cols = 481;
    const rows = 641;
    const cells = new Uint8Array(cols * rows);
    for (let i = 0; i < cells.length; i += 3) {
      cells[i] = 1;
    }
    expect(unpackInkBits(pack(cells), cols, rows, 4).cells).toEqual(cells);
  });
  it('fails clearly when the bits are too short', () => {
    expect(() => unpackInkBits('AAAA', 100, 100, 4)).toThrow(/fewer cells/);
  });
});

// ---- cell grids -----------------------------------------------------------------------------------------------

/** '#' is ink. One character is one cell, and cell size 10 makes page maths easy. */
function grid(rows: string[], cell = 10): CellGrid {
  const cols = rows[0].length;
  const cells = new Uint8Array(cols * rows.length);
  rows.forEach((row, r) => [...row].forEach((ch, c) => (cells[r * cols + c] = ch === '#' ? 1 : 0)));
  return {cols, rows: rows.length, cell, cells};
}
const ascii = (g: CellGrid) =>
  Array.from({length: g.rows}, (_, r) => Array.from(g.cells.slice(r * g.cols, (r + 1) * g.cols)).join('')).join('/');

describe('cellOf', () => {
  const g = grid(['....', '....']);
  it('finds the cell and rejects points off the grid', () => {
    expect(cellOf(g, {x: 25, y: 5})).toEqual({col: 2, row: 0});
    expect(cellOf(g, {x: -1, y: 5})).toBeNull();
    expect(cellOf(g, {x: 5, y: 20})).toBeNull();
  });
});

describe('nearestEmptyCell and floodFill', () => {
  const two = grid(['#########', '#...#...#', '#...#...#', '#########']);
  it('keeps an empty start and moves an ink start to the nearest empty cell', () => {
    expect(nearestEmptyCell(two, {col: 2, row: 1})).toEqual({col: 2, row: 1});
    expect(nearestEmptyCell(two, {col: 4, row: 1})).toEqual({col: 3, row: 1});
    expect(nearestEmptyCell(grid(['###', '###']), {col: 1, row: 0}, 5)).toBeNull();
  });
  it('fills one box and stops at its walls', () => {
    const region = floodFill(two, {col: 1, row: 1});
    expect(ascii(region)).toBe('000000000/011100000/011100000/000000000');
    expect(regionBounds(region)).toEqual({left: 10, top: 10, right: 40, bottom: 30});
    expect(touchesAllEdges(region)).toBe(false);
  });
  it('does not leak through a diagonal border', () => {
    const g = grid(['..#....', '.#.....', '#......', '.......']);
    const diag = grid(['.#', '#.']);
    expect(g.cols).toBe(7);
    expect(ascii(floodFill(diag, {col: 0, row: 0}))).toBe('10/00');
  });
  it('a blank grid is one region that touches every edge', () => {
    const region = floodFill(grid(['....', '....']), {col: 0, row: 0});
    expect(touchesAllEdges(region)).toBe(true);
    expect(CELL).toBe(4);
  });
  it('an ink start gives an empty region', () => {
    expect(regionBounds(floodFill(two, {col: 0, row: 0}))).toBeNull();
  });
});

describe('fillInkIslands', () => {
  const panelOf = (rows: string[], col = 1, row = 1) => {
    const walls = grid(rows);
    return {walls, flooded: floodFill(walls, {col, row})};
  };
  const filled = (rows: string[], col = 1, row = 1) => {
    const {walls, flooded} = panelOf(rows, col, row);
    return ascii(fillInkIslands(flooded, walls));
  };
  it('adds a lone line inside the box to the panel', () => {
    const rows = ['#########', '#.......#', '#..###..#', '#.......#', '#########'];
    expect(ascii(panelOf(rows).flooded)).toBe('000000000/011111110/011000110/011111110/000000000');
    expect(filled(rows)).toBe('000000000/011111110/011111110/011111110/000000000');
  });
  it('adds an X inside the box, with the cells of its crossing', () => {
    const rows = ['#########', '#.......#', '#..#.#..#', '#...#...#', '#..#.#..#', '#.......#', '#########'];
    expect(filled(rows)).toBe('000000000/011111110/011111110/011111110/011111110/011111110/000000000');
  });
  it('leaves out a line that runs from the box edge into the box', () => {
    const rows = ['#########', '#.......#', '#.####..#', '#.......#', '#########'];
    // the line is not joined to the left wall here, so it is added; this one touches the wall:
    const touching = ['#########', '#.......#', '######..#', '#.......#', '#########'];
    expect(filled(rows)).toBe('000000000/011111110/011111110/011111110/000000000');
    const {walls, flooded} = panelOf(touching);
    expect(ascii(fillInkIslands(flooded, walls))).toBe(ascii(flooded));
  });
  it('leaves out a closed square inside the box, and its inside', () => {
    // The inside holds 9 empty cells; the shared rule (WEDGE_CELLS, TASK-0074) fills a patch with up to 4, so a square of one cell inside no longer counts as closed.
    const rows = ['###########', '#.........#', '#..#####..#', '#..#...#..#', '#..#...#..#', '#..#...#..#', '#..#####..#', '#.........#', '###########'];
    const {walls, flooded} = panelOf(rows);
    const result = fillInkIslands(flooded, walls);
    expect(ascii(result)).toBe(ascii(flooded));
    expect(result.cells[4 * walls.cols + 5]).toBe(0);
    expect(result.cells[3 * walls.cols + 4]).toBe(0);
  });
  it('fills a closed square whose inside holds no more than the wedge size (shared rule)', () => {
    const rows = ['#########', '#.......#', '#..###..#', '#..#.#..#', '#..###..#', '#.......#', '#########'];
    const {walls, flooded} = panelOf(rows);
    expect(ascii(fillInkIslands(flooded, walls))).toBe('000000000/011111110/011111110/011111110/011111110/011111110/000000000');
  });
  it('adds a diagonal line whole', () => {
    const rows = ['##########', '#........#', '#.#......#', '#..#.....#', '#...#....#', '#........#', '##########'];
    const {walls, flooded} = panelOf(rows);
    const result = fillInkIslands(flooded, walls);
    expect(ascii(result)).toBe('0000000000/0111111110/0111111110/0111111110/0111111110/0111111110/0000000000');
    expect(result.cells.filter(v => v === 1)).toHaveLength(40);
  });
  it('leaves out ink that touches the page edge', () => {
    const rows = ['#.........', '#.#####...', '#.#...#...', '#.#...#...', '#.#####...', '#.........'];
    const {walls, flooded} = panelOf(rows, 4, 2);
    expect(ascii(fillInkIslands(flooded, walls))).toBe(ascii(flooded));
    // the ink along the left edge is not part of the panel either
    expect(fillInkIslands(flooded, walls).cells[0]).toBe(0);
  });
  it('adds an X drawn at a shallow angle, with the empty cells next to its crossing', () => {
    // the flood fill moves up, down, left and right only, so no empty cell here is cut off from the panel
    const rows = [
      '###############',
      '#.............#',
      '#..#.......#..#',
      '#...###.###...#',
      '#......#......#',
      '#...###.###...#',
      '#..#.......#..#',
      '#.............#',
      '###############',
    ];
    const {walls, flooded} = panelOf(rows);
    const result = fillInkIslands(flooded, walls);
    expect(Math.min(...Array.from(result.cells.slice(walls.cols * 1 + 1, walls.cols * 1 + 14)))).toBe(1);
    expect(result.cells[4 * walls.cols + 7]).toBe(1);
  });
  it('does not change the grid it is given', () => {
    const {walls, flooded} = panelOf(['#####', '#.#.#', '#####']);
    const before = Array.from(flooded.cells);
    fillInkIslands(flooded, walls);
    expect(Array.from(flooded.cells)).toEqual(before);
  });
  it('lets cutSegment run the full length of a panel that holds a lone line', () => {
    const rows = ['######', '#....#', '#.##.#', '#....#', '######'];
    const {walls, flooded} = panelOf(rows);
    const vp = [{x: -500, y: 25}];
    const line = {a: {x: 0, y: 25}, b: {x: 60, y: 25}};
    const before = cutSegment(line, flooded, null, vp);
    expect(before!.b.x).toBeLessThan(30);
    const after = cutSegment(line, fillInkIslands(flooded, walls), null, vp);
    expect(after!.a.x).toBeLessThanOrEqual(11);
    expect(after!.b.x).toBeGreaterThanOrEqual(49);
  });
  it('still gives the panel from a closed shape of straight lines around the marks', () => {
    const walls = grid(['#######', '#.....#', '#.....#', '#######']);
    const flooded = floodFill(walls, {col: 3, row: 1});
    expect(regionBounds(fillInkIslands(flooded, walls))).toEqual({left: 10, top: 10, right: 60, bottom: 30});
  });
});

describe('rasterisePolylines', () => {
  it('marks every cell a stroke passes through', () => {
    const cells = rasterisePolylines([[{x: 5, y: 5}, {x: 35, y: 5}]], 5, 2, 10);
    expect(Array.from(cells)).toEqual([1, 1, 1, 1, 0, 0, 0, 0, 0, 0]);
  });
  it('marks a single-point stroke and ignores points off the grid', () => {
    const cells = rasterisePolylines([[{x: 12, y: 12}], [{x: -50, y: 5}, {x: -40, y: 5}]], 3, 3, 10);
    expect(Array.from(cells)).toEqual([0, 0, 0, 0, 1, 0, 0, 0, 0]);
  });
});

describe('cutSegment', () => {
  // one 40 x 20 box (cells 1..4 by 1..2) inside a 6 x 4 page of 10 px cells
  const g = grid(['######', '#....#', '#....#', '######']);
  const region = floodFill(g, {col: 1, row: 1});
  const vp = [{x: -500, y: 25}];
  it('starts where the line enters the box and stops at the wall', () => {
    const cut = cutSegment({a: {x: 0, y: 25}, b: {x: 60, y: 25}}, region, null, vp);
    expect(cut).not.toBeNull();
    expect(cut!.a.x).toBeGreaterThanOrEqual(10);
    expect(cut!.a.x).toBeLessThanOrEqual(11);
    expect(cut!.b.x).toBeLessThanOrEqual(50);
    expect(cut!.b.x).toBeGreaterThanOrEqual(49);
  });
  it('walks from the end nearer the vanishing point whichever way the segment is stored', () => {
    const cut = cutSegment({a: {x: 60, y: 25}, b: {x: 0, y: 25}}, region, null, vp);
    expect(cut!.a.x).toBeLessThanOrEqual(11);
    expect(cut!.b.x).toBeGreaterThanOrEqual(49);
  });
  it('stops at the first stroke it meets and keeps nothing beyond it', () => {
    const blocked = rasterisePolylines([[{x: 30, y: 10}, {x: 30, y: 30}]], 6, 4, 10);
    const cut = cutSegment({a: {x: 0, y: 25}, b: {x: 60, y: 25}}, region, blocked, vp);
    expect(cut!.b.x).toBeLessThan(30);
  });
  it('returns null for a line that misses the box', () => {
    expect(cutSegment({a: {x: 0, y: 55}, b: {x: 60, y: 55}}, region, null, vp)).toBeNull();
  });
  it('does not cross into the next box', () => {
    const two = floodFill(grid(['#########', '#...#...#', '#...#...#', '#########']), {col: 1, row: 1});
    const cut = cutSegment({a: {x: 0, y: 15}, b: {x: 90, y: 15}}, two, null, [{x: -400, y: 15}]);
    // The shared cut keeps a point on the far edge of the last column (cutColumn, TASK-0074), so the end is at 40 and no further.
    expect(cut!.b.x).toBeLessThanOrEqual(40);
  });
  it('does not slip through the corner between two cells that touch only at a point', () => {
    const l = floodFill(grid(['..', '.#']), {col: 0, row: 0});
    const cut = cutSegment({a: {x: 5, y: 15}, b: {x: 15, y: 5}}, l, null, [{x: -100, y: 100}]);
    expect(cut === null || cut.b.x <= 10).toBe(true);
  });
});

describe('cutPolyline', () => {
  const openGrid = (cols: number, rows: number, blocked: [number, number][] = []): CellGrid => {
    const cells = new Uint8Array(cols * rows).fill(1);
    for (const [c, r] of blocked) {
      cells[r * cols + c] = 0;
    }
    return {cols, rows, cell: 4, cells};
  };
  // a region 100 x 100 px (25 x 25 cells)
  const arc = (n: number) => Array.from({length: n}, (_, i) => ({x: 5 + (90 * i) / (n - 1), y: 50 + 20 * Math.sin((Math.PI * i) / (n - 1))}));
  it('keeps a curve that stays inside whole', () => {
    const out = cutPolyline(arc(33), openGrid(25, 25), null);
    expect(out).toHaveLength(1);
    expect(out[0]).toHaveLength(33);
  });
  it('splits a curve crossing a blocked band into two pieces', () => {
    const band: [number, number][] = [];
    for (let r = 0; r < 25; r++) {
      band.push([12, r], [13, r]);
    }
    const out = cutPolyline(arc(33), openGrid(25, 25, band), null);
    expect(out).toHaveLength(2);
    expect(out[0][0]).toEqual({x: 5, y: 50});
    expect(Math.max(...out[0].map(p => p.x))).toBeLessThan(48);
    expect(Math.min(...out[1].map(p => p.x))).toBeGreaterThan(52);
  });
  it('splits at a stroke in the blocked layer too', () => {
    const blocked = new Uint8Array(25 * 25);
    for (let r = 0; r < 25; r++) {
      blocked[r * 25 + 12] = 1;
    }
    expect(cutPolyline(arc(33), openGrid(25, 25), blocked)).toHaveLength(2);
  });
  it('drops a short stub', () => {
    const band: [number, number][] = [];
    for (let r = 0; r < 25; r++) {
      band.push([3, r]);
    }
    // the first piece is x 5 to 11 px wide: shorter than 20 px
    const out = cutPolyline(arc(33), openGrid(25, 25, band), null);
    expect(out).toHaveLength(1);
    expect(out[0][0].x).toBeGreaterThan(12);
  });
  it('drops the part outside the region and a curve that never enters it', () => {
    const out = cutPolyline([{x: -50, y: 50}, {x: 50, y: 50}], openGrid(25, 25), null);
    expect(out).toHaveLength(1);
    expect(out[0][0].x).toBeGreaterThanOrEqual(0);
    expect(cutPolyline([{x: -50, y: 50}, {x: -10, y: 50}], openGrid(25, 25), null)).toEqual([]);
  });
  it('cuts a straight two-point line the same way', () => {
    expect(cutPolyline([{x: 0, y: 50}, {x: 99, y: 50}], openGrid(25, 25), null)).toEqual([[{x: 0, y: 50}, {x: 99, y: 50}]]);
  });
});

// ---- the page as it looks: template ink, plus dark strokes, minus white (FEAT-0006) -------------------------------

/** A 60 x 40 cell page (240 x 160 px). A box outline in ink: columns 5 to 54, rows 5 to 34. A divider may join it at column 30. */
function boxPage(divider: boolean = false): CellGrid {
  const g: CellGrid = {cols: 60, rows: 40, cell: CELL, cells: new Uint8Array(60 * 40)};
  for (let c = 5; c <= 54; c++) {
    g.cells[5 * 60 + c] = 1;
    g.cells[34 * 60 + c] = 1;
  }
  for (let r = 5; r <= 34; r++) {
    g.cells[r * 60 + 5] = 1;
    g.cells[r * 60 + 54] = 1;
    if (divider) {
      g.cells[r * 60 + 30] = 1;
    }
  }
  return g;
}
const vline = (col: number, fromRow: number, toRow: number, white: boolean, order: number, straight = true): PageStroke => ({
  points: [
    {x: col * CELL + 2, y: fromRow * CELL + 2},
    {x: col * CELL + 2, y: toRow * CELL + 2},
  ],
  white,
  order,
  straight,
});
const panelFrom = (walls: CellGrid, col: number, row: number) => regionBounds(floodFill(walls, {col, row}));

describe('applyPageStrokes with layers (TASK-0075)', () => {
  const onLayer = (s: PageStroke, layer: number): PageStroke => ({...s, layer});

  it('white on an upper layer clears a lower layer\'s line, even when it was drawn first', () => {
    const dark = onLayer(vline(30, 4, 35, false, 9), 0);
    const white = onLayer(vline(30, 7, 32, true, 1), 1);
    const {walls} = applyPageStrokes(boxPage(), [white, dark]);
    expect(panelFrom(walls, 20, 20)!.right).toBe(54 * CELL);
  });

  it('white on a lower layer does not clear an upper layer\'s line, even when it was drawn last', () => {
    const white = onLayer(vline(30, 4, 35, true, 9), 0);
    const dark = onLayer(vline(30, 4, 35, false, 1), 1);
    const {walls} = applyPageStrokes(boxPage(), [dark, white]);
    expect(panelFrom(walls, 20, 20)!.right).toBeLessThanOrEqual(30 * CELL);
  });

  it('one layer gives the walls the strokes give with no layer set', () => {
    const list = [vline(30, 4, 35, false, 3), vline(30, 7, 32, true, 4)];
    const plain = applyPageStrokes(boxPage(), list).walls;
    const layered = applyPageStrokes(boxPage(), list.map(s => onLayer(s, 2))).walls;
    expect(Buffer.from(layered.cells).equals(Buffer.from(plain.cells))).toBe(true);
  });
});

describe('a panel from drawn lines alone (TASK-0075)', () => {
  const hline = (row: number, fromCol: number, toCol: number, order: number): PageStroke => ({
    points: [
      {x: fromCol * CELL + 2, y: row * CELL + 2},
      {x: toCol * CELL + 2, y: row * CELL + 2},
    ],
    white: false,
    order,
    straight: true,
  });
  const page = {width: 60 * CELL, height: 40 * CELL};
  const centre = {x: 20 * CELL, y: 20 * CELL};

  it('is found when four lines close a box', () => {
    const walls = wallsFromEntries(null, page, [hline(5, 5, 54, 1), hline(34, 5, 54, 2), vline(5, 5, 34, false, 3), vline(54, 5, 34, false, 4)].map((stroke, ref) => ({stroke, ref})), new Set());
    const found = findPanel(walls, centre);
    expect(found.kind).toBe('panel');
    if (found.kind === 'panel') {
      expect(found.bounds.left).toBeGreaterThan(5 * CELL);
      expect(found.bounds.right).toBeLessThan(54 * CELL + CELL);
    }
  });

  it('is not found when the lines leave the box open: the answer is the whole page', () => {
    const walls = wallsFromEntries(null, page, [hline(5, 5, 54, 1), hline(34, 5, 54, 2), vline(5, 5, 34, false, 3)].map((stroke, ref) => ({stroke, ref})), new Set());
    expect(findPanel(walls, centre)).toEqual({kind: 'none', reason: 'whole-page'});
  });
});

describe('applyPageStrokes', () => {
  it('leaves the template alone when there are no strokes', () => {
    const g = boxPage();
    const {walls} = applyPageStrokes(g, []);
    expect(Array.from(walls.cells)).toEqual(Array.from(g.cells));
    expect(panelFrom(walls, 20, 20)).toEqual({left: 6 * CELL, top: 6 * CELL, right: 54 * CELL, bottom: 34 * CELL});
  });

  it('a white stroke clears the template line under it, so two boxes merge into one panel', () => {
    const g = boxPage(true);
    expect(panelFrom(g, 20, 20)!.right).toBe(30 * CELL);
    const {walls} = applyPageStrokes(g, [vline(30, 7, 32, true, 1)]);
    expect(panelFrom(walls, 20, 20)).toEqual({left: 6 * CELL, top: 6 * CELL, right: 54 * CELL, bottom: 34 * CELL});
    expect(panelFrom(walls, 40, 20)).toEqual(panelFrom(walls, 20, 20));
  });

  it('a white stroke over part of a template line opens only that part, and the outer wall stays', () => {
    const g = boxPage(true);
    const {walls} = applyPageStrokes(g, [vline(30, 10, 20, true, 1)]);
    expect(panelFrom(walls, 20, 30)!.left).toBe(6 * CELL);
    expect(panelFrom(walls, 20, 30)!.right).toBe(54 * CELL);
    expect(walls.cells[34 * 60 + 30]).toBe(1);
  });

  it('a dark stroke adds a wall: a split box gives the half that holds the marks', () => {
    const g = boxPage();
    const strokes = [vline(30, 4, 35, false, 1)];
    const {walls} = applyPageStrokes(g, strokes);
    const left = panelFrom(walls, 20, 20)!;
    const right = panelFrom(walls, 45, 20)!;
    expect(left.left).toBe(6 * CELL);
    expect(left.right).toBeLessThanOrEqual(30 * CELL);
    expect(right.left).toBeGreaterThanOrEqual(31 * CELL);
    expect(right.right).toBe(54 * CELL);
  });

  it('a dark stroke one cell short of the template line still closes the panel; with no widening it leaks', () => {
    const g = boxPage();
    const stroke = [vline(30, 7, 35, false, 1)];
    expect(panelFrom(applyPageStrokes(g, stroke).walls, 20, 20)!.right).toBeLessThanOrEqual(30 * CELL);
    expect(panelFrom(applyPageStrokes(g, stroke, {dark: 0, white: 0}).walls, 20, 20)!.right).toBe(54 * CELL);
  });

  it('applies strokes in page order: white over an earlier dark stroke clears it', () => {
    const g = boxPage();
    const dark = vline(30, 4, 35, false, 3);
    const white = vline(30, 7, 32, true, 4);
    const {walls} = applyPageStrokes(g, [white, dark]);
    expect(panelFrom(walls, 20, 20)!.right).toBe(54 * CELL);
  });

  it('a dark stroke drawn after a white one stays a wall, whatever order they are listed in', () => {
    const g = boxPage();
    const white = vline(30, 4, 35, true, 3);
    const dark = vline(30, 4, 35, false, 4);
    const {walls} = applyPageStrokes(g, [dark, white]);
    expect(panelFrom(walls, 20, 20)!.right).toBeLessThanOrEqual(30 * CELL);
  });

  it('white trims the overshoot of a divider: only the trimmed part opens', () => {
    const g = boxPage();
    // Divider from row 10 down past the bottom wall to row 38; white covers rows 33 to 38 (outside the box).
    const divider = vline(30, 10, 38, false, 1);
    const trim = vline(30, 36, 39, true, 2);
    const {walls} = applyPageStrokes(g, [divider, trim]);
    expect(walls.cells[20 * 60 + 30]).toBe(1);
    expect(walls.cells[38 * 60 + 30]).toBe(0);
  });

  it('a dark freehand stroke is no panel edge', () => {
    const g = boxPage();
    const {walls} = applyPageStrokes(g, [vline(30, 4, 35, false, 1, false)]);
    expect(panelFrom(walls, 20, 20)).toEqual({left: 6 * CELL, top: 6 * CELL, right: 54 * CELL, bottom: 34 * CELL});
  });

  it('a freehand white stroke clears a template line, like a straight one', () => {
    const g = boxPage(true);
    const {walls} = applyPageStrokes(g, [vline(30, 7, 32, true, 1, false)]);
    expect(panelFrom(walls, 20, 20)!.right).toBe(54 * CELL);
  });

  it('a freehand white stroke clears an earlier straight divider', () => {
    const g = boxPage();
    const {walls} = applyPageStrokes(g, [vline(30, 4, 35, false, 1), vline(30, 7, 32, true, 2, false)]);
    expect(panelFrom(walls, 20, 20)!.right).toBe(54 * CELL);
  });

  it('a stroke of known width covers half its width each side: white rounded, dark rounded up and at least one cell', () => {
    const g = boxPage(true);
    // A white line 25 px wide (thickness 2400) drawn 8 px beside the template line still clears it; one 4 px wide does not.
    const beside = (widthPx: number): PageStroke => ({...vline(30, 10, 28, true, 1), points: [{x: 30 * CELL + 10, y: 10 * CELL}, {x: 30 * CELL + 10, y: 28 * CELL}], widthPx});
    expect(panelFrom(applyPageStrokes(g, [beside(25)]).walls, 20, 20)!.right).toBe(54 * CELL);
    expect(panelFrom(applyPageStrokes(g, [beside(4)]).walls, 20, 20)!.right).toBe(30 * CELL);
    expect(strokeGrowCells({...vline(1, 1, 2, false, 1), widthPx: 13}, CELL, {dark: 1, white: 1})).toBe(2);
    expect(strokeGrowCells({...vline(1, 1, 2, false, 1), widthPx: 2}, CELL, {dark: 1, white: 1})).toBe(1);
    expect(strokeGrowCells({...vline(1, 1, 2, true, 1), widthPx: 25}, CELL, {dark: 1, white: 1})).toBe(3);
    expect(strokeGrowCells(vline(1, 1, 2, true, 1), CELL, {dark: 1, white: 1})).toBe(1);
  });

  it('does not change the template grid it is given', () => {
    const g = boxPage();
    const before = Array.from(g.cells);
    applyPageStrokes(g, [vline(30, 4, 35, false, 1)]);
    expect(Array.from(g.cells)).toEqual(before);
  });
});

describe('growCells and pointInRegion', () => {
  it('growCells widens a set cell by n cells each side and stays on the grid', () => {
    const cells = new Uint8Array(25);
    cells[0] = 1;
    const out = growCells(cells, 5, 5, 1);
    expect(Array.from(out).filter(v => v === 1)).toHaveLength(4);
    expect(growCells(cells, 5, 5, 0)).toBe(cells);
  });

  it('pointInRegion accepts a point in or one cell beside the region', () => {
    const region = floodFill(boxPage(), {col: 20, row: 20});
    expect(pointInRegion(region, {x: 100, y: 100})).toBe(true);
    expect(pointInRegion(region, {x: 5 * CELL + 1, y: 100})).toBe(true);
    expect(pointInRegion(region, {x: 2 * CELL, y: 100})).toBe(false);
    expect(pointInRegion(region, {x: -5, y: 100})).toBe(false);
  });
});
