import { expect, test } from '@playwright/test';

const SITE_ORIGIN = 'https://dr-khaledalmohamad.com';

const INNER_PAGES = [
  {
    path: '/expertise/',
    lang: 'en',
    dir: 'ltr',
    seoTitle: 'Business Growth & Strategy Expertise | Dr. Khaled Al Mohammad',
    metaDescription:
      "Explore Dr. Khaled Al Mohammad's expertise in business growth, strategic development, management consulting, and building sustainable business performance.",
    pairEn: `${SITE_ORIGIN}/expertise/`,
    pairAr: `${SITE_ORIGIN}/ar/expertise/`,
    h1: 'Expertise',
  },
  {
    path: '/ventures/',
    lang: 'en',
    dir: 'ltr',
    seoTitle: 'Business Ventures & Entrepreneurial Projects | Dr. Khaled Al Mohammad',
    metaDescription:
      'Discover the business ventures and entrepreneurial projects associated with Dr. Khaled Al Mohammad, reflecting his experience in business development and growth.',
    pairEn: `${SITE_ORIGIN}/ventures/`,
    pairAr: `${SITE_ORIGIN}/ar/ventures/`,
    h1: 'Ventures',
  },
  {
    path: '/about/',
    lang: 'en',
    dir: 'ltr',
    seoTitle: 'About Dr. Khaled Al Mohammad | Business Growth Expert',
    metaDescription:
      'Learn about Dr. Khaled Al Mohammad, his professional background, business growth experience, and approach to strategic development and leadership.',
    pairEn: `${SITE_ORIGIN}/about/`,
    pairAr: `${SITE_ORIGIN}/ar/about/`,
    h1: 'About Me',
  },
  {
    path: '/proof-insights/',
    lang: 'en',
    dir: 'ltr',
    seoTitle: 'Business Growth Results & Strategic Insights | Dr. Khaled Al Mohammad',
    metaDescription:
      "Explore business growth achievements, real-world project insights, and strategic perspectives from Dr. Khaled Al Mohammad's professional experience.",
    pairEn: `${SITE_ORIGIN}/proof-insights/`,
    pairAr: `${SITE_ORIGIN}/ar/proof-insights/`,
    h1: 'Proof & Insights',
  },
  {
    path: '/ar/expertise/',
    lang: 'ar',
    dir: 'rtl',
    seoTitle: 'خبرات الدكتور خالد المحمد في نمو الأعمال والاستشارات الإدارية',
    metaDescription:
      'تعرّف على خبرات الدكتور خالد المحمد في تطوير الأعمال، التخطيط الاستراتيجي، الاستشارات الإدارية، وبناء استراتيجيات تدعم النمو المستدام.',
    pairEn: `${SITE_ORIGIN}/expertise/`,
    pairAr: `${SITE_ORIGIN}/ar/expertise/`,
    h1: 'الخبرات',
  },
  {
    path: '/ar/ventures/',
    lang: 'ar',
    dir: 'rtl',
    seoTitle: 'مشاريع الدكتور خالد المحمد ومبادراته في تطوير الأعمال',
    metaDescription:
      'اكتشف المشاريع والمبادرات المرتبطة بالدكتور خالد المحمد، وتعرّف على تجاربه في تطوير الأعمال وتحويل الفرص إلى مشاريع قابلة للنمو.',
    pairEn: `${SITE_ORIGIN}/ventures/`,
    pairAr: `${SITE_ORIGIN}/ar/ventures/`,
    h1: 'المشاريع',
  },
  {
    path: '/ar/about/',
    lang: 'ar',
    dir: 'rtl',
    seoTitle: 'من هو الدكتور خالد المحمد؟ خبير نمو الأعمال والتطوير الاستراتيجي',
    metaDescription:
      'تعرّف على الدكتور خالد المحمد، وخلفيته المهنية، وخبراته في نمو الأعمال والتطوير الاستراتيجي والاستشارات الإدارية والقيادة',
    pairEn: `${SITE_ORIGIN}/about/`,
    pairAr: `${SITE_ORIGIN}/ar/about/`,
    h1: 'من أنا',
  },
  {
    path: '/ar/proof-insights/',
    lang: 'ar',
    dir: 'rtl',
    seoTitle: 'إنجازات الدكتور خالد المحمد ورؤاه في نمو الأعمال',
    metaDescription:
      'اطّلع على إنجازات ومشاريع الدكتور خالد المحمد، واكتشف رؤاه وخبراته العملية في تطوير الأعمال وتحقيق النمو المستدام.',
    pairEn: `${SITE_ORIGIN}/proof-insights/`,
    pairAr: `${SITE_ORIGIN}/ar/proof-insights/`,
    h1: 'الإنجازات والرؤى',
  },
];

test.describe('Approved SEO metadata — eight inner standalone pages', () => {
  for (const page of INNER_PAGES) {
    test(`${page.path} exact title, description, and hreflang`, async ({ page: browserPage }) => {
      await browserPage.goto(page.path);
      await expect(browserPage).toHaveTitle(page.seoTitle);
      await expect(browserPage.locator('title')).toHaveCount(1);
      await expect(browserPage.locator('meta[name="description"]')).toHaveCount(1);
      await expect(browserPage.locator('meta[name="description"]')).toHaveAttribute('content', page.metaDescription);
      await expect(browserPage.locator('meta[property="og:title"]')).toHaveAttribute('content', page.seoTitle);
      await expect(browserPage.locator('meta[property="og:description"]')).toHaveAttribute('content', page.metaDescription);
      await expect(browserPage.locator('meta[name="twitter:title"]')).toHaveAttribute('content', page.seoTitle);
      await expect(browserPage.locator('meta[name="twitter:description"]')).toHaveAttribute('content', page.metaDescription);
      await expect(browserPage.locator('meta[name="robots"]')).not.toHaveAttribute('content', /noindex/i);
      await expect(browserPage.locator('title')).not.toContainText('[SEO pending]');
      await expect(browserPage.locator('html')).toHaveAttribute('lang', page.lang);
      await expect(browserPage.locator('html')).toHaveAttribute('dir', page.dir);
      await expect(browserPage.locator('link[rel="canonical"]')).toHaveAttribute('href', `${SITE_ORIGIN}${page.path}`);
      await expect(browserPage.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', page.pairEn);
      await expect(browserPage.locator('link[rel="alternate"][hreflang="ar"]')).toHaveAttribute('href', page.pairAr);
      await expect(browserPage.locator('h1').first()).toContainText(page.h1);
    });
  }
});