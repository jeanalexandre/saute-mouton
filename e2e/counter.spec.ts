import { expect, test } from '@playwright/test';

test('shows 0, counts clicks, and returns to 0 on reload', async ({ page }) => {
  await page.goto('/');
  const count = page.getByRole('status');
  const plus = page.getByRole('button', { name: 'Ajouter un mouton' });
  await expect(count).toHaveText('0');
  await plus.click();
  await expect(count).toHaveText('1');
  for (let i = 0; i < 19; i++) await plus.click({ delay: 0 });
  await expect(count).toHaveText('20');
  await page.reload();
  await expect(count).toHaveText('0');
});

test('the + button is 120x72 with a 3px ink focus ring offset by 3px', async ({
  page,
}) => {
  await page.goto('/');
  const plus = page.getByRole('button', { name: 'Ajouter un mouton' });
  const box = await plus.boundingBox();
  expect(box?.width).toBe(120);
  expect(box?.height).toBe(72);
  await page.keyboard.press('Tab');
  await expect(plus).toBeFocused();
  const style = await plus.evaluate((el) => {
    const s = getComputedStyle(el);
    return {
      width: s.outlineWidth,
      offset: s.outlineOffset,
      color: s.outlineColor,
    };
  });
  expect(style).toEqual({
    width: '3px',
    offset: '3px',
    color: 'rgb(31, 42, 55)',
  });
});

test('the number sits above the button, on the ground band', async ({
  page,
}) => {
  await page.goto('/');
  const count = await page.getByRole('status').boundingBox();
  const plus = await page.getByTestId('increment').boundingBox();
  expect(count && plus && count.y + count.height < plus.y).toBe(true);
});

test('a 1000+ number shrinks and fits in a 360px window', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  const count = page.getByRole('status');
  const fontSize = () =>
    count.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const before = await fontSize();
  await page.getByTestId('increment').evaluate((el) => {
    for (let i = 0; i < 1000; i++) (el as HTMLButtonElement).click();
  });
  await expect(count).toHaveText('1000');
  expect(await fontSize()).toBeLessThan(before);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
  const textWidth = await count.evaluate((el) => {
    const r = document.createRange();
    r.selectNodeContents(el);
    return r.getBoundingClientRect().width;
  });
  expect(textWidth).toBeLessThanOrEqual(360);
});

test('loads no external resource', async ({ page }) => {
  const external: string[] = [];
  page.on('request', (r) => {
    if (!r.url().startsWith('http://localhost:4173')) external.push(r.url());
  });
  await page.goto('/');
  expect(external).toEqual([]);
});

test('Space adds one sheep per press whatever the focus, Enter activates the focused button', async ({
  page,
}) => {
  await page.goto('/');
  const count = page.getByRole('status');
  const plus = page.getByRole('button', { name: 'Ajouter un mouton' });
  const reset = page.getByRole('button', { name: 'Remettre à zéro' });
  await page.keyboard.press('Space');
  await expect(count).toHaveText('1');
  await plus.focus();
  await page.keyboard.press('Space');
  await expect(count).toHaveText('2');
  await reset.focus();
  await page.keyboard.press('Space');
  await expect(count).toHaveText('3');
  await page.keyboard.down('Space');
  await page.keyboard.down('Space');
  await page.keyboard.up('Space');
  await expect(count).toHaveText('4');
  await page.keyboard.press('Enter');
  await expect(count).toHaveText('0');
  await expect(page.getByText('Espace ajoute un mouton')).toBeVisible();
});

test('reset is a 44px outlined button right of +, sheep in flight survive it', async ({
  page,
}) => {
  await page.goto('/');
  const plus = page.getByRole('button', { name: 'Ajouter un mouton' });
  const reset = page.getByRole('button', { name: 'Remettre à zéro' });
  const [a, b] = [await plus.boundingBox(), await reset.boundingBox()];
  expect(b?.height).toBe(44);
  expect(b!.x).toBeGreaterThan(a!.x + a!.width);
  await plus.click();
  await plus.click();
  await reset.click();
  await expect(page.getByRole('status')).toHaveText('0');
  await expect(page.locator('.sheep')).toHaveCount(2);
});

test('sheep cross in 1.8s above the number, are inert, then are removed', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Ajouter un mouton' }).click();
  await page.getByRole('button', { name: 'Ajouter un mouton' }).click();
  await page.getByRole('button', { name: 'Ajouter un mouton' }).click();
  await expect(page.locator('.sheep')).toHaveCount(3);
  const sheep = page.locator('.sheep').first();
  expect(
    await sheep.evaluate((el) => ({
      pe: getComputedStyle(el).pointerEvents,
      w: el.getBoundingClientRect().width,
      h: el.getBoundingClientRect().height,
      hidden: el.getAttribute('aria-hidden'),
    })),
  ).toEqual({ pe: 'none', w: 64, h: 48, hidden: 'true' });
  await expect(page.locator('.sheep')).toHaveCount(0, { timeout: 4000 });
});

test('with reduced motion the sheep stays still above the number and fades in 0.6s', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Ajouter un mouton' }).click();
  const sheep = page.locator('.sheep');
  const x = async () => (await sheep.boundingBox())!.x;
  const x0 = await x();
  await page.waitForTimeout(200);
  expect(await x()).toBe(x0);
  const count = await page.getByRole('status').boundingBox();
  expect((await sheep.boundingBox())!.y + 48).toBeLessThan(count!.y);
  await expect(sheep).toHaveCount(0, { timeout: 1500 });
});
