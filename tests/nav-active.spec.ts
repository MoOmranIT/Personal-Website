import { expect, test } from '@playwright/test';

const MAIN_PAGES = [
  { path: '/', label: 'Home', desktop: 'Home' },
  { path: '/expertise/', label: 'Expertise', desktop: 'Expertise' },
  { path: '/ventures/', label: 'Ventures', desktop: 'Ventures' },
  { path: '/about/', label: 'About Me', desktop: 'About Me' },
  { path: '/proof-insights/', label: 'Proof & Insights', desktop: 'Proof & Insights' },
  { path: '/blog/', label: 'Blog', desktop: 'Blog' },
  { path: '/blog/business-growth-strategy/', label: 'Blog article', desktop: 'Blog' },
];

const AR_MAIN_PAGES = [
  { path: '/ar/', desktop: 'الرئيسية' },
  { path: '/ar/expertise/', desktop: 'الخبرات' },
  { path: '/ar/blog/', desktop: 'المدونة' },
];

test.describe('Header active page state', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const item of MAIN_PAGES) {
    test(`${item.path} marks ${item.label} as current in desktop nav`, async ({ page }) => {
      await page.goto(item.path);
      const current = page.locator('#site-header nav[aria-label="Primary"] a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveText(item.desktop);
      await expect(current).toHaveCSS('font-weight', '600');
    });
  }

  for (const item of AR_MAIN_PAGES) {
    test(`AR ${item.path} marks current nav item`, async ({ page }) => {
      await page.goto(item.path);
      const current = page.locator('#site-header nav[aria-label="Primary"] a[aria-current="page"]');
      await expect(current).toHaveCount(1);
      await expect(current).toHaveText(item.desktop);
    });
  }

  test('expertise dropdown does not remove expertise top-level active state', async ({ page }) => {
    await page.goto('/expertise/');
    await expect(page.locator('a[href="/expertise/"][aria-current="page"]')).toBeVisible();
    await page.locator('button[data-dropdown="dropdown-expertise"]').click();
    await expect(page.locator('a[href="/expertise/"][aria-current="page"]')).toBeVisible();
  });
});