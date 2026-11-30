import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { assessResult, describeKey, TypingSession, type InputAction, type MasteryCriteria } from '@/engine';
import { TypingSurface } from '@/components/typing/TypingSurface';
import { useEngineSession } from '@/components/typing/useEngineSession';
import { KeyboardGuide } from './KeyboardGuide';

/** Safety cap for an untimed lesson step; only matters if someone walks away. */
const STEP_LIMIT_MS = 10 * 60_000;

interface Step {
  kind: 'exercise' | 'assessment';
  title: string;
  text: string;
}

interface Props {
  exercises: { title: string; text: string }[];
  assessment: { text: string } & MasteryCriteria;
  next?: { href: string; title: string };
}

const newSession = (text: string) => new TypingSession({ words: text.split(' '), durationMs: STEP_LIMIT_MS });

/**
 * Runs one lesson: each guided exercise, then the assessment.
 * Every step is a fixed-text TypingSession from the shared engine; the
 * session finishes by itself when the last character is typed.
 */
export default function LessonPractice({ exercises, assessment, next }: Props) {
  const steps: Step[] = useMemo(
    () => [
      ...exercises.map((e) => ({ kind: 'exercise' as const, title: e.title, text: e.text })),
      { kind: 'assessment', title: 'Assessment', text: assessment.text },
    ],
    [exercises, assessment.text],
  );
  const [stepIndex, setStepIndex] = useState(0);
  const [session, setSession] = useState(() => newSession(steps[0]!.text));
  const snapshot = useEngineSession(session);
  const step = steps[stepIndex]!;
  const primaryRef = useRef<HTMLButtonElement & HTMLAnchorElement>(null);

  const goTo = useCallback(
    (i: number) => {
      setStepIndex(i);
      setSession(newSession(steps[i]!.text));
    },
    [steps],
  );

  const input = useCallback((a: InputAction) => session.input(a), [session]);
  const finished = snapshot.status === 'finished' && snapshot.result;
  const assessmentResult = finished && step.kind === 'assessment' ? assessResult(snapshot.result!, assessment) : null;

  // Keyboard-first: after a step ends, Enter triggers the main action.
  useEffect(() => {
    if (finished) primaryRef.current?.focus();
  }, [finished]);

  return (
    <section aria-label="Lesson practice">
      {/* Steps: plain text, current one highlighted */}
      <ol className="-mx-1.5 flex flex-wrap items-center gap-x-1 gap-y-2 font-mono text-[13px]" aria-label="Lesson steps">
        {steps.map((s, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === stepIndex ? 'step' : undefined}
              className={`text-control ${i === stepIndex ? 'text-accent' : ''}`}
            >
              {s.kind === 'assessment' ? 'assessment' : `${i + 1}`}
            </button>
          </li>
        ))}
      </ol>

      <div className="mt-6 flex items-baseline justify-between gap-4 text-[13px]">
        <p className="text-text" data-testid="step-title">
          {step.kind === 'assessment' ? 'Assessment' : `Exercise ${stepIndex + 1}: ${step.title}`}
        </p>
        <p className="font-mono text-sub-text" data-testid="step-progress">
          {snapshot.cursor} / {snapshot.target.length}
        </p>
      </div>

      {!finished ? (
        <>
          <div className="mt-4">
            <TypingSurface snapshot={snapshot} onInput={input} focusKey={session} className="text-[1.2rem] sm:text-[1.45rem]" />
          </div>
          <div className="mt-10">
            <KeyboardGuide nextChar={snapshot.target[snapshot.cursor]} />
          </div>
        </>
      ) : (
        <div className="mt-6 font-mono" data-testid="step-result" role="status" aria-live="polite">
          {assessmentResult ? (
            <>
              <p className={`text-2xl ${assessmentResult.passed ? 'text-correct' : 'text-text'}`} data-testid="assessment-verdict">
                {assessmentResult.passed ? 'Passed' : 'Not yet'}
              </p>
              <dl className="mt-5 grid max-w-md grid-cols-2 gap-y-3 text-[14px]">
                <dt className="text-sub-text">accuracy</dt>
                <dd data-testid="assessment-accuracy">
                  {assessmentResult.accuracy}% <span className="text-sub-text">/ {assessment.minAccuracy}% needed</span>
                  {' '}{assessmentResult.accuracyOk ? '✓' : <span className="text-error">✗</span>}
                </dd>
                <dt className="text-sub-text">speed</dt>
                <dd data-testid="assessment-speed">
                  {assessmentResult.wpm} wpm{' '}
                  <span className="text-sub-text">/ {assessment.minWpm > 0 ? `${assessment.minWpm} needed` : 'no target'}</span>
                  {' '}{assessmentResult.speedOk ? '✓' : <span className="text-error">✗</span>}
                </dd>
              </dl>
              {assessmentResult.weakKeys.length > 0 && (
                <p className="mt-5 text-[13px] text-sub-text" data-testid="weak-keys">
                  Most missed:{' '}
                  {assessmentResult.weakKeys.map((k, i) => (
                    <span key={k.char}>
                      {i > 0 && '; '}
                      <span className="text-text">{describeKey(k.char)}</span> ({k.misses}×)
                    </span>
                  ))}
                </p>
              )}
              {!assessmentResult.passed && (
                <p className="mt-3 text-[13px] text-sub-text">
                  {!assessmentResult.accuracyOk
                    ? 'Slow down a little: accuracy comes first, speed follows.'
                    : 'Accuracy is there. Repeat the exercises to make the reaches automatic, then try again.'}
                </p>
              )}
            </>
          ) : (
            <p className="text-[15px] text-text" data-testid="exercise-summary">
              {Math.round(snapshot.result!.netWpm)} wpm · {Math.round(snapshot.result!.accuracy)}% accuracy
            </p>
          )}

          <div className="-mx-1.5 mt-8 flex flex-wrap items-center gap-4 text-[14px]">
            {step.kind === 'exercise' ? (
              <button ref={primaryRef} type="button" className="text-control text-text" onClick={() => goTo(stepIndex + 1)}>
                continue →
              </button>
            ) : assessmentResult?.passed && next ? (
              <a ref={primaryRef} href={next.href} className="text-control text-text no-underline" data-testid="next-lesson">
                next lesson: {next.title} →
              </a>
            ) : assessmentResult?.passed ? (
              <a ref={primaryRef} href="/lessons/" className="text-control text-text no-underline">
                course complete: back to all lessons →
              </a>
            ) : (
              <button ref={primaryRef} type="button" className="text-control text-text" onClick={() => goTo(stepIndex)}>
                try again
              </button>
            )}
            {(step.kind === 'exercise' || assessmentResult?.passed) && (
              <button type="button" className="text-control" onClick={() => goTo(stepIndex)}>
                {step.kind === 'exercise' ? 'repeat' : 'retry'}
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
