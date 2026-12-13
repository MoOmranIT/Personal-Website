import { expect, test } from '@playwright/test';

const CONSULTANT_APPROVED_META =
  'Stuck at the same growth stage? See how a Business Growth Consultant turns strategic priorities into measurable results and helps you choose the right advisor.';

const CONSULTANT_EXCERPT_FALLBACK =
  'A business growth consultant helps organizations identify barriers to growth, evaluate commercial opportunities, and make strategic decisions that improve business performance and support long-term development.';

const ARTICLES = [
  {
    path: '/blog/what-does-a-business-growth-consultant-do/',
    seoTitle: 'Business Growth Consultant Guide: When & Why to Hire One',
    pageTitle: 'Business Growth Consultant Guide: When & Why to Hire One | Dr. Khaled Al Mohammad',
    h1: 'What Does a Business Growth Consultant Do? A Strategic Guide for Business Leaders',
    metaDescription: CONSULTANT_APPROVED_META,
    rejectedMetaDescriptionFragments: ['from audits to execution', CONSULTANT_EXCERPT_FALLBACK],
    ogImage: 'https://dr-khaledalmohamad.com/images/business-growth-consultant-strategic-guide.webp',
  },
  {
    path: '/blog/business-scaling-readiness/',
    seoTitle: 'Is Your Business Ready to Scale? 7 Signs & Checklist',
    pageTitle: 'Is Your Business Ready to Scale? 7 Signs & Checklist | Dr. Khaled Al Mohammad',
    h1: 'How to Know If Your Business Is Ready to Scale: A Practical Growth Readiness Guide',
    metaDescription:
      'How do you know if your business is ready to scale? Discover 7 key readiness signs, a practical scaling checklist, and warning signs to watch before expanding',
    ogImage: 'https://dr-khaledalmohamad.com/images/hero-dr-khaled.webp',
    imageObjectName: 'Dr. Khaled Al Mohammad | Business Scaling Readiness Guide',
  },
  {
    path: '/blog/organic-vs-inorganic-growth/',
    seoTitle: "Organic vs Inorganic Growth: Which Strategy Fits Your Business?",
    pageTitle: "Organic vs Inorganic Growth: Which Strategy Fits Your Business? | Dr. Khaled Al Mohammad",
    h1: "Organic vs Inorganic Growth: Which Is Right for Your Business?",
    metaDescription: "Compare Organic vs Inorganic Growth strategies for your business. Explore internal expansion, acquisitions, partnerships, risks, and key metrics to decide.",
    ogImage: 'https://dr-khaledalmohamad.com/images/organic-vs-inorganic-growth.webp',
    imageObjectName: "Organic vs Inorganic Growth Strategies",
  },
  {
    path: '/blog/scalable-business-model/',
    seoTitle: "How to build Scalable Business Model Structures for Growth?",
    pageTitle: "How to build Scalable Business Model Structures for Growth? | Dr. Khaled Al Mohammad",
    h1: "How to Build a Scalable Business Model",
    metaDescription: "Learn how to build Scalable Business Model frameworks for your company. Explore repeatable value, unit economics, revenue structures, and key growth metrics.",
    ogImage: 'https://dr-khaledalmohamad.com/images/scalable-business-model.webp',
    imageObjectName: "Scalable Business Model: Repeatable Growth",
  },
];

test.describe('Approved SEO metadata — new English articles', () => {
  for (const article of ARTICLES) {
    test(`${article.path} uses approved title and meta description`, async ({ page }) => {
      await page.goto(article.path);
      await expect(page).toHaveTitle(article.pageTitle);
      await expect(page.locator('title')).toHaveCount(1);
      await expect(page.locator('.blog-article-page h1')).toHaveText(article.h1);
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', article.metaDescription);
      await expect(page.locator('meta[property="og:description"]')).toHaveAttribute('content', article.metaDescription);
      await expect(page.locator('meta[name="twitter:description"]')).toHaveAttribute('content', article.metaDescription);
      if ('rejectedMetaDescriptionFragments' in article && article.rejectedMetaDescriptionFragments) {
        for (const fragment of article.rejectedMetaDescriptionFragments) {
          await expect(page.locator('meta[name="description"]')).not.toHaveAttribute('content', new RegExp(fragment.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
        }
      }
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', article.pageTitle);
      await expect(page.locator('meta[name="twitter:title"]')).toHaveAttribute('content', article.pageTitle);
      await expect(page.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/i);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `https://dr-khaledalmohamad.com${article.path}`,
      );
      const jsonLd = (await page.locator('script[type="application/ld+json"]').allTextContents()).find((entry) =>
        entry.includes('"@type":"BlogPosting"'),
      );
      expect(jsonLd).toContain(article.h1);
      expect(jsonLd).not.toContain(article.seoTitle);
      if ('ogImage' in article && article.ogImage) {
        await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', article.ogImage);
        await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content', article.ogImage);
        expect(jsonLd).toContain(article.ogImage.split('/images/')[1]);
        if ('imageObjectName' in article && article.imageObjectName) {
          expect(jsonLd).toContain(article.imageObjectName);
        }
      }
    });
  }
});