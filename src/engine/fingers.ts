/**
 * Standard touch-typing finger assignments for a US QWERTY keyboard.
 * Pure data + lookups, used by lessons and the keyboard guide.
 */

export type Finger =
  | 'left-little' | 'left-ring' | 'left-middle' | 'left-index'
  | 'right-index' | 'right-middle' | 'right-ring' | 'right-little'
  | 'thumb';

export const fingerNames: Record<Finger, string> = {
  'left-little': 'left little finger',
  'left-ring': 'left ring finger',
  'left-middle': 'left middle finger',
  'left-index': 'left index finger',
  'right-index': 'right index finger',
  'right-middle': 'right middle finger',
  'right-ring': 'right ring finger',
  'right-little': 'right little finger',
  thumb: 'either thumb',
};

/** Keyboard rows as printed on the keys (unshifted), for drawing the keyboard. */
export const keyboardRows: readonly string[][] = [
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='],
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p', '[', ']', '\\'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', ';', "'"],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm', ',', '.', '/'],
];

const fingerColumns: [Finger, string][] = [
  ['left-little', '`1qaz'],
  ['left-ring', '2wsx'],
  ['left-middle', '3edc'],
  ['left-index', '45rtfgvb'],
  ['right-index', '67yuhjnm'],
  ['right-middle', '8ik,'],
  ['right-ring', '9ol.'],
  ['right-little', "0-=p[]\\;'/"],
];

const keyFinger = new Map<string, Finger>();
for (const [finger, keys] of fingerColumns) for (const k of keys) keyFinger.set(k, finger);
keyFinger.set(' ', 'thumb');

/** Shifted symbol → the key it lives on. */
const shiftedToBase: Record<string, string> = {
  '~': '`', '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8',
  '(': '9', ')': '0', '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'",
  '<': ',', '>': '.', '?': '/',
};

export interface KeyInfo {
  /** The physical key to press, as printed unshifted (e.g. "1" for "!"). */
  key: string;
  finger: Finger;
  /** Which Shift key to hold, or null. Shift is pressed by the little finger of the OTHER hand. */
  shift: 'left' | 'right' | null;
}

/** How to type a character, or null if it isn't on the keyboard map. */
export function keyFor(char: string): KeyInfo | null {
  let key = char;
  let shifted = false;
  if (char.length !== 1) return null;
  if (/[A-Z]/.test(char)) {
    key = char.toLowerCase();
    shifted = true;
  } else if (char in shiftedToBase) {
    key = shiftedToBase[char] as string;
    shifted = true;
  }
  const finger = keyFinger.get(key);
  if (!finger) return null;
  const shift = !shifted ? null : finger.startsWith('left') ? 'right' : 'left';
  return { key, finger, shift };
}

/** Plain-language instruction, e.g. "E: left middle finger, hold right Shift". */
export function describeKey(char: string): string {
  const info = keyFor(char);
  if (!info) return char;
  const label = char === ' ' ? 'space' : char;
  const shift = info.shift ? `, hold ${info.shift} Shift` : '';
  return `${label}: ${fingerNames[info.finger]}${shift}`;
}
