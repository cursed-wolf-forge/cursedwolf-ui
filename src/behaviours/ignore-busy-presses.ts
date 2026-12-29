/**
 * Stops a press on a busy button before any app sees it. Listening on the document's capture phase puts
 * it ahead of React, Dioxus and plain listeners alike, and covers Enter in a form as well as clicks.
 */
export function ignoreBusyPresses(): void {
  document.addEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest('.cw-button[aria-busy="true"]') === null) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true },
  );
}
