import { test, expect, type Page } from '@playwright/test';

type DataLayerEntry = Record<string, unknown>;

const leadEvents = (page: Page) =>
  page.evaluate(() =>
    ((window as unknown as { dataLayer?: DataLayerEntry[] }).dataLayer ?? []).filter(
      (e) => e.event === 'generate_lead',
    ),
  );

const nameInput = (page: Page) => page.getByLabel('Name');
const emailInput = (page: Page) => page.getByLabel('Email');
const submit = (page: Page) => page.getByRole('button', { name: /start/i });
const nameError = (page: Page) => page.locator('#name-error');
const emailError = (page: Page) => page.locator('#email-error');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('empty submit shows an error next to each field and pushes nothing', async ({ page }) => {
  await submit(page).click();

  await expect(nameError(page)).toBeVisible();
  await expect(nameError(page)).not.toBeEmpty();
  await expect(emailError(page)).toBeVisible();
  await expect(emailError(page)).not.toBeEmpty();
  await expect(nameInput(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(emailInput(page)).toHaveAttribute('aria-invalid', 'true');
  await expect(page.getByRole('status')).not.toContainText(/thanks/i);
  expect(await leadEvents(page)).toHaveLength(0);
});

test('whitespace-only name is rejected', async ({ page }) => {
  await nameInput(page).fill('   ');
  await emailInput(page).fill('ana@shop.com');
  await submit(page).click();

  await expect(nameError(page)).toBeVisible();
  await expect(nameError(page)).not.toBeEmpty();
  await expect(emailError(page)).toBeEmpty();
  expect(await leadEvents(page)).toHaveLength(0);
});

test('invalid email is rejected', async ({ page }) => {
  await nameInput(page).fill('Ana');
  for (const bad of ['ana', 'ana@', 'ana@shop', 'ana @shop.com', '@shop.com']) {
    await emailInput(page).fill(bad);
    await submit(page).click();
    await expect(emailError(page), `"${bad}" should be rejected`).not.toBeEmpty();
  }
  await expect(nameError(page)).toBeEmpty();
  expect(await leadEvents(page)).toHaveLength(0);
});

test('fixing a field clears its error', async ({ page }) => {
  await submit(page).click();
  await expect(nameError(page)).not.toBeEmpty();

  await nameInput(page).fill('Ana');
  await submit(page).click();
  await expect(nameError(page)).toBeEmpty();
  await expect(emailError(page)).not.toBeEmpty();
});

test('valid submit shows success without reload and pushes generate_lead exactly once', async ({ page }) => {
  // A marker on window survives only if the page does not reload.
  await page.evaluate(() => ((window as unknown as { __noReload: boolean }).__noReload = true));
  let navigated = false;
  page.on('framenavigated', (f) => {
    if (f === page.mainFrame()) navigated = true;
  });
  const urlBefore = page.url();

  await nameInput(page).fill('Ana');
  await emailInput(page).fill('ana@shop.com');
  await submit(page).click();

  await expect(page.getByRole('status')).toContainText(/thanks/i);
  expect(navigated).toBe(false);
  expect(page.url()).toBe(urlBefore);
  expect(await page.evaluate(() => (window as unknown as { __noReload?: boolean }).__noReload)).toBe(true);

  // Submitting again (Enter key, double click) must not push a second event.
  await page.evaluate(() => document.querySelector('form')?.requestSubmit());

  expect(await leadEvents(page)).toEqual([{ event: 'generate_lead', plan: 'starter' }]);
});
