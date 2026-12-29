import { useSyncExternalStore } from 'react';

/** False in the server's HTML, and true once the element's events are being listened to. */
export function useReady(): boolean {
  return useSyncExternalStore(
    subscribeToNothing,
    () => true,
    () => false,
  );
}

function subscribeToNothing(): () => void {
  return () => {};
}
