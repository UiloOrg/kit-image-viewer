<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://uiloorg.github.io/kit/brand/uilo-kit-lockup-dark.svg" />
    <img src="https://uiloorg.github.io/kit/brand/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UImageViewer Image viewer

English | [简体中文](https://github.com/UiloOrg/kit-image-viewer/blob/main/README.zh-CN.md)

Fullscreen image viewer with pinch and wheel zoom, rotate, swipe and keyboard navigation, dot/number indicators, Escape close, focus trap and restore, inline preview and reduced-motion support.

- Category: Overlay
- Repository: [UiloOrg/kit-image-viewer](https://github.com/UiloOrg/kit-image-viewer)
- Documentation: [uiloorg.github.io/kit/components/image-viewer](https://uiloorg.github.io/kit/components/image-viewer)

## Install

```bash
pnpm add @uilo/kit-image-viewer
```

## Usage

```ts
import { UImageViewer } from '@uilo/kit-image-viewer';
```

## Examples

### Basic viewer

```vue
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

.viewer-hint {
  margin: 0;
  color: var(--uilo-color-text-muted);
  font-size: var(--uilo-font-size-12);
}
</style>
```

### Number indicators and events

```vue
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
```

### Read-only and close control

```vue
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
```

## API

### Props

| Prop               | Type                    | Default   | Description                                                       |
| ------------------ | ----------------------- | --------- | ----------------------------------------------------------------- |
| `images`           | `ViewerImage[]`         | `—`       | Image list.                                                       |
| `index?`           | `number`                | `—`       | Current index.                                                    |
| `open?`            | `boolean`               | `—`       | Whether the viewer is open.                                       |
| `zoom?`            | `boolean`               | `true`    | Whether zooming is enabled.                                       |
| `rotate?`          | `boolean`               | `true`    | Whether rotating is enabled.                                      |
| `indicators?`      | `ImageViewerIndicators` | `'point'` | Indicator type.                                                   |
| `closeOnBackdrop?` | `boolean`               | `false`   | Whether clicking the backdrop closes the viewer.                  |
| `inline?`          | `boolean`               | `false`   | Render inline in the document flow for docs or embedded previews. |
| `closeOnEscape?`   | `boolean`               | `true`    | Whether Escape closes the viewer.                                 |
| `wheel?`           | `boolean`               | `true`    | Whether the mouse wheel zooms the image.                          |
| `focusTrap?`       | `boolean`               | `true`    | Whether to trap focus inside the modal viewer.                    |
| `minScale?`        | `number`                | `0.5`     | Minimum zoom scale.                                               |
| `maxScale?`        | `number`                | `3`       | Maximum zoom scale.                                               |
| `zoomStep?`        | `number`                | `0.25`    | Zoom step per action.                                             |
| `subComponents?`   | `SubComponents`         | `{}`      | Internal component configuration.                                 |

### Events

| Event          | Payload           | Description                          |
| -------------- | ----------------- | ------------------------------------ |
| `update:open`  | `[open: boolean]` | Emitted when the open state changes. |
| `update:index` | `[index: number]` | Emitted when the index changes.      |
| `close`        | `[]`              | Emitted when closed.                 |
| `change`       | `[index: number]` | Emitted when the image changes.      |

### Exposed API

| Method          | Type                                   | Description                         |
| --------------- | -------------------------------------- | ----------------------------------- |
| `root`          | `HTMLElement \| null`                  | Root element.                       |
| `subComponents` | `{ carousel: CarouselExpose \| null }` | Internal component instances.       |
| `next`          | `(step?: number) => void`              | Move by the given number of slides. |
| `prev`          | `() => void`                           | Go to the previous slide.           |
| `jump`          | `(index: number) => void`              | Jump to a specific index.           |
| `close`         | `() => void`                           | Close the viewer.                   |

### Type definitions

#### `ViewerImage`

Viewer image: a URL or an object with alt text.

```ts
string | { src: string; alt?: string }
```

#### `ImageViewerIndicators`

Indicator type.

```ts
'point' | 'number' | 'none';
```

#### `SubComponents`

Internal component configuration.

| Field       | Type                      | Default | Description        |
| ----------- | ------------------------- | ------- | ------------------ |
| `carousel?` | `ImageViewerCarouselPart` | `—`     | Internal carousel. |

#### `ImageViewerCarouselPart`

Internal carousel configuration.

| Field     | Type                           | Default | Description                                                                                |
| --------- | ------------------------------ | ------- | ------------------------------------------------------------------------------------------ |
| `props?`  | `Partial<CarouselProps>`       | `—`     | Carousel props; `items`, `index`, `indicators`, and `arrows` are controlled by the viewer. |
| `events?` | `EventHandlers<CarouselEmits>` | `—`     | Carousel events.                                                                           |

#### `EventHandlers`

```ts
{
  [K in keyof E]?: (...args: E[K] extends unknown[] ? E[K] : never) => void;
}
```
