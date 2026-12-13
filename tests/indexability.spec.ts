import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const SOURCE_ROOTS = ['src', 'scripts', 'public'];

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory() && entry.name !== 'node_modules' && entry.name !== 'dist') {
      walkSourceFiles(full, acc);
    } else if (entry.isFile() && /\.(astro|ts|tsx|js|mjs|md)$/i.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

const MAIN_PATHS = [
  '/',
  '/expertise/',
  '/ventures/',
  '/about/',
  '/proof-insights/',
  '/blog/',
  '/ar/',
  '/ar/expertise/',
  '/ar/ventures/',
  '/ar/about/',
  '/ar/proof-insights/',
  '/ar/blog/',
  '/blog/business-growth-strategy/',
  '/blog/how-to-build-business-growth-strategy/',
  '/blog/what-does-a-business-growth-consultant-do/',
  '/blog/business-scaling-readiness/',
  '/blog/organic-vs-inorganic-growth/',
  '/blog/scalable-business-model/',
  '/ar/blog/ai-brains-award/',
];

test.describe('Sitewide indexability', () => {
  test('source tree contains no noindex directives', () => {
    const files = SOURCE_ROOTS.flatMap((root) => walkSourceFiles(path.resolve(root)));
    const hits = files.filter((file) => /noindex/i.test(fs.readFileSync(file, 'utf8')));
    expect(hits).toEqual([]);
  });

  for (const path of MAIN_PATHS) {
    test(`${path} has indexable robots meta`, async ({ page }) => {
      await page.goto(path);
      const robots = await page.locator('meta[name="robots"]').getAttribute('content');
      expect(robots ?? '').toMatch(/index,\s*follow/i);
      expect(robots ?? '').not.toMatch(/noindex/i);
    });
  }
});