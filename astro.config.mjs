// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Static site: every page is built to plain HTML at build time.
// Preact (a 4 KB React-compatible library) only ships for components marked with client:* directives.
export default defineConfig({
  site: 'https://academy.aptiwise.org',
  output: 'static',
  trailingSlash: 'always',
  // CSS (~8 KB gzipped) is inlined into each page, so nothing blocks the first paint.
  build: { format: 'directory', inlineStylesheets: 'always' },
  // /progress/ is personal to each visitor, so it stays out of the sitemap (and is noindex).
  integrations: [preact(), sitemap({ filter: (page) => !page.includes('/progress/') })],
  vite: {
    plugins: [tailwindcss()],
    // Never inline assets as data: URLs; the CSP only allows fonts from this site.
    build: { assetsInlineLimit: 0 },
  },
  // Content Security Policy as a <meta> tag on every page. Astro adds hashes for
  // its own inline scripts and styles; everything else must come from this site.
  // (frame-ancestors can't be set in a meta tag: see public/_headers.)
  security: {
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
      ],
    },
  },
});
