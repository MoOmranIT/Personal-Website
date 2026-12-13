import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

const SITE_ORIGIN = 'https://dr-khaledalmohamad.com';

const NEW_ARTICLES = [
  {
    path: '/blog/what-does-a-business-growth-consultant-do/',
    title: 'What Does a Business Growth Consultant Do? A Strategic Guide for Business Leaders',
    tables: 2,
    tableRows: [6, 6],
    scenario: true,
    hasImage: true,
    imageFile: 'business-growth-consultant-strategic-guide.webp',
    inlineSrc: '/images/business-growth-consultant-strategic-guide.webp',
    numberedHeading: '1. Identify Barriers to Business Growth',
    faqNumbered: ['2. What Should I Expect From Business Growth Consulting?', '3. How Do You Choose the Right Growth Consultant?'],
  },
  {
    path: '/blog/business-scaling-readiness/',
    title: 'How to Know If Your Business Is Ready to Scale: A Practical Growth Readiness Guide',
    tables: 1,
    tableRows: [7],
    scenario: false,
    hasImage: true,
    imageFile: 'hero-dr-khaled.webp',
    inlineSrc: '/images/hero-dr-khaled-800.webp',
    numberedHeading: '7. Clear Market Expansion Opportunities',
    faqNumbered: ['2. What Are the Biggest Risks of Scaling a Business?', '3. Can a Small Business Scale Without External Funding?'],
  },
  {
    path: '/blog/organic-vs-inorganic-growth/',
    title: "Organic vs Inorganic Growth: Which Is Right for Your Business?",
    tables: 3,
    tableRows: [9, 7, 7],
    scenario: false,
    hasImage: true,
    imageFile: 'organic-vs-inorganic-growth.webp',
    inlineSrc: '/images/organic-vs-inorganic-growth.webp',
    numberedHeading: '1. Where Does Business Growth Come From?',
    faqNumbered: ['2. Are Partnerships Considered Inorganic Growth?', '3. How Do Acquisitions Contribute to Business Growth?'],
  },
  {
    path: '/blog/scalable-business-model/',
    title: "How to Build a Scalable Business Model",
    tables: 0,
    tableRows: [],
    scenario: false,
    hasImage: true,
    imageFile: 'scalable-business-model.webp',
    inlineSrc: '/images/scalable-business-model.webp',
    numberedHeading: '1. Define the Value Your Business Can Deliver Repeatedly',
    faqNumbered: ['2. Can a Service-Based Business Have a Scalable Business Model?', '8. Why Is Contribution Margin Important When Evaluating Business Scalability?'],
  },
];

const EN_ARTICLE_PATHS = [
  '/blog/business-growth-strategy/',
  '/blog/how-to-build-business-growth-strategy/',
  '/blog/what-does-a-business-growth-consultant-do/',
  '/blog/business-scaling-readiness/',
  '/blog/organic-vs-inorganic-growth/',
  '/blog/scalable-business-model/',
];

const LEGACY_FRAGMENT_PATTERN = /dr-khaledalmohamad\.com\/#(services|training|success|stanford|books|ventures|about|executive-roles|professional-portfolio|home)\b/i;

test.describe('New English long-form articles', () => {
  for (const article of NEW_ARTICLES) {
    test(`${article.path} renders with SEO, tables, and structure`, async ({ page, request }) => {
      const response = await request.get(article.path);
      expect(response.status()).toBe(200);
      await page.goto(article.path);
      await expect(page.locator('.blog-article-page h1')).toHaveText(article.title);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /index, follow/);
      await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/i);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_ORIGIN}${article.path}`);
      const jsonLd = await page.locator('script[type="application/ld+json"]').allTextContents();
      const posting = jsonLd.find((entry) => entry.includes('"@type":"BlogPosting"'));
      expect(posting).toBeTruthy();
      expect(posting!).toContain('"inLanguage":"en"');
      if (article.hasImage) {
        expect(posting!).toContain('"image":');
        expect(posting!).toContain(article.imageFile);
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
          'content',
          `https://dr-khaledalmohamad.com/images/${article.imageFile}`,
        );
        await expect(page.locator('.blog-article-inline-image img')).toHaveAttribute('src', article.inlineSrc);
      }

      await expect(page.locator('.blog-article-table')).toHaveCount(article.tables);
      const tables = page.locator('.blog-article-table');
      for (let i = 0; i < article.tableRows.length; i++) {
        const rowCount = await tables.nth(i).locator('tr').count();
        expect(rowCount).toBe(article.tableRows[i]);
      }

      if (article.scenario) {
        await expect(page.locator('.blog-article-scenario')).toHaveCount(1);
        await expect(page.locator('#market-entry-scenario-label')).toHaveText('Market Entry Scenario');
      }

      await expect(page.locator('.blog-article-body h3', { hasText: article.numberedHeading })).toHaveCount(1);
      for (const faq of article.faqNumbered) {
        await expect(page.locator('.blog-article-body h3', { hasText: faq })).toHaveCount(1);
      }

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(1);
    });
  }

  test('English blog lists all six published articles in the grid', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.locator('.blog-card')).toHaveCount(6);
    for (const path of EN_ARTICLE_PATHS) {
      await expect(page.locator(`.blog-card a[href="${path}"]`)).toHaveCount(1);
    }
    await expect(page.locator('.blog-card-media--editorial')).toHaveCount(0);
    await expect(page.locator('.blog-card img[src="/images/business-growth-consultant-strategic-guide.webp"]')).toHaveCount(1);
    await expect(page.locator('.blog-card img[src="/images/hero-dr-khaled.webp"]')).toHaveCount(1);
    await expect(page.locator('.blog-card img[src="/images/organic-vs-inorganic-growth.webp"]')).toHaveCount(1);
    await expect(page.locator('.blog-card img[src="/images/scalable-business-model.webp"]')).toHaveCount(1);
  });

  test('blog sitemap lists thirteen published articles', async ({ request }) => {
    const xml = await (await request.get('/blog-sitemap.xml')).text();
    expect(xml.match(/<url>/g)?.length).toBe(13);
    for (const path of EN_ARTICLE_PATHS) {
      expect(xml).toContain(`${SITE_ORIGIN}${path}`);
    }
  });

  test('six English articles contain no legacy homepage fragment internal links', () => {
    const dir = path.join(process.cwd(), 'src/content/blog/en');
    const files = fs.readdirSync(dir).filter((name) => name.endsWith('.md'));
    expect(files.length).toBe(6);
    for (const file of files) {
      const content = fs.readFileSync(path.join(dir, file), 'utf8');
      expect(content, file).not.toMatch(LEGACY_FRAGMENT_PATTERN);
    }
  });

  test('organic and inorganic growth article preserves source links, image variants, and English-only route', async ({ page, request }) => {
    await page.goto('/blog/organic-vs-inorganic-growth/');
    const prose = page.locator('.blog-article-body');
    await expect(prose.locator('a')).toHaveCount(6);
    const expectedLinks = ["https://dr-khaledalmohamad.com/expertise/","https://dr-khaledalmohamad.com/blog/how-to-build-business-growth-strategy/","https://dr-khaledalmohamad.com/ventures/","https://dr-khaledalmohamad.com/blog/how-to-build-business-growth-strategy/","https://dr-khaledalmohamad.com/proof-insights/","https://dr-khaledalmohamad.com/#contact"];
    expect(await prose.locator('a').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')))).toEqual(expectedLinks);
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(0);
    await expect(page.locator('.blog-article-hero')).toHaveCount(0);
    const image = prose.locator('.blog-article-inline-image img');
    await expect(image).toHaveAttribute('alt', "Split highway leading toward a large rooted tree on the left and modern corporate buildings on the right, illustrating Organic vs Inorganic Growth strategies.");
    await expect(image).toHaveAttribute('width', '1280');
    await expect(image).toHaveAttribute('height', '720');
    await expect(image).toHaveAttribute('srcset', "/images/organic-vs-inorganic-growth-480.webp 480w, /images/organic-vs-inorganic-growth-640.webp 640w, /images/organic-vs-inorganic-growth-960.webp 960w, /images/organic-vs-inorganic-growth.webp 1280w");
    for (const asset of ["/images/organic-vs-inorganic-growth-480.webp","/images/organic-vs-inorganic-growth-640.webp","/images/organic-vs-inorganic-growth-960.webp","/images/organic-vs-inorganic-growth.webp"]) {
      const response = await request.get(asset);
      expect(response.status(), asset).toBe(200);
      expect(response.headers()['content-type'], asset).toContain('image/webp');
    }
  });

  test('scalable business model preserves formulas, lists, source links, and responsive imagery', async ({ page, request }) => {
    await page.goto('/blog/scalable-business-model/');
    const prose = page.locator('.blog-article-body');
    await expect(prose.locator('a')).toHaveCount(7);
    expect(await prose.locator('a').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')))).toEqual(["https://dr-khaledalmohamad.com/","https://dr-khaledalmohamad.com/blog/how-to-build-business-growth-strategy/","https://dr-khaledalmohamad.com/ventures/","https://dr-khaledalmohamad.com/proof-insights/","https://dr-khaledalmohamad.com/expertise/","https://dr-khaledalmohamad.com/expertise/","https://dr-khaledalmohamad.com/#contact"]);
    await expect(prose.locator('ul')).toHaveCount(10);
    await expect(prose.locator('li')).toHaveCount(40);
    await expect(prose.locator('h2')).toHaveCount(5);
    await expect(prose.locator('h3')).toHaveCount(20);
    await expect(prose.locator('blockquote')).toHaveCount(7);
    for (const formula of ["Formula: Revenue Per Customer = Total Revenue ÷ Number of Customers","Formula: CAC = Total Sales and Marketing Acquisition Costs ÷ Number of New Customers Acquired","Formula: LTV = Average Revenue Per Customer × Average Customer Lifespan","Formula: Gross Margin = [(Revenue − Cost of Goods Sold) ÷ Revenue] × 100","Formula: Contribution Margin = Revenue − Variable Costs","Contribution Margin Ratio = [(Revenue − Variable Costs) ÷ Revenue] × 100"]) {
      await expect(prose.locator('p').filter({ hasText: formula })).toHaveCount(1);
    }
    await expect(page.locator('link[rel="alternate"][hreflang="ar"]')).toHaveCount(0);
    await expect(page.locator('.blog-article-hero')).toHaveCount(0);
    const image = prose.locator('.blog-article-inline-image img');
    await expect(image).toHaveAttribute('alt', "Modular glass office buildings connected by golden pathways and a rising arrow, illustrating a scalable business model.");
    await expect(image).toHaveAttribute('width', '1280');
    await expect(image).toHaveAttribute('height', '720');
    await expect(image).toHaveAttribute('srcset', "/images/scalable-business-model-480.webp 480w, /images/scalable-business-model-640.webp 640w, /images/scalable-business-model-960.webp 960w, /images/scalable-business-model.webp 1280w");
    for (const asset of ["/images/scalable-business-model-480.webp","/images/scalable-business-model-640.webp","/images/scalable-business-model-960.webp","/images/scalable-business-model.webp"]) {
      const response = await request.get(asset);
      expect(response.status(), asset).toBe(200);
      expect(response.headers()['content-type'], asset).toContain('image/webp');
    }
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1);
  });

  test('scaling article success-story links target proof insights', async ({ page }) => {
    await page.goto('/blog/business-scaling-readiness/');
    await expect(page.locator('a[href="/proof-insights/#success"]')).toHaveCount(2);
  });

  test('featured slider renders article imagery without editorial fallbacks', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.locator('[data-featured-slider] .blog-featured-media--editorial')).toHaveCount(0);
    // The two December guides must appear. The November guides share a date,
    // so either is a valid third slide under the existing newest-first sort.
    await expect(page.locator('[data-featured-slider] img[src="/images/organic-vs-inorganic-growth.webp"]')).toHaveCount(1);
    await expect(page.locator('[data-featured-slider] img[src="/images/scalable-business-model.webp"]')).toHaveCount(1);
    await expect(page.locator('[data-featured-slider] img[src="/images/business-growth-consultant-strategic-guide.webp"], [data-featured-slider] img[src="/images/hero-dr-khaled.webp"]')).toHaveCount(1);
  });

  test('scaling article inline portrait keeps face framing styles', async ({ page }) => {
    await page.goto('/blog/business-scaling-readiness/');
    await expect(page.locator('.blog-article-inline-image--portrait img')).toHaveAttribute('width', '1013');
    await expect(page.locator('.blog-article-inline-image--portrait img')).toHaveAttribute('height', '1024');
    await expect(page.locator('.blog-article-inline-image--portrait img')).not.toHaveAttribute('fetchpriority', 'high');
  });
});