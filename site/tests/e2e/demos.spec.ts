import { test, expect, type Page } from '@playwright/test';

const demo = (page: Page) => page.locator('#operate .ix, .ix').first();
async function openModule(page: Page, name: string) {
  const tab = demo(page).getByRole('tab', { name: new RegExp(`^${name}`) });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
}

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await demo(page).scrollIntoViewIfNeeded();
  await expect(demo(page).getByRole('tab').first()).toBeVisible();
});

test('switches between all seven product modules', async ({ page }) => {
  for (const m of ['Inbox', 'Pipeline', 'Campaigns', 'Property map', 'Automation', 'Analytics', 'Command center']) await openModule(page, m);
});

test('queues a reply in the sandbox without sending anything', async ({ page }) => {
  await openModule(page, 'Inbox');
  const d = demo(page);
  await d.getByRole('textbox', { name: /reply/i }).or(d.locator('#ix-draft')).first().fill('Thanks — what condition is the roof in?');
  await d.getByRole('button', { name: 'Queue' }).click();
  await expect(d.locator('.ix-toast')).toContainText(/nothing sent/i);
});

test('blocks sending to an opted-out contact', async ({ page }) => {
  await openModule(page, 'Inbox');
  const d = demo(page);
  await d.getByRole('button', { name: /^All/ }).click();
  await d.getByText('Victor Osei').first().click();
  await expect(d.getByText(/opted out\. Sending is blocked/i)).toBeVisible();
  await expect(d.getByRole('button', { name: 'Queue' })).toHaveCount(0);
});

test('moves a deal to the next stage', async ({ page }) => {
  await openModule(page, 'Pipeline');
  const d = demo(page);
  const select = d.locator('#ix-stage-select');
  const before = await select.inputValue();
  await d.getByRole('button', { name: 'Move to next stage' }).click();
  await expect(select).not.toHaveValue(before);
});

test('builds a campaign through review and schedules it in the sandbox', async ({ page }) => {
  await openModule(page, 'Campaigns');
  const d = demo(page);
  for (let i = 0; i < 3; i++) await d.getByRole('button', { name: 'Continue' }).click();
  await expect(d.getByRole('button', { name: 'Schedule campaign' })).toBeVisible();
  await d.getByRole('button', { name: 'Schedule campaign' }).click();
  await expect(d.getByRole('button', { name: 'Scheduled in sandbox' })).toBeDisabled();
});

test('command palette opens with the keyboard and jumps to a module', async ({ page }) => {
  const d = demo(page);
  await d.getByRole('button', { name: 'Open command palette' }).click();
  const dialog = page.getByRole('dialog', { name: 'Command palette' });
  await expect(dialog).toBeVisible();
  await dialog.getByRole('combobox').or(dialog.getByLabel('Search')).first().fill('Analytics');
  await page.keyboard.press('Enter');
  await expect(d.getByRole('tab', { name: /^Analytics/ })).toHaveAttribute('aria-selected', 'true');
});
