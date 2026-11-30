import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { classifyKeydown, interpretBeforeInput } from '@/engine';
import { LANGUAGES, TEST_DURATIONS, type LanguageId, type TestDuration } from '@/config/site';
import { useTypingTest } from './useTypingTest';
import { WordsView } from './WordsView';
import { ResultsView } from './ResultsView';

/**
 * The hidden input always holds one space with the caret after it, so the
 * browser has something to delete and fires a Backspace event on every
 * keyboard (some mobile keyboards send nothing when the field is empty).
 * Every input is cancelled, so this value never changes.
 */
const SENTINEL = ' ';

type Props = { defaultDuration?: TestDuration };

export default function TypingTest({ defaultDuration = 30 }: Props) {
  const { snapshot, duration, language, restart, input } = useTypingTest(defaultDuration);
  const inputRef = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const groupName = useId();
  const { status, result } = snapshot;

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
      const actions = interpretBeforeInput({ inputType: e.inputType, data: e.data });
      actions?.forEach(input);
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
  }, [input]);

  // Focus the test on load, and whenever a new test starts.
  useEffect(() => {
    if (status === 'idle') focusInput();
  }, [snapshot.target, status, focusInput]);

  // Typing anywhere on the page brings focus back to the test.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (document.activeElement === inputRef.current) return;
      const t = e.target as HTMLElement | null;
      if (t?.closest('input, select, textarea, button, a, [contenteditable]')) return;
      if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey && status !== 'finished') focusInput();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [focusInput, status]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const decision = classifyKeydown(e);
    if (decision === 'block') e.preventDefault();
  };

  const doRestart = (next?: { duration?: TestDuration; language?: LanguageId }) => {
    restart(next);
  };

  const secondsLeft = Math.ceil(snapshot.remainingMs / 1000);

  return (
    <section aria-label="Typing test">
      {/* Settings */}
      <div className="-mx-1.5 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[13px]">
        <fieldset className="flex items-center">
          <legend className="sr-only">Test duration in seconds</legend>
          {TEST_DURATIONS.map((d) => (
            <label key={d}>
              <input
                type="radio"
                name={groupName}
                value={d}
                checked={duration === d}
                // click (not change) so picking the current duration also restarts;
                // browsers fire click for arrow-key selection too.
                onClick={() => doRestart({ duration: d })}
                onChange={() => {}}
                className="peer sr-only"
              />
              <span className="text-control block peer-checked:text-accent peer-focus-visible:bg-surface">{d}</span>
            </label>
          ))}
        </fieldset>
        <span aria-hidden="true" className="text-sub">·</span>
        <label className="flex items-center">
          <span className="sr-only">Language</span>
          <select
            value={language}
            onChange={(e) => doRestart({ language: e.target.value as LanguageId })}
            className="text-control appearance-none bg-transparent lowercase focus-visible:bg-surface"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id} className="bg-surface text-text">{l.label}</option>
            ))}
          </select>
        </label>
      </div>

      {status === 'finished' && result ? (
        <div className="mt-10" data-testid="results">
          <ResultsView result={result} />
        </div>
      ) : (
        <>
          {/* Timer */}
          <p className="mt-10 h-8 font-mono text-2xl text-accent" data-testid="timer">
            {snapshot.paused ? <span className="text-sub-text text-base">paused</span> : secondsLeft}
            <span className="sr-only"> seconds left</span>
          </p>

          {/* Words + hidden input */}
          <div className="relative mt-3" onClick={focusInput}>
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
              onKeyDown={onKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onSelect={(e) => e.currentTarget.setSelectionRange(1, 1)}
              data-testid="typing-input"
            />
            <div
              className="words font-mono text-[1.3rem] sm:text-[1.6rem]"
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
        </>
      )}

      {/* Restart: Tab from the test lands here, Enter restarts */}
      <div className="mt-8 flex items-center justify-center gap-6 text-[13px]">
        <button type="button" onClick={() => doRestart()} className="text-control" aria-label="Restart test">
          <span aria-hidden="true">↻</span> restart
        </button>
        <span className="hidden items-center gap-1.5 text-sub-text sm:flex">
          <kbd className="kbd">tab</kbd>+<kbd className="kbd">enter</kbd> restart
        </span>
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        {status === 'finished' && result
          ? `Test complete. ${Math.round(result.netWpm)} words per minute, ${Math.round(result.accuracy)} percent accuracy.`
          : ''}
      </p>
    </section>
  );
}
