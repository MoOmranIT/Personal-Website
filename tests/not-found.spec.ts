import { expect, test } from '@playwright/test';

test.describe('Custom bilingual 404', () => {
  test('unknown English URL returns HTTP 404 with English copy', async ({ page, request }) => {
    const response = await request.get('/this-page-does-not-exist-on-purpose/');
    expect(response.status()).toBe(404);
    await page.goto('/this-page-does-not-exist-on-purpose/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    await expect(page.locator('h1')).toHaveText('Page Not Found');
    await expect(page.locator('a', { hasText: 'Back to Home' })).toHaveAttribute('href', '/');
    await expect(page.locator('a', { hasText: 'Explore Articles' })).toHaveAttribute('href', '/blog/');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  });

  test('unknown Arabic URL returns HTTP 404 with Arabic copy', async ({ page, request }) => {
    const response = await request.get('/ar/صفحة-غير-موجودة-اختبار/');
    expect(response.status()).toBe(404);
    await page.goto('/ar/صفحة-غير-موجودة-اختبار/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toHaveText('الصفحة غير موجودة');
    await expect(page.locator('a', { hasText: 'العودة للرئيسية' })).toHaveAttribute('href', '/ar/');
    await expect(page.locator('a', { hasText: 'تصفح المقالات' })).toHaveAttribute('href', '/ar/blog/');
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(0);
  });

  test('legacy article redirects and removed slugs remain intact', async ({ request }) => {
    const redirect = await request.get('/blog/business-growth-strategy-practical-guide/', { maxRedirects: 0 });
    expect(redirect.status()).toBe(301);
    const removed = await request.get('/blog/ai-brains-scalable-ecosystem-award/');
    expect([404, 410]).toContain(removed.status());
  });
});