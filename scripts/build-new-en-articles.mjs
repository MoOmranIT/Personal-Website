import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const argv = process.argv.slice(2);
const writeToContent = argv.includes('--write-to-content');
const forceOverwrite = argv.includes('--force-overwrite');
const exportPath = argv.find((arg) => !arg.startsWith('--'));

const usage = () => {
  console.error('Usage: node scripts/build-new-en-articles.mjs <path-to-gdoc-export.md> [options]');
  console.error('');
  console.error('Default: writes preview Markdown to scripts/.article-import-staging/ (never touches src/content).');
  console.error('Shipped articles include approved SEO, images, tables, and inline figures — do not overwrite casually.');
  console.error('');
  console.error('Options:');
  console.error('  --write-to-content   Target src/content/blog/en/ (requires --force-overwrite)');
  console.error('  --force-overwrite    Allow overwriting existing article files (manual re-merge required)');
  console.error('');
  console.error('See scripts/ARTICLE_IMPORT.md for policy.');
};

if (!exportPath || !fs.existsSync(exportPath)) {
  usage();
  process.exit(1);
}

if (writeToContent && !forceOverwrite) {
  console.error('Refusing to write into src/content without --force-overwrite.');
  usage();
  process.exit(1);
}

const raw = fs.readFileSync(exportPath, 'utf8');

const splitArticles = (source) => {
  const marker2 = /^# How to Know If Your Business Is Ready to Scale: A Practical Growth Readiness Guide\s*$/m;
  const idx2 = source.search(marker2);
  const marker1 = /^# What Does a Business Growth Consultant Do\? A Strategic Guide for Business Leaders\s*$/m;
  const idx1 = source.search(marker1);
  if (idx1 < 0 || idx2 < 0) throw new Error('Could not find article boundaries in export');
  const body1 = source.slice(source.indexOf('\n', idx1) + 1, idx2).trim();
  const body2 = source.slice(source.indexOf('\n', idx2) + 1).trim();
  return { body1, body2 };
};

const link = (text, href) => `[${text}](https://dr-khaledalmohamad.com${href})`;

const mdTableToHtml = (block, caption) => {
  const lines = block.trim().split('\n').filter((l) => l.trim());
  const rows = lines
    .filter((l) => !/^\|[-\s|]+\|$/.test(l.trim()))
    .map((l) =>
      l
        .trim()
        .replace(/^\|/, '')
        .replace(/\|$/, '')
        .split('|')
        .map((c) => c.trim()),
    );
  if (rows.length < 2) return block;
  const [head, ...body] = rows;
  const thead = `<thead><tr>${head.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead>`;
  const tbody = `<tbody>${body
    .map((row) => `<tr>${row.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody>`;
  const cap = caption ? `<caption class="blog-article-table__caption">${caption}</caption>` : '';
  return `<div class="blog-article-table-scroll" tabindex="0" role="region" aria-label="${caption}">
<table class="blog-article-table">
${cap}
${thead}
${tbody}
</table>
</div>`;
};

const replaceMarkdownTables = (text, captionsInOrder) => {
  let capIndex = 0;
  return text.replace(/\n(\|.+\|\n\|[-\s|]+\|\n(?:\|.+\|\n?)+)/g, (match, tableBlock) => {
    const caption = captionsInOrder[capIndex++] ?? 'Comparison table';
    return `\n\n${mdTableToHtml(tableBlock, caption)}\n\n`;
  });
};

const toCallout = (lead, body) => `> ${lead}\n>\n> ${body}`;

const enrichArticle1 = (body) => {
  let out = body;
  out = out.replace(/هاد المثال.*\n\n/gi, '');
  out = out.replace(
    /For example, entering a new market may require a stronger understanding of local customer behavior, competitive conditions, partnerships, or operational requirements\.\n\nBusiness growth consulting can help leadership understand these requirements and determine what capabilities need to be developed, acquired, or accessed through external support\./s,
    `<aside class="blog-article-scenario" aria-labelledby="market-entry-scenario-label">
  <p class="blog-article-scenario__label" id="market-entry-scenario-label">Market Entry Scenario</p>
  <div class="blog-article-scenario__grid">
    <div class="blog-article-scenario__panel">
      <h4 class="blog-article-scenario__heading">The market-entry situation</h4>
      <p>For example, entering a new market may require a stronger understanding of local customer behavior, competitive conditions, partnerships, or operational requirements.</p>
    </div>
    <div class="blog-article-scenario__panel blog-article-scenario__panel--accent">
      <h4 class="blog-article-scenario__heading">The consulting perspective</h4>
      <p>Business growth consulting can help leadership understand these requirements and determine what capabilities need to be developed, acquired, or accessed through external support.</p>
    </div>
  </div>
</aside>`,
  );

  out = out.replace(
    /^💡The central objective of business consulting such as DR\.Khaled Almohammad is helping a business pursue opportunities that are commercially viable, aligned with its capabilities, and capable of creating sustainable value\./m,
    toCallout(
      '💡 The central objective of business consulting such as Dr. Khaled Al Mohammad is helping a business pursue opportunities that are commercially viable, aligned with its capabilities, and capable of creating sustainable value.',
      `Explore ${link('business development and strategic advisory services', '/expertise/#services')}.`,
    ),
  );

  out = out.replace(
    /^💡Need a Clearer Direction for Your Business Growth\?\n\nIdentify the challenges limiting your business performance and Explore Dr\. Khaled Al Mohammad's business development and strategic advisory services\./m,
    toCallout(
      '💡 Need a Clearer Direction for Your Business Growth?',
      `Identify the challenges limiting your business performance and explore ${link("Dr. Khaled Al Mohammad's business development and strategic advisory services", '/expertise/#services')}.`,
    ),
  );

  out = out.replace(
    /^💡Is Your Business Ready for Its Next Stage of Growth\?\n\nBefore committing resources to expansion, book a strategic consultation with Dr\.Khaled Al Mohammad to assess your business position, evaluate available opportunities, and identify the capabilities needed to move forward\./m,
    toCallout(
      '💡 Is Your Business Ready for Its Next Stage of Growth?',
      `Before committing resources to expansion, ${link('book a strategic consultation with Dr. Khaled Al Mohammad', '/#contact')} to assess your business position, evaluate available opportunities, and identify the capabilities needed to move forward.`,
    ),
  );

  out = out.replace(
    /^Turn Strategic Priorities Into Practical Business Actions\n\nA growth strategy needs good ideas, clear priorities, realistic planning, and alignment between business objectives and execution\.\n\nExplore tailored strategic advisory support to discuss your company's next steps\./m,
    toCallout(
      'Turn Strategic Priorities Into Practical Business Actions',
      `A growth strategy needs good ideas, clear priorities, realistic planning, and alignment between business objectives and execution.\n>\n> Explore ${link('tailored strategic advisory support', '/expertise/#services')} to discuss your company's next steps.`,
    ),
  );

  out = out.replace(
    /as Dr\. Khaled did when he turned the challenges of medical centers and institutions into opportunities that increase profits\./,
    `as ${link('Dr. Khaled Al Mohammad', '/proof-insights/#success')} did when he turned the challenges of medical centers and institutions into opportunities that increase profits.`,
  );

  out = out.replace(
    /which is clearly demonstrated in his published professional profile and proven track record in business development\./,
    `which is clearly demonstrated in his published ${link('professional profile', '/proof-insights/#professional-portfolio')} and proven track record in business development.`,
  );

  out = out.replace(
    /^Ready to evaluate your next growth opportunity\?\n\nBook a strategic consultation with Dr\. Khaled Al Mohammad to discuss your business priorities and explore the right direction for your company's next stage of growth\./m,
    toCallout(
      'Ready to evaluate your next growth opportunity?',
      `${link('Book a strategic consultation with Dr. Khaled Al Mohammad', '/#contact')} to discuss your business priorities and explore the right direction for your company's next stage of growth.`,
    ),
  );

  out = out.replace(
    /^### What Should I Expect From Business Growth Consulting\?/m,
    '### 2. What Should I Expect From Business Growth Consulting?',
  );
  out = out.replace(
    /^### How Do You Choose the Right Growth Consultant\?/m,
    '### 3. How Do You Choose the Right Growth Consultant?',
  );

  out = replaceMarkdownTables(out, [
    'Business Growth Consultant vs. Growth Advisor',
    'Is Business Growth Consulting Right for Your Company?',
  ]);

  return out.trim();
};

const enrichArticle2 = (body) => {
  let out = body;

  out = out.replace(
    /^Ready to Turn Business Growth Into Sustainable Success\?\n\nDiscover how Dr\. Khaled Al Mohammad helps businesses move beyond short-term growth, overcome strategic challenges, and build the foundations for long-term success\./m,
    toCallout(
      'Ready to Turn Business Growth Into Sustainable Success?',
      `Discover how ${link('Dr. Khaled Al Mohammad helps businesses move beyond short-term growth', '/expertise/#services')}, overcome strategic challenges, and build the foundations for long-term success.`,
    ),
  );

  out = out.replace(
    /^What does it take to turn a small café into a scalable business\?\s*\n\nDr\. Khaled Al Mohammad contributed to transforming a local café in Abu Dhabi into a growing franchise operation with more than 9 branches across the UAE\./m,
    `${link('What does it take to turn a small café into a scalable business?', '/proof-insights/#success')}\n\nDr. Khaled Al Mohammad contributed to transforming a local café in Abu Dhabi into a growing franchise operation with more than 9 branches across the UAE.`,
  );

  out = out.replace(
    /^Turn Growth Opportunities Into a Clear Business Direction\n\nExplore how strategic business development can help you evaluate opportunities and plan your next move\./m,
    toCallout(
      'Turn Growth Opportunities Into a Clear Business Direction',
      `Explore how ${link('strategic business development', '/expertise/#services')} can help you evaluate opportunities and plan your next move.`,
    ),
  );

  out = out.replace(
    /As discussed in why strategy has to meet the market, business decisions need to reflect actual market conditions rather than internal assumptions alone\./,
    `As discussed in ${link('why strategy has to meet the market', '/ar/blog/strategy-meets-the-market-ar/')}, business decisions need to reflect actual market conditions rather than internal assumptions alone.`,
  );

  out = out.replace(
    /^From a Single-Chair Clinic to a Medical Center with 15 Doctors\n\nGrowing a healthcare business requires a clear growth strategy, effective management, and the ability to build the operational capacity needed for expansion\.\n\nDr\. Khaled Al Mohammad contributed to the transformation of a single-chair clinic into a medical center employing 15 doctors\./m,
    toCallout(
      'From a Single-Chair Clinic to a Medical Center with 15 Doctors',
      `Growing a healthcare business requires a clear growth strategy, effective management, and the ability to build the operational capacity needed for expansion.\n>\n> ${link('Dr. Khaled Al Mohammad contributed to the transformation of a single-chair clinic into a medical center employing 15 doctors', '/proof-insights/#success')}.`,
    ),
  );

  out = out.replace(
    /^Ready to assess your company's growth potential and identify the right priorities for expansion\? Book a strategic consultation with Dr\. Khaled Al Mohammad to discuss your business challenges and explore a structured approach to sustainable growth\./m,
    toCallout(
      "Ready to assess your company's growth potential and identify the right priorities for expansion?",
      `${link('Book a strategic consultation with Dr. Khaled Al Mohammad', '/#contact')} to discuss your business challenges and explore a structured approach to sustainable growth.`,
    ),
  );

  out = replaceMarkdownTables(out, ['Business Scaling Checklist: Is Your Company Ready to Grow?']);

  return out.trim();
};

const frontmatter = (meta) => `---
title: "${meta.title}"
slug: "${meta.slug}"
lang: en
translationKey: "${meta.translationKey}"
excerpt: "${meta.excerpt}"
category: "${meta.category}"
publishedAt: ${meta.publishedAt}
featured: false
draft: false
showHeroImage: false
---
`;

const { body1, body2 } = splitArticles(raw);

const article1 = `${frontmatter({
  title: 'What Does a Business Growth Consultant Do? A Strategic Guide for Business Leaders',
  slug: 'what-does-a-business-growth-consultant-do',
  translationKey: 'what-does-a-business-growth-consultant-do',
  excerpt:
    'A business growth consultant helps organizations identify barriers to growth, evaluate commercial opportunities, and make strategic decisions that improve business performance and support long-term development.',
  category: 'Growth Consulting',
  publishedAt: '2026-11-18',
})}\n\n${enrichArticle1(body1)}\n`;

const article2 = `${frontmatter({
  title: 'How to Know If Your Business Is Ready to Scale: A Practical Growth Readiness Guide',
  slug: 'business-scaling-readiness',
  translationKey: 'business-scaling-readiness',
  excerpt:
    'Knowing whether your business is ready to scale requires looking beyond increasing revenue to determine whether your business model, operations, and leadership can support higher demand without compromising profitability or customer value.',
  category: 'Growth Strategy',
  publishedAt: '2026-11-18',
})}\n\n${enrichArticle2(body2)}\n`;

const outDir = writeToContent
  ? path.join(root, 'src/content/blog/en')
  : path.join(root, 'scripts', '.article-import-staging');

fs.mkdirSync(outDir, { recursive: true });

const targets = [
  ['what-does-a-business-growth-consultant-do.md', article1],
  ['business-scaling-readiness.md', article2],
];

for (const [filename, content] of targets) {
  const targetPath = path.join(outDir, filename);
  if (writeToContent && fs.existsSync(targetPath)) {
    console.warn(`WARNING: overwriting ${path.relative(root, targetPath)}`);
    console.warn('Re-merge approved seoTitle, metaDescription, image fields, and inline <figure> blocks after import.');
  }
  fs.writeFileSync(targetPath, content, 'utf8');
}

if (writeToContent) {
  console.warn('Wrote 2 English articles to', outDir);
} else {
  console.log('Wrote 2 preview articles to', outDir);
  console.log('Review diffs and copy changes manually — src/content was not modified.');
}