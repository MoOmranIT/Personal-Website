import fs from 'node:fs';
import path from 'node:path';
import { expect, test } from '@playwright/test';

test.describe('Article import safety', () => {
  test('build-new-en-articles refuses content writes without force flag', () => {
    const scriptPath = path.join(process.cwd(), 'scripts', 'build-new-en-articles.mjs');
    const source = fs.readFileSync(scriptPath, 'utf8');
    expect(source).toContain('article-import-staging');
    expect(source).toContain('--write-to-content');
    expect(source).toContain('--force-overwrite');
    expect(source).toContain('Refusing to write into src/content without --force-overwrite');
    expect(source).not.toMatch(
      /const outDir = path\.join\(root, 'src\/content\/blog\/en'\);\s*fs\.writeFileSync/,
    );
  });

  test('import policy is documented', () => {
    const docPath = path.join(process.cwd(), 'scripts', 'ARTICLE_IMPORT.md');
    expect(fs.existsSync(docPath)).toBe(true);
    const doc = fs.readFileSync(docPath, 'utf8');
    expect(doc).toContain('article-import-staging');
    expect(doc).toContain('--force-overwrite');
  });
});