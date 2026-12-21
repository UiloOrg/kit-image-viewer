import { defineUiloConfig } from '@uilo/config/docs';
import { component } from '@uilo/config/rules';

export default defineUiloConfig({
  rules: component,
  docs: {
    package: {
      kind: 'component',
      name: 'UImageViewer',
      slug: 'image-viewer',
      siteId: 'kit',
      sitePath: 'components/image-viewer',
      category: { 'zh-CN': '浮层', 'en-US': 'Overlay' },
      since: '0.1.0',
      examplesOrder: ['BasicDemo', 'NumberDemo', 'OptionsDemo'],
      readmeBanner: {
        light: './assets/uilo-kit-lockup.svg',
        dark: './assets/uilo-kit-lockup-dark.svg',
        alt: 'Uilo Kit',
        width: 168,
      },
    },
  },
});
