/* eslint-disable no-bitwise -- PNG headers and row filters are defined in bytes and bit operations */
/**
 * Reading a picture of the page: PNG to an ink map, regions, and cutting guide lines against them. Pure; nothing here
 * imports sn-plugin-lib or a PNG library (the caller passes the inflate function, so tests need no zlib).
 * A cell grid divides the page into square cells of `cell` pixels; each cell holds 0 or 1.
 */
import type {Point, Rect, Segment} from './perspective';

export type CellGrid = {cols: number; rows: number; cell: number; cells: Uint8Array};

/** One cell per 4 x 4 pixels: fine enough to keep thin template lines, small enough to flood-fill quickly. */
export const CELL = 4;

/** Ink is a pixel that is opaque (alpha above 128) and dark (luminance below 128). */
export function isInkPixel(r: number, g: number, b: number, a: number): boolean {
  return a > 128 && 299 * r + 587 * g + 114 * b < 128000;
}

// ---- PNG to ink map -------------------------------------------------------------------------------------------

export type PngInfo = {width: number; height: number; idat: Uint8Array};

/** Reads the header and joins the IDAT chunks. Only 8-bit RGBA (colour type 6) with no interlacing is accepted. */
export function parsePng(bytes: Uint8Array): PngInfo {
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  if (bytes.length < 33 || sig.some((v, i) => bytes[i] !== v)) {
    throw new Error('The template picture is not a PNG file.');
  }
  const u32 = (o: number) => ((bytes[o] << 24) | (bytes[o + 1] << 16) | (bytes[o + 2] << 8) | bytes[o + 3]) >>> 0;
  let width = 0;
  let height = 0;
  const parts: Uint8Array[] = [];
  let total = 0;
  let o = 8;
  while (o + 8 <= bytes.length) {
    const len = u32(o);
    const type = String.fromCharCode(bytes[o + 4], bytes[o + 5], bytes[o + 6], bytes[o + 7]);
    const data = o + 8;
    if (type === 'IHDR') {
      width = u32(data);
      height = u32(data + 4);
      const depth = bytes[data + 8];
      const colourType = bytes[data + 9];
      const interlace = bytes[data + 12];
      if (depth !== 8 || colourType !== 6 || interlace !== 0) {
        throw new Error(
          `The template picture is a kind this plugin cannot read (bit depth ${depth}, colour type ${colourType}, interlace ${interlace}); it needs 8-bit RGBA.`,
        );
      }
    } else if (type === 'IDAT') {
      parts.push(bytes.subarray(data, data + len));
      total += len;
    } else if (type === 'IEND') {
      break;
    }
    o = data + len + 4;
  }
  if (!width || !height || parts.length === 0) {
    throw new Error('The template picture has no image data.');
  }
  const idat = new Uint8Array(total);
  let at = 0;
  for (const p of parts) {
    idat.set(p, at);
    at += p.length;
  }
  return {width, height, idat};
}

/**
 * Undoes the PNG row filters one row at a time and pools the pixels into cells, without keeping a copy of the picture.
 * `raw` is the inflated data: each row is a filter byte, then width x 4 bytes (RGBA).
 */
export function inkMapFromRaw(raw: Uint8Array, width: number, height: number, cell: number = CELL): CellGrid {
  const rowsDone = inkMapRows(raw, width, height, cell);
  let step = rowsDone.next();
  while (!step.done) {
    step = rowsDone.next();
  }
  return step.value;
}

/**
 * The same work as `inkMapFromRaw`, in blocks of `every` rows: after each block it yields the share of rows done (0 to
 * 1), so a caller can let the screen update between blocks. The returned value is the ink map.
 */
export function* inkMapRows(raw: Uint8Array, width: number, height: number, cell: number = CELL, every: number = 64): Generator<number, CellGrid, void> {
  const stride = width * 4;
  if (raw.length < height * (stride + 1)) {
    throw new Error('The template picture data is shorter than its size says.');
  }
  const cols = Math.ceil(width / cell);
  const rows = Math.ceil(height / cell);
  const cells = new Uint8Array(cols * rows);
  let prev = new Uint8Array(stride);
  let cur = new Uint8Array(stride);
  for (let y = 0; y < height; y++) {
    const base = y * (stride + 1);
    const filter = raw[base];
    const src = base + 1;
    switch (filter) {
      case 0:
        for (let i = 0; i < stride; i++) {
          cur[i] = raw[src + i];
        }
        break;
      case 1:
        for (let i = 0; i < stride; i++) {
          cur[i] = raw[src + i] + (i >= 4 ? cur[i - 4] : 0);
        }
        break;
      case 2:
        for (let i = 0; i < stride; i++) {
          cur[i] = raw[src + i] + prev[i];
        }
        break;
      case 3:
        for (let i = 0; i < stride; i++) {
          cur[i] = raw[src + i] + (((i >= 4 ? cur[i - 4] : 0) + prev[i]) >> 1);
        }
        break;
      case 4:
        for (let i = 0; i < stride; i++) {
          const a = i >= 4 ? cur[i - 4] : 0;
          const b = prev[i];
          const c = i >= 4 ? prev[i - 4] : 0;
          const p = a + b - c;
          const pa = Math.abs(p - a);
          const pb = Math.abs(p - b);
          const pc = Math.abs(p - c);
          cur[i] = raw[src + i] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
        }
        break;
      default:
        throw new Error('The template picture uses an unknown row filter: ' + filter);
    }
    const rowStart = Math.floor(y / cell) * cols;
    for (let x = 0, i = 0; x < width; x++, i += 4) {
      if (cur[i + 3] > 128 && 299 * cur[i] + 587 * cur[i + 1] + 114 * cur[i + 2] < 128000) {
        cells[rowStart + Math.floor(x / cell)] = 1;
      }
    }
    const t = prev;
    prev = cur;
    cur = t;
    if ((y + 1) % every === 0 && y + 1 < height) {
      yield (y + 1) / height;
    }
  }
  return {cols, rows, cell, cells};
}

/** PNG bytes to an ink map. `inflate` is a zlib inflate (pako's). Returns the picture's size with the map. */
export function inkMapFromPng(
  png: Uint8Array,
  inflate: (data: Uint8Array) => Uint8Array,
  cell: number = CELL,
): CellGrid & {width: number; height: number} {
  const info = parsePng(png);
  const raw = inflate(info.idat);
  return {...inkMapFromRaw(raw, info.width, info.height, cell), width: info.width, height: info.height};
}

// ---- Native decode result -----------------------------------------------------------------------------------

/**
 * Turns the native decoder's answer (android/app/src/main/java/com/perspectiveguides/TemplateDecoderModule.kt) into a
 * cell grid. `bits` is base64: cell i = row * cols + col is bit (i % 8) of byte (i / 8), from the lowest bit.
 */
export function unpackInkBits(bits: string, cols: number, rows: number, cell: number): CellGrid {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const lookup = new Int16Array(128).fill(-1);
  for (let i = 0; i < alphabet.length; i++) {
    lookup[alphabet.charCodeAt(i)] = i;
  }
  const need = Math.ceil((cols * rows) / 8);
  const bytes = new Uint8Array(need);
  let acc = 0;
  let nbits = 0;
  let at = 0;
  for (let i = 0; i < bits.length && at < need; i++) {
    const code = bits.charCodeAt(i);
    const v = code < 128 ? lookup[code] : -1;
    if (v < 0) {
      continue; // padding or a line break
    }
    acc = (acc << 6) | v;
    nbits += 6;
    if (nbits >= 8) {
      nbits -= 8;
      bytes[at++] = (acc >> nbits) & 0xff;
      acc &= (1 << nbits) - 1;
    }
  }
  if (at < need) {
    throw new Error('The native template decode returned fewer cells than its size says.');
  }
  const cells = new Uint8Array(cols * rows);
  for (let i = 0; i < cells.length; i++) {
    cells[i] = (bytes[i >> 3] >> (i & 7)) & 1;
  }
  return {cols, rows, cell, cells};
}

// ---- Regions ---------------------------------------------------------------------------------------------------

/** The cell holding a page point, or null when the point is off the grid. */
export function cellOf(grid: CellGrid, p: Point): {col: number; row: number} | null {
  const col = Math.floor(p.x / grid.cell);
  const row = Math.floor(p.y / grid.cell);
  return col < 0 || row < 0 || col >= grid.cols || row >= grid.rows ? null : {col, row};
}

/** The empty cell nearest the start (ring by ring), the start itself when it is empty; null when none lies within `maxRing`. */
export function nearestEmptyCell(
  grid: CellGrid,
  start: {col: number; row: number},
  maxRing: number = 60,
): {col: number; row: number} | null {
  const empty = (c: number, r: number) => c >= 0 && r >= 0 && c < grid.cols && r < grid.rows && grid.cells[r * grid.cols + c] === 0;
  if (empty(start.col, start.row)) {
    return start;
  }
  for (let ring = 1; ring <= maxRing; ring++) {
    let best: {col: number; row: number} | null = null;
    let bestD = Infinity;
    for (let dr = -ring; dr <= ring; dr++) {
      for (let dc = -ring; dc <= ring; dc++) {
        if (Math.max(Math.abs(dc), Math.abs(dr)) !== ring) {
          continue;
        }
        const c = start.col + dc;
        const r = start.row + dr;
        const dist = dc * dc + dr * dr;
        if (dist < bestD && empty(c, r)) {
          best = {col: c, row: r};
          bestD = dist;
        }
      }
    }
    if (best) {
      return best;
    }
  }
  return null;
}

/** Every empty cell reachable from the start without crossing ink (4-way). The result holds 1 for cells in the region. */
export function floodFill(grid: CellGrid, start: {col: number; row: number}): CellGrid {
  const region = new Uint8Array(grid.cells.length);
  const begin = start.row * grid.cols + start.col;
  if (grid.cells[begin] !== 0) {
    return {...grid, cells: region};
  }
  const stack = new Int32Array(grid.cells.length);
  let top = 0;
  stack[top++] = begin;
  region[begin] = 1;
  while (top > 0) {
    const at = stack[--top];
    const c = at % grid.cols;
    const r = (at - c) / grid.cols;
    if (c > 0 && grid.cells[at - 1] === 0 && region[at - 1] === 0) {
      region[at - 1] = 1;
      stack[top++] = at - 1;
    }
    if (c < grid.cols - 1 && grid.cells[at + 1] === 0 && region[at + 1] === 0) {
      region[at + 1] = 1;
      stack[top++] = at + 1;
    }
    if (r > 0 && grid.cells[at - grid.cols] === 0 && region[at - grid.cols] === 0) {
      region[at - grid.cols] = 1;
      stack[top++] = at - grid.cols;
    }
    if (r < grid.rows - 1 && grid.cells[at + grid.cols] === 0 && region[at + grid.cols] === 0) {
      region[at + grid.cols] = 1;
      stack[top++] = at + grid.cols;
    }
  }
  return {...grid, cells: region};
}

/**
 * Adds to the panel every patch of ink inside it that closes nothing off, so a lone line or an X drawn in a panel no longer
 * cuts the guides (ISS-0007). The cells outside the region are grouped into patches, joined at corners as well as sides, so a
 * diagonal line is one patch. A patch is added when it holds only ink and does not touch the page's edge. A patch with an
 * empty cell encloses an area (a window, an inset panel) and stays out; a patch at the page's edge is the outside of the
 * panel; a line that touches the panel's wall joins the wall's patch and stays out with it. Gives a new grid.
 */
export function fillInkIslands(region: CellGrid, walls: CellGrid): CellGrid {
  const {cols, rows} = region;
  const out = new Uint8Array(region.cells);
  const seen = new Uint8Array(region.cells.length);
  const stack = new Int32Array(region.cells.length);
  const patch = new Int32Array(region.cells.length);
  for (let start = 0; start < region.cells.length; start++) {
    if (region.cells[start] === 1 || seen[start] === 1) {
      continue;
    }
    let top = 0;
    let size = 0;
    let fillable = true;
    stack[top++] = start;
    seen[start] = 1;
    while (top > 0) {
      const at = stack[--top];
      patch[size++] = at;
      const c = at % cols;
      const r = (at - c) / cols;
      if (walls.cells[at] === 0 || c === 0 || r === 0 || c === cols - 1 || r === rows - 1) {
        fillable = false;
      }
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nc = c + dc;
          const nr = r + dr;
          if ((dc === 0 && dr === 0) || nc < 0 || nr < 0 || nc >= cols || nr >= rows) {
            continue;
          }
          const n = nr * cols + nc;
          if (region.cells[n] === 0 && seen[n] === 0) {
            seen[n] = 1;
            stack[top++] = n;
          }
        }
      }
    }
    if (fillable) {
      for (let i = 0; i < size; i++) {
        out[patch[i]] = 1;
      }
    }
  }
  return {...region, cells: out};
}

/** True when the region reaches all four edges of the page, as the whole of a blank template does: there is no box. */
export function touchesAllEdges(region: CellGrid): boolean {
  let top = false;
  let bottom = false;
  let left = false;
  let right = false;
  for (let c = 0; c < region.cols; c++) {
    top = top || region.cells[c] === 1;
    bottom = bottom || region.cells[(region.rows - 1) * region.cols + c] === 1;
  }
  for (let r = 0; r < region.rows; r++) {
    left = left || region.cells[r * region.cols] === 1;
    right = right || region.cells[r * region.cols + region.cols - 1] === 1;
  }
  return top && bottom && left && right;
}

/** The smallest rectangle, in page pixels, that holds every cell of the region; null for an empty region. */
export function regionBounds(region: CellGrid): Rect | null {
  let minC = Infinity;
  let maxC = -1;
  let minR = Infinity;
  let maxR = -1;
  for (let i = 0; i < region.cells.length; i++) {
    if (region.cells[i] === 1) {
      const c = i % region.cols;
      const r = (i - c) / region.cols;
      minC = Math.min(minC, c);
      maxC = Math.max(maxC, c);
      minR = Math.min(minR, r);
      maxR = Math.max(maxR, r);
    }
  }
  if (maxC < 0) {
    return null;
  }
  return {left: minC * region.cell, top: minR * region.cell, right: (maxC + 1) * region.cell, bottom: (maxR + 1) * region.cell};
}

// ---- Obstacles and cutting -------------------------------------------------------------------------------------

/** Marks the cells that polylines pass through (stroke points, joined by straight runs). Returns 1 for a touched cell. */
export function rasterisePolylines(lines: Point[][], cols: number, rows: number, cell: number): Uint8Array {
  const out = new Uint8Array(cols * rows);
  const mark = (p: Point) => {
    const c = Math.floor(p.x / cell);
    const r = Math.floor(p.y / cell);
    if (c >= 0 && r >= 0 && c < cols && r < rows) {
      out[r * cols + c] = 1;
    }
  };
  for (const line of lines) {
    if (line.length === 1) {
      mark(line[0]);
    }
    for (let i = 1; i < line.length; i++) {
      const p = line[i - 1];
      const q = line[i];
      const steps = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / (cell / 2)));
      for (let s = 0; s <= steps; s++) {
        mark({x: p.x + ((q.x - p.x) * s) / steps, y: p.y + ((q.y - p.y) * s) / steps});
      }
    }
  }
  return out;
}

// ---- Strokes on the page: walls added, walls cleared ------------------------------------------------------------

/**
 * One stroke or straight line on the page: its points, whether it is white (colour 254), and its drawing order. `straight` is true for a straight line (a geometry element), false for a freehand stroke.
 * `widthPx` is the stroke's drawn width in page pixels, when known (from the element's `thickness`, see PEN_UNITS_PER_PX).
 */
export type PageStroke = {points: Point[]; white: boolean; order: number; straight: boolean; widthPx?: number};

/**
 * An element's `thickness` divided by this gives its drawn width in page pixels. Measured on the device on 2026-12-11
 * (TASK-0040): thickness 1200 drew 13 px, 2400 cut a 25 px gap; the template's lines were 8 px.
 */
export const PEN_UNITS_PER_PX = 96;

/** A white stroke of unknown width is widened by this many cells each side. A stroke whose width is known covers half its width each side, rounded to whole cells. */
export const WHITE_GROW_CELLS = 1;
/**
 * A dark stroke is widened by at least this many cells each side, so a divider that stops a cell short of a template line
 * still closes the panel (FEAT-0006, open question 2, option a). A wider stroke covers half its width each side, rounded up.
 */
export const DARK_GROW_CELLS = 1;

/** How many cells a stroke covers each side of its centre line. */
export function strokeGrowCells(s: PageStroke, cell: number, grow: {dark: number; white: number}): number {
  if (s.widthPx === undefined || !(s.widthPx > 0)) {
    return s.white ? grow.white : grow.dark;
  }
  const half = s.widthPx / 2 / cell;
  return s.white ? Math.round(half) : Math.max(grow.dark, Math.ceil(half));
}

/** The cells within `n` cells (a square) of any set cell. */
export function growCells(cells: Uint8Array, cols: number, rows: number, n: number): Uint8Array {
  if (n <= 0) {
    return cells;
  }
  const out = new Uint8Array(cells.length);
  for (let i = 0; i < cells.length; i++) {
    if (cells[i] !== 1) {
      continue;
    }
    const c = i % cols;
    const r = (i - c) / cols;
    for (let dr = -n; dr <= n; dr++) {
      for (let dc = -n; dc <= n; dc++) {
        const cc = c + dc;
        const rr = r + dr;
        if (cc >= 0 && rr >= 0 && cc < cols && rr < rows) {
          out[rr * cols + cc] = 1;
        }
      }
    }
  }
  return out;
}

/**
 * The page as it looks, as walls. Starts from the template's ink, then applies the strokes in the order they were drawn
 * (`order`, the element's numInPage; ties keep the given order). A dark straight line adds a wall; a dark freehand stroke
 * never does, because panel lines are always straight lines (Edwin, 2026-12-11) and a drawing inside a panel must not cut
 * it short. A white stroke, freehand or straight, clears every cell it covers, whether template ink or an earlier dark
 * stroke. `walls` is the result. The template grid is not changed.
 */
export function applyPageStrokes(
  template: CellGrid,
  strokes: PageStroke[],
  grow: {dark: number; white: number} = {dark: DARK_GROW_CELLS, white: WHITE_GROW_CELLS},
): {walls: CellGrid} {
  const walls = new Uint8Array(template.cells);
  const {cols, rows, cell} = template;
  // Each stroke paints only the cells near its own path: building a whole-page grid per stroke took 2.4 s on the
  // device for Edwin's page (TASK-0044). `seen` stops a cell on the path being painted twice for one stroke.
  const seen = new Int32Array(cols * rows);
  const ordered = strokes.map((s, i) => ({s, i})).sort((a, b) => a.s.order - b.s.order || a.i - b.i);
  let stamp = 0;
  for (const {s} of ordered) {
    if (!s.white && !s.straight) {
      continue; // A dark freehand stroke adds nothing.
    }
    stamp++;
    const value = s.white ? 0 : 1;
    const n = Math.max(0, strokeGrowCells(s, cell, grow));
    const paint = (p: Point) => {
      const c = Math.floor(p.x / cell);
      const r = Math.floor(p.y / cell);
      if (c < 0 || r < 0 || c >= cols || r >= rows || seen[r * cols + c] === stamp) {
        return;
      }
      seen[r * cols + c] = stamp;
      const r0 = Math.max(0, r - n);
      const r1 = Math.min(rows - 1, r + n);
      const c0 = Math.max(0, c - n);
      const c1 = Math.min(cols - 1, c + n);
      for (let rr = r0; rr <= r1; rr++) {
        walls.fill(value, rr * cols + c0, rr * cols + c1 + 1);
      }
    };
    const pts = s.points;
    if (pts.length === 1) {
      paint(pts[0]);
    }
    for (let i = 1; i < pts.length; i++) {
      const p = pts[i - 1];
      const q = pts[i];
      const steps = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / (cell / 2)));
      for (let k = 0; k <= steps; k++) {
        paint({x: p.x + ((q.x - p.x) * k) / steps, y: p.y + ((q.y - p.y) * k) / steps});
      }
    }
  }
  return {walls: {...template, cells: walls}};
}

/** True when the page point, or a cell next to it, lies in the region. Used to decide which old guides belong to the panel. */
export function pointInRegion(region: CellGrid, p: Point): boolean {
  const at = cellOf(region, p);
  if (!at) {
    return false;
  }
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const c = at.col + dc;
      const r = at.row + dr;
      if (c >= 0 && r >= 0 && c < region.cols && r < region.rows && region.cells[r * region.cols + c] === 1) {
        return true;
      }
    }
  }
  return false;
}

/** A cut piece of a curve shorter than this many pixels is dropped. */
export const MIN_PIECE_PX = 20;

/** The length of a polyline in pixels. */
export function polylineLength(pts: Point[]): number {
  let n = 0;
  for (let i = 1; i < pts.length; i++) {
    n += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  }
  return n;
}

/**
 * Cuts a many-point line (a curve) to the parts inside the region. The line is walked one pair of points at a time, a
 * pixel at a time, with the same free-cell test as `cutSegment`. Where it meets a blocked cell or leaves the region it is
 * split, so a curve can come out as several pieces; each piece keeps the original points that lie inside it. Ends are
 * rounded to whole pixels, and pieces shorter than MIN_PIECE_PX are dropped.
 */
export function cutPolyline(line: Point[], region: CellGrid, blocked: Uint8Array | null): Point[][] {
  const free = (c: number, r: number) =>
    c >= 0 && r >= 0 && c < region.cols && r < region.rows && region.cells[r * region.cols + c] === 1 && !(blocked && blocked[r * region.cols + c] === 1);
  const pieces: Point[][] = [];
  let run: Point[] | null = null;
  let tail: Point | null = null;
  const close = () => {
    if (run && tail) {
      const last = run[run.length - 1];
      if (last.x !== tail.x || last.y !== tail.y) {
        run.push(tail);
      }
      pieces.push(run);
    }
    run = null;
    tail = null;
  };
  let pc = -1;
  let pr = -1;
  for (let i = 0; i + 1 < line.length; i++) {
    const s = line[i];
    const e = line[i + 1];
    const steps = Math.max(1, Math.ceil(Math.hypot(e.x - s.x, e.y - s.y)));
    for (let j = i === 0 ? 0 : 1; j <= steps; j++) {
      const p = {x: s.x + ((e.x - s.x) * j) / steps, y: s.y + ((e.y - s.y) * j) / steps};
      const c = Math.floor(p.x / region.cell);
      const r = Math.floor(p.y / region.cell);
      const ok = free(c, r) && (pc < 0 || c === pc || r === pr || (free(c, pr) && free(pc, r)));
      if (ok) {
        if (!run) {
          run = [p];
        } else if (j === steps) {
          run.push(p);
        }
        tail = p;
      } else {
        close();
      }
      pc = c;
      pr = r;
    }
  }
  close();
  const out: Point[][] = [];
  for (const piece of pieces) {
    const rounded: Point[] = [];
    for (const p of piece) {
      const q = {x: Math.round(p.x) + 0, y: Math.round(p.y) + 0};
      const last = rounded[rounded.length - 1];
      if (!last || last.x !== q.x || last.y !== q.y) {
        rounded.push(q);
      }
    }
    if (polylineLength(rounded) >= MIN_PIECE_PX) {
      out.push(rounded);
    }
  }
  return out;
}

/**
 * Cuts one guide line to the part inside the region. The line is walked from the end nearer to `from` (a vanishing
 * point): it starts where it first enters the region and stops at the first cell that is outside the region, or that
 * is in `blocked` (a stroke), or at a corner where both cells beside the step are not free. Returns null when it never
 * enters the region. Ends are rounded to whole pixels.
 */
export function cutSegment(seg: Segment, region: CellGrid, blocked: Uint8Array | null, from: Point[]): Segment | null {
  const dist = (p: Point) => Math.min(...from.map(f => Math.hypot(p.x - f.x, p.y - f.y)));
  const [s, e] = from.length > 0 && dist(seg.b) < dist(seg.a) ? [seg.b, seg.a] : [seg.a, seg.b];
  const length = Math.hypot(e.x - s.x, e.y - s.y);
  const steps = Math.max(1, Math.ceil(length));
  const free = (c: number, r: number) =>
    c >= 0 && r >= 0 && c < region.cols && r < region.rows && region.cells[r * region.cols + c] === 1 && !(blocked && blocked[r * region.cols + c] === 1);
  let first: Point | null = null;
  let last: Point | null = null;
  let pc = -1;
  let pr = -1;
  for (let i = 0; i <= steps; i++) {
    const p = {x: s.x + ((e.x - s.x) * i) / steps, y: s.y + ((e.y - s.y) * i) / steps};
    const c = Math.floor(p.x / region.cell);
    const r = Math.floor(p.y / region.cell);
    const ok = free(c, r) && (pc < 0 || c === pc || r === pr || (free(c, pr) && free(pc, r)));
    if (ok) {
      first = first ?? p;
      last = p;
    } else if (first) {
      break;
    }
    pc = c;
    pr = r;
  }
  if (!first || !last) {
    return null;
  }
  const round = (p: Point): Point => ({x: Math.round(p.x) + 0, y: Math.round(p.y) + 0});
  const a = round(first);
  const b = round(last);
  return a.x === b.x && a.y === b.y ? null : {a, b};
}
