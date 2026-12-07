import { test, expect } from '@playwright/test';

const SITE = 'https://versalo-shopify.netlify.app';

test.beforeEach(async ({ page }) => {
  await page.goto('/');
});

test('headline is exact', async ({ page }) => {
  const h1 = page.locator('h1');
  await expect(h1).toHaveCount(1);
  expect((await h1.textContent())?.trim()).toBe('Sell in 30 languages by Friday');
});

test('three benefit blocks', async ({ page }) => {
  await expect(page.locator('[data-benefit]')).toHaveCount(3);
});

test('pricing card shows Starter at $19/month', async ({ page }) => {
  const card = page.locator('[data-plan="starter"]');
  await expect(card).toContainText('Starter');
  await expect(card).toContainText('$19/month');
});

test('head has title, description, Open Graph and canonical with absolute URLs', async ({ page }) => {
  await expect(page).toHaveTitle(/\S/);
  const attr = (sel: string, name: string) => page.locator(sel).getAttribute(name);

  expect(await attr('meta[name="description"]', 'content')).toBeTruthy();
  expect(await attr('meta[property="og:title"]', 'content')).toBeTruthy();
  expect(await attr('meta[property="og:description"]', 'content')).toBeTruthy();
  expect(await attr('meta[property="og:image"]', 'content')).toBe(`${SITE}/og.png`);
  expect(await attr('meta[property="og:image:width"]', 'content')).toBe('1200');
  expect(await attr('meta[property="og:image:height"]', 'content')).toBe('630');
  expect(await attr('link[rel="canonical"]', 'href')).toBe(`${SITE}/`);
});

test('og image is a real 1200x630 PNG', async ({ request }) => {
  const res = await request.get('/og.png');
  expect(res.ok()).toBe(true);
  expect(res.headers()['content-type']).toContain('image/png');
  const buf = await res.body();
  // PNG IHDR: width at byte 16, height at byte 20 (big-endian).
  expect(buf.readUInt32BE(16)).toBe(1200);
  expect(buf.readUInt32BE(20)).toBe(630);
});

test('no horizontal scroll at 390px', async ({ page }) => {
  const { scrollWidth, clientWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  expect(clientWidth).toBe(390);
  expect(scrollWidth).toBeLessThanOrEqual(clientWidth);
});

test('dataLayer exists before any submit', async ({ page }) => {
  expect(await page.evaluate(() => Array.isArray(window.dataLayer))).toBe(true);
});

test('no horizontal scroll at 390px with errors shown or a long name in the success message', async ({ page }) => {
  const overflow = () =>
    page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

  await page.getByRole('button', { name: /start/i }).click();
  expect(await overflow()).toBeLessThanOrEqual(0);

  await page.getByLabel('Name').fill('Bartholomew'.repeat(12));
  await page.getByLabel('Email').fill('a-really-long-address-for-a-shop-owner@an-equally-long-shop-domain.com');
  await page.getByRole('button', { name: /start/i }).click();
  await expect(page.getByRole('status')).toContainText(/thanks/i);
  expect(await overflow()).toBeLessThanOrEqual(0);
});
