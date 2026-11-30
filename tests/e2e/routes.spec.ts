import { expect, test } from '@playwright/test';

const routes = [
  { path: '/', h1: 'Test your typing speed' },
  { path: '/typing-test/', h1: 'Typing test' },
  { path: '/typing-test/1-minute/', h1: '1 minute typing test' },
  { path: '/typing-test/30-seconds/', h1: '30 second typing test' },
  { path: '/typing-practice/', h1: 'Typing practice' },
  { path: '/about/', h1: 'About AptiWise Type' },
  { path: '/contact/', h1: 'Contact' },
  { path: '/privacy/', h1: 'Privacy Policy' },
  { path: '/terms/', h1: 'Terms of Use' },
  { path: '/lessons/', h1: 'Typing lessons' },
  { path: '/progress/', h1: 'Your progress' },
  { path: '/lessons/home-keys-f-and-j/', h1: 'Find your home: F and J' },
];

for (const route of routes) {
  test(`${route.path} loads with SEO basics and no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));

    const res = await page.goto(route.path);
    expect(res?.status()).toBe(200);

    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(route.h1);
    await expect(page).toHaveTitle(/AptiWise Type/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://academy.aptiwise.org${route.path}`);
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    // No sideways scrolling on any screen size.
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    expect(errors).toEqual([]);
  });
}

test('unknown pages show the 404 page and are not indexed', async ({ page }) => {
  const res = await page.goto('/does-not-exist/');
  expect(res?.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText("This page doesn't exist");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');
});


test('keyboard-only: skip link, radio arrows and nav are reachable', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Keyboard navigation is checked on desktop');
  await page.goto('/');
  await expect(page.getByTestId('typing-input')).toBeFocused();
  // The test grabs focus on load, so walk the page with the keyboard from the logo:
  // Shift+Tab must land on the skip link (the first stop on the page), and it must show.
  await page.getByRole('link', { name: 'AptiWise Type home' }).focus();
  await page.keyboard.press('Shift+Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();

  // Duration options are a native radio group, so arrow keys move between them.
  await page.getByRole('radio', { name: '30' }).focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('radio', { name: '60' })).toBeChecked();
});

test('robots.txt and sitemap are published', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(await robots.text()).toContain('Sitemap: https://academy.aptiwise.org/sitemap-index.xml');
  const sitemap = await request.get('/sitemap-0.xml');
  const xml = await sitemap.text();
  for (const p of ['/', '/typing-test/', '/typing-test/1-minute/', '/typing-test/30-seconds/', '/typing-practice/', '/about/']) {
    expect(xml).toContain(`<loc>https://academy.aptiwise.org${p}</loc>`);
  }
  expect(xml).toContain('<loc>https://academy.aptiwise.org/lessons/</loc>');
  expect(xml.match(/<loc>https:\/\/academy\.aptiwise\.org\/lessons\/[a-z0-9-]+\/<\/loc>/g)).toHaveLength(30);
  expect(xml).not.toContain('404');
  expect(xml).not.toContain('/progress/');
});
