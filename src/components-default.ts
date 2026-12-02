import type { Props as UImageViewerProps, Emits as UImageViewerEmits } from './UImageViewer.vue';
import type { UiloComponentDefault } from '@uilo/kit-config';

declare module '@uilo/kit-config' {
  interface UiloComponentDefaults {
    UImageViewer?: UiloComponentDefault<UImageViewerProps, UImageViewerEmits, object>;
  }
}
