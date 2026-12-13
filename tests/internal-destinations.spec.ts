import { expect, test } from '@playwright/test';

test('English calls to action link to the page that owns each section', async ({ page }) => {
  for (const [source, target] of [
    ['/', '/proof-insights/#success'],
    ['/about/', '/#contact'],
    ['/expertise/', '/#contact'],
    ['/proof-insights/', '/#contact'],
  ]) {
    await page.goto(source);
    await expect(page.locator(`main a[href="${target}"]`).first()).toBeAttached();
    await expect(page.locator('main a[href="#success"]')).toHaveCount(0);
    if (source !== '/') await expect(page.locator('main a[href="#contact"]')).toHaveCount(0);
    if (source === '/') await expect(page.locator('#contact')).toBeAttached();
    if (source === '/proof-insights/') await expect(page.locator('#success')).toBeAttached();
  }
});

test('article skip links point to the article in both languages', async ({ page }) => {
  for (const path of ['/blog/organic-vs-inorganic-growth/', '/ar/blog/ai-brains-award/']) {
    await page.goto(path);
    await expect(page.locator('.skip-link')).toHaveAttribute('href', '#main');
    await expect(page.locator('#main')).toHaveCount(1);
    await expect(page.locator('#main h1')).toBeVisible();
  }
});
