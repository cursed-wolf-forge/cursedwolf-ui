import type { Reorder } from 'cursedwolf-ui';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type Element = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;

export type SortableElementProps = Element & {
  'data-ready'?: 'true' | 'false';
  'data-busy'?: 'true' | 'false';
  'oncw-reorder'?: (event: CustomEvent<Reorder>) => void;
};
export type DialogElementProps = Element & { 'oncw-close'?: () => void };
export type MenuElementProps = Element;

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'cw-sortable': SortableElementProps;
      'cw-dialog': DialogElementProps;
      'cw-menu': MenuElementProps;
    }
  }
}
