export type ToastTone = 'success' | 'error';

export type Toast = {
  text: string;
  /** The label of a button that takes the change back, such as "Undo". */
  action?: string;
  tone?: ToastTone;
};

const MOST_AT_ONCE = 3;
const SECONDS = 4;
const SECONDS_WITH_ACTION = 8;
/** Screen readers skip text that arrives together with the live region that holds it. */
const ANNOUNCE_DELAY = 50;

const closers = new Map<Element, () => void>();
let region: HTMLElement | null = null;

/**
 * Says what just happened, with Undo. Resolves to true if its action was pressed, or false once it has gone.
 *
 * Behind an open dialog it cannot be pressed or read out, so show an Alert inside the dialog instead.
 */
export function showToast({ text, action, tone }: Toast): Promise<boolean> {
  const parent = getRegion();
  return new Promise((resolve) => {
    const toast = document.createElement('div');
    toast.className = 'cw-toast';
    if (tone !== undefined) {
      toast.dataset.tone = tone;
      toast.append(toIcon(tone));
    }
    if (tone === 'error') toast.role = 'alert';
    const words = document.createElement('span');
    words.className = 'cw-toast-text';
    words.textContent = text;
    toast.append(words);

    let timer: ReturnType<typeof setTimeout>;
    let cameFrom: EventTarget | null = null;
    const close = (pressed: boolean) => {
      if (!closers.delete(toast)) return;
      clearTimeout(timer);
      const hadFocus = toast.contains(document.activeElement);
      toast.remove();
      if (hadFocus && cameFrom instanceof HTMLElement && cameFrom.isConnected) cameFrom.focus();
      resolve(pressed);
    };
    const wait = () => {
      clearTimeout(timer);
      if (toast.matches(':hover, :focus-within')) return;
      timer = setTimeout(() => close(false), (action === undefined ? SECONDS : SECONDS_WITH_ACTION) * 1000);
    };

    if (action !== undefined) {
      const button = toButton('cw-button', () => close(true));
      button.dataset.variant = 'quiet';
      button.textContent = action;
      toast.append(button);
    }
    const dismiss = toButton('cw-icon-button', () => close(false));
    dismiss.ariaLabel = 'Dismiss';
    dismiss.append(toIcon('close'));
    toast.append(dismiss);

    toast.addEventListener('pointerenter', () => clearTimeout(timer));
    toast.addEventListener('pointerleave', wait);
    toast.addEventListener('focusin', ({ relatedTarget }) => {
      clearTimeout(timer);
      if (!toast.contains(relatedTarget as Node | null)) cameFrom = relatedTarget;
    });
    toast.addEventListener('focusout', () => setTimeout(wait));

    setTimeout(() => {
      closers.set(toast, () => close(false));
      parent.append(toast);
      wait();
      while (closers.size > MOST_AT_ONCE) closers.values().next().value?.();
    }, ANNOUNCE_DELAY);
  });
}

function getRegion(): HTMLElement {
  if (region === null) {
    region = document.createElement('div');
    region.className = 'cw-toast-region';
    region.role = 'status';
    region.popover = 'manual';
  }
  if (!region.isConnected) {
    document.body.append(region);
    region.showPopover();
  }
  return region;
}

function toButton(className: string, onPress: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = className;
  button.addEventListener('click', onPress);
  return button;
}

function toIcon(name: string): HTMLElement {
  const icon = document.createElement('span');
  icon.className = 'cw-icon';
  icon.dataset.icon = name;
  icon.ariaHidden = 'true';
  return icon;
}
