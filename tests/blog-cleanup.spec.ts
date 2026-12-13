import { expect, test } from '@playwright/test';

const REMOVED_EN_ARTICLE_PATHS = [
  '/blog/ai-brains-scalable-ecosystem-award/',
  '/blog/customer-signal-hidden-in-plain-sight-en/',
  '/blog/growth-starts-with-strategic-questions-en/',
  '/blog/leadership-through-change-en/',
  '/blog/opportunity-to-business-development-system-en/',
  '/blog/positioning-before-promotion-en/',
  '/blog/strategy-meets-the-market-en/',
];

const KEPT_EN_ARTICLE_PATHS = [
  '/blog/business-growth-strategy/',
  '/blog/how-to-build-business-growth-strategy/',
];

test.describe('English blog cleanup', () => {
  for (const path of REMOVED_EN_ARTICLE_PATHS) {
    test(`removed article ${path} is not served`, async ({ request }) => {
      const response = await request.get(path, { maxRedirects: 0 });
      expect([404, 410], path).toContain(response.status());
    });
  }

  for (const path of KEPT_EN_ARTICLE_PATHS) {
    test(`kept article ${path} returns 200 and is indexable`, async ({ page, request }) => {
      const response = await request.get(path);
      expect(response.status()).toBe(200);
      await page.goto(path);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
      await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/i);
    });
  }

  test('English blog landing shows featured slider and full article grid', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.locator('[data-featured-slide]')).toHaveCount(3);
    await expect(page.locator('.blog-card')).toHaveCount(6);
  });

  test('blog sitemap contains thirteen published articles only', async ({ request }) => {
    const xml = await (await request.get('/blog-sitemap.xml')).text();
    const count = xml.match(/<url>/g)?.length ?? 0;
    expect(count).toBe(13);
    expect(xml).toContain('/blog/business-growth-strategy/');
    expect(xml).toContain('/blog/how-to-build-business-growth-strategy/');
    expect(xml).toContain('/blog/organic-vs-inorganic-growth/');
    expect(xml).toContain('/blog/scalable-business-model/');
    expect(xml).not.toContain('ai-brains-scalable-ecosystem-award');
  });
});