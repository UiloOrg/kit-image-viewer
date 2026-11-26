# UImageViewer Image viewer

English | [简体中文](https://github.com/UiloOrg/kit-image-viewer/blob/main/README.zh-CN.md)

> Auto-generated. Edit TSDoc in the component `<script>` block, copy in `src/i18n/*.json`, or `uilo` in `package.json`, then run `pnpm docs:gen`.

Fullscreen image viewer with pinch and wheel zoom, rotate, swipe and keyboard navigation, dot/number indicators, Escape close and focus restore.

- Category：Overlay
- Since：0.1.0
- Repository：[UiloOrg/kit-image-viewer](https://github.com/UiloOrg/kit-image-viewer)

## Install

```bash
pnpm add @uilo/kit-image-viewer
```

## Usage

```vue
<script setup lang="ts">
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
      <button
        v-for="(image, itemIndex) in images"
        :key="image.alt"
        type="button"
        class="viewer-thumb"
        @click="show(itemIndex)"
      >
        <img :src="image.src" :alt="image.alt" />
        <span class="viewer-thumb__index">{{ itemIndex + 1 }}</span>
      </button>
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
  max-width: 520px;
}

.viewer-thumb {
  position: relative;
  padding: 0;
  overflow: hidden;
  background: none;
  border: 1px solid var(--uilo-color-border-subtle);
  border-radius: var(--uilo-radius-md);
  cursor: pointer;
}

.viewer-thumb img {
  display: block;
  width: 100%;
  aspect-ratio: 3 / 2;
  object-fit: cover;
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
```

## Examples

- `BasicDemo.en-US.vue`: Basic viewer
- `NumberDemo.en-US.vue`: Number indicators and events
- `OptionsDemo.en-US.vue`: Read-only and close control

## API

### Props

| Prop               | Type                    | Default   | Description                                      |
| ------------------ | ----------------------- | --------- | ------------------------------------------------ |
| `images`           | `ViewerImage[]`         | `—`       | Image list.                                      |
| `index?`           | `number`                | `—`       | Current index.                                   |
| `open?`            | `boolean`               | `—`       | Whether the viewer is open.                      |
| `zoom?`            | `boolean`               | `true`    | Whether zooming is enabled.                      |
| `rotate?`          | `boolean`               | `true`    | Whether rotating is enabled.                     |
| `indicators?`      | `ImageViewerIndicators` | `'point'` | Indicator type.                                  |
| `closeOnBackdrop?` | `boolean`               | `false`   | Whether clicking the backdrop closes the viewer. |
| `subComponents?`   | `SubComponents`         | `—`       | Internal component configuration.                |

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

内部组件配置。

| Field       | Type                      | Default | Description |
| ----------- | ------------------------- | ------- | ----------- |
| `carousel?` | `ImageViewerCarouselPart` | `—`     | 内部轮播。  |

#### `ImageViewerCarouselPart`

内部轮播配置。

| Field     | Type                           | Default | Description                                                         |
| --------- | ------------------------------ | ------- | ------------------------------------------------------------------- |
| `props?`  | `Partial<CarouselProps>`       | `—`     | 轮播 props；`items`、`index`、`indicators`、`arrows` 由查看器接管。 |
| `events?` | `EventHandlers<CarouselEmits>` | `—`     | 轮播事件。                                                          |
