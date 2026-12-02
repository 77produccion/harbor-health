import { test, expect } from '@playwright/test';

test.use({ viewport: { width: 1440, height: 900 }, video: { mode: 'on', size: { width: 1280, height: 800 } } });

test('recorrido grabado: documento, explicación y preparación', async ({ page }) => {
  await page.goto('/es/');
  await page.waitForTimeout(1400);
  for (const mode of ['documents', 'levels', 'consultation'] as const) {
    await page.locator(`[data-health-chapter="${mode}"]`).evaluate((el) => {
      window.scrollTo({ top: el.getBoundingClientRect().top + scrollY - 112, behavior: 'smooth' });
    });
    await expect(page.locator('[data-health-story]')).toHaveAttribute('data-health-active', mode);
    await page.waitForTimeout(900);
  }
  await page.locator('#knowledge').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
  await page.locator('#closing').scrollIntoViewIfNeeded();
  await page.waitForTimeout(900);
});
