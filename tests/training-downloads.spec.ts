import { expect, test } from '@playwright/test';

const LEGACY_PDF = '/downloads/dr-khaled-al-mohammad-executive-training-profile.pdf';
const EN_PDF = '/downloads/dr-khaled-al-mohammad-training-profile-en.pdf';
const AR_PDF = '/downloads/dr-khaled-al-mohammad-training-profile-ar.pdf';

test.describe('Bilingual training profile downloads', () => {
  test('English expertise training CTA serves English PDF', async ({ page, request }) => {
    await page.goto('/expertise/#training');
    const cta = page.locator('#training a[download="dr-khaled-al-mohammad-training-profile-en.pdf"]');
    await expect(cta).toHaveAttribute('href', EN_PDF);

    const head = await request.get(EN_PDF);
    expect(head.status()).toBe(200);
    expect(head.headers()['content-type']).toMatch(/application\/pdf/);
    const body = await request.get(EN_PDF);
    const buffer = Buffer.from(await body.body());
    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    expect(buffer.length).toBeGreaterThan(1_000_000);
  });

  test('Arabic expertise training CTA serves Arabic PDF', async ({ page, request }) => {
    await page.goto('/ar/expertise/#training');
    const cta = page.locator('#training a[download="dr-khaled-al-mohammad-training-profile-ar.pdf"]');
    await expect(cta).toHaveAttribute('href', AR_PDF);

    const head = await request.get(AR_PDF);
    expect(head.status()).toBe(200);
    expect(head.headers()['content-type']).toMatch(/application\/pdf/);
    const buffer = Buffer.from(await head.body());
    expect(buffer.subarray(0, 5).toString('utf8')).toBe('%PDF-');
    expect(buffer.length).toBeGreaterThan(1_000_000);
  });

  test('legacy executive training PDF URL redirects to English replacement', async ({ request }) => {
    const response = await request.get(LEGACY_PDF, { maxRedirects: 0 });
    expect(response.status()).toBe(301);
    expect(response.headers().location).toMatch(/training-profile-en\.pdf$/);

    const followed = await request.get(LEGACY_PDF);
    expect(followed.status()).toBe(200);
    expect(followed.url()).toContain('training-profile-en.pdf');
  });

  test('obsolete executive training asset file is not served directly', async ({ request }) => {
    const response = await request.get(LEGACY_PDF, { maxRedirects: 0 });
    expect(response.status()).not.toBe(200);
  });

  test('business profile PDF remains available', async ({ request }) => {
    const response = await request.get('/downloads/dr-khaled-al-mohammad-business-profile.pdf');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/application\/pdf/);
  });
});