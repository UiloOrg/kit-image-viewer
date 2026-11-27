<script lang="ts">
import type { CarouselEmits, CarouselExpose, CarouselProps } from '@uilo/kit-carousel';
import type { EventHandlers } from '@uilo/kit-sub-components';

/**
 * 内部轮播配置。
 * @en Internal carousel configuration.
 */
export interface ImageViewerCarouselPart {
  /**
   * 轮播 props；`items`、`index`、`indicators`、`arrows` 由查看器接管。
   * @en Carousel props; `items`, `index`, `indicators`, and `arrows` are controlled by the viewer.
   */
  props?: Partial<CarouselProps>;
  /**
   * 轮播事件。
   * @en Carousel events.
   */
  events?: EventHandlers<CarouselEmits>;
}

/**
 * 内部组件配置。
 * @en Internal component configuration.
 */
export interface SubComponents {
  /**
   * 内部轮播。
   * @en Internal carousel.
   */
  carousel?: ImageViewerCarouselPart;
}

/** 查看器图片：地址或带替代文本的对象。
 * @en Viewer image: a URL or an object with alt text. */
export type ViewerImage = string | { src: string; alt?: string };

/** 指示器形态。
 * @en Indicator type. */
export type ImageViewerIndicators = 'point' | 'number' | 'none';

/** 图片查看器属性。
 * @en ImageViewer props. */
export interface Props {
  /** 图片列表。
   * @en Image list. */
  images: ViewerImage[];
  /** 当前索引。
   * @en Current index. */
  index?: number;
  /** 是否打开。
   * @en Whether the viewer is open. */
  open?: boolean;
  /**
   * 是否允许缩放。
   * @default true
   * @en Whether zooming is enabled.
   */
  zoom?: boolean;
  /**
   * 是否允许旋转。
   * @default true
   * @en Whether rotating is enabled.
   */
  rotate?: boolean;
  /**
   * 指示器形态。
   * @default 'point'
   * @en Indicator type.
   */
  indicators?: ImageViewerIndicators;
  /**
   * 点击背景是否关闭。
   * @default false
   * @en Whether clicking the backdrop closes the viewer.
   */
  closeOnBackdrop?: boolean;
  /** 内部组件配置。
   * @en Internal component configuration. */
  subComponents?: SubComponents;
}

/** 图片查看器实例方法。
 * @en ImageViewer exposed methods. */
export interface Expose {
  /** 根元素。
   * @en Root element. */
  root: HTMLElement | null;
  /** 内部组件实例。
   * @en Internal component instances. */
  subComponents: { carousel: CarouselExpose | null };
  /** 前进或后退指定步数。
   * @en Move by the given number of slides. */
  next: (step?: number) => void;
  /** 上一张。
   * @en Go to the previous slide. */
  prev: () => void;
  /** 跳到指定索引。
   * @en Jump to a specific index. */
  jump: (index: number) => void;
  /** 关闭查看器。
   * @en Close the viewer. */
  close: () => void;
}

/** 图片查看器事件。
 * @en ImageViewer events. */
export interface Emits {
  /** 打开状态变化。
   * @en Emitted when the open state changes. */
  'update:open': [open: boolean];
  /** 索引变化。
   * @en Emitted when the index changes. */
  'update:index': [index: number];
  /** 关闭。
   * @en Emitted when closed. */
  close: [];
  /** 图片切换。
   * @en Emitted when the image changes. */
  change: [index: number];
}
</script>

<script setup lang="ts">
import { UCarousel } from '@uilo/kit-carousel';
import { useUiloConfig } from '@uilo/kit-config';
import { useScrollLock, useZIndex } from '@uilo/kit-overlay';
import { mergeSubEvents, mergeSubProps } from '@uilo/kit-sub-components';
import { useControllableState } from '@uilo/kit-use-controllable-state';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';

import type { CarouselItem } from '@uilo/kit-carousel';

const props = withDefaults(defineProps<Props>(), {
  zoom: true,
  rotate: true,
  indicators: 'point',
  closeOnBackdrop: false,
  subComponents: () => ({}),
});
const emit = defineEmits<Emits>();

const config = useUiloConfig();
const labels = computed(() => config.value.locale.imageViewer);
const dialogRef = ref<HTMLElement | null>(null);
const carouselRef = ref<CarouselExpose | null>(null);
const scale = ref(1);
const rotation = ref(0);
const offset = ref({ x: 0, y: 0 });
const panning = ref(false);
let previousFocus: HTMLElement | null = null;

const { state: current, setState: setCurrent } = useControllableState<number>({
  value: computed(() => props.index),
  defaultValue: 0,
  onChange: (index) => {
    emit('update:index', index);
    emit('change', index);
  },
});

const { state: openState, setState: setOpen } = useControllableState<boolean>({
  value: computed(() => props.open),
  defaultValue: false,
  onChange: (value) => {
    emit('update:open', value);
    if (!value) emit('close');
  },
});

useScrollLock(computed(() => openState.value));
const zIndex = useZIndex(
  'modal',
  computed(() => openState.value),
);

const list = computed<{ src: string; alt?: string }[]>(() =>
  props.images.map((image: ViewerImage) =>
    typeof image === 'string' ? { src: image } : { src: image.src, alt: image.alt },
  ),
);

const itemSrc = (item: CarouselItem): string => (typeof item === 'string' ? item : item.src);
const itemAlt = (item: CarouselItem): string | undefined =>
  typeof item === 'string' ? undefined : item.alt;

const normalizeIndex = (index: number): number => {
  if (list.value.length === 0) return 0;
  return ((index % list.value.length) + list.value.length) % list.value.length;
};

const go = (step: number): void => {
  if (list.value.length < 2) return;
  carouselRef.value?.next(step);
};

const jumpTo = (index: number): void => {
  carouselRef.value?.jump(index);
};

const onCarouselIndex = (index: number): void => {
  setCurrent(normalizeIndex(index));
};

const carouselProps = computed<CarouselProps>(() => {
  const inner = props.subComponents?.carousel?.props ?? {};
  return mergeSubProps(inner, {
    items: list.value,
    index: current.value,
    indicators: 'none',
    arrows: false,
    touchable: scale.value <= 1 ? (inner.touchable ?? true) : false,
  });
});

const carouselEvents = computed(() =>
  mergeSubEvents(props.subComponents?.carousel?.events, {
    'update:index': (index: number) => onCarouselIndex(index),
  }),
);

const resetTransform = (): void => {
  scale.value = 1;
  rotation.value = 0;
  offset.value = { x: 0, y: 0 };
  panStart = null;
  panning.value = false;
  panMoved = false;
};

const zoomBy = (step: number): void => {
  if (!props.zoom) return;
  scale.value = Math.min(3, Math.max(0.5, Number((scale.value + step).toFixed(2))));
  if (scale.value <= 1) offset.value = { x: 0, y: 0 };
};

const rotateBy = (): void => {
  if (!props.rotate) return;
  rotation.value = (rotation.value + 90) % 360;
};

const close = (): void => {
  setOpen(false);
};

let suppressClick = false;

const onBackdrop = (event: MouseEvent): void => {
  if (suppressClick) {
    suppressClick = false;
    return;
  }
  const target = event.target as Element | null;
  if (target?.closest?.('.u-image-viewer__img, button')) return;
  if (props.closeOnBackdrop) close();
};

const onKeydown = (event: KeyboardEvent): void => {
  event.stopPropagation();
  if (event.key === 'Escape') close();
  else if (event.key === 'ArrowLeft') go(-1);
  else if (event.key === 'ArrowRight') go(1);
  else if (event.key === '+' || event.key === '=') zoomBy(0.25);
  else if (event.key === '-') zoomBy(-0.25);
};

const onWheel = (event: WheelEvent): void => {
  zoomBy(event.deltaY > 0 ? -0.25 : 0.25);
};

const pointers = new Map<number, { x: number; y: number }>();
let pinchStart: { distance: number; scale: number } | null = null;
let panStart: { x: number; y: number; offsetX: number; offsetY: number; id: number } | null = null;
let panMoved = false;

const pointerDistance = (): number => {
  const [first, second] = [...pointers.values()];
  if (!first || !second) return 0;
  return Math.hypot(first.x - second.x, first.y - second.y);
};

const onPointerDown = (event: PointerEvent): void => {
  suppressClick = false;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if ((event.target as Element | null)?.closest?.('button')) return;
  if (pointers.size === 2 && props.zoom) {
    panStart = null;
    panning.value = false;
    pinchStart = { distance: pointerDistance(), scale: scale.value };
    return;
  }
  if (pointers.size === 1 && scale.value > 1 && props.zoom) {
    suppressClick = false;
    panMoved = false;
    panStart = {
      x: event.clientX,
      y: event.clientY,
      offsetX: offset.value.x,
      offsetY: offset.value.y,
      id: event.pointerId,
    };
    panning.value = true;
    try {
      (event.currentTarget as Element | null)?.setPointerCapture?.(event.pointerId);
    } catch {
      // 合成事件没有活动指针时忽略
    }
  }
};

const updatePan = (event: PointerEvent): boolean => {
  if (!panStart || event.pointerId !== panStart.id || pointers.size !== 1) return false;
  const dx = event.clientX - panStart.x;
  const dy = event.clientY - panStart.y;
  if (Math.abs(dx) > 4 || Math.abs(dy) > 4) panMoved = true;
  offset.value = { x: panStart.offsetX + dx, y: panStart.offsetY + dy };
  return true;
};

const updatePinch = (): void => {
  if (!pinchStart || pointers.size < 2 || !props.zoom) return;
  const distance = pointerDistance();
  if (pinchStart.distance <= 0 || distance <= 0) return;
  const next = pinchStart.scale * (distance / pinchStart.distance);
  scale.value = Math.min(3, Math.max(0.5, Number(next.toFixed(2))));
  if (scale.value <= 1) offset.value = { x: 0, y: 0 };
};

const onPointerMove = (event: PointerEvent): void => {
  if (!pointers.has(event.pointerId)) return;
  pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
  if (updatePan(event)) return;
  updatePinch();
};

const stopPan = (): void => {
  panStart = null;
  panning.value = false;
  if (panMoved) {
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    }, 0);
  }
  panMoved = false;
};

const endPointer = (event: PointerEvent): void => {
  pointers.delete(event.pointerId);
  if (pointers.size < 2) pinchStart = null;
  if (panStart?.id === event.pointerId) stopPan();
};

const onPointerUp = endPointer;
const onPointerCancel = endPointer;

watch(openState, (open) => {
  if (open) {
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetTransform();
    void nextTick(() => dialogRef.value?.focus());
  } else {
    pointers.clear();
    pinchStart = null;
    previousFocus?.focus();
    previousFocus = null;
  }
});

watch(current, () => resetTransform());

onBeforeUnmount(() => {
  previousFocus?.focus();
  previousFocus = null;
});

defineExpose({
  get root(): HTMLElement | null {
    return dialogRef.value;
  },
  get subComponents() {
    return { carousel: carouselRef.value };
  },
  next: (step = 1) => go(step),
  prev: () => go(-1),
  jump: jumpTo,
  close: () => setOpen(false),
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="openState"
      ref="dialogRef"
      class="u-image-viewer"
      :class="{ 'is-zoomed': scale > 1, 'is-panning': panning }"
      :style="zIndex === undefined ? undefined : { zIndex }"
      role="dialog"
      aria-modal="true"
      :aria-label="labels.close"
      tabindex="-1"
      @keydown="onKeydown"
      @click="onBackdrop"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
    >
      <button type="button" class="u-image-viewer__close" :aria-label="labels.close" @click="close">
        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <button
        v-if="list.length > 1"
        type="button"
        class="u-image-viewer__nav u-image-viewer__nav--prev"
        :aria-label="labels.prev"
        @click="go(-1)"
      >
        ‹
      </button>
      <UCarousel
        ref="carouselRef"
        class="u-image-viewer__carousel"
        v-bind="carouselProps"
        v-on="carouselEvents"
      >
        <template #item="{ item, active }">
          <div class="u-image-viewer__stage">
            <img
              class="u-image-viewer__img"
              :src="itemSrc(item)"
              :alt="itemAlt(item)"
              draggable="false"
              :style="
                active
                  ? {
                      transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale}) rotate(${rotation}deg)`,
                    }
                  : undefined
              "
              @wheel.prevent="onWheel"
            />
          </div>
        </template>
      </UCarousel>
      <button
        v-if="list.length > 1"
        type="button"
        class="u-image-viewer__nav u-image-viewer__nav--next"
        :aria-label="labels.next"
        @click="go(1)"
      >
        ›
      </button>
      <div v-if="zoom || rotate" class="u-image-viewer__toolbar">
        <button
          v-if="zoom"
          type="button"
          :aria-label="labels.zoomIn"
          :disabled="scale >= 3"
          @click="zoomBy(0.25)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="11" cy="11" r="7" />
            <path d="M11 8v6M8 11h6M20 20l-3.6-3.6" />
          </svg>
        </button>
        <button
          v-if="zoom"
          type="button"
          :aria-label="labels.zoomOut"
          :disabled="scale <= 0.5"
          @click="zoomBy(-0.25)"
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="11" cy="11" r="7" />
            <path d="M8 11h6M20 20l-3.6-3.6" />
          </svg>
        </button>
        <button v-if="rotate" type="button" :aria-label="labels.rotate" @click="rotateBy">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M20 12a8 8 0 1 1-2.34-5.66" />
            <path d="M20 4v6h-6" />
          </svg>
        </button>
        <button type="button" :aria-label="labels.reset" @click="resetTransform">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M9 14 4 9l5-5" />
            <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
          </svg>
        </button>
      </div>
      <div v-if="indicators !== 'none' && list.length > 1" class="u-image-viewer__indicators">
        <template v-if="indicators === 'number'">
          <span>{{ current + 1 }} / {{ list.length }}</span>
        </template>
        <template v-else>
          <span
            v-for="(image, itemIndex) in list"
            :key="image.src"
            class="u-image-viewer__point"
            :class="{ 'is-active': itemIndex === current }"
            @click="jumpTo(itemIndex)"
          />
        </template>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.u-image-viewer {
  position: fixed;
  inset: 0;
  z-index: var(--uilo-z-modal, 3000);
  display: flex;
  align-items: center;
  justify-content: center;
  touch-action: none;
  overscroll-behavior: none;
  background: var(--uilo-color-media-backdrop);
}

.u-image-viewer.is-panning {
  user-select: none;
}

.u-image-viewer.is-zoomed .u-image-viewer__img {
  cursor: grab;
}

.u-image-viewer.is-panning .u-image-viewer__img {
  cursor: grabbing;
}

.u-image-viewer:focus {
  outline: none;
}

.u-image-viewer__carousel {
  width: 100%;
  height: 100%;
  background: transparent;
  border-radius: 0;
  touch-action: none;
}

.u-image-viewer__carousel :deep(.u-carousel__viewport),
.u-image-viewer__carousel :deep(.u-carousel__slide) {
  height: 100%;
}

.u-image-viewer__stage {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

.u-image-viewer__img {
  max-width: min(92vw, var(--uilo-media-image-max-width));
  max-height: 86vh;
  object-fit: contain;
  transition: transform var(--uilo-duration-normal) var(--uilo-ease-out);
}

.u-image-viewer__close,
.u-image-viewer__nav {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: var(--uilo-control-height-touch);
  height: var(--uilo-control-height-touch);
  padding: 0;
  color: var(--uilo-color-media-fg);
  font-size: var(--uilo-font-size-24);
  line-height: var(--uilo-line-height-none);
  cursor: pointer;
  background: var(--uilo-color-media-control-bg);
  border: 1px solid var(--uilo-color-media-control-border);
  border-radius: var(--uilo-radius-full);
  box-shadow: var(--uilo-shadow-md);
  transition:
    background var(--uilo-duration-fast) var(--uilo-ease-out),
    border-color var(--uilo-duration-fast) var(--uilo-ease-out);
}

.u-image-viewer__close:hover,
.u-image-viewer__nav:hover {
  background: var(--uilo-color-media-control-bg-hover);
  border-color: var(--uilo-color-media-control-border-hover);
}

.u-image-viewer__close:focus-visible,
.u-image-viewer__nav:focus-visible,
.u-image-viewer__toolbar button:focus-visible {
  outline: var(--uilo-focus-ring-width) solid var(--uilo-color-media-fg);
  outline-offset: var(--uilo-focus-ring-offset);
}

.u-image-viewer__close {
  top: max(var(--uilo-space-4), env(safe-area-inset-top));
  right: max(var(--uilo-space-4), env(safe-area-inset-right));
}

.u-image-viewer__close svg {
  width: var(--uilo-icon-size-20);
  height: var(--uilo-icon-size-20);
}

.u-image-viewer__close path {
  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-width: 2;
}

.u-image-viewer__nav {
  top: 50%;
  transform: translateY(-50%);
}

.u-image-viewer__nav--prev {
  left: var(--uilo-space-4);
}

.u-image-viewer__nav--next {
  right: var(--uilo-space-4);
}

.u-image-viewer__toolbar {
  position: absolute;
  bottom: var(--uilo-space-6);
  left: 50%;
  display: flex;
  gap: var(--uilo-space-1);
  padding: var(--uilo-space-1);
  background: var(--uilo-color-media-toolbar-bg);
  border: 1px solid var(--uilo-color-media-control-border);
  border-radius: var(--uilo-radius-full);
  box-shadow: var(--uilo-shadow-md);
  transform: translateX(-50%);
}

.u-image-viewer__toolbar button {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--uilo-media-control-size);
  height: var(--uilo-media-control-size);
  padding: 0;
  color: var(--uilo-color-media-fg);
  cursor: pointer;
  background: transparent;
  border: 0;
  border-radius: var(--uilo-radius-full);
  transition: background var(--uilo-duration-fast) var(--uilo-ease-out);
}

.u-image-viewer__toolbar button:hover {
  background: var(--uilo-color-media-control-bg);
}

.u-image-viewer__toolbar button:disabled {
  cursor: default;
  opacity: 0.4;
  pointer-events: none;
}

.u-image-viewer__toolbar svg {
  width: var(--uilo-icon-size-20);
  height: var(--uilo-icon-size-20);
}

.u-image-viewer__toolbar path,
.u-image-viewer__toolbar circle {
  fill: none;
  stroke: currentcolor;
  stroke-linecap: round;
  stroke-width: 2;
}

.u-image-viewer__indicators {
  position: absolute;
  bottom: var(--uilo-space-2);
  display: flex;
  gap: var(--uilo-space-1);
  color: var(--uilo-color-media-fg);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
}

.u-image-viewer__point {
  width: var(--uilo-media-dot-size);
  height: var(--uilo-media-dot-size);
  cursor: pointer;
  background: var(--uilo-color-media-fg-muted);
  border-radius: var(--uilo-radius-full);
}

.u-image-viewer__point.is-active {
  background: var(--uilo-color-media-fg);
}

@media (width <= 480px) {
  .u-image-viewer__img {
    max-width: 96vw;
  }

  .u-image-viewer__nav {
    display: none;
  }

  .u-image-viewer__toolbar {
    bottom: var(--uilo-space-4);
  }

  .u-image-viewer__toolbar button {
    width: var(--uilo-media-control-size-sm);
    height: var(--uilo-media-control-size-sm);
  }
}

@media (prefers-reduced-motion: reduce) {
  .u-image-viewer__img,
  .u-image-viewer__close,
  .u-image-viewer__nav,
  .u-image-viewer__toolbar button {
    transition: none;
  }
}
</style>
