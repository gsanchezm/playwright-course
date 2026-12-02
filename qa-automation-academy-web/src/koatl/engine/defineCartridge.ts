import Phaser from "phaser";
import type {
  Cartridge,
  CartridgeContext,
  CartridgeId,
} from "@/koatl/cartridges";
import {
  FIT_FROM_PIXEL_RATIO,
  INTEGER_SCALE_MIN_SHARE_OF_FIT,
} from "./config";
import { createGame, destroyGame } from "./createGame";
import { attachFocusPause } from "./focusPause";
import { attachIntegerScale } from "./integerScale";

export type CartridgeDefinition = {
  readonly id: CartridgeId;
  /**
   * Las escenas del cartucho. Es una función porque las escenas necesitan el
   * contexto del montaje (idioma, progreso, acciones, eventos), y ese contexto
   * no existe hasta que alguien llama a mount().
   */
  readonly scenes: (ctx: CartridgeContext) => Phaser.Types.Scenes.SceneType[];
};

/**
 * Única forma de declarar un cartucho. El cartucho dice QUÉ escenas tiene; el
 * ciclo de vida del juego (crear, destruir, no duplicar) vive aquí, una vez.
 *
 * El juego vivo queda en este closure, no en una variable de módulo: cada
 * cartucho definido tiene el suyo.
 */
export function defineCartridge({ id, scenes }: CartridgeDefinition): Cartridge {
  let game: Phaser.Game | null = null;

  // Idempotente: llamarlo dos veces, o sin juego, no hace nada.
  const unmount = (): void => {
    if (!game) return;
    destroyGame(game);
    game = null;
  };

  const mount = (container: HTMLElement, ctx: CartridgeContext): void => {
    // Si quedara un juego anterior, se destruye antes de crear otro.
    unmount();
    const created = createGame({ parent: container, scenes: scenes(ctx) });
    game = created;
    attachFocusPause(created, ctx);
    // El canvas no existe hasta que Phaser termina de arrancar.
    created.events.once(Phaser.Core.Events.READY, () => {
      attachIntegerScale(created.scale, {
        minShareOfFit: INTEGER_SCALE_MIN_SHARE_OF_FIT,
        fitFromPixelRatio: FIT_FROM_PIXEL_RATIO,
        // La densidad de píxeles sale de la ventana del contenedor, que llega
        // por parámetro: aquí no se lee ningún global.
        pixelRatio: () =>
          container.ownerDocument.defaultView?.devicePixelRatio ?? 1,
      });
    });
  };

  return { id, mount, unmount };
}
