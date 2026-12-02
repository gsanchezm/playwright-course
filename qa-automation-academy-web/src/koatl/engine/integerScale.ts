import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH } from "./config";
import { chooseScale } from "./scaleChoice";

/** Sin tope: el canvas crece hasta donde lo deje Scale.FIT. */
const NO_CAP = 0;

/** Tamaño máximo en pantalla para un factor CSS; sin tope, el mayor número posible. */
function maxDisplaySize(cssScale: number): { width: number; height: number } {
  if (cssScale === NO_CAP) {
    return { width: Number.MAX_VALUE, height: Number.MAX_VALUE };
  }
  return { width: GAME_WIDTH * cssScale, height: GAME_HEIGHT * cssScale };
}

export type IntegerScaleOptions = {
  /** Fracción mínima de FIT que debe alcanzar la escala entera (ver config.ts). */
  readonly minShareOfFit: number;
  /** Densidad de pantalla a partir de la cual no se pone tope (ver config.ts). */
  readonly fitFromPixelRatio: number;
  /**
   * Densidad de píxeles de la pantalla (devicePixelRatio). Es una función
   * porque cambia con el zoom del navegador: se consulta en cada recálculo.
   */
  readonly pixelRatio: () => number;
};

/**
 * Escala entera, en píxeles físicos, sobre Scale.FIT.
 *
 * FIT ajusta el canvas a su contenedor con cualquier factor. Aquí se le pone
 * un tope al tamaño en pantalla para que cada píxel lógico mida un número
 * entero de píxeles físicos. FIT sigue al mando (centra, y encoge si hace
 * falta); solo deja de pasarse de ese tamaño. Qué factor toca, o si es mejor
 * no poner tope (el entero desperdicia pantalla, o la pantalla es densa), lo
 * decide la función pura `chooseScale`.
 *
 * Se recalcula con cada RESIZE del Scale Manager, que salta al redimensionar
 * la ventana, al girar el dispositivo y cuando cambia la caja del contenedor.
 * `ScaleManager.setSnap` no sirve para esto: Phaser se lo salta cuando el
 * contenedor ya tiene la misma proporción que el juego.
 */
export function attachIntegerScale(
  scale: Phaser.Scale.ScaleManager,
  { minShareOfFit, fitFromPixelRatio, pixelRatio }: IntegerScaleOptions,
): void {
  let appliedCap = NO_CAP;

  const apply = (): void => {
    const { width, height } = scale.parentSize;
    const choice = chooseScale({
      fitScale: Math.min(width / GAME_WIDTH, height / GAME_HEIGHT),
      pixelRatio: pixelRatio(),
      minShareOfFit,
      fitFromPixelRatio,
    });
    const cap = choice.mode === "integer" ? choice.cssScale : NO_CAP;
    // refresh() vuelve a emitir RESIZE: sin esta guarda sería un bucle.
    if (cap === appliedCap) return;
    appliedCap = cap;
    const max = maxDisplaySize(cap);
    scale.displaySize.setMax(max.width, max.height);
    scale.refresh();
  };

  scale.on(Phaser.Scale.Events.RESIZE, apply);
  apply();
}
