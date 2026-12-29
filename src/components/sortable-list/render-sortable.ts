const GRIP = '<span class="cw-icon" data-icon="grip" aria-hidden="true"></span>';
const CHEVRON = '<span class="cw-icon" data-icon="chevron" aria-hidden="true"></span>';

export type SortableItem = { id: string; label: string };

/** For pages without a framework: makes the contents of a `<cw-sortable>` match `items`. */
export function renderSortable(
  root: HTMLElement,
  { label, items }: { label: string; items: readonly SortableItem[] },
): void {
  const list = root.querySelector('ul') ?? addList(root);
  list.setAttribute('aria-label', label);
  const rows = new Map([...list.querySelectorAll('li')].map((row) => [row.dataset.itemId, row]));
  for (const [index, item] of items.entries()) {
    const row = rows.get(item.id) ?? toRow(item);
    updateRow(row, item, { first: index === 0, last: index === items.length - 1 });
    // Only rows that are out of place are touched, so focus elsewhere in the list survives.
    if (list.children[index] !== row) list.insertBefore(row, list.children[index] ?? null);
  }
  while (list.children.length > items.length) list.lastElementChild?.remove();
}

function addList(root: HTMLElement): HTMLUListElement {
  const list = document.createElement('ul');
  list.className = 'cw-sortable-list';
  const status = document.createElement('div');
  status.className = 'cw-visually-hidden';
  status.role = 'status';
  status.dataset.cwStatus = '';
  root.replaceChildren(list, status);
  return list;
}

function toRow(item: SortableItem): HTMLLIElement {
  const row = document.createElement('li');
  row.className = 'cw-sortable-item';
  row.dataset.itemId = item.id;
  row.innerHTML = `
    <button type="button" class="cw-icon-button cw-sortable-handle" data-cw-handle>${GRIP}</button>
    <span class="cw-sortable-label"></span>
    <button type="button" class="cw-icon-button" tabindex="-1" data-cw-move="up">${CHEVRON}</button>
    <button type="button" class="cw-icon-button" tabindex="-1" data-cw-move="down">${CHEVRON}</button>`;
  return row;
}

function updateRow(
  row: HTMLLIElement,
  { label }: SortableItem,
  { first, last }: { first: boolean; last: boolean },
): void {
  row.dataset.itemLabel = label;
  const [handle, up, down] = row.querySelectorAll('button') as unknown as HTMLButtonElement[];
  (row.querySelector('.cw-sortable-label') as HTMLElement).textContent = label;
  handle?.setAttribute('aria-label', `Reorder ${label}`);
  handle?.setAttribute('aria-keyshortcuts', 'ArrowUp ArrowDown Home End');
  up?.setAttribute('aria-label', `Move ${label} up`);
  up?.setAttribute('aria-disabled', String(first));
  down?.setAttribute('aria-label', `Move ${label} down`);
  down?.setAttribute('aria-disabled', String(last));
}
