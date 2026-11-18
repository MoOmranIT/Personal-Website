import { expect, test } from '@playwright/test';

const SITE_ORIGIN = 'https://dr-khaledalmohamad.com';

const MAIN_PATHS = [
  '/',
  '/expertise/',
  '/ventures/',
  '/about/',
  '/proof-insights/',
  '/blog/',
  '/ar/',
  '/ar/expertise/',
  '/ar/ventures/',
  '/ar/about/',
  '/ar/proof-insights/',
  '/ar/blog/',
];

const INNER_PAGES = [
  { path: '/expertise/', xDefault: `${SITE_ORIGIN}/expertise/`, pairEn: `${SITE_ORIGIN}/expertise/`, pairAr: `${SITE_ORIGIN}/ar/expertise/` },
  { path: '/ar/expertise/', xDefault: `${SITE_ORIGIN}/expertise/`, pairEn: `${SITE_ORIGIN}/expertise/`, pairAr: `${SITE_ORIGIN}/ar/expertise/` },
];

function extractLocs(xml: string): string[] {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}

test.describe('Technical SEO audit', () => {
  test('sitemaps have no overlapping URLs and expected main coverage', async ({ request }) => {
    const main = await (await request.get('/sitemap-0.xml')).text();
    const blog = await (await request.get('/blog-sitemap.xml')).text();
    const index = await (await request.get('/sitemap-index.xml')).text();

    expect(index).toContain('/sitemap-0.xml');
    const mainLocs = extractLocs(main);
    const blogLocs = extractLocs(blog);

    for (const path of MAIN_PATHS) {
      const canonical = path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`;
      expect(mainLocs).toContain(canonical);
    }

    expect(mainLocs).toHaveLength(12);
    expect(blogLocs.length).toBe(11);

    const overlap = mainLocs.filter((url) => blogLocs.includes(url));
    expect(overlap).toEqual([]);

    const union = new Set([...mainLocs, ...blogLocs]);
    expect(union.size).toBe(mainLocs.length + blogLocs.length);

    for (const loc of [...mainLocs, ...blogLocs]) {
      expect(loc).toMatch(/^https:\/\/dr-khaledalmohamad\.com\//);
      expect(loc).not.toContain('www.');
      expect(loc).not.toContain('#');
    }
  });

  test('inner standalone pages use approved metadata without SEO placeholders', async ({ page }) => {
    for (const path of ['/expertise/', '/ventures/', '/about/', '/proof-insights/', '/ar/expertise/', '/ar/ventures/', '/ar/about/', '/ar/proof-insights/']) {
      await page.goto(path);
      await expect(page.locator('title')).not.toContainText('[SEO pending]');
      await expect(page.locator('meta[name="description"]')).toHaveCount(1);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.trim().length, path).toBeGreaterThan(0);
    }
  });

  for (const item of INNER_PAGES) {
    test(`hreflang cluster for ${item.path}`, async ({ page }) => {
      await page.goto(item.path);
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', item.pairEn);
      await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute('href', item.pairAr);
      await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute('href', item.xDefault);
    });
  }

  test('homepage retains approved meta description', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('meta[name="description"]')).toHaveCount(1);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Dubai-based Business Consultant/);
  });

  test('main pages return HTTP 200 without noindex', async ({ request }) => {
    for (const path of MAIN_PATHS) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const xRobots = response.headers()['x-robots-tag'] ?? '';
      expect(xRobots, path).not.toMatch(/noindex/i);
    }
  });

  test('core HTML is present with JavaScript disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    for (const path of ['/', '/expertise/', '/proof-insights/']) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      const html = await page.content();
      expect(html).toContain('<h1');
      expect(html).toContain('id="main"');
      expect(html).toContain('href="/expertise/"');
    }
    await context.close();
  });
});