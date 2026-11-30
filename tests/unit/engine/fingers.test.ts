import { describe, expect, it } from 'vitest';
import { describeKey, keyboardRows, keyFor } from '@/engine';

describe('keyFor', () => {
  it('assigns the home row to the correct fingers', () => {
    const home: [string, string][] = [
      ['a', 'left-little'], ['s', 'left-ring'], ['d', 'left-middle'], ['f', 'left-index'],
      ['j', 'right-index'], ['k', 'right-middle'], ['l', 'right-ring'], [';', 'right-little'],
    ];
    for (const [ch, finger] of home) expect(keyFor(ch)?.finger).toBe(finger);
  });

  it('uses index fingers for the centre columns', () => {
    for (const ch of 'rtfgvb45') expect(keyFor(ch)?.finger).toBe('left-index');
    for (const ch of 'yuhjnm67') expect(keyFor(ch)?.finger).toBe('right-index');
  });

  it('uses the thumb for space', () => {
    expect(keyFor(' ')).toEqual({ key: ' ', finger: 'thumb', shift: null });
  });

  it('capitals use the Shift key on the opposite hand', () => {
    expect(keyFor('A')).toEqual({ key: 'a', finger: 'left-little', shift: 'right' });
    expect(keyFor('J')).toEqual({ key: 'j', finger: 'right-index', shift: 'left' });
  });

  it('maps shifted symbols to their physical key', () => {
    expect(keyFor('!')).toEqual({ key: '1', finger: 'left-little', shift: 'right' });
    expect(keyFor('?')).toEqual({ key: '/', finger: 'right-little', shift: 'left' });
    expect(keyFor('"')).toEqual({ key: "'", finger: 'right-little', shift: 'left' });
    expect(keyFor('(')).toEqual({ key: '9', finger: 'right-ring', shift: 'left' });
    expect(keyFor('@')?.key).toBe('2');
  });

  it('returns null for characters not on the keyboard', () => {
    expect(keyFor('é')).toBeNull();
    expect(keyFor('ab')).toBeNull();
  });

  it('every key drawn on the keyboard has a finger', () => {
    keyboardRows.flat().forEach((k) => expect(keyFor(k)).not.toBeNull());
  });
});

describe('describeKey', () => {
  it('gives a plain-language instruction', () => {
    expect(describeKey('e')).toBe('e: left middle finger');
    expect(describeKey('T')).toBe('T: left index finger, hold right Shift');
    expect(describeKey(' ')).toBe('space: either thumb');
  });
});
