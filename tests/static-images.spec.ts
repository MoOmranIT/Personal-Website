import { expect, test } from '@playwright/test';

test('serve static images without exposing the unused Astro image processor', async ({ request }) => {
  const image = '/images/scalable-business-model-480.webp';
  const response = await request.get(image);
  expect(response.status()).toBe(200);
  expect(response.headers()['content-type']).toContain('image/webp');
  for (const path of ['/_image', '/_image/']) {
    const result = await request.get(path, {
      params: { href: image, w: 240, f: 'webp' },
      maxRedirects: 0,
    });
    expect(result.status()).toBe(404);
  }
});
