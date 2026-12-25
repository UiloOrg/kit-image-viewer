<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://uiloorg.github.io/kit/brand/uilo-kit-lockup-dark.svg" />
    <img src="https://uiloorg.github.io/kit/brand/uilo-kit-lockup.svg" alt="Uilo Kit" width="168" />
  </picture>
</p>

# UImageViewer 图片查看器

[English](https://github.com/UiloOrg/kit-image-viewer/blob/main/README.md) | 简体中文

全屏图片查看：双指/滚轮缩放、旋转、触摸滑动与方向键切换、点/数字指示器、Esc 关闭、焦点循环与焦点恢复，支持内联预览与减少动画偏好。

- 分类：浮层
- 仓库：[UiloOrg/kit-image-viewer](https://github.com/UiloOrg/kit-image-viewer)
- 文档：[uiloorg.github.io/kit/zh-CN/components/image-viewer](https://uiloorg.github.io/kit/zh-CN/components/image-viewer)

## 安装

```bash
pnpm add @uilo/kit-image-viewer
```

## 使用

```ts
import { UImageViewer } from '@uilo/kit-image-viewer';
```

## 示例

### 基础查看器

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
  { src: cover('#4F7CFF', '#22C55E', '01'), alt: '蓝色封面' },
  { src: cover('#F59E0B', '#F43F5E', '02'), alt: '橙色封面' },
  { src: cover('#8B5CF6', '#0EA5E9', '03'), alt: '紫色封面' },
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
    <p class="viewer-hint">点击封面打开查看器，支持滑动、方向键与滚轮缩放。</p>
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

### 数字指示器与事件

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
  { src: cover('#0EA5E9', '#22C55E', '01'), alt: '湖蓝封面' },
  { src: cover('#F43F5E', '#F59E0B', '02'), alt: '珊瑚封面' },
  { src: cover('#6366F1', '#8B5CF6', '03'), alt: '靛蓝封面' },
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
      <UButton @click="open = true">打开查看器</UButton>
      <span class="viewer-number__status">
        第 {{ current }} / {{ images.length }} 张
        <template v-if="closed">· 已关闭</template>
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

### 只读与关闭控制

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
```

## API

### 属性

| 属性               | 类型                    | 默认值    | 说明                                       |
| ------------------ | ----------------------- | --------- | ------------------------------------------ |
| `images`           | `ViewerImage[]`         | `—`       | 图片列表。                                 |
| `index?`           | `number`                | `—`       | 当前索引。                                 |
| `open?`            | `boolean`               | `—`       | 是否打开。                                 |
| `zoom?`            | `boolean`               | `true`    | 是否允许缩放。                             |
| `rotate?`          | `boolean`               | `true`    | 是否允许旋转。                             |
| `indicators?`      | `ImageViewerIndicators` | `'point'` | 指示器形态。                               |
| `closeOnBackdrop?` | `boolean`               | `false`   | 点击背景是否关闭。                         |
| `inline?`          | `boolean`               | `false`   | 内联渲染在文档流中，用于文档或嵌入式预览。 |
| `closeOnEscape?`   | `boolean`               | `true`    | 是否允许 Esc 关闭。                        |
| `wheel?`           | `boolean`               | `true`    | 是否允许滚轮缩放。                         |
| `focusTrap?`       | `boolean`               | `true`    | 模态模式下是否将焦点限制在查看器内。       |
| `minScale?`        | `number`                | `0.5`     | 最小缩放比例。                             |
| `maxScale?`        | `number`                | `3`       | 最大缩放比例。                             |
| `zoomStep?`        | `number`                | `0.25`    | 每次缩放步长。                             |
| `subComponents?`   | `SubComponents`         | `{}`      | 内部组件配置。                             |

### 事件

| 事件           | 参数              | 说明           |
| -------------- | ----------------- | -------------- |
| `update:open`  | `[open: boolean]` | 打开状态变化。 |
| `update:index` | `[index: number]` | 索引变化。     |
| `close`        | `[]`              | 关闭。         |
| `change`       | `[index: number]` | 图片切换。     |

### 实例方法

| 方法            | 类型                                   | 说明                 |
| --------------- | -------------------------------------- | -------------------- |
| `root`          | `HTMLElement \| null`                  | 根元素。             |
| `subComponents` | `{ carousel: CarouselExpose \| null }` | 内部组件实例。       |
| `next`          | `(step?: number) => void`              | 前进或后退指定步数。 |
| `prev`          | `() => void`                           | 上一张。             |
| `jump`          | `(index: number) => void`              | 跳到指定索引。       |
| `close`         | `() => void`                           | 关闭查看器。         |

### 类型定义

#### `ViewerImage`

查看器图片：地址或带替代文本的对象。

```ts
string | { src: string; alt?: string }
```

#### `ImageViewerIndicators`

指示器形态。

```ts
'point' | 'number' | 'none';
```

#### `SubComponents`

内部组件配置。

| 字段        | 类型                      | 默认值 | 说明       |
| ----------- | ------------------------- | ------ | ---------- |
| `carousel?` | `ImageViewerCarouselPart` | `—`    | 内部轮播。 |

#### `ImageViewerCarouselPart`

内部轮播配置。

| 字段      | 类型                           | 默认值 | 说明                                                                |
| --------- | ------------------------------ | ------ | ------------------------------------------------------------------- |
| `props?`  | `Partial<CarouselProps>`       | `—`    | 轮播 props；`items`、`index`、`indicators`、`arrows` 由查看器接管。 |
| `events?` | `EventHandlers<CarouselEmits>` | `—`    | 轮播事件。                                                          |

#### `EventHandlers`

事件处理器映射：把 emits 声明转换为同名处理函数的可选集合。

```ts
{
  [K in keyof E]?: (...args: E[K] extends unknown[] ? E[K] : never) => void;
}
```
