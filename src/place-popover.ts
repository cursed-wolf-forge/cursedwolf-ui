const GAP = 4;
const MARGIN = 8;

/** Puts an open popover under `anchor`, or above it where there is more room, and inside the screen. */
export function placePopover(popover: HTMLElement, anchor: HTMLElement): void {
  const box = anchor.getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  // An on-screen keyboard covers the page without changing innerHeight.
  const bottom = Math.min(window.innerHeight, window.visualViewport?.height ?? Infinity);
  const above = box.top - GAP - MARGIN;
  const below = bottom - box.bottom - GAP - MARGIN;
  const opensUp = below < Math.min(popover.scrollHeight, 320) && above > below;
  const alignsRight = box.left + box.width / 2 > width / 2;
  popover.style.top = opensUp ? 'auto' : `${box.bottom + GAP}px`;
  popover.style.bottom = opensUp ? `${window.innerHeight - box.top + GAP}px` : 'auto';
  popover.style.left = alignsRight ? 'auto' : `${Math.max(MARGIN, box.left)}px`;
  popover.style.right = alignsRight ? `${Math.max(MARGIN, width - box.right)}px` : 'auto';
  popover.style.maxHeight = `${Math.min(360, opensUp ? above : below)}px`;
}
