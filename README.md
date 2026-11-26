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
    <section class="demo-item">
      <h3 class="demo-item__title">Open viewer</h3>
      <button type="button" class="demo-trigger" @click="open = true">Open viewer</button>
      <p class="demo-hint">Esc closes, arrow keys navigate, +/- zooms.</p>
      <UImageViewer
        v-model:open="open"
        v-model:index="index"
        :images="images"
        indicators="number"
      />
    </section>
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

.demo-item {
  display: grid;
  justify-items: start;
  flex: 1 1 100%;
  gap: var(--uilo-space-2);
  min-width: 0;
}

.demo-item__title {
  margin: 0;
  color: var(--uilo-color-text-secondary);
  font-size: var(--uilo-font-size-13);
  font-weight: var(--uilo-font-weight-medium);
}
</style>
```

## Examples

- `BasicDemo.en-US.vue`: Basic viewer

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
| `closeOnBackdrop?` | `boolean`               | `true`    | Whether clicking the backdrop closes the viewer. |

### Events

| Event          | Payload           | Description                          |
| -------------- | ----------------- | ------------------------------------ |
| `update:open`  | `[open: boolean]` | Emitted when the open state changes. |
| `update:index` | `[index: number]` | Emitted when the index changes.      |
| `close`        | `[]`              | Emitted when closed.                 |
| `change`       | `[index: number]` | Emitted when the image changes.      |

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
