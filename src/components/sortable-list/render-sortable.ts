import { MARKUP } from './markup.ts';

export type SortableItem = { id: string; label: string };

/** For pages without a framework: makes the contents of a `<cw-sortable>` match `items`. */
export function renderSortable(
  root: HTMLElement,
  { label, items }: { label: string; items: readonly SortableItem[] },
): void {
  const { list: emptyList, row: blankRow, status } = readMarkup();
  if (root.querySelector('ul') === null) root.replaceChildren(emptyList, status);
  const list = root.querySelector('ul') ?? emptyList;
  list.setAttribute('aria-label', label);
  const rows = new Map([...list.querySelectorAll('li')].map((row) => [row.dataset.itemId, row]));
  for (const [index, item] of items.entries()) {
    const row = rows.get(item.id) ?? (blankRow.cloneNode(true) as HTMLLIElement);
    fillRow(row, blankRow, item);
    row.querySelector('[data-cw-move="up"]')?.setAttribute('aria-disabled', String(index === 0));
    row.querySelector('[data-cw-move="down"]')?.setAttribute('aria-disabled', String(index === items.length - 1));
    // Only rows that are out of place are touched, so focus elsewhere in the list survives.
    if (list.children[index] !== row) list.insertBefore(row, list.children[index] ?? null);
  }
  while (list.children.length > items.length) list.lastElementChild?.remove();
}

/** The React component's own markup, with `{label}` where an item's label goes. */
function readMarkup() {
  const template = document.createElement('template');
  template.innerHTML = MARKUP;
  const find = (selector: string) => template.content.querySelector(selector) as HTMLElement;
  const row = find('li');
  row.remove();
  return { list: find('ul') as HTMLUListElement, row, status: find('[data-cw-status]') };
}

function fillRow(row: HTMLElement, blank: HTMLElement, { id, label }: SortableItem): void {
  row.dataset.itemId = id;
  const parts = [row, ...row.querySelectorAll('*')];
  for (const [index, part] of [blank, ...blank.querySelectorAll('*')].entries()) {
    for (const { name, value } of part.attributes)
      if (value.includes('{label}')) parts[index]?.setAttribute(name, value.replace('{label}', () => label));
    if (part.children.length === 0 && part.textContent === '{label}') (parts[index] as Element).textContent = label;
  }
}
