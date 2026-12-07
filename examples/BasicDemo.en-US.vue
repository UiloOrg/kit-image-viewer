<script setup lang="ts">
import { UButton } from '@uilo/kit-button';
import { UImage } from '@uilo/kit-image';
import { ref } from 'vue';

import { UImageViewer } from '@uilo/kit-image-viewer';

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
  { src: cover('#4F7CFF', '#22C55E', '01'), alt: 'Blue cover' },
  { src: cover('#F59E0B', '#F43F5E', '02'), alt: 'Orange cover' },
  { src: cover('#8B5CF6', '#0EA5E9', '03'), alt: 'Purple cover' },
];
const index = ref(0);
const open = ref(false);

const show = (value: number): void => {
  index.value = value;
  open.value = true;
};
</script>

<template>
  <div class="viewer-basic">
    <div class="viewer-thumbs">
      <UButton
        v-for="(image, itemIndex) in images"
        :key="image.alt"
        variant="ghost"
        class="viewer-thumb"
        @click="show(itemIndex)"
      >
        <UImage class="viewer-thumb__image" :src="image.src" :alt="image.alt" fit="cover" />
        <span class="viewer-thumb__index">{{ itemIndex + 1 }}</span>
      </UButton>
    </div>
    <p class="viewer-hint">
      Click a cover to open the viewer; swipe, arrow keys and wheel zoom are supported.
    </p>
    <UImageViewer v-model:open="open" v-model:index="index" :images="images" indicators="point" />
  </div>
</template>

<style scoped>
.viewer-basic {
  display: grid;
  gap: var(--uilo-space-3);
}

.viewer-thumbs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--uilo-space-3);
  max-width: calc(520 * var(--uilo-unit));
}

.viewer-thumb {
  position: relative;
  display: block;
  width: 100%;
  height: auto;
  padding: 0;
  overflow: hidden;
  background: none;
  border: var(--uilo-size-1) solid var(--uilo-color-border-subtle);
  border-radius: var(--uilo-radius-md);
  white-space: normal;
}

.viewer-thumb__image {
  width: 100%;
  aspect-ratio: 3 / 2;
}

.viewer-thumb__index {
  position: absolute;
  right: var(--uilo-space-2);
  bottom: var(--uilo-space-2);
  padding: 0 var(--uilo-space-2);
  border-radius: var(--uilo-radius-full);
  background: var(--uilo-color-media-toolbar-bg);
  color: var(--uilo-color-media-fg);
  font-size: var(--uilo-font-size-12);
  line-height: var(--uilo-line-height-snug);
}

.viewer-thumb:hover {
  background: none;
  border-color: var(--uilo-color-border-strong);
}

.viewer-thumb:focus-visible {
  outline: var(--uilo-focus-ring-width) solid var(--uilo-color-focus-ring);
  outline-offset: var(--uilo-focus-ring-offset);
}

.viewer-hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
