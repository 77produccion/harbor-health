import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

for (const route of ['como-funciona', 'conocimiento-y-limites', 'profesionales', 'ejemplo', 'acceso']) {
  test(`${route}: escenas fotográficas, enlaces reales y lectura sin desborde`, async ({ page }) => {
    await page.route('**/videos/**', route => route.abort());
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/es/${route}/`);
    await expect(page.locator('[data-editorial-page]')).toBeVisible();
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('.sc-hero img')).toBeVisible();
    expect(await page.locator('[data-visual-scene]').count()).toBeGreaterThan(2);
    await expect(page.locator('.editorial-page')).toHaveCount(0);
    for (const link of await page.locator('header a[href]').all()) expect(await link.getAttribute('href')).not.toContain('#');
    await page.locator('[data-visual-scene]').first().scrollIntoViewIfNeeded();
    await expect(page.locator('[data-visual-scene] :is(img, [data-product-illustration])').first()).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/es/${route}/`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.locator('.mobile-navigation summary').click();
    await expect(page.getByRole('navigation', { name: 'Navegación móvil' })).toBeVisible();
    await page.keyboard.press('Escape');
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
  });
}

test('el ejemplo anterior conserva solo el contenido editorial, sin simulador', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/ejemplo/');
  await expect(page.locator('[data-product-illustration="questions"] blockquote')).toBeVisible();
  const report = page.locator('[data-product-illustration="review"]');
  await expect(report.getByRole('row')).toHaveCount(5);
  await expect(report).toContainText('Datos de prueba');
  await expect(report.getByRole('row', { name: /HGB/ })).toContainText('13,8 g/dL');
  await expect(page.locator('[data-product-illustration="questions"] li')).toHaveCount(8);
  await expect(page.locator('[data-product-illustration]').filter({ hasText: 'Vista ilustrativa' })).toHaveCount(0);
  await expect(page.locator('[data-product-window], [data-download-pdf]')).toHaveCount(0);
});

test('las vistas interiores no comparten fotografías ni descargan capturas del producto', async ({ page }) => {
  const images = new Map<string, string>();
  for (const route of ['como-funciona', 'conocimiento-y-limites', 'profesionales', 'ejemplo', 'acceso']) {
    await page.goto(`/es/${route}/`);
    for (const path of await page.locator('[data-editorial-page] img').evaluateAll((nodes) =>
      nodes.map((node) => (node as HTMLImageElement).getAttribute('src')!),
    )) {
      expect(path).not.toContain('/images/product/');
      expect(images.get(path), `${path} se repite en ${route}`).toBeUndefined();
      images.set(path, route);
    }
  }
});

for (const [route, motifs] of [
  ['como-funciona', ['paper', 'closing-process']],
  ['conocimiento-y-limites', ['tide']],
  ['profesionales', ['reference', 'closing-clinical']],
  ['ejemplo', ['closing-example']],
  ['acceso', ['access', 'closing-access']],
] as const) {
  test(`${route}: fondos selectivos, adaptativos y sin bloquear enlaces`, async ({ page }) => {
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/es/${route}/`);
      const layers = page.locator('[data-health-atmosphere]');
      const closing = page.locator('.sc-closing-final');
      await expect(closing.locator('[data-health-atmosphere]')).toHaveCount(1);
      await expect(closing).toHaveCSS('background-color', 'rgb(6, 26, 51)');
      expect(await layers.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('data-health-atmosphere')))).toEqual(motifs);
      for (const layer of await layers.all()) {
        const img = layer.locator('img');
        await expect(layer).toHaveAttribute('aria-hidden', 'true');
        await expect(layer).toHaveCSS('pointer-events', 'none');
        await expect(img).toHaveAttribute('alt', '');
        await expect(img).toHaveAttribute('loading', 'lazy');
        await expect(img).toHaveAttribute('fetchpriority', 'low');
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
        expect(await layer.evaluate((el) => Number(getComputedStyle(el).opacity))).toBeLessThanOrEqual(.34);
        const motif = await layer.getAttribute('data-health-atmosphere');
        const currentSrc = await img.evaluate((image: HTMLImageElement) => image.currentSrc);
        expect(currentSrc).toContain(`health-atmosphere-${motif}-`);
        expect(currentSrc).toMatch(width === 390 ? /-(480|720)\.webp$/ : /-(800|1280)\.webp$/);
        const response = await page.request.get(currentSrc);
        expect(response.ok()).toBe(true);
        expect((await response.body()).byteLength).toBeLessThan(width === 390 ? 65_000 : 110_000);
        await expect(layer.locator('source[type="image/jpeg"]')).toHaveAttribute('srcset', /-480\.jpg$/);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}
