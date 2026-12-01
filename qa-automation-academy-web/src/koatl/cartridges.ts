// Registro de cartuchos y contrato que cumple cada juego.
// Este archivo NO importa Phaser: lo usan el hub y CartridgePage, que deben
// quedar fuera del chunk del motor.
import type { EventSink, KoatlEvents } from "@/koatl/engine/events";
import type { ActionState } from "@/koatl/engine/input";
import type { Lang, MessageKey } from "@/koatl/i18n";
import type { CartridgeProgress } from "@/koatl/save/progress";

export type CartridgeId = "fundamentos" | "fortaleza";

/**
 * Lo que decide el registro: si el cartucho se puede abrir o no. "En progreso"
 * y "completado" no viven aquí: los deriva el hub a partir del progreso guardado.
 */
export type CartridgeAvailability = "available" | "locked";

/** Nivel de dificultad del cartucho (los rombos de la etiqueta). */
export type CartridgeLevel = 1 | 2 | 3 | 4 | 5;

export const MAX_CARTRIDGE_LEVEL: CartridgeLevel = 5;

export type CartridgeMeta = {
  readonly id: CartridgeId;
  /** Claves i18n, nunca textos. */
  readonly titleKey: MessageKey;
  readonly subtitleKey: MessageKey;
  readonly availability: CartridgeAvailability;
  readonly level: CartridgeLevel;
};

// Agregar un cartucho es agregar una entrada aquí (y sus claves en i18n).
export const cartridges: readonly CartridgeMeta[] = [
  {
    id: "fundamentos",
    titleKey: "cartridge.fundamentos.title",
    subtitleKey: "cartridge.fundamentos.subtitle",
    availability: "available",
    level: 1,
  },
  {
    id: "fortaleza",
    titleKey: "cartridge.fortaleza.title",
    subtitleKey: "cartridge.fortaleza.subtitle",
    availability: "locked",
    level: 1,
  },
];

export function findCartridge(id: string | undefined): CartridgeMeta | undefined {
  return cartridges.find((cartridge) => cartridge.id === id);
}

/** Todo lo que un juego recibe de fuera. No hay globales: llega por aquí. */
export type CartridgeContext = {
  readonly lang: Lang;
  /** La porción de progreso de este cartucho, tal como está guardada. */
  readonly progress: CartridgeProgress;
  /** Acciones del jugador (teclado y pad táctil ya combinados). */
  readonly actions: ActionState;
  /** Por aquí el juego cuenta lo que pasa; no toca el DOM ni el almacenamiento. */
  readonly events: EventSink<KoatlEvents>;
};

/**
 * Contrato de cartucho: lo exporta por default cada cartridges/<id>/index.ts.
 * No se escribe a mano: lo construye defineCartridge() (engine/defineCartridge.ts).
 */
export type Cartridge = {
  readonly id: CartridgeId;
  /** Crea el juego dentro de `container`. */
  mount(container: HTMLElement, ctx: CartridgeContext): void;
  /** Destruye el juego y su canvas. Debe poder llamarse más de una vez. */
  unmount(): void;
};
