import { writeValue } from '../../behaviours/write-value.ts';

/**
 * Steps the digits field inside `root` by its `[data-cw-step]` buttons and the Up and Down keys, and keeps
 * it between `data-min` and `data-max` once the person leaves it. Every change is an ordinary `input` event.
 */
export function attachStepper(root: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const getField = () => root.querySelector('input');

  const change = (field: HTMLInputElement, wanted: number) => {
    const least = Number(root.dataset.min ?? 0);
    const most = Number(root.dataset.max ?? 999);
    const next = String(Math.min(most, Math.max(least, wanted)));
    if (next === field.value) return;
    writeValue(field, next);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };

  root.addEventListener(
    'click',
    (event) => {
      const button = event.target instanceof Element ? event.target.closest('[data-cw-step]') : null;
      const field = getField();
      if (button === null || field === null || field.disabled) return;
      change(field, Number(field.value) + (button.getAttribute('data-cw-step') === 'up' ? 1 : -1));
    },
    { signal },
  );
  root.addEventListener(
    'keydown',
    (event) => {
      const step = { ArrowUp: 1, ArrowDown: -1 }[event.key];
      const field = getField();
      if (step === undefined || field === null || event.target !== field) return;
      event.preventDefault();
      change(field, Number(field.value) + step);
    },
    { signal },
  );
  root.addEventListener(
    'blur',
    (event) => {
      const field = getField();
      if (field !== null && event.target === field) change(field, Number(field.value));
    },
    { signal, capture: true },
  );

  return () => listeners.abort();
}
