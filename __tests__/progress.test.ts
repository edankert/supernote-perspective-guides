import {PROGRESS_BLOCKS, drawShare, progressBar, type DrawStage} from '../src/plan';
import {CELL, inkMapFromRaw, inkMapRows} from '../src/pixels';
import {Inflate, deflate, inflate} from 'pako';

describe('progressBar and drawShare (TASK-0046)', () => {
  it('draws the share done as a row of blocks', () => {
    expect(progressBar(0)).toBe('□'.repeat(PROGRESS_BLOCKS));
    expect(progressBar(0.42)).toBe('■'.repeat(Math.floor(0.42 * PROGRESS_BLOCKS)) + '□'.repeat(PROGRESS_BLOCKS - Math.floor(0.42 * PROGRESS_BLOCKS)));
    expect(progressBar(1)).toBe('■'.repeat(PROGRESS_BLOCKS));
    expect(progressBar(1.5)).toBe('■'.repeat(PROGRESS_BLOCKS));
  });
  it('gives each step its share of one bar for the whole draw', () => {
    // Without the template: strokes 6.5, panel 1, save 0.5, remove 3, make 8, place 0.5 = 19.5 s (TASK-0107).
    expect(drawShare('strokes', undefined, 0, 6.5, false)).toBe(0);
    expect(drawShare('remove', undefined, 0, 3, false)).toBeCloseTo(8 / 19.5);
    expect(drawShare('make', undefined, 4, 8, false)).toBeCloseTo(15 / 19.5);
    expect(drawShare('draw', undefined, 0.25, 0.5, false)).toBeCloseTo(0.975);
    // With the native decode the first 1 of 20.5 s are the template's.
    expect(drawShare('template', 0.5, 0, 1, true)).toBeCloseTo(0.5 / 20.5);
    expect(drawShare('strokes', undefined, 0, 6.5, true)).toBeCloseTo(1 / 20.5);
    // With the JavaScript fallback (templateSeconds 26) the first 26 of 45.5 s are the template's, filled by the decode's own share.
    expect(drawShare('template', 0.5, 0, 26, true, true, 26)).toBeCloseTo(13 / 45.5);
    expect(drawShare('strokes', undefined, 0, 6.5, true, true, 26)).toBeCloseTo(26 / 45.5);
  });
  it('stops a step at 90 % of its share until the next starts, and never fills the bar', () => {
    expect(drawShare('strokes', undefined, 60, 6.5, false)).toBeCloseTo((0.9 * 6.5) / 19.5);
    expect(drawShare('draw', undefined, 600, 0.5, false)).toBeLessThan(1);
    expect(progressBar(drawShare('draw', undefined, 600, 0.5, false))).toBe('■'.repeat(PROGRESS_BLOCKS - 1) + '□');
  });
  it('rises step by step through a whole draw', () => {
    const steps: [DrawStage, number][] = [['strokes', 6.5], ['panel', 1], ['save', 0.5], ['remove', 3], ['make', 8], ['draw', 0.5]];
    const shares = steps.map(([stage, seconds]) => drawShare(stage, undefined, seconds / 2, seconds, false));
    shares.forEach((s, i) => i > 0 && expect(s).toBeGreaterThan(shares[i - 1]));
  });
  it('leaves out the removing step when "Old guides: Keep" skips it (TASK-0064)', () => {
    // Without the template and without removing: strokes 6.5, panel 1, save 0.5, make 8, place 0.5 = 16.5 s.
    expect(drawShare('make', undefined, 0, 8, false, false)).toBeCloseTo(8 / 16.5);
    expect(drawShare('make', undefined, 4, 8, false, false)).toBeCloseTo(12 / 16.5);
    expect(drawShare('draw', undefined, 0, 0.5, true, false, 26)).toBeCloseTo(0.975);
    // With Replace (the default) the step still counts, as before.
    expect(drawShare('make', undefined, 4, 8, false, true)).toBeCloseTo(15 / 19.5);
    expect(drawShare('make', undefined, 4, 8, false)).toBeCloseTo(15 / 19.5);
  });
});

describe('inkMapRows', () => {
  it('gives the same ink map as inkMapFromRaw, yielding a rising share of rows between blocks', () => {
    const width = 37;
    const height = 150;
    const stride = width * 4;
    const raw = new Uint8Array(height * (stride + 1));
    let seed = 7;
    for (let i = 0; i < raw.length; i++) {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      raw[i] = seed % 256;
    }
    for (let y = 0; y < height; y++) {
      raw[y * (stride + 1)] = y % 5; // every filter type
    }
    const rows = inkMapRows(raw, width, height, CELL, 16);
    const shares: number[] = [];
    let step = rows.next();
    while (!step.done) {
      shares.push(step.value);
      step = rows.next();
    }
    expect(shares.length).toBe(9);
    expect(shares.every((s, i) => s > 0 && s < 1 && (i === 0 || s > shares[i - 1]))).toBe(true);
    expect(Buffer.from(step.value.cells).equals(Buffer.from(inkMapFromRaw(raw, width, height, CELL).cells))).toBe(true);
  });
});

describe('unpacking the template in 64 KB parts (decodeTemplate)', () => {
  it('gives the same bytes as unpacking it in one go', () => {
    const data = new Uint8Array(400000);
    for (let i = 0; i < data.length; i++) {
      data[i] = (i * 31 + Math.floor(i / 128) * 7 + ((i * i) % 97)) % 251;
    }
    const packed: Uint8Array = deflate(data);
    const unpack = new Inflate();
    const part = 64 * 1024;
    for (let at = 0; at < packed.length; at += part) {
      const end = Math.min(at + part, packed.length);
      unpack.push(packed.subarray(at, end), end >= packed.length);
    }
    expect(unpack.err).toBe(0);
    expect(Buffer.from(unpack.result).equals(Buffer.from(inflate(packed)))).toBe(true);
    expect(packed.length).toBeGreaterThan(part);
  });
});
