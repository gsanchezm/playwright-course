import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "./config";

export type CreateGameOptions = {
  /** Elemento donde Phaser inserta su <canvas>. Debe tener tamaño propio. */
  parent: HTMLElement;
  /** El engine no conoce cartuchos concretos: las escenas llegan de fuera. */
  scenes: Phaser.Types.Scenes.SceneType[];
};

/** Arranque común de Phaser para todos los cartuchos. */
export function createGame({ parent, scenes }: CreateGameOptions): Phaser.Game {
  return new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    pixelArt: true,
    roundPixels: true,
    banner: false,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      // Phaser no debe tocar el CSS de html/body: el resto del sitio sigue vivo.
      expandParent: false,
    },
    scene: scenes,
  });
}

/**
 * Destruye el juego. `game.destroy(true)` es asíncrono (corre en el siguiente
 * frame), así que el canvas se quita del DOM aquí mismo para que nunca haya
 * dos vivos a la vez. `noReturn` queda en false: se puede volver a jugar sin
 * recargar la página.
 */
export function destroyGame(game: Phaser.Game): void {
  game.canvas?.remove();
  game.destroy(true);
}
