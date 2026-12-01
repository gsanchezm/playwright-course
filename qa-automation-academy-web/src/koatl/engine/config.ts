// Constantes del engine. Las escenas no llevan números mágicos: salen de aquí
// o de los datos del cartucho. Este archivo no importa Phaser (solo datos).

/** Resolución lógica del canvas (16:9, pixel-art). */
export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;

/**
 * Escala del canvas. Se busca que cada píxel lógico mida un número entero de
 * píxeles FÍSICOS de la pantalla (píxeles nítidos, todos del mismo tamaño). Si
 * la mayor escala entera que cabe se queda por debajo de esta fracción de lo
 * que daría ajustar el canvas a su caja (Scale.FIT), no compensa: se
 * desperdicia demasiada pantalla y se usa FIT. La regla está en scaleChoice.ts.
 */
export const INTEGER_SCALE_MIN_SHARE_OF_FIT = 0.85;

/** La mitad de una medida: del centro de un rectángulo a su borde. */
export const HALF = 0.5;

/** Opacidad de un Game Object sin transparencia (0 sería invisible). */
export const OPAQUE = 1;

/** Origen de un Game Object: 0 = borde izquierdo/superior, 1 = el opuesto. */
export const ORIGIN = {
  start: 0,
  center: 0.5,
  end: 1,
} as const;
