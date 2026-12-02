import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** WCAG 2.0/2.1/2.2 A and AA rules. */
const WCAG = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

async function expectNoViolations(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(WCAG).analyze();
  const summary = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).slice(0, 3).join(' | ')}`);
  expect(summary, label).toEqual([]);
}

const target = (page: Page) =>
  page.locator('[data-testid="words"] .ch').evaluateAll((els) => els.map((e) => e.textContent ?? '').join(''));

for (const path of [
  '/', '/typing-test/', '/typing-test/1-minute/', '/typing-test/30-seconds/', '/typing-practice/',
  '/lessons/', '/lessons/home-keys-f-and-j/', '/lessons/shift-and-capital-letters/', '/lessons/final-assessment/',
  '/progress/', '/about/', '/contact/', '/privacy/', '/terms/', '/missing-page/',
]) {
  test(`axe WCAG 2.2 AA: ${path}`, async ({ page }) => {
    await page.goto(path);
    await expectNoViolations(page, path);
  });
}

test('axe: typing test while typing and on the results screen', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.getByTestId('typing-input')).toBeFocused();
  const text = await target(page);
  await page.keyboard.type(text.slice(0, 6) + 'x');
  await expectNoViolations(page, 'typing');
  await page.clock.runFor(31_000);
  await expect(page.getByTestId('results')).toBeVisible();
  await expectNoViolations(page, 'results');
});

test('axe: lesson results, dashboard with data and the reset dialog', async ({ page }) => {
  await page.goto('/lessons/home-keys-f-and-j/');
  await page.getByRole('button', { name: 'assessment' }).click();
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type((await target(page)).replace(/f/g, 'j'));
  await expect(page.getByTestId('assessment-verdict')).toBeVisible();
  await expectNoViolations(page, 'lesson result');

  await page.goto('/progress/');
  await expect(page.getByTestId('activity')).toBeVisible();
  await expectNoViolations(page, 'dashboard');
  await page.getByRole('button', { name: 'reset progress' }).click();
  await expectNoViolations(page, 'reset dialog');
});

test('every control is reachable by keyboard and shows a visible focus ring', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard navigation is a desktop check');
  await page.goto('/lessons/');
  const seen: string[] = [];
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press('Tab');
    const info = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement;
      const cs = getComputedStyle(el);
      return { text: (el.textContent ?? '').trim().slice(0, 30), outline: cs.outlineStyle, width: parseFloat(cs.outlineWidth) };
    });
    seen.push(info.text);
    expect(info.outline, `focus ring on "${info.text}"`).not.toBe('none');
    expect(info.width).toBeGreaterThanOrEqual(2);
  }
  expect(seen).toContain('Skip to content');
});

test('screen-reader announcements: start, 10 seconds left, pause and finish', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.locator('fieldset').getByText('15', { exact: true }).click();
  await expect(page.getByTestId('typing-input')).toBeFocused();
  const announcer = page.getByTestId('announcer');
  await expect(announcer).toHaveText('');
  await expect(page.getByTestId('typing-input')).toHaveAccessibleDescription(/^Next: /);

  await page.keyboard.type((await target(page)).slice(0, 5));
  await expect(announcer).toHaveText('Test started. 15 seconds.');
  await page.clock.runFor(5_500);
  await expect(announcer).toHaveText('10 seconds left.');

  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(announcer).toHaveText('Test paused while the page is hidden.');
  await page.evaluate(() => {
    Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await page.clock.runFor(10_000);
  await expect(announcer).toHaveText(/^Test complete\. \d+ words per minute, 100 percent accuracy\.$/);
});

test('lesson status in the list is not shown by colour or symbol alone', async ({ page }) => {
  await page.goto('/lessons/');
  await expect(page.getByTestId('lessons-beginner').locator('li').first()).toContainText('(current)');
});
