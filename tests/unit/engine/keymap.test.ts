import { describe, expect, it } from 'vitest';
import { classifyKeydown, interpretBeforeInput } from '@/engine';

const key = (k: string, mods: Partial<{ repeat: boolean; ctrlKey: boolean; metaKey: boolean; altKey: boolean }> = {}) => ({
  key: k, repeat: false, ctrlKey: false, metaKey: false, altKey: false, ...mods,
});

describe('classifyKeydown', () => {
  it('lets normal keys through', () => {
    expect(classifyKeydown(key('a'))).toBe('pass');
    expect(classifyKeydown(key(' '))).toBe('pass');
    expect(classifyKeydown(key('Backspace'))).toBe('pass');
  });
  it('blocks held-down (repeated) character keys', () => {
    expect(classifyKeydown(key('a', { repeat: true }))).toBe('block');
  });
  it('allows a held Backspace to repeat', () => {
    expect(classifyKeydown(key('Backspace', { repeat: true }))).toBe('pass');
  });
  it('blocks editing shortcuts but allows Ctrl/Cmd+Backspace', () => {
    expect(classifyKeydown(key('a', { ctrlKey: true }))).toBe('block');
    expect(classifyKeydown(key('v', { metaKey: true }))).toBe('block');
    expect(classifyKeydown(key('z', { ctrlKey: true }))).toBe('block');
    expect(classifyKeydown(key('Backspace', { ctrlKey: true }))).toBe('pass');
  });
  it('blocks caret movement keys', () => {
    expect(classifyKeydown(key('ArrowLeft'))).toBe('block');
    expect(classifyKeydown(key('Home'))).toBe('block');
  });
  it('lets Tab move focus (towards restart)', () => {
    expect(classifyKeydown(key('Tab'))).toBe('focus-out');
  });
});

describe('interpretBeforeInput', () => {
  it('maps typed text to char actions, one per character', () => {
    expect(interpretBeforeInput({ inputType: 'insertText', data: 'a' })).toEqual([{ type: 'char', char: 'a' }]);
    expect(interpretBeforeInput({ inputType: 'insertText', data: 'hi' })).toEqual([
      { type: 'char', char: 'h' },
      { type: 'char', char: 'i' },
    ]);
  });
  it('maps deletions', () => {
    expect(interpretBeforeInput({ inputType: 'deleteContentBackward', data: null })).toEqual([{ type: 'backspace' }]);
    expect(interpretBeforeInput({ inputType: 'deleteWordBackward', data: null })).toEqual([{ type: 'backspace-word' }]);
  });
  it('blocks paste, drop, autocorrect and other insertions', () => {
    for (const inputType of ['insertFromPaste', 'insertFromDrop', 'insertReplacementText', 'insertLineBreak', 'historyUndo']) {
      expect(interpretBeforeInput({ inputType, data: 'pasted text' })).toBeNull();
    }
  });
  it('ignores empty insertText', () => {
    expect(interpretBeforeInput({ inputType: 'insertText', data: null })).toBeNull();
    expect(interpretBeforeInput({ inputType: 'insertText', data: '' })).toBeNull();
  });
});
