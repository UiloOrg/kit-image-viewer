import { mount } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, describe, expect, it } from 'vitest';

import UImageViewer from '../src/UImageViewer.vue';

const images = [
  { src: 'a.png', alt: 'A' },
  { src: 'b.png', alt: 'B' },
  { src: 'c.png', alt: 'C' },
];

const dialog = (): HTMLElement | null => document.querySelector('.u-image-viewer');

afterEach(() => {
  document.body.innerHTML = '';
});

describe('UImageViewer', () => {
  it('打开时渲染全屏对话框', () => {
    mount(UImageViewer, { props: { images, open: true }, attachTo: document.body });
    expect(dialog()).not.toBeNull();
    expect(dialog()?.getAttribute('role')).toBe('dialog');
    expect(dialog()?.querySelector('img')?.getAttribute('alt')).toBe('A');
  });

  it('关闭按钮使用图标并点击关闭', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    const close = dialog()?.querySelector('.u-image-viewer__close') as HTMLButtonElement;
    expect(close.querySelector('svg')).not.toBeNull();
    expect(close.getAttribute('aria-label')).toBe('关闭');
    close.click();
    await nextTick();
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
  });

  it('Esc 关闭并发出事件', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('触摸水平滑动切换，垂直滑动与轻点不切换', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const pointer = (type: string, x: number, y: number): MouseEvent =>
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });

    root.dispatchEvent(pointer('pointerdown', 200, 100));
    root.dispatchEvent(pointer('pointerup', 100, 110));
    await nextTick();
    expect(wrapper.emitted('update:index')?.[0]).toEqual([1]);

    root.dispatchEvent(pointer('pointerdown', 100, 100));
    root.dispatchEvent(pointer('pointerup', 220, 90));
    await nextTick();
    expect(wrapper.emitted('update:index')?.[1]).toEqual([0]);

    const vertical = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    const verticalRoot = dialog() as HTMLElement;
    verticalRoot.dispatchEvent(pointer('pointerdown', 100, 100));
    verticalRoot.dispatchEvent(pointer('pointerup', 160, 300));
    verticalRoot.dispatchEvent(pointer('pointerdown', 100, 100));
    verticalRoot.dispatchEvent(pointer('pointerup', 108, 104));
    await nextTick();
    expect(vertical.emitted('update:index')).toBeUndefined();
  });

  it('双指缩放且不触发切换，滚轮可缩放', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const image = root.querySelector('img') as HTMLImageElement;
    const pointer = (type: string, x: number, y: number, id: number): MouseEvent => {
      const event = new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });
      Object.defineProperty(event, 'pointerId', { value: id });
      return event;
    };

    root.dispatchEvent(pointer('pointerdown', 100, 100, 1));
    root.dispatchEvent(pointer('pointerdown', 200, 100, 2));
    root.dispatchEvent(pointer('pointermove', 300, 100, 2));
    await nextTick();
    expect(image.style.transform).toContain('scale(2)');

    root.dispatchEvent(pointer('pointerup', 300, 100, 2));
    root.dispatchEvent(pointer('pointerup', 100, 100, 1));
    await nextTick();
    expect(wrapper.emitted('update:index')).toBeUndefined();

    image.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }));
    await nextTick();
    expect(image.style.transform).toContain('scale(2.25)');
  });

  it('工具栏使用图标按钮并在缩放边界禁用', async () => {
    mount(UImageViewer, { props: { images, open: true }, attachTo: document.body });
    const toolbar = dialog()?.querySelector('.u-image-viewer__toolbar') as HTMLElement;
    expect(toolbar.querySelectorAll('button svg')).toHaveLength(4);
    const zoomIn = toolbar.querySelector('[aria-label="放大"]') as HTMLButtonElement;
    for (let step = 0; step < 8; step += 1) zoomIn.click();
    await nextTick();
    expect(zoomIn.disabled).toBe(true);
  });

  it('方向键切换并循环', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
    await nextTick();
    expect(wrapper.emitted('update:index')?.[0]).toEqual([2]);
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await nextTick();
    expect(wrapper.emitted('update:index')?.[1]).toEqual([0]);
  });

  it('工具栏缩放与旋转改变变换', async () => {
    mount(UImageViewer, { props: { images, open: true }, attachTo: document.body });
    const image = dialog()?.querySelector('img') as HTMLImageElement;
    expect(image.style.transform).toContain('scale(1)');
    (dialog()?.querySelector('[aria-label="放大"]') as HTMLButtonElement).click();
    await nextTick();
    expect(image.style.transform).toContain('scale(1.25)');
    (dialog()?.querySelector('[aria-label="旋转"]') as HTMLButtonElement).click();
    await nextTick();
    expect(image.style.transform).toContain('rotate(90deg)');
  });

  it('数字与点指示器按配置渲染', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true, indicators: 'number' },
      attachTo: document.body,
    });
    expect(dialog()?.querySelector('.u-image-viewer__indicators')?.textContent).toContain('1 / 3');
    await wrapper.setProps({ indicators: 'point' });
    expect(document.querySelectorAll('.u-image-viewer__point')).toHaveLength(3);
  });

  it('点击背景按配置关闭', async () => {
    const wrapper = mount(UImageViewer, {
      props: { images, open: true },
      attachTo: document.body,
    });
    dialog()?.click();
    await nextTick();
    expect(wrapper.emitted('close')).toHaveLength(1);

    document.body.innerHTML = '';
    const keeper = mount(UImageViewer, {
      props: { images, open: true, closeOnBackdrop: false },
      attachTo: document.body,
    });
    dialog()?.click();
    await nextTick();
    expect(keeper.emitted('close')).toBeUndefined();
  });
});
