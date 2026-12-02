import { test, expect } from '@playwright/test';

test('la cabecera mantiene geometría y navegación entre home e interiores', async ({ page }) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    let reference: unknown;
    for (const route of [
      '/es/',
      '/es/como-funciona/',
      '/es/conocimiento-y-limites/',
      '/es/profesionales/',
    ]) {
      await page.goto(route);
      const header = page.locator('.harbor-header');
      const snapshot = () =>
        header.evaluate((element) => {
          const style = getComputedStyle(element);
          const logo = element.querySelector('img')!.getBoundingClientRect();
          return {
            height: element.getBoundingClientRect().height,
            top: style.top,
            left: style.left,
            background: style.backgroundColor,
            glass: getComputedStyle(element, '::before').backdropFilter,
            radius: style.borderRadius,
            logoWidth: logo.width,
            links: [...element.querySelectorAll('.hw-desktop-nav a')].map((link) =>
              link.textContent?.trim(),
            ),
            action: element.querySelector('.hw-nav-action a')?.textContent?.trim(),
          };
        });
      const initial = await snapshot();
      expect(initial.glass).toContain('blur(');
      reference ??= initial;
      expect(initial).toEqual(reference);
      await page.evaluate(() => window.scrollTo(0, 250));
      await expect(header).toHaveClass(/is-scrolled/);
      expect(await snapshot()).toEqual(reference);
    }
  }
});

test('la escena editorial abre su fondo con GSAP y permite ampliar la captura', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/es/');
  const chapter = page.locator('#documents');
  const plate = chapter.locator('[data-health-plate]');
  await expect(plate).toHaveCSS('clip-path', /inset\(11%/);
  await chapter.locator('[data-health-visual]').evaluate((el) =>
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY, behavior: 'instant' }),
  );
  await expect(plate).toHaveCSS('clip-path', 'inset(0%)');
  await expect(chapter.getByRole('heading', { level: 2 })).toBeVisible();
  await expect(chapter.locator('[data-capture-open]').first()).toBeVisible();
});
