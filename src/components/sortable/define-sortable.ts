import { attachSortable } from './attach-sortable.ts';

/** Registers `<cw-sortable>`, which attaches the behaviour while it is in the page. */
export function defineSortable(): void {
  if (customElements.get('cw-sortable') !== undefined) return;
  customElements.define(
    'cw-sortable',
    class extends HTMLElement {
      #detach: (() => void) | null = null;

      connectedCallback() {
        this.#detach = attachSortable(this);
      }

      disconnectedCallback() {
        this.#detach?.();
        this.#detach = null;
      }
    },
  );
}
