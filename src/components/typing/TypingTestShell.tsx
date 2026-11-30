import { useId, useMemo, useState } from 'react';
import { LANGUAGES, TEST_DURATIONS, type LanguageId, type TestDuration } from '@/config/site';
import { englishWords } from '@/content/words/english';
import { pickWords } from '@/lib/words';

const WORD_COUNT = 45;
const wordLists: Record<LanguageId, readonly string[]> = { english: englishWords };

type Props = { defaultDuration?: TestDuration };

/**
 * Typing test layout: settings bar, timer, word area, restart and result row.
 * Phase 1 shows the real layout with static words. The Phase 2 typing engine
 * (src/engine) will drive the cursor, character colours, timer and results.
 */
export default function TypingTestShell({ defaultDuration = 30 }: Props) {
  const [duration, setDuration] = useState<TestDuration>(defaultDuration);
  const [language, setLanguage] = useState<LanguageId>('english');
  const [seed, setSeed] = useState(1);
  const groupName = useId();

  const words = useMemo(() => pickWords(wordLists[language], WORD_COUNT, seed), [language, seed]);

  return (
    <section aria-label="Typing test">
      {/* Settings: plain text controls, the selected one in the accent colour */}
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
                onChange={() => setDuration(d)}
                className="peer sr-only"
              />
              <span className="text-control block peer-checked:text-accent peer-focus-visible:bg-surface">
                {d}
              </span>
            </label>
          ))}
        </fieldset>

        <span aria-hidden="true" className="text-sub">·</span>

        <label className="flex items-center">
          <span className="sr-only">Language</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageId)}
            className="text-control appearance-none bg-transparent lowercase focus-visible:bg-surface"
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id} className="bg-surface text-text">{l.label}</option>
            ))}
          </select>
        </label>
      </div>

      {/* Timer */}
      <p className="mt-10 font-mono text-2xl text-accent" aria-label={`${duration} second test`}>
        {duration}
      </p>

      {/* Words: three lines visible, the cursor sits before the first letter */}
      <p
        className="mt-3 h-[4.8em] overflow-hidden font-mono text-[1.3rem] leading-[1.6] text-sub sm:text-[1.6rem]"
        aria-label="Words to type"
      >
        <span className="caret" aria-hidden="true" />
        {words.join(' ')}
      </p>

      {/* Restart + keyboard hint */}
      <div className="mt-8 flex items-center justify-center gap-6 text-[13px]">
        <button type="button" onClick={() => setSeed((s) => s + 1)} className="text-control" aria-label="Restart with new words">
          <span aria-hidden="true">↻</span> restart
        </button>
        <span className="hidden items-center gap-1.5 text-sub-text sm:flex">
          <kbd className="kbd">tab</kbd>+<kbd className="kbd">enter</kbd> restart
        </span>
      </div>

      {/* Small result row; filled in by the typing engine in Phase 2 */}
      <dl className="mt-10 flex flex-wrap justify-center gap-x-8 gap-y-2 font-mono text-[13px]" aria-label="Last result">
        {['wpm', 'acc', 'consistency'].map((label) => (
          <div key={label} className="flex items-baseline gap-2">
            <dt className="text-sub-text">{label}</dt>
            <dd className="text-text">–</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-center text-[12px] text-sub-text" role="status">
        Live typing is coming soon. Results will appear here.
      </p>
    </section>
  );
}
