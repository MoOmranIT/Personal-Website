import { rmSync } from 'node:fs';

const staleFiles = [
  'dist/client/downloads/dr-khaled-al-mohammad-executive-training-profile.pdf',
];

/** Remove obsolete prerendered HTML so GoDaddy does not serve superseded blog routes. */
const staleRoutes = [
  'dist/client/blog/business-growth-strategy-practical-guide',
  'dist/client/blog/how-to-build-business-growth-strategy-step-by-step',
  'dist/client/blog/ai-brains-scalable-ecosystem-award',
  'dist/client/blog/growth-starts-with-strategic-questions-en',
  'dist/client/blog/customer-signal-hidden-in-plain-sight-en',
  'dist/client/blog/leadership-through-change-en',
  'dist/client/blog/opportunity-to-business-development-system-en',
  'dist/client/blog/positioning-before-promotion-en',
  'dist/client/blog/strategy-meets-the-market-en',
];

for (const route of staleRoutes) {
  rmSync(route, { recursive: true, force: true });
}

for (const file of staleFiles) {
  rmSync(file, { force: true });
}