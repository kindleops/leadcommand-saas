import { test, expect } from '@playwright/test';

test('homepage demo switches industries with real workflow differences', async ({ page }) => {
  await page.goto('/');
  const group = page.getByRole('radiogroup', { name: 'Configured for' });
  await group.scrollIntoViewIfNeeded();
  await expect(group.getByRole('radio', { name: /^Real estate/ })).toHaveAttribute('aria-checked', 'true');

  await group.getByRole('radio', { name: /^Roofing/ }).click();
  await expect(group.getByRole('radio', { name: /^Roofing/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.ix-industry__note')).toContainText(/not yet available for production use/i);
  await expect(page.locator('.ix').first()).toContainText('Summit Roofing');
  await expect(page.locator('.ix').first().getByRole('tab', { name: /^Storm map/ }).first()).toBeAttached();

  // Arrow keys move between industries.
  await group.getByRole('radio', { name: /^Roofing/ }).press('ArrowRight');
  await expect(group.getByRole('radio', { name: /^B2B sales/ })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.ix').first()).toContainText('Brightline Software');
});

test('industries index separates available, preview, and planned', async ({ page }) => {
  await page.goto('/industries/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  for (const h of ['Available now', 'Preview configurations', 'Planned']) await expect(page.getByRole('heading', { name: h, exact: true })).toBeVisible();
  await expect(page.locator('main a[href="/industries/real-estate"]').first()).toBeVisible();
});

test('a preview industry page says so and routes to early access', async ({ page }) => {
  await page.goto('/industries/roofing/');
  await expect(page.locator('.ih__status')).toContainText(/not yet available for production use/i);
  const cta = page.getByRole('link', { name: /Join early access/ }).first();
  await expect(cta).toHaveAttribute('href', '/access?industry=roofing');
  await cta.click();
  await expect(page.locator('select[name="industry"]')).toHaveValue('roofing');
});

test('a planned industry page has no demo and no availability claim', async ({ page }) => {
  await page.goto('/industries/mortgage/');
  await expect(page.locator('.ix')).toHaveCount(0);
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
