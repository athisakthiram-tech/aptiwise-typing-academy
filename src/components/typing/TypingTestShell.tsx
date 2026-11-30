import { useId, useMemo, useState } from 'react';
import { LANGUAGES, TEST_DURATIONS, type LanguageId, type TestDuration } from '@/config/site';
import { englishWords } from '@/content/words/english';
import { pickWords } from '@/lib/words';

const WORD_COUNT = 40;
const wordLists: Record<LanguageId, readonly string[]> = { english: englishWords };

type Props = { defaultDuration?: TestDuration };

/**
 * Phase 1 placeholder for the typing test: settings, word preview and restart.
 * Live typing (input, timer, WPM, accuracy) is added in Phase 2 by the
 * typing engine in src/engine, which this component will call.
 */
export default function TypingTestShell({ defaultDuration = 30 }: Props) {
  const [duration, setDuration] = useState<TestDuration>(defaultDuration);
  const [language, setLanguage] = useState<LanguageId>('english');
  const [seed, setSeed] = useState(1);
  const groupName = useId();

  const words = useMemo(() => pickWords(wordLists[language], WORD_COUNT, seed), [language, seed]);

  return (
    <section aria-label="Typing test" className="fade-in">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <fieldset className="flex items-center gap-1">
          <legend className="sr-only">Test duration</legend>
          {TEST_DURATIONS.map((d) => (
            <label key={d} className="cursor-pointer">
              <input
                type="radio"
                name={groupName}
                value={d}
                checked={duration === d}
                onChange={() => setDuration(d)}
                className="peer sr-only"
              />
              <span className="block rounded-md px-3 py-1.5 font-mono text-muted transition-colors hover:text-text peer-checked:bg-surface peer-checked:text-accent peer-focus-visible:outline-2 peer-focus-visible:outline-accent">
                {d}s
              </span>
            </label>
          ))}
        </fieldset>

        <label className="flex items-center gap-2 text-muted">
          <span>Language</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageId)}
            className="rounded-md border border-subtle bg-surface px-2 py-1.5 text-text"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-8 flex items-baseline gap-3 font-mono">
        <span className="text-3xl text-accent" aria-label={`${duration} second test`}>{duration}</span>
        <span className="text-sm text-muted">seconds</span>
      </div>

      <p
        className="mt-4 max-h-[7.5em] overflow-hidden font-mono text-xl leading-[2.5rem] text-muted sm:text-2xl sm:leading-[2.5rem]"
        aria-label="Words to type"
      >
        {words.join(' ')}
      </p>

      <div className="mt-8 flex flex-wrap items-center gap-4">
        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg px-4 text-sm text-muted transition-colors hover:bg-surface hover:text-text"
        >
          <span aria-hidden="true">↻</span> New words
        </button>
        <p className="text-sm text-muted" role="status">
          Live typing is coming soon. You can already pick your test length.
        </p>
      </div>
    </section>
  );
}
