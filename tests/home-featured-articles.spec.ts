import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

function latestSlugs(lang: 'en' | 'ar', count: number): { required: string[]; eligible: string[] } {
  const dir = path.join(process.cwd(), 'src/content/blog', lang);
  const files = fs.readdirSync(dir).filter((name) => name.endsWith('.md'));
  const dated = files.map((file) => {
    const raw = fs.readFileSync(path.join(dir, file), 'utf8');
    const publishedAt = raw.match(/^publishedAt:\s*(.+)$/m)?.[1]?.trim() ?? '';
    const slug = raw.match(/^slug:\s*"?([^"\n]+)"?/m)?.[1] ?? file.replace(/\.md$/, '');
    return { slug, publishedAt, time: Date.parse(publishedAt) };
  });
  const ordered = dated.sort((a, b) => b.time - a.time);
  const cutoff = ordered[Math.min(count, ordered.length) - 1].time;
  return {
    required: ordered.filter((entry) => entry.time > cutoff).map((entry) => entry.slug),
    eligible: ordered.filter((entry) => entry.time >= cutoff).map((entry) => entry.slug),
  };
}

const EN_SLIDES = latestSlugs('en', 3);
const AR_SLIDES = latestSlugs('ar', 3);

test.describe('Homepage featured articles', () => {
  test('English homepage shows three latest articles with 5s autoplay', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#home-featured-articles-heading')).toHaveText('Latest Articles & Insights');
    await expect(page.locator('#latest-articles .home-featured-articles__blog-link')).toHaveAttribute('href', '/blog/');
    const slider = page.locator('#latest-articles [data-featured-slider]');
    await expect(slider).toHaveAttribute('data-autoplay-interval', '5000');
    await expect(slider).toHaveAttribute('data-pause-on-hover', 'false');
    await expect(slider.locator('[data-featured-slide]')).toHaveCount(3);
    await expect(slider.locator('[data-featured-prev]')).toBeVisible();
    for (const slug of EN_SLIDES.required) {
      await expect(slider.locator(`a[href="/blog/${slug}/"]`)).toHaveCount(1);
    }
    const enLinks = await slider.locator('[data-featured-slide] a[href^="/blog/"]').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')));
    expect(new Set(enLinks).size).toBe(3);
    for (const href of enLinks) {
      expect(EN_SLIDES.eligible.map((slug) => `/blog/${slug}/`)).toContain(href);
    }
    await expect(slider).toHaveAttribute('data-featured-slider-ready', 'true');
    await expect(slider.locator('[data-featured-slide="0"]')).toHaveClass(/is-active/);
    await page.waitForTimeout(5200);
    await expect(slider.locator('[data-featured-slide="1"]')).toHaveClass(/is-active/);
  });

  test('Arabic homepage shows three latest Arabic articles', async ({ page }) => {
    await page.goto('/ar/');
    await expect(page.locator('#home-featured-articles-heading')).toHaveText('أحدث المقالات والرؤى');
    await expect(page.locator('#latest-articles .home-featured-articles__blog-link')).toHaveAttribute('href', '/ar/blog/');
    const slider = page.locator('#latest-articles [data-featured-slider]');
    await expect(slider).toHaveCount(1);
    await expect(slider.locator('[data-featured-slide]')).toHaveCount(3);
    for (const slug of AR_SLIDES.required) {
      await expect(slider.locator(`a[href="/ar/blog/${slug}/"]`)).toHaveCount(1);
    }
    const arLinks = await slider.locator('[data-featured-slide] a[href^="/ar/blog/"]').evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href')));
    expect(new Set(arLinks).size).toBe(3);
    for (const href of arLinks) {
      expect(AR_SLIDES.eligible.map((slug) => `/ar/blog/${slug}/`)).toContain(href);
    }
  });

  test('blog landing slider keeps default autoplay without homepage-only prev/next', async ({ page }) => {
    await page.goto('/blog/');
    const slider = page.locator('.blog-page [data-featured-slider]');
    await expect(slider).toHaveCount(1);
    await expect(slider.locator('[data-featured-prev]')).toHaveCount(0);
    await expect(slider).toHaveAttribute('data-autoplay-interval', '3000');
  });
});