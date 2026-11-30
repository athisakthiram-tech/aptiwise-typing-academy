import { describeKey, keyboardRows, keyFor } from '@/engine';

/** Row indent in key widths, so the keys stagger like a real keyboard. */
const rowOffset = ['0', '0.75rem', '1.1rem', '1.65rem'];

/**
 * Quiet QWERTY keyboard that highlights the next key (and Shift, if needed)
 * and names the finger in words, so colour is never the only cue.
 * Desktop only: phones use an on-screen keyboard.
 */
export function KeyboardGuide({ nextChar }: { nextChar: string | undefined }) {
  const info = nextChar ? keyFor(nextChar) : null;
  const target = info?.key;

  const keyClass = (active: boolean) =>
    `flex h-8 items-center justify-center rounded font-mono text-[12px] transition-colors duration-100 ${
      active ? 'bg-surface text-accent outline outline-1 outline-accent' : 'bg-surface/50 text-sub-text'
    }`;

  return (
    <div className="hidden sm:block" data-testid="keyboard-guide">
      <div aria-hidden="true" className="mx-auto w-fit space-y-1.5">
        {keyboardRows.map((row, r) => (
          <div key={r} className="flex gap-1.5" style={{ paddingLeft: rowOffset[r] }}>
            {r === 3 && <span className={`${keyClass(info?.shift === 'left')} w-14`}>shift</span>}
            {row.map((k) => (
              <span key={k} className={`${keyClass(k === target)} w-8`} data-key={k} data-active={k === target ? '' : undefined}>
                {k === 'f' || k === 'j' ? <span className="underline decoration-sub underline-offset-4">{k}</span> : k}
              </span>
            ))}
            {r === 3 && <span className={`${keyClass(info?.shift === 'right')} w-16`}>shift</span>}
          </div>
        ))}
        <div className="flex justify-center pt-0.5">
          <span className={`${keyClass(target === ' ')} w-64`}>space</span>
        </div>
      </div>
      <p className="mt-4 text-center font-mono text-[13px] text-sub-text" data-testid="next-key">
        {nextChar ? <>next <span className="text-text">{describeKey(nextChar)}</span></> : ' '}
      </p>
    </div>
  );
}
