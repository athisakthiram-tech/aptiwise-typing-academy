// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Static site: every page is built to plain HTML at build time.
// React only ships to the browser for components marked with client:* directives.
export default defineConfig({
  site: 'https://academy.aptiwise.org',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  // /progress/ is personal to each visitor, so it stays out of the sitemap (and is noindex).
  integrations: [react(), sitemap({ filter: (page) => !page.includes('/progress/') })],
  vite: { plugins: [tailwindcss()] },
});
