/* eslint-disable no-bitwise -- the fixture holds packed bits and RGBA bytes */
/**
 * The checked-in fixture android/app/src/test/resources/ink-fixture.txt holds one small picture and the answer the
 * JavaScript gives for it (TASK-0102). Here the JavaScript must still give that answer; InkCellsTest.kt in the Android
 * project checks the Kotlin decoder against the same file. So a change to the ink rule or the bit order on either side
 * fails a test, and the two sides cannot drift apart without one of them failing.
 * To regenerate it after a deliberate change to the rule: UPDATE_INK_FIXTURE=1 npx jest __tests__/ink-fixture.test.ts
 */
import fs from 'fs';
import path from 'path';
import {inkMapFromRaw, unpackInkBits} from '../src/pixels';

const FIXTURE = path.join(__dirname, '..', 'android', 'app', 'src', 'test', 'resources', 'ink-fixture.txt');
const WIDTH = 61;
const HEIGHT = 27;
const CELL_SIZE = 4;

type Px = [number, number, number, number];
// Mostly paper, with every edge of the ink rule: alpha 128 / 129, grey 127 / 128, and a coloured pixel.
const PAPER: Px = [255, 255, 255, 255];
const EDGES: Px[] = [
  [0, 0, 0, 255],
  [0, 0, 0, 129],
  [0, 0, 0, 128],
  [127, 127, 127, 255],
  [128, 128, 128, 255],
  [90, 130, 40, 255],
  [200, 20, 20, 255],
  [0, 0, 0, 0],
];

/** The same pixels every run: a small linear congruential generator picks one in thirty pixels to be an edge case. */
function makePixels(): Px[] {
  let seed = 12345;
  const next = () => {
    seed = (Math.imul(seed, 1103515245) + 12345) & 0x7fffffff;
    return seed >> 8;
  };
  const out: Px[] = [];
  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    out.push(next() % 30 === 0 ? EDGES[next() % EDGES.length] : PAPER);
  }
  return out;
}

function toHex(pixels: Px[]): string {
  return pixels.map(p => p.map(v => v.toString(16).padStart(2, '0')).join('')).join('');
}

/** The JavaScript answer: the pixels as unfiltered PNG rows (filter byte 0), through inkMapFromRaw, packed as base64. */
function jsBits(pixels: Px[]): string {
  const stride = WIDTH * 4;
  const raw = new Uint8Array(HEIGHT * (stride + 1));
  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      raw.set(pixels[y * WIDTH + x], y * (stride + 1) + 1 + x * 4);
    }
  }
  const grid = inkMapFromRaw(raw, WIDTH, HEIGHT, CELL_SIZE);
  const bytes = new Uint8Array(Math.ceil(grid.cells.length / 8));
  grid.cells.forEach((v, i) => {
    if (v) {
      bytes[i >> 3] |= 1 << (i & 7);
    }
  });
  return Buffer.from(bytes).toString('base64');
}

describe('the Kotlin / JavaScript ink fixture', () => {
  const pixels = makePixels();
  const expected = [WIDTH + ' ' + HEIGHT + ' ' + CELL_SIZE, toHex(pixels), jsBits(pixels)].join('\n') + '\n';

  if (process.env.UPDATE_INK_FIXTURE) {
    fs.mkdirSync(path.dirname(FIXTURE), {recursive: true});
    fs.writeFileSync(FIXTURE, expected);
  }

  it('is still what the JavaScript decode gives for its pixels', () => {
    expect(fs.readFileSync(FIXTURE, 'utf8')).toBe(expected);
  });

  it('has cells of both kinds, so a wrong rule or bit order cannot pass by luck', () => {
    const [, , bits] = fs.readFileSync(FIXTURE, 'utf8').split('\n');
    const grid = unpackInkBits(bits, Math.ceil(WIDTH / CELL_SIZE), Math.ceil(HEIGHT / CELL_SIZE), CELL_SIZE);
    const ink = grid.cells.reduce((n, v) => n + v, 0);
    expect(ink).toBeGreaterThan(8);
    expect(ink).toBeLessThan(grid.cells.length - 8);
  });
});
