<script setup lang="ts">
import { UImageViewer } from '@uilo/kit-image-viewer';

const images = [
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%235E6AD2'/%3E%3C/svg%3E",
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Crect width='320' height='180' fill='%238B5CF6'/%3E%3C/svg%3E",
];
</script>

<template>
  <div class="gallery-demo">
    <UImageViewer inline open :images="images" indicators="number" />
  </div>
</template>

<style scoped>
.gallery-demo {
  box-sizing: border-box;
  width: calc(200 * var(--uilo-unit));
  height: calc(110 * var(--uilo-unit));
  overflow: hidden;
  border-radius: var(--uilo-radius-lg);
}
</style>
