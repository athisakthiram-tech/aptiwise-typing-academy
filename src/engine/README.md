# Typing engine (Phase 2)

Pure TypeScript, no React and no DOM. It will own:

- comparing typed characters with the target text
- Backspace and error tracking
- the timer (monotonic, pause on hidden tab)
- WPM, raw WPM and accuracy

UI components call the engine; the engine never imports UI code.
Empty in Phase 1 on purpose.
