import { enableAutoUnmount, mount, type VueWrapper } from '@vue/test-utils';
import { nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { UImageViewer } from '../src';

const images = [
  { src: 'a.png', alt: 'A' },
  { src: 'b.png', alt: 'B' },
  { src: 'c.png', alt: 'C' },
];

let current: VueWrapper | null = null;

const mountViewer = (options: Parameters<typeof mount>[1]): VueWrapper => {
  current = mount(UImageViewer, options);
  return current;
};

const dialog = (): HTMLElement | null =>
  (current?.vm as unknown as { root: HTMLElement | null } | undefined)?.root ?? null;

enableAutoUnmount(afterEach);

afterEach(() => {
  current = null;
});

describe('UImageViewer', () => {
  it('打开时渲染全屏对话框', () => {
    mountViewer({ props: { images, open: true }, attachTo: document.body });
    expect(dialog()).not.toBeNull();
    expect(dialog()?.getAttribute('role')).toBe('dialog');
    expect(
      dialog()?.querySelector('.u-carousel__slide:not(.is-clone) img')?.getAttribute('alt'),
    ).toBe('A');
  });

  it('inline 模式在文档流中渲染且不抢占焦点', async () => {
    const wrapper = mountViewer({
      props: { images, open: true, inline: true },
      attachTo: document.body,
    });
    await nextTick();
    const root = wrapper.find('.u-image-viewer');
    expect(root.exists()).toBe(true);
    expect(root.classes()).toContain('is-inline');
    expect(root.attributes('role')).toBeUndefined();
    expect(root.attributes('aria-modal')).toBeUndefined();
    expect(root.find('.u-image-viewer__close').exists()).toBe(false);
    expect(document.activeElement).not.toBe(root.element);
  });

  it('模态模式将焦点移入查看器并限制 Tab 循环', async () => {
    mountViewer({ props: { images, open: true }, attachTo: document.body });
    await nextTick();
    const root = dialog() as HTMLElement;
    const buttons = Array.from(root.querySelectorAll<HTMLButtonElement>('button'));
    expect(document.activeElement).toBe(buttons[0]);

    buttons.at(-1)?.focus();
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }));
    expect(document.activeElement).toBe(buttons[0]);

    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey: true, bubbles: true }));
    expect(document.activeElement).toBe(buttons.at(-1));
  });

  it('closeOnEscape=false 时 Esc 不关闭', async () => {
    const wrapper = mountViewer({
      props: { images, open: true, closeOnEscape: false },
      attachTo: document.body,
    });
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(wrapper.emitted('update:open')).toBeUndefined();
    expect(wrapper.emitted('close')).toBeUndefined();
  });

  it('支持自定义缩放步长与边界', async () => {
    mountViewer({
      props: { images, open: true, zoomStep: 0.5, minScale: 1, maxScale: 2 },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const zoomIn = root.querySelector('[aria-label="放大"]') as HTMLButtonElement;
    zoomIn.click();
    await nextTick();
    zoomIn.click();
    await nextTick();
    const image = root.querySelector(
      '.u-carousel__slide:not(.is-clone) .u-image-viewer__img',
    ) as HTMLImageElement;
    expect(image.style.transform).toContain('scale(2)');
    expect(zoomIn.disabled).toBe(true);
  });

  it('关闭按钮使用图标并点击关闭', async () => {
    const wrapper = mountViewer({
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
    const wrapper = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await nextTick();
    expect(wrapper.emitted('update:open')?.[0]).toEqual([false]);
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('触摸水平滑动切换，垂直滑动与轻点不切换', async () => {
    const wrapper = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const carousel = root.querySelector('.u-carousel') as HTMLElement;
    const pointer = (type: string, x: number, y: number): MouseEvent =>
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });

    carousel.dispatchEvent(pointer('pointerdown', 200, 100));
    carousel.dispatchEvent(pointer('pointermove', 100, 100));
    carousel.dispatchEvent(pointer('pointerup', 100, 100));
    await nextTick();
    expect(wrapper.emitted('update:index')?.[0]).toEqual([1]);

    carousel.dispatchEvent(pointer('pointerdown', 100, 100));
    carousel.dispatchEvent(pointer('pointermove', 220, 100));
    carousel.dispatchEvent(pointer('pointerup', 220, 100));
    await nextTick();
    expect(wrapper.emitted('update:index')?.[1]).toEqual([0]);

    const vertical = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    const verticalCarousel = dialog()?.querySelector('.u-carousel') as HTMLElement;
    verticalCarousel.dispatchEvent(pointer('pointerdown', 100, 100));
    verticalCarousel.dispatchEvent(pointer('pointermove', 100, 300));
    verticalCarousel.dispatchEvent(pointer('pointerup', 100, 300));
    verticalCarousel.dispatchEvent(pointer('pointerdown', 100, 100));
    verticalCarousel.dispatchEvent(pointer('pointermove', 108, 104));
    verticalCarousel.dispatchEvent(pointer('pointerup', 108, 104));
    await nextTick();
    expect(vertical.emitted('update:index')).toBeUndefined();
  });

  it('双指缩放且不触发切换，滚轮可缩放', async () => {
    const wrapper = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const image = root.querySelector(
      '.u-carousel__slide:not(.is-clone) .u-image-viewer__img',
    ) as HTMLImageElement;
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
    const inactive = root.querySelectorAll(
      '.u-carousel__slide:not(.is-clone) .u-image-viewer__img',
    )[1] as HTMLImageElement;
    expect(inactive.style.transform).toBe('');

    root.dispatchEvent(pointer('pointerup', 300, 100, 2));
    root.dispatchEvent(pointer('pointerup', 100, 100, 1));
    await nextTick();
    expect(wrapper.emitted('update:index')).toBeUndefined();

    image.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, bubbles: true, cancelable: true }));
    await nextTick();
    expect(image.style.transform).toContain('scale(2.25)');
  });

  it('触控板双指缩放按滚动量连续调整', async () => {
    mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const image = root.querySelector(
      '.u-carousel__slide:not(.is-clone) .u-image-viewer__img',
    ) as HTMLImageElement;
    const pinch = (deltaY: number): void => {
      image.dispatchEvent(
        new WheelEvent('wheel', { deltaY, ctrlKey: true, bubbles: true, cancelable: true }),
      );
    };

    pinch(-8);
    await nextTick();
    expect(image.style.transform).toContain('scale(1.04)');
    pinch(-8);
    await nextTick();
    expect(image.style.transform).toContain('scale(1.08)');
  });

  it('缩放后拖动平移图片且不触发切换', async () => {
    const wrapper = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const carousel = root.querySelector('.u-carousel') as HTMLElement;
    const activeImage = (): HTMLImageElement =>
      root.querySelector(
        '.u-carousel__slide:not(.is-clone) .u-image-viewer__img',
      ) as HTMLImageElement;
    const pointer = (type: string, x: number, y: number): MouseEvent =>
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });

    (root.querySelector('[aria-label="放大"]') as HTMLButtonElement).click();
    (root.querySelector('[aria-label="放大"]') as HTMLButtonElement).click();
    await nextTick();
    expect(activeImage().style.transform).toContain('scale(1.5)');

    carousel.dispatchEvent(pointer('pointerdown', 100, 100));
    carousel.dispatchEvent(pointer('pointermove', 140, 120));
    carousel.dispatchEvent(pointer('pointerup', 140, 120));
    await nextTick();

    expect(wrapper.emitted('update:index')).toBeUndefined();
    expect(activeImage().style.transform).toContain('translate3d(40px, 20px, 0px)');
    expect(activeImage().style.transform).toContain('scale(1.5)');

    root.click();
    await nextTick();
    expect(wrapper.emitted('close')).toBeUndefined();

    const reset = root.querySelector('[aria-label="重置"]') as HTMLButtonElement;
    reset.dispatchEvent(pointer('pointerdown', 100, 100));
    reset.dispatchEvent(pointer('pointerup', 100, 100));
    reset.click();
    await nextTick();
    expect(wrapper.emitted('close')).toBeUndefined();
    expect(activeImage().style.transform).toBe('translate3d(0px, 0px, 0px) scale(1) rotate(0deg)');
  });

  it('显式开启背景关闭时，平移后的遮罩点击仍可关闭', async () => {
    const wrapper = mountViewer({
      props: { images, open: true, closeOnBackdrop: true },
      attachTo: document.body,
    });
    const root = dialog() as HTMLElement;
    const carousel = root.querySelector('.u-carousel') as HTMLElement;
    const pointer = (type: string, x: number, y: number): MouseEvent =>
      new MouseEvent(type, { clientX: x, clientY: y, bubbles: true });

    (root.querySelector('[aria-label="放大"]') as HTMLButtonElement).click();
    await nextTick();
    carousel.dispatchEvent(pointer('pointerdown', 100, 100));
    carousel.dispatchEvent(pointer('pointermove', 140, 120));
    carousel.dispatchEvent(pointer('pointerup', 140, 120));
    await new Promise((resolve) => setTimeout(resolve, 0));

    (root.querySelector('.u-image-viewer__stage') as HTMLElement).click();
    await nextTick();
    expect(wrapper.emitted('close')).toHaveLength(1);
  });

  it('工具栏使用图标按钮并在缩放边界禁用', async () => {
    mountViewer({ props: { images, open: true }, attachTo: document.body });
    const toolbar = dialog()?.querySelector('.u-image-viewer__toolbar') as HTMLElement;
    expect(toolbar.querySelectorAll('button svg')).toHaveLength(4);
    const zoomIn = toolbar.querySelector('[aria-label="放大"]') as HTMLButtonElement;
    for (let step = 0; step < 8; step += 1) zoomIn.click();
    await nextTick();
    expect(zoomIn.disabled).toBe(true);
  });

  it('方向键切换并循环', async () => {
    const wrapper = mountViewer({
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

  it('工具栏缩放与旋转改变当前图片变换', async () => {
    mountViewer({ props: { images, open: true }, attachTo: document.body });
    const image = dialog()?.querySelector(
      '.u-carousel__slide:not(.is-clone) .u-image-viewer__img',
    ) as HTMLImageElement;
    expect(image.style.transform).toContain('scale(1)');
    (dialog()?.querySelector('[aria-label="放大"]') as HTMLButtonElement).click();
    await nextTick();
    expect(image.style.transform).toContain('scale(1.25)');
    (dialog()?.querySelector('[aria-label="旋转"]') as HTMLButtonElement).click();
    await nextTick();
    expect(image.style.transform).toContain('rotate(90deg)');
  });

  it('数字与点指示器按配置渲染', async () => {
    const wrapper = mountViewer({
      props: { images, open: true, indicators: 'number' },
      attachTo: document.body,
    });
    expect(dialog()?.querySelector('.u-image-viewer__indicators')?.textContent).toContain('1 / 3');
    await wrapper.setProps({ indicators: 'point' });
    expect(dialog()?.querySelectorAll('.u-image-viewer__point')).toHaveLength(3);
  });

  it('点击指示器跳转到对应图片', async () => {
    const wrapper = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    const points = dialog()?.querySelectorAll<HTMLElement>('.u-image-viewer__point') ?? [];
    points[2]?.click();
    await nextTick();
    expect(wrapper.emitted('update:index')?.[0]).toEqual([2]);
    expect(wrapper.emitted('change')?.[0]).toEqual([2]);
  });

  it('默认点击背景不关闭，显式开启后关闭', async () => {
    const wrapper = mountViewer({
      props: { images, open: true },
      attachTo: document.body,
    });
    dialog()?.click();
    await nextTick();
    expect(wrapper.emitted('close')).toBeUndefined();

    const closing = mountViewer({
      props: { images, open: true, closeOnBackdrop: true },
      attachTo: document.body,
    });
    dialog()?.click();
    await nextTick();
    expect(closing.emitted('close')).toHaveLength(1);

    const keeper = mountViewer({
      props: { images, open: true, closeOnBackdrop: false },
      attachTo: document.body,
    });
    dialog()?.click();
    await nextTick();
    expect(keeper.emitted('close')).toBeUndefined();
  });
});

describe('UImageViewer subComponents API', () => {
  it('配置内部轮播 props 与事件，并暴露实例', async () => {
    const onChange = vi.fn();
    const wrapper = mountViewer({
      props: {
        images,
        open: true,
        subComponents: {
          carousel: { props: { duration: 1200 }, events: { change: onChange } },
        },
      },
      attachTo: document.body,
    });
    const track = dialog()?.querySelector('.u-carousel__track') as HTMLElement;
    expect(track.getAttribute('style')).toContain('transition-duration: 1200ms');

    (dialog()?.querySelector('.u-image-viewer__nav--next') as HTMLButtonElement).click();
    await nextTick();
    expect(onChange).toHaveBeenCalledWith(1);
    expect(wrapper.emitted('update:index')?.[0]).toEqual([1]);

    const exposed = wrapper.vm as unknown as {
      subComponents: { carousel: { next: (step?: number) => void } | null };
      next: () => void;
      close: () => void;
    };
    expect(exposed.subComponents.carousel).toBeTruthy();
    exposed.next();
    await nextTick();
    expect(wrapper.emitted('update:index')?.at(-1)).toEqual([2]);

    exposed.close();
    await nextTick();
    expect(wrapper.emitted('update:open')?.at(-1)).toEqual([false]);
  });

  it('外层接管的 props 优先于内部配置', () => {
    mountViewer({
      props: {
        images,
        open: true,
        subComponents: {
          carousel: {
            props: { items: ['x.png'], index: 2, arrows: true, indicators: 'number' },
          },
        },
      },
      attachTo: document.body,
    });
    expect(dialog()?.querySelectorAll('.u-carousel__slide:not(.is-clone)')).toHaveLength(3);
    expect(dialog()?.querySelector('.u-carousel__arrow')).toBeNull();
    expect(dialog()?.querySelectorAll('.u-image-viewer__point')).toHaveLength(3);
    expect(dialog()?.querySelector('.u-carousel__slide.is-active img')?.getAttribute('alt')).toBe(
      'A',
    );
  });

  it('关闭时内部轮播实例为空', () => {
    const wrapper = mountViewer({ props: { images, open: false } });
    const exposed = wrapper.vm as unknown as { subComponents: { carousel: unknown } };
    expect(exposed.subComponents.carousel).toBeNull();
  });
});
