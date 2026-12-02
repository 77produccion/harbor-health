import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
const copy = {
  es: ['Comprende tus resultados de laboratorio.', 'como-funciona', 'conocimiento-y-limites'],
  en: ['Understand your laboratory results.', 'how-it-works', 'knowledge-and-limits'],
  nl: ['Begrijp je laboratoriumuitslagen.', 'hoe-het-werkt', 'kennis-en-grenzen'],
  fr: ['Comprenez vos résultats de laboratoire.', 'fonctionnement', 'connaissances-et-limites'],
  pt: ['Entenda seus resultados laboratoriais.', 'como-funciona', 'conhecimento-e-limites'],
  de: ['Verstehe deine Laborergebnisse.', 'so-funktioniert-es', 'wissen-und-grenzen'],
  pap: ['Komprondé bo resultadonan di laboratorio.', 'kon-e-ta-funshona', 'konosementu-i-limitashonnan'],
};
for (const [browserLocale, selectedLocale] of [['es-CO', 'es'], ['nl-NL', 'nl']]) {
  test.describe(`Navegador en ${browserLocale}`, () => {
    test.use({ locale: browserLocale });

    test('la entrada inicial está en inglés y respeta el idioma elegido', async ({ page }) => {
      await page.goto('/');
      await expect(page).toHaveURL('/en/harbor-living/');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');

      await page.locator('.language-trigger').click();
      await page.locator(`#language-options a[hreflang="${selectedLocale}"]`).click();
      await expect(page).toHaveURL(`/${selectedLocale}/harbor-living/`);
      await expect(page.locator('html')).toHaveAttribute('lang', selectedLocale);

      await page.getByRole('banner').getByRole('link', { name: 'Harbor Health' }).click();
      await expect(page).toHaveURL(`/${selectedLocale}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', selectedLocale);
    });
  });
}

for (const [locale, [title, how, trust]] of Object.entries(copy)) {
  test(`${locale}: Living tiene ruta y selector propios`, async ({ page }) => {
    await page.goto(`/${locale}/`);
    await expect(page.locator('.hw-desktop-nav a').getByText('Harbor Living', { exact: true }))
      .toHaveAttribute('href', `/${locale}/harbor-living/`);
    await page.goto(`/${locale}/harbor-living/`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.getByRole('banner').getByRole('link', { name: 'Harbor Health' }))
      .toHaveAttribute('href', `/${locale}/`);
    await page.locator('.language-trigger').click();
    await expect(page.locator('#language-options a')).toHaveCount(7);
    await expect(page.locator(`#language-options a[hreflang="${locale}"]`))
      .toHaveAttribute('href', `/${locale}/harbor-living/`);
  });
  test(`${locale}: home, contenido, selector y enlaces localizados`, async ({ page, request }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(`/${locale}/`);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.locator('h1')).toHaveText(title);
    await expect(page.locator('[data-home-scene]')).toHaveCount(8);
    const flag = page.locator('.language-trigger img');
    await expect(flag).toBeVisible();
    await expect.poll(() => flag.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(96);
    await expect(page.locator('.language-trigger')).toHaveText('');
    await page.locator('.language-trigger').click();
    await expect(page.locator('#language-options a')).toHaveCount(7);
    await expect(page.locator('#language-options a img')).toHaveCount(7);
    await expect(page.locator(`#language-options a[hreflang="${locale}"] img`))
      .toHaveAttribute('src', (await flag.getAttribute('src'))!);
    await expect(page.locator(`#language-options a[hreflang="${locale}"]`)).toHaveAttribute('aria-current', 'true');
    await page.keyboard.press('Escape');
    await expect(page.locator('.hw-desktop-nav a').nth(0)).toHaveAttribute('href', `/${locale}/${how}/`);
    await expect(page.locator('.hw-desktop-nav a').nth(1)).toHaveAttribute('href', `/${locale}/${trust}/`);
    for (const link of await page.locator('.hw-desktop-nav a').all()) {
      expect(await link.getAttribute('href')).not.toContain('#');
    }
    await expect(page.locator('#knowledge [data-marketing-action="trust"]')).toHaveAttribute('href', `/${locale}/${trust}/`);
    const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent() ?? '{}');
    expect(graph['@graph'].find((item: Record<string, unknown>) => item['@type'] === 'WebPage').inLanguage).toBe(locale);
    expect((await request.get(`/${locale}/${how}/`)).status()).toBe(200);
    await page.goto(`/${locale}/${how}/`);
    for (const link of await page.locator('header a[href]').all()) {
      expect(await link.getAttribute('href')).not.toContain('#');
    }
    await page.locator('.language-trigger').click();
    await expect(page.locator('#language-options a[hreflang="en"]')).toHaveAttribute('href', '/en/how-it-works/');
    await page.locator('#language-options a[hreflang="en"]').click();
    await expect(page).toHaveURL(/\/en\/how-it-works\/$/);
    expect(errors).toEqual([]);
  });
  test(`${locale}: recorrido móvil sin simulador y revisión automatizada de accesibilidad`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}/`);
    await expect(page.locator('h1')).toHaveText(title);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await expect(page.locator('[data-health-chapter]')).toHaveCount(3);
    await expect(page.locator('#knowledge [data-knowledge-node]')).toHaveCount(3);
    await expect(page.locator('#knowledge a[data-marketing-action="trust"]')).toBeVisible();
    const ending = page.locator('#closing .health-ending-actions');
    await expect(ending.locator('.hw-button')).toHaveCount(1);
    await expect(ending.locator('.hw-button')).toHaveAttribute('data-marketing-action', 'app');
    await expect(ending.locator('.hw-link')).toHaveAttribute('data-marketing-action', 'professional-access');
    await expect(page.locator('[data-marketing-action="demo"], [data-product-window]')).toHaveCount(0);
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(result.violations).toEqual([]);
    await page.setViewportSize({ width: 320, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    const labelsFit = await page.locator('.health-story-nav a span').evaluateAll((labels) =>
      labels.length === 3 && labels.every((label) => {
        const range = document.createRange();
        range.selectNodeContents(label);
        const text = range.getBoundingClientRect();
        const parent = label.parentElement!.getBoundingClientRect();
        return range.getClientRects().length === 1 && text.left >= parent.left && text.right <= parent.right;
      }),
    );
    expect(labelsFit).toBe(true);
  });
}
