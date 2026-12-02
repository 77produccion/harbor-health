import { expect, test } from '@playwright/test';
import cookies from '../../content/legal/cookies.json' with { type: 'json' };

test('preferencias compartidas entre Living y Health sin proveedor externo', async ({ page, context }) => {
  const external: string[] = [];
  page.on('request', request => { if (/googletagmanager|google-analytics/.test(request.url())) external.push(request.url()); });
  await page.goto('/es/');
  const banner = page.locator('[data-consent-request]');
  await expect(banner).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('harbor:measurement-consent:v1'))).toBeNull();
  await banner.getByRole('button', { name: cookies.es.bannerAccept }).click();
  await expect(banner).toBeHidden();

  await page.goto('/es/harbor-living/');
  await expect(page.locator('[data-consent-request]')).toBeHidden();
  await page.getByRole('button', { name: cookies.es.settings }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Aceptar medición' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('dialog').getByRole('button', { name: 'Solo necesarias' }).click();

  await page.goto('/es/');
  await page.getByRole('button', { name: 'Ajustes de cookies' }).click();
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Solo necesarias' })).toHaveAttribute('aria-pressed', 'true');
  expect(external).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test('en la primera visita a Living el banner animado deja configurar o rechazar sin salir', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/harbor-living/');
  const url = page.url();
  const banner = page.locator('[data-consent-request]');
  await expect(banner.getByRole('heading', { name: cookies.es.bannerTitle })).toBeVisible();
  const ring = banner.locator('[data-consent-orbit]').first();
  await expect.poll(() => ring.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none');
  expect(await page.evaluate(() => localStorage.getItem('harbor:measurement-consent:v1'))).toBeNull();
  expect(await banner.evaluate((element) => element.getBoundingClientRect().height)).toBeLessThan(210);

  await banner.getByRole('button', { name: cookies.es.bannerSettings }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await expect(page).toHaveURL(url);
  await page.getByRole('dialog').getByRole('button', { name: 'Solo necesarias' }).click();
  await expect(banner).toBeHidden();
  await page.reload();
  await expect(banner).toBeHidden();
});

test('el aviso no impide llegar al pie de Health sin responderlo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/');
  await expect(page.locator('[data-consent-request]')).toBeVisible();
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await page.getByRole('contentinfo').getByRole('button', { name: 'Ajustes de cookies' }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('harbor:measurement-consent:v1'))).toBeNull();
});

for (const [width, height] of [[320, 720], [390, 844], [768, 1024]]) {
  test(`Health: aviso, vídeo y bandera separados a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/es/');
    const request = page.locator('[data-cover-consent-slot] [data-consent-request]');
    await expect(request).toBeInViewport();
    await expect(request).toHaveCSS('position', 'relative');
    await expect(page.locator('[data-cover-media]')).toHaveCSS('transform', 'none');
    const banner = (await request.boundingBox())!;
    const film = (await page.locator('.health-cover-film').boundingBox())!;
    expect(banner.y + banner.height).toBeLessThan(film.y);
    const flag = page.locator('.harbor-header .language-trigger');
    await expect(flag).toHaveCSS('position', 'static');
    await request.getByRole('button', { name: 'Configurar' }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('dialog').getByRole('button', { name: 'Solo necesarias' }).click();
    await expect(page.locator('[data-consent-request]')).toBeHidden();
    await expect(page.locator('#hero [data-editorial-video] button')).toHaveCount(0);
  });
}

test('el aviso de cookies y caché existe en cada idioma y sigue disponible sin JS', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    for (const locale of ['es', 'en', 'nl', 'fr', 'pt', 'de', 'pap'] as const) {
      const copy = cookies[locale];
      await page.goto(`/${locale}/harbor-living/`);
      await page.getByRole('contentinfo').getByRole('link', { name: copy.title }).click();
      await expect(page).toHaveURL(new RegExp(`/${locale}/legal/cookies/$`));
      await expect(page.getByRole('heading', { name: copy.cacheTitle })).toBeVisible();
      await expect(page.getByRole('heading', { name: copy.storageTitle })).toBeVisible();
    }
  } finally {
    await context.close();
  }
});
