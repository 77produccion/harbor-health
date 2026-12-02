import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import living from '../../content/living.json' with { type: 'json' };

for (const width of [320, 390, 768, 1024, 1440]) {
  test(`Living: tres escenas localizadas sin desborde a ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    for (const locale of ['es', 'de'] as const) {
      await page.goto(living[locale].route);
      await expect(page.locator('h1')).toHaveText(living[locale].heading);
      await expect(page.locator('[data-living-scene]')).toHaveCount(3);
      const photo = page.locator('[data-living-photo="exterior"]');
      await expect(photo).toBeVisible();
      await expect.poll(() => photo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
      await expect(page.locator('img[data-living-photo]')).toHaveCount(4);
      await expect(page.locator('#harbor-family h2')).toHaveText(living[locale].familyTitle);
      await expect(page.locator('#organizations h2')).toHaveText(living[locale].organizationTitle);
      await expect(page.locator('.living-family-copy [data-living-figure]')).toHaveCount(3);
      const boxes = await Promise.all((await page.locator('[data-living-step]').all()).map((step) => step.boundingBox()));
      if (width > 832) {
        expect(boxes.map((box) => box?.y)).toEqual(Array(3).fill(boxes[0]?.y));
        expect(boxes[2]!.x).toBeGreaterThan(boxes[0]!.x);
      } else {
        expect(boxes.map((box) => box?.x)).toEqual(Array(3).fill(boxes[0]?.x));
        expect(boxes[2]!.y).toBeGreaterThan(boxes[0]!.y);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test('GSAP cambia el encuadre de la portada y recorre el aviso en ambos sentidos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/harbor-living/');
  await expect(page.locator('main')).toHaveAttribute('data-living-motion', 'ready');
  const layer = page.locator('[data-living-photo="exterior"]');
  const signal = page.locator('[data-living-flow-path]').first();
  const progress = () => signal.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).a);
  const figures = page.locator('[data-living-figure]');
  await expect(figures.first()).toHaveCSS('opacity', '0.16');
  const before = await layer.evaluate((el) => getComputedStyle(el).transform);
  await page.evaluate(() => window.scrollTo({ top: 410, behavior: 'instant' }));
  await expect.poll(() => layer.evaluate((el) => getComputedStyle(el).transform)).not.toBe(before);

  await page.locator('.living-flow').evaluate((el) => window.scrollBy({
    top: el.getBoundingClientRect().bottom - innerHeight * 0.43, behavior: 'instant',
  }));
  await expect.poll(progress).toBeGreaterThan(0.05);
  await expect(figures.last()).toHaveCSS('opacity', '1');
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect.poll(progress).toBeLessThan(0.05);
});

test('el header permanece arriba y el pie enlaza contacto, privacidad y términos', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/harbor-living/');
  const header = page.getByRole('banner');
  await header.getByRole('link', { name: 'Harbor Family', exact: true }).click();
  await expect(page).toHaveURL(/#harbor-family$/);
  await expect.poll(async () => (await header.boundingBox())?.y).toBe(0);
  expect((await page.locator('#harbor-family').boundingBox())!.y).toBeGreaterThan((await header.boundingBox())!.height);
  const footer = page.getByRole('contentinfo');
  await expect(footer.getByRole('link', { name: 'info@myharborliving.com' })).toHaveAttribute('href', 'mailto:info@myharborliving.com');
  await expect(footer.getByRole('link', { name: 'Términos y condiciones · Harbor Health' }))
    .toHaveAttribute('href', '/es/legal/harbor-health/');
  await footer.getByRole('link', { name: 'Privacidad', exact: true }).click();
  await expect(page).toHaveURL(/\/es\/legal\/privacy\/$/);
  await expect(page.getByRole('heading', { name: 'Privacidad', level: 1 })).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Privacidad · Harbor Living' }).click();
  await expect(page).toHaveURL(/\/es\/legal\/harbor-living\/#article-13$/);
});

test('el menú móvil sticky abre los accesos y se cierra al elegir un capítulo', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/es/harbor-living/');
  const menu = page.locator('[data-living-menu]');
  await menu.locator('summary').click();
  await expect(menu).toHaveAttribute('open', '');
  await menu.getByRole('link', { name: living.es.organizationHeading }).click();
  await expect(page).toHaveURL(/#organizations$/);
  await expect(menu).not.toHaveAttribute('open');
  await expect.poll(async () => (await page.getByRole('banner').boundingBox())?.y).toBe(0);
});

test('Living conserva capítulos, enlaces y selector sin JavaScript', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    const page = await context.newPage();
    await page.goto('/es/harbor-living/');
    await page.getByRole('link', { name: living.es.explore }).click();
    await expect(page).toHaveURL(/#harbor-family$/);
    await expect(page.getByText(living.es.people)).toBeVisible();
    await expect(page.getByRole('link', { name: 'Términos y condiciones · Harbor Living' }))
      .toHaveAttribute('href', '/es/legal/harbor-living/');
    await page.locator('.language-trigger').click();
    await page.locator('#language-options a[hreflang="pap"]').click();
    await expect(page.locator('h1')).toHaveText(living.pap.heading);
  } finally {
    await context.close();
  }
});

test('Living: revisión automatizada de accesibilidad', async ({ page }) => {
  await page.goto('/es/harbor-living/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  expect(results.violations).toEqual([]);
});
