import { useId } from 'preact/hooks';
import { LANGUAGES, TEST_DURATIONS, type LanguageId, type TestDuration } from '@/config/site';
import { useTypingTest } from './useTypingTest';
import { TypingSurface } from './TypingSurface';
import { ResultsView } from './ResultsView';

type Props = { defaultDuration?: TestDuration };

/** The timed typing test: settings, countdown, typing area, results and restart. */
export default function TypingTest({ defaultDuration = 30 }: Props) {
  const { snapshot, duration, language, restart, input } = useTypingTest(defaultDuration);
  const groupName = useId();
  const { status, result } = snapshot;
  const secondsLeft = Math.ceil(snapshot.remainingMs / 1000);

  // Screen-reader announcements. The text only changes at key moments
  // (start, 10 s left, pause, finish), so the live region isn't chatty.
  const announcement =
    status === 'finished' && result
      ? `Test complete. ${Math.round(result.netWpm)} words per minute, ${Math.round(result.accuracy)} percent accuracy.`
      : snapshot.paused
        ? 'Test paused while the page is hidden.'
        : status === 'running'
          ? secondsLeft <= 10 ? '10 seconds left.' : `Test started. ${duration} seconds.`
          : '';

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
                onClick={() => restart({ duration: d })}
                onChange={() => {}}
                className="peer sr-only"
              />
              <span className="text-control block peer-checked:text-accent peer-focus-visible:bg-surface">{d}</span>
            </label>
          ))}
        </fieldset>
        <span aria-hidden="true" className="text-sub-text">·</span>
        <label className="flex items-center">
          <span className="sr-only">Language</span>
          <select
            value={language}
            onChange={(e) => restart({ language: e.currentTarget.value as LanguageId })}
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
          <p className="mt-10 h-8 font-mono text-2xl text-accent" data-testid="timer">
            {snapshot.paused ? <span className="text-base text-sub-text">paused</span> : secondsLeft}
            <span className="sr-only"> seconds left</span>
          </p>
          <div className="mt-3">
            <TypingSurface snapshot={snapshot} onInput={input} focusKey={snapshot.target} />
          </div>
        </>
      )}

      {/* Restart: Tab from the test lands here, Enter restarts */}
      <div className="mt-8 flex items-center justify-center gap-6 text-[13px]">
        <button type="button" onClick={() => restart()} className="text-control" aria-label="Restart test">
          <span aria-hidden="true">↻</span> restart
        </button>
        <span className="hidden items-center gap-1.5 text-sub-text sm:flex">
          <kbd className="kbd">tab</kbd>+<kbd className="kbd">enter</kbd> restart
        </span>
      </div>

      <p className="sr-only" role="status" aria-live="polite" data-testid="announcer">{announcement}</p>
    </section>
  );
}
