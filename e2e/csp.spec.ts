import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

// The policy served by nginx is the source of truth: read it from nginx.conf.
const nginxConf = readFileSync('nginx.conf', 'utf8');
const csp = /add_header Content-Security-Policy "([^"]+)"/.exec(nginxConf)?.[1];

test('nginx.conf declares the expected security headers', () => {
  expect(csp).toBe("default-src 'self'");
  expect(nginxConf).toMatch(
    /add_header X-Content-Type-Options "nosniff" always;/,
  );
  expect(nginxConf).toMatch(/add_header Referrer-Policy "[^"]+" always;/);
});

test('the page loads under the nginx CSP without any violation', async ({
  page,
}) => {
  const problems: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error' || message.type() === 'warning') {
      problems.push(message.text());
    }
  });
  page.on('pageerror', (error) => problems.push(error.message));
  await page.route('**/*', async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'content-security-policy': csp ?? '' },
    });
  });

  await page.goto('/');
  await expect(page.getByTestId('count')).toHaveText('0');
  await page.getByTestId('increment').click();
  await expect(page.getByTestId('count')).toHaveText('1');
  expect(problems).toEqual([]);
});
