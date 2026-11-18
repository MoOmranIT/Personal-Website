import { defineConfig } from 'astro/config';
import node from '@astrojs/node';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dr-khaledalmohamad.com/',
  output: 'server',
  integrations: [sitemap({
    i18n: {
      defaultLocale: 'en',
      locales: {
        en: 'en',
        ar: 'ar'
      }
    },
    filter: (url) => {
      // Blog articles stay in blog-sitemap.xml; landings remain in the main sitemap.
      const pathname = new URL(url).pathname;
      if (pathname === '/blog/' || pathname === '/ar/blog/') return true;
      if (pathname.startsWith('/blog/') || pathname.startsWith('/ar/blog/')) return false;
      return true;
    }
  })],
  redirects: {
    '/blog/business-growth-strategy-practical-guide/': {
      status: 301,
      destination: '/blog/business-growth-strategy/'
    },
    '/blog/how-to-build-business-growth-strategy-step-by-step/': {
      status: 301,
      destination: '/blog/how-to-build-business-growth-strategy/'
    },
    '/downloads/dr-khaled-al-mohammad-executive-training-profile.pdf': {
      status: 301,
      destination: '/downloads/dr-khaled-al-mohammad-training-profile-en.pdf'
    }
  },
  adapter: node({ mode: 'standalone' })
});
