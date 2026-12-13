import { expect, test } from '@playwright/test';

for (const path of ['/', '/ar/']) {
  test(`homepage slider controls stay clear of article text and links on ${path}`, async ({ page }) => {
    await page.goto(path);
    const slider = page.locator('#latest-articles [data-featured-slider]');
    await expect(slider).toHaveAttribute('data-featured-slider-ready', 'true');
    await page.evaluate(() => document.fonts.ready);
    for (const width of [320, 390, 767, 768, 1023, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      const overlaps = await slider.evaluate((root) => {
        const controls = root.querySelectorAll('.blog-featured-control, .blog-featured-autoplay-bar');
        const content = root.querySelectorAll('.blog-featured-copy > *');
        const collisions: string[] = [];
        for (const control of controls) {
          const a = control.getBoundingClientRect();
          for (const element of content) {
            const b = element.getBoundingClientRect();
            // Measure every slide at its resting position, including translated inactive slides.
            const slide = element.closest('[data-featured-slide]')!;
            const offset = slide.getBoundingClientRect().left - root.getBoundingClientRect().left;
            if (a.left < b.right - offset && a.right > b.left - offset && a.top < b.bottom && a.bottom > b.top) {
              collisions.push(`${control.className} overlaps ${element.tagName}`);
            }
          }
        }
        return collisions;
      });
      expect(overlaps, `${path} at ${width}px`).toEqual([]);
    }
  });
}
