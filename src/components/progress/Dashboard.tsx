import { useEffect, useRef, useState } from 'preact/hooks';
import { formatWhen, summarise, type ActivityEntry, type Best } from '@/progress';
import { getProgressStore, useProgress } from './useProgress';

export interface DashboardLesson {
  id: number;
  slug: string;
  title: string;
}

const round = (n: number) => Math.round(n);

/** Learner dashboard: every number comes from progress saved on this device. */
export default function Dashboard({ lessons }: { lessons: DashboardLesson[] }) {
  const saved = useProgress();
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState('');
  const cancelRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (confirming) cancelRef.current?.focus();
  }, [confirming]);

  if (!saved) return <div className="min-h-64" aria-busy="true" />;

  const byId = new Map(lessons.map((l) => [l.id, l]));
  const s = summarise(saved.progress, lessons.map((l) => l.id));
  const now = new Date();
  const recommended = s.recommendedId ? byId.get(s.recommendedId) : undefined;

  const source = (b: Best) =>
    b.source.kind === 'lesson'
      ? `lesson ${b.source.lessonId}`
      : `typing test${b.source.duration ? `, ${b.source.duration} s` : ''}`;

  const describe = (a: ActivityEntry) =>
    a.kind === 'lesson' ? `lesson ${a.lessonId} · ${byId.get(a.lessonId)?.title ?? ''}` : `typing test · ${a.duration} s`;

  const doReset = () => {
    getProgressStore().reset();
    setConfirming(false);
    setMessage('Progress reset. Everything saved on this device was deleted.');
  };

  return (
    <div data-testid="dashboard">
      {saved.loadStatus === 'future' && (
        <p className="mb-8 text-[13px] text-sub-text">
          Progress on this device was saved by a newer version of this site, so it isn't shown here and won't be changed.
          Reload the page to get the latest version.
        </p>
      )}
      {!saved.persistent && saved.loadStatus !== 'future' && (
        <p className="mb-8 text-[13px] text-sub-text" data-testid="not-persistent">
          This browser isn't letting the site save data (private mode, blocked storage or a full disk), so progress
          will only last until you close this page.
        </p>
      )}
      {saved.loadStatus === 'corrupt' && (
        <p className="mb-8 text-[13px] text-sub-text" data-testid="corrupt-note">
          Saved progress on this device couldn't be read, so it was set aside and a fresh start was made.
        </p>
      )}

      {/* Overall */}
      <section aria-labelledby="overall">
        <h2 id="overall" className="sr-only">Overall progress</h2>
        <p className="font-mono">
          <span className="text-5xl text-text" data-testid="completed-count">{s.completed}</span>
          <span className="text-2xl text-sub"> / {s.total}</span>
          <span className="ml-3 text-[13px] text-sub-text">lessons completed</span>
        </p>
        <div
          className="mt-5 h-px w-full bg-surface"
          role="progressbar"
          aria-label="Course progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={s.percent}
        >
          <div className="h-px bg-accent" style={{ width: `${s.percent}%` }} />
        </div>
        <p className="mt-2 text-right font-mono text-[12px] text-sub-text" data-testid="percent">{s.percent}%</p>
      </section>

      {/* Next */}
      <section className="mt-10" aria-labelledby="next">
        <h2 id="next" className="text-[13px] font-normal text-sub-text">recommended next</h2>
        <p className="mt-2 text-[15px]" data-testid="recommended">
          {recommended ? (
            <a href={`/lessons/${recommended.slug}/`} className="text-text no-underline hover:underline">
              Lesson {recommended.id}: {recommended.title} →
            </a>
          ) : (
            <>
              <span className="text-text">All {s.total} lessons completed.</span>{' '}
              <a href="/typing-test/" className="text-text underline decoration-sub">Keep your speed up with the typing test →</a>
            </>
          )}
        </p>
      </section>

      {s.hasActivity ? (
        <>
          {/* Bests */}
          <section className="mt-10" aria-labelledby="bests">
            <h2 id="bests" className="sr-only">Personal bests</h2>
            <dl className="grid grid-cols-2 gap-x-8 gap-y-6 font-mono">
              <div>
                <dt className="text-[12px] text-sub-text">best speed</dt>
                <dd className="mt-1 text-2xl text-text" data-testid="best-wpm">{s.bestWpm ? `${round(s.bestWpm.value)} wpm` : '–'}</dd>
                {s.bestWpm && <dd className="mt-0.5 text-[12px] text-sub-text" data-testid="best-wpm-source">{source(s.bestWpm)}</dd>}
              </div>
              <div>
                <dt className="text-[12px] text-sub-text">best accuracy</dt>
                <dd className="mt-1 text-2xl text-text" data-testid="best-accuracy">{s.bestAccuracy ? `${round(s.bestAccuracy.value)}%` : '–'}</dd>
                {s.bestAccuracy && <dd className="mt-0.5 text-[12px] text-sub-text">{source(s.bestAccuracy)}</dd>}
              </div>
            </dl>
          </section>

          {/* Recent */}
          <section className="mt-12" aria-labelledby="recent">
            <h2 id="recent" className="text-[13px] font-normal text-sub-text">recent activity</h2>
            <ol className="mt-3 divide-y divide-surface" data-testid="activity">
              {s.recent.map((a, i) => (
                <li key={`${a.at}-${i}`} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2.5 text-[14px]">
                  <span className="w-28 shrink-0 text-[12px] text-sub-text">{formatWhen(a.at, now)}</span>
                  <span className="flex-1 text-text">{describe(a)}</span>
                  <span className="font-mono text-[13px] text-sub-text">
                    {a.kind === 'lesson' && (a.passed ? <span className="text-correct">passed · </span> : <span>not yet · </span>)}
                    {round(a.wpm)} wpm · {round(a.accuracy)}%
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </>
      ) : (
        <p className="mt-10 text-[15px] text-sub-text" data-testid="empty">
          No progress yet. Finish a lesson assessment or a typing test and it will appear here.
        </p>
      )}

      {/* Storage note + reset */}
      <section className="mt-16 text-[13px] text-sub-text" aria-labelledby="data">
        <h2 id="data" className="sr-only">Your data</h2>
        <p>Progress is saved in this browser on this device only. Nothing is sent to a server.</p>
        {s.hasActivity && !confirming && (
          <button ref={resetRef} type="button" className="text-control -mx-1.5 mt-3" onClick={() => { setMessage(''); setConfirming(true); }}>
            reset progress
          </button>
        )}
        {confirming && (
          <div className="mt-4" role="alertdialog" aria-labelledby="reset-q" aria-describedby="reset-d">
            <p id="reset-q" className="text-text">Delete all saved progress on this device?</p>
            <p id="reset-d" className="mt-1">Completed lessons, personal bests and activity will be removed. This can't be undone.</p>
            <div className="-mx-1.5 mt-3 flex gap-4">
              <button ref={cancelRef} type="button" className="text-control text-text" onClick={() => setConfirming(false)}>
                cancel
              </button>
              <button type="button" className="text-control text-error" onClick={doReset}>
                yes, delete progress
              </button>
            </div>
          </div>
        )}
        <p className="mt-3 text-text" role="status" data-testid="reset-message">{message}</p>
      </section>
    </div>
  );
}
