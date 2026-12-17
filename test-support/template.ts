/* eslint-disable no-bitwise -- the PNG checksum is defined in bit operations */
/**
 * A picture of the 4-panel comic template, built in code (FEAT-0011, TASK-0088). No picture from the tablet is kept in the repo.
 *
 * The boxes are the ones `__tests__/comic-page.test.ts` uses: four boxes with 8 px lines, x 157 to 1834, 30 px apart, on a
 * 1920 x 2560 page. The picture is 8-bit RGBA, white and opaque with black lines, the kind `parsePng` in `src/pixels.ts` accepts.
 */
import {deflate} from 'pako';

export const COMIC_PAGE = {width: 1920, height: 2560};
/** Each box: its top and bottom line, in page pixels (the lines are 8 px thick, inside these edges). */
export const COMIC_BOXES = [
  {top: 84, bottom: 658},
  {top: 688, bottom: 1262},
  {top: 1292, bottom: 1866},
  {top: 1896, bottom: 2470},
];
export const COMIC_LEFT = 157;
export const COMIC_RIGHT = 1834;
export const COMIC_LINE = 8;
/** What a box holds once its 8 px lines are taken away, as the plugin finds it (cells of 4 px): the panel's own rectangle. */
export const COMIC_PANELS = COMIC_BOXES.map(b => ({left: 168, top: b.top + 12, right: 1824, bottom: b.bottom - 10}));

const CRC_TABLE = (() => {
  const table: number[] = [];
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table.push(c >>> 0);
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (const b of bytes) {
    c = CRC_TABLE[(c ^ b) & 255] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) {
    out[4 + i] = type.charCodeAt(i);
  }
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** The picture's size and the rows, as an RGBA PNG (row filter 0, then the rows deflated). `isInk(x, y)` says where a pixel is black. */
export function encodePng(width: number, height: number, isInk: (x: number, y: number) => boolean): Uint8Array {
  const stride = width * 4;
  const raw = new Uint8Array(height * (stride + 1));
  raw.fill(255);
  for (let y = 0; y < height; y++) {
    const base = y * (stride + 1);
    raw[base] = 0;
    for (let x = 0; x < width; x++) {
      if (isInk(x, y)) {
        const i = base + 1 + x * 4;
        raw[i] = 0;
        raw[i + 1] = 0;
        raw[i + 2] = 0;
      }
    }
  }
  const header = new Uint8Array(13);
  const view = new DataView(header.buffer);
  view.setUint32(0, width);
  view.setUint32(4, height);
  header[8] = 8;
  header[9] = 6;
  const parts = [Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', deflate(raw)), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

/** The 4-panel comic template as a PNG. */
export function comicTemplatePng(): Uint8Array {
  const inLines = (x: number, y: number) =>
    COMIC_BOXES.some(({top, bottom}) => {
      if (y < top || y > bottom || x < COMIC_LEFT || x > COMIC_RIGHT) {
        return false;
      }
      return y <= top + COMIC_LINE || y >= bottom - COMIC_LINE + 1 || x <= COMIC_LEFT + COMIC_LINE || x >= COMIC_RIGHT - COMIC_LINE + 1;
    });
  return encodePng(COMIC_PAGE.width, COMIC_PAGE.height, inLines);
}
