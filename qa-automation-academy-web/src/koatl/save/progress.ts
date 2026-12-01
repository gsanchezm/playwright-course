// Progreso guardado de Koatl: tipos y lectura. En esta fase es de SOLO LECTURA;
// la escritura y el bus de eventos llegan en la fase de progreso.

/** Clave versionada: si la forma cambia, cambia el sufijo y lo viejo se ignora. */
export const PROGRESS_STORAGE_KEY = "koatl:progress:v1";

/** Progreso de un cartucho. Es el único tipo de progreso: lo usan el hub y el juego. */
export type CartridgeProgress = {
  readonly completedRooms: readonly string[];
  readonly scales: number;
  readonly completed: boolean;
};

/** Lo que se guarda: una porción de progreso por id de cartucho. */
export type KoatlProgress = {
  readonly cartridges: Readonly<Partial<Record<string, CartridgeProgress>>>;
};

export const EMPTY_CARTRIDGE_PROGRESS: CartridgeProgress = {
  completedRooms: [],
  scales: 0,
  completed: false,
};

export const EMPTY_PROGRESS: KoatlProgress = { cartridges: {} };

// --- Guards de tipo: lo que venga de localStorage es `unknown` hasta validarlo.

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isCount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function isCartridgeProgress(value: unknown): value is CartridgeProgress {
  if (!isRecord(value)) return false;
  return (
    isStringArray(value.completedRooms) &&
    isCount(value.scales) &&
    typeof value.completed === "boolean"
  );
}

export function isKoatlProgress(value: unknown): value is KoatlProgress {
  if (!isRecord(value)) return false;
  if (!isRecord(value.cartridges)) return false;
  return Object.values(value.cartridges).every(isCartridgeProgress);
}

// --- Lectura. El almacén llega por parámetro: nada de globales aquí dentro.

export type ReadableStorage = Pick<Storage, "getItem">;

const NULL_STORAGE: ReadableStorage = { getItem: () => null };

/** `window.localStorage` puede lanzar (modo privado, cookies bloqueadas). */
export function safeLocalStorage(
  source: Pick<Window, "localStorage">,
): ReadableStorage {
  try {
    return source.localStorage;
  } catch {
    return NULL_STORAGE;
  }
}

/** Lee y valida el progreso. Ante cualquier problema devuelve EMPTY_PROGRESS. */
export function readProgress(storage: ReadableStorage): KoatlProgress {
  try {
    const raw = storage.getItem(PROGRESS_STORAGE_KEY);
    if (raw === null) return EMPTY_PROGRESS;
    const parsed: unknown = JSON.parse(raw);
    return isKoatlProgress(parsed) ? parsed : EMPTY_PROGRESS;
  } catch {
    return EMPTY_PROGRESS;
  }
}

/** Porción de un cartucho; si nunca se jugó, progreso vacío. */
export function selectCartridgeProgress(
  progress: KoatlProgress,
  cartridgeId: string,
): CartridgeProgress {
  return progress.cartridges[cartridgeId] ?? EMPTY_CARTRIDGE_PROGRESS;
}
