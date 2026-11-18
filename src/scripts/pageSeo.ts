/**
 * Approved SEO metadata for standalone inner pages (excluding home and blog landings).
 * fallbackTitle is used only when seoTitle is empty — must not duplicate approved branding.
 * When metaDescription is empty, the layout omits meta/OG/Twitter description tags.
 */
import { siteConfig } from './siteConfig';

export type SitePageKey = 'expertise' | 'ventures' | 'about' | 'proof-insights';

export type PageSeoPlaceholder = {
  seoTitle: string;
  metaDescription: string;
  primaryKeyword: string;
  secondaryKeywords: string;
  fallbackTitle: string;
  h1: string;
};

export const pageSeoPlaceholders: Record<'en' | 'ar', Record<SitePageKey, PageSeoPlaceholder>> = {
  en: {
    expertise: {
      seoTitle: 'Business Growth & Strategy Expertise | Dr. Khaled Al Mohammad',
      metaDescription:
        "Explore Dr. Khaled Al Mohammad's expertise in business growth, strategic development, management consulting, and building sustainable business performance.",
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'Expertise | Dr. Khaled Al Mohammad',
      h1: 'Expertise',
    },
    ventures: {
      seoTitle: 'Business Ventures & Entrepreneurial Projects | Dr. Khaled Al Mohammad',
      metaDescription:
        'Discover the business ventures and entrepreneurial projects associated with Dr. Khaled Al Mohammad, reflecting his experience in business development and growth.',
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'Ventures | Dr. Khaled Al Mohammad',
      h1: 'Ventures',
    },
    about: {
      seoTitle: 'About Dr. Khaled Al Mohammad | Business Growth Expert',
      metaDescription:
        'Learn about Dr. Khaled Al Mohammad, his professional background, business growth experience, and approach to strategic development and leadership.',
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'About Me | Dr. Khaled Al Mohammad',
      h1: 'About Me',
    },
    'proof-insights': {
      seoTitle: 'Business Growth Results & Strategic Insights | Dr. Khaled Al Mohammad',
      metaDescription:
        "Explore business growth achievements, real-world project insights, and strategic perspectives from Dr. Khaled Al Mohammad's professional experience.",
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'Proof & Insights | Dr. Khaled Al Mohammad',
      h1: 'Proof & Insights',
    },
  },
  ar: {
    expertise: {
      seoTitle: 'خبرات الدكتور خالد المحمد في نمو الأعمال والاستشارات الإدارية',
      metaDescription:
        'تعرّف على خبرات الدكتور خالد المحمد في تطوير الأعمال، التخطيط الاستراتيجي، الاستشارات الإدارية، وبناء استراتيجيات تدعم النمو المستدام.',
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'الخبرات | د. خالد المحمد',
      h1: 'الخبرات',
    },
    ventures: {
      seoTitle: 'مشاريع الدكتور خالد المحمد ومبادراته في تطوير الأعمال',
      metaDescription:
        'اكتشف المشاريع والمبادرات المرتبطة بالدكتور خالد المحمد، وتعرّف على تجاربه في تطوير الأعمال وتحويل الفرص إلى مشاريع قابلة للنمو.',
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'المشاريع | د. خالد المحمد',
      h1: 'المشاريع',
    },
    about: {
      seoTitle: 'من هو الدكتور خالد المحمد؟ خبير نمو الأعمال والتطوير الاستراتيجي',
      metaDescription:
        'تعرّف على الدكتور خالد المحمد، وخلفيته المهنية، وخبراته في نمو الأعمال والتطوير الاستراتيجي والاستشارات الإدارية والقيادة',
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'من أنا | د. خالد المحمد',
      h1: 'من أنا',
    },
    'proof-insights': {
      seoTitle: 'إنجازات الدكتور خالد المحمد ورؤاه في نمو الأعمال',
      metaDescription:
        'اطّلع على إنجازات ومشاريع الدكتور خالد المحمد، واكتشف رؤاه وخبراته العملية في تطوير الأعمال وتحقيق النمو المستدام.',
      primaryKeyword: '',
      secondaryKeywords: '',
      fallbackTitle: 'الإنجازات والرؤى | د. خالد المحمد',
      h1: 'الإنجازات والرؤى',
    },
  },
};

export function resolvePageSeo(lang: 'en' | 'ar', page: SitePageKey) {
  const placeholder = pageSeoPlaceholders[lang][page];
  const title = placeholder.seoTitle.trim() || placeholder.fallbackTitle;
  const description = placeholder.metaDescription.trim() || undefined;
  return { ...placeholder, title, description };
}

/** Checklist fields awaiting SEO specialist input (per page, per language). */
export function listPendingSeoFields(lang: 'en' | 'ar', page: SitePageKey) {
  const p = pageSeoPlaceholders[lang][page];
  const pending: string[] = [];
  if (!p.seoTitle.trim()) pending.push('seoTitle');
  if (!p.metaDescription.trim()) pending.push('metaDescription');
  if (!p.primaryKeyword.trim()) pending.push('primaryKeyword');
  if (!p.secondaryKeywords.trim()) pending.push('secondaryKeywords');
  return pending;
}