import {PROGRESS_BLOCKS, progressText} from '../src/plan';
import {CELL, inkMapFromRaw, inkMapRows} from '../src/pixels';
import {Inflate, deflate, inflate} from 'pako';

describe('progressText (TASK-0046)', () => {
  it('shows a bar of blocks when the share done is known', () => {
    expect(progressText('Reading the template', 0, 3)).toBe('Reading the template  □□□□□□□□□□');
    expect(progressText('Reading the template', 0.42, 3)).toBe('Reading the template  ■■■■□□□□□□');
    expect(progressText('Reading the template', 1, 3)).toBe('Reading the template  ' + '■'.repeat(PROGRESS_BLOCKS));
    expect(progressText('x', 1.5, 0)).toBe('x  ' + '■'.repeat(PROGRESS_BLOCKS));
  });
  it('fills by time against the usual length of a step when the share is unknown, stopping one block short', () => {
    expect(progressText('Drawing 47 guides', undefined, 0, 8)).toBe('Drawing 47 guides  □□□□□□□□□□');
    expect(progressText('Drawing 47 guides', undefined, 4, 8)).toBe('Drawing 47 guides  ■■■■■□□□□□');
    expect(progressText('Drawing 47 guides', undefined, 30, 8)).toBe('Drawing 47 guides  ■■■■■■■■■□');
    expect(progressText('Saving the note', undefined, 2.5)).toBe('Saving the note  ■■■■■□□□□□');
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
