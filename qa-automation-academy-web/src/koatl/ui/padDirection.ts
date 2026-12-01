// Zona de dirección del pad táctil: de la posición del dedo a una acción.
// Datos y una función pura; sin React ni DOM.
import type { Action } from "@/koatl/engine/input";

export type MoveAction = Extract<Action, "left" | "right">;

/**
 * Franja muerta alrededor del centro de la zona, en píxeles a cada lado. Con el
 * pulgar justo en medio no se va a ningún lado: sin ella, un temblor de un
 * píxel haría cambiar de sentido al héroe en cada cuadro.
 */
export const MOVE_DEAD_ZONE_PX = 6;

// Cada dirección es un signo: a la izquierda del centro el desplazamiento es
// negativo; a la derecha, positivo.
const MOVE_DIRECTIONS: readonly { readonly action: MoveAction; readonly sign: number }[] =
  [
    { action: "left", sign: -1 },
    { action: "right", sign: 1 },
  ];

/**
 * Qué dirección pide un dedo que está a `offsetFromCenter` píxeles del centro
 * de la zona (negativo = a la izquierda). Dentro de la franja muerta, ninguna.
 */
export function directionAt(
  offsetFromCenter: number,
  deadZone: number = MOVE_DEAD_ZONE_PX,
): MoveAction | undefined {
  return MOVE_DIRECTIONS.find(
    (direction) => offsetFromCenter * direction.sign > deadZone,
  )?.action;
}
