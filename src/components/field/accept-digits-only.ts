/**
 * Keeps everything but digits out of `[data-cw-digits]` fields, before any app sees it. `type="number"`
 * lets "e" and "-" in, and changes its value when the page is scrolled over it.
 */
export function acceptDigitsOnly(): void {
  document.addEventListener(
    'beforeinput',
    (event) => {
      if (toDigitsField(event.target) === null || event.inputType !== 'insertText') return;
      if (event.data !== null && /\D/.test(event.data)) event.preventDefault();
    },
    { capture: true },
  );
  // Pasting keeps its digits, and phone keyboards that compose text cannot be stopped beforehand.
  document.addEventListener(
    'input',
    (event) => {
      const field = toDigitsField(event.target);
      if (field !== null && /\D/.test(field.value)) writeValue(field, field.value.replace(/\D/g, ''));
    },
    { capture: true },
  );
}

function toDigitsField(target: EventTarget | null): HTMLInputElement | null {
  return target instanceof HTMLInputElement && target.dataset.cwDigits !== undefined ? target : null;
}

/** React replaces each field's own `value` setter, and never reports a change that was made through it. */
function writeValue(field: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, value);
}
