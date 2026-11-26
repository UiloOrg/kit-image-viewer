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

const single = { src: cover('#111827', '#4F7CFF', '01'), alt: '单图封面' };
const images = [
  { src: cover('#0EA5E9', '#22C55E', '01'), alt: '湖蓝封面' },
  { src: cover('#F43F5E', '#F59E0B', '02'), alt: '珊瑚封面' },
];
const singleOpen = ref(false);
const lockedOpen = ref(false);
const backdropOpen = ref(false);
</script>

<template>
  <div class="example-stack">
    <section class="demo-item">
      <h3 class="demo-item__title">单图只读</h3>
      <UButton @click="singleOpen = true">查看原图</UButton>
      <UImageViewer
        v-model:open="singleOpen"
        :images="[single]"
        :zoom="false"
        :rotate="false"
        indicators="none"
      />
      <p class="demo-note">单图不显示切换与指示器，并禁用缩放、旋转。</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">默认点击遮罩不关闭</h3>
      <UButton @click="lockedOpen = true">打开查看器</UButton>
      <UImageViewer v-model:open="lockedOpen" :images="images" indicators="point" />
      <p class="demo-note">默认行为：点击遮罩保持打开，使用右上角关闭按钮或 Esc。</p>
    </section>

    <section class="demo-item">
      <h3 class="demo-item__title">允许点击遮罩关闭</h3>
      <UButton @click="backdropOpen = true">打开查看器</UButton>
      <UImageViewer
        v-model:open="backdropOpen"
        :images="images"
        :close-on-backdrop="true"
        indicators="point"
      />
      <p class="demo-note">设置 close-on-backdrop 后，点击遮罩关闭。</p>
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
