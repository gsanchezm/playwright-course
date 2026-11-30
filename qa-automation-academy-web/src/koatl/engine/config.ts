// Constantes del engine. Las escenas no llevan números mágicos: salen de aquí.
// Este archivo no importa Phaser (solo datos).

/** Resolución lógica del canvas (16:9, pixel-art). */
export const GAME_WIDTH = 320;
export const GAME_HEIGHT = 180;
export const GAME_CENTER_X = GAME_WIDTH / 2;
export const GAME_CENTER_Y = GAME_HEIGHT / 2;

/** Origen de un Game Object anclado a su centro (0 = borde, 1 = borde opuesto). */
export const ORIGIN_CENTER = 0.5;

/**
 * Colores de ambientación de las escenas, en el formato numérico de Phaser.
 * No son tokens de Tailwind: jade/oro se reserva para hub y HUD.
 */
export const SCENE_COLORS = {
  blueGray: 0x3d4a5c,
} as const;

/** Estilo del texto placeholder mientras no haya fuente bitmap ni HUD. */
export const PLACEHOLDER_TEXT_STYLE = {
  fontFamily: "monospace",
  fontSize: "10px",
  color: "#e8e6df",
} as const;
