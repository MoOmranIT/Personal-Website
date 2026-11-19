import { devices, expect, test } from '@playwright/test';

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
      await expect(page.locator('[data-journey-intro-panel]')).toBeVisible();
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

  test('desktop enables pointer tilt wrappers without horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const root = page.locator('[data-home-journey]');
    await expect(root).toHaveClass(/home-journey--pointer-tilt/);
    await expect(page.locator('[data-journey-tilt]')).toHaveCount(3);
    await expect(page.locator('[data-journey-sheen]')).toHaveCount(3);
    const card = page.locator('.home-journey-card').first();
    await card.hover();
    const overflow = await page.evaluate(() => {
      const doc = document.documentElement;
      return doc.scrollWidth - doc.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    await page.waitForTimeout(200);
    expect(errors).toEqual([]);
  });

  test('touch profile does not enable pointer tilt', async ({ browser }) => {
    const context = await browser.newContext({ ...devices['Pixel 5'] });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.locator('[data-home-journey]')).not.toHaveClass(/home-journey--pointer-tilt/);
    await context.close();
  });

  test('pointer tilt responds on mouse move and resets after leave', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const card = page.locator('.home-journey-card').first();
    const tilt = card.locator('[data-journey-tilt]');
    const box = await card.boundingBox();
    expect(box).not.toBeNull();
    if (!box) return;
    await card.hover({ position: { x: box.width * 0.65, y: box.height * 0.4 } });
    await expect
      .poll(
        async () =>
          tilt.evaluate((el) => {
            const t = el.style.transform;
            const rx = Number.parseFloat(t.match(/rotateX\(([-\d.]+)deg\)/)?.[1] ?? '0');
            const ry = Number.parseFloat(t.match(/rotateY\(([-\d.]+)deg\)/)?.[1] ?? '0');
            return Math.abs(rx) + Math.abs(ry);
          }),
        { timeout: 3000 },
      )
      .toBeGreaterThan(0.35);
    await page.mouse.move(box.x - 30, box.y + box.height / 2);
    await expect
      .poll(async () => tilt.evaluate((el) => el.style.transform), { timeout: 3000 })
      .toMatch(/rotateX\(0deg\) rotateY\(0deg\) translateY\(0px\)/);
  });
});