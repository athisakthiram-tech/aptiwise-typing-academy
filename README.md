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
| 2 | Typing engine: input, timer, net/raw WPM, accuracy, consistency, results | **Done (this PR)** |
| 3 | 30 lessons | Planned |
| 4 | Progress dashboard (browser storage) | Planned |
| 5 | SEO expansion, accessibility, performance | Planned |
| 6 | Cloudflare Pages deployment and domain | Planned (needs owner approval) |

## Tech stack

- [Astro](https://astro.build) with static output: every page is plain HTML built ahead of time.
- React only for interactive "islands" (currently just the typing test area).
- TypeScript (strict), Tailwind CSS v4.
- Vitest for unit tests, Playwright for browser tests (desktop and mobile).
- No backend, no database, no authentication, no paid or AI APIs.

## Getting started

Requires Node.js 20.3 or newer.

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
| `sub-text` | `#808489` | **small** secondary text: nav, hints, footer (4.63:1, WCAG AA) |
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
    typing/useTypingTest.ts      React glue: session, ticks, tab visibility
  engine/                typing engine: pure TypeScript, no UI (see src/engine/README.md)
  content/words/         word lists (content only, no logic)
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

## Routes

`/`, `/typing-test/`, `/typing-test/1-minute/`, `/typing-test/30-seconds/`, `/typing-practice/`,
`/about/`, `/contact/`, `/privacy/`, `/terms/`, plus a `404` page.
`sitemap-index.xml` is generated at build time; `robots.txt` lives in `public/`.

## Deployment (Phase 6, not done yet)

Planned: a new, independent Cloudflare Pages project connected to this repository
(build command `npm run build`, output directory `dist`), then a `CNAME` for `academy` on aptiwise.org
pointing at the Pages project. **No DNS or production changes are made without the owner's explicit approval.**
The root domain and the CRM deployment are never touched.
