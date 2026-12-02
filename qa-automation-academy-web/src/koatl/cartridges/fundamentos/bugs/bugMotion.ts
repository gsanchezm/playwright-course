// Hacia dónde camina un bug. Funciones puras: entran posiciones, sale un
// sentido. La velocidad la pone quien las usa, con los datos de ajuste.

/** Sentido en horizontal: -1 a la izquierda, 1 a la derecha, 0 quieto. */
export type Heading = -1 | 0 | 1;

/** Tramo del suelo que recorre un bug al patrullar, en X. */
export type PatrolRange = {
  readonly from: number;
  readonly to: number;
};

/**
 * Sentido de la patrulla: sigue como iba hasta llegar a un extremo de su
 * rango, y ahí da la vuelta.
 */
export function patrolDirection(
  x: number,
  direction: Heading,
  range: PatrolRange,
): Heading {
  if (x >= range.to && direction > 0) return -1;
  if (x <= range.from && direction < 0) return 1;
  return direction;
}

/**
 * Sentido de la persecución: hacia el héroe. Con el héroe a `reach` píxeles o
 * menos, el bug ya llegó y se queda quieto.
 */
export function chaseDirection(x: number, heroX: number, reach: number): Heading {
  const gap = heroX - x;
  if (gap > reach) return 1;
  if (gap < -reach) return -1;
  return 0;
}
