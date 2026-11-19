import { expect, test } from '@playwright/test';

const SHOTS = [
  { path: '/ar/', name: 'ar-1600', width: 1600 },
  { path: '/ar/', name: 'ar-1440', width: 1440 },
  { path: '/ar/', name: 'ar-1280', width: 1280 },
  { path: '/ar/', name: 'ar-1100', width: 1100 },
  { path: '/', name: 'en-1440', width: 1440 },
];

test.describe('Navbar visual checkpoints', () => {
  for (const checkpoint of SHOTS) {
    test(`header ${checkpoint.name}`, async ({ page }) => {
      await page.setViewportSize({ width: checkpoint.width, height: 900 });
      await page.goto(checkpoint.path);
      const header = page.locator('#site-header');
      await expect(header).toBeVisible();
      if (checkpoint.width >= 1280) {
        await expect(page.locator('header nav[aria-label="Primary"]')).toBeVisible();
      } else {
        await expect(page.locator('#menu-toggle')).toBeVisible();
      }
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);
      const image = await header.screenshot();
      await test.info().attach(`navbar-${checkpoint.name}`, { body: image, contentType: 'image/png' });
    });
  }
});