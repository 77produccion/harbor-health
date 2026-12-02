import { test, expect } from '@playwright/test';

test('los capítulos presentan contenido editorial y las capturas solo se cargan al verlas', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const loaded: string[] = [];
  page.on('request', (request) => { loaded.push(request.url()); });
  await page.goto('/es/');
  await expect(page.locator('[data-health-explainer]')).toContainText('la hemoglobina es una proteína');
  await expect(page.locator('#consultation blockquote')).toBeVisible();
  for (const [mode, capture] of [
    ['documents', 'results'],
    ['levels', 'laboratory'],
    ['consultation', 'questions'],
  ]) {
    const figure = page.locator(`[data-health-chapter="${mode}"] [data-product-capture="${capture}"]`);
    await figure.scrollIntoViewIfNeeded();
    await expect(figure).toBeVisible();
    await expect(figure.locator('img')).toHaveCount(0);
    const opener = figure.locator('a').first();
    const href = await opener.getAttribute('href');
    expect(href).toMatch(/^\/images\/product\/[^/]+\.webp$/);
    expect(loaded.some((url) => url.endsWith(href!))).toBe(false);
    expect((await page.request.get(href!)).ok()).toBe(true);
    const dialog = page.locator('[data-capture-viewer][open]');
    await opener.click();
    const image = dialog.locator('[data-capture-full]');
    await expect(image).toHaveAttribute('alt', /.+/);
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  }
});

test('las capturas no desbordan en móvil y no se muestran avisos de prototipo', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    '',
    'como-funciona/',
    'conocimiento-y-limites/',
    'profesionales/',
    'ejemplo/',
  ]) {
    await page.goto(`/es/${route}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    expect(await page.locator('body').innerText()).not.toMatch(
      /prototipo|versión 1|contenido comercial en revisión/i,
    );
    if (route) {
      expect(await page.locator('[data-product-illustration]').count()).toBeGreaterThan(0);
      await expect(page.locator('img[src*="/images/product/"]')).toHaveCount(0);
    }
  }
});

test('las capturas y sus enlaces siguen disponibles sin JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/es/');
  for (const id of ['results', 'laboratory', 'questions']) {
    const figure = page.locator(`[data-product-capture="${id}"]`);
    await expect(figure).toBeVisible();
    await expect(figure.locator('a').first()).toHaveAttribute('href', /\.webp$/);
  }
  await context.close();
});

test('las capturas editoriales se pueden recorrer en ventanas de distinta altura', async ({
  page,
}) => {
  for (const height of [760, 900]) {
    await page.setViewportSize({ width: 1440, height });
    await page.goto('/es/');
    await page.evaluate(() => document.fonts.ready);
    for (const mode of ['documents', 'levels', 'consultation']) {
      const frame = page.locator(`[data-health-chapter="${mode}"] [data-capture-open]`).first();
      await frame.scrollIntoViewIfNeeded();
      await expect(frame).toBeInViewport({ ratio: 0.9 });
    }
  }
});
