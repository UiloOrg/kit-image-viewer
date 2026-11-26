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

const single = { src: cover('#111827', '#4F7CFF', '01'), alt: 'Single cover' };
const images = [
  { src: cover('#0EA5E9', '#22C55E', '01'), alt: 'Lake cover' },
  { src: cover('#F43F5E', '#F59E0B', '02'), alt: 'Coral cover' },
];
const singleOpen = ref(false);
const lockedOpen = ref(false);
const backdropOpen = ref(false);
</script>

<template>
  <div class="example-stack">
    <section class="demo-item">
      <h3 class="demo-item__title">Single image</h3>
      <UButton @click="singleOpen = true">View image</UButton>
      <UImageViewer
        v-model:open="singleOpen"
        :images="[single]"
        :zoom="false"
        :rotate="false"
        indicators="none"
      />
      <p class="demo-note">No navigation or indicators; zoom and rotate are disabled.</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">Backdrop stays open by default</h3>
      <UButton @click="lockedOpen = true">Open viewer</UButton>
      <UImageViewer v-model:open="lockedOpen" :images="images" indicators="point" />
      <p class="demo-note">Default behavior: clicking the backdrop keeps it open.</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">Close on backdrop</h3>
      <UButton @click="backdropOpen = true">Open viewer</UButton>
      <UImageViewer
        v-model:open="backdropOpen"
        :images="images"
        :close-on-backdrop="true"
        indicators="point"
      />
      <p class="demo-note">Set close-on-backdrop to close when clicking the backdrop.</p>
    </section>
  </div>
</template>

<style scoped>
.example-stack {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: var(--uilo-space-6);
}

.demo-item {
  display: grid;
  justify-items: start;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo-item__title {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
}

.demo-note {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
