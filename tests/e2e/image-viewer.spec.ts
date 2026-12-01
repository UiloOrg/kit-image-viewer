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
