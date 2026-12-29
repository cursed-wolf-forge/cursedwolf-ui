import { writeValue } from '../../behaviours/write-value.ts';

/** The number that was typed or stepped to. */
export type Step = { value: number };

/**
 * Steps the digits field inside `root` by its `[data-cw-step]` buttons and the Up and Down keys, and keeps
 * it between `data-min` and `data-max` once the person leaves it. Every change is an ordinary `input` event,
 * and `cw-step` reports each number that is in range.
 *
 * The app writes `data-value`, `data-min`, `data-max` and each button's `aria-disabled`. This writes the
 * field's text, so that a number that is half typed survives the app rendering again.
 */
export function attachStepper(root: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  /** Reported, but not yet written back as `data-value`. */
  let reported: number[] = [];
  const getField = () => root.querySelector('input');
  const getLeast = () => Number(root.dataset.min ?? 0);
  const getMost = () => Number(root.dataset.max ?? 999);

  const change = (field: HTMLInputElement, wanted: number) => {
    const next = String(Math.min(getMost(), Math.max(getLeast(), wanted)));
    if (next === field.value) return;
    writeValue(field, next);
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };

  root.addEventListener(
    'input',
    (event) => {
      const field = getField();
      if (field === null || event.target !== field || field.value === '') return;
      const value = Number(field.value);
      const known = reported.at(-1) ?? Number(root.dataset.value);
      if (value < getLeast() || value > getMost() || value === known) return;
      if (root.dataset.value !== undefined) reported.push(value);
      root.dispatchEvent(new CustomEvent<Step>('cw-step', { detail: { value } }));
    },
    { signal },
  );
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

  const observer = new MutationObserver(() => {
    const value = Number(root.dataset.value);
    const at = reported.indexOf(value);
    // The app catching up with what was typed, perhaps while more is being typed.
    if (at !== -1) {
      reported = reported.slice(at + 1);
      return;
    }
    reported = [];
    const field = getField();
    if (field !== null) writeValue(field, String(value));
  });
  observer.observe(root, { attributeFilter: ['data-value'] });

  return () => {
    listeners.abort();
    observer.disconnect();
  };
}
