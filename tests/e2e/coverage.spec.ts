import { expect, test, type Page } from '@playwright/test';
import { captureStep } from '@uilo/test-utils/playwright';

const openCoverage = async (page: Page): Promise<string[]> => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/?demo=coverage');
  await expect(page.locator('#coverage')).toBeVisible();
  await page.locator('#cov-clear-log').click();
  return errors;
};

test('image-viewer 覆盖 · 打开焦点、切换、键盘与缩放旋转', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const trigger = page.locator('#cov-open-main');
  await trigger.focus();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button', { name: '关闭' });
  const prev = dialog.getByRole('button', { name: '上一张' });
  const next = dialog.getByRole('button', { name: '下一张' });
  const reset = dialog.getByRole('button', { name: '重置' });
  const activeSlide = dialog.locator('.u-carousel__slide.is-active');
  const activeImg = activeSlide.locator('.u-image-viewer__img');
  const log = page.locator('#cov-log');
  await expect(close).toBeFocused();

  await page.keyboard.press('Shift+Tab');
  await expect(reset).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(close).toBeFocused();

  await expect(activeImg).toHaveAttribute('alt', '湖蓝封面');
  await page.keyboard.press('ArrowRight');
  await expect(activeSlide).toHaveAttribute('aria-label', '2 / 3');
  expect(await activeImg.getAttribute('alt')).toBeNull();
  await expect(log).toContainText('change:1');
  await page.keyboard.press('ArrowLeft');
  await expect(activeSlide).toHaveAttribute('aria-label', '1 / 3');

  const points = dialog.locator('.u-image-viewer__point');
  await expect(points).toHaveCount(3);
  await points.nth(2).click();
  await expect(activeSlide).toHaveAttribute('aria-label', '3 / 3');
  await expect(log).toContainText('change:2');
  await captureStep(page, testInfo, '01-navigation', {
    selector: '[role="dialog"] .u-image-viewer__indicators',
    kind: 'focus',
  });

  await prev.click();
  await expect(activeSlide).toHaveAttribute('aria-label', '2 / 3');
  await next.click();
  await expect(activeSlide).toHaveAttribute('aria-label', '3 / 3');

  await close.focus();
  await dialog.getByRole('button', { name: '放大' }).click();
  await expect(activeImg).toHaveAttribute('style', /scale\(1\.25\)/);
  await dialog.getByRole('button', { name: '旋转' }).click();
  await expect(activeImg).toHaveAttribute('style', /rotate\(90deg\)/);
  await reset.click();
  await expect(activeImg).toHaveAttribute('style', /translate3d\(0px, 0px, 0/);
  await expect(activeImg).toHaveAttribute('style', /scale\(1\) rotate\(0deg\)/);
  await captureStep(page, testInfo, '02-zoom', {
    selector: '[role="dialog"] .u-image-viewer__toolbar',
    kind: 'after',
  });

  await dialog.getByRole('button', { name: '缩小' }).click();
  await expect(activeImg).toHaveAttribute('style', /scale\(0\.75\)/);
  await reset.click();

  await close.focus();
  await page.keyboard.press('=');
  await expect(activeImg).toHaveAttribute('style', /scale\(1\.25\)/);
  await page.keyboard.press('-');
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);
  await page.keyboard.press('+');
  await expect(activeImg).toHaveAttribute('style', /scale\(1\.25\)/);
  await page.keyboard.press('-');
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);
  await page.keyboard.press('a');
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);

  const box = await activeImg.boundingBox();
  if (!box) throw new Error('查看器图片不可见');
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, 100);
  await expect(activeImg).toHaveAttribute('style', /scale\(0\.75\)/);
  await page.mouse.wheel(0, -100);
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);

  await activeImg.evaluate((element) => {
    element.dispatchEvent(
      new WheelEvent('wheel', { deltaY: -8, ctrlKey: true, bubbles: true, cancelable: true }),
    );
  });
  await expect(activeImg).toHaveAttribute('style', /scale\(1\.04\)/);
  await activeImg.evaluate((element) => {
    element.dispatchEvent(
      new WheelEvent('wheel', { deltaY: 20, ctrlKey: true, bubbles: true, cancelable: true }),
    );
  });
  await expect(activeImg).toHaveAttribute('style', /scale\(0\.94\)/);
  await reset.click();
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);

  await close.click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(log).toContainText('close');
  await captureStep(page, testInfo, '03-result', { selector: '#cov-open-main', kind: 'after' });
  expect(errors).toEqual([]);
});

test('image-viewer 覆盖 · 双指缩放、拖拽平移与遮罩关闭', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const trigger = page.locator('#cov-open-main');
  await trigger.focus();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const activeImg = dialog.locator('.u-carousel__slide.is-active .u-image-viewer__img');
  const log = page.locator('#cov-log');
  await dialog.getByRole('button', { name: '放大' }).click();
  await dialog.getByRole('button', { name: '放大' }).click();
  await expect(activeImg).toHaveAttribute('style', /scale\(1\.5\)/);

  const box = await activeImg.boundingBox();
  if (!box) throw new Error('查看器图片不可见');
  const startX = Math.round(box.x + box.width / 2);
  const startY = Math.round(box.y + box.height / 2);
  await page.mouse.move(startX, startY);
  await page.mouse.down();
  await page.mouse.move(startX + 40, startY + 20, { steps: 4 });
  await page.mouse.up();
  await expect(activeImg).toHaveAttribute('style', /translate3d\(40px, 20px, 0/);
  await expect(activeImg).toHaveAttribute('style', /scale\(1\.5\)/);
  await expect(dialog).toBeVisible();
  await expect(log).not.toContainText('close');
  await captureStep(page, testInfo, '04-pan', {
    selector: '[role="dialog"] .u-carousel__slide.is-active .u-image-viewer__img',
    kind: 'after',
  });

  await dialog.getByRole('button', { name: '重置' }).click();
  await expect(activeImg).toHaveAttribute('style', /scale\(1\) rotate\(0deg\)/);

  await dialog.dispatchEvent('pointerdown', {
    pointerId: 201,
    pointerType: 'touch',
    clientX: 300,
    clientY: 300,
  });
  await dialog.dispatchEvent('pointerdown', {
    pointerId: 202,
    pointerType: 'touch',
    clientX: 400,
    clientY: 300,
  });
  await dialog.dispatchEvent('pointermove', {
    pointerId: 202,
    pointerType: 'touch',
    clientX: 500,
    clientY: 300,
  });
  await expect(activeImg).toHaveAttribute('style', /scale\(2\)/);
  await dialog.dispatchEvent('pointerup', {
    pointerId: 202,
    pointerType: 'touch',
    clientX: 500,
    clientY: 300,
  });
  await dialog.dispatchEvent('pointerup', {
    pointerId: 201,
    pointerType: 'touch',
    clientX: 300,
    clientY: 300,
  });

  await dialog.evaluate((element) => {
    Object.defineProperty(element, 'setPointerCapture', {
      configurable: true,
      value: () => {
        throw new Error('pointer capture unsupported');
      },
    });
    const base = {
      bubbles: true,
      cancelable: true,
      pointerId: 88,
      pointerType: 'touch',
      isPrimary: true,
      clientX: 200,
      clientY: 200,
      button: 0,
    };
    element.dispatchEvent(new PointerEvent('pointerdown', { ...base, buttons: 1 }));
    element.dispatchEvent(
      new PointerEvent('pointermove', { ...base, buttons: 1, clientX: 240, clientY: 220 }),
    );
    element.dispatchEvent(
      new PointerEvent('pointerup', { ...base, buttons: 0, clientX: 240, clientY: 220 }),
    );
    element.dispatchEvent(
      new MouseEvent('click', { bubbles: true, cancelable: true, clientX: 240, clientY: 220 }),
    );
  });
  await expect(activeImg).toHaveAttribute('style', /translate3d\(40px, 20px, 0/);
  await expect(dialog).toBeVisible();
  await expect(log).not.toContainText('close');

  await dialog.getByRole('button', { name: '重置' }).click();
  await captureStep(page, testInfo, '05-pinch', {
    selector: '[role="dialog"] .u-carousel__slide.is-active .u-image-viewer__img',
    kind: 'after',
  });

  await dialog.click({ position: { x: 10, y: 10 } });
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(log).toContainText('close');
  await captureStep(page, testInfo, '06-result', { selector: '#cov-open-main', kind: 'after' });
  expect(errors).toEqual([]);
});

test('image-viewer 覆盖 · 单图与禁用开关、关闭拦截与恢复焦点', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const trigger = page.locator('#cov-open-single');
  await trigger.focus();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const close = dialog.getByRole('button', { name: '关闭' });
  const activeImg = dialog.locator('.u-carousel__slide.is-active .u-image-viewer__img');
  const log = page.locator('#cov-log');
  await expect(close).toBeFocused();
  await expect(dialog.locator('.u-image-viewer__nav')).toHaveCount(0);
  await expect(dialog.locator('.u-image-viewer__footer')).toHaveCount(0);
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);

  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowLeft');
  await page.keyboard.press('=');
  await page.keyboard.press('+');
  await page.keyboard.press('-');
  await expect(dialog.locator('.u-carousel__slide.is-active')).toHaveAttribute(
    'aria-label',
    '1 / 1',
  );
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);
  await expect(log).not.toContainText('change');

  await activeImg.evaluate((element) => {
    element.dispatchEvent(
      new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }),
    );
  });
  await expect(activeImg).toHaveAttribute('style', /scale\(1\)/);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeVisible();
  await dialog.click({ position: { x: 10, y: 10 } });
  await expect(dialog).toBeVisible();
  await captureStep(page, testInfo, '07-single', {
    selector: '[role="dialog"] .u-carousel__slide.is-active .u-image-viewer__img',
    kind: 'focus',
  });

  await close.click();
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await captureStep(page, testInfo, '08-result', { selector: '#cov-open-single', kind: 'after' });
  expect(errors).toEqual([]);
});

test('image-viewer 覆盖 · 内联模式、实例方法与空图列表', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const inline = page.locator('#cov-inline-box .u-image-viewer');
  const log = page.locator('#cov-log');
  await expect(inline).toBeVisible();
  await expect(inline).toHaveClass(/is-inline/);
  expect(await inline.getAttribute('role')).toBeNull();
  await expect(inline.locator('.u-image-viewer__close')).toHaveCount(0);
  await expect(inline.locator('.u-image-viewer__indicators')).toHaveText('1 / 3');
  await captureStep(page, testInfo, '09-inline', {
    selector: '#cov-inline-box .u-image-viewer',
    kind: 'focus',
  });

  await page.locator('#cov-read-expose').click();
  await expect(page.locator('#cov-expose-root')).toHaveText('root');
  await expect(page.locator('#cov-expose-carousel')).toHaveText('carousel');
  await page.locator('#cov-expose-jump').click();
  await expect(inline.locator('.u-image-viewer__indicators')).toHaveText('2 / 3');
  await expect(log).toContainText('change:1');
  await page.locator('#cov-expose-next').click();
  await expect(inline.locator('.u-image-viewer__indicators')).toHaveText('3 / 3');
  await page.locator('#cov-expose-prev').click();
  await expect(inline.locator('.u-image-viewer__indicators')).toHaveText('2 / 3');
  await page.locator('#cov-expose-close').click();
  await expect(log).toContainText('close');
  await expect(inline).toBeVisible();

  await page.locator('#cov-empty-jump').click();
  await expect(log).toContainText('change:0');
  expect(errors).toEqual([]);
});

test('image-viewer 覆盖 · 卸载时恢复触发元素焦点', async ({ page }, testInfo) => {
  const errors = await openCoverage(page);
  const trigger = page.locator('#cov-open-unmount');
  await trigger.focus();
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: '关闭' })).toBeFocused();
  await page.locator('#cov-unmount').click();
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('#cov-unmount-host')).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await captureStep(page, testInfo, '10-unmount', {
    selector: '#cov-open-unmount',
    kind: 'after',
  });
  expect(errors).toEqual([]);
});
