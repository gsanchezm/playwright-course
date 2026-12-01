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

export type RoomData = {
  readonly id: string;
  /** Tamaño del mundo. Puede ser mayor que la pantalla: la cámara se desplaza. */
  readonly width: number;
  readonly height: number;
  /** Dónde aparece el héroe: centro en X, pies en Y. */
  readonly spawn: Point;
  /** Suelo y plataformas: todo lo que detiene al héroe. */
  readonly solids: readonly Rect[];
};
