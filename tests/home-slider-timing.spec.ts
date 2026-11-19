import { expect, test } from '@playwright/test';

async function activeSlideTitle(slider: ReturnType<import('@playwright/test').Page['locator']>) {
  const active = slider.locator('[data-featured-slide].is-active');
  return active.locator('h2').innerText();
}

test.describe('Homepage featured slider timing', () => {
  test('English advances at ~5s with pointer over carousel (no hover pause)', async ({ page }) => {
    await page.goto('/');
    const slider = page.locator('#latest-articles [data-featured-slider]');
    await expect(slider).toHaveAttribute('data-autoplay-interval', '5000');
    await expect(slider).toHaveAttribute('data-pause-on-hover', 'false');
    await expect(slider).toHaveAttribute('data-featured-slider-ready', 'true');
    await expect(slider.locator('[data-featured-slide="0"]')).toHaveClass(/is-active/);

    const box = await slider.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);

    const firstTitle = await activeSlideTitle(slider);
    const t0 = Date.now();
    await page.waitForTimeout(5200);
    await expect(slider.locator('[data-featured-slide="1"]')).toHaveClass(/is-active/);
    const secondTitle = await activeSlideTitle(slider);
    expect(secondTitle).not.toEqual(firstTitle);
    const elapsed = Date.now() - t0;
    expect(elapsed).toBeGreaterThanOrEqual(4800);
    expect(elapsed).toBeLessThanOrEqual(6200);

    const t1 = Date.now();
    await page.waitForTimeout(5200);
    await expect(slider.locator('[data-featured-slide="2"]')).toHaveClass(/is-active/);
    const thirdTitle = await activeSlideTitle(slider);
    expect(thirdTitle).not.toEqual(secondTitle);
    const elapsed2 = Date.now() - t1;
    expect(elapsed2).toBeGreaterThanOrEqual(4800);
    expect(elapsed2).toBeLessThanOrEqual(6200);
  });

  test('manual next resets 5s countdown', async ({ page }) => {
    await page.goto('/');
    const slider = page.locator('#latest-articles [data-featured-slider]');
    await expect(slider).toHaveAttribute('data-featured-slider-ready', 'true');
    await slider.locator('[data-featured-next]').click();
    await page.waitForTimeout(3200);
    const afterEarly = await activeSlideTitle(slider);
    await page.waitForTimeout(2200);
    const afterFull = await activeSlideTitle(slider);
    expect(afterEarly).toEqual(afterFull);
  });

  test('Pause holds slide until Play', async ({ page }) => {
    await page.goto('/');
    const slider = page.locator('#latest-articles [data-featured-slider]');
    const title = await activeSlideTitle(slider);
    await slider.locator('[data-featured-autoplay-toggle]').click();
    await expect(slider).toHaveClass(/blog-featured--autoplay-paused/);
    await page.waitForTimeout(5600);
    await expect(slider.locator('[data-featured-slide].is-active h2')).toHaveText(title);
    await slider.locator('[data-featured-autoplay-toggle]').click();
    await expect(slider).not.toHaveClass(/blog-featured--autoplay-paused/);
    await expect
      .poll(async () => activeSlideTitle(slider), { timeout: 7000 })
      .not.toEqual(title);
  });

  test('Arabic homepage slider uses 5s interval', async ({ page }) => {
    await page.goto('/ar/');
    const slider = page.locator('#latest-articles [data-featured-slider]');
    await expect(slider).toHaveAttribute('data-autoplay-interval', '5000');
    await expect(slider.locator('[data-featured-autoplay-toggle]')).toBeVisible();
  });

  test('focus inside slider pauses autoplay', async ({ page }) => {
    await page.goto('/blog/');
    const slider = page.locator('.blog-page [data-featured-slider]');
    await expect(slider).toHaveAttribute('data-featured-slider-ready', 'true');
    const title = await activeSlideTitle(slider);
    await slider.locator('[data-featured-indicator="0"]').focus();
    await page.waitForTimeout(3600);
    await expect(slider.locator('[data-featured-slide].is-active h2')).toHaveText(title);
  });
});