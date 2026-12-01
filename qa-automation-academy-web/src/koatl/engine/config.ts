// Constantes del engine. Las escenas no llevan números mágicos: salen de aquí
// o de los datos del cartucho. Este archivo no importa Phaser (solo datos).

/** Resolución lógica del canvas (16:9, pixel-art). */
export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;

/**
 * Escala entera mínima. Si en el contenedor cabe el canvas a este múltiplo o
 * más, se usa el mayor múltiplo entero que quepa (píxeles nítidos, todos del
 * mismo tamaño). Si no cabe ni este, el canvas se ajusta a la caja (Scale.FIT).
 */
export const INTEGER_SCALE_MIN = 2;

/** La mitad de una medida: del centro de un rectángulo a su borde. */
export const HALF = 0.5;

/** Origen de un Game Object: 0 = borde izquierdo/superior, 1 = el opuesto. */
export const ORIGIN = {
  start: 0,
  center: 0.5,
  end: 1,
} as const;
