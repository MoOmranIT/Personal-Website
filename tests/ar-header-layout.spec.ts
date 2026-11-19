import { expect, test } from '@playwright/test';

const VIEWPORTS = [
  { width: 1920, height: 900 },
  { width: 1600, height: 900 },
  { width: 1440, height: 900 },
  { width: 1366, height: 900 },
  { width: 1280, height: 900 },
  { width: 1100, height: 900 },
  { width: 1024, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 360, height: 800 },
];

function adjacentGap(
  first: { x: number; width: number },
  second: { x: number; width: number },
  rtl: boolean,
): number {
  if (rtl) {
    const firstStart = first.x;
    const secondEnd = second.x + second.width;
    return Math.max(0, firstStart - secondEnd);
  }
  const firstEnd = first.x + first.width;
  return Math.max(0, second.x - firstEnd);
}

test.describe('Arabic header layout', () => {
  for (const viewport of VIEWPORTS) {
    test(`AR header fits viewport ${viewport.width}px`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto('/ar/');
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(1);

      if (viewport.width >= 1280) {
        const cluster = page.locator('[data-header-ar-cluster]');
        await expect(cluster).toBeVisible();
        await expect(page.locator('#site-header nav[aria-label="Primary"]')).toBeVisible();
        const brand = page.locator('.header-bar--ar .header-brand--ar');
        const nav = page.locator('.header-bar--ar nav[aria-label="Primary"]');
        const tail = page.locator('.header-bar--ar .header-ar-cluster__tail');
        await expect(brand).toBeVisible();
        await expect(nav).toBeVisible();
        await expect(tail).toBeVisible();

        const clusterBox = await cluster.boundingBox();
        const barBox = await page.locator('.header-bar--ar').boundingBox();
        const brandBox = await brand.boundingBox();
        const navBox = await nav.boundingBox();
        const tailBox = await tail.boundingBox();
        expect(clusterBox).not.toBeNull();
        expect(barBox).not.toBeNull();
        expect(brandBox).not.toBeNull();
        expect(navBox).not.toBeNull();
        expect(tailBox).not.toBeNull();

        const clusterCenter = clusterBox!.x + clusterBox!.width / 2;
        const barCenter = barBox!.x + barBox!.width / 2;
        expect(Math.abs(clusterCenter - barCenter)).toBeLessThan(28);

        const brandToNav = adjacentGap(brandBox!, navBox!, true);
        const navToActions = adjacentGap(navBox!, tailBox!, true);
        expect(brandToNav).toBeLessThanOrEqual(52);
        expect(navToActions).toBeLessThanOrEqual(52);
        expect(brandToNav).toBeGreaterThanOrEqual(8);
        expect(navToActions).toBeGreaterThanOrEqual(8);

        await expect(page.locator('.header-ar-suite__divider')).toBeVisible();
      } else {
        await expect(page.locator('#menu-toggle')).toBeVisible();
      }
    });
  }

  test('reports group gaps at 1440px and 1600px', async ({ page }) => {
    for (const width of [1440, 1600]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/ar/');
      const gaps = await page.evaluate(() => {
        const brand = document.querySelector('.header-bar--ar .header-brand--ar');
        const nav = document.querySelector('.header-bar--ar nav[aria-label="Primary"]');
        const tail = document.querySelector('.header-bar--ar .header-ar-cluster__tail');
        if (!brand || !nav || !tail) return null;
        const b = brand.getBoundingClientRect();
        const n = nav.getBoundingClientRect();
        const t = tail.getBoundingClientRect();
        return {
          brandToNav: Math.max(0, b.left - (n.left + n.width)),
          navToActions: Math.max(0, n.left - (t.left + t.width)),
        };
      });
      expect(gaps).not.toBeNull();
      test.info().attach(`ar-header-gaps-${width}`, {
        body: JSON.stringify(gaps, null, 2),
        contentType: 'application/json',
      });
      expect(gaps!.brandToNav).toBeLessThanOrEqual(52);
      expect(gaps!.navToActions).toBeLessThanOrEqual(52);
    }
  });
});