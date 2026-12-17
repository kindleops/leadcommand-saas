import { test, expect } from '@playwright/test';

test('hero shows the real product and loads it eagerly', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('.hero__stage img').first();
  await expect(img).toHaveAttribute('loading', 'eager');
  await expect(img).toHaveAttribute('alt', /LeadCommand home/);
  await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
});

test('product film plays chapters and switches on click', async ({ page }) => {
  await page.goto('/');
  const film = page.locator('[data-film]').first();
  await film.scrollIntoViewIfNeeded();
  const tabs = film.getByRole('tab');
  await expect(tabs).toHaveCount(4);
  await expect(tabs.first()).toHaveAttribute('aria-selected', 'true');
  await tabs.nth(2).click();
  await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
  await expect(film.locator('video.is-on')).toHaveAttribute('data-ch', '2');
  await expect.poll(() => film.locator('video.is-on').evaluate((v: HTMLVideoElement) => v.currentTime), { timeout: 10_000 }).toBeGreaterThan(0.2);
  // Keyboard: arrow keys move between chapters.
  await tabs.nth(2).press('ArrowRight');
  await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
  // Pause control.
  await film.getByRole('button', { name: /Pause the product film/ }).click();
  await expect(film.getByRole('button', { name: /Play the product film/ })).toBeVisible();
});

test('film files support byte ranges', async ({ request }) => {
  const res = await request.get('/media/inbox.mp4', { headers: { Range: 'bytes=0-99' } });
  expect(res.status()).toBe(206);
  expect(res.headers()['content-range']).toMatch(/^bytes 0-99\/\d+$/);
  expect((await res.body()).byteLength).toBe(100);
});

test('scroll story frames each region of the real screen', async ({ page }) => {
  await page.goto('/');
  const story = page.locator('[data-story]').first();
  const steps = story.locator('[data-step]');
  await expect(steps).toHaveCount(4);
  await steps.nth(1).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 10);
  await expect(steps.nth(1)).toHaveClass(/is-on/);
  const scale = await story.locator('[data-cam]').evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--s')));
  expect(scale).toBeGreaterThan(1);
});

test('tour walks every real screen with a legend', async ({ page }) => {
  await page.goto('/tour/');
  await expect(page.locator('section.ch')).toHaveCount(14);
  await expect(page.locator('.ann__legend li').first()).toBeVisible();
  await page.getByRole('navigation', { name: 'Tour chapters' }).getByRole('link', { name: 'Deal Intelligence' }).click();
  await expect(page).toHaveURL(/#deal$/);
});

test('no demo or sandbox language on public pages', async ({ page }) => {
  for (const path of ['/', '/tour/', '/platform/', '/product/inbox/', '/industries/', '/industries/roofing/', '/pricing/', '/walkthrough/']) {
    await page.goto(path);
    const text = (await page.locator('main').innerText()).toLowerCase();
    for (const w of ['sandbox', 'synthetic', 'fictional', 'nothing is sent', 'proposed pricing', 'interactive demo']) expect(text, `${path}: ${w}`).not.toContain(w);
  }
});

test('/demo redirects to the walkthrough page', async ({ page }) => {
  await page.goto('/demo');
  await expect(page).toHaveURL(/\/walkthrough\/?$/);
});
