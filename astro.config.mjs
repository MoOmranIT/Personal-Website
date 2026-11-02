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
      // Keep Blog URLs out of the sitemap until the production SEO set is expanded.
      return !url.includes('/blog/');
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
    }
  },
  adapter: node({ mode: 'standalone' })
});
