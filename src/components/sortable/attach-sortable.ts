import type { Reorder } from './reorder.ts';

const DRAG_THRESHOLD = 4;
/** How long a dropped item waits for the app to re-render before it goes back. */
const DROP_WAIT = 200;
/** How close to the top or bottom of the screen a held item starts scrolling the page. */
const SCROLL_EDGE = 48;

type Control = 'handle' | 'up' | 'down';
type Box = { top: number; bottom: number; middle: number };
type Drag = {
  pointerId: number;
  item: HTMLElement;
  items: HTMLElement[];
  boxes: Box[];
  from: number;
  to: number;
  startY: number;
  y: number;
  active: boolean;
  timer?: ReturnType<typeof setTimeout>;
};

const attached = new WeakMap<HTMLElement, () => void>();

/**
 * Lets the items inside `root` be reordered by drag, keyboard and buttons. It never moves an item: it
 * dispatches `cw-reorder` and the app re-renders. Returns a function that detaches it.
 *
 * The app writes `data-ready` once it is listening and `data-busy` while saving. This writes
 * `data-dragging`, `style.transform` and the text of `[data-cw-status]`.
 */
export function attachSortable(root: HTMLElement): () => void {
  const existing = attached.get(root);
  if (existing !== undefined) return existing;

  const listeners = new AbortController();
  const { signal } = listeners;
  let drag: Drag | null = null;
  let requested: (Reorder & { control: Control }) | null = null;

  const listItems = () => [...root.querySelectorAll<HTMLElement>('[data-item-id]')];
  const acceptsInput = () => root.dataset.ready === 'true' && root.dataset.busy !== 'true';

  const request = (item: HTMLElement, to: number, control: Control) => {
    const items = listItems();
    const others = items.filter((each) => each !== item);
    if (to < 0 || to > others.length || to === items.indexOf(item)) return;
    const before = others[to];
    const move = { itemId: toId(item), beforeId: before === undefined ? null : toId(before) };
    requested = { ...move, control };
    root.dispatchEvent(new CustomEvent<Reorder>('cw-reorder', { bubbles: true, detail: move }));
  };

  const endDrag = () => {
    if (drag === null) return;
    clearTimeout(drag.timer);
    for (const item of drag.items) item.style.removeProperty('transform');
    delete drag.item.dataset.dragging;
    delete root.dataset.dragging;
    drag = null;
  };

  const scrollAtEdge = (current: Drag) => {
    if (drag !== current || current.timer !== undefined) return;
    const { top, bottom } = root.getBoundingClientRect();
    const lowest = window.innerHeight - SCROLL_EDGE;
    let past = 0;
    if (current.y < SCROLL_EDGE && top < SCROLL_EDGE) past = current.y - SCROLL_EDGE;
    else if (current.y > lowest && bottom > lowest) past = current.y - lowest;
    if (past !== 0) {
      window.scrollBy({ top: past / 4, behavior: 'instant' });
      placeItems(current);
    }
    requestAnimationFrame(() => scrollAtEdge(current));
  };

  /** Moving an element in the page drops its focus, so once the app has moved it, put that back. */
  const settle = () => {
    if (requested === null) return;
    const items = listItems();
    const at = items.findIndex((item) => toId(item) === requested?.itemId);
    const item = items[at];
    const next = items[at + 1];
    if (item === undefined || (next === undefined ? null : toId(next)) !== requested.beforeId) return;
    const status = root.querySelector('[data-cw-status]');
    if (status !== null)
      status.textContent = `${item.dataset.itemLabel ?? 'Item'} moved to ${at + 1} of ${items.length}`;
    if (document.activeElement === null || document.activeElement === document.body)
      toControl(item, requested.control)?.focus();
    requested = null;
  };

  const observer = new MutationObserver((records) => {
    const changed = records.some((record) =>
      [...record.addedNodes, ...record.removedNodes].some(
        (node) => node instanceof HTMLElement && node.dataset.itemId !== undefined,
      ),
    );
    if (!changed) return;
    endDrag();
    settle();
  });
  observer.observe(root, { childList: true, subtree: true });

  root.addEventListener(
    'click',
    (event) => {
      const button = toElement(event.target)?.closest<HTMLElement>('[data-cw-move]');
      const item = button?.closest<HTMLElement>('[data-item-id]');
      if (button == null || item == null || !acceptsInput()) return;
      const up = button.dataset.cwMove === 'up';
      request(item, listItems().indexOf(item) + (up ? -1 : 1), up ? 'up' : 'down');
    },
    { signal },
  );

  root.addEventListener(
    'keydown',
    (event) => {
      const item = toHandle(event.target)?.closest<HTMLElement>('[data-item-id]');
      if (item == null || event.altKey || event.ctrlKey || event.metaKey) return;
      const items = listItems();
      const from = items.indexOf(item);
      const to = { ArrowUp: from - 1, ArrowDown: from + 1, Home: 0, End: items.length - 1 }[event.key];
      if (to === undefined) return;
      event.preventDefault();
      if (acceptsInput() && drag === null) request(item, to, 'handle');
    },
    { signal },
  );

  root.addEventListener(
    'pointerdown',
    (event) => {
      const handle = toHandle(event.target);
      const item = handle?.closest<HTMLElement>('[data-item-id]');
      if (handle == null || item == null || event.button !== 0 || !acceptsInput()) return;
      if (drag !== null && drag.timer === undefined) return;
      endDrag();
      const items = listItems();
      const from = items.indexOf(item);
      const boxes = items.map(toBox);
      const startY = event.clientY + window.scrollY;
      drag = { pointerId: event.pointerId, item, items, boxes, from, to: from, startY, y: event.clientY, active: false };
      handle.setPointerCapture(event.pointerId);
    },
    { signal },
  );

  root.addEventListener(
    'pointermove',
    (event) => {
      if (drag === null || drag.timer !== undefined || event.pointerId !== drag.pointerId) return;
      drag.y = event.clientY;
      if (!drag.active) {
        if (Math.abs(drag.y + window.scrollY - drag.startY) < DRAG_THRESHOLD) return;
        drag.active = true;
        root.dataset.dragging = 'true';
        drag.item.dataset.dragging = 'true';
        scrollAtEdge(drag);
      }
      placeItems(drag);
    },
    { signal },
  );

  root.addEventListener(
    'pointerup',
    (event) => {
      if (drag === null || drag.timer !== undefined || event.pointerId !== drag.pointerId) return;
      const { item, active, from, to } = drag;
      if (!active || from === to) {
        endDrag();
        return;
      }
      drag.timer = setTimeout(endDrag, DROP_WAIT);
      request(item, to, 'handle');
    },
    { signal },
  );

  root.addEventListener('pointercancel', endDrag, { signal });

  document.addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || drag === null || !drag.active) return;
      event.preventDefault();
      event.stopPropagation();
      endDrag();
    },
    { signal, capture: true },
  );

  document.addEventListener(
    'pointerdown',
    (event) => {
      if (!root.contains(event.target as Node)) requested = null;
    },
    { signal, capture: true },
  );

  const detach = () => {
    listeners.abort();
    observer.disconnect();
    endDrag();
    attached.delete(root);
  };
  attached.set(root, detach);
  return detach;
}

/** Slides the held item with the pointer and the others out of its way. */
function placeItems(drag: Drag): void {
  const moved = drag.y + window.scrollY - drag.startY;
  const { boxes, from, items } = drag;
  const held = boxes[from] as Box;
  const first = boxes[0] as Box;
  const last = boxes[boxes.length - 1] as Box;
  const offset = Math.max(first.top - held.top, Math.min(last.bottom - held.bottom, moved));
  const isBefore = (box: Box, index: number) =>
    index < from ? held.top + offset >= box.middle : held.bottom + offset > box.middle;
  drag.to = boxes.filter((box, index) => index !== from && isBefore(box, index)).length;

  const second = boxes[1];
  const gap = second === undefined ? 0 : second.top - first.bottom;
  const room = held.bottom - held.top + gap;
  for (const [index, item] of items.entries()) {
    let shift = 0;
    if (index === from) shift = offset;
    else if (index > from && index <= drag.to) shift = -room;
    else if (index < from && index >= drag.to) shift = room;
    item.style.transform = `translateY(${shift}px)`;
  }
}

function toBox(item: HTMLElement): Box {
  const box = item.getBoundingClientRect();
  const top = box.top + window.scrollY;
  return { top, bottom: top + box.height, middle: top + box.height / 2 };
}

function toId(item: HTMLElement): string {
  return item.dataset.itemId ?? '';
}

function toControl(item: HTMLElement, control: Control): HTMLElement | null {
  return item.querySelector(control === 'handle' ? '[data-cw-handle]' : `[data-cw-move="${control}"]`);
}

function toHandle(target: EventTarget | null): HTMLElement | null {
  return toElement(target)?.closest<HTMLElement>('[data-cw-handle]') ?? null;
}

function toElement(target: EventTarget | null): Element | null {
  return target instanceof Element ? target : null;
}
