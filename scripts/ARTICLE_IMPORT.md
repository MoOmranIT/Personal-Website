# English article import (Google Docs export)

## Current policy (pre-merge)

The two long-form English articles are **shipped in the content collection**:

- `src/content/blog/en/what-does-a-business-growth-consultant-do.md`
- `src/content/blog/en/business-scaling-readiness.md`

They include approved SEO metadata, responsive images, HTML tables, scenario panels, internal links, and inline figures. **Do not regenerate them from a Google Docs export without a deliberate merge process.**

## `build-new-en-articles.mjs`

This script remains a **one-off import utility** for parsing a combined Google Docs Markdown export. It is **not** part of `npm run build` and has **no** `package.json` script alias.

### Default behavior (safe)

```bash
node scripts/build-new-en-articles.mjs path/to/gdoc-export.md
```

- Writes **preview** files only to `scripts/.article-import-staging/`
- **Does not** modify `src/content/blog/en/`
- Output uses minimal frontmatter (no approved `seoTitle`, `metaDescription`, or image blocks)

### Destructive mode (explicit opt-in)

```bash
node scripts/build-new-en-articles.mjs path/to/gdoc-export.md --write-to-content --force-overwrite
```

- Overwrites the two article files under `src/content/blog/en/`
- **Strips** manually integrated image frontmatter, inline `<figure>` blocks, and approved SEO fields unless you re-apply them after import

Use destructive mode only on a throwaway branch when intentionally re-importing body copy from Docs.

## Decision

Keep the utility for possible future doc refreshes, but **default to non-destructive staging output** so a routine command cannot silently erase production article metadata or assets.