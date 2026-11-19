import { expect, test } from '@playwright/test';

test.describe('Professional Portfolio placement', () => {
  test('EN about page includes portfolio; proof page does not', async ({ page }) => {
    await page.goto('/about/');
    await expect(page.locator('#professional-portfolio')).toHaveCount(1);
    await page.goto('/proof-insights/');
    await expect(page.locator('#professional-portfolio')).toHaveCount(0);
  });

  test('AR about page includes portfolio; proof page does not', async ({ page }) => {
    await page.goto('/ar/about/');
    await expect(page.locator('#professional-portfolio')).toHaveCount(1);
    await page.goto('/ar/proof-insights/');
    await expect(page.locator('#professional-portfolio')).toHaveCount(0);
  });

  test('header dropdown links target about anchor', async ({ page }) => {
    await page.goto('/about/');
    await expect(page.locator('#dropdown-proof a[href="/about/#professional-portfolio"]')).toBeAttached();
    await page.goto('/ar/about/');
    await expect(page.locator('#dropdown-proof a[href="/ar/about/#professional-portfolio"]')).toBeAttached();
  });

  test('portfolio CTAs keep working from about page', async ({ page }) => {
    await page.goto('/about/#professional-portfolio');
    await expect(page.locator('#professional-portfolio a[href="/ventures/"]').first()).toBeAttached();
    await expect(page.locator('#professional-portfolio a[href="/expertise/#training"]').first()).toBeAttached();
    await expect(page.locator('#professional-portfolio a[href="/proof-insights/#success"]').first()).toBeAttached();
    await expect(page.locator('#professional-portfolio a[href="/proof-insights/#books"]').first()).toBeAttached();
  });

  test('legacy homepage hash opens about portfolio', async ({ page }) => {
    await page.goto('/#professional-portfolio');
    await expect
      .poll(() => new URL(page.url()).pathname + new URL(page.url()).hash)
      .toBe('/about/#professional-portfolio');
    await expect(page.locator('#professional-portfolio')).toBeVisible();
  });

  test('stale proof-insights portfolio hash redirects to about', async ({ page }) => {
    await page.goto('/proof-insights/#professional-portfolio');
    await expect
      .poll(() => new URL(page.url()).pathname + new URL(page.url()).hash)
      .toBe('/about/#professional-portfolio');
    await expect(page.locator('#professional-portfolio')).toBeVisible();
  });

  test('stale AR proof-insights portfolio hash redirects to AR about', async ({ page }) => {
    await page.goto('/ar/proof-insights/#professional-portfolio');
    await expect
      .poll(() => new URL(page.url()).pathname + new URL(page.url()).hash)
      .toBe('/ar/about/#professional-portfolio');
    await expect(page.locator('#professional-portfolio')).toBeVisible();
  });
});