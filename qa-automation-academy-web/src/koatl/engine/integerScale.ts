import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "./config";

/** Sin tope: el canvas crece hasta donde lo deje Scale.FIT. */
const NO_CAP = 0;

/** Tamaño máximo en pantalla para un factor; sin tope, el mayor número posible. */
function maxDisplaySize(zoom: number): { width: number; height: number } {
  if (zoom === NO_CAP) {
    return { width: Number.MAX_VALUE, height: Number.MAX_VALUE };
  }
  return { width: GAME_WIDTH * zoom, height: GAME_HEIGHT * zoom };
}

/**
 * Escala entera sobre Scale.FIT.
 *
 * FIT ajusta el canvas a su contenedor con cualquier factor (3.4×, por
 * ejemplo), y en pixel-art un factor no entero pinta píxeles de anchos
 * distintos. Aquí se le pone un tope al tamaño en pantalla: el mayor múltiplo
 * entero de la resolución lógica que quepa en el contenedor. FIT sigue al
 * mando (centra, y encoge si hace falta); solo deja de pasarse de ese múltiplo.
 *
 * - Cabe `minZoom`× o más → tope en el mayor entero que quepa.
 * - No cabe → sin tope: FIT puro, que es lo que hace falta en un móvil.
 *
 * Se recalcula con cada RESIZE del Scale Manager, que salta al redimensionar
 * la ventana, al girar el dispositivo y cuando cambia la caja del contenedor.
 * `ScaleManager.setSnap` no sirve para esto: Phaser se lo salta cuando el
 * contenedor ya tiene la misma proporción que el juego.
 */
export function attachIntegerScale(
  scale: Phaser.Scale.ScaleManager,
  minZoom: number,
): void {
  let applied = NO_CAP;

  const apply = (): void => {
    const fits = scale.getMaxZoom();
    const zoom = fits >= minZoom ? fits : NO_CAP;
    // refresh() vuelve a emitir RESIZE: sin esta guarda sería un bucle.
    if (zoom === applied) return;
    applied = zoom;
    const { width, height } = maxDisplaySize(zoom);
    scale.displaySize.setMax(width, height);
    scale.refresh();
  };

  scale.on(Phaser.Scale.Events.RESIZE, apply);
  apply();
}
