/**
 * Changes a field as if the person had typed it. React replaces each field's own `value` setter, and never
 * reports a change that was made through it, so this uses the one underneath.
 */
export function writeValue(field: HTMLInputElement, value: string): void {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set?.call(field, value);
}
