/** Put `itemId` just before `beforeId`, or last when that is null. */
export type Reorder = { itemId: string; beforeId: string | null };

/** The items in their new order. Unchanged when either item is no longer there. */
export function applyReorder<Item extends { id: string }>(
  items: readonly Item[],
  { itemId, beforeId }: Reorder,
): Item[] {
  const item = items.find((each) => each.id === itemId);
  const others = items.filter((each) => each.id !== itemId);
  const at = beforeId === null ? others.length : others.findIndex((each) => each.id === beforeId);
  if (item === undefined || at === -1) return [...items];
  return others.toSpliced(at, 0, item);
}
