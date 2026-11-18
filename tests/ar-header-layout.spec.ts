import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 1920, height: 900 },
  { width: 1600, height: 900 },
  { width: 1440, height: 900 },
  { width: 1280, height: 900 },
  { width: 1024, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

test.describe('Arabic header layout', () => {
  for (const viewport of VIEWPORTS) {
    test(`AR header fits viewport ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/ar/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);

      if (viewport.width >= 1280) {
        await expect(page.locator('.header-bar--ar')).toBeVisible();
        await expect(page.locator('#site-header nav[aria-label="Primary"]')).toBeVisible();
        const brand = page.locator('.header-bar--ar .header-brand');
        const nav = page.locator('.header-bar--ar nav[aria-label="Primary"]');
        const actions = page.locator('.header-bar--ar .header-actions');
        await expect(brand).toBeVisible();
        await expect(nav).toBeVisible();
        await expect(actions).toBeVisible();
        const brandBox = await brand.boundingBox();
        const navBox = await nav.boundingBox();
        const actionsBox = await actions.boundingBox();
        expect(brandBox).not.toBeNull();
        expect(navBox).not.toBeNull();
        expect(actionsBox).not.toBeNull();
        const navCenter = navBox!.x + navBox!.width / 2;
        const barCenter = (brandBox!.x + actionsBox!.x + actionsBox!.width) / 2;
        expect(Math.abs(navCenter - barCenter)).toBeLessThan(120);
      } else {
        await expect(page.locator('#menu-toggle')).toBeVisible();
      }
    });
  }
});