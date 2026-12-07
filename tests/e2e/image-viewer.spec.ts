import { expect, test } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

test('image-viewer：打开、切换与关闭', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: '打开查看器' }).click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.locator('.u-image-viewer__indicators')).toContainText('1 / 3');
  const close = page.getByRole('button', { name: '关闭' });
  const reset = page.getByRole('button', { name: '重置' });
  const img = page.locator('.u-carousel__slide.is-active .u-image-viewer__img');
  const metrics = await page.evaluate(() => {
    const rect = (selector: string) => {
      const element = document.querySelector<HTMLElement>(selector);
      if (!element) return null;
      const { left, top, width, height, right, bottom } = element.getBoundingClientRect();
      return { left, top, width, height, right, bottom };
    };
    const root = rect('.u-image-viewer');
    const image = rect('.u-carousel__slide.is-active .u-image-viewer__img');
    const closeButton = rect('.u-image-viewer__close');
    const toolbar = rect('.u-image-viewer__toolbar');
    if (!root || !image || !closeButton || !toolbar) return null;
    return {
      centerX: image.left + image.width / 2 - (root.left + root.width / 2),
      centerY: image.top + image.height / 2 - (root.top + root.height / 2),
      topGap: image.top - closeButton.bottom,
      bottomGap: toolbar.top - image.bottom,
    };
  });
  if (!metrics) throw new Error('查看器布局元素缺失');
  expect(Math.abs(metrics.centerX)).toBeLessThanOrEqual(2);
  expect(Math.abs(metrics.centerY)).toBeLessThanOrEqual(2);
  expect(metrics.topGap).toBeGreaterThanOrEqual(0);
  expect(metrics.bottomGap).toBeGreaterThanOrEqual(0);
  await expect(img).toBeVisible();
  await expect(close).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(reset).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();
  await captureStep(page, testInfo, '01-open');

  await dialog.press('ArrowRight');
  await expect(dialog.locator('.u-image-viewer__indicators')).toContainText('2 / 3');
  await dialog.press('+');
  await expect(dialog.locator('.u-carousel__slide.is-active .u-image-viewer__img')).toHaveCSS(
    'transform',
    /matrix|scale/,
  );
  await captureStep(page, testInfo, '02-zoom');

  await dialog.press('Escape');
  await expect(dialog).toBeHidden();
  await captureStep(page, testInfo, '03-result');
  expect(errors).toEqual([]);
});
