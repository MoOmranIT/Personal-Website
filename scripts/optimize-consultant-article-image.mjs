import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = process.argv[2];
if (!src) {
  console.error('Usage: node scripts/optimize-consultant-article-image.mjs <source-png>');
  process.exit(1);
}

const base = 'business-growth-consultant-strategic-guide';
const outDir = path.join(root, 'public', 'images');

const inputMeta = await sharp(src).metadata();
for (const w of [480, 640, 960, 1280]) {
  const resizeWidth = Math.min(w, inputMeta.width ?? w);
  await sharp(src)
    .resize({ width: resizeWidth, withoutEnlargement: true })
    .webp({ quality: 86 })
    .toFile(path.join(outDir, `${base}-${w}.webp`));
}

const mainPath = path.join(outDir, `${base}.webp`);
await sharp(src)
  .resize({ width: Math.min(1280, inputMeta.width ?? 1280), withoutEnlargement: true })
  .webp({ quality: 86 })
  .toFile(mainPath);

const outMeta = await sharp(mainPath).metadata();
console.log(JSON.stringify({ path: `/images/${base}.webp`, width: outMeta.width, height: outMeta.height }));