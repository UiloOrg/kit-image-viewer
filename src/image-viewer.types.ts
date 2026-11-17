/** 查看器图片：地址或带替代文本的对象。
 * @en Viewer image: a URL or an object with alt text. */
export type ViewerImage = string | { src: string; alt?: string };

/** 指示器形态。
 * @en Indicator type. */
export type ImageViewerIndicators = 'point' | 'number' | 'none';

/** 图片查看器属性。
 * @en ImageViewer props. */
export interface Props {
  /** 图片列表。
   * @en Image list. */
  images: ViewerImage[];
  /** 当前索引。
   * @en Current index. */
  index?: number;
  /** 是否打开。
   * @en Whether the viewer is open. */
  open?: boolean;
  /**
   * 是否允许缩放。
   * @default true
   * @en Whether zooming is enabled.
   */
  zoom?: boolean;
  /**
   * 是否允许旋转。
   * @default true
   * @en Whether rotating is enabled.
   */
  rotate?: boolean;
  /**
   * 指示器形态。
   * @default 'point'
   * @en Indicator type.
   */
  indicators?: ImageViewerIndicators;
  /**
   * 点击背景是否关闭。
   * @default true
   * @en Whether clicking the backdrop closes the viewer.
   */
  closeOnBackdrop?: boolean;
}

/** 图片查看器事件。
 * @en ImageViewer events. */
export interface Emits {
  /** 打开状态变化。
   * @en Emitted when the open state changes. */
  'update:open': [open: boolean];
  /** 索引变化。
   * @en Emitted when the index changes. */
  'update:index': [index: number];
  /** 关闭。
   * @en Emitted when closed. */
  close: [];
  /** 图片切换。
   * @en Emitted when the image changes. */
  change: [index: number];
}
