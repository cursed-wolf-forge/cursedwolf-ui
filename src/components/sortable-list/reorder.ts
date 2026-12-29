export type SortableItem = { id: string; label: string };

/** Put `itemId` just before `beforeId`, or last when that is null. */
export type Reorder = { itemId: string; beforeId: string | null };

/** The items in their new order. Unchanged when either item is no longer there. */
export function applyReorder<Item extends SortableItem>(items: readonly Item[], reorder: Reorder): Item[] {
  const moved = items.filter((each) => each.id === reorder.itemId);
  const others = items.filter((each) => each.id !== reorder.itemId);
  if (reorder.beforeId === null) return [...others, ...moved];
  if (!others.some((each) => each.id === reorder.beforeId)) return [...items];
  return others.flatMap((each) => (each.id === reorder.beforeId ? [...moved, each] : [each]));
}
