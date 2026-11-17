<script setup lang="ts">
import { ref } from 'vue';

import { UImageViewer } from '@uilo/kit-image-viewer';

const images = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%231F2937'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%234F7CFF'/%3E%3C/svg%3E",
];
const open = ref(false);
</script>

<template>
  <div class="demo-gallery">
    <button type="button" class="demo-trigger" @click="open = true">View images</button>
    <UImageViewer v-model:open="open" :images="images" indicators="point" />
  </div>
</template>

<style scoped>
.demo-trigger {
  padding: var(--uilo-space-2) var(--uilo-space-3);
  color: var(--uilo-color-text-inverse);
  cursor: pointer;
  background: var(--uilo-color-action-primary);
  border: 0;
  border-radius: var(--uilo-radius-md);
}
</style>
