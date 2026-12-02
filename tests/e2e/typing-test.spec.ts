import { expect, test, type Page } from '@playwright/test';

/** Reads the target text currently shown, character by character. */
async function targetText(page: Page): Promise<string> {
  return page.locator('[data-testid="words"] .ch').evaluateAll((els) => els.map((e) => e.textContent ?? '').join(''));
}

async function pickDuration(page: Page, seconds: number) {
  await page.locator('fieldset').getByText(String(seconds), { exact: true }).click();
  await expect(page.getByTestId('timer')).toContainText(String(seconds));
  await expect(page.getByTestId('typing-input')).toBeFocused();
}

const states = (page: Page) =>
  page.locator('[data-testid="words"] .ch').evaluateAll((els) =>
    els.map((e) => (e.classList.contains('ch-correct') ? 'c' : e.classList.contains('ch-incorrect') ? 'i' : '.')).join(''),
  );

test.beforeEach(async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await expect(page.getByTestId('typing-input')).toBeFocused();
});

for (const seconds of [15, 30, 60, 120]) {
  test(`${seconds}s test: real typing gives the exact expected result`, async ({ page }) => {
    await pickDuration(page, seconds);
    const text = (await targetText(page)).slice(0, 25);
    await page.keyboard.type(text);

    await page.clock.runFor(seconds * 1000 + 200);
    await expect(page.getByTestId('results')).toBeVisible();

    const expectedWpm = Math.round(25 / 5 / (seconds / 60));
    await expect(page.getByTestId('result-wpm')).toHaveText(String(expectedWpm));
    await expect(page.getByTestId('result-acc')).toHaveText('100%');
    await expect(page.getByTestId('result-keystrokes')).toHaveText('25 / 0');
    await expect(page.getByTestId('result-characters')).toHaveText('25');
    await expect(page.getByTestId('result-time')).toHaveText(`${seconds}s`);
  });
}

test('timer waits for the first keystroke, then counts down', async ({ page }) => {
  await pickDuration(page, 30);
  await page.clock.runFor(10_000);
  await expect(page.getByTestId('timer')).toHaveText(/^30/);

  const text = await targetText(page);
  await page.keyboard.type(text[0]!);
  await page.clock.runFor(5_000);
  await expect(page.getByTestId('timer')).toHaveText(/^25/);
});

test('correct and incorrect characters are highlighted; Backspace corrects', async ({ page }) => {
  const text = await targetText(page);
  const wrong = text[1] === 'q' ? 'z' : 'q';
  await page.keyboard.type(text[0]! + wrong);
  expect((await states(page)).slice(0, 3)).toBe('ci.');

  await page.keyboard.press('Backspace');
  expect((await states(page)).slice(0, 3)).toBe('c..');
});

test('a corrected mistake still counts against accuracy', async ({ page }) => {
  await pickDuration(page, 15);
  const text = await targetText(page);
  const wrong = text[0] === 'q' ? 'z' : 'q';
  await page.keyboard.type(wrong);
  await page.keyboard.press('Backspace');
  await page.keyboard.type(text.slice(0, 10));
  await page.clock.runFor(15_200);

  await expect(page.getByTestId('result-keystrokes')).toHaveText('10 / 1');
  await expect(page.getByTestId('result-acc')).toHaveText('91%'); // 10 / 11
  await expect(page.getByTestId('result-wpm')).toHaveText(String(Math.round(10 / 5 / 0.25))); // 8
});

test('holding a key down types it only once', async ({ page }) => {
  const text = await targetText(page);
  await page.keyboard.down(text[0]!);
  await page.keyboard.down(text[0]!); // auto-repeat (repeat: true)
  await page.keyboard.down(text[0]!);
  await page.keyboard.up(text[0]!);
  expect((await states(page)).slice(0, 2)).toBe('c.');
});

test('paste and keyboard shortcuts are blocked', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.evaluate(() => navigator.clipboard.writeText('the quick brown fox'));
  await page.keyboard.press('ControlOrMeta+V');
  await page.keyboard.press('ControlOrMeta+A');
  expect(await states(page)).not.toMatch(/[ci]/);
  await expect(page.getByTestId('timer')).toHaveText(/^30/); // test never started
});

test('Tab then Enter restarts with a fresh test', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut is a desktop feature');
  const before = await targetText(page);
  await page.keyboard.type(before.slice(0, 5));
  await page.clock.runFor(3_000);

  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Restart test' })).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(page.getByTestId('timer')).toHaveText(/^30/);
  expect(await states(page)).not.toMatch(/[ci]/);
  expect(await targetText(page)).not.toBe(before);
  await expect(page.getByTestId('typing-input')).toBeFocused();
});

test('a restarted test is not finished by the old timer', async ({ page }) => {
  await pickDuration(page, 15);
  await page.keyboard.type((await targetText(page)).slice(0, 3));
  await page.clock.runFor(10_000);
  await page.getByRole('button', { name: 'Restart test' }).click();
  await page.clock.runFor(10_000); // the old test would have ended here
  await expect(page.getByTestId('results')).toBeHidden();
  await expect(page.getByTestId('timer')).toHaveText(/^15/);
});

test('switching tabs pauses the timer', async ({ page }) => {
  await pickDuration(page, 30);
  await page.keyboard.type((await targetText(page)).slice(0, 2));
  await page.clock.runFor(5_000);

  const setHidden = (hidden: boolean) =>
    page.evaluate((h) => {
      Object.defineProperty(document, 'visibilityState', { value: h ? 'hidden' : 'visible', configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);

  await setHidden(true);
  await expect(page.getByTestId('timer')).toContainText('paused');
  await page.clock.runFor(60_000);
  await expect(page.getByTestId('results')).toBeHidden();

  await setHidden(false);
  await page.clock.runFor(1_000);
  await expect(page.getByTestId('timer')).toHaveText(/^24/);
});

test('typing after the test ends changes nothing', async ({ page }) => {
  await pickDuration(page, 15);
  const text = await targetText(page);
  await page.keyboard.type(text.slice(0, 10));
  await page.clock.runFor(15_200);
  await expect(page.getByTestId('result-characters')).toHaveText('10');
  await page.keyboard.type('more letters');
  await page.clock.runFor(5_000);
  await expect(page.getByTestId('result-characters')).toHaveText('10');
});

test('clicking away shows a focus hint; clicking the words resumes', async ({ page, isMobile }) => {
  await page.locator('h2').first().click();
  const hint = isMobile ? 'tap here to start typing' : 'click here or press any key to focus';
  await expect(page.getByText(hint)).toBeVisible();
  await page.getByTestId('words').click({ force: true });
  await expect(page.getByTestId('typing-input')).toBeFocused();
});

test('test pages start with their own duration', async ({ page }) => {
  await page.goto('/typing-test/1-minute/');
  await expect(page.getByTestId('timer')).toHaveText(/^60/);
  await page.goto('/typing-test/30-seconds/');
  await expect(page.getByTestId('timer')).toHaveText(/^30/);
});

test('keys typed immediately after a restart are not lost', async ({ page, isMobile }) => {
  test.skip(isMobile, 'keyboard shortcut is a desktop feature');
  await page.keyboard.type((await targetText(page)).slice(0, 3));
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  // No waiting at all: type the instant the new test exists.
  const fresh = await targetText(page);
  await page.keyboard.type(fresh.slice(0, 4));
  await expect(page.getByTestId('words')).toHaveAttribute('data-state', 'running');
  expect((await states(page)).slice(0, 4)).toBe('cccc');
});
