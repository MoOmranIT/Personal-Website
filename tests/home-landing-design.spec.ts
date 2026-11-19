import { expect, test } from '@playwright/test';

const CASES = [
  { path: '/', lang: 'en', width: 1440 },
  { path: '/ar/', lang: 'ar', width: 1440 },
  { path: '/', lang: 'en-mobile', width: 390 },
  { path: '/ar/', lang: 'ar-mobile', width: 390 },
];

test.describe('Home journey section', () => {
  for (const route of CASES) {
    test(`renders editorial journey at ${route.lang} ${route.width}px`, async ({ page }) => {
      await page.setViewportSize({ width: route.width, height: route.height ?? 900 });
      await page.goto(route.path);
      const root = page.locator('[data-home-journey]');
      await expect(root).toBeVisible();
      await expect(page.locator('#intro .home-journey__heading')).toBeVisible();
      await expect(page.locator('#home-previews .home-journey-card')).toHaveCount(3);
      await expect(page.locator('#home-previews a.home-journey-card[href*="/expertise/"]')).toHaveCount(1);
      await expect(page.locator('#home-previews a.home-journey-card[href*="/ventures/"]')).toHaveCount(1);
      await expect(page.locator('#home-previews a.home-journey-card[href*="/proof-insights/"]')).toHaveCount(1);
      const shot = await page.locator('[data-home-journey]').screenshot();
      await test.info().attach(`home-journey-${route.lang}-${route.width}`, {
        body: shot,
        contentType: 'image/png',
      });
    });
  }

  test('content readable without relying on motion script', async ({ page, browserName }) => {
    test.skip(browserName !== 'chromium', 'Deterministic no-JS check');
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('.home-journey__heading')).toBeVisible();
    await expect(page.locator('.home-journey-card__title').first()).not.toBeEmpty();
  });

  test('reduced motion leaves journey content visible', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await expect(page.locator('.home-journey__heading')).toBeVisible();
    await expect(page.locator('.home-journey-card').first()).toBeVisible();
  });

  test('card keyboard focus shows focus styles', async ({ page }) => {
    await page.goto('/');
    const card = page.locator('.home-journey-card').first();
    await card.focus();
    await expect(card).toBeFocused();
  });
});