import type { TestResult } from '@/engine';

const round = (n: number) => Math.round(n);

/** Minimal results: net WPM first, everything else small underneath. */
export function ResultsView({ result }: { result: TestResult }) {
  const seconds = Math.round(result.elapsedMs / 1000);
  const stats: { label: string; value: string; hint: string }[] = [
    { label: 'acc', value: `${round(result.accuracy)}%`, hint: 'correct keystrokes ÷ all keystrokes' },
    { label: 'raw', value: `${round(result.rawWpm)}`, hint: 'all keystrokes, including mistakes' },
    {
      label: 'consistency',
      value: result.consistency === null ? '–' : `${round(result.consistency)}%`,
      hint: 'how even your pace was, second by second',
    },
    {
      label: 'keystrokes',
      value: `${result.correctKeystrokes} / ${result.incorrectKeystrokes}`,
      hint: 'correct / incorrect',
    },
    { label: 'characters', value: `${result.correctChars}`, hint: 'correct characters at the end' },
    { label: 'time', value: `${seconds}s`, hint: 'typing time' },
  ];

  return (
    <div className="font-mono">
      <p className="flex items-baseline gap-3">
        <span className="text-6xl text-text sm:text-7xl" data-testid="result-wpm">{round(result.netWpm)}</span>
        <span className="text-[13px] text-sub-text">wpm</span>
      </p>
      <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} title={s.hint}>
            <dt className="text-[12px] text-sub-text">{s.label}</dt>
            <dd className="mt-1 text-xl text-text" data-testid={`result-${s.label}`}>{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
