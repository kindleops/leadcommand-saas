import { test, expect } from '@playwright/test';
import { execSync } from 'node:child_process';

test.beforeAll(() => {
  // reset local D1 rate-limit state (local dev database only)
  execSync('npx wrangler d1 execute leadcommand-web-dev --local --command "DELETE FROM intake; DELETE FROM specialist_log;"', { stdio: 'ignore' });
});

test('founding access request is validated and submitted', async ({ page }) => {
  await page.goto('/access?plan=scale');
  const form = page.locator('form[data-intake]');
  await form.getByRole('button', { name: /submit/i }).click();
  await expect(form.getByLabel('Full name')).toHaveAttribute('aria-invalid', 'true');
  await form.getByLabel('Full name').fill('Jordan Reyes');
  await form.getByLabel('Work email').fill('jordan@example.com');
  await form.getByLabel('Company').fill('Example Acquisitions');
  await page.waitForTimeout(2700); // minimum human fill time enforced by the server
  await form.getByRole('button', { name: /submit/i }).click();
  const done = page.locator('[data-done]');
  await expect(done).toBeVisible();
  await expect(done).toContainText(/LC-[0-9A-F]{8}/);
});

test('specialist answers from verified content and hands off otherwise', async ({ page }) => {
  await page.goto('/faq');
  const sp = page.locator('[data-specialist]');
  await sp.getByRole('listitem').filter({ hasText: 'skip tracing' }).click();
  await expect(sp.locator('[data-sp-a]')).toContainText(/does not include skip tracing/i);
  await expect(sp.locator('[data-sp-src] a')).toHaveCount(1);
  await sp.getByLabel('Your question').fill('Who won the game last night?');
  await sp.getByRole('button', { name: 'Ask' }).click();
  await expect(sp.locator('[data-sp-a]')).toContainText(/won’t guess/);
});

test('every primary CTA leads to a working page', async ({ page }) => {
  await page.goto('/');
  const hrefs = await page.locator('a.btn').evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute('href')!))]);
  expect(hrefs.length).toBeGreaterThan(2);
  for (const h of hrefs) {
    const res = await page.request.get(h);
    expect(res.status(), h).toBe(200);
  }
});
