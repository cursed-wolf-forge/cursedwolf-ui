/** Registers a custom element that runs `attach` while it is in the page. */
export function defineElement(name: string, attach: (root: HTMLElement) => () => void): void {
  if (customElements.get(name) !== undefined) return;
  customElements.define(
    name,
    class extends HTMLElement {
      #detach: (() => void) | null = null;

      connectedCallback() {
        this.#detach = attach(this);
      }

      disconnectedCallback() {
        this.#detach?.();
        this.#detach = null;
      }
    },
  );
}
