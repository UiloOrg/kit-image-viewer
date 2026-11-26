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

const images = [
  {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%234F7CFF'/%3E%3C/svg%3E",
    alt: '蓝色封面',
  },
  {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%2322C55E'/%3E%3C/svg%3E",
    alt: '绿色封面',
  },
  {
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='480' height='320'%3E%3Crect width='480' height='320' fill='%23F59E0B'/%3E%3C/svg%3E",
    alt: '橙色封面',
  },
];

const open = ref(false);
const index = ref(0);
</script>

<template>
  <div class="demo-viewer">
    <section class="demo-item">
      <h3 class="demo-item__title">打开查看器</h3>
      <button type="button" class="demo-trigger" @click="open = true">打开查看器</button>
      <p class="demo-hint">Esc 关闭，左右方向键切换，+/- 缩放。</p>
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

## 示例

- `BasicDemo.vue`：基础查看器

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
| `closeOnBackdrop?` | `boolean`               | `true`    | 点击背景是否关闭。 |

### 事件

| 事件           | 参数              | 说明           |
| -------------- | ----------------- | -------------- |
| `update:open`  | `[open: boolean]` | 打开状态变化。 |
| `update:index` | `[index: number]` | 索引变化。     |
| `close`        | `[]`              | 关闭。         |
| `change`       | `[index: number]` | 图片切换。     |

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
