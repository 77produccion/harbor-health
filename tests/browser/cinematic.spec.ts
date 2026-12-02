import { test, expect } from '@playwright/test';

for (const width of [390, 768, 1024, 1440]) {
  test(`portada editorial con vídeo 16:9 y encuadres sin desborde a ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/es/');
    const hero = page.locator('#hero');
    const film = hero.locator('[data-editorial-video]');
    const box = await film.boundingBox();
    expect(box!.width / box!.height).toBeCloseTo(16 / 9, 2);
    await expect(film.locator('video')).toHaveCSS('object-fit', 'contain');
    await expect(film).toHaveClass(/health-cover-video/);
    await expect(film.locator('video')).toHaveAttribute('data-video-src', '/videos/health-workspace-720.mp4');
    await expect(hero.locator('[data-cover-sheet] [data-product-illustration="report"]')).toBeVisible();
    await expect(hero.locator('[data-cover-sheet] img')).toHaveCount(0);
    const copyBox = await hero.locator('[data-hero-copy]').boundingBox();
    if (width < 980) {
      expect(box!.y).toBeGreaterThanOrEqual(copyBox!.y + copyBox!.height);
    } else {
      expect(box!.x).toBeGreaterThanOrEqual(copyBox!.x + copyBox!.width);
    }
    await expect(page.locator('[data-product-window]')).toHaveCount(0);
    await expect(page.locator('.health-trust [data-knowledge-backdrop]')).toBeVisible();
    await expect(page.locator('.health-trust [data-knowledge-node]')).toHaveCount(3);
    await expect(page.locator('.health-trust [data-product-capture]')).toHaveCount(0);
    const ending = page.locator('#closing [data-health-atmosphere="closing-home"]');
    await expect(ending.locator('source[media][type="image/webp"]')).toHaveAttribute('srcset', /480w/);
    await expect(ending).toHaveCSS('pointer-events', 'none');
    const firstAnswer = page.locator('.hw-faq-answers details').first();
    await expect(firstAnswer).toHaveAttribute('open', '');
    await expect(firstAnswer.locator('p')).toBeVisible();
    const nextAnswer = page.locator('.hw-faq-answers details').nth(1);
    await nextAnswer.locator('summary').focus();
    await page.keyboard.press('Enter');
    await expect(nextAnswer.locator('p')).toBeVisible();
    const directory = page.locator('[data-explore-rail]');
    await expect(directory.getByRole('link')).toHaveCount(3);
    await expect(directory.locator('img')).toHaveCount(0);
    expect((await directory.boundingBox())!.height).toBeLessThan(180);
    await expect(page.locator('#professionals [data-professional-path]')).toHaveCount(2);
    await expect(page.locator('#professionals video, #professionals [data-product-capture]')).toHaveCount(0);
    for (const link of await directory.getByRole('link').all()) {
      const bounds = await link.boundingBox();
      expect(bounds!.x).toBeGreaterThanOrEqual(0);
      expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(width);
    }
  });
}
