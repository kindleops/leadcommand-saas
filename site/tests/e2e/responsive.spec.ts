import { test, expect } from '@playwright/test';

const PAGES = ['/', '/industries/', '/industries/home-services/', '/industries/b2b-sales/', '/industries/enterprise/', '/platform/', '/tour/', '/pricing/', '/access/', '/product/inbox/', '/product/property-intelligence/', '/solutions/wholesalers/', '/security/', '/faq/'];

for (const path of PAGES) {
  test(`${path} renders without errors or horizontal overflow`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(path, { waitUntil: 'networkidle' });
    await expect(page.locator('h1')).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

test('skip link and keyboard focus are available', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.locator(':focus')).toHaveText(/skip/i);
});
