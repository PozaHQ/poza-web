import { expect, test } from '@playwright/test';
import { expectReadableLayout } from './readability';

test('concepts are separate, linked and excluded from search indexing', async ({ page, request }) => {
  await page.goto('/v2/');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
  for (const slug of ['savannah', 'globe', 'signals', 'rhythm']) {
    const link = page.locator(`.concept-thumbnail[href="/v2/${slug}/"]`);
    await expect(link).toHaveCount(1);
    const response = await request.get(`/v2/${slug}/`);
    expect(response.ok()).toBe(true);
    expect(await response.text()).toContain('noindex, follow');
  }
  const sitemap = await request.get('/sitemap-0.xml');
  expect(await sitemap.text()).not.toContain('/v2');
  await page.getByRole('link', { name: 'Open Savannah + globe' }).click();
  await expect(page.locator('.concept-links [aria-current="page"]')).toHaveAttribute('href', '/v2/savannah/');
  await page.locator('.concept-current-link').click();
  await expect(page.locator('body')).toHaveAttribute('data-page', 'home');
  await expect(page.locator('.opening')).toBeVisible();
  await expect(page.locator('[data-concept-globe], .concept-navigation, [data-signal-field]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow, max-image-preview:large');
});

test('the partial screen opens the complete and usable product tour', async ({ page }) => {
  await page.goto('/v2/signals/');
  await page.getByRole('link', { name: 'Explore the full Poza web app screens' }).click();
  await expect(page).toHaveURL(/#web-app$/);
  await expect(page.getByRole('button', { name: 'Play product tour' })).toBeVisible();
  await page.getByRole('tab', { name: /Your card rules/ }).click();
  await expect(page.locator('[data-tour-panel]:visible img')).toHaveAttribute('src', /cards-details/);
  await expectReadableLayout(page);
});

test('the geographic globe is still by default with reduced motion', async ({ page }) => {
  await page.goto('/v2/globe/');
  const globe = page.locator('.concept-orbit [data-concept-globe]');
  await globe.scrollIntoViewIfNeeded();
  await expect(globe).toHaveAttribute('data-globe-state', /webgl|fallback/);
  await expect(globe).toHaveAttribute('data-motion', 'paused');
  if (await globe.getAttribute('data-globe-state') === 'webgl') {
    await page.getByRole('button', { name: 'Play globe rotation' }).click();
    await expect(globe).toHaveAttribute('data-motion', 'playing');
    await page.getByRole('button', { name: 'Pause globe rotation' }).click();
    await expect(globe).toHaveAttribute('data-motion', 'paused');
    await page.locator('.concept-links a[href="/v2/signals/"]').click();
    await page.goBack();
    await globe.scrollIntoViewIfNeeded();
    await page.getByRole('button', { name: 'Play globe rotation' }).click();
    await expect(globe).toHaveAttribute('data-motion', 'playing');
    await page.locator('.footer-bottom').scrollIntoViewIfNeeded();
    await expect(globe).toHaveAttribute('data-motion', 'paused');
  }
});

test('globe keeps a geographic fallback when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...args: any[]) {
      if (type.includes('webgl')) return null;
      return original.call(this, type as any, ...args);
    } as typeof original;
  });
  await page.goto('/v2/savannah/');
  const globe = page.locator('.concept-orbit [data-concept-globe]');
  await globe.scrollIntoViewIfNeeded();
  await expect(globe).toHaveAttribute('data-globe-state', 'fallback');
  await expect(globe.locator('canvas')).toBeVisible();
  expect(await globe.locator('canvas').evaluate(canvas => (canvas as HTMLCanvasElement).width)).toBeGreaterThan(100);
  await expect(page.getByRole('button', { name: /globe rotation/ })).toBeHidden();
  await expectReadableLayout(page);
});
