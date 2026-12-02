# AptiWise Typing Academy

A free, minimalist typing speed test and touch-typing course.
Future home: **https://academy.aptiwise.org** (not deployed yet).

This project is **completely separate from the AptiWise CRM** (`athisakthiram-tech/aptiwise`, aptiwise.org):
own repository, no shared database, no shared login, no shared secrets, and its own future Cloudflare Pages project.

## Status

| Phase | Scope | Status |
|---|---|---|
| 0 | Audit and architecture | Done |
| 1 | Foundation: setup, design system (minimalist dark theme), homepage, SEO pages | Done |
| 2 | Typing engine: input, timer, net/raw WPM, accuracy, consistency, results | Done |
| 3 | 30 lessons with exercises, assessments and finger guidance | Done |
| 4 | Saved progress (localStorage) and learner dashboard | Done |
| 5 | SEO, accessibility (WCAG 2.2 AA), performance and security hardening | **Done (this PR)** |
| 6 | Cloudflare Pages deployment and domain | In progress: build config and deployment guide (this PR); deploy after owner approval |

## Tech stack

- [Astro](https://astro.build) with static output: every page is plain HTML built ahead of time.
- [Preact](https://preactjs.com) (React-compatible, ~10 KB) only for interactive "islands": the typing test, lessons, lesson list and dashboard.
- TypeScript (strict), Tailwind CSS v4.
- Vitest for unit tests, Playwright for browser tests (desktop and mobile).
- No backend, no database, no authentication, no paid or AI APIs.

## Getting started

Requires Node.js 22.23.4 or newer (the version used to build and test is pinned in `.node-version`: 22.23.5).

```bash
npm install
npm run dev        # http://localhost:4321
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server with hot reload |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run check` | TypeScript and Astro type check |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) against the production build. Run `npm run build` first; install browsers once with `npx playwright install chromium` |
| `npm run verify` | All of the above in order |

If Playwright can't download its browser, point it at an installed Chrome:
`PW_CHROME_PATH=/path/to/chrome npm run test:e2e`.

## Design system

Premium minimalist dark theme: typing is the hero, controls are plain text, whitespace instead of borders and cards.
All colours are CSS variables in `src/styles/global.css`:

| Token | Value | Use |
|---|---|---|
| `bg` | `#191a1b` | page background |
| `surface` | `#242629` | focus backgrounds, key hints |
| `text` | `#d6d6d0` | primary text |
| `sub` | `#777b80` | untyped words and other **large** secondary text (4.09:1, large-text only) |
| `sub-text` | `#8c9095` | **small** secondary text: nav, hints, footer (5.43:1 on bg, 4.72:1 on surface, WCAG AA) |
| `accent` | `#e2b714` | used sparingly: selected option, timer, cursor |
| `correct` | `#77b88a` | correctly typed characters |
| `error` | `#ca6b6b` | mistakes (also underlined, so not colour-only) |

Fonts are self-hosted: JetBrains Mono for typing, Inter for the interface. Two weights only (400, 500).
Motion is limited to colour fades and the cursor blink, and respects `prefers-reduced-motion`.

## Project structure

```
src/
  config/site.ts         site name, URL, navigation, test durations (single source of truth)
  styles/global.css      Tailwind + theme tokens (all colours live here)
  layouts/BaseLayout.astro
  components/
    seo/Seo.astro        title, description, canonical, Open Graph
    layout/              Header, Nav, Footer, Container
    ui/Button.astro
    typing/TypingTest.tsx        typing test UI (input, settings, restart)
    typing/WordsView.tsx         character highlighting, cursor, line scrolling
    typing/ResultsView.tsx       results screen
    typing/TypingSurface.tsx     shared typing area (hidden input, highlighting, focus) for test and lessons
    typing/useEngineSession.ts   React glue: session snapshot, ticks, tab visibility
    typing/useTypingTest.ts      timed test settings and restart
    lessons/LessonPractice.tsx   exercises → assessment flow, pass/fail feedback
    lessons/KeyboardGuide.tsx    keyboard that highlights the next key and names the finger
  engine/                typing engine: pure TypeScript, no UI (see src/engine/README.md)
  content/words/         word lists (content only, no logic)
  content/lessons/       the 30 lessons as typed data (beginner.ts, intermediate.ts, advanced.ts)
  pages/                 one file per route
tests/
  unit/                  Vitest
  e2e/                   Playwright
```

Rule of thumb: **logic in `engine/`, content in `content/`, display in `components/`.**
The engine never imports UI code, so it can be tested on its own.

## How results are calculated

Full definitions and edge cases are in [`src/engine/README.md`](src/engine/README.md).

- **Net WPM** = correct characters ÷ 5 ÷ minutes
- **Raw WPM** = all character keystrokes ÷ 5 ÷ minutes
- **Accuracy** = correct keystrokes ÷ all keystrokes × 100 (fixed mistakes still count)
- **Consistency** = 100 × (1 − standard deviation ÷ mean) of per-second raw WPM

## Lessons

30 lessons in three levels (beginner 1–10, intermediate 11–20, advanced 21–30), stored as typed data in
`src/content/lessons/`. Each lesson has an objective, explanation, new keys, finger tips, 1–3 guided exercises
and an assessment with measurable targets:

| Level | Accuracy target | Speed target |
|---|---|---|
| Beginner | 90% | none for lessons 1–5, then 8–12 wpm |
| Intermediate | 93% | 12–18 wpm |
| Advanced | 95% | 15–25 wpm |

Both targets are compared after rounding, exactly as shown on screen. Unit tests guarantee that **no lesson
uses a key before it has been taught**, that every new key is practised, and that targets never jump backwards.

To add or edit a lesson, change the data file and run `npm test`; the curriculum tests will flag mistakes.

## Saved progress

Progress is stored in the browser's `localStorage` under `aptiwise-type:progress` by a versioned,
React-independent module in `src/progress/`:

| File | Job |
|---|---|
| `schema.ts` | Types, `CURRENT_VERSION`, field-by-field validation (bad entries dropped, not the whole record) |
| `migrate.ts` | Parses stored data: `empty`, `ok`, `migrated`, `corrupt` (backed up to `…:backup`, fresh start) or `future` (newer version: left untouched) |
| `progress.ts` | Pure updates: lesson attempts, test results, personal bests, lesson states, dashboard summary |
| `store.ts` | Saves on every change; never throws; in-memory fallback when storage is blocked or full; cross-tab sync |

Only results are stored (no names, typed text or device details). A lesson is **completed** once its assessment
is passed and stays completed. Bests only go up. **Reset progress** on `/progress/` deletes everything after a
confirmation. To change the stored shape, add a migration step in `migrate.ts` and bump `CURRENT_VERSION`.

## Quality budgets (Phase 5)

| Area | What is enforced | Where |
|---|---|---|
| JavaScript | all client JS < 40 KB gzipped, no file > 15 KB (currently ~27 KB total) | `tests/e2e/security.spec.ts` |
| Accessibility | zero axe-core WCAG 2.0/2.1/2.2 A+AA violations on every page type and key states | `tests/e2e/a11y.spec.ts` |
| Security | strict CSP on every page (no `unsafe-inline`/`unsafe-eval`), no third-party requests, no secrets in bundles | `tests/e2e/security.spec.ts` |
| No JavaScript | pages readable, lesson links work, interactive areas explain themselves | `tests/e2e/no-js.spec.ts` |

- **CSP**: emitted by Astro (`security.csp` in `astro.config.mjs`) as a hashed `<meta>` tag. Don't add inline
  `style="…"` attributes or external scripts/fonts; they will be blocked. `public/_headers` adds the headers a meta
  tag can't (frame-ancestors, nosniff, Referrer-Policy, Permissions-Policy) once deployed on Cloudflare Pages.
- **Fonts**: self-hosted, Latin files preloaded; assets are never inlined as `data:` URLs.
- **CSS** is inlined into each page (no render-blocking request).
- No analytics, tracking or third-party requests.

## Routes

`/`, `/typing-test/`, `/typing-test/1-minute/`, `/typing-test/30-seconds/`, `/typing-practice/`,
`/about/`, `/contact/`, `/privacy/`, `/terms/`, `/lessons/`, 30 lesson pages at `/lessons/{slug}/`, `/progress/` (noindex, not in the sitemap), plus a `404` page.
`sitemap-index.xml` is generated at build time; `robots.txt` lives in `public/`.

## Deployment

Cloudflare Pages, as an independent project, at **academy.aptiwise.org**.
Build command `npm run build`, output directory `dist`, Node from `.node-version`.

Full step-by-step guide, verification checklist and **rollback** instructions: [`DEPLOYMENT.md`](DEPLOYMENT.md).
The academy only adds one DNS record (`academy`); the root domain and the CRM Worker are never touched.
