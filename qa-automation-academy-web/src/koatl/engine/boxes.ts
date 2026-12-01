// Cajas: rectángulos alineados con los ejes, por sus cuatro bordes. Este
// archivo no importa Phaser: es geometría pura y la cargan también los tests.
//
// Con ellas el juego decide quién toca a quién (el haz a un bug, un bug al
// héroe, el héroe a una escama) sin depender de en qué momento del cuadro
// actualiza Phaser sus cuerpos.
import { HALF } from "./config";

export type Box = {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
};

/** La caja de un rectángulo dado por su centro y su tamaño. */
export function boxAround(
  centerX: number,
  centerY: number,
  width: number,
  height: number,
): Box {
  return {
    left: centerX - width * HALF,
    right: centerX + width * HALF,
    top: centerY - height * HALF,
    bottom: centerY + height * HALF,
  };
}

/**
 * Dos cajas se tocan si comparten área. Compartir solo un borde no cuenta:
 * están pegadas, no encimadas.
 */
export function boxesOverlap(a: Box, b: Box): boolean {
  return (
    a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
  );
}
