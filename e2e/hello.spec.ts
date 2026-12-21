import { expect, test } from '@playwright/test';

test('the page shows "Hello world"', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('saute-mouton');
  await expect(page.getByText('Hello world')).toBeVisible();
});
