// Reloj del juego. No importa Phaser.
//
// Cuenta el tiempo que el juego ha estado corriendo de verdad: avanza con el
// delta de cada cuadro y se detiene cuando el juego se pausa. Todo lo que dura
// "unos milisegundos" (el haz, el enfriamiento, el margen de salto) se mide con
// él y no con la hora del sistema; así el juego se comporta igual en una
// máquina lenta, y los tests pueden comparar instantes exactos.

export type GameClock = {
  /** Avanza el reloj con el delta del cuadro (ms) y devuelve la hora nueva. */
  advance(deltaMs: number): number;
  /** Milisegundos de juego transcurridos, en enteros. */
  now(): number;
};

export function createGameClock(): GameClock {
  let elapsed = 0;
  // Se entrega redondeado: quien lo publica y quien lo compara ven el mismo número.
  const now = () => Math.round(elapsed);

  return {
    advance(deltaMs) {
      elapsed += deltaMs;
      return now();
    },
    now,
  };
}
