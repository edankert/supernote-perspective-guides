/**
 * The text written into the `userData` field of every guide line the plugin draws, so the line can be told from a line
 * the user or another plugin drew with the same pen: `pg1|<drawing id>|<part>`. A drawing is everything made by one tap
 * on "Draw guides" or "Draw fan". The form is shared with the other plugins (Figure Guides writes `fg1|…`), and the Layer
 * Tools plugin reads it to move or remove only some of the guides. Pure text work, unit-tested with `npm test`.
 */

export const TAG_MARK = 'pg'; // Perspective Guides
export const TAG_VERSION = 1; // the format below
export const TAG_SEPARATOR = '|';
export const DRAWING_ID_LENGTH = 6;

/** What a line is: the horizon, a line to a vanishing point (straight, curved or of the fan), a vertical line, or a line of the floor grid. */
export type GuidePart = 'horizon' | 'guide' | 'vertical' | 'grid';
/** A tag read back: the drawing it belongs to and the line's part. */
export type Tag = {drawingId: string; part: string};

/** The base of the drawing id's characters, 0-9 then a-z. */
const ID_BASE = 36;
/** How many characters of the id come from the time; the rest come from the random number. */
const ID_TIME_CHARS = 4;
const ID_PATTERN = new RegExp('^[0-9a-z]{' + DRAWING_ID_LENGTH + '}$');
/** What every tag of this plugin starts with: "pg1|". */
const TAG_START = TAG_MARK + TAG_VERSION + TAG_SEPARATOR;
/** What any plugin's tag of the shared form looks like: two lowercase letters, a version digit, a six-character id, a part. */
const SHARED_FORM = new RegExp('^([a-z]{2})[0-9]\\' + TAG_SEPARATOR + '[0-9a-z]{' + DRAWING_ID_LENGTH + '}\\' + TAG_SEPARATOR + '[^' + TAG_SEPARATOR + ']+');

/** `value` modulo base^chars, in base 36, padded with zeros to `chars` characters. */
function base36(value: number, chars: number): string {
  const range = ID_BASE ** chars;
  const whole = Number.isFinite(value) ? Math.floor(value) : 0;
  return (((whole % range) + range) % range).toString(ID_BASE).padStart(chars, '0');
}

/**
 * A new drawing id: six characters of 0-9a-z. The first four are `now` (milliseconds) modulo 36^4 in base 36; the last
 * two are floor(random x 36^2) in base 36.
 */
export function newDrawingId(now: number, random: number): string {
  const randomChars = DRAWING_ID_LENGTH - ID_TIME_CHARS;
  const range = ID_BASE ** randomChars;
  const r = Math.min(range - 1, Math.max(0, Math.floor((Number.isFinite(random) ? random : 0) * range)));
  return base36(now, ID_TIME_CHARS) + base36(r, randomChars);
}

/** The text for a line's userData. Throws when the id is not six characters of 0-9a-z, or the part is empty or holds "|". */
export function writeTag(tag: Tag): string {
  if (!ID_PATTERN.test(tag.drawingId)) {
    throw new Error('A drawing id is six characters of 0-9a-z, not "' + tag.drawingId + '".');
  }
  if (tag.part === '' || tag.part.includes(TAG_SEPARATOR)) {
    throw new Error('A part is not empty and holds no "' + TAG_SEPARATOR + '", not "' + tag.part + '".');
  }
  return TAG_START + tag.drawingId + TAG_SEPARATOR + tag.part;
}

/**
 * This plugin's tag in an element's userData, or null: anything but a string that starts with "pg1|" and has a drawing id
 * of six 0-9a-z characters and a non-empty part. Anything after the part is ignored.
 */
export function readTag(userData: unknown): Tag | null {
  if (typeof userData !== 'string' || !userData.startsWith(TAG_START)) {
    return null;
  }
  const [drawingId, part] = userData.slice(TAG_START.length).split(TAG_SEPARATOR);
  if (!ID_PATTERN.test(drawingId ?? '') || !part) {
    return null;
  }
  return {drawingId, part};
}

/** True when the userData holds another plugin's tag of the shared form, such as "fg1|k3x9a2|ball" or "tf1|…": a line to leave alone. */
export function isOtherPluginTag(userData: unknown): boolean {
  if (typeof userData !== 'string') {
    return false;
  }
  const found = SHARED_FORM.exec(userData);
  return found !== null && found[1] !== TAG_MARK;
}
