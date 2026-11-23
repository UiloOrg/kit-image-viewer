<script setup lang="ts">
import { UButton } from '@uilo/kit-button';
import { ref } from 'vue';

import { UImageViewer } from '@uilo/kit-image-viewer';

const open = ref(false);
const images = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%235E6AD2'/%3E%3C/svg%3E",
];
</script>

<template>
  <div class="gallery-demo">
    <UButton @click="open = true">Open viewer</UButton
    ><UImageViewer v-model:open="open" :images="images" />
  </div>
</template>

<style scoped>
.gallery-demo {
  box-sizing: border-box;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: var(--uilo-space-2);
  width: 180px;
  padding: var(--uilo-space-3);
  border-radius: var(--uilo-radius-lg);
  background: var(--uilo-color-bg-surface);
  box-shadow: var(--uilo-shadow-sm);
}

.gallery-demo > * {
  flex-shrink: 0;
}

.row {
  display: flex;
  align-items: center;
  gap: var(--uilo-space-2);
}

.block {
  position: relative;
  width: 100%;
  height: 64px;
}

.media {
  width: 100%;
}

.bar {
  padding: var(--uilo-space-1) var(--uilo-space-2);
  border-radius: var(--uilo-radius-sm);
  background: var(--uilo-color-bg-subtle);
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-12);
}

.cell {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  border-radius: var(--uilo-radius-sm);
  background: var(--uilo-color-brand-100);
  color: var(--uilo-color-brand-700);
  font-size: var(--uilo-font-size-12);
}
</style>
