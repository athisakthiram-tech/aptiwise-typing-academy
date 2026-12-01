import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('pages are readable without JavaScript', async ({ page }) => {
  for (const [path, h1] of [
    ['/', 'Test your typing speed'],
    ['/typing-test/1-minute/', '1 minute typing test'],
    ['/lessons/', 'Typing lessons'],
    ['/lessons/top-row-e-and-i/', 'Up to E and I'],
    ['/privacy/', 'Privacy Policy'],
  ] as const) {
    await page.goto(path);
    await expect(page.locator('h1'), path).toHaveText(h1);
    await expect(page.getByRole('navigation', { name: 'Main' }).getByRole('link')).toHaveCount(4);
  }
});

// Playwright's text search skips <noscript>, so target the elements directly.
test('interactive areas explain that they need JavaScript', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('noscript p')).toBeVisible();
  await expect(page.locator('noscript p')).toContainText('The interactive typing area needs JavaScript.');
  await page.goto('/lessons/home-keys-f-and-j/');
  await expect(page.locator('noscript p')).toContainText('The practice area needs JavaScript.');
  await expect(page.getByText('Rest your left index finger on F', { exact: false })).toBeVisible();
  await page.goto('/progress/');
  await expect(page.locator('noscript p')).toContainText('needs JavaScript to be shown');
});

test('the lesson list and every lesson link work without JavaScript', async ({ page }) => {
  await page.goto('/lessons/');
  await expect(page.locator('main ol li a')).toHaveCount(30);
  await page.getByRole('link', { name: /Find your home: F and J/ }).click();
  await expect(page.locator('h1')).toHaveText('Find your home: F and J');
});
