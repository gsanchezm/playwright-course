// Forma de una sala. Solo tipos: una sala es un dato, no una escena.

export type Point = {
  readonly x: number;
  readonly y: number;
};

/** Rectángulo en píxeles lógicos; `x`, `y` son su esquina superior izquierda. */
export type Rect = Point & {
  readonly width: number;
  readonly height: number;
};

/**
 * Un bug de la sala: dónde aparece, qué tramo patrulla y qué afirmación lleva.
 * La asignación es fija, sin azar: el mismo bug lleva siempre la misma
 * afirmación, y por eso los tests pueden ir a buscar uno concreto.
 */
export type BugSpawn = {
  readonly id: string;
  /** Dónde aparece: centro en X, pies en Y (la cara superior de un sólido). */
  readonly spawn: Point;
  /** Tramo que recorre, en X, de un extremo al otro y vuelta. */
  readonly patrol: {
    readonly from: number;
    readonly to: number;
  };
  /** Id de la afirmación que lleva oculta (ver src/koatl/content/). */
  readonly claimId: string;
};

export type RoomData = {
  readonly id: string;
  /** Tamaño del mundo. Puede ser mayor que la pantalla: la cámara se desplaza. */
  readonly width: number;
  readonly height: number;
  /** Dónde aparece el héroe: centro en X, pies en Y. */
  readonly spawn: Point;
  /** Suelo y plataformas: todo lo que detiene al héroe. */
  readonly solids: readonly Rect[];
  /** Los bugs, en el orden en que el héroe los encuentra al avanzar. */
  readonly bugs: readonly BugSpawn[];
};
