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
  const plus = await page.getByRole('button').boundingBox();
  expect(count && plus && count.y + count.height < plus.y).toBe(true);
});

test('a 1000+ number shrinks and fits in a 360px window', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto('/');
  const count = page.getByRole('status');
  const fontSize = () =>
    count.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  const before = await fontSize();
  await page.getByRole('button').evaluate((el) => {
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
