# UImageViewer 图片查看器

[English](https://github.com/UiloOrg/kit-image-viewer/blob/main/README.md) | 简体中文

> 自动生成，请修改组件 `<script>` 块的 TSDoc、`src/i18n/*.json` 文案或 `package.json` 的 `uilo` 后运行 `pnpm docs:gen`。

全屏图片查看：双指/滚轮缩放、旋转、触摸滑动与方向键切换、点/数字指示器、Esc 关闭与焦点恢复，支持减少动画偏好。

- 分类：浮层
- 起始版本：0.1.0
- 仓库：[UiloOrg/kit-image-viewer](https://github.com/UiloOrg/kit-image-viewer)

## 安装

```bash
pnpm add @uilo/kit-image-viewer
```

## 使用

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

## 示例

- `BasicDemo.vue`：基础查看器
- `NumberDemo.vue`：数字指示器与事件
- `OptionsDemo.vue`：只读与关闭控制

## API

### 属性

| 属性               | 类型                    | 默认值    | 说明               |
| ------------------ | ----------------------- | --------- | ------------------ |
| `images`           | `ViewerImage[]`         | `—`       | 图片列表。         |
| `index?`           | `number`                | `—`       | 当前索引。         |
| `open?`            | `boolean`               | `—`       | 是否打开。         |
| `zoom?`            | `boolean`               | `true`    | 是否允许缩放。     |
| `rotate?`          | `boolean`               | `true`    | 是否允许旋转。     |
| `indicators?`      | `ImageViewerIndicators` | `'point'` | 指示器形态。       |
| `closeOnBackdrop?` | `boolean`               | `false`   | 点击背景是否关闭。 |
| `subComponents?`   | `SubComponents`         | `—`       | 内部组件配置。     |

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
