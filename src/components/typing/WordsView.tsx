import { memo } from 'preact/compat';
import { useLayoutEffect, useMemo, useRef } from 'preact/hooks';

interface WordProps {
  /** The target word, followed by a space unless it is the last word. */
  text: string;
  /** What was typed for these positions so far. */
  typed: string;
  /** Cursor position inside this word, or -1 if the cursor is elsewhere. */
  cursorAt: number;
}

/**
 * One word. Memoised: a word only re-renders when its typed text or the
 * cursor inside it changes, so long tests stay fast.
 */
const Word = memo(function Word({ text, typed, cursorAt }: WordProps) {
  const letters = Array.from(text);
  const isSpaceLast = text.endsWith(' ');
  const wordLetters = isSpaceLast ? letters.slice(0, -1) : letters;

  const renderChar = (ch: string, i: number) => {
    const t = typed[i];
    const state = t === undefined ? 'pending' : t === ch ? 'correct' : 'incorrect';
    return (
      <span key={i} className={`ch ch-${state}`} data-current={cursorAt === i ? '' : undefined}>
        {ch}
      </span>
    );
  };

  return (
    <>
      <span className="word">{wordLetters.map(renderChar)}</span>
      {isSpaceLast && renderChar(' ', letters.length - 1)}
    </>
  );
});

interface Props {
  target: string;
  typed: string;
  cursor: number;
}

/**
 * Renders the text with per-character states and a thin cursor, and scrolls
 * line by line so the current line stays second from the top.
 */
export function WordsView({ target, typed, cursor }: Props) {
  const innerRef = useRef<HTMLDivElement>(null);

  // Split once per target change into words with their start offsets.
  const words = useMemo(() => {
    const out: { text: string; start: number }[] = [];
    const parts = target.split(' ');
    let start = 0;
    parts.forEach((w, i) => {
      const text = i < parts.length - 1 ? w + ' ' : w;
      out.push({ text, start });
      start += text.length;
    });
    return out;
  }, [target]);

  useLayoutEffect(() => {
    const inner = innerRef.current;
    const current = inner?.querySelector<HTMLElement>('[data-current]');
    if (!inner || !current) return;
    const lineHeight = parseFloat(getComputedStyle(inner).lineHeight);
    const line = Math.round(current.offsetTop / lineHeight);
    inner.style.transform = `translateY(-${Math.max(0, line - 1) * lineHeight}px)`;
  }, [cursor]);

  return (
    <div ref={innerRef} className="words-inner">
      {words.map(({ text, start }) => {
        const end = start + text.length;
        const cursorAt = cursor >= start && cursor < end ? cursor - start : -1;
        return <Word key={start} text={text} typed={typed.slice(start, end)} cursorAt={cursorAt} />;
      })}
    </div>
  );
}
