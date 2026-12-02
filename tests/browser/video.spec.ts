import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('harbor:measurement-consent:v1', JSON.stringify({
    version: 1, choice: 'rejected', at: Date.now(),
  })));
});

test('portada: imagen 16:9, clip ligero sin controles que no se repite al volver', async ({ page }) => {
  await page.goto('/es/');
  const hero = page.locator('[data-editorial-video="hero-workspace"]');
  const box = (await hero.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
  const video = hero.locator('video');
  await expect(video).toHaveCSS('object-fit', 'contain');
  await expect(video).toHaveAttribute('data-video-src', '/videos/health-workspace-720.mp4');
  await expect(hero.locator('button')).toHaveCount(0);
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted && !v.loop && !v.controls)).toBe(true);
  await expect(hero).toHaveAttribute('data-playing', 'true');
  await expect(hero).toHaveAttribute('data-video-finished', '', { timeout: 9000 });
  await expect(hero).toHaveAttribute('data-playing', 'false');
  expect(await video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(5);
  await page.locator('#professionals').scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(hero).toHaveAttribute('data-video-finished', '');
  await expect(hero).toHaveAttribute('data-playing', 'false');
});

for (const width of [390, 1440, 1900]) {
  test(`profesionales: vídeo y poster cubren toda la portada a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/es/profesionales/');
    const hero = page.locator('.sc-hero');
    const media = hero.locator('[data-editorial-video]');
    for (const asset of ['img', 'video']) await expect(media.locator(asset)).toHaveCSS('object-fit', 'cover');
    await expect(media.locator('button')).toHaveCount(0);
    const host = (await hero.boundingBox())!;
    const frame = (await media.boundingBox())!;
    expect(frame.x).toBeCloseTo(host.x);
    expect(frame.y).toBeCloseTo(host.y);
    expect(frame.width).toBeCloseTo(host.width);
    expect(frame.height).toBeCloseTo(host.height);
    await expect(hero.getByRole('heading', {level:1})).toBeVisible();
  });
}

test('ahorro de datos conserva el poster sin solicitar el vídeo', async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'connection', {
      value: new (class extends EventTarget {
        saveData = true;
        effectiveType = '4g';
      })(),
    }),
  );
  await page.goto('/es/');
  await expect(page.locator('[data-hero-image]')).toBeVisible();
  await expect(page.locator('video[src]')).toHaveCount(0);
});

test('si el vídeo falla, la foto y el CTA permanecen visibles', async ({ page }) => {
  await page.route('**/videos/**', (route) => route.abort());
  await page.goto('/es/');
  const hero = page.locator('[data-editorial-video="hero-workspace"]');
  await expect(hero).not.toHaveClass(/has-video-frame/);
  await expect(hero.locator('img')).toBeVisible();
  await expect(page.locator('#hero a[data-marketing-action="how-it-works"]')).toBeVisible();
});
