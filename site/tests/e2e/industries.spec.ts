import { test, expect } from '@playwright/test';

test('industries index separates available, early access, and roadmap', async ({ page }) => {
  await page.goto('/industries/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const h of ['Available now', 'Early access', 'On the roadmap']) await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  await expect(page.locator('main a[href="/industries/real-estate"]').first()).toBeVisible();
});

test('an early-access industry page says so and routes to early access', async ({ page }) => {
  await page.goto('/industries/roofing/');
  await expect(page.locator('.ih__status')).toContainText(/not yet in general availability/i);
  const cta = page.getByRole('link', { name: /Join early access/ }).first();
  await expect(cta).toHaveAttribute('href', '/access?industry=roofing');
  await cta.click();
  await expect(page.locator('select[name="industry"]')).toHaveValue('roofing');
});

test('a roadmap industry page has no product film and no availability claim', async ({ page }) => {
  await page.goto('/industries/mortgage/');
  await expect(page.locator('[data-film]')).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText(/in production use today/i);
});

test('header Industries menu opens and lists every group', async ({ page, isMobile }) => {
  test.skip(!!isMobile, 'desktop menu');
  await page.goto('/');
  await page.getByRole('button', { name: 'Industries' }).click();
  const menu = page.locator('#menu-industries');
  await expect(menu).toBeVisible();
  for (const name of ['Real estate', 'Roofing', 'Mortgage', 'All industries', 'Enterprise']) await expect(menu.getByRole('link', { name: new RegExp(name) }).first()).toBeVisible();
});
