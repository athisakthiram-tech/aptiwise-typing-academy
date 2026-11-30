import { useCallback, useEffect, useRef, useState } from 'react';
import { classifyKeydown, interpretBeforeInput, type InputAction, type SessionSnapshot } from '@/engine';
import { WordsView } from './WordsView';

/**
 * The hidden input always holds one space with the caret after it, so the
 * browser has something to delete and fires a Backspace event on every
 * keyboard (some mobile keyboards send nothing when the field is empty).
 * Every input is cancelled, so this value never changes.
 */
const SENTINEL = ' ';

interface Props {
  snapshot: SessionSnapshot;
  onInput: (action: InputAction) => void;
  /** Focus is (re)claimed whenever this value changes, e.g. a new session id. */
  focusKey: unknown;
  /** Extra classes for the text size. */
  className?: string;
}

/**
 * Shared typing area for the test and the lessons: hidden input, character
 * highlighting, cursor, focus hint and keyboard handling. All decisions about
 * keys are made by the engine (classifyKeydown / interpretBeforeInput).
 */
export function TypingSurface({ snapshot, onInput, focusKey, className = 'text-[1.3rem] sm:text-[1.6rem]' }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const { status } = snapshot;

  const focusInput = useCallback(() => {
    const el = inputRef.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    el.value = SENTINEL;
    el.setSelectionRange(1, 1);
  }, []);

  // Native beforeinput (React's onBeforeInput lacks inputType).
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const onBeforeInput = (e: InputEvent) => {
      e.preventDefault();
      interpretBeforeInput({ inputType: e.inputType, data: e.data })?.forEach(onInput);
    };
    const block = (e: Event) => e.preventDefault();
    el.addEventListener('beforeinput', onBeforeInput);
    el.addEventListener('paste', block);
    el.addEventListener('drop', block);
    return () => {
      el.removeEventListener('beforeinput', onBeforeInput);
      el.removeEventListener('paste', block);
      el.removeEventListener('drop', block);
    };
  }, [onInput]);

  useEffect(() => {
    if (status === 'idle') focusInput();
  }, [focusKey, status, focusInput]);

  // Typing anywhere on the page brings focus back.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement === inputRef.current || status === 'finished') return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, select, textarea, button, a, [contenteditable]')) return;
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) focusInput();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [focusInput, status]);

  return (
    <div className="relative" onClick={focusInput}>
      <input
        ref={inputRef}
        aria-label="Type the words shown"
        className="absolute inset-0 h-full w-full cursor-default text-[16px] opacity-0"
        defaultValue={SENTINEL}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        inputMode="text"
        enterKeyHint="next"
        onKeyDown={(e) => { if (classifyKeydown(e) === 'block') e.preventDefault(); }}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSelect={(e) => e.currentTarget.setSelectionRange(1, 1)}
        data-testid="typing-input"
      />
      <div
        className={`words font-mono ${className}`}
        data-state={status}
        data-focused={focused ? '' : undefined}
        aria-hidden="true"
        data-testid="words"
      >
        <WordsView target={snapshot.target} typed={snapshot.typed} cursor={snapshot.cursor} />
      </div>
      {!focused && (
        <p className="pointer-events-none absolute inset-0 flex items-center justify-center text-[13px] text-text">
          <span className="pointer-coarse:hidden">click here or press any key to focus</span>
          <span className="hidden pointer-coarse:inline">tap here to start typing</span>
        </p>
      )}
    </div>
  );
}
