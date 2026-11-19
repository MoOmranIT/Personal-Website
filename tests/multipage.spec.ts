import { expect, test } from '@playwright/test';

const SITE_ORIGIN = 'https://dr-khaledalmohamad.com';

const MAIN_PAGES_EN = [
  { path: '/', h1: /Turning Business Strategy/i },
  { path: '/expertise/', h1: /^Expertise$/ },
  { path: '/ventures/', h1: /^Ventures$/ },
  { path: '/about/', h1: /^About Me$/ },
  { path: '/proof-insights/', h1: /^Proof & Insights$/ },
  { path: '/blog/', h1: /Browse Our Articles|Insights/i },
];

const MAIN_PAGES_AR = [
  { path: '/ar/', h1: /الاستراتيجية|النمو|خالد/i },
  { path: '/ar/expertise/', h1: /^الخبرات$/ },
  { path: '/ar/ventures/', h1: /^المشاريع$/ },
  { path: '/ar/about/', h1: /^من أنا$/ },
  { path: '/ar/proof-insights/', h1: /^الإنجازات والرؤى$/ },
  { path: '/ar/blog/', h1: /تصفح المقالات/i },
];

for (const { path, h1 } of MAIN_PAGES_EN) {
  test(`EN ${path} renders with canonical, hreflang, and one H1`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
    const h1Locator = path.includes('/blog/') ? page.locator('h1') : page.locator('main h1');
    await expect(h1Locator).toHaveCount(1);
    await expect(h1Locator.first()).toHaveText(h1);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
    const canonical = path === '/' ? `${SITE_ORIGIN}/` : `${SITE_ORIGIN}${path}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', /dr-khaledalmohamad\.com/);
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute('href', /dr-khaledalmohamad\.com\/ar/);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
  });
}

for (const { path, h1 } of MAIN_PAGES_AR) {
  test(`AR ${path} renders RTL with reciprocal hreflang`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    const h1Locator = path.includes('/blog/') ? page.locator('h1') : page.locator('main h1');
    await expect(h1Locator).toHaveCount(1);
    await expect(h1Locator.first()).toHaveText(h1);
    const canonical = `${SITE_ORIGIN}${path}`;
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', canonical);
  });
}

  test('legacy homepage hash redirects to multipage anchors without staying on thin placeholders', async ({ page }) => {
  await page.goto('/#services');
  await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/expertise/#services');
  await page.goto('/ar/#books');
  await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/ar/proof-insights/#books');
  await page.goto('/#professional-portfolio');
  await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).hash).toBe('/about/#professional-portfolio');
});

test('expertise sections and footer links use standalone URLs', async ({ page }) => {
  await page.goto('/expertise/');
  await expect(page.locator('#services')).toBeAttached();
  await expect(page.locator('#training')).toBeAttached();
  await expect(page.locator('#executive-roles')).toBeAttached();
  await expect(page.locator('header nav[aria-label="Primary"] a[href="/expertise/"]')).toHaveAttribute('aria-current', 'page');
  await expect(page.locator('#dropdown-expertise a[href="/expertise/#training"]')).toBeAttached();
});

test('main sitemap lists all 12 canonical main URLs', async ({ request }) => {
  const response = await request.get('/sitemap-0.xml');
  expect(response.status()).toBe(200);
  const xml = await response.text();
  const expected = [
    `${SITE_ORIGIN}/`,
    `${SITE_ORIGIN}/expertise/`,
    `${SITE_ORIGIN}/ventures/`,
    `${SITE_ORIGIN}/about/`,
    `${SITE_ORIGIN}/proof-insights/`,
    `${SITE_ORIGIN}/blog/`,
    `${SITE_ORIGIN}/ar/`,
    `${SITE_ORIGIN}/ar/expertise/`,
    `${SITE_ORIGIN}/ar/ventures/`,
    `${SITE_ORIGIN}/ar/about/`,
    `${SITE_ORIGIN}/ar/proof-insights/`,
    `${SITE_ORIGIN}/ar/blog/`,
  ];
  for (const url of expected) {
    expect(xml).toContain(`<loc>${url}</loc>`);
  }
});