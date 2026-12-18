import {DRAWING_ID_LENGTH, TAG_MARK, TAG_SEPARATOR, TAG_VERSION, isOtherPluginTag, newDrawingId, readTag, writeTag} from '../src/tag';

describe('the tag text', () => {
  it('has the form of the task note', () => {
    expect(TAG_MARK).toBe('pg');
    expect(TAG_VERSION).toBe(1);
    expect(TAG_SEPARATOR).toBe('|');
    expect(DRAWING_ID_LENGTH).toBe(6);
  });

  it('writes pg1, the drawing id and the part', () => {
    expect(writeTag({drawingId: 'k3x9a2', part: 'horizon'})).toBe('pg1|k3x9a2|horizon');
  });

  it('is read back as written, for every part', () => {
    for (const part of ['horizon', 'guide', 'vertical', 'grid']) {
      const text = writeTag({drawingId: '0a1b2c', part});
      expect(readTag(text)).toEqual({drawingId: '0a1b2c', part});
    }
  });

  it('refuses a bad id or part when writing', () => {
    expect(() => writeTag({drawingId: 'short', part: 'guide'})).toThrow();
    expect(() => writeTag({drawingId: 'K3X9A2', part: 'guide'})).toThrow();
    expect(() => writeTag({drawingId: 'k3x9a2', part: ''})).toThrow();
    expect(() => writeTag({drawingId: 'k3x9a2', part: 'a|b'})).toThrow();
  });

  it('reads an empty or foreign text as no tag', () => {
    for (const other of [undefined, null, 42, {}, '', 'a note of mine', 'pg1|short|guide', 'pg1|k3x9a2|', 'pg1|k3x9a2', 'pg2|k3x9a2|guide']) {
      expect(readTag(other)).toBeNull();
    }
  });

  it("does not read another plugin's tag as its own, and knows it as another plugin's", () => {
    for (const other of ['fg1|k3x9a2|ball', 'tf1|k3x9a2|tone', 'fg1|k3x9a2|ball|h;x=512']) {
      expect(readTag(other)).toBeNull();
      expect(isOtherPluginTag(other)).toBe(true);
    }
  });

  it('does not take its own tag, or text that is no tag, for another plugin\'s', () => {
    for (const text of ['pg1|k3x9a2|guide', 'pg1|bad|guide', 'plain text', '', undefined, 7, 'fg1|short|ball', 'fg1|k3x9a2|']) {
      expect(isOtherPluginTag(text)).toBe(false);
    }
  });
});

describe('the drawing id', () => {
  it('is always six characters of 0-9a-z', () => {
    for (const now of [0, 1765650000000, 2 ** 53 - 1, Number.NaN]) {
      for (const random of [0, 0.5, 0.9999, 1, -1, Number.NaN]) {
        expect(newDrawingId(now, random)).toMatch(/^[0-9a-z]{6}$/);
      }
    }
  });

  it('is the time modulo 36^4 in base 36, then the random part', () => {
    const time = (1765650000000 % 36 ** 4).toString(36).padStart(4, '0');
    expect(newDrawingId(1765650000000, 0.5)).toBe(time + 'i0');
    expect(newDrawingId(0, 0)).toBe('000000');
    expect(newDrawingId(0, 0.9999)).toBe('0000zz');
  });
});
