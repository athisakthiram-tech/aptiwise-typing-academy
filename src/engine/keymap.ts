import type { InputAction } from './types';

/**
 * Translates browser input events into engine actions.
 * Takes plain objects (not real DOM events) so it can be unit tested.
 */

/** The parts of a KeyboardEvent we care about. */
export interface KeyLike {
  key: string;
  repeat: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
}

/**
 * Decides what to do with a keydown before the browser turns it into input.
 *  - 'block': prevent it (held-down character keys, editing shortcuts)
 *  - 'pass':  let it through (beforeinput will deliver the character)
 *  - 'focus-out': Tab, let the browser move focus (to the restart button)
 */
export function classifyKeydown(e: KeyLike): 'block' | 'pass' | 'focus-out' {
  if (e.key === 'Tab') return 'focus-out';
  const isBackspace = e.key === 'Backspace';
  // Holding a letter must not type it many times. Holding Backspace may repeat.
  if (e.repeat && !isBackspace) return 'block';
  // Ctrl/Cmd + Backspace deletes a word; every other Ctrl/Cmd combination
  // (select all, undo, paste...) is blocked inside the test.
  if ((e.ctrlKey || e.metaKey) && !isBackspace) return 'block';
  // Arrow keys and Home/End would move the hidden input's caret.
  if (e.key.startsWith('Arrow') || e.key === 'Home' || e.key === 'End') return 'block';
  return 'pass';
}

/** The parts of an InputEvent (beforeinput) we care about. */
export interface BeforeInputLike {
  inputType: string;
  data: string | null;
}

/**
 * Maps a beforeinput event to engine actions, or null if it must be blocked
 * and ignored (paste, drop, autocorrect replacements, history, formatting).
 * The caller always prevents the default so the hidden input stays empty.
 */
export function interpretBeforeInput(e: BeforeInputLike): InputAction[] | null {
  switch (e.inputType) {
    case 'insertText': {
      if (!e.data) return null;
      // Some mobile keyboards send several characters at once; type each.
      return Array.from(e.data).map((char) => ({ type: 'char', char }) as const);
    }
    case 'deleteContentBackward':
      return [{ type: 'backspace' }];
    case 'deleteWordBackward':
    case 'deleteSoftLineBackward':
    case 'deleteHardLineBackward':
      return [{ type: 'backspace-word' }];
    default:
      // insertFromPaste, insertFromDrop, insertReplacementText (autocorrect),
      // insertLineBreak, historyUndo, formatBold, ... are all ignored.
      return null;
  }
}
