<script lang="ts">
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
   * @default true
   * @en Whether clicking the backdrop closes the viewer.
   */
  closeOnBackdrop?: boolean;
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
import { useUiloConfig } from '@uilo/kit-config';
import { useScrollLock, useZIndex } from '@uilo/kit-overlay';
import { useControllableState } from '@uilo/kit-use-controllable-state';
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';

const props = withDefaults(defineProps<Props>(), {
  zoom: true,
  rotate: true,
  indicators: 'point',
  closeOnBackdrop: true,
});
const emit = defineEmits<Emits>();

const config = useUiloConfig();
const labels = computed(() => config.value.locale.imageViewer);
const dialogRef = ref<HTMLElement | null>(null);
const scale = ref(1);
const rotation = ref(0);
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
const active = computed(() => list.value[current.value]);

const normalizeIndex = (index: number): number => {
  if (list.value.length === 0) return 0;
  return ((index % list.value.length) + list.value.length) % list.value.length;
};

const go = (step: number): void => {
  if (list.value.length < 2) return;
  setCurrent(normalizeIndex(current.value + step));
  resetTransform();
};

const resetTransform = (): void => {
  scale.value = 1;
  rotation.value = 0;
};

const zoomBy = (step: number): void => {
  if (!props.zoom) return;
  scale.value = Math.min(3, Math.max(0.5, Number((scale.value + step).toFixed(2))));
};

const rotateBy = (): void => {
  if (!props.rotate) return;
  rotation.value = (rotation.value + 90) % 360;
};

const close = (): void => {
  setOpen(false);
};

const onBackdrop = (): void => {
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

watch(openState, (open) => {
  if (open) {
    previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    resetTransform();
    void nextTick(() => dialogRef.value?.focus());
  } else {
    previousFocus?.focus();
    previousFocus = null;
  }
});

watch(
  () => props.index,
  () => resetTransform(),
);

onBeforeUnmount(() => {
  previousFocus?.focus();
  previousFocus = null;
});
</script>

<template>
  <Teleport to="body">
    <div
      v-if="openState"
      ref="dialogRef"
      class="u-image-viewer"
      :style="zIndex === undefined ? undefined : { zIndex }"
      role="dialog"
      aria-modal="true"
      :aria-label="labels.close"
      tabindex="-1"
      @keydown="onKeydown"
      @click.self="onBackdrop"
    >
      <button type="button" class="u-image-viewer__close" :aria-label="labels.close" @click="close">
        ×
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
      <img
        v-if="active"
        class="u-image-viewer__img"
        :src="active.src"
        :alt="active.alt"
        :style="{ transform: `scale(${scale}) rotate(${rotation}deg)` }"
        @wheel.prevent="onWheel"
      />
      <button
        v-if="list.length > 1"
        type="button"
        class="u-image-viewer__nav u-image-viewer__nav--next"
        :aria-label="labels.next"
        @click="go(1)"
      >
        ›
      </button>
      <div class="u-image-viewer__toolbar">
        <button v-if="zoom" type="button" :aria-label="labels.zoomIn" @click="zoomBy(0.25)">
          +
        </button>
        <button v-if="zoom" type="button" :aria-label="labels.zoomOut" @click="zoomBy(-0.25)">
          −
        </button>
        <button v-if="rotate" type="button" :aria-label="labels.rotate" @click="rotateBy">⟳</button>
        <button type="button" :aria-label="labels.reset" @click="resetTransform">↺</button>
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
            @click="setCurrent(itemIndex)"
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
  background: rgb(0 0 0 / 88%);
}

.u-image-viewer:focus {
  outline: none;
}

.u-image-viewer__img {
  max-width: min(92vw, 1280px);
  max-height: 86vh;
  object-fit: contain;
  transition: transform 200ms ease;
}

.u-image-viewer__close,
.u-image-viewer__nav {
  position: absolute;
  padding: var(--uilo-space-2);
  color: var(--uilo-color-text-inverse);
  font-size: var(--uilo-font-size-24);
  cursor: pointer;
  background: rgb(255 255 255 / 12%);
  border: 0;
  border-radius: var(--uilo-radius-full);
}

.u-image-viewer__close {
  top: var(--uilo-space-4);
  right: var(--uilo-space-4);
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
  gap: var(--uilo-space-2);
  transform: translateX(-50%);
}

.u-image-viewer__toolbar button {
  padding: var(--uilo-space-1) var(--uilo-space-3);
  color: var(--uilo-color-text-inverse);
  font-size: var(--uilo-font-size-16);
  cursor: pointer;
  background: rgb(255 255 255 / 12%);
  border: 0;
  border-radius: var(--uilo-radius-md);
}

.u-image-viewer__indicators {
  position: absolute;
  bottom: var(--uilo-space-2);
  display: flex;
  gap: var(--uilo-space-1);
  color: var(--uilo-color-text-inverse);
  font-family: var(--uilo-font-sans);
  font-size: var(--uilo-font-size-12);
}

.u-image-viewer__point {
  width: 6px;
  height: 6px;
  cursor: pointer;
  background: rgb(255 255 255 / 40%);
  border-radius: var(--uilo-radius-full);
}

.u-image-viewer__point.is-active {
  background: #fff;
}

@media (width <= 480px) {
  .u-image-viewer__img {
    max-width: 96vw;
  }

  .u-image-viewer__nav {
    display: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .u-image-viewer__img {
    transition: none;
  }
}
</style>
