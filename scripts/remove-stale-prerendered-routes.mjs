import { rmSync } from 'node:fs';

const staleRoutes = [
  'dist/client/blog/business-growth-strategy-practical-guide',
  'dist/client/blog/how-to-build-business-growth-strategy-step-by-step'
];

for (const route of staleRoutes) {
  rmSync(route, { recursive: true, force: true });
}
