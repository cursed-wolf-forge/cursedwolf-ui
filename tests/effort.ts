import type { Page } from '@playwright/test';

/** What one task cost the person doing it. See rule 1.1. */
export type Effort = {
  /** Taps, clicks, drags and command keys. */
  actions: number;
  fields: number;
  characters: number;
  /** Tab presses. */
  focusMoves: number;
  /** Distance scrolled, in screen heights. */
  screensScrolled: number;
};

/** Does a task and measures it from the browser's own input events, so a script cannot under-report. */
export async function measureEffort(page: Page, task: () => Promise<void>): Promise<Effort> {
  await page.evaluate(() => {
    const effort = { actions: 0, fields: 0, characters: 0, focusMoves: 0, screensScrolled: 0 };
    const typed = new Set<EventTarget>();
    let scrolled = window.scrollY;
    const isField = (target: EventTarget | null) =>
      target instanceof HTMLTextAreaElement ||
      (target instanceof HTMLInputElement &&
        !['checkbox', 'radio', 'button', 'submit', 'reset', 'range', 'file'].includes(target.type));
    const listen = <Type extends keyof WindowEventMap>(
      type: Type,
      listener: (event: WindowEventMap[Type]) => void,
    ) => window.addEventListener(type, listener, { capture: true });

    listen('pointerdown', (event) => {
      if (!isField(event.target)) effort.actions += 1;
    });
    listen('keydown', (event) => {
      if (event.key === 'Tab') effort.focusMoves += 1;
      else if (['Shift', 'Control', 'Alt', 'Meta'].includes(event.key)) return;
      else if (!isField(event.target) || event.key === 'Enter' || event.ctrlKey || event.metaKey)
        effort.actions += 1;
    });
    listen('input', (event) => {
      if (!isField(event.target) || event.target === null) return;
      typed.add(event.target);
      effort.fields = typed.size;
      effort.characters += (event as InputEvent).data?.length ?? 0;
    });
    listen('scroll', () => {
      effort.screensScrolled += Math.abs(window.scrollY - scrolled) / window.innerHeight;
      scrolled = window.scrollY;
    });
    Object.assign(window, { cwEffort: effort });
  });
  await task();
  return page.evaluate(() => (window as unknown as { cwEffort: Effort }).cwEffort);
}
