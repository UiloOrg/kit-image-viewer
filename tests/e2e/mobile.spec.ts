import { expect, test } from '@playwright/test';

import {
  captureFor,
  checkLayout,
  checkSpecial,
  checkTouchAndFont,
  hasFontAudit,
  hasSpecialAudit,
  hasTouchAudit,
  openMobilePage,
} from '../../../../../tests/mobile/audit';

test.use({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  hasTouch: true,
});

test('移动端 · 布局：无横向溢出', async ({ page }, testInfo) => {
  await openMobilePage(expect, page);
  await checkLayout(expect, page, 'image-viewer');
  await captureFor(page, testInfo, '.u-image-viewer', '01-layout');
});

test('移动端 · 触控与输入字号：≥44px / ≥16px', async ({ page }, testInfo) => {
  test.skip(
    !hasTouchAudit('image-viewer') && !hasFontAudit('image-viewer'),
    '该组件不包含可交互控件或输入',
  );
  await openMobilePage(expect, page);
  await checkTouchAndFont(expect, page, 'image-viewer');
  await captureFor(page, testInfo, '.u-image-viewer', '02-touch');
});

test('移动端 · 预览居中、留出操作区并可点击关闭', async ({ page }, testInfo) => {
  await openMobilePage(expect, page);
  await page.getByRole('button', { name: '打开查看器' }).tap();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();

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
    const hit = document.elementFromPoint(
      closeButton.left + closeButton.width / 2,
      closeButton.top + closeButton.height / 2,
    );
    return {
      centerX: image.left + image.width / 2 - (root.left + root.width / 2),
      centerY: image.top + image.height / 2 - (root.top + root.height / 2),
      topGap: image.top - closeButton.bottom,
      bottomGap: toolbar.top - image.bottom,
      closeHit: Boolean(hit?.closest('.u-image-viewer__close')),
    };
  });
  if (!metrics) throw new Error('查看器布局元素缺失');
  expect(Math.abs(metrics.centerX)).toBeLessThanOrEqual(2);
  expect(Math.abs(metrics.centerY)).toBeLessThanOrEqual(2);
  expect(metrics.topGap).toBeGreaterThanOrEqual(0);
  expect(metrics.bottomGap).toBeGreaterThanOrEqual(0);
  expect(metrics.closeHit, '关闭按钮被其它内容遮挡').toBe(true);
  await captureFor(page, testInfo, '.u-image-viewer', '04-center');

  await page.getByRole('button', { name: '关闭' }).tap();
  await expect(dialog).toBeHidden();
});

test('移动端 · 组件专项行为', async ({ page }, testInfo) => {
  test.skip(!hasSpecialAudit('image-viewer'), '该组件无移动端专项行为');
  await openMobilePage(expect, page);
  await checkSpecial(expect, page, 'image-viewer');
  await captureFor(page, testInfo, '.u-image-viewer', '03-special');
});
