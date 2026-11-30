# Typing engine

Pure TypeScript. No React, no DOM, no timers of its own. UI code imports from `@/engine` only.

| File | Responsibility |
|---|---|
| `types.ts` | Shared types (`Clock`, `InputAction`, `SessionSnapshot`, `TestResult`) |
| `timer.ts` | `CountdownTimer`: elapsed/remaining from an injected monotonic clock; pause/resume; never negative |
| `metrics.ts` | Pure metric functions (below) |
| `keymap.ts` | Browser events → engine actions; blocks repeats, shortcuts, paste, drop, autocorrect |
| `word-generator.ts` | Random words from a list with an injected `random()`; no repeats within 10 words |
| `typing-session.ts` | `TypingSession` state machine: `idle → running → finished`; records mistakes per expected character |
| `fingers.ts` | US QWERTY finger map: character → key, finger and which Shift to hold |
| `assessment.ts` | Lesson pass/fail against `MasteryCriteria` (rounded, as displayed) and the most-missed keys |

## Metric definitions

A "word" is 5 characters, spaces included.

| Metric | Formula | Notes |
|---|---|---|
| **Net WPM** | correct characters ÷ 5 ÷ minutes | "Correct characters" = positions that match the target **at the end**, so a fixed mistake counts as correct here |
| **Raw WPM** | all character keystrokes ÷ 5 ÷ minutes | Includes mistakes and characters later deleted. Backspace is not a character keystroke |
| **Accuracy** | correct keystrokes ÷ all character keystrokes × 100 | Counted when typed and never removed, so **a corrected mistake still lowers accuracy** |
| **Consistency** | `100 × (1 − σ ÷ μ)`, clamped to 0–100 | μ and σ are the mean and population standard deviation of raw WPM in each **full** second. `null` (shown as "–") with fewer than 2 seconds or no typing |

Edge cases: zero elapsed time → 0 WPM; zero attempts → 0% accuracy; remaining time is clamped at 0.

## Session rules

- The timer starts on the **first character** (Backspace alone does not start it).
- `tick()` (called by the UI every 100 ms) finishes the test when time is up.
  A key pressed after time ran out but before the next tick finishes the test and is **not** counted.
- The test finishes **exactly once**; input after that is ignored.
- `setHidden(true)` pauses the timer (tab hidden); hidden time is not counted and typing is ignored while paused.
- Restart = a **new** `TypingSession`. The old one's interval is cleared by the UI, and since the engine
  never schedules timers, nothing from an old test can reach a new one.
- Timed tests get more words automatically (`moreWords`). Fixed texts (lessons, later) finish on the last character.

## Elapsed time

`performance.now()` in browsers (monotonic: unaffected by system clock changes). Tests inject a fake clock.
