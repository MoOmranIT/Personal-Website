import { expect, test } from '@playwright/test';

// Check computed marker styles, not just the presence of list HTML.
const ARTICLE_PATHS = [
  "/blog/business-growth-strategy/",
  "/blog/how-to-build-business-growth-strategy/",
  "/blog/what-does-a-business-growth-consultant-do/",
  "/blog/business-scaling-readiness/",
  "/blog/organic-vs-inorganic-growth/",
  "/blog/scalable-business-model/",
  "/ar/blog/ai-brains-award/",
  "/ar/blog/customer-signal-hidden-in-plain-sight-ar/",
  "/ar/blog/growth-starts-with-strategic-questions-ar/",
  "/ar/blog/leadership-through-change-ar/",
  "/ar/blog/opportunity-to-business-development-system-ar/",
  "/ar/blog/positioning-before-promotion-ar/",
  "/ar/blog/strategy-meets-the-market-ar/"
];
const EXPECTED_NEW_LISTS: Record<string, { lists: number; items: number }> = {
  '/blog/organic-vs-inorganic-growth/': { lists: 4, items: 19 },
  '/blog/scalable-business-model/': { lists: 10, items: 40 },
};

for (const path of ARTICLE_PATHS) {
  test(`article list markers remain visible: ${path}`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    const prose = page.locator('.blog-article-body');
    await expect(prose).toBeVisible();
    const expected = EXPECTED_NEW_LISTS[path];
    if (expected) {
      await expect(prose.locator('ul')).toHaveCount(expected.lists);
      await expect(prose.locator('li')).toHaveCount(expected.items);
    }
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      const markers = await prose.locator('ul > li, ol > li').evaluateAll((items) => items.map((item) => {
        const style = getComputedStyle(item);
        const marker = getComputedStyle(item, '::marker');
        return {
          tag: item.parentElement?.tagName,
          text: item.textContent?.trim().slice(0, 60),
          display: style.display,
          type: style.listStyleType,
          position: style.listStylePosition,
          content: marker.content,
        };
      }));
      if (expected) expect(markers).toHaveLength(expected.items);
      for (const marker of markers) {
        expect(marker.display, marker.text).toBe('list-item');
        expect(marker.type, marker.text).toBe(marker.tag === 'OL' ? 'decimal' : 'disc');
        expect(marker.position, marker.text).toBe('outside');
        expect(marker.content, marker.text).not.toBe('none');
        expect(marker.content, marker.text).not.toBe('""');
      }
    }
  });
}

test('existing numbered English guide still renders ordered list numbering', async ({ page }) => {
  await page.goto('/blog/business-growth-strategy/');
  const ordered = page.locator('.blog-article-body ol > li');
  expect(await ordered.count()).toBeGreaterThan(0);
  await expect(ordered.first()).toHaveCSS('list-style-type', 'decimal');
});
