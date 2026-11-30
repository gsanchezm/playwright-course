// Registro de cartuchos y contrato que cumple cada juego.
// Este archivo NO importa Phaser: lo usan el hub y CartridgePage, que deben
// quedar fuera del chunk del motor.
import type { Lang, MessageKey } from "@/koatl/i18n";

export type CartridgeId = "fundamentos" | "fortaleza";

/** "completado" no vive aquí: se derivará del progreso guardado en save/. */
export type CartridgeStatus = "available" | "locked";

export type CartridgeMeta = {
  id: CartridgeId;
  /** Claves i18n, nunca textos. */
  titleKey: MessageKey;
  subtitleKey: MessageKey;
  status: CartridgeStatus;
};

export const cartridges: readonly CartridgeMeta[] = [
  {
    id: "fundamentos",
    titleKey: "cartridge.fundamentos.title",
    subtitleKey: "cartridge.fundamentos.subtitle",
    status: "available",
  },
  {
    id: "fortaleza",
    titleKey: "cartridge.fortaleza.title",
    subtitleKey: "cartridge.fortaleza.subtitle",
    status: "locked",
  },
];

export function findCartridge(id: string | undefined): CartridgeMeta | undefined {
  return cartridges.find((cartridge) => cartridge.id === id);
}

/** Foto de solo lectura del progreso. Provisional hasta que exista save/. */
export type CartridgeProgress = {
  readonly completedRooms: readonly string[];
  readonly scales: number;
};

export const EMPTY_PROGRESS: CartridgeProgress = {
  completedRooms: [],
  scales: 0,
};

export type CartridgeContext = {
  readonly lang: Lang;
  readonly progress: CartridgeProgress;
};

/** Contrato de cartucho: lo exporta por default cada cartridges/<id>/index.ts. */
export type Cartridge = {
  readonly id: CartridgeId;
  /** Crea el juego dentro de `container`. */
  mount(container: HTMLElement, ctx: CartridgeContext): void;
  /** Destruye el juego y su canvas. Debe poder llamarse más de una vez. */
  unmount(): void;
};
