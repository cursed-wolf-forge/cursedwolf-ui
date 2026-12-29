import { placePopover } from '../../behaviours/place-popover.ts';

/** What was picked, or null once an optional picker is emptied. */
export type Pick = { value: string | null };
/** The name typed for something new. */
export type Create = { name: string };

/**
 * Lets the options inside `root` be found by typing. It hides the ones that do not match and reports the
 * choice with `cw-pick`, or `cw-create` from the `[data-cw-create]` row. The app then marks its option
 * `aria-selected`, and the field shows that option's label.
 *
 * With `data-searchable="false"` nothing can be typed. Space opens and picks, and a letter goes to the next
 * name that starts with it.
 *
 * The app writes the options, their `aria-selected`, `data-optional` and `data-searchable`. This writes the field's text,
 * `aria-expanded`, `aria-activedescendant`, `data-active`, `hidden` and the text of `[data-cw-status]` and
 * `[data-cw-query]`.
 */
export function attachPicker(root: HTMLElement): () => void {
  const listeners = new AbortController();
  const { signal } = listeners;
  let isOpen = false;
  let query = '';

  const getField = () => root.querySelector('input') as HTMLInputElement;
  const getPopover = () => root.querySelector<HTMLElement>('[popover]') as HTMLElement;
  const getOptions = () => [...root.querySelectorAll<HTMLElement>('[role="option"][data-value]')];
  const getCreate = () => root.querySelector<HTMLElement>('[data-cw-create]');
  const getChoices = () =>
    [...root.querySelectorAll<HTMLElement>('[role="option"]')].filter((option) => !option.hidden);
  const getActive = () => root.querySelector<HTMLElement>('[data-active]');
  const isSearchable = () => root.dataset.searchable !== 'false';
  const getSelectedLabel = () => toLabel(getOptions().find((option) => option.ariaSelected === 'true'));

  const activate = (option: HTMLElement | undefined) => {
    for (const each of root.querySelectorAll<HTMLElement>('[data-active]')) delete each.dataset.active;
    if (option === undefined) {
      getField().removeAttribute('aria-activedescendant');
      return;
    }
    option.dataset.active = '';
    getField().setAttribute('aria-activedescendant', option.id);
    option.scrollIntoView({ block: 'nearest' });
  };

  const filter = () => {
    const words = simplify(query).split(/\s+/);
    const options = getOptions();
    for (const option of options) {
      const text = simplify(option.textContent);
      setHidden(option, !words.every((word) => text.includes(word)));
    }
    const create = getCreate();
    if (create !== null) {
      const isKnown = options.some((option) => simplify(toLabel(option)) === simplify(query));
      setHidden(create, query === '' || isKnown);
      setText(create.querySelector('[data-cw-query]'), query);
    }
    setText(root.querySelector('[data-cw-status]'), getChoices().length === 0 ? 'No matches' : '');
  };

  /** What Enter would pick: names that start with the text come before names that only contain it. */
  const activateBest = () => {
    const choices = getChoices();
    const best =
      query === ''
        ? choices.find((option) => option.ariaSelected === 'true')
        : (choices.find((option) => simplify(toLabel(option)).startsWith(simplify(query))) ?? choices[0]);
    activate(best);
  };

  const place = () => {
    const popover = getPopover();
    popover.style.minWidth = `${getField().offsetWidth}px`;
    placePopover(popover, getField());
  };

  const open = () => {
    if (isOpen || getField().disabled) return;
    isOpen = true;
    query = '';
    filter();
    getPopover().showPopover();
    place();
    getField().setAttribute('aria-expanded', 'true');
    activateBest();
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    getPopover().hidePopover();
    getField().setAttribute('aria-expanded', 'false');
    activate(undefined);
    getField().value = getSelectedLabel();
  };

  /** Goes to the next option that starts with `letter`, and round to the first again. */
  const activateNext = (letter: string) => {
    const choices = getChoices();
    const current = choices.findIndex((option) => option.dataset.active !== undefined);
    const next = [...choices.slice(current + 1), ...choices.slice(0, current + 1)].find((option) =>
      simplify(toLabel(option)).startsWith(simplify(letter)),
    );
    if (next !== undefined) activate(next);
  };

  const report = (name: string, detail: Pick | Create) =>
    root.dispatchEvent(new CustomEvent(name, { detail }));

  const choose = (option: HTMLElement) => {
    const name = query;
    close();
    if (option.dataset.value === undefined) report('cw-create', { name });
    else if (option.ariaSelected !== 'true') report('cw-pick', { value: option.dataset.value });
  };

  /** Leaving keeps a name typed in full, clears an emptied optional field, and otherwise changes nothing. */
  const leave = () => {
    if (!isOpen) return;
    const text = getField().value.trim();
    const typed = getOptions().find((option) => query !== '' && simplify(toLabel(option)) === simplify(query));
    const isCleared = text === '' && root.dataset.optional === 'true' && getSelectedLabel() !== '';
    if (typed !== undefined) choose(typed);
    else {
      close();
      if (isCleared) report('cw-pick', { value: null });
    }
  };

  root.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return;
      const option = event.target.closest<HTMLElement>('[role="option"]');
      if (option !== null) choose(option);
      else if (event.target === getField() && !isOpen) {
        open();
        if (isSearchable()) getField().select();
      }
    },
    { signal },
  );
  // Keeps focus, and a phone's keyboard, with the field while an option is pressed.
  root.addEventListener(
    'pointerdown',
    (event) => {
      if (event.target instanceof Element && event.target.closest('[popover]') !== null) event.preventDefault();
    },
    { signal },
  );
  root.addEventListener(
    'mousedown',
    (event) => {
      if (event.target instanceof Element && event.target.closest('[popover]') !== null) event.preventDefault();
    },
    { signal },
  );
  root.addEventListener(
    'beforeinput',
    (event) => {
      if (!isSearchable()) event.preventDefault();
    },
    { signal },
  );
  root.addEventListener(
    'input',
    (event) => {
      // The text is a search, not the app's value, so a surrounding form or dialog should not count it.
      event.stopPropagation();
      open();
      query = getField().value.trim();
      filter();
      place();
      activateBest();
    },
    { signal },
  );
  root.addEventListener(
    'keydown',
    (event) => {
      if (event.isComposing) return;
      const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
      if (step !== undefined) {
        event.preventDefault();
        if (!isOpen) {
          open();
          return;
        }
        const choices = getChoices();
        const current = choices.findIndex((option) => option.dataset.active !== undefined);
        const next = current === -1 && step === -1 ? -1 : current + step;
        activate(choices[(next + choices.length) % choices.length]);
      } else if (isOpen && event.key === 'Enter') {
        event.preventDefault();
        const active = getActive();
        if (active === null) leave();
        else choose(active);
      } else if (isOpen && event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      } else if (!isSearchable() && event.key === ' ') {
        event.preventDefault();
        const active = getActive();
        if (!isOpen) open();
        else if (active !== null) choose(active);
      } else if (!isSearchable() && event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
        open();
        activateNext(event.key);
      }
    },
    { signal },
  );
  root.addEventListener('focusout', leave, { signal });
  const placeIfOpen = () => {
    if (isOpen) place();
  };
  window.addEventListener('resize', placeIfOpen, { signal });
  window.visualViewport?.addEventListener('resize', placeIfOpen, { signal });
  window.addEventListener('scroll', placeIfOpen, { signal, capture: true, passive: true });

  // The app has changed the options or the choice.
  const observer = new MutationObserver(() => {
    if (isOpen) filter();
    else getField().value = getSelectedLabel();
  });
  observer.observe(root, { childList: true, subtree: true, attributeFilter: ['aria-selected'] });

  return () => {
    listeners.abort();
    observer.disconnect();
  };
}

function toLabel(option: HTMLElement | undefined): string {
  return option?.dataset.label ?? '';
}

/** Compares without case or accents. */
function simplify(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
}

/** Writing the same text again would wake the observer for ever. */
function setText(element: Element | null, text: string): void {
  if (element !== null && element.textContent !== text) element.textContent = text;
}

function setHidden(element: HTMLElement, hidden: boolean): void {
  if (element.hidden !== hidden) element.hidden = hidden;
}
