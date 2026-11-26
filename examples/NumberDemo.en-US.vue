<script setup lang="ts">
import { UButton } from '@uilo/kit-button';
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
  { src: cover('#0EA5E9', '#22C55E', '01'), alt: 'Lake cover' },
  { src: cover('#F43F5E', '#F59E0B', '02'), alt: 'Coral cover' },
  { src: cover('#6366F1', '#8B5CF6', '03'), alt: 'Indigo cover' },
];
const open = ref(false);
const current = ref(1);
const closed = ref(false);

const onChange = (index: number): void => {
  current.value = index + 1;
  closed.value = false;
};

const onClose = (): void => {
  closed.value = true;
};
</script>

<template>
  <div class="viewer-number">
    <div class="viewer-number__bar">
      <UButton @click="open = true">Open viewer</UButton>
      <span class="viewer-number__status">
        Image {{ current }} / {{ images.length }}
        <template v-if="closed">· closed</template>
      </span>
    </div>
    <UImageViewer
      v-model:open="open"
      :images="images"
      indicators="number"
      @change="onChange"
      @close="onClose"
    />
  </div>
</template>

<style scoped>
.viewer-number {
  display: grid;
  gap: var(--uilo-space-2);
}

.viewer-number__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--uilo-space-3);
}

.viewer-number__status {
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
}
</style>
