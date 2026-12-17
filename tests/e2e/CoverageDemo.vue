<script setup lang="ts">
import { ref } from 'vue';

import {
  UImageViewer,
  type ImageViewerExpose,
  type ImageViewerSubComponents,
} from '@uilo/kit-image-viewer';

const cover = (from: string, to: string, label: string): string =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640">` +
      `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
      `<stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/>` +
      `</linearGradient></defs>` +
      `<rect width="960" height="640" fill="url(#g)"/>` +
      `<text x="72" y="556" fill="rgba(255,255,255,0.9)" font-family="system-ui,sans-serif" font-size="120" font-weight="700">${label}</text>` +
      `</svg>`,
  )}`;

const images = [
  { src: cover('#0EA5E9', '#22C55E', '01'), alt: '湖蓝封面' },
  cover('#F43F5E', '#F59E0B', '02'),
  { src: cover('#6366F1', '#8B5CF6', '03'), alt: '靛蓝封面' },
];
const singleImages = [{ src: cover('#111827', '#4F7CFF', '01'), alt: '单图封面' }];

const events = ref<string[]>([]);
const record = (name: string): void => {
  events.value.push(name);
};
const clearLog = (): void => {
  events.value = [];
};

const mainOpen = ref(false);
const mainIndex = ref(0);
const setMainOpen = (value: boolean): void => {
  mainOpen.value = value;
  record(`open:${value}`);
};
const setMainIndex = (value: number): void => {
  mainIndex.value = value;
  record(`update-index:${value}`);
};
const onChange = (value: number): void => {
  record(`change:${value}`);
};
const onClose = (): void => {
  record('close');
};
const subComponents: ImageViewerSubComponents = {
  carousel: {
    props: { duration: 120 },
    events: {
      change: (index: number) => record(`carousel-change:${index}`),
    },
  },
};

const singleOpen = ref(false);
const setSingleOpen = (value: boolean): void => {
  singleOpen.value = value;
  record(`single-open:${value}`);
};

const inlineOpen = ref(true);
const inlineIndex = ref(0);
const setInlineOpen = (value: boolean): void => {
  inlineOpen.value = value;
  record(`inline-open:${value}`);
};
const setInlineIndex = (value: number): void => {
  inlineIndex.value = value;
  record(`inline-index:${value}`);
};
const inlineViewer = ref<ImageViewerExpose | null>(null);
const emptyViewer = ref<ImageViewerExpose | null>(null);
const exposeRoot = ref('none');
const exposeCarousel = ref('none');
const readExpose = (): void => {
  const current = inlineViewer.value;
  exposeRoot.value = current?.root ? 'root' : 'none';
  exposeCarousel.value = current?.subComponents.carousel ? 'carousel' : 'none';
  record('expose');
};
const jumpInline = (): void => {
  inlineViewer.value?.jump(1);
};
const nextInline = (): void => {
  inlineViewer.value?.next();
};
const prevInline = (): void => {
  inlineViewer.value?.prev();
};
const closeInline = (): void => {
  inlineViewer.value?.close();
};
const jumpEmpty = (): void => {
  emptyViewer.value?.jump(0);
};

const mounted = ref(true);
const unmountOpen = ref(false);
const setUnmountOpen = (value: boolean): void => {
  unmountOpen.value = value;
  record(`unmount-open:${value}`);
};
const unmountNow = (): void => {
  mounted.value = false;
};
</script>

<template>
  <section id="coverage" class="cov-viewers">
    <div class="cov-controls">
      <button id="cov-open-main" type="button" @click="setMainOpen(true)">打开主查看器</button>
      <button id="cov-open-single" type="button" @click="setSingleOpen(true)">
        打开单图查看器
      </button>
      <button id="cov-open-unmount" type="button" @click="setUnmountOpen(true)">
        打开卸载查看器
      </button>
      <button id="cov-clear-log" type="button" @click="clearLog">清空日志</button>
      <button
        v-if="unmountOpen"
        id="cov-unmount"
        type="button"
        class="cov-above"
        @click="unmountNow"
      >
        卸载查看器
      </button>
    </div>
    <pre id="cov-log">{{ events.join('|') }}</pre>

    <div id="cov-inline-box" class="cov-inline-box">
      <UImageViewer
        ref="inlineViewer"
        inline
        :open="inlineOpen"
        :index="inlineIndex"
        :images="images"
        indicators="number"
        @update:open="setInlineOpen"
        @update:index="setInlineIndex"
        @change="onChange"
        @close="onClose"
      />
    </div>
    <div class="cov-controls">
      <button id="cov-read-expose" type="button" @click="readExpose">读取实例</button>
      <span id="cov-expose-root">{{ exposeRoot }}</span>
      <span id="cov-expose-carousel">{{ exposeCarousel }}</span>
      <button id="cov-expose-jump" type="button" @click="jumpInline">实例跳转</button>
      <button id="cov-expose-next" type="button" @click="nextInline">实例下一张</button>
      <button id="cov-expose-prev" type="button" @click="prevInline">实例上一张</button>
      <button id="cov-expose-close" type="button" @click="closeInline">实例关闭</button>
    </div>

    <div id="cov-inline-empty-box" class="cov-inline-box">
      <UImageViewer ref="emptyViewer" inline :images="[]" @change="onChange" />
    </div>
    <button id="cov-empty-jump" type="button" @click="jumpEmpty">空图跳转</button>

    <div v-if="mounted" id="cov-unmount-host">
      <UImageViewer :open="unmountOpen" :images="images" @update:open="setUnmountOpen" />
    </div>

    <UImageViewer
      :open="mainOpen"
      :index="mainIndex"
      :images="images"
      indicators="point"
      :close-on-backdrop="true"
      :sub-components="subComponents"
      @update:open="setMainOpen"
      @update:index="setMainIndex"
      @change="onChange"
      @close="onClose"
    />
    <UImageViewer
      :open="singleOpen"
      :images="singleImages"
      indicators="none"
      :zoom="false"
      :rotate="false"
      :wheel="false"
      :close-on-escape="false"
      @update:open="setSingleOpen"
    />
  </section>
</template>

<style scoped>
.cov-viewers {
  display: grid;
  gap: var(--uilo-space-3);
  padding: var(--uilo-space-4);
}

.cov-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--uilo-space-2);
}

.cov-inline-box {
  width: calc(320 * var(--uilo-unit));
  height: calc(180 * var(--uilo-unit));
  overflow: hidden;
  border-radius: var(--uilo-radius-md);
}

.cov-above {
  position: fixed;
  bottom: var(--uilo-space-3);
  left: var(--uilo-space-3);
  z-index: var(--uilo-z-feedback);
}
</style>
