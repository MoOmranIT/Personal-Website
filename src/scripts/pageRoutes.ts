export type NavPageKey = 'home' | 'expertise' | 'ventures' | 'about' | 'proof-insights' | 'blog';

const paths: Record<NavPageKey, { en: string; ar: string }> = {
  home: { en: '/', ar: '/ar/' },
  expertise: { en: '/expertise/', ar: '/ar/expertise/' },
  ventures: { en: '/ventures/', ar: '/ar/ventures/' },
  about: { en: '/about/', ar: '/ar/about/' },
  'proof-insights': { en: '/proof-insights/', ar: '/ar/proof-insights/' },
  blog: { en: '/blog/', ar: '/ar/blog/' },
};

export function pagePath(lang: 'en' | 'ar', page: NavPageKey): string {
  return paths[page][lang];
}

export function pageSectionHref(lang: 'en' | 'ar', page: NavPageKey, sectionId: string): string {
  return `${pagePath(lang, page)}#${sectionId}`;
}

export function alternateLanguageHref(lang: 'en' | 'ar', page: NavPageKey): string {
  return pagePath(lang === 'en' ? 'ar' : 'en', page);
}

export function canonicalForPage(lang: 'en' | 'ar', page: NavPageKey, siteUrl: string): string {
  const path = pagePath(lang, page);
  if (path === '/') return siteUrl;
  if (path === '/ar/') return `${siteUrl}ar/`;
  return `${siteUrl}${path.replace(/^\//, '')}`;
}

/** Legacy homepage fragment IDs mapped to their new canonical page (without hash). */
export const legacyHomeHashTargets: Record<string, NavPageKey> = {
  'executive-roles': 'expertise',
  services: 'expertise',
  training: 'expertise',
  ventures: 'ventures',
  about: 'about',
  stanford: 'proof-insights',
  books: 'proof-insights',
  success: 'proof-insights',
  'video-testimonials': 'proof-insights',
  'professional-portfolio': 'proof-insights',
};

export function resolveLegacyHomeHash(lang: 'en' | 'ar', hashId: string): string | null {
  const page = legacyHomeHashTargets[hashId];
  if (!page) return null;
  return pageSectionHref(lang, page, hashId);
}