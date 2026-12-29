import type { Create, Pick, Reorder, Step } from 'cursedwolf-ui';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';

type Element = DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement>;

export type SortableElementProps = Element & {
  'data-ready'?: 'true' | 'false';
  'data-busy'?: 'true' | 'false';
  'oncw-reorder'?: (event: CustomEvent<Reorder>) => void;
};
export type DialogElementProps = Element & { 'oncw-close'?: () => void };
export type MenuElementProps = Element;
export type StepperElementProps = Element & {
  'data-value'?: number;
  'data-min'?: number;
  'data-max'?: number;
  'oncw-step'?: (event: CustomEvent<Step>) => void;
};
export type PickerElementProps = Element & {
  'data-optional'?: 'true' | 'false';
  'oncw-pick'?: (event: CustomEvent<Pick>) => void;
  'oncw-create'?: (event: CustomEvent<Create>) => void;
};

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'cw-sortable': SortableElementProps;
      'cw-dialog': DialogElementProps;
      'cw-menu': MenuElementProps;
      'cw-stepper': StepperElementProps;
      'cw-picker': PickerElementProps;
    }
  }
}
