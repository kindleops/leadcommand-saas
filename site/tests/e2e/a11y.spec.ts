import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const PAGES = ['/', '/industries/', '/industries/real-estate/', '/industries/roofing/', '/industries/mortgage/', '/industries/enterprise/', '/platform/', '/tour/', '/pricing/', '/walkthrough/', '/access/', '/product/inbox/', '/product/pipeline/', '/product/property-intelligence/', '/solutions/acquisition-teams/', '/faq/', '/security/', '/legal/privacy/'];

for (const path of PAGES) {
  test(`${path} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path, { waitUntil: 'networkidle' });
    const r = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    const serious = r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`)).toEqual([]);
  });
}
