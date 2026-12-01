import { expect, test } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

test('every page has a strict Content-Security-Policy', async ({ page }) => {
  for (const path of ['/', '/lessons/', '/lessons/home-keys-f-and-j/', '/progress/', '/privacy/']) {
    await page.goto(path);
    const csp = await page.locator('meta[http-equiv="content-security-policy"]').getAttribute('content');
    expect(csp, path).toContain("default-src 'self'");
    expect(csp, path).toContain("object-src 'none'");
    expect(csp, path).not.toContain('unsafe-inline');
    expect(csp, path).not.toContain('unsafe-eval');
  }
});

test('typing, lessons and the dashboard run without CSP violations or third-party requests', async ({ page }) => {
  const violations: string[] = [];
  const external: string[] = [];
  page.on('console', (m) => { if (/Content Security Policy/i.test(m.text())) violations.push(m.text()); });
  page.on('request', (r) => { if (!r.url().startsWith('http://localhost:4321')) external.push(r.url()); });
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', (e) => console.error(`Content Security Policy: ${e.violatedDirective} ${e.blockedURI}`));
  });

  await page.clock.install();
  await page.goto('/');
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type('the quick');
  await expect(page.getByTestId('words')).toHaveAttribute('data-state', 'running');
  await page.clock.runFor(31_000);
  await expect(page.getByTestId('results')).toBeVisible();

  await page.goto('/lessons/shift-and-capital-letters/');
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type('Al');
  await page.goto('/progress/');
  await expect(page.getByTestId('dashboard')).toBeVisible();
  await page.goto('/lessons/');

  expect(violations).toEqual([]);
  expect(external).toEqual([]);
});

test('the client bundle stays small (gzip budget)', () => {
  const dir = 'dist/_astro';
  const js = readdirSync(dir).filter((f) => f.endsWith('.js'));
  const sizes = js.map((f) => ({ f, gz: gzipSync(readFileSync(`${dir}/${f}`), { level: 9 }).length }));
  const total = sizes.reduce((s, x) => s + x.gz, 0);
  expect(total, JSON.stringify(sizes)).toBeLessThan(40 * 1024); // was ~84 KB with React
  for (const { f, gz } of sizes) expect(gz, f).toBeLessThan(15 * 1024);
});

test('no secrets or environment values in the built site', () => {
  const files = readdirSync('dist/_astro').filter((f) => f.endsWith('.js')).map((f) => readFileSync(`dist/_astro/${f}`, 'utf8'));
  for (const src of files) {
    expect(src).not.toMatch(/sk_live|BEGIN (RSA )?PRIVATE KEY|SUPABASE|CASHFREE|import\.meta\.env/);
  }
});
