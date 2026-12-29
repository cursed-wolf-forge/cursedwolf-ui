import { placePopover } from '../../behaviours/place-popover.ts';

/**
 * Adds placement, arrow keys and closing on choice to a native popover. `root` holds a button with
 * `popovertarget` and the `role="menu"` popover it names. Writes only the menu's position styles.
 */
export function attachMenu(root: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  const getButton = () => root.querySelector<HTMLElement>('[popovertarget]');
  const getMenu = () => root.querySelector<HTMLElement>('[role="menu"]');
  const getItems = () => [...root.querySelectorAll<HTMLElement>('[role^="menuitem"]:not(:disabled)')];

  const placeIfOpen = () => {
    const menu = getMenu();
    const button = getButton();
    if (menu !== null && button !== null && isOpen(menu)) placePopover(menu, button);
  };

  // Popover events do not bubble, so these listen on the way down.
  root.addEventListener(
    'beforetoggle',
    (event) => {
      const menu = getMenu();
      const button = getButton();
      if (event.newState === 'open' && menu !== null && button !== null) placePopover(menu, button);
    },
    { signal, capture: true },
  );
  root.addEventListener(
    'toggle',
    (event) => {
      if ((event as ToggleEvent).newState !== 'open') return;
      placeIfOpen();
      getItems()[0]?.focus();
    },
    { signal, capture: true },
  );
  window.addEventListener('resize', placeIfOpen, { signal });
  window.addEventListener('scroll', placeIfOpen, { signal, capture: true, passive: true });

  // Closes on the way down, so focus is back on the button before the item's own handler opens anything.
  root.addEventListener(
    'click',
    (event) => {
      const isItem = event.target instanceof Element && event.target.closest('[role^="menuitem"]') !== null;
      if (isItem) getMenu()?.hidePopover();
    },
    { signal, capture: true },
  );

  root.addEventListener(
    'keydown',
    (event) => {
      const menu = getMenu();
      if (menu === null) return;
      if (!isOpen(menu)) {
        if (event.key !== 'ArrowDown' || event.target !== getButton()) return;
        event.preventDefault();
        menu.showPopover();
        return;
      }
      if (event.key === 'Tab') menu.hidePopover();
      const items = getItems();
      const current = items.findIndex((item) => item === document.activeElement);
      const next = {
        ArrowDown: (current + 1) % items.length,
        ArrowUp: (Math.max(current, 0) - 1 + items.length) % items.length,
        Home: 0,
        End: items.length - 1,
      }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      items[next]?.focus();
    },
    { signal },
  );

  return () => listeners.abort();
}

function isOpen(menu: HTMLElement): boolean {
  return menu.matches(':popover-open');
}
