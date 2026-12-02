import { expect, test, type Page } from '@playwright/test';
import { lessons } from '../../src/content/lessons';

const target = (page: Page) =>
  page.locator('[data-testid="words"] .ch').evaluateAll((els) => els.map((e) => e.textContent ?? '').join(''));

/** Types the whole current step text exactly. */
async function typeStep(page: Page) {
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type(await target(page));
}

test('the lesson list shows all 30 lessons in three levels', async ({ page }) => {
  await page.goto('/lessons/');
  for (const level of ['beginner', 'intermediate', 'advanced']) {
    await expect(page.getByTestId(`lessons-${level}`).locator('li')).toHaveCount(10);
  }
  await page.getByRole('link', { name: /Find your home: F and J/ }).click();
  await expect(page).toHaveURL(/\/lessons\/home-keys-f-and-j\/$/);
});

test('the academy link in the header opens the lessons', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'academy' }).click();
  await expect(page).toHaveURL(/\/lessons\/$/);
});

test('every lesson page loads with its content, SEO tags and no errors', async ({ page }) => {
  test.slow();
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  for (const l of lessons) {
    const res = await page.goto(`/lessons/${l.slug}/`);
    expect(res?.status(), l.slug).toBe(200);
    await expect(page.locator('h1')).toHaveText(l.title);
    await expect(page).toHaveTitle(new RegExp(`Lesson ${l.id}:`));
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://academy.aptiwise.org/lessons/${l.slug}/`);
    await expect(page.getByTestId('pass-criteria')).toContainText(`${l.assessment.minAccuracy}% accuracy`);
    await expect(page.getByTestId('words')).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, l.slug).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test('completing every step of lesson 1 passes and links to lesson 2', async ({ page }) => {
  await page.goto('/lessons/home-keys-f-and-j/');
  const exercises = lessons[0]!.exercises.length;
  for (let i = 0; i < exercises; i++) {
    await expect(page.getByTestId('step-title')).toContainText(`Exercise ${i + 1}`);
    await typeStep(page);
    await expect(page.getByTestId('exercise-summary')).toContainText('100% accuracy');
    await expect(page.getByRole('button', { name: 'continue →' })).toBeFocused();
    await page.keyboard.press('Enter'); // keyboard-first: Enter continues
  }
  await expect(page.getByTestId('step-title')).toHaveText('Assessment');
  await typeStep(page);
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Passed');
  await expect(page.getByTestId('assessment-accuracy')).toContainText('100% / 90% needed ✓');
  await expect(page.getByTestId('next-lesson')).toHaveAttribute('href', '/lessons/middle-fingers-d-and-k/');
  await expect(page.getByTestId('next-lesson')).toBeFocused();
});

test('failing on accuracy shows feedback, and a retry can pass', async ({ page }) => {
  await page.goto('/lessons/home-keys-f-and-j/');
  await page.getByRole('button', { name: 'assessment' }).click();
  const text = await target(page);
  // Type the right length but swap every f and j: lots of mistakes.
  await page.keyboard.type(Array.from(text).map((c) => (c === 'f' ? 'j' : c === 'j' ? 'f' : c)).join(''));

  await expect(page.getByTestId('assessment-verdict')).toHaveText('Not yet');
  await expect(page.getByTestId('assessment-accuracy')).toContainText('✗');
  await expect(page.getByTestId('weak-keys')).toContainText('index finger');
  await expect(page.getByText('Slow down a little')).toBeVisible();

  await expect(page.getByRole('button', { name: 'try again' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('step-progress')).toHaveText(`0 / ${text.length}`);
  await typeStep(page);
  await expect(page.getByTestId('assessment-verdict')).toHaveText('Passed');
});

test('failing on speed alone says so', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.goto('/lessons/index-reach-g-and-h/'); // needs 8 wpm
  await page.clock.pauseAt(10_000);
  await page.getByRole('button', { name: 'assessment' }).click();
  await page.clock.runFor(200); // let effects (focus) run while the clock is paused
  const text = await target(page);
  const half = Math.floor(text.length / 2);
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type(text.slice(0, half));
  await page.clock.runFor(300_000); // 5 minutes for ~70 characters ≈ 3 wpm
  await page.keyboard.type(text.slice(half));

  await expect(page.getByTestId('assessment-verdict')).toHaveText('Not yet');
  await expect(page.getByTestId('assessment-accuracy')).toContainText('✓');
  await expect(page.getByTestId('assessment-speed')).toContainText('/ 8 needed ✗');
  await expect(page.getByText('Accuracy is there.')).toBeVisible();
});

test('Backspace corrections still count against lesson accuracy', async ({ page }) => {
  await page.goto('/lessons/home-keys-f-and-j/');
  const text = await target(page);
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type('x');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(text);
  const expected = Math.round((text.length / (text.length + 1)) * 100);
  await expect(page.getByTestId('exercise-summary')).toContainText(`${expected}% accuracy`);
});

test('the keyboard guide names the finger and Shift for the next key', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the keyboard guide is shown on larger screens');
  await page.goto('/lessons/shift-and-capital-letters/');
  await expect(page.getByTestId('next-key')).toHaveText('next A: left little finger, hold right Shift');
  await expect(page.locator('[data-key="a"][data-active]')).toBeVisible();
  await expect(page.getByTestId('typing-input')).toBeFocused();
  await page.keyboard.type('A');
  await expect(page.getByTestId('next-key')).toHaveText('next l: right ring finger');
});

test('the keyboard guide is hidden on phones', async ({ page, isMobile }) => {
  test.skip(!isMobile);
  await page.goto('/lessons/home-keys-f-and-j/');
  await expect(page.getByTestId('keyboard-guide')).toBeHidden();
});

test('step buttons jump between exercises and the assessment', async ({ page }) => {
  await page.goto('/lessons/top-row-e-and-i/');
  await page.getByRole('button', { name: '3', exact: true }).click();
  await expect(page.getByTestId('step-title')).toHaveText('Exercise 3: Phrases');
  await page.getByRole('button', { name: 'assessment' }).click();
  await expect(page.getByTestId('step-title')).toHaveText('Assessment');
});

test('the last lesson links back to the course when passed', async ({ page }) => {
  test.slow();
  await page.goto('/lessons/final-assessment/');
  await page.getByRole('button', { name: 'assessment' }).click();
  await typeStep(page);
  await expect(page.getByText('course complete: back to all lessons →')).toBeVisible();
});
