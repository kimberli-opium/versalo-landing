import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Added after Lighthouse caught white-on-#16a34a buttons at 3.29:1 contrast.
test('no axe accessibility violations, before and after the form shows errors', async ({ page }) => {
  await page.goto('/');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('button', { name: /start/i }).click();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
