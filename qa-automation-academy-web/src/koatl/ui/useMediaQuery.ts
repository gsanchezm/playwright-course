import { useSyncExternalStore } from "react";

/**
 * Dice si una media query se cumple y se actualiza cuando cambia.
 * Usa useSyncExternalStore: sin efectos ni estado propio que sincronizar.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
  );
}
