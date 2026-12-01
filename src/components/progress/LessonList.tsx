import { lessonState, summarise, type LessonState } from '@/progress';
import { useProgress } from './useProgress';

export interface LessonItem {
  id: number;
  slug: string;
  title: string;
  keys: string;
  level: string;
}

const marker: Record<LessonState, string> = { completed: '✓', current: '→', upcoming: '' };

/**
 * The lesson index with saved states. Before progress is read (server HTML,
 * first paint) every lesson shows without a state, so nothing jumps around.
 */
export default function LessonList({ levels }: { levels: { id: string; name: string; lessons: LessonItem[] }[] }) {
  const saved = useProgress();
  const ids = levels.flatMap((l) => l.lessons.map((x) => x.id));
  const summary = saved ? summarise(saved.progress, ids) : null;

  return (
    <>
      <p className="mt-6 h-5 font-mono text-[13px] text-sub-text" data-testid="lessons-summary">
        {summary && summary.hasActivity && (
          <>
            {summary.completed} / {summary.total} completed ·{' '}
            <a href="/progress/" className="text-text no-underline hover:underline">your progress →</a>
          </>
        )}
      </p>

      {levels.map((level) => (
        <section key={level.id} className="mt-12" aria-labelledby={`level-${level.id}`}>
          <h2 id={`level-${level.id}`} className="text-[13px] font-normal lowercase text-sub-text">{level.name}</h2>
          <ol className="mt-3" data-testid={`lessons-${level.id}`}>
            {level.lessons.map((l) => {
              const state = summary ? lessonState(saved!.progress, l.id, summary.recommendedId) : null;
              return (
                <li key={l.id} data-state={state ?? undefined}>
                  <a
                    href={`/lessons/${l.slug}/`}
                    className="-mx-2 flex items-baseline gap-4 rounded px-2 py-2.5 no-underline transition-colors hover:bg-surface"
                    aria-current={state === 'current' ? 'step' : undefined}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-3 shrink-0 font-mono text-[13px] ${state === 'completed' ? 'text-correct' : 'text-accent'}`}
                    >
                      {state ? marker[state] : ''}
                    </span>
                    <span className="w-6 shrink-0 font-mono text-[13px] text-sub-text">{String(l.id).padStart(2, '0')}</span>
                    <span className={`flex-1 text-[15px] ${state === 'upcoming' ? 'text-sub-text' : 'text-text'}`}>
                      {l.title}
                      {state && state !== 'upcoming' && <span className="sr-only"> ({state})</span>}
                    </span>
                    <span className="hidden font-mono text-[12px] text-sub-text sm:inline">
                      {state === 'current' ? <span className="text-accent">next</span> : l.keys}
                    </span>
                  </a>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </>
  );
}
