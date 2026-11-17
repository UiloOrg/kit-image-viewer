/** 组件元信息，供文档生成器读取。 */
export const meta = {
  name: 'UImageViewer',
  category: 'overlay',
  since: '0.1.0',
  i18n: {
    'zh-CN': {
      title: '图片查看器',
      description:
        '全屏图片查看：缩放、旋转、切换、点/数字指示器、Esc/方向键/滚轮与焦点恢复，支持减少动画偏好。',
    },
    'en-US': {
      title: 'Image viewer',
      description:
        'Full-screen image viewer with zoom, rotate, navigation, point/number indicators, Esc/arrow/wheel keys and focus restore.',
    },
  },
} as const;
