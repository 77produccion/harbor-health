import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('harbor:measurement-consent:v1', JSON.stringify({
    version: 1, choice: 'rejected', at: Date.now(),
  })));
});

test('portada: vídeo 16:9 en bucle y pausa persistente desde el pie', async ({ page }) => {
  await page.goto('/es/');
  const hero = page.locator('[data-editorial-video="hero-workspace"]');
  const box = (await hero.boundingBox())!;
  expect(box.width / box.height).toBeCloseTo(16 / 9, 2);
  const video = hero.locator('video');
  await expect(video).toHaveCSS('object-fit', 'contain');
  await expect(video).toHaveAttribute('data-video-src', '/videos/health-workspace-720.mp4');
  await expect(hero.locator('button')).toHaveCount(0);
  expect(await video.evaluate((v: HTMLVideoElement) => v.muted && v.loop && !v.controls)).toBe(true);
  await expect(hero).toHaveAttribute('data-playing', 'true');
  await video.evaluate((v: HTMLVideoElement) => new Promise<void>((resolve) => {
    v.addEventListener('seeked', () => resolve(), { once: true });
    v.currentTime = v.duration - 0.4;
  }));
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeLessThan(2);
  await page.locator('#professionals').scrollIntoViewIfNeeded();
  await expect(hero).toHaveAttribute('data-playing', 'false');
  const control = page.locator('footer [data-editorial-video-toggle]');
  await control.click();
  await expect(control).toHaveText('Reproducir vídeo');
  await page.evaluate(() => scrollTo(0, 0));
  await expect(hero).toHaveAttribute('data-playing', 'false');
  await page.reload();
  await expect(video).not.toHaveAttribute('src', /.+/);
  await expect(control).toHaveText('Reproducir vídeo');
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

for (const [path, clip] of [
  ['/es/', 'notebook'],
  ['/es/conocimiento-y-limites/', 'water'],
  ['/es/profesionales/', 'pages'],
]) {
  test(`el cierre ${clip} carga el clip solo al entrar en pantalla`, async ({ page }) => {
    await page.setViewportSize({ width: clip === 'notebook' ? 390 : 1440, height: 900 });
    await page.goto(path);
    const background = page.locator(`[data-editorial-video="${clip}"]`);
    const video = background.locator('video');
    await expect(background.locator('video[src]')).toHaveCount(0);
    await background.scrollIntoViewIfNeeded();
    await expect(video).toHaveAttribute('src', `/videos/health-closing-${clip}.mp4`);
    await expect(background).toHaveClass(/has-video-frame/);
    await expect(background).toHaveAttribute('data-video-finished', '', { timeout: 9000 });
    await expect(background).toHaveAttribute('data-playing', 'false');
    expect(await video.evaluate((el: HTMLVideoElement) =>
      el.duration <= 4.4 && !el.loop && el.muted && !el.controls,
    )).toBe(true);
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
  const closing = page.locator('[data-editorial-video="notebook"]');
  await closing.scrollIntoViewIfNeeded();
  await expect.poll(() => closing.locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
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
