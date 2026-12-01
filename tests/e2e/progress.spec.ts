import { expect, test, type Page } from '@playwright/test';

const KEY = 'aptiwise-type:progress';
/**
 * These tests pause the fake clock for exact timings. Preact runs effects
 * (focus, saving) on the next animation frame, which a paused clock never
 * reaches, so move it on a little after interactions. This never affects
 * measured typing time, which starts at the first keystroke.
 */
const settle = (page: Page) => page.clock.runFor(200);
const target = (page: Page) =>
  page.locator('[data-testid="words"] .ch').evaluateAll((els) => els.map((e) => e.textContent ?? '').join(''));

/**
 * Takes a lesson's assessment with a controlled clock: types `mistakes` wrong
 * keys (each fixed with Backspace) and spreads the text over `seconds`, so
 * the expected speed and accuracy are exact.
 */
async function takeAssessment(page: Page, slug: string, opts: { seconds: number; mistakes?: number; wrongAll?: boolean }) {
  await page.goto(`/lessons/${slug}/`);
  await page.getByRole('button', { name: 'assessment' }).click();
  await settle(page);
  await expect(page.getByTestId('typing-input')).toBeFocused();
  const text = await target(page);
  if (opts.wrongAll) {
    await page.keyboard.type(text.replace(/[a-z]/g, (c) => (c === 'q' ? 'z' : 'q')));
  } else {
    for (let i = 0; i < (opts.mistakes ?? 0); i++) {
      await page.keyboard.type(text[0] === 'q' ? 'z' : 'q');
      await page.keyboard.press('Backspace');
    }
    const half = Math.floor(text.length / 2);
    await page.keyboard.type(text.slice(0, half));
    await page.clock.runFor(opts.seconds * 1000);
    await page.keyboard.type(text.slice(half));
  }
  await settle(page);
  await expect(page.getByTestId('assessment-verdict')).toBeVisible();
  return text;
}

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-01T10:00:00Z') });
  await page.goto('/');
  await page.clock.pauseAt(new Date('2026-12-01T10:00:05Z'));
});

test('a passed lesson survives a refresh and shows on the lesson list', async ({ page }) => {
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Passed');

  await page.reload();
  await settle(page);
  await expect(page.getByTestId('lesson-best')).toContainText('completed · 1 attempt');

  await page.goto('/lessons/');
  await settle(page);
  await expect(page.getByTestId('lessons-summary')).toContainText('1 / 30 completed');
  const items = page.getByTestId('lessons-beginner').locator('li');
  await expect(items.nth(0)).toHaveAttribute('data-state', 'completed');
  await expect(items.nth(1)).toHaveAttribute('data-state', 'current');
  await expect(items.nth(2)).toHaveAttribute('data-state', 'upcoming');
  await expect(items.nth(0)).toContainText('(completed)'); // screen-reader text, not colour only
});

test('progress survives a browser restart', async ({ page, browser }) => {
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  const saved = await page.context().storageState();

  const restarted = await browser.newContext({ storageState: saved });
  const again = await restarted.newPage();
  await again.goto('/progress/');
  await expect(again.getByTestId('completed-count')).toHaveText('1');
  await restarted.close();
});

test('the dashboard shows exactly what was achieved', async ({ page }) => {
  // Lesson 1: one corrected mistake, typed over 30 seconds.
  const text = await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30, mistakes: 1 });
  const lessonWpm = Math.round(text.length / 5 / 0.5);
  const lessonAcc = Math.round((text.length / (text.length + 1)) * 100);
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Passed');

  // Lesson 2: failed (every letter wrong).
  await takeAssessment(page, 'middle-fingers-d-and-k', { seconds: 0, wrongAll: true });
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Not yet');

  // A 15 s typing test: 25 correct characters = 20 wpm, 100%.
  await page.goto('/');
  await page.locator('fieldset').getByText('15', { exact: true }).click();
  await settle(page);
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type((await target(page)).slice(0, 25));
  await page.clock.runFor(15_200);
  await expect(page.getByTestId('results')).toBeVisible();

  await page.goto('/progress/');
  await settle(page);
  await expect(page.getByTestId('completed-count')).toHaveText('1');
  await expect(page.getByTestId('percent')).toHaveText('3%'); // 1 of 30
  await expect(page.getByTestId('recommended')).toContainText('Lesson 2: Middle fingers: D and K');
  const best = Math.max(lessonWpm, 20);
  await expect(page.getByTestId('best-wpm')).toHaveText(`${best} wpm`);
  await expect(page.getByTestId('best-accuracy')).toHaveText('100%');
  await expect(page.getByTestId('best-wpm-source')).toHaveText(best === 20 ? 'typing test, 15 s' : 'lesson 1');

  const rows = page.getByTestId('activity').locator('li');
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText('typing test · 15 s');
  await expect(rows.nth(0)).toContainText('20 wpm · 100%');
  await expect(rows.nth(1)).toContainText('lesson 2');
  await expect(rows.nth(1)).toContainText('not yet');
  await expect(rows.nth(2)).toContainText('lesson 1');
  await expect(rows.nth(2)).toContainText(`passed · ${lessonWpm} wpm · ${lessonAcc}%`);
});

test('retrying a completed lesson can set a new personal best', async ({ page }) => {
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 60 }); // slow
  await page.getByRole('button', { name: 'retry' }).click();
  await settle(page);
  await expect(page.getByTestId('typing-input')).toBeFocused();
  const text = await target(page);
  const half = Math.floor(text.length / 2);
  await page.keyboard.type(text.slice(0, half));
  await page.clock.runFor(20_000); // faster than before
  await page.keyboard.type(text.slice(half));
  await settle(page);

  await expect(page.getByTestId('new-best')).toContainText('speed');
  await expect(page.getByTestId('lesson-best')).toContainText(`${Math.round(text.length / 5 / (20 / 60))} wpm`);
  await expect(page.getByTestId('lesson-best')).toContainText('2 attempts');
});

test('a failed retry never un-completes a lesson', async ({ page }) => {
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  await page.getByRole('button', { name: 'retry' }).click();
  await settle(page);
  await expect(page.getByTestId('typing-input')).toBeFocused();
  const text = await target(page);
  await page.keyboard.type(text.replace(/[fj]/g, (c) => (c === 'f' ? 'j' : 'f')));
  await settle(page);
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Not yet');
  await expect(page.getByTestId('lesson-best')).toContainText('completed · 2 attempts');
});

test('reset asks for confirmation; cancel keeps progress, confirm deletes it', async ({ page }) => {
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  await page.goto('/progress/');
  await settle(page);
  await expect(page.getByTestId('completed-count')).toHaveText('1');

  await page.getByRole('button', { name: 'reset progress' }).click();
  await settle(page);
  await expect(page.getByRole('alertdialog')).toContainText("can't be undone");
  await expect(page.getByRole('button', { name: 'cancel' })).toBeFocused(); // safe default
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('completed-count')).toHaveText('1');

  await page.getByRole('button', { name: 'reset progress' }).click();
  await page.getByRole('button', { name: 'yes, delete progress' }).click();
  await expect(page.getByTestId('completed-count')).toHaveText('0');
  await expect(page.getByTestId('empty')).toBeVisible();
  expect(await page.evaluate((k) => localStorage.getItem(k), KEY)).toBeNull();

  await page.goto('/lessons/');
  await settle(page);
  await expect(page.getByTestId('lessons-beginner').locator('li').nth(0)).toHaveAttribute('data-state', 'current');
});

test('the empty dashboard is honest', async ({ page }) => {
  await page.goto('/progress/');
  await settle(page);
  await expect(page.getByTestId('completed-count')).toHaveText('0');
  await expect(page.getByTestId('recommended')).toContainText('Lesson 1: Find your home: F and J');
  await expect(page.getByTestId('empty')).toBeVisible();
  await expect(page.getByTestId('best-wpm')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'reset progress' })).toHaveCount(0);
});

test('corrupted saved data does not break the site and is backed up', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.evaluate((k) => localStorage.setItem(k, '{"version":1,"lessons":'), KEY);
  await page.goto('/progress/');
  await settle(page);
  await expect(page.getByTestId('corrupt-note')).toBeVisible();
  await expect(page.getByTestId('completed-count')).toHaveText('0');
  expect(await page.evaluate(() => localStorage.getItem('aptiwise-type:progress:backup'))).toBe('{"version":1,"lessons":');

  // And the site keeps working: a new pass is saved normally.
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  await page.goto('/progress/');
  await settle(page);
  await expect(page.getByTestId('completed-count')).toHaveText('1');
  expect(errors).toEqual([]);
});

test('blocked storage: lessons still work and the dashboard explains', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => { throw new DOMException('blocked', 'SecurityError'); };
  });
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Passed');
  await expect(page.getByTestId('lesson-best')).toContainText('completed'); // kept in memory for this visit
  await page.goto('/progress/');
  await settle(page);
  await expect(page.getByTestId('not-persistent')).toBeVisible();
  expect(errors).toEqual([]);
});

test('progress is shared between open tabs', async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto('/lessons/');
  await settle(other);
  await expect(other.getByTestId('lessons-beginner').locator('li').nth(0)).toHaveAttribute('data-state', 'current');
  await takeAssessment(page, 'home-keys-f-and-j', { seconds: 30 });
  await settle(other);
  await expect(other.getByTestId('lessons-beginner').locator('li').nth(0)).toHaveAttribute('data-state', 'completed');
});
