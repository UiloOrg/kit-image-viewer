<script setup lang="ts">
import { ref } from 'vue';

import { UImageViewer } from '@uilo/kit-image-viewer';

const images = [
  {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%234F7CFF'/%3E%3C/svg%3E",
    alt: 'Blue cover',
  },
  {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%2322C55E'/%3E%3C/svg%3E",
    alt: 'Green cover',
  },
  {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%23F59E0B'/%3E%3C/svg%3E",
    alt: 'Amber cover',
  },
];

const open = ref(false);
const index = ref(0);
</script>

<template>
  <div class="demo-viewer">
    <button type="button" class="demo-trigger" @click="open = true">Open viewer</button>
    <p class="demo-hint">Esc closes, arrow keys navigate, +/- zooms.</p>
    <UImageViewer v-model:open="open" v-model:index="index" :images="images" indicators="number" />
  </div>
</template>

<style scoped>
.demo-viewer {
  display: flex;
  flex-direction: column;
  gap: var(--uilo-space-2);
  align-items: flex-start;
}

.demo-trigger {
  padding: var(--uilo-space-2) var(--uilo-space-3);
  color: var(--uilo-color-text-inverse);
  cursor: pointer;
  background: var(--uilo-color-action-primary);
  border: 0;
  border-radius: var(--uilo-radius-md);
}

.demo-hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
