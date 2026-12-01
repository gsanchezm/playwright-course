// Derivaciones del estante: funciones puras, sin React ni almacenamiento.
// Entran datos (registro + progreso) y salen datos listos para pintar.
import type { CartridgeId, CartridgeMeta } from "@/koatl/cartridges";
import type { MessageKey, PluralKey } from "@/koatl/i18n";
import {
  selectCartridgeProgress,
  type CartridgeProgress,
  type KoatlProgress,
} from "@/koatl/save/progress";

/** Los cuatro estados visibles de un cartucho en el estante. */
export type ShelfState = "locked" | "available" | "progress" | "done";

export type ShelfEntry = {
  readonly meta: CartridgeMeta;
  readonly state: ShelfState;
};

function hasStarted(progress: CartridgeProgress): boolean {
  return progress.completedRooms.length > 0 || progress.scales > 0;
}

/**
 * Estado visible de un cartucho. Precedencia:
 * bloqueado → completado → en progreso → disponible.
 * Un cartucho bloqueado en el registro sigue bloqueado aunque tenga progreso.
 */
export function resolveShelfState(
  meta: CartridgeMeta,
  progress: CartridgeProgress,
): ShelfState {
  if (meta.availability === "locked") return "locked";
  if (progress.completed) return "done";
  if (hasStarted(progress)) return "progress";
  return "available";
}

export function buildShelf(
  registry: readonly CartridgeMeta[],
  progress: KoatlProgress,
): readonly ShelfEntry[] {
  return registry.map((meta) => ({
    meta,
    state: resolveShelfState(meta, selectCartridgeProgress(progress, meta.id)),
  }));
}

export type ShelfSummary = {
  readonly total: number;
  readonly done: number;
  readonly inProgress: number;
};

function countState(shelf: readonly ShelfEntry[], state: ShelfState): number {
  return shelf.filter((entry) => entry.state === state).length;
}

export function summarizeShelf(shelf: readonly ShelfEntry[]): ShelfSummary {
  return {
    total: shelf.length,
    done: countState(shelf, "done"),
    inProgress: countState(shelf, "progress"),
  };
}

/** El total va siempre a la vista; los demás, solo donde hay sitio. */
export type ShelfCounterPriority = "primary" | "secondary";

export type ShelfCounter = {
  /** Raíz del mensaje con plural (`<raíz>.one` / `<raíz>.other`). */
  readonly key: PluralKey;
  readonly count: number;
  readonly priority: ShelfCounterPriority;
};

/**
 * Contadores del encabezado del estante, en orden. Solo los mayores que cero:
 * agregar un contador es agregar una fila, y que se pinte o no lo decide su
 * número, no un `if` por caso.
 */
export function shelfCounters(summary: ShelfSummary): readonly ShelfCounter[] {
  const counters: readonly ShelfCounter[] = [
    {
      key: "hub.shelf.count.cartridges",
      count: summary.total,
      priority: "primary",
    },
    { key: "hub.shelf.count.done", count: summary.done, priority: "secondary" },
    {
      key: "hub.shelf.count.progress",
      count: summary.inProgress,
      priority: "secondary",
    },
  ];
  return counters.filter((counter) => counter.count > 0);
}

/** Lo que mide el anillo: cartuchos completados sobre el total, de 0 a 1. */
export function completionRatio(summary: ShelfSummary): number {
  if (summary.total === 0) return 0;
  return summary.done / summary.total;
}

export type ContinueTarget = {
  readonly cartridgeId: CartridgeId;
  readonly labelKey: MessageKey;
};

// A dónde lleva el botón principal y qué dice. Gana la primera regla con
// candidato: si hay algo empezado se continúa; si no, se empieza lo disponible.
const CONTINUE_RULES: readonly {
  readonly state: ShelfState;
  readonly labelKey: MessageKey;
}[] = [
  { state: "progress", labelKey: "hub.intro.continue" },
  { state: "available", labelKey: "hub.intro.start" },
];

/** Sin nada que continuar ni empezar devuelve undefined (no hay botón). */
export function pickContinueTarget(
  shelf: readonly ShelfEntry[],
): ContinueTarget | undefined {
  return CONTINUE_RULES.flatMap((rule) =>
    shelf
      .filter((entry) => entry.state === rule.state)
      .map((entry) => ({
        cartridgeId: entry.meta.id,
        labelKey: rule.labelKey,
      })),
  )[0];
}
